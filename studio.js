/* Midnight study. All graphics are drawn on an integer grid. */
function drawStudio(canvas, keywords = [], t = 0) {
  if (canvas.width !== 256) canvas.width = 256
  if (canvas.height !== 192) canvas.height = 192
  if (canvas.style) canvas.style.imageRendering = 'pixelated'
  const g = canvas.getContext('2d')
  const { sin, cos, floor, round, sqrt, abs, PI } = Math
  const tags = keywords.join(' ')
  const physics = /物理|引力|宇宙|黑洞|天体|量子/.test(tags)
  const astro = /星空|天文|观星|天体|航天/.test(tags)
  const code = /代码|工具|编程|程序|开发|软件|技术|计算机/.test(tags)
  const camera = /影像|摄影|照片|拍摄|美术|设计|图像|视觉|画面|艺术/.test(tags)
  const math = /数学|推演|演算|推导|建模|物理|算法/.test(tags)
  const reading = /科研|论文|研究|阅读|考试|文献|学习|复习/.test(tags)
  const night = '#17162f', ink = '#241b3a', lilac = '#a993d2'
  const sand = '#ffc481', cream = '#ffe9ad', white = '#fff8d4'
  const s = t / 1000
  let state = 667
  function rand(n) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return floor(n * state / 4294967296)
  }
  function box(x,y,w,h,c) {
    g.fillStyle = c
    g.fillRect(round(x),round(y),w,h)
  }
  function px(x,y,c) { box(x,y,1,1,c) }
  function line(x,y,a,b,c,w=1) {
    let n = Math.max(1,abs(x-a),abs(y-b))
    for(let i=0;i<=n;i++) box(x+(a-x)*i/n,y+(b-y)*i/n,w,w,c)
  }
  function oval(x,y,rx,ry,c) {
    for (let i=-ry;i<=ry;i++) {
      let r=round(rx*sqrt(1-i*i/((ry+.35)*(ry+.35))))
      box(x-r,y+i,2*r+1,1,c)
    }
  }
  function halo(x,y,r,c,strength) {
    let a=g.globalAlpha
    g.globalAlpha=a*strength/10
    for(let i=1;i<=10;i++) oval(x,y,round(r*i/10),round(r*i/10),c)
    g.globalAlpha=a
  }
  function spark(x,y,c,size=1) {
    box(x-size,y,2*size+1,1,c)
    box(x,y-size,1,2*size+1,c)
    px(x,y,white)
  }
  function bands(x,y,w,h,colors) {
    colors.forEach((c,i) => {
      let start=round(y+h*i/colors.length)
      let end=round(y+h*(i+1)/colors.length)
      box(x,start,w,end-start,c)
      if(i) for(let a=0;a<w;a+=3) px(x+a,start-1,c)
    })
  }
  g.save()
  g.setTransform(1,0,0,1,0,0)
  g.globalAlpha=1
  g.globalCompositeOperation='source-over'
  box(0,0,256,192,ink)

  // Blue hour, seen through three panes of glass.
  bands(43,0,184,100,['#191943','#1d2151','#222962','#263370','#2b3c82','#334690',
    '#3c51a0','#485cb2','#5964ba','#706ec4','#8c73c3','#aa7fc2','#c58ab9',
    '#de92aa','#f5a099','#ffb18a','#ffcd95'])
  for(let i=0;i<280;i++) {
    let x=46+rand(179), y=rand(75)
    if(i<170) y=round(62-.46*(x-53)+rand(22)-11)
    if(y>0&&y<73) px(x,y,['#817fca','#657dcc','#789bdf','#adbdec'][rand(4)])
  }
  for(let i=0;i<48;i++) {
    let x=46+rand(177), y=2+rand(63)
    if(i%7===0) {
      halo(x,y,5,'#9feaff',.35)
      spark(x,y,'#abebff',1+(sin(s*2+i)>.7?1:0))
    } else px(x,y,sin(s*2+i)>.25?white:'#a3c6eb')
  }
  let meteor=(s+.7)%8
  if(meteor<1.65) {
    let x=round(132-meteor*28), y=round(6+meteor*16)
    for(let i=0;i<24;i++) if(y-.57*i>0) px(x+i,y-.57*i,
      ['#d3f3ff','#98dbee','#7aadf0','#6384cb'][floor(i/6)])
    spark(x,y,white)
  }
  if(physics) {
    // An edge-on disc, with a second, lensed arc above it.
    halo(149,36,34,'#eb7084',.49)
    halo(149,36,22,'#ffaf65',.43)
    for(let r=19;r>=14;r--) {
      let c=['#ffefad','#ffbd6d','#fb875a','#e66b62','#bd5c76','#9a5985'][r-14]
      for(let a=0;a<170;a++) {
        let u=PI*(a/170+.91)
        px(149+r*cos(u),36+r*sin(u)-r*cos(u)*.18,c)
      }
    }
    oval(149,36,13,13,'#ffac68')
    oval(149,36,12,12,'#211838')
    oval(149,36,11,11,'#10102b')
    for(let i=0;i<8;i++) {
      let r=39-i*3, c=['#a76084','#d96b72','#f5815b','#ffa353','#ffc169','#ffe190','#ffe6a5',white][i]
      for(let j=0;j<320;j++) {
        let u=j*PI/319, x=r*cos(u)
        let y=sin(u)*(8-i*.64)
        box(149+x,36+y-.21*x,1,2,c)
        if(abs(x)>13) box(149+x,36-y*.58-.21*x,1,2,c)
      }
    }
    for(let i=0;i<105;i++){
      let a=PI*(i/104),x=14*cos(a)
      px(149+x,36+14*sin(a)-x*.21,'#ffb874')
    }
    spark(128,41,'#fff6ba')
  } else {
    halo(148,31,29,'#ffdf96',.26)
    oval(148,31,13,13,'#fcc189')
    oval(148,30,12,12,'#ffeab2')
    oval(153,26,11,11,'#343c82')
    oval(154,25,10,10,'#2e3e85')
    spark(155,27,'#ffc9a4')
    spark(162,20,'#d0ebfb',2)
    if(astro) {
      let constellation=[[111,38],[115,25],[127,28],[125,40],[129,46],[125,54],[130,59]]
      constellation.forEach(([x,y],i)=>{
        if(i) line(...constellation[i-1],x,y,'#739dd1')
      })
      constellation.forEach(([x,y])=>spark(x,y,'#a9d5ff'))
    }
  }
  for(let i=0;i<17;i++) {
    let x=43+rand(145), y=56+rand(26)
    const c=y>72?'#ffb69d':'#b286d2'
    box(x,y,10+rand(24),1,c)
    box(x+9,y-1,3+rand(8),1,c)
    box(x-4,y+2,6,1,c)
  }
  for(let x=44;x<225;x++) {
    let y=round(88+sin(x/13)*3+sin(x/6)*2-cos(x/28)*4)+rand(2)
    box(x,y,1,119-y,'#8868a1')
  }
  for(let i=0;i<2;i++){
    for(let x=44;x<225;){
      let w=4+rand(8), y=rand(12)+84+9*i
      box(x,y,w,119-y,i?'#343568':'#58548a')
      box(x+1,y-2,2,2,i?'#343568':'#58548a')
      for(let v=y+2;v<118;v+=4) for(let u=x+1;u<x+w-1;u+=3) {
        let pick=rand(9)
        if(pick<4) box(u,v,2,1,[sand,'#9aa2e7','#e49c90','#6a83b7'][pick])
      }
      x+=w+rand(2)
    }
  }
  line(109,69,109,94,'#45416f')
  box(106,77,7,2,'#443967');box(107,79,5,5,'#4b4674')
  box(107,80,5,1,sand);line(109,82,104,96,'#494372',2)
  line(109,82,113,96,'#494372',2)
  if(s%2<1.4){halo(109,68,4,'#ff715e',.6);px(109,68,white)}

  // Reflections and deep blue woodwork.
  g.globalAlpha=.08
  for(let x of [53,60,97,191,211]){
    line(x,0,x-9,57,'#b5efff',3)
    line(x+5,0,x-4,57,'#a7ddfd')
  }
  g.globalAlpha=1
  for(let [x,w] of [[40,8],[86,5],[199,5],[222,8]]) {
    box(x,0,w,121,night)
    box(x+1,0,1,119,'#3f4162')
    box(x+w-1,0,1,119,'#595382')
    box(x+w-1,73,1,43,'#a4798c')
  }
  box(42,116,184,10,night); box(42,116,184,1,'#efae86')
  box(42,117,184,3,'#755879');box(42,120,184,1,'#433455')
  box(0,0,40,128,'#382950')
  box(230,0,26,128,'#61405a')
  box(230,0,3,128,'#453452');box(236,0,1,128,'#72516b')
  for(let i=0;i<70;i++) px(237+rand(19),rand(126),'#815668')
  for(let [x,y] of [[231,12],[239,38]]) {
    box(x+1,y+2,17,21,'#493148');box(x,y,17,21,'#dca480')
    box(x+2,y+2,13,14,'#70527f')
    oval(x+11,y+6,2,2,sand)
    for(let i=0;i<13;i++) {
      let h=round(4+sin((i+y)*.44)*2)
      box(x+2+i,y+16-h,1,h,'#493958')
    }
    box(x+5,y-2,7,4,'#b67556')
  }

  // Shelf.
  box(0,33,47,8,night);box(0,33,47,2,'#ad6570')
  box(0,35,46,3,'#774361');box(39,38,4,5,night)
  for(let i=0;i<6;i++){
    let x=i*5-2,h=19+rand(14)
    box(x,33-h,5,h,ink)
    box(x,34-h,4,h-1,['#5d557d','#bd5966','#a87460','#46828b','#655876','#bc694e'][i])
    box(x,36-h,3,1,'#e4a47b');box(x,29,3,1,'#dfa176')
  }
  function leaf(x,y,d,c){
    box(x,y,2,3,c);box(x+d,y+1,2,3,c);px(x+d*2,y+4,c)
  }
  for(let [x,y] of [[31,26],[36,20],[40,24],[43,26],[45,29],[39,29]]) {
    oval(x,y,4,3,'#215362');oval(x,y-1,3,2,'#33817d')
    box(x-1,y-2,3,1,'#7cbd92')
  }
  box(31,27,11,6,'#bb674e');box(30,26,13,2,'#f09867')
  for(let k=0;k<3;k++){
    let x=35+k*7,h=[23,36,15][k]
    for(let j=0;j<h;j++){
      let u=x+round(sin(j*.4))
      px(u,27+j,'#317276')
      if(!(j%4)) leaf(u,27+j,j%8===0?1:-1,j%8===0?'#5fa37d':'#3d837a')
    }
  }
  // A string of small lamps.
  for(let i=0;i<84;i++){
    let x=i+3,y=round(43+12*sin(i/84*PI)+i*.04)
    px(x,y,ink)
    if(i%13===1){
      box(x-1,y+1,3,2,'#52415c');halo(x,y+4,8,'#ffa852',.51)
      oval(x,y+4,1,2,sand);box(x,y+3,1,2,white)
    }
  }

  // Desktop.
  box(0,126,256,66,ink)
  box(0,127,256,61,'#965059')
  for(let y of [127,145,166]){
    box(0,y,256,1,'#64394f');box(0,y+1,256,1,'#c16b5e')
  }
  for(let i=0;i<245;i++) box(rand(252),129+rand(58),2+rand(19),1,['#a85953','#7f4453','#b36155'][rand(3)])
  g.globalAlpha=.18
  oval(181,147,98,40,'#ffc34d');oval(187,145,67,29,'#ffcb62')
  oval(190,144,46,20,'#fff291')
  g.globalAlpha=1
  box(0,188,256,1,'#f18a66');box(0,189,256,3,'#52344e')
  box(0,190,256,2,'#392945')

  // A telescope or a little climbing monstera.
  if(astro){
    line(71,87,60,115,night,2);line(71,87,82,115,night,2)
    line(71,87,71,113,ink,2)
    line(70,87,59,115,'#80607c')
    box(68,84,8,6,night);box(69,84,6,2,'#cb8777')
    line(52,94,86,73,night,4)
    line(56,89,85,71,night,8)
    line(58,89,85,72,'#b5add2',6)
    line(58,88,84,72,cream,2)
    line(75,78,80,86,ink,2);line(83,71,88,79,ink,4)
    line(85,71,90,79,'#7789ba',2)
  } else {
    for(let k=0;k<5;k++){
      line(59,115,53+k*6,82+rand(18),'#19545b')
      let x=53+k*6,y=81+rand(5)
      line(59,115,x,y,'#277064')
      oval(x,y,3,5,'#235364');oval(x+1,y,2,4,'#479283');px(x+3,y,'#8fcca2')
    }
    box(55,104,16,12,'#6f374e');box(56,105,13,10,'#ac5d57')
    box(54,103,18,3,'#f19a62')
  }
  // Enamel angle lamp.
  oval(225,139,18,5,'#71404d')
  oval(228,137,17,5,ink);oval(228,135,16,4,'#ae5545')
  oval(228,134,14,3,'#e8824d');box(216,132,9,1,sand)
  for(let [x,y,a,b] of [[226,132,235,89],[231,133,240,89],[235,88,207,62],[240,85,211,59],[207,60,196,73]]){
    line(x,y,a,b,ink,3);line(x,y,a,b,'#d1744c')
  }
  for(let [x,y] of [[238,88],[209,62],[229,132]]){
    oval(x,y,5,5,ink);oval(x,y,4,4,'#a34845');oval(x-1,y-1,2,2,sand);px(x,y,'#af5847')
  }
  // Soft cone of warm light.
  for(let i=0;i<55;i++){
    g.globalAlpha=.16*(1-i/65)
    box(175-i*.56,83+i,34+i,1,'#ffbc4d')
  }
  g.globalAlpha=1
  halo(192,91,44,'#ffa327',.49)
  halo(190,90,25,'#ffe888',.57)
  line(200,67,197,75,ink,5)
  line(200,67,197,75,'#e28449',3)
  for(let i=-20;i<=20;i++){
    let h=round(16*sqrt(1-(i/21)**2)),y=86+round(i*.27)
    box(193+i,y-h,1,h+2,ink)
    if(abs(i)<20) box(193+i,y-h+1,1,h,i<1?'#ee793e':i<13?'#da563b':'#a43e3c')
    if(i>=-13&&i<=3) px(193+i,y-h+2,'#ffbd68')
    if(i>=-11&&i<=-4) box(193+i,y-h+3,1,3,'#ff9d4e')
    if(abs(i)<19) {
      box(193+i,y-2,1,5,'#ffb75a')
      box(193+i,y,1,round(4*sqrt(1-(i/19)**2)),white)
    }
  }
  oval(191,88,5,4,white);halo(191,89,15,'#ffec89',.32)
  // Large foliage and a ceramic planter on the left.
  for(let [x,y,d] of [[4,71,-1],[0,85,-1],[20,71,1],[27,84,1],[12,63,1],[6,96,-1],[22,99,1],[30,92,1]]) {
    line(13,119,x,y,'#2e6c69',2)
    for(let j=-8;j<8;j++){
      let w=round(5*cos(j*PI/16)),u=x-d*j*.40
      box(u-w,y+j,2*w+1,1,'#194659')
      box(u,y+j,w+1,1,'#338378')
      if(j>-7&&j<5) px(u+w,y+j,'#78ae83')
    }
  }
  oval(12,135,20,4,'#5d334c')
  box(0,111,25,24,ink);box(0,112,23,21,'#88404a');box(7,112,14,21,'#be5950')
  box(18,112,4,20,'#e27d56');box(0,109,26,6,ink)
  box(0,110,24,3,'#f59d61');box(0,110,11,3,'#bc5a4b')
  for(let x=0;x<22;x+=6){line(x,121,x+3,124,'#f9ac6e');line(x+3,124,x+6,121,'#f9ac6e')}

  // Books and a sleeping ginger cat. Its breathing is just one pixel.
  function book(x,y,w,h,c) {
    box(x,y,w,h,night);box(x+1,y+1,w-2,h-2,c);box(x+1,y+1,w-2,1,'#ffbd82')
    box(x+6,y+2,w-9,h-4,'#cf9877');box(x+7,y+2,w-10,1,'#ffdd92')
    box(x+w-13,y+2,3,h-1,'#d9544c')
  }
  oval(49,148,33,5,'#67394f')
  book(22,139,54,10,'#3f8c8b');book(24,132,54,8,'#bc514f')
  book(21,123,52,10,reading?'#6c6186':'#b36749')
  let breath=Number(sin(2.1*s)>.4)
  oval(43,113,20,11+breath,ink);oval(43,113,19,10+breath,'#e68444')
  oval(43,111,17,8+breath,'#ffb357')
  oval(44,110-breath,12,6,'#ffc46f')
  for(let i=0;i<3;i++) {
    line(33+i*5,106-breath,36+i*5,110-breath,'#de7840',2)
  }
  for(let j=0;j<8;j++){
    box(49,100+j,1+j,1,ink);box(69-j,100+j,1+j,1,ink)
    if(j>1){box(50,100+j,j-1,1,'#ee8f58');box(70-j,100+j,j-1,1,'#ee8f58')}
  }
  oval(59,113,12,9,ink);oval(59,113,11,8,'#ffb663')
  oval(59,117,9,4,'#ffe5a8')
  box(58,105,2,4,'#db6a37');box(54,106,2,2,'#db6a37');box(62,106,2,2,'#db6a37')
  for(let x of [52,62]) {box(x,113,4,1,ink);px(x+3,112,ink)}
  box(58,115,2,1,'#9a4945');px(59,116,'#9a4945')
  box(49,116,4,1,'#e8865a');box(65,116,4,1,'#e8865a')
  oval(52,121,5,2,cream);oval(63,121,4,2,cream)
  for(let i=0;i<26;i++) {
    let x=31+12*cos(1.8+.098*i), y=116+i*.93
    if(i>17)x+=sin(s*1.4)*(i-17)/6
    oval(x,y,4,4,ink)
  }
  for(let i=0;i<26;i++){
    let x=31+12*cos(1.8+.098*i),y=116+i*.93
    if(i>17)x+=sin(s*1.4)*(i-17)/6
    oval(x,y,3,3,i>21?cream:i%8<4?'#faad53':'#dd703e')
  }

  // Laptop in the middle of the desk.
  oval(128,160,60,7,'#653246')
  box(83,94,89,51,night);box(85,92,85,55,night)
  box(85,93,85,1,'#c4aed3');box(84,94,1,49,'#edaf94')
  box(170,94,1,49,'#ffc278');px(127,95,'#949cc4')
  box(87,97,81,42,'#18253e')
  if(code) {
    box(87,97,81,5,'#375373')
    for(let k=0;k<3;k++) box(89+4*k,99,2,2,['#fa795a',sand,'#90dfad'][k])
    box(87,102,17,37,'#263b53')
    for(let i=0;i<8;i++){
      box(89,105+4*i,2,2,'#6992ab');box(93,105+4*i,4+rand(6),1,'#94bcc4')
      let x=107+(i%4)*2
      for(let k=0;k<3;k++){
        let w=4+rand(10)
        box(x,105+4*i,w,2,['#76d9d3','#e48cba','#ffbb87','#9f99e8'][(k+i)%4])
        x+=w+2
      }
    }
    if(s%1<.68)box(107,136,4,1,'#a9fff3')
    if(math) {
      box(130,113,36,22,'#101a37');box(131,114,34,20,'#1f3b55')
      for(let i=0;i<32;i++) px(132+i,124+(1+i*.19)*sin(i*.65+s),'#78f3c7')
    }
  } else {
    bands(87,97,81,42,['#293971','#3f6292','#6ea7b4','#ffc385','#eba16a','#be7585'])
    oval(142,116,7,7,cream)
    for(let x=87;x<168;x++){
      let y=round(122+5*sin(.14*x)+sin(.5*x))
      box(x,y,1,139-y,'#6f6398')
      y=round(129+4*cos(.19*x)+sin(.6*x))
      box(x,y,1,139-y,'#39497b')
      y=round(134+3*sin(.17*x))
      box(x,y,1,139-y,'#26325c')
    }
    for(let k=0;k<13;k++) px(88+rand(79),98+rand(11),white)
    if(reading||math) {
      box(93,103,34,31,ink);box(94,104,32,29,'#ffdcac')
      box(94,104,32,4,'#3b838a')
      for(let i=0;i<6;i++) box(97,110+3*i,14+rand(11),1,'#ae756e')
      box(109,117,15,14,'#fff2c7')
      if(math) {
        for(let i=0;i<14;i++) px(109+i,124+4*sin(.53*i+s),'#40868a')
      } else for(let i=0;i<4;i++){
        let h=3+rand(9)
        box(111+3*i,130-h,2,h,'#398989')
      }
    }
  }
  box(91,141,74,2,'#625b7e')
  for(let i=0;i<19;i++){
    let x=83-floor(i*.5)
    box(x,144+i,255-2*x,1,night)
    box(x+2,144+i,251-2*x,1,i>=16?'#81708f':'#bcb0bd')
    px(x+1,144+i,'#e1c6bc')
  }
  box(75,162,105,2,'#40304c');box(76,161,103,1,'#ffdfb3')
  for(let k=0;k<4;k++){
    for(let j=0;j<13;j++){
      box(90-k+j*6,146+k*3,5,2,'#403853')
    }
  }
  box(113,155,25,2,'#4d4562');box(112,158,27,3,'#a093ab')
  px(172,162,'#7ce3cf')

  // Tea, pencils, field notes.
  oval(193,147,15,4,'#733945');oval(193,145,13,3,'#d57642')
  oval(204,135,6,6,ink);oval(204,135,5,5,'#f79253');oval(204,135,3,3,'#ca7b50')
  box(182,127,21,17,ink);oval(192,143,10,3,ink)
  box(183,128,19,15,'#ce5941');oval(192,142,9,3,'#ce5941')
  box(187,128,13,15,'#ef7c46');box(196,128,3,14,'#ffb45d')
  oval(192,127,10,3,cream);oval(192,127,8,2,'#753b37')
  box(187,126,6,1,'#d57a42');spark(191,137,cream,2)
  for(let i=0;i<2;i++)for(let j=0;j<19;j++){
    let h=(j+s*7)%19
    g.globalAlpha=.55*sin(PI*h/19)
    px(189+6*i+2*sin(h*.45-s*3+i),124-h,white)
  }
  g.globalAlpha=1
  for(let i=0;i<5;i++){
    line(244+i*2,144,238+5*i,115+i%3*3,ink,3)
    line(244+i*2,144,238+5*i,115+i%3*3,[sand,'#bd5850','#54a697','#956493',cream][i])
  }
  box(238,132,18,23,ink);box(239,133,17,20,'#285862')
  box(240,133,8,19,'#327f7a');box(240,133,2,19,'#89b68f')
  box(239,133,17,2,'#eaba77')

  for(let i=0;i<29;i++){
    let x=166+floor(i*.33),y=154+i
    for(let k=0;k<2;k++){
      let u=x+31*k,dy=k?0:2
      box(u-1,y+dy+2,34,1,ink)
      box(u,y+dy+1,32,1,'#db8058')
      box(u+1,y+dy,30,1,k?'#ffedb0':'#ffcf8a')
      box(u+2,y+dy,2,1,'#ffe8a5')
    }
  }
  for(let i=0;i<8;i++) box(172+i,160+3*i,13+rand(10),1,'#aa6953')
  box(172,160,12,2,'#c75043')
  if(math){
    line(209,160,214,177,'#a66e60')
    line(209,171,231,169,'#a66e60')
    for(let i=0;i<19;i++){
      px(211+i,169-5*sin(.4*i),'#377c7c')
      px(211+i,169-5*cos(.4*i),'#df7043')
    }
  } else {
    for(let i=0;i<6;i++) box(205+i,159+3*i,14+rand(8),1,'#ae715c')
    box(208,168,12,2,'#d8765a')
  }
  line(233,156,243,176,'#71374b',3)
  line(233,155,243,175,'#f2983a',2);line(233,155,243,175,cream)
  line(243,175,245,178,ink);box(232,154,3,3,'#d74c49')

  // One camera or a pile of field journals.
  if(camera){
    oval(31,175,26,5,'#4b2a48')
    box(8,149,44,26,night);box(12,147,8,3,night);box(24,143,17,8,night)
    box(10,150,40,8,'#b2a3aa');box(12,149,7,1,cream)
    box(27,145,11,6,'#716786');box(28,146,8,3,night)
    box(10,158,40,15,'#3d344e');box(12,159,6,13,'#5e4960')
    box(42,152,6,3,ink);box(43,152,4,2,cream);px(16,153,'#ec684b')
    for(let [r,c] of [[13,night],[12,'#9b7f88'],[11,ink],[9,'#706883'],[8,night],
                        [7,'#2b586a'],[5,'#356d83'],[4,'#1d2648']]) oval(32,163,r,r,c)
    box(27,159,4,2,'#a5edf0');box(30,158,2,2,'#c7f6e5');px(36,166,lilac)
  } else {
    book(1,168,47,11,'#853d4f');book(0,158,51,10,'#39736f')
    book(3,149,42,10,'#e98b54')
    oval(21,149,13,2,'#61334a')
    for(let x of [14,29]){
      oval(x,146,7,4,ink);oval(x,146,6,3,'#99616b')
      line(x-4,146,x-2,144,'#ffbf7c')
    }
    box(20,145,3,1,ink);line(34,144,41,139,ink)
  }
  for(let j=0;j<12;j++) box(55+floor(j*.2),165+j,15,1,'#ffd35f')
  box(55,165,15,2,'#ffaf4a');box(58,170,8,1,'#c78254');box(59,173,6,1,'#d39153')
  // A fountain pen.
  line(93,177,136,173,'#72364c',4);line(93,176,136,172,'#2d474f',3)
  line(93,176,136,172,'#7cab9f');box(99,176,2,3,sand)
  line(136,172,141,173,'#f3c27e',2);px(142,173,ink)
  g.restore()
}
