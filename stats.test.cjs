const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const vm = require('node:vm')

// Load the same script the browser uses. All inputs below are synthetic.
const source = readFileSync(join(__dirname, 'stats.js'), 'utf8')
const { parse, report } = vm.runInNewContext(source + '\n;({parse, report})', {}, { filename: 'stats.js' })
const utc = iso => Date.parse(iso) / 1000
const at = local => utc(local + '+08:00')
const row = (id, key, time, text = '测试') => [id, key, time, text, 0, 0, 0, 0]
const sum = values => values.reduce((a, b) => a + b, 0)
const t = at('2024-02-28T09:00:00')

test('Beijing year boundaries and the inclusive report cutoff', () => {
  const a = utc('2023-12-31T16:00:00Z')
  const b = utc('2024-12-31T16:00:00Z')
  const rows = [a - 1, a, a + 1, b - 1, b].map((time, i) => row('one', i, time))
  const r = report(rows, 2024, b + 1)
  assert.deepEqual({ ...r.days }, { '2024-01-01': 2, '2024-12-31': 1 })
  assert.equal(r.n, 3)
  assert.equal(r.hours[0], 2)
  assert.equal(r.hours[23], 1)
  assert.equal(r.months[0], 2)
  assert.equal(r.months[11], 1)
  assert.equal(r.week[0], 2) // 1 January 2024 was Monday
  assert.equal(r.week[1], 1)
  assert.equal(report(rows, 2024, a).n, 1)
})

test('deduplicates message IDs within and between threads, not identical prompts', () => {
  const repeated = row('first', 'shared', t, 'Hi')
  const r = report([
    repeated, repeated, row('second', 'shared', t, 'Hi'),
    row('second', 'next', t + 1, 'Hi'), row('first', 'end', t + 2, 'Hi')
  ], 2024, t + 10)
  assert.equal(r.n, 3)
  assert.equal(r.chars, 6)
  assert.equal(r.count, 2)
  assert.equal(r.many, 2)
  assert.equal(r.longest, 2)
  for (const values of [r.hours, r.week, r.months, Object.values(r.days)]) {
    assert.equal(sum(values), r.n)
  }
})

test('streak crosses leap day, counts a busy day once, and stops at a gap', () => {
  const rows = [4, 1, 0, 1, 2, 5].map((offset, i) =>
    row('one', i, t + offset * 86400 + i))
  const r = report(rows, 2024, t + 6 * 86400)
  assert.equal(r.streak, 3)
  assert.equal(r.streakEnd, '2024-03-01')
  assert.equal(r.peak, '2024-02-29')
  assert.equal(r.days['2024-02-29'], 2)
  assert.equal(r.longStart, '2024-02-28')
  assert.equal(r.longEnd, '2024-03-04')
})

test('no valid messages in scope gives a clear error', () => {
  for (const rows of [[], [row('x', '1', null)], [row('x', '2', t)]]) {
    assert.throws(() => report(rows, 2023, t), /年份/)
  }
  assert.throws(() => report([row('x', '3', t)], 2024, t - 1), /年份/)
  assert.throws(() => parse({}), /conversations\.json/)
})

function node(parent, role, parts, extra = {}) {
  return { parent, message: { author: { role }, create_time: t, content: { parts }, ...extra } }
}

test('follows only the active branch and attributes visible final answers to the preceding user', () => {
  const rows = parse([{
    conversation_id: 'demo', current_node: 'end', mapping: {
      root: { parent: null, message: null },
      u: node('root', 'user', ['first', 'part'], { id: 'prompt-id' }),
      other: node('u', 'user', ['discarded']),
      hidden: node('u', 'user', ['hidden'], { metadata: { is_visually_hidden_from_conversation: true } }),
      trace: node('hidden', 'assistant', ['—'], { channel: 'analysis' }),
      tool: node('trace', 'assistant', ['—'], { recipient: 'tool' }),
      answer: node('tool', 'assistant', ['a—b—c'], { channel: 'final', recipient: 'all' }),
      last: node('answer', 'user', ['second']),
      end: node('last', 'assistant', ['done'])
    }
  }])
  assert.equal(rows.length, 2)
  assert.deepEqual([...rows[0]], ['demo', 'prompt-id', t, 'first\npart', 2, 5, 0, 0])
  assert.deepEqual([...rows[1]], ['demo', 'last', t, 'second', 0, 4, 0, 0])
  const r = report(rows, 2024, t)
  assert.equal(r.em, 2)
  assert.equal(r.answers, 2)
  assert.equal(r.n, 2)
})

test('missing nodes and cyclic parent pointers terminate safely', () => {
  const rows = parse([
    { current_node: 'absent', mapping: {} },
    { current_node: 'loop', mapping: { loop: node('loop', 'user', ['ok']) } }
  ], 'part-')
  assert.equal(rows.length, 1)
  assert.equal(rows[0][0], 'part-1')
})

test('image parts, attachment metadata and placeholders do not multiply the same attachment', () => {
  const rows = parse([{
    id: 'demo', current_node: 'b', mapping: {
      a: node(null, 'user', [
        { content_type: 'image_asset_pointer' },
        '[User attached 1 image; omitted] [User attached 1 file; omitted]'
      ], { metadata: { attachments: [{ mime_type: 'image/png' }, { mime_type: 'application/pdf' }] } }),
      b: node('a', 'user', ['[User attached 2 images; omitted] 你好 🌱 [User attached 3 files; omitted]'])
    }
  }])
  const r = report(rows, 2024, t)
  assert.equal(r.images, 3)
  assert.equal(r.files, 4)
  assert.equal(r.only, 1)
  assert.equal(r.n, 2)
  assert.equal(r.chars, 3)
  assert.equal(r.median, 3)
})

test('counts question marks separately from messages and counts each topic once per message', () => {
  const r = report([
    row('a', '1', t, '为什么钢琴音乐要有节奏？?'),
    row('a', '2', t + 1, '请用音乐解释面包发酵。')
  ], 2024, t + 10)
  assert.equal(r.questions, 1)
  assert.equal(r.marks, 2)
  assert.equal(Object.fromEntries(r.rank)['声音创作'], 2)
  assert.equal(Object.fromEntries(r.rank)['厨房实验'], 1)
  assert.equal(r.chain.length, 2)
})

test('sensitive markers keep prompts out of monthly and conversation excerpts', () => {
  const rows = ['请检查钢琴账号', '钢琴联系方式 test@example.invalid', '钢琴 12345678', '钢琴 https://example.invalid']
    .map((s, i) => row('demo', i, t + i, s))
  const r = report(rows, 2024, t + 10)
  assert.equal(r.n, rows.length)
  assert.equal(r.refs.length, 0)
  assert.equal(r.chain.length, 0)
})
