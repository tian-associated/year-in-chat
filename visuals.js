// Deterministic, locally generated textures. No images or fonts are fetched.
function hash(x,y){
  let a=(x*374761393+y*668265263)|0
  a=Math.imul(a^(a>>>13),1274126177)
  return ((a^(a>>>16))>>>0)/4294967296
}
function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y)
  x-=i;y-=j;x=x*x*(3-2*x);y=y*y*(3-2*y)
  return (hash(i,j)*(1-x)+hash(i+1,j)*x)*(1-y)+(hash(i,j+1)*(1-x)+hash(i+1,j+1)*x)*y
}
function skyTexture(){
  const c=document.createElement('canvas')
  c.width=1200;c.height=960
  const ctx=c.getContext('2d'),img=ctx.createImageData(c.width,c.height)
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
    let v=0,s=1/175,h=.56
    for(let i=0;i<7;i++){
      v+=h*noise(x*s+5,y*s*1.6+8);s*=2.06;h*=.51
    }
    const k=(y*c.width+x)*4
    img.data[k]=img.data[k+1]=img.data[k+2]=255
    img.data[k+3]=(v-.33)*435+((hash(x,y)-.5)*11)
  }
  ctx.putImageData(img,0,0)
  return c
}
let texture
function orb(c,t){
  texture??=skyTexture()
  const g=c.getContext('2d'),u=t/1900
  g.clearRect(0,0,800,800);g.save()
  g.translate(400,400);g.scale(1+.019*Math.sin(u*1.6),1+.019*Math.cos(u*1.6))
  g.beginPath();g.arc(0,0,340,0,2*Math.PI);g.clip()
  const base=g.createLinearGradient(0,-340,50,340)
  for(const [k,v] of [[0,'#f1f8ff'],[.28,'#92d2ff'],[.54,'#4290f9'],[.85,'#195ad7'],[1,'#1342aa']])base.addColorStop(k,v)
  g.fillStyle=base;g.fillRect(-360,-360,720,720)
  g.save()
  g.rotate(.24*Math.cos(u*.55)-.2)
  g.drawImage(texture,-615+170*Math.sin(u*.58),-600+70*Math.cos(u*.6))
  g.globalAlpha=.74;g.rotate(.55);g.drawImage(texture,-810+70*Math.cos(u*.43),-530+80*Math.sin(u*.52),1410,900)
  g.restore()
  const shade=g.createRadialGradient(-79,-125,30,-40,-55,405)
  shade.addColorStop(0,'#ffffff33');shade.addColorStop(.65,'#ffffff00');shade.addColorStop(.94,'#2443ae14');shade.addColorStop(1,'#0925723a')
  g.fillStyle=shade;g.fillRect(-350,-350,700,700)
  g.restore()
}
function wave(c,t,mode){
  const g=c.getContext('2d'),u=t/1700
  g.clearRect(0,0,860,700);g.save();g.translate(430,350)
  if(mode==='badge'){
    for(let i=0;i<120;i++){
      let a=i*Math.PI/60+u*.05
      g.save();g.rotate(a)
      const l=225+Math.sin(10*a+u)*35
      g.strokeStyle='hsl('+(30+10*Math.sin(a*4))+' 58% '+(42+10*Math.cos(13*a))+'%)'
      g.lineWidth=3;g.beginPath();g.moveTo(l,0);g.lineTo(l+45+Math.cos(a*10+u)*20,0);g.stroke()
      g.restore()
    }
    g.font='500 98px Georgia';g.fillStyle='#805123';g.textAlign='center'
    g.fillText(String(r.year),0,19);g.font='22px Arial';g.fillText('Y E A R   I N   C H A T',0,80)
  }else{
    for(let j=0;j<60;j++){
      g.beginPath()
      for(let i=-430;i<=430;i+=2){
        const d=i/430,off=j/60
        const y=mode==='pulse'?
          Math.exp(-d*d*5.3)*Math.cos(19*d+4*d*d+j*.042+u*1.5)*197+(j-30)*2.6:
          Math.sin(d*4+u*.42+off*3.4)*Math.cos(d*1.32)*210+(j-30)*4.3
        g.lineTo(i,y)
      }
      g.strokeStyle='hsla('+(195+j*.7)+',68%,'+(47+j*.23)+'%,.7)';g.lineWidth=1.8;g.stroke()
    }
  }
  g.restore()
}
function poster(canvas,kind){
  const g=canvas.getContext('2d')
  const art=document.createElement('canvas')
  drawStudio(art,tags(),0)
  g.fillStyle=kind?'#132336':'#f4f6f9';g.fillRect(0,0,1080,1440)
  g.fillStyle=kind?'#ebf6ff':'#191c20'
  const write=(s,x,y,size,bold=false,w=938)=>{
    g.font=(bold?'600 ':'400 ')+size+'px "Segoe UI","Microsoft YaHei",sans-serif'
    g.fillText(s,x,y,w)
  }
  write('Year in Chat',66,88,40,true);write(String(r.year),893,88,41)
  if(kind){
    g.imageSmoothingEnabled=false;g.drawImage(art,64,148,952,714)
    write(poemTitle,64,966,61,true)
    poemLines.slice(0,4).forEach((s,i)=>write(s,66,1054+66*i,39))
  }else{
    write(award,62,248,83,true)
    g.imageSmoothingEnabled=false;g.drawImage(art,65,310,950,712)
    const stats=[[fmt(r.n),'条消息'],[fmt(r.count),'段对话'],[dates.length,'个活跃日']]
    stats.forEach(([v,k],i)=>{write(v,65+335*i,1157,76,true,285);write(k,68+335*i,1215,33)})
  }
  g.globalAlpha=.68;write('我的 ChatGPT 年度回顾     /     '+r.first.slice(0,10)+' — '+r.last.slice(0,10),65,1360,30)
  g.globalAlpha=1
}
