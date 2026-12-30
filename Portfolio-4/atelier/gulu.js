const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],figures=all('.figure'),stage=$('#stage'),slider=$('input'),pop=$('#pop'),panel=$('section'),tip=$('#tip'),actor=$('#actor'),A=actor.getContext('2d'),P=$('#process').getContext('2d')
const {sin,cos,PI,abs,min,max,hypot,random}=Math,clamp=(x,l=0,h=1)=>min(h,max(l,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const img=new Image(),sounds={},modes=['晴日邮差','薄荷旅行家','星夜派送员'],drafts=['结构线稿','灰度明暗','彩色完成稿']
let enabled=localStorage.guluAudio!=='off',mode='intro',start=0,t=0,ready=false,look=0,highlight=-1,progress=100,part='',mx=0,my=0,last=0,clean=null,openMail=0,anim={},sceneTime=0,panX=0,panV=0
const age=id=>t-(anim[id]??-99),trigger=id=>anim[id]=t
for(const fx of ['bubble','stamp','pencil','letter']){let a=sounds[fx]=new Audio('gulu-'+fx+'.mp3');a.volume=fx==='pencil'?.24:.45}
function play(id){if(enabled&&!document.hidden){let a=sounds[id];a.currentTime=0;a.play().catch(()=>{})}}
function mute(){$('#mute').classList.toggle('off',!enabled);$('#mute').ariaLabel=enabled?'关闭音效':'开启音效';if(!enabled)Object.values(sounds).forEach(a=>a.pause())}
mute();$('#mute').onclick=()=>{enabled=!enabled;localStorage.guluAudio=enabled?'on':'off';mute()}
function surface(w=360,h=509){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
function draw(g,source){g.clearRect(0,0,360,509);g.drawImage(source,0,0)}
const art=[],themes=[],parts={},paintNames=['奶油黄','焦糖棕','天空蓝','暖橙色','泡泡粉'],paintColors=['#ffda8d','#995d36','#83b4ef','#e99942','#fac2dc']
const cuts={
 far:'M59 190Q99 195 158 154L164 204 125 208 103 222 55 212Z',
 wing:'M5 259Q65 280 161 164L178 181Q114 267 94 292L10 284Z',
 boot:'M96 504L96 456 121 445 124 407 160 407 170 419 187 500Z',
 heel:'M214 443L225 395 253 381 266 390 273 410 326 430 338 485 260 494Z',
 bag:'M248 207L264 211 265 184 308 172 348 231 328 235 338 274 281 306 276 286 290 268 264 248Z',
 paper:'M263 220L265 168 288 170 306 148 344 169 329 207 304 229 284 226Z',
 arm:'M158 159L176 161 185 183 182 194 194 238 192 263 174 274 162 269 166 224Z',
 head:'M127 21H284L277 128 235 142 208 132 187 129 158 125 126 116Z',
 bubble:'M184 125Q189 110 201 116Q211 117 210 134L187 131Z',
 badge:'M181 198Q183 183 194 185Q207 185 212 196Q214 213 199 216Q184 216 181 198Z'
}
function prep(){
 // Register all three drawings in the colour drawing's coordinate system.
 for(let [j,left] of [506,965,0].entries()){
  const a=surface(),g=a.getContext('2d');g.drawImage(img,-left,0)
  const pixels=g.getImageData(0,0,360,509),v=pixels.data
  for(let i=0;i<v.length;i+=4){
   let low=min(v[i],v[i+1],v[i+2]),alpha=clamp((253-low)/(j===0?94:16))
   if(j===0){for(let b=0;b<3;b++)v[i+b]=255-(255-v[i+b])/max(.05,alpha)*1.36;alpha=clamp(alpha*1.28)}
   v[i+3]=alpha*255
  }
  g.putImageData(pixels,0,0);art.push(a);const cv=figures[j].querySelector('canvas');cv.width=360;cv.height=509;draw(cv.getContext('2d'),a)
 }
 const src=art[2].getContext('2d').getImageData(0,0,360,509).data
 for(let j=0;j<3;j++){
  let a=surface(),g=a.getContext('2d'),im=g.createImageData(360,509),out=im.data
  for(let i=0;i<src.length;i+=4){
   let [r,b,c]=[src[i],src[i+1],src[i+2]],y=Math.floor(i/1440),x=(i/4)%360
   let l=.3*r+.56*b+.14*c
   let skin=(y>68+(x-165)*.23&&y<128+(x-165)*.2&&x>145&&x<250)||(x>158&&x<194&&y>162&&y<270&&c>163)
   const blend=(a,b,t)=>a.map((v,h)=>v+(b[h]-v)*t)
   let base=[r,b,c]
   if(j&&!skin){
    let dark=j===1?[123,81,55]:[81,54,86],light=j===1?[139,215,182]:[57,78,143]
    let warm=blend(dark,light,ease((l-136)/77)).map(v=>v+.6*(l-191))
    let cool=(j===1?[242,220,180]:[234,179,78]).map(v=>v+l-176)
    const w=ease((r-c-5)/53),k=ease((c-r-8)/58)
    base=blend(blend(base,warm,w),cool,k)
   }
   for(let h=0;h<3;h++)out[i+h]=base[h]
   out[i+3]=src[i+3]
  }
  g.putImageData(im,0,0);themes.push(a)
 }
 for(let [key,d] of Object.entries(cuts))parts[key]=new Path2D(d)
 buildSprites()
}
const spriteCache=new Map()
function buildSprites(){
 const key=look+':'+highlight
 if(spriteCache.has(key)){layers=spriteCache.get(key);return}
 let source=themes[look]
 if(highlight>=0){
  const a=surface(),g=a.getContext('2d');g.drawImage(source,0,0)
  const im=g.getImageData(0,0,360,509),v=im.data,s=art[2].getContext('2d').getImageData(0,0,360,509).data
  for(let i=0;i<v.length;i+=4){
   let r=s[i],b=s[i+1],c=s[i+2],n=c>r+12?2:c>b+9&&r>210?4:b<163&&r<207?1:r>200&&b<185&&c<133?3:0
   let l=(v[i]+v[i+1]+v[i+2])/3
   for(let j=0;j<3;j++)v[i+j]=n===highlight?v[i+j]*1.09:l*.83+v[i+j]*.17
  }
  g.putImageData(im,0,0);source=a
 }
 let body=surface(),g=body.getContext('2d');g.drawImage(source,0,0)
 layers={body}
 for(let k of ['bubble','paper','head','wing','far','boot','heel','bag','arm','badge']){
  const a=surface(),p=a.getContext('2d');p.clip(parts[k]);p.drawImage(body,0,0);layers[k]=a
  g.globalCompositeOperation='destination-out';g.fill(parts[k])
 }
 spriteCache.set(key,layers)
}
let layers
function ellipse(g,x,y,w,h,color,r=0){g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,r,0,PI*2);g.fill()}
function spark(g,x,y,r,color){
 g.save();g.translate(x,y);g.scale(r,r);g.fillStyle=color;g.fill(new Path2D('M0 -1Q.1 -.1 .85 0Q.1 .14 0 1Q-.12 .13 -.85 0Q-.09 -.15 0 -1'));g.restore()
}
function pose(g,interact){
 let f=reduce?0:t,breath=sin(f*2.3),fly=age('wing'),hop=age('boot'),jump=sin(clamp(hop/.72)*PI)*31+sin(clamp(fly/1.65)*PI)*39
 let bounce=hop>.72&&hop<1.06?sin((hop-.72)*9.24)*.045:0,weight=sin(f*1.64)*2
 let gust=fly<1.65?.17*sin(fly*18):0
 function limb(id,x,y,r=0,dx=0,dy=0,z=1){g.save();g.translate(x+dx,y+dy);g.rotate(r);g.scale(z,z);g.drawImage(layers[id],-x,-y);g.restore()}
 if(interact)ellipse(g,196,494,98-jump*1.4,8-jump*.09,'#85511e22')
 g.save();g.translate(180+weight,497-jump);g.scale(1+bounce*.65,1+breath*.0035-bounce);g.translate(-180,-497)
 limb('far',165,172,-.039*sin(f*3.5+.67)-gust*.63)
 limb('wing',160,182,.056*sin(f*3.6)+gust)
 limb('boot',146,414,.033*sin(f*2.1))
 let kick=max(0,sin(f*1.47))**9
 limb('heel',240,398,-.22*kick-.005*jump,0,-2*kick)
 g.drawImage(layers.body,0,0)
 const bagMotion=.04*sin(f*2.3+.8)+panX+(age('mail')<.5?.13*sin(age('mail')*45):0)
 limb('paper',269,217,bagMotion-.047*sin(f*3),0,2*sin(f*3.2))
 limb('bag',257,216,bagMotion)
 let small=sin(clamp(age('pet')/2.5)*PI)
 if(small>.02){
  g.save();g.translate(181,277-34*small);g.scale(small,small)
  for(let d of [-1,1])ellipse(g,d*11,-11,6,9,'#a77248',d*.35)
  ellipse(g,0,0,16,14,'#bc8551');ellipse(g,0,5,8,6,'#f9e5c7')
  for(let d of [-1,1])ellipse(g,6*d,-2,2,2.6,'#38251e')
  ellipse(g,0,3,2,1.6,'#533623');g.restore()
 }
 let wave=interact?0:sin(clamp(age('wave')/1.7)*PI)
 limb('arm',169,168,wave*(.73+.17*sin(f*12))+.018*sin(f*2.2))
 limb('badge',197,201,part==='badge'||age('badge')<1?f*3:0)
 if(part==='badge'||age('badge')<1)spark(g,208,192,6+sin(f*8)*2,'#fff8b1')
 g.save();g.translate(197,127);g.rotate(.024*sin(f*1.64)+mx*.022);g.translate(-197,-127)
 // Hair tips follow the head with a small phase lag.
 g.save();g.clip(new Path2D('M125 78H164V119H125Z'));g.translate(2*sin(f*3.3),0);g.drawImage(layers.head,0,0);g.restore()
 limb('head',197,127)
 let burst=age('bubble'),blink=1-.97*max(0,1-abs(f%4.4-2.1)/.13)
 for(let [x,y] of [[186,105],[217,113]]){
  ellipse(g,x,y,7,5.6,'#fbf4e7')
  ellipse(g,x+mx*1.9,y+my*1.3,5,blink*(burst<1?5.8:4.3),'#6896e0',.16)
  ellipse(g,x+mx*2,y+my,2.9,blink*3,'#354880')
  ellipse(g,x-1+mx*2,y-1.5+my,1.3,blink*1.1,'white')
 }
 for(let [x,y] of [[186,42],[246,53]]){
  ellipse(g,x,y,5,5,'#fff1d2')
  ellipse(g,x+sin(f*2.4+(age('hat')<2?age('hat')*10:0))*2.3,y,3.1,3.7*(1-.9*max(0,1-abs(f%5-3)/.13)),'#3a3542')
 }
 ellipse(g,198,124,8,5,'#ffe3cc')
 ellipse(g,198,125,burst<1?3.3:2,burst<1?4:1.4,'#ad604a')
 let sz=ease((burst-2)/.63)*(part==='bubble'?1.75:1.1+.26*sin(f*2))
 if(sz>0){ellipse(g,198,124,10.4*sz,10*sz,'#fac1db');limb('bubble',198,124,0,0,0,sz);ellipse(g,198-3.7*sz,124-4*sz,2*sz,1.2*sz,'#fff1f4',-.6)}
 if(burst<1.05)for(let j=0;j<11;j++){let r=17+burst*(42+23*(j%3));spark(g,198+cos(2.4*j)*r,124+sin(2.4*j)*r,7*(1-burst/1.05),'#f58eb9')}
 g.restore();g.restore()
}
function wipe(g,a,k,angle=0){
 if(k<=0)return
 if(k>=1){g.drawImage(a,0,0);return}
 g.save();g.beginPath();g.moveTo(-5,-5);g.lineTo(365,-5)
 for(let x=365;x>=-5;x-=3)g.lineTo(x,-70+654*k+sin(x*.06+angle)*9+sin(x*.48)*3+(x-180)*.16)
 g.closePath();g.clip();if(g===P)g.clearRect(0,0,360,509);g.drawImage(a,0,0);g.restore()
}
function stageAt(v){
 P.clearRect(0,0,360,509)
 const q=v%50
 if(v===100||v===50||v===0){P.drawImage(art[v/50],0,0);return}
 P.drawImage(art[v<50?0:1],0,0)
 wipe(P,art[v<50?1:2],q/50,v*.06)
}
function setMode(next){
 mode=next;document.body.dataset.mode=mode
 figures.forEach(a=>a.inert=mode!=='trio')
 $('#playground').inert=mode!=='play'
 tip.textContent=mode==='play'?'试试戳泡泡，或打开梦想邮包':mode==='intro'?'线条、明暗、色彩，咕噜正在赶来…':mode==='merge'?progress+'%　·　拖动查看创作过程':'选择稿件放大查看，或拖动进度轴'
 if(mode!=='intro')sounds.pencil.pause()
 if(mode!=='play'){part='';$('#label').hidden=true;highlight=-1}
}
function compare(){
 if(ready){highlight=-1;look=0;buildSprites()}
 $('#process').style.transform='';setMode('trio');slider.value=100;progress=100
 figures.forEach((a,i)=>draw(a.querySelector('canvas').getContext('2d'),art[i]))
}
function replay(){if(!ready)return;start=performance.now();setMode('intro');play('pencil')}
function setProgress(n){
 if(!ready)return
 slider.value=n;progress=Number(n);setMode('merge');stageAt(progress)
}
$('#skip').onclick=$('#compare').onclick=$('#exit').onclick=compare
$('#replay').onclick=replay;slider.oninput=()=>setProgress(slider.value)
slider.onpointerdown=()=>play('pencil');slider.onchange=()=>setProgress(slider.value)
all('[data-step]').forEach(b=>b.onclick=()=>setProgress(b.dataset.step))
let hovering=-1
figures.forEach((a,i)=>{
 a.onpointerenter=()=>{hovering=i;if(i===2)trigger('wave');if(!i)trigger('shade')}
 a.onpointerleave=()=>{hovering=-1;if(ready)draw(a.querySelector('canvas').getContext('2d'),art[i])}
 a.onclick=()=>viewer(i)
})
function tick(now){
 requestAnimationFrame(tick);if(now-last<24)return;last=now;t=now/1000
 if(mode==='intro'){
  const f=(now-start)/1000
  if(f<1){
   P.clearRect(0,0,360,509)
   // Reveal the construction drawing in short alternating pencil passes.
   P.save();P.beginPath()
   const rows=[[150,230,165,248],[25,157,0,250],[135,300,300,360],[225,386,530,350],[380,510,715,285]]
   for(const [y,b,delay,d] of rows){let k=clamp((f*1000-delay)/d),h=(b-y)/14
    for(let j=0;j<14;j++){let w=360*clamp(k*14-j);P.rect(j%2?360-w:0,y+j*h,w,h+.5)}}
   P.clip();P.drawImage(art[0],0,0);P.restore()
  }else if(f<2.55)stageAt((f-1)*100/1.55)
  else{
   stageAt(100);$('#process').style.transform='translateY('+(-19*sin((f-2.55)*PI/.35))+'px)'
   if(f>=2.9)compare()
  }
 }else if(mode==='trio'&&hovering!==-1){
  let g=figures[hovering].querySelector('canvas').getContext('2d')
  if(hovering===2){g.clearRect(0,0,360,509);pose(g,false)}
  if(!hovering){draw(g,art[0]);g.save();g.globalAlpha=.64;wipe(g,art[0],clamp(age('shade')*1.36));g.restore()}
 }else if(mode==='play'){
  panV+=-.09*panX;panV*=.82;panX+=panV
  A.clearRect(0,0,456,644);A.save();A.translate(48,80);pose(A,true);A.restore()
 }
}
const spots=[
 ['hat','咕噜侦察帽',205,55,112,54],['wing','风之羽翼',92,220,133,91],['badge','邮差徽章',198,200,30,33],['pet','秘密口袋',184,285,59,50],['bag','梦想邮包',292,237,82,119],['boot','云朵旅行靴',143,457,94,94],['heel','云朵旅行靴',273,443,106,93],['bubble','粉色泡泡',198,124,47,40]]
let hideTime
function label(s){
 clearTimeout(hideTime);let a=$('#label');a.hidden=!s;part=s?.[0]||''
 if(!s)return
 let [id,name,x,y]=s;a.textContent=name
 let left=x<180||id==='bubble'
 a.classList.toggle('leftTag',left);a.style.top=(80+y)/6.44+'%'
 a.style.left=left?'max(11%,calc(50% - 21vw))':'min(87%,calc(50% + 21vw))'
}
for(let s of spots){
 const [id,name,x,y,w,h]=s,b=document.createElement('button')
 b.id=id;b.ariaLabel=name;b.style.cssText='left:'+(x+48)/4.56+'%;top:'+(y+80)/6.44+'%;width:'+w/4.56+'%;height:'+h/6.44+'%'
 $('#hotspots').append(b)
 b.onpointerenter=b.onfocus=()=>label(s)
 b.onpointerleave=b.onblur=()=>label()
 b.onclick=e=>{
  label(s);hideTime=setTimeout(()=>label(),1300)
  if(id==='bubble'&&age('bubble')<2)return
  trigger(id==='heel'?'boot':id)
  if(id==='bubble')play('bubble')
  if(id==='bag')mail()
 }
}
function palette(i){look=i;buildSprites();all('#looks button').forEach((b,j)=>b.classList.toggle('selected',i===j));tip.textContent=i?'配色延伸 · '+modes[i]:'晴日邮差 · 原画配色'}
modes.forEach((n,i)=>{let b=document.createElement('button');b.textContent=n;b.onclick=()=>palette(i);$('#looks').append(b)})
paintNames.forEach((n,i)=>{let b=document.createElement('button');b.style.setProperty('--paint',paintColors[i]);b.title=b.ariaLabel=n
 b.onpointerenter=b.onfocus=()=>{highlight=i;buildSprites();tip.textContent=n}
 b.onpointerleave=b.onblur=()=>{highlight=-1;palette(look)}
 $('#colors').append(b)})
$('#play').onclick=()=>{
 let src=mode==='trio'?figures[2]:$('#process'),r=src.getBoundingClientRect()
 setMode('play');palette(0);tip.textContent='试试戳泡泡，或打开梦想邮包'
 const end=$('#playground').getBoundingClientRect()
 $('#playground').animate([{transform:'translate('+(r.x+r.width/2-end.x-end.width/2)+'px,'+(r.y+r.height/2-end.y-end.height/2)+'px) scale('+r.height/(end.height*.79)+')',opacity:1},{transform:'none',opacity:1}],{duration:reduce?0:680,easing:'cubic-bezier(.24,.77,.26,1)'})
}
document.addEventListener('pointermove',e=>{
 if(pop.open)return
 mx=clamp(e.clientX/innerWidth*2-1,-1,1);my=clamp(e.clientY/innerHeight*2-1,-1,1)
 panV=clamp(panV+e.movementX*.00023,-.028,.028)
})
function dismiss(){clean?.();clean=null;panel.replaceChildren();pop.className=''}
function dialog(kind,markup){
 dismiss();pop.className=kind;panel.innerHTML=markup
 if(!pop.open)pop.showModal()
 pop.scrollTop=0
}
$('.close').onclick=()=>pop.close()
pop.onclick=e=>{if(e.target===pop)pop.close()}
pop.onclose=()=>{dismiss();label()}
function viewer(i){
 dialog('zoom','<div class="viewer"><b>'+drafts[i]+'</b><canvas></canvas><div class="buttons"><button>−</button><button>复位</button><button>＋</button></div></div>')
 const a=$('.viewer canvas'),g=a.getContext('2d'),hands=new Map()
 let x=0,y=0,z=1,dist=0
 function show(){
  const w=a.clientWidth,h=a.clientHeight
  a.width=w*2;a.height=h*2;let k=2*Math.min(w/360,h/509)*z
  g.translate(w+2*x,h+2*y);g.scale(k,k);g.drawImage(art[i],-180,-254.5)
 }
 function zoom(q){z=clamp(z*q,.6,5);show()}
 a.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0016))}
 a.onpointerdown=e=>{a.setPointerCapture(e.pointerId);hands.set(e.pointerId,e)}
 a.onpointerup=a.onpointercancel=e=>{hands.delete(e.pointerId);dist=0}
 a.onpointermove=e=>{
  let old=hands.get(e.pointerId);if(!old)return;hands.set(e.pointerId,e)
  if(hands.size===2){let [u,v]=[...hands.values()],d=hypot(u.clientX-v.clientX,u.clientY-v.clientY);if(dist)zoom(d/dist);dist=d}
  else{x+=e.clientX-old.clientX;y+=e.clientY-old.clientY;show()}
 }
 all('.buttons button').forEach((b,j)=>b.onclick=()=>{if(j===1){z=1;x=y=0;show()}else zoom(j?1.28:.78)})
 show();window.addEventListener('resize',show);clean=()=>window.removeEventListener('resize',show)
}
$('#note').onclick=()=>dialog('notes','<article><h2>咕噜邮差</h2><i>Gulu, the Little Postman</i><h3>原创角色设计与视觉探索</h3><p>咕噜是一名来自云端邮局的小邮差，负责将人们的奇思妙想送往远方。</p><p>角色以圆润的造型和夸张的服装比例塑造亲和、活泼的形象。翅膀围巾、动物造型帽子与斜挎邮包共同构成角色的视觉记忆点，明亮的黄色与蓝色相互映衬，传递轻松、愉悦的情绪。</p><p>从结构线稿、明暗推敲到最终上色，尝试通过造型、色彩与细节赋予角色独特的性格和故事。</p></article>')
$('#profile').onclick=()=>{
 dialog('idcard',`<button class="pass" aria-label="翻转角色工作证"><div class="flipper">
 <div class="front"><strong>✉　云端邮局　 /　工作证</strong><canvas width="360" height="509"></canvas><h2>咕噜 Gulu</h2><div>梦想邮差　·　06-05</div><small>点击翻面　↻</small></div>
 <div class="back"><strong>GULU　 /　角色档案</strong><dl>${[['姓名','咕噜 Gulu'],['职业','梦想邮差'],['居住地','云端邮局'],['性格','好奇、乐观、偶尔迷糊'],['喜欢','吹泡泡、收集邮票、探索未知'],['特殊能力','将想象装进信封'],['随身物品','飞行围巾、神秘邮包、云朵旅行靴']].map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')}</dl><h2>叮咚！你的梦想送到了！</h2><small>点击翻面　↻</small></div>
 </div></button>`)
 draw($('.front canvas').getContext('2d'),art[2])
 let a=$('.pass');a.onclick=()=>a.classList.toggle('flip')
 a.onpointermove=e=>{let r=pop.getBoundingClientRect();a.style.transform='perspective(800px) rotateY('+((e.clientX-r.left)/r.width-.5)*16+'deg) rotateX('+(0.5-(e.clientY-r.top)/r.height)*12+'deg)'}
 a.onpointerleave=()=>a.style.transform=''
}
const letters=['亲爱的探索者，\n请保管好你的好奇心，\n它是通往未知世界的邮票。','今天也许没有画出满意的作品，\n但每一笔，都在悄悄靠近你想成为的人。','有些地方，地图上找不到。\n不过没关系，想象力可以带你抵达。']
let order=[]
function mail(){
 if(openMail)return
 const bag=$('#bag'),r=bag.getBoundingClientRect()
 openMail=setTimeout(()=>{
  openMail=0;if(mode!=='play'||pop.open)return
  dialog('mail','<div class="mailbox"><button id="envelope" aria-label="打开信封"><span>G</span></button><p>轻点或拖动封口，打开来信</p></div>')
  const a=$('#envelope'),end=a.getBoundingClientRect()
  a.animate([{transform:'translate('+(r.x+r.width/2-end.x-end.width/2)+'px,'+(r.top-end.top-end.height/2)+'px) scale(.12) rotate(24deg)'},{transform:'translateY(-32px) scale(.68) rotate(-14deg)',offset:.64},{transform:'none'}],{duration:780,easing:'ease-out'})
  let y=null
  a.onpointerdown=e=>{a.setPointerCapture(e.pointerId);y=e.clientY}
  a.onpointermove=e=>{if(y!==null&&abs(e.clientY-y)>14)unseal()}
  a.onpointerup=()=>y=null
  a.onclick=unseal
 },400)
}
function unseal(){
 const a=$('#envelope');if(!a||a.classList.contains('opening'))return
 a.classList.add('opening');play('letter')
 let timeout=setTimeout(writeLetter,440);clean=()=>clearTimeout(timeout)
}
function writeLetter(){
 if(!order.length)order=[0,1,2].sort(()=>random()-.5)
 let str=letters[order.pop()]
 dialog('message','<article><button class="seal" aria-label="盖章">云端邮局<br>✉<br>GULU</button><div class="script"></div><div class="buttons"><button id="again">再收一封</button><button id="save">收好信件</button></div></article>')
 let a=$('.script'),j=0
 const timer=setInterval(()=>{a.textContent=str.slice(0,++j);if(j===str.length)clearInterval(timer)},65)
 clean=()=>clearInterval(timer)
 $('.seal').onclick=e=>{play('stamp');e.currentTarget.animate([{scale:1.36,opacity:.45},{scale:.92,offset:.46},{scale:1}],300)}
 $('#again').onclick=()=>{play('letter');writeLetter()};$('#save').onclick=()=>pop.close()
}
const trail=$('#trail'),ctx=trail.getContext('2d')
function fit(){trail.width=innerWidth;trail.height=innerHeight}
window.addEventListener('resize',fit);fit()
let dots=[]
document.addEventListener('pointermove',e=>{
 if(pop.open||reduce||e.pointerType==='touch'||e.target.closest('button,a,input,canvas')){dots=[];ctx.clearRect(0,0,trail.width,trail.height);return}
 const p=dots.at(-1)
 if(!p||hypot(e.clientX-p.x,e.clientY-p.y)>4)dots.push({x:e.clientX,y:e.clientY,at:performance.now()})
})
function trace(now){
 requestAnimationFrame(trace);if(!dots.length)return
 ctx.clearRect(0,0,trail.width,trail.height)
 dots=dots.filter(p=>now-p.at<360).slice(-24)
 ctx.lineWidth=1.5;ctx.setLineDash([4,6]);ctx.strokeStyle='#8a694983';ctx.beginPath();dots.forEach(p=>ctx.lineTo(p.x,p.y));ctx.stroke()
}
function init(){prep();ready=true;requestAnimationFrame(tick);requestAnimationFrame(trace);if(reduce)compare();else replay()}
img.onload=init;img.src='5.jpg'
window.onkeydown=e=>{
 if(pop.open||e.target===slider)return
 if(e.key==='Escape'){if(mode==='trio')$('footer a').click();else compare()}
 if(e.key==='ArrowLeft')$('nav a').click();if(e.key==='ArrowRight')$('nav a:last-child').click()
}
