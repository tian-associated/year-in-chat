const $=id=>document.getElementById(id)
const fmt=n=>n.toLocaleString('en-US')
const pad=n=>String(n).padStart(2,'0')
const md=d=>Number(d.slice(5,7))+' 月 '+Number(d.slice(8,10))+' 日'
const max=a=>a.indexOf(Math.max(...a))
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let r=annual,dates,award,poemTitle,poemLines,pages,page=0,frame,variant=0
const own=()=>r===annual
const tags=()=>r.rank.slice(0,own()?10:5).map(x=>x[0])
function chart(a,step){
  const peak=max(a)
  return '<div class="chart">'+a.map((v,i)=>{
    const h=(v/Math.max(...a)*100).toFixed(3)+'%'
    const unit=step===1?i+1+' 月':i+' 时'
    return '<button aria-label="'+unit+' '+v+' 条" class="'+(peak===i?'active':'')+'" style="--h:'+h+'" onclick="readBar('+i+','+step+')"><i style="height:'+h+'"></i><em>'+v+'</em><small>'+(!(i%step)?step===1?i+1:pad(i):'')+'</small></button>'
  }).join('')+'</div><div id="readout"></div><small>轻点柱形查看详情</small>'
}
function readBar(i,step){
  const month=step===1
  const topics=r.byMonth[i]?.slice(0,2).map(a=>a[0]).join('、')
  const v=month?r.months[i]:r.hours[i]
  document.querySelectorAll('.chart button').forEach((el,j)=>el.classList.toggle('active',j===i))
  $('readout').textContent=(month?(i+1)+' 月':pad(i)+':00 – '+pad(i)+':59')+'   ·   '+(v?v+' 条消息':'无记录')+
    (month&&topics?'   ·   '+topics:!month?'   ·   占 '+(100*v/r.n).toFixed(1)+'%':'')
}
function calendar(){
  const from=stamp(r.year+'-01-01'),n=(stamp((r.year+1)+'-01-01')-from)/86400
  const cols=23
  let cells=''
  for(let i=0;i<n;i++){
    const day=dateCN(from+i*86400).slice(0,10),v=r.days[day]
    cells+=v?'<span data-day="'+day+'" style="background:var(--blue);opacity:'+(.21+.79*Math.sqrt(v/r.days[r.peak]))+'"></span>':'<span></span>'
  }
  return '<div id="monthLabels"><span>01.01</span><span>从左到右 · 逐行排列</span><span>12.31</span></div><div id="cal" style="grid-template-columns:repeat('+cols+',1fr)">'+cells+'</div><input type="range" id="scrub" aria-label="浏览活跃日期" min="0" max="'+(dates.length-1)+'" value="'+dates.indexOf(r.peak)+'"><div id="readout"></div>'
}
function readDate(day){
  $('scrub').value=dates.indexOf(day)
  $('readout').textContent=md(day)+'　'+r.days[day]+' 条消息'+(r.daily[day]?'　'+r.daily[day]:'')
  $('scrub').setAttribute('aria-valuetext',$('readout').textContent)
  document.querySelectorAll('#cal span[data-day]').forEach(el=>el.style.outline=el.dataset.day===day?'2px solid var(--ink)':'')
}
const metric=arr=>'<div class="metrics">'+arr.map(([key,num])=>'<div><strong>'+fmt(num)+'</strong><small>'+key+'</small></div>').join('')+'</div>'
const chats=arr=>'<div class="chat">'+arr.map(([d,s])=>'<div class="bubble"><small>'+d+'</small>'+esc(s)+'</div>').join('')+'</div>'
const entries=arr=>arr.map(([d,s])=>'<div class="entry"><span>'+d+'</span><p>'+esc(s)+'</p></div>').join('')
function bars(arr,unit=' 条'){
  return arr.map(([k,v])=>'<div class="label">'+esc(k)+'<span>'+fmt(v)+unit+'</span></div><div class="bar"><div style="width:'+100*v/arr[0][1]+'%"></div></div>').join('')
}
const drawing=mode=>'<canvas id="art" data-mode="'+mode+'" width="860" height="700" aria-label="动态几何插画"></canvas>'
const figure=(html,s)=>'<figure>'+html+'<figcaption>'+s+'</figcaption></figure>'
const save=(c,name)=>{
  const a=document.createElement('a')
  a.download='Year-in-Chat-'+r.year+'-'+name+'.png';a.href=c.toDataURL('image/png');a.click()
}
function saveStudio(){
  const c=document.createElement('canvas')
  c.width=2048;c.height=1536
  const g=c.getContext('2d')
  g.imageSmoothingEnabled=false;g.drawImage($('studio'),0,0,c.width,c.height)
  save(c,'书桌')
}
function compose(){
  const s=own()
  dates=Object.keys(r.days).sort()
  const m=max(r.months),h=max(r.hours),w=max(r.week),weekday='一二三四五六日'[w]
  const top=r.rank[0]?.[0]||'自由探索',second=r.rank[1]?.[0]||'好奇心'
  const start=r.starts[0]?.[0],verb=r.actions[0]?.[0]
  const streakStart=dateCN(stamp(r.streakEnd)-(r.streak-1)*86400)
  const ratio=Math.round(100*r.many/r.count)
  const persona=({'追根究底':'拆题者','动手制作':'造物者','来回打磨':'编辑者','查证比较':'核验者'})[verb]||'探索者'
  award=s?'把公式变成旋钮的人':({'追根究底':'最会追问原理奖','动手制作':'最佳动手实践奖','来回打磨':'最佳细节打磨奖','查证比较':'年度求证奖'})[verb]||'好奇心收藏家'
  poemTitle=s?'把时间调到皮秒':'在第 '+fmt(r.n)+' 条消息之后'
  poemLines=s?['九月，把耳朵借给一架望远镜。','十月，光在镜片后留下虚像。','十一月，你把时间调到皮秒，','让一束光，和它的频谱并排坐。','','十二月，两个黑洞还在靠近，','你把草稿纸翻到背面，','写下四个字，『再来一套』。']:
    [md(r.first)+'，光标在纸上落脚。','「'+top+'」占去一行，','「'+second+'」又添了一行。','第 '+dates.length+' 个日子，纸页还在生长。','','下一行，写什么？']
  $('source').textContent=s?'截至 '+r.last.slice(5,10).replace('-','.'):'本地导入'
  $('details').textContent=s?annual.note:'你所选择的导出文件，按当前分支读取。最近一条消息为 '+r.last.slice(0,16).replace('T',' ')+'。本地导入不会改写公开页面。'
  pages=[]
  const add=(tag,head,body,graphic,action,tone='',extra='')=>pages.push({tag,head,body,graphic,action,tone,extra})
  add('封面','','','','','')
  add('相遇','从 <b>'+md(r.first)+'</b><br>写到 '+md(r.last)+'。',s?
    '在这份记录里，第一条消息发在上午 '+r.first.slice(11,16)+'。翻到最后一条，时间是 '+r.last.slice(11,16)+'。这一页，选了五月和 12 月 18 日的两句话。':
    '从第一条消息到最近一条，你写下了 '+fmt(r.chars)+' 个非空白字符。'+(r.refs?.length?'这里摘了几句当时的原话。':''),
    s?figure(chats(annual.opening),'所选提问原文 · 北京时间'):r.refs?.length?chats(r.refs.slice(-3)):drawing('flow'),'这一年有多长','sky')
  add('这一年有多长','你发出了<br><b>'+fmt(r.n)+'</b> 条消息。','它们散落在 '+fmt(r.count)+' 段对话里。有的只需要一个答案，有的值得隔几天再点开。',figure(metric([['有记录的日子',dates.length],['输入的非空白字符',r.chars],['图片标记',r.images],['文件标记',r.files]]),'仅统计用户消息 · '+r.only+' 条未提取到文字'),'按月翻看')
  add('十二个月','最热闹的<br>是 <b>'+(m+1)+' 月。</b>','这个月有 '+r.months[m]+' 条消息，分布在 '+dates.filter(x=>+x.slice(5,7)===m+1).length+' 天。'+(r.byMonth[m].length?'最常出现的主题是「'+r.byMonth[m][0][0]+'」。':''),chart(r.months,1),'翻开日历','sky reverse')
  add('连续记录','连续 <b>'+r.streak+'</b> 天，<br>光标都亮过。',md(streakStart)+'到'+md(r.streakEnd)+'，每天都有消息。最忙的一天是 '+md(r.peak)+'，你发了 '+r.days[r.peak]+' 条。',figure(calendar(),'每格一天，颜色越深消息越多。滑动查看每个活跃日。'),'一天中的你')
  add('生物钟','<b>'+pad(h)+':00</b><br>这个小时最忙。','这一小时里累计有 '+r.hours[h]+' 条消息。按星期算，星期'+weekday+'最多，共 '+r.week[w]+' 条。零点到清晨六点前，还留下 '+r.hours.slice(0,6).reduce((a,b)=>a+b,0)+' 条。',chart(r.hours,3),'听听你的语气','night')
  add('口头禅',start?'你常用<br><b>「'+esc(start)+'」</b>开头。':'你有自己的<br>说话方式。',start?'在预设的开场词里，它排在第一，共 '+r.starts[0][1]+' 次。'+(s?'有时只要一句「继续」，就能把昨天的话题接回来。':''):'没有命中常见开场词。看看你在消息里留下了多少标点。',r.starts.length?figure(bars(r.starts.slice(0,5),' 次'),'仅比较预设开场词 · 按消息开头统计'):drawing('flow'),'看标点里的默契','reverse')
  add('标点彩蛋','你写下 <b>'+fmt(r.marks)+'</b> 个问号。',s?'「学生制作小型射电望远镜的可行性」末尾没有问号，读起来却是个好问题。':'有些问题并不带问号。你发出的文字消息，长度中位数是 '+r.median+' 个字符。',
    figure(metric([['含问号的消息',r.questions],['文字长度中位数',r.median],['含文本回复的轮次',r.answers],['回复中的「—」字符',r.em]]),'中英文问号合计。两个连写的破折号字符计两次，包含所引文字。'),'走进常聊的主题','parchment')
  add('常聊主题','<b>'+top+'</b><br>排在第一。',r.rank.length?'有 '+r.rank[0][1]+' 条消息提到了这个方向。'+(s?'但把每一条分进格子，反而容易错过它们之间的联系。':'同一句话也可能连着几个方向。'):'暂时没有命中预设主题，归入自由探索。',
    r.rank.length?figure(bars(r.rank.slice(0,6)),'关键词匹配 · 同一条消息可计入多个主题'):drawing('flow'),'把它们连起来','sky')
  if(s){
    add('回到五月','<b>一开始，</b><br>你在找方向。','5 月 13 日早上，你问了三年的成长计划。约十个小时后，你又回来，讲了自己用 NumPy 和 Matplotlib 做出的波包。',figure(chats(annual.may),'5 月 13 日 · 同一天里的三条消息'),'七个月后的问题','reverse')
    add('黑洞与引力波','同一个问题，<br>过了 <b>204 天。</b>','5 月，你问黑洞和引力波算几个方向。12 月，你已经把双黑洞合并、波形和引力理论检验写进了同一个研究问题。',figure(chats(annual.gravity),'这些是研究设想和检索请求，验证还在后面。'),'看看另一条线索','night')
    add('旅行与星空','“如果要去<br>观星呢”','8 月的旅行规划里，青海湖之后紧接着冒出这个问题。到 9 月，你已经在问，学生能不能自己做一架射电望远镜。',figure(chats(annual.stars),'从改一条路线，到想做一件仪器。'),'从天空回到书桌','sky reverse')
  }else{
    const timeline=r.byMonth.flatMap((v,i)=>v.length?[[pad(i+1)+' 月',v.slice(0,2).map(a=>a[0]).join('、')]]:[])
    add('主题变迁','月份换了，<br>问题也在变。','从有记录的月份里，各取最常出现的两个主题。把它们连起来，你会先想起哪件事？',timeline.length?entries(timeline.slice(-6)):drawing('flow'),'回看最长对话','reverse')
  }
  add('最长对话','同一段对话，<br><b>'+fmt(r.longest)+'</b> 次发言。',md(r.longStart)+'到'+md(r.longEnd)+'。'+(s?'那段最长的对话，留给了数学物理方法复习。你从支割线问到圆弧积分，又回过头去检查卷积公式。':'在 '+r.count+' 段对话里，'+r.many+' 段有不止一次发言，占 '+ratio+'%。'),
    s?figure(chats(annual.study),'数学物理方法复习 · 同一段对话中的原句'):r.chain?.length?chats(r.chain):metric([['多次发言的对话',r.many],['只发一次的对话',r.count-r.many]]),'看看对话习惯')
  add('对话原型','你的对话原型<br><b>'+persona+'</b>',s?'有 '+r.many+' 段对话，你都发了不止一条消息。你会指明哪里要改，有时候甚至只改一个单位。':'这次你有 '+ratio+'% 的对话包含多条用户消息。'+(verb?'从措辞来看，最常出现的动作是「'+verb+'」。':''),
    r.actions.length?figure(bars(r.actions),'根据「推导」「生成」「修改」「对比」等词匹配 · 仅供趣味回顾'):drawing('flow'),'揭晓年度奖项','reverse')
  add('年度奖项','<span class="serif">'+award+'</span>',s?'11 月 12 日，你写道「时间改为皮秒 加入不同相位常数，可以做成可交互页面，将傅里叶频谱放在一起」。<br>于是这次，旋钮留给你。':'你把「'+top+'」带进对话，又给它加了一点「'+second+'」。这枚奖章送给坚持提问的你。',drawing('badge'),s?'动手调一次频谱':'收下年度画作','parchment')
  if(s)add('一束光','把时间调到<br><b>一皮秒。</b>','把啁啾的绝对值调大。左边的时域包络不变，右边的频谱变宽。这正是那句「放在一起」让人看见的东西。',
    '<canvas width="980" height="540" id="spectrum" aria-label="时域与频域归一化强度曲线"></canvas><label for="chirp">线性啁啾 C　<output id="chirpVal"></output></label><input type="range" id="chirp" min="-4" max="4" step=".1" value="1.5"><p id="bw"></p><small>示意模型 E(t) = exp[−(1+iC)(t/τ)²/2]，τ = 1 ps。每条曲线独立归一化，虚线为 C = 0。</small>','去看看你的书桌','sky reverse')
  add('年度像素画','如果把这一年<br>摆在一张桌上。',s?'望远镜朝着窗外，桌上放着相机和演算纸。再往远处看，你五月问过的黑洞，已经挂在了窗外。':'这幅画从你的「'+top+'」等主题里取材。窗外、书桌和显示器会随关键词变化。',figure('<canvas id="studio" aria-label="按年度话题绘制的夜色书桌像素画"></canvas>','原创像素画 · 由年度主题组合生成'),'读一首短诗','night','<button class="link" onclick="saveStudio()">保存像素画</button>')
  add('年度短诗','<span class="serif">'+poemTitle+'</span>',s?'写给那个把脉冲调到皮秒，又在考试前说「再来一套」的人。':'一首用你的对话日期和主题写成的小诗。','<div class="poem">'+poemLines.map(esc).join('\n')+'</div>','翻到最后一条','parchment reverse')
  add('未完待续',s?'「再来一套」':'下一句，<br>想问什么？',s?'12 月 18 日 14:34，这是这份年报里最后一句话。和五月那份三年计划放在一起看，今天你给自己的任务很具体。':'最后一条记录留在 '+md(r.last)+' '+r.last.slice(11,16)+'。你可以从「'+top+'」出发，给明年的自己留一道题。',s?chats(annual.today):drawing('flow'),s?'拆开年度回信':'生成纪念卡','sky')
  if(s)add('年度回信','<span class="serif">写给常说<br>「继续」的你</span>','2026 年 12 月 18 日 · 年报原创回信',
    '<div class="letter"><p>五月你要一份三年计划。那天晚上，你已经画出了波包，顺手补了一句「但还没做时间推进」。</p><p>我很喜欢那个「还」字。它让一张刚刚画好的图，多出了下一帧。</p><p>这几个月，你给旅行路线加上观星，给脉冲图加上频谱，也给做完的卷子加了一套新题。</p><p>明年有空，记得回去看看那个波包。<br>这次，让它动起来。</p></div>','让波包动起来','parchment')
  if(s)add('回到波包','这一次，<br><b>时间往前走。</b>','五月那句话，这里替你接上。拖动时间，看看自由粒子的高斯波包怎样向右移动、逐渐展宽。','<canvas id="packet" width="960" height="470" aria-label="自由粒子高斯波包概率密度"></canvas><div class="row"><button class="primary" id="playPacket">播放</button><label for="ptime">时间 t　<output id="pt"></output></label></div><input type="range" id="ptime" min="0" max="8" step=".01" value="0"><small>一维概率密度示意 · 取 ℏ = m = σ₀ = 1，初始平均动量为 2。虚线为初态。</small>','生成纪念卡','sky reverse')
  add('纪念卡','把这一年，<br>带走吧。','两种版式可以分别保存。'+(s?'一张留给那枚奖章，一张留给那首诗。':'卡片不包含导入的聊天原文。'),
    '<canvas id="poster" width="1080" height="1440" aria-label="年度纪念卡预览"></canvas>','保存纪念卡','',
    '<button id="switch" onclick="switchCard()">切换诗歌版</button><button onclick="go(0)">重新回顾</button>')
  $('chapters').innerHTML=pages.map((p,i)=>'<button onclick="menu.close();go('+i+')"><small>'+pad(i+1)+'</small>'+p.tag+'</button>').join('')
}
function spectrum(){
  const a=Number($('chirp').value),factor=Math.sqrt(1+a*a)
  $('chirpVal').textContent=a.toFixed(1)
  $('bw').textContent='频谱半高全宽为无啁啾时的 '+factor.toFixed(2)+' 倍'
  const c=$('spectrum'),ctx=c.getContext('2d')
  ctx.clearRect(0,0,980,540)
  ctx.font='28px "Segoe UI", "Microsoft YaHei"';ctx.textAlign='center'
  for(let j=0;j<2;j++){
    const mid=245+j*490,L=j?1.45:3
    ctx.fillStyle='#26364e';ctx.fillText(j?'频谱强度':'时域强度',mid,45)
    ctx.fillText(j?'频率偏移 (THz)':'时间 (ps)',mid,504)
    ctx.strokeStyle='#a4b4c5';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(mid-202,400);ctx.lineTo(mid+202,400);ctx.stroke()
    for(const tick of [-1,0,1])ctx.fillText(tick,mid+tick*200/L,441)
    for(let k=0;k<2;k++){
      ctx.strokeStyle=k?'#1659bb':'#97aabf';ctx.lineWidth=k?5:3;ctx.setLineDash(k?[]:[8,7]);ctx.beginPath()
      for(let x=-200;x<=200;x++){
        const q=x/200*L*(j?2*Math.PI/(k?factor:1):1)
        ctx.lineTo(mid+x,400-310*Math.exp(-q*q))
      }ctx.stroke()
    }
  }
}
function packet(){
  const slider=$('ptime'),btn=$('playPacket'),ctx=$('packet').getContext('2d')
  let playing=false,start=0
  function draw(t){
    $('pt').textContent=t.toFixed(2)
    ctx.clearRect(0,0,960,470)
    ctx.font='26px "Segoe UI", sans-serif';ctx.fillStyle='#486080';ctx.textAlign='center'
    for(let x=-5;x<=25;x+=5)ctx.fillText(x,200+x*25,428)
    ctx.fillText('x',934,428)
    ctx.fillText('|ψ(x,t)|²',76,54)
    ctx.beginPath();ctx.moveTo(30,388);ctx.lineTo(935,388);ctx.strokeStyle='#9ba8bb';ctx.lineWidth=2;ctx.stroke()
    for(const [j,u] of [0,t].entries()){
      const sd=Math.sqrt(1+u*u/4)
      ctx.beginPath()
      for(let i=30;i<=935;i++){
        const z=((i-200)/25-2*u)/sd
        ctx.lineTo(i,388-318/sd*Math.exp(-.5*z*z))
      }
      ctx.lineWidth=j?5:3;ctx.strokeStyle=j?'#1d5ec3':'#9aafca';ctx.setLineDash(j?[]:[9,8]);ctx.stroke()
      if(j){ctx.lineTo(935,388);ctx.lineTo(30,388);ctx.closePath();ctx.fillStyle='#317dd622';ctx.fill()}
    }
  }
  function stop(){cancelAnimationFrame(frame);playing=false;btn.textContent=+slider.value===8?'重播':'播放'}
  function tick(now){
    if(!playing)return
    slider.value=Math.min(8,(now-start)/1000);draw(+slider.value)
    if(+slider.value>=8)stop()
    else frame=requestAnimationFrame(tick)
  }
  btn.onclick=()=>{
    if(playing)return stop()
    if(+slider.value>=8)slider.value=0
    start=performance.now()-Number(slider.value)*1000;playing=true;btn.textContent='暂停';frame=requestAnimationFrame(tick)
  }
  slider.oninput=()=>{stop();draw(+slider.value)}
  draw(0)
}
function switchCard(){
  variant=1-variant
  $('switch').textContent=variant?'切换数据版':'切换诗歌版'
  poster($('poster'),variant)
}
function go(i){
  cancelAnimationFrame(frame)
  page=(i+pages.length)%pages.length
  const p=pages[page],last=page===pages.length-1
  $('stage').className=page?p.tone:'cover'
  document.body.className=p.tone
  $('stage').innerHTML=page?
    '<article><div class="eyebrow">'+pad(page+1)+'　/　'+p.tag+'</div><h1>'+p.head+'</h1><p>'+p.body+'</p><div class="row"><button class="primary" id="next">'+p.action+'</button>'+p.extra+'</div></article><aside>'+p.graphic+'</aside>':
    '<article><canvas id="orb" width="800" height="800" aria-label="流动的蓝白云层圆球"></canvas><div class="eyebrow">'+r.year+'　/　我的 ChatGPT 年度回顾</div><h1>这一年，我问了什么？</h1><p>'+md(r.first)+' — '+md(r.last)+'　·　'+fmt(r.n)+' 条消息　·　'+dates.length+' 天</p><button class="prompt" id="next"><svg viewBox="0 0 24 24"><path d="M3 10v4m4-9v14m5-17v20m5-16v12m4-9v6"/></svg>'+(own()?'从黑洞，聊到「再来一套」':'从第一条消息开始回顾')+'<i>↑</i></button><button class="link" onclick="upload.showModal()">导入自己的聊天记录</button></article>'
  $('counter').textContent=pad(page+1)+' / '+pad(pages.length)
  $('back').disabled=page===0
  $('track').innerHTML=pages.map((a,j)=>'<button aria-label="'+a.tag+'" title="'+a.tag+'" class="'+(j<=page?'seen':'')+'" '+(page===j?'aria-current="step"':'')+' onclick="go('+j+')"></button>').join('')
  Array.from($('chapters').children).forEach((b,j)=>b.toggleAttribute('aria-current',j===page))
  $('next').onclick=()=>last?save($('poster'),variant?'诗歌':'年度数据'):go(page+1)
  if(last){variant=0;poster($('poster'),0)}
  if($('scrub')){
    $('scrub').oninput=e=>readDate(dates[e.target.value])
    $('cal').onclick=e=>{if(e.target.dataset.day)readDate(e.target.dataset.day)}
    readDate(r.peak)
  }
  if($('packet'))packet()
  if($('chirp')){$('chirp').oninput=spectrum;spectrum()}
  if(document.querySelector('.chart'))document.querySelector('.chart .active').click()
  if($('orb'))$('orb').onclick=()=>go(1)
  const c=$('orb')||$('studio')||$('art')
  if(c){
    let prev=-500
    const render=t=>{
      if(t-prev>=(c.id==='studio'?100:45)){
        if(c.id==='orb')orb(c,t)
        else if(c.id==='studio')drawStudio(c,tags(),t)
        else wave(c,t,c.dataset.mode)
        prev=t
      }
      if(!reduced.matches)frame=requestAnimationFrame(render)
    }
    render(0)
  }
  scrollTo(0,0)
}
for(let y=Math.max(r.year,new Date().getFullYear());y>=2022;y--)$('year').add(new Option(y,y))
$('files').onchange=async e=>{
  if(!e.target.files.length)return
  $('err').textContent='正在本地统计…';$('choose').disabled=true
  try{
    let rows=[]
    for(const f of e.target.files)rows=rows.concat(parse(JSON.parse(await f.text()),f.name))
    const next=report(rows,+$('year').value)
    if(!$('allow').checked){delete next.refs;delete next.chain}
    r=next;compose();go(0);$('upload').close();$('err').textContent=''
  }catch(x){$('err').textContent=x.message.startsWith('所选')?x.message:'无法读取，请检查 JSON 文件及格式。'}
  finally{e.target.value='';$('choose').disabled=false}
}
let start
$('stage').ontouchstart=e=>{start=e.target.closest('input,button')?null:e.touches[0]}
$('stage').ontouchend=e=>{
  if(!start)return
  const end=e.changedTouches[0],dx=start.clientX-end.clientX,dy=start.clientY-end.clientY
  if(Math.abs(dx)>65&&Math.abs(dx)>1.4*Math.abs(dy)&&(page>0||dx>0))go(page+Math.sign(dx))
  start=null
}
onkeydown=e=>{
  if(document.querySelector('dialog[open]')||e.target.closest('input,select'))return
  if(e.key==='ArrowRight')go(page+1)
  if(e.key==='ArrowLeft'&&page>0)go(page-1)
}
compose();go(0)

