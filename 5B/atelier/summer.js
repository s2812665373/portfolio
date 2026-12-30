'use strict'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const main=$('main'),img=$('img'),screenCanvas=$('main canvas'),ctx=screenCanvas.getContext('2d'),garden=$('.garden canvas')
const W=600,H=600*1494/1056,S=1056/W,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const {min,max,sin,cos,PI,abs,hypot}=Math,clamp=(n,a=0,b=1)=>min(b,max(a,n))
function ease(v){v=clamp(v);return v*v*(3-2*v)}
function surface(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function glow(c,x,y,r,color,alpha=1){
 if(alpha<=0)return
 c.save();c.globalAlpha=alpha
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
let seed=32
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const title=$('h1')
title.innerHTML=Array.from(title.textContent).map((s,i)=>'<span style="--delay:'+(1.14+i*.128)+'s">'+s+'</span>'+(i===2?'<br>':'')).join('')
let note=$('#notes'),button=$('#notes button')
function paper(v){note.classList.toggle('open',v);button.ariaExpanded=v;button.innerText=(v?'−':'＋')+'　创作手记'}
note.onpointerenter=e=>{if(e.pointerType==='mouse')paper(true)}
note.onpointerleave=e=>{if(e.pointerType==='mouse')paper(false)}
button.onclick=e=>{if(!e.detail||e.pointerType!=='mouse')paper(!note.classList.contains('open'))}
const ambient=new Audio('summer.mp3'),rustle=new Audio('vine.mp3'),bell=new Audio('glint.mp3'),audio=[ambient,rustle,bell],sound=$('#sound')
ambient.loop=true;ambient.volume=.31;rustle.volume=.22;bell.volume=.37
let enabled=localStorage.summerSound!=='off',leaving=false
function play(a){if(!enabled||leaving||document.hidden)return;if(a!==ambient)a.currentTime=0;a.play().catch(()=>{})}
function syncSound(){const live=!ambient.paused;sound.classList.toggle('live',live);sound.title=sound.ariaLabel=live?'关闭环境音':'打开环境音'}
ambient.onplaying=ambient.onpause=syncSound
sound.onclick=()=>{enabled=ambient.paused;localStorage.summerSound=enabled?'on':'off';if(enabled)play(ambient);else audio.forEach(a=>a.pause())}
document.addEventListener('pointerdown',e=>{if(!note.contains(e.target))paper(false);if(!sound.contains(e.target))play(ambient)})
document.onvisibilitychange=()=>document.hidden?audio.forEach(a=>a.pause()):play(ambient)
play(ambient)
for(const a of all('a'))a.onclick=e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey)return
 e.preventDefault();if(leaving)return;leaving=true
 let t=performance.now(),vol=audio.map(a=>a.volume)
 function fade(now){let v=clamp((now-t)/390);audio.forEach((a,i)=>a.volume=vol[i]*(1-v));if(v<1)requestAnimationFrame(fade);else location.assign(a.href)}
 requestAnimationFrame(fade)
}
window.onpageshow=e=>{if(e.persisted){leaving=false;ambient.volume=.31;rustle.volume=.22;bell.volume=.37;play(ambient)}}
window.onkeydown=e=>{if(e.key==='Escape'){if(note.classList.contains('open'))paper(false);else $('header a').click()}if(e.key==='ArrowRight')$('nav a:last-child').click();if(e.key==='ArrowLeft')$('nav a').click()}

// Reuse the original pigment inside each silhouette. The hidden strip underneath
// is interpolated once in the browser so a moved blade leaves no duplicate.
const bg=surface(1056,1494),base=bg.getContext('2d',{willReadFrequently:true})
function lift(rect,d,width=0,alpha=1){
 const [X,Y,ww,hh]=rect,x=Math.floor(X*S),y=Math.floor(Y*S),w=Math.ceil(ww*S),h=Math.ceil(hh*S)
 const tile=surface(w,h),c=tile.getContext('2d',{willReadFrequently:true})
 c.setTransform(S,0,0,S,-x,-y);let p=new Path2D(d)
 c.lineWidth=width;c.lineCap='round';c.lineJoin='round'
 if(width)c.stroke(p);else c.fill(p)
 c.resetTransform()
 const matte=c.getImageData(0,0,w,h).data
 c.globalCompositeOperation='source-in';c.drawImage(bg,-x,-y)
 if(ww<50&&!width){
  const leaf=c.getImageData(0,0,w,h)
  for(let i=0;i<leaf.data.length;i+=4){
   let chroma=leaf.data[i]-leaf.data[i+2]
   leaf.data[i+3]*=ease((chroma-42)/69)
  }
  c.putImageData(leaf,0,0)
 }
 const pixels=base.getImageData(x,y,w,h),data=pixels.data
 for(let j=0;j<h;j++){
  const start=4*j*w
  for(let i=1;i<w-1;i++){
   if(!matte[start+i*4+3])continue
   let l=i-1
   while(i<w-1&&matte[start+i*4+3])i++
   const r=i
   for(let n=l+1;n<r;n++){
    let v=(n-l)/(r-l),k=start+n*4,a=matte[k+3]/255*alpha
    for(let b=0;b<3;b++)data[k+b]=data[k+b]*(1-a)+a*(data[start+l*4+b]*(1-v)+data[start+r*4+b]*v)
   }
  }
 }
 base.putImageData(pixels,x,y)
 return {tile,x:x/S,y:y/S,w:w/S,h:h/S}
}
let girl,tree
const vines=[
 [191,85,141,226,[125,75,78,169],'M192 86Q183 118 180 151Q172 197 142 226',6],
 [284,50,243,248,[232,43,64,217],'M284 51Q261 117 261 176Q258 224 243 247',5],
 [352,84,355,170,[327,77,43,104],'M352 85Q328 111 349 146Q355 153 354 170',4],
 [422,46,345,258,[330,35,111,239],'M420 50Q392 88 389 146T389 209Q367 241 346 257',5],
 [454,86,392,235,[376,69,98,190],'M454 87Q422 165 415 180L392 210 398 236',4]
].map(([x,y,tx,ty,rect,path,width],i)=>({x,y,tx,ty,rect,path,width,v:0,a:0,i}))
const leaves=[[127,221],[331,259]].map(([x,y],i)=>({x,y,bx:x,by:y,i,angle:0,tilt:0,scale:1,mode:'rest',btn:all('.blade')[i]}))
// Soft shafts from the gaps in the upper canopy. Each band broadens with
// distance, loses intensity, and drifts with the neighbouring branch.
const shafts=[
 [387,37,.90,26,410,.17],[401,35,.88,7,472,.14],
 [426,53,.79,13,574,.20],[442,50,.77,34,540,.22],
 [455,58,.74,5,468,.17],[451,103,.63,17,487,.15],
 [461,119,.61,6,530,.12],[470,168,.47,26,470,.11]
].map(([x,y,slope,width,length,strength],i)=>{
 const tex=surface(136,540),p=tex.getContext('2d')
 for(let row=0;row<540;row++){
  const u=row/540, radius=15+u*52
  const edge=p.createLinearGradient(68-radius,0,68+radius,0)
  edge.addColorStop(0,'#ffea9900');edge.addColorStop(.45,'#ffe89e')
  edge.addColorStop(.58,'#ffedabef');edge.addColorStop(1,'#ffeb9e00')
  p.fillStyle=edge;p.globalAlpha=ease(u/.09)*(1-u)**1.65
  p.fillRect(0,row,136,1)
 }
 return {x,y,slope,width,length,strength,tex,i}
})
function sunlight(){
 const rise=reduce?1:ease((t-.48)/1.94)
 for(const b of shafts){
  const f=phase*(.49+.022*b.i)+b.i*1.51
  ctx.save()
  ctx.translate(b.x+sin(f)*2,b.y)
  ctx.rotate(Math.atan(b.slope)+.01*sin(phase*.52)+.003*sin(f))
  ctx.globalAlpha=b.strength*rise*(.94+.18*cos(f)+.26*(1-ease((t-2.1)/2)))
  ctx.drawImage(b.tex,-b.width*1.5,0,b.width*3,b.length)
  ctx.restore()
 }
}
// One local contrast pass at the illustration's native resolution before
// extracting the moving layers. Limit gain near high-contrast edges.
function restoreDetail(){
 const w=bg.width,h=bg.height,soft=surface(w,h).getContext('2d')
 soft.filter='blur(2.1px)';soft.drawImage(img,0,0)
 const tex=base.getImageData(0,0,w,h),p=tex.data,low=soft.getImageData(0,0,w,h).data
 for(let i=0;i<p.length;i+=4){
  const d=(p[i]-low[i])*.27+(p[i+1]-low[i+1])*.62+(p[i+2]-low[i+2])*.11
  const gain=clamp(d*.58,-12,12)
  for(let c=i;c<i+3;c++)p[c]=(p[c]-120)*1.07+120+gain
 }
 base.putImageData(tex,0,0)
}
function layers(){
 base.drawImage(img,0,0);restoreDetail()
 leaves[0].image=lift([102,197,49,43],'M111 216Q114 209 124 209L139 204 143 213 141 226 123 234 111 231Z')
 leaves[1].image=lift([311,239,38,39],'M317 259L323 252 322 244 337 246 344 253 343 266 333 273 318 269Z')
 vines.forEach(v=>v.image=lift(v.rect,v.path,v.width))
 girl=lift([219,246,168,586],'M340 274L345 273 351 280 354 272 357 257 361 258 362 261 366 261 367 265 370 266 372 277 361 296 355 315 348 373 355 397 349 430 363 476 338 515 350 537 364 630 332 633 326 765 325 813 306 817 301 789 312 746 304 632 303 665 293 760 300 782 288 811 267 816 267 804 275 779 274 627 237 615 243 584 246 568 245 497 234 490 241 483 233 458 249 439 268 422 293 416 271 407 274 384 287 365 312 362 327 369 330 381 337 368 346 298Z M256 494L267 493 264 519 259 539Z')
 tree=lift([461,137,139,293],'M474 162Q484 145 497 146L553 163 597 212 594 365 576 408 531 393 497 349 472 281Z')
}
function branch(c,x,y,L,angle,level,paint){
 c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=c.strokeStyle=paint;c.lineWidth=L*.021
 c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(L*.63,L*.15,L,0);c.stroke()
 if(level>0)for(let j=0;j<3;j++)branch(c,L*(.46+j*.25),L*.035,L*(.44+rand()*.28),(j===1?-1:1)*(.22+rand()*.63),level-1,paint)
 if(level<2)for(let j=0;j<8;j++){
  c.save();c.translate(L*rand(),0);c.rotate((j%2?1:-1)*(.26+rand()*1.1))
  const l=L*(.37+rand()*.57);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(l*.26,-l*.22,l*.54,-l*.26,l,0);c.quadraticCurveTo(l*.5,l*.31,0,0);c.fill();c.restore()
 }
 c.restore()
}
const shadow=surface(640,930),sh=shadow.getContext('2d')
for(let j=0;j<8;j++)branch(sh,651,j*139-75,210+rand()*135,2.7+rand()*.7,3,'#102e21')
let curtain=surface(600,850),cc=curtain.getContext('2d')
cc.filter='blur(8px)';cc.drawImage(shadow,0,0)
function resize(){
 const w=garden.width=innerWidth,h=garden.height=innerHeight,c=garden.getContext('2d')
 seed=16
 for(let j=0;j<31;j++)glow(c,w*(j%2?1-rand()*.28:rand()*.29),h*rand(),8+rand()*65,'#ffef97',.06+rand()*.18)
 const bed=surface(w,h),pen=bed.getContext('2d')
 for(let layer=0;layer<3;layer++){
  pen.clearRect(0,0,w,h)
  for(let i=layer;i<9;i+=3)branch(pen,i%2?w+10:-10,h*(i/9),min(280,w*.19),i%2?2.74:.48,3,i%3?'#132e2080':'#8aa54d57')
  c.filter='blur('+(2+layer*4)+'px)';c.drawImage(bed,0,0)
 }
 let size=1056
 screenCanvas.width=size;screenCanvas.height=Math.round(size*H/W);ctx.setTransform(size/W,0,0,size/W,0,0)
}
window.addEventListener('resize',resize)
const motes=Array.from({length:84},()=>({x:rand()*600,y:rand()*849,s:rand(),z:rand()*6.28}))
let t=0,phase=0,first,prev=0,pointer={x:-500,y:-500,over:false},holding=null,hover=null,lastRustle=-10,catchTime=-20,caught=null,hx=356,hy=283,sparks=[],autumn=[],nextFall=12,trail=[],lastMark=0,branchWind=0
function place(a,x,y){a.style.left=x/6+'%';a.style.top=y/H*100+'%'}
function drawLeaf(l,x,y,rotation,scale,shine){
 const a=l.image
 ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(scale,scale)
 if(shine){glow(ctx,0,0,31,'#ffb328',.38);ctx.shadowColor='#ffe29b';ctx.shadowBlur=9}
 if(shine)ctx.filter='brightness(1.18) saturate(1.24)';ctx.drawImage(a.tile,a.x-l.bx,a.y-l.by,a.w,a.h)
 ctx.restore()
}
function catchLeaf(l){
 if(caught||t<.03)return
 caught=l;l.mode='held';catchTime=t;holding=null;hover=null;main.style.cursor='default'
 sparks=Array.from({length:21},()=>({angle:rand()*PI*2,speed:25+rand()*56}))
 play(bell)
}
leaves.forEach(l=>l.btn.onclick=()=>catchLeaf(l))
$('#palm').onclick=()=>catchLeaf(leaves[1])
function distance(x,y,a,b){return hypot(x-a,y-b)}
function aim(e){
 const r=main.getBoundingClientRect(),x=(e.clientX-r.left)*600/r.width,y=(e.clientY-r.top)*H/r.height
 const dx=pointer.over?x-pointer.x:0,dy=pointer.over?y-pointer.y:0
 const speed=hypot(dx,dy),wide=e.pointerType==='touch'?32:21,hand=distance(x,y,hx,hy)
 pointer={x,y,over:true}
 if(caught)return
 hover=null
 let nearest=wide
 for(const l of leaves){
  let d=distance(x,y,l.x,l.y)
  if(d<nearest&&(d<hand||hand>wide)){nearest=d;hover=l}
 }
 if(holding){
  if(e.pointerId!==holding.id)return
  let l=holding;l.x=clamp(x,12,588);l.y=clamp(y,13,H-13);l.tilt=clamp(dx*.058,-1,1)
  if(hand<21)catchLeaf(l)
 }else main.style.cursor=hover?'grab':hand<wide?'pointer':'default'
 for(let v of vines){
  const k=(y-v.y)/(v.ty-v.y)
  if(k<.02||k>1.12)continue
  let cx=v.x+(v.tx-v.x)*k+v.a*k
  if(abs(x-cx)<36&&speed>0){
   v.v=clamp(v.v+(Math.sign(dx)||Math.sign(x-cx)||1)*min(105,7+speed*2.25)*k,-231,231)
   branchWind=v.v*.017
   if(t-lastRustle>.7&&speed>2){play(rustle);lastRustle=t}
  }
 }
 if(t-lastMark>.045&&speed>1){
  trail.push({x,y,t,s:rand()});lastMark=t
 }
}
main.onpointermove=aim
main.onpointerdown=e=>{
 if(caught||holding||e.button!==0)return
 aim(e)
 if(hover){holding=hover;holding.mode='drag';holding.id=e.pointerId;main.setPointerCapture(e.pointerId);main.style.cursor='grabbing'}
 else if(distance(pointer.x,pointer.y,hx,hy)<34)catchLeaf(leaves[1])
}
main.onpointerup=main.onpointercancel=main.onlostpointercapture=e=>{
 if(!holding||holding.id!==e.pointerId)return
 let l=holding;holding=null;hover=null;main.style.cursor='default'
 if(distance(l.x,l.y,hx,hy)<36)catchLeaf(l)
 else{l.mode='fall';l.since=t;l.startX=l.x;l.startY=l.y;l.duration=clamp((H-l.y)/115,1.25,6.5)}
}
main.onpointerleave=()=>{pointer.over=false;hover=null}
function strips(a,step,transform){
 const scale=1/S
 for(let j=0;j<a.tile.height;j+=step){
  let height=min(step,a.tile.height-j)
  let [dx,dy,w=1]=transform(a.y+j*scale)
  ctx.drawImage(a.tile,0,j,a.tile.width,height,a.x+dx,a.y+j*scale+dy,a.w*w,height*scale+.55)
 }
}
function scene(dt,age){
 ctx.drawImage(bg,0,0,W,H)
 const calm=reduce?0:1
 let reach=calm*(.5-.5*cos(phase*1.18))**4
 let rise=-4.4*reach,breath=sin(phase*1.83)*.91*calm
 let curl=caught?ease(age/.45)*(1-ease((age-3.25)/.75)):reach*.23
 hx=356+1.6*reach;hy=283+rise+breath
 place($('#palm'),hx,hy)
 strips(girl,3,y=>{
  let toe=ease((y-782)/30),skirt=ease((y-534)/94)*(1-ease((y-627)/9)),shirt=ease((y-407)/53)*(1-ease((y-495)/47)),hair=ease((y-356)/38)*(1-ease((y-403)/15))
  let finger=1-ease((y-258)/29),pinch=.14*curl*finger
  let dx=1.6*reach*(1-ease((y-282)/134))+hair*sin(phase*2.8+y*.06)*1.23+shirt*sin(phase*2+y*.047)*1.17+skirt*sin(phase*2.44+y*.031)*2.7
  return [dx+pinch*(356-girl.x),rise*(1-toe)+breath*(1-ease((y-408)/132))+finger*7*curl,1-pinch+shirt*breath*.006]
 })
 branchWind*=Math.exp(-dt*2.4)
 strips(tree,7,y=>[sin(phase*1.53+y*.011)*1.55+branchWind*ease((y-137)/160),sin(phase+y*.019)*.7])
 for(let v of vines){
  v.v+=(-70*v.a-3.35*v.v)*dt;v.a=clamp(v.a+dt*v.v,-35,35)
  let shift=v.a+sin(phase*(1.06+v.i*.167)+v.i)*2.1*calm
  strips(v.image,5,y=>{let k=clamp((y-v.y)/(v.ty-v.y));return [shift*k*k,-shift*shift*k*k/(2*(v.ty-v.y))]})
  v.offset=shift
 }
 ctx.save();ctx.globalAlpha=.15+.041*sin(phase*1.1);ctx.globalCompositeOperation='multiply'
 ctx.drawImage(curtain,-74+sin(phase*.62)*16,cos(phase*.57)*13-68,674,998)
 ctx.restore()
 ctx.save();ctx.globalCompositeOperation='screen'
 sunlight()
 glow(ctx,452+sin(phase*.73)*9,80,142,'#ffe78f',.094+.026*sin(phase*1.1))
 const hot=ease(age/.8)*(1-ease((age-3.35)/1.2))
 for(const [j,a] of motes.entries()){
  let x=a.x+11*sin(phase*.47+a.z),y=(a.y+849-(phase*(4+a.s*4))%849)%849
  if(j<27){
   let f=ease(age/.78)*(1-ease((age-.85)/1.55))
   x+=(hx-x)*f;y+=(hy-y)*f
   glow(ctx,x,y,13+17*a.s,'#ffe996',.056*(1+sin(a.z+phase*1.4)))
  }
  ctx.fillStyle='#ffefad';ctx.globalAlpha=(.48+.45*sin(a.z+phase))*a.s
  ctx.beginPath();ctx.arc(x,y,.39+a.s*.95,0,PI*2);ctx.fill()
 }
 ctx.globalAlpha=1
 if(pointer.over)glow(ctx,pointer.x,pointer.y,86,'#ffd776',pointer.y<280?.22:.13)
 trail=trail.filter(a=>t-a.t<1.08)
 for(let a of trail){
  let k=t-a.t;glow(ctx,a.x,a.y,21,'#ffc861',.08*(1-k))
  if(a.y>680)glow(ctx,a.x+8*sin(a.s*20),a.y-21*k,2+a.s*3,'#ffdc80',.7*(1-k))
 }
 if(caught){glow(ctx,hx,hy,105,'#ffc45a',.55*hot);ctx.globalAlpha=.16*hot;ctx.fillStyle='#ffad3a';ctx.fillRect(0,0,W,H)}
 ctx.restore()
}
function leavesFrame(dt,age){
 if(t>nextFall&&!reduce){nextFall=t+11+rand()*10;autumn.push({t,x:389+rand()*160})}
 autumn=autumn.filter(a=>t-a.t<7)
 for(let a of autumn){
  let k=(t-a.t)/7
  ctx.globalAlpha=.52*sin(PI*k);drawLeaf(leaves[0],a.x-136*k+sin(k*11)*47,120+690*k,7*k,.48,false);ctx.globalAlpha=1
 }
 for(let l of leaves){
  const shift=l.i?vines[3].offset:vines[0].offset
  let target=l===hover||l===holding?1.33:1,angle=.1*sin(phase*2+l.i)+shift*.023
  if(l.mode==='rest'){
   let u=l.i&&!reduce?1-ease((t-.41)/2):0
   l.x=l.bx+shift+u*76+sin(u*8)*u*25;l.y=l.by-u*201-shift*shift/293;angle+=u*5
  }else if(l.mode==='drag'){
   l.tilt*=Math.exp(-dt*3);angle=l.tilt+.11*sin(phase*4)
  }else if(l.mode==='fall'){
   let k=clamp((t-l.since)/l.duration),u=t-l.since
   l.x=clamp(l.startX+sin(3.7*u)*27+sin(u*1.7)*17,12,588)
   l.y=l.startY+(H+20-l.startY)*k**1.19+sin(6*u)*4
   angle=sin(u*3.7)*.8+.55*u
   if(k>=1){l.mode='rest';l.scale=0}
  }else{
   l.x=hx-1;l.y=hy-5;target=.84;angle=age*.17
   if(age>3.55){let a=ease((age-3.55)/1.05);l.x+=(l.bx-l.x)*a;l.y+=(l.by-l.y)*a-sin(a*PI)*31}
   if(age>4.6){l.mode='rest';caught=null}
  }
  l.scale+=(target-l.scale)*(1-Math.exp(-dt*9));l.angle+=(angle+(l===hover?.24:0)-l.angle)*(1-Math.exp(-dt*12))
  place(l.btn,l.x,l.y);drawLeaf(l,l.x,l.y,l.angle,l.scale,l===hover||l===holding||l===caught)
 }
 if(caught&&age<2){
  ctx.save();ctx.globalCompositeOperation='lighter'
  for(let p of sparks){let k=clamp((age-.18)/1.75),r=p.speed*(1-(1-k)**3)
   glow(ctx,hx+cos(p.angle)*r,hy+sin(p.angle)*r-14*k,4,'#ffc556',sin(PI*k))}
  ctx.restore()
 }
 $('output').classList.toggle('show',!!caught&&age>.64&&age<3.7)
}
function animate(now){
 requestAnimationFrame(animate)
 if(first===undefined)first=prev=now
 if(now-prev<24&&now!==first)return
 let dt=clamp((now-prev)/1000,0,.055);prev=now;t=(now-first)/1000;phase=reduce?0:t
 scene(dt,t-catchTime);leavesFrame(dt,t-catchTime)
 if(t<2.5&&!reduce){
  let k=1-ease(t/2.45)
  ctx.save();ctx.globalAlpha=k*.7;ctx.fillStyle='#112b20';ctx.fillRect(0,0,W,H)
  ctx.globalAlpha=k;ctx.drawImage(curtain,(1-k)*390,-33,680,940);ctx.translate(600-(1-k)*410,0);ctx.scale(-1,1);ctx.drawImage(curtain,0,0);ctx.restore()
 }
}
function init(){
 layers();resize()
 if(!reduce)screenCanvas.animate([
  {filter:'blur(4px) contrast(.79)',offset:0},
  {filter:'blur(2.1px) contrast(.9)',offset:.4},
  {filter:'blur(0px) contrast(1)',offset:1}
 ],{duration:3200,easing:'ease-in-out'})
 requestAnimationFrame(animate)
}
if(img.complete&&img.naturalWidth)init();else img.onload=init
