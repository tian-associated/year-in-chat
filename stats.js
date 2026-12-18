function report(rows,year){
 const topics={'物理探索':'物理|引力波|量子|黑洞|力学|光学|中子|宇宙线|电磁|激光|脉冲','数学推演':'积分|微分|方程|矩阵|函数|傅里叶|概率|级数|推导','代码与工具':'python|github|代码|脚本|编程|部署|codex|插件|软件|安装','影像创作':'摄影|照片|相机|视频|剪辑|拍摄|海报|配色|画面|镜头','语言学习':'英语|英文|单词|翻译|语法|六级|雅思','写作表达':'润色|文案|演讲|写一|改写|作文|ppt|排版','科研阅读':'论文|文献|研究|科研|课题|实验|数据分析|申报书','日常规划':'计划|安排|预算|推荐|旅行|购买|行程','星空观测':'天文|观星|望远镜|流星|星空|星系|行星','考试复习':'考试|复习|期末|真题|考点|习题|作业','人文阅读':'历史|文学|哲学|小说|诗歌|读书','健康运动':'跑步|运动|健身|锻炼|训练计划'}
 const days={},hours=Array(24).fill(0),months=Array(12).fill(0),threads=new Map,seen=new Set,rank=Object.entries(topics).map(([k,v])=>[k,0,new RegExp(v,'i')])
 let n=0,chars=0
 for(let [id,key,time,s] of rows){
 const d=new Date(time*1000+28800000)
 if(!time||d.getUTCFullYear()!=year)continue
 threads.set(id,1+(threads.get(id)||0))
 if(seen.has(key))continue
 seen.add(key);n++;chars+=[...s.replace(/\s/g,'')].length
 const date=d.toISOString().slice(0,10)
 days[date]=(days[date]||0)+1;hours[d.getUTCHours()]++;months[d.getUTCMonth()]++
 for(const a of rank)if(a[2].test(s))a[1]++
 }
 if(!n)throw Error('所选年份没有带时间的用户消息')
 let streak=0,last=0,run=0
 for(const day of Object.keys(days).sort()){let t=Date.parse(day);run=t-last===86400000?run+1:1;last=t;streak=Math.max(streak,run)}
 return {year,n,chars,days,hours,months,streak,count:threads.size,longest:Math.max(...threads.values()),rank:rank.filter(a=>a[1]).sort((a,b)=>b[1]-a[1]).map(a=>a.slice(0,2))}
}
function parse(data){
 if(!Array.isArray(data))throw Error('请选择解压后的 conversations.json 或分卷')
 const rows=[]
 for(const [j,c] of data.entries()){
 const m=c.mapping||{},visited=new Set
 let k=c.current_node
 while(k&&m[k]&&!visited.has(k)){
 visited.add(k)
 const {message:a,parent}=m[k]
 if(a?.author?.role==='user'&&!a.metadata?.is_visually_hidden_from_conversation)rows.push([c.id||c.conversation_id||j,a.id||k,a.create_time,(a.content?.parts||[]).filter(x=>typeof x==='string').join('')])
 k=parent
 }
 }
 return rows
}
