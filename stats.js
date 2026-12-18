// Public code only. The report contains counts, dates and optional excerpt candidates.
const subjects = {
  '物理探索':/物理|引力波|量子|黑洞|力学|光学|中子|宇宙线|电磁|激光|脉冲|光子|波形|磁场|散射|相对论|光谱|衍射|干涉|粒子|角动量|力矩|热力学|能级|电子云|forbush/i,
  '数学推演':/积分|微分|方程|矩阵|函数|傅里叶|概率|级数|推导|贝塞尔|勒让德|本征|泰勒|拉普拉斯|数学|导数|收敛|向量|线性代数|正交|定理|复变|梯度|卷积/,
  '代码与工具':/python|github|代码|脚本|编程|部署|codex|插件|软件|安装|算法|服务器|obsidian|matlab|latex|api\b|linux|程序|html|报错|网页/i,
  '影像创作':/摄影|照片|相机|视频|剪辑|拍摄|海报|配色|画面|镜头|后期|调色|构图|胶片|修图|尼康|风格|插画|动画|vlog|分镜/i,
  '语言学习':/英语|英文|单词|翻译|语法|六级|雅思|听力|词汇|日语|法语|口语|托福/,
  '写作表达':/润色|文案|演讲|写一|改写|作文|ppt|排版|文章|讲稿|措辞|表述|大纲|读后感|写作/i,
  '科研阅读':/论文|文献|研究|科研|课题|实验|数据分析|申报书|选题|大创|学术|本科生科研|期刊|综述|arxiv|预印本/i,
  '日常规划':/计划|安排|预算|推荐|旅行|购买|行程|路线|住宿|机票|攻略|日程|旅游|美食|餐厅|清单/,
  '星空观测':/天文|观星|望远镜|流星|星空|星系|行星|恒星|星云|银河|月食|日食|赤道仪|星座|星轨/,
  '考试复习':/考试|复习|期末|真题|考点|习题|作业|试卷|解题|做题|考研|模拟题|例题|知识点|答案|练习题/,
  '人文阅读':/历史|文学|哲学|小说|诗歌|读书|作者|散文|隐喻|诗集|电影/,
  '健康运动':/跑步|运动|健身|锻炼|训练计划|配速|徒步|游泳|骑行|公里|瑜伽|马拉松/,
  '厨房实验':/烘焙|菜谱|食谱|面包|咖啡|烹饪|料理|调味|面团|发酵|烤箱|煎蛋/,
  '声音创作':/吉他|音乐|和弦|编曲|钢琴|歌曲|歌词|节奏|乐谱|录音|旋律/
}
const verbs={'追根究底':/为什么|为何|原理|解释|理解|怎么回事|含义|为什么|怎么来的|推导|讲解|what |why /i,'动手制作':/生成|做一|制作|帮我写|画一|设计|写一|编写|输出|搭建|做成|create |generate /i,'来回打磨':/修改|改成|换成|修正|再来|继续|重新|优化|完善|改为|调整|润色|再试|扩充|增加|补充|简化|再做|重写|rewrite/i,'查证比较':/对比|比较|检查|复查|验证|核查|区别|是否|靠谱吗|查找|搜一|搜索|查阅|资料|来源|verify|compare/i}
const common=['帮我','如何','为什么','怎么','能否','能不能','什么','可以','请','给我','再来','生成','我想','如果','有没有','继续','这个','我需要','讲解','分析','写一个','翻译','解释','Can you','How','What','Why','Please']
function dateCN(seconds){return new Date(seconds*1000+28800000).toISOString().replace('Z','+08:00')}
function stamp(date){return Date.parse(date+'T00:00:00+08:00')/1000}
function bump(table,key){table[key]=(table[key]||0)+1}
function ranked(table){return Object.entries(table).sort((a,b)=>b[1]-a[1])}
function tally(dict,s,out){for(const [key,pattern] of Object.entries(dict))if(pattern.test(s))bump(out,key)}
function report(rows,year,until=Date.now()/1000){
  year=Number(year)
  const days={},hours=Array(24).fill(0),months=Array(12).fill(0),week=Array(7).fill(0)
  const topics={},actions={},starts={},byMonth=months.map(()=>({})),daily={},threads=new Map(),seen=new Set()
  const examples=[],lengths=[]
  let chars=0,images=0,files=0,questions=0,em=0,answers=0,n=0,only=0,first,last,marks=0
  const from=stamp(year+'-01-01'),end=stamp((year+1)+'-01-01')
  for(const [id,key,time,txt,dashes,ansLen,im=0,docs=0] of rows.slice().sort((a,b)=>a[2]-b[2])){
    if(!time||time<from||time>=end||time>until)continue
    const dt=dateCN(time),day=dt.slice(0,10),month=Number(day.slice(5,7))-1
    if(!threads.has(id))threads.set(id,{start:day,end:day,keys:new Set()})
    const th=threads.get(id)
    th.end=day;th.keys.add(key)
    if(seen.has(key))continue
    seen.add(key);n++;first??=dt;last=dt
    let ni=0,nf=0
    const s=String(txt||'').replace(/\[User attached (\d+) (image|file)s?; [^\]]{0,100}\]/gi,(_,v,k)=>{
      if(k.toLowerCase()==='image')ni+=+v;else nf+=+v
      return ''
    }).trim()
    images+=Math.max(im,ni);files+=Math.max(docs,nf)
    if(s){
      const len=[...s.replace(/\s/g,'')].length
      lengths.push(len);chars+=len
      if(/[?？]/.test(s))questions++
      marks+=(s.match(/[?？]/g)||[]).length
      const word=common.find(w=>s.toLowerCase().startsWith(w.toLowerCase()))
      if(word)bump(starts,word)
      const hits={}
      tally(subjects,s,hits);tally(verbs,s,actions)
      for(const k in hits){bump(topics,k);bump(byMonth[month],k);bump(daily[day]??={},k)}
      if(s.length>=6&&s.length<=52&&!/[\n@<>]|https?:|[0-9]{6}|微信|地址|密码|身份证|银行卡|电话|邮箱|账号|姓名|隐私|住址|学号|QQ|病历|我叫|全名/i.test(s)){
        examples.push([day,s,Object.keys(hits),id])
      }
    }else only++
    if(ansLen){em+=dashes;answers++}
    bump(days,day);hours[+dt.slice(11,13)]++;months[month]++
    week[(new Date(day).getUTCDay()+6)%7]++
  }
  if(!n)throw Error('所选年份没有带时间的用户消息，请检查文件或年份。')
  lengths.sort((a,b)=>a-b)
  let streak=0,prev=0,run=0,streakEnd
  for(const day of Object.keys(days)){
    const t=Date.parse(day)
    run=t-prev===86400000?run+1:1;prev=t
    if(run>streak){streak=run;streakEnd=day}
  }
  const longest=[...threads.values()].sort((a,b)=>b.keys.size-a.keys.size)[0]
  const rank=ranked(topics),mapped=rank[0]?.[0]
  const picks=[],used=new Set(),links=new Map()
  for(const x of examples){if(!links.has(x[3]))links.set(x[3],[]);links.get(x[3]).push(x)}
  for(const [, ,hits,id] of examples.filter(x=>x[2].includes(mapped))){
    if(used.has(id))continue
    const chain=links.get(id)
    if(chain.length>=2&&chain.some(x=>x[2].includes(mapped))){picks.push(chain);used.add(id)}
  }
  const chain=picks.sort((a,b)=>b.length-a.length)[0]||[]
  const refs=months.flatMap((_,m)=>{
    const month=examples.filter(x=>+x[0].slice(5,7)===m+1&&x[2].length)
    return month.length?[month.sort((a,b)=>b[2].length-a[2].length)[0].slice(0,2)]:[]
  })
  return {year,n,chars,days,hours,months,week,first,last,streak,streakEnd,images,files,questions,marks,em,answers,only,
    median:lengths.length?Math.round((lengths[(lengths.length-1)>>1]+lengths[lengths.length>>1])/2):0,
    count:threads.size,longest:longest.keys.size,longStart:longest.start,longEnd:longest.end,
    many:[...threads.values()].filter(t=>t.keys.size>1).length,rank,actions:ranked(actions),starts:ranked(starts),
    byMonth:byMonth.map(ranked),peak:ranked(days)[0][0],daily:Object.fromEntries(Object.entries(daily).map(([k,v])=>[k,ranked(v)[0][0]])),
    refs,chain:chain.slice(0,3).map(x=>x.slice(0,2))}
}
function parse(data,prefix=''){
  if(!Array.isArray(data))throw Error('请选择解压后的 conversations.json 或分卷')
  const rows=[]
  for(const [j,c] of data.entries()){
    const m=c.mapping||{},visited=new Set(),branch=[]
    let k=c.current_node
    while(k&&Object.hasOwn(m,k)&&m[k]&&!visited.has(k)){
      visited.add(k)
      const {message:a,parent}=m[k]
      if(a&&!a.metadata?.is_visually_hidden_from_conversation)branch.push([a,k])
      k=parent
    }
    let row=null
    for(const [a,k] of branch.reverse()){
      const parts=Array.isArray(a.content?.parts)?a.content.parts:[]
      const text=parts.filter(x=>typeof x==='string').join('\n')
      if(a.author?.role==='user'){
        const im=parts.filter(x=>x?.content_type==='image_asset_pointer').length
        const at=Array.isArray(a.metadata?.attachments)?a.metadata.attachments:[]
        const img=at.filter(x=>x?.mime_type?.startsWith('image/')).length
        row=[c.id||c.conversation_id||prefix+j,a.id||k,Number(a.create_time),text,0,0,Math.max(im,img),at.filter(x=>x?.mime_type&&!x.mime_type.startsWith('image/')).length+Math.max(0,at.filter(x=>!x?.mime_type).length-Math.max(0,im-img))]
        rows.push(row)
      }else if(row&&a.author?.role==='assistant'&&(!a.recipient||a.recipient==='all')&&(!a.channel||a.channel==='final')){
        row[4]+=(text.match(/—/g)||[]).length
        row[5]+=text.length
      }
    }
  }
  return rows
}

