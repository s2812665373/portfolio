'use strict'
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],main=$('main'),art=$('#art'),c=art.getContext('2d'),sky=$('#sky'),trail=$('#trails'),sayBox=$('output'),img=new Image()
const {sin,cos,PI,hypot,max,min,abs,random}=Math,tau=2*PI,S=994/800,ink='#192951',blue='#82b3df',orange='#fc9d63',milk='#ffeed9',gold='#ffcb77',reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),enter=(s,d=.6)=>reduce?1:ease((t-s)/d)
function surface(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function paint(g,path,fill,stroke,w=2){let p=typeof path==='string'?new Path2D(path):path;if(fill){g.fillStyle=fill;g.fill(p,'evenodd')}if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke(p)}}
function dot(g,x,y,r,color,border,w=2){let a=new Path2D();a.arc(x,y,r,0,tau);paint(g,a,color,border,w)}
function star(g,x,y,r,color=milk,angle=0){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(r,r);paint(g,'M0 -1 Q.09 -.12 .82 0 Q.08 .09 0 1 Q-.13 .08 -.82 0 Q-.1 -.12 0 -1',color);g.restore()
}
function segment(g,x,y,u,v,col,w){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=col;g.stroke()}
function planet(g,x,y,r,a){
 g.save();g.translate(x,y);g.rotate(a);g.scale(r/60,r/60)
 const ring=new Path2D();ring.ellipse(0,0,104,17,0,0,tau);paint(g,ring,null,ink,13);paint(g,ring,null,blue,8)
 dot(g,0,0,60,orange,ink,5)
 g.save();g.clip(new Path2D('M-58 0A58 58 0 1 0 58 0A58 58 0 1 0 -58 0'))
 paint(g,'M-62 -24Q10 -6 69 -23L68 -12Q-12 3 -60 -16Z M-62 21Q19 44 72 22L66 38Q8 58 -60 29Z',milk)
 paint(g,'M-68 3 Q25 26 68 0 L62 7 Q-22 29 -65 17Z M-60 -35 Q-5 -27 60 -37 L59 -42 Q-5 -29 -58 -39Z','#ce6846')
 g.restore()
 const front=new Path2D();front.ellipse(0,0,104,17,0,0,PI);paint(g,front,null,ink,13);paint(g,front,null,blue,8)
 dot(g,-25,-38,6,milk);dot(g,-36,-29,2.4,milk);g.restore()
}
function backdrop(){
 let w=innerWidth,h=innerHeight,d=min(2,devicePixelRatio)
 sky.width=w*d;sky.height=h*d;trail.width=w;trail.height=h
 let g=sky.getContext('2d');g.scale(d,d)
 let seed=54,R=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let j=0;j<7;j++){
  let p=new Path2D();p.ellipse(w*.52,h*.54,w*(.54+j*.063),h*(.34+j*.052),-.37,0,tau)
  paint(g,p,null,j%2?'#91bced30':'#d5e7ff22',1)
 }
 for(let i=0;i<max(100,w*h/5800);i++){
  let x=R()*w,y=R()*h;g.globalAlpha=.28+.6*R()
  if(i%9)dot(g,x,y,R()*1.7+.4,i%3?milk:orange);else star(g,x,y,3+R()*7,i%2?blue:gold,R()*.5)
 }
 g.globalAlpha=1
 if(w/h>1.2){planet(g,w*.069,h*.64,min(w*.047,h*.076),-.34);planet(g,w*1.012,h*.63,w*.055,.45)}
 else{planet(g,w*.85,h*.141,w*.04,-.35)}
}
backdrop();addEventListener('resize',backdrop)
const sounds={}
for(let [id,vol] of Object.entries({orbit:.19,thrust:.17,bot:.39,radio:.25,star:.36})){
 let a=sounds[id]=new Audio(id+'.mp3');a.volume=vol;a.level=vol;a.loop=['orbit','thrust'].includes(id)
}
let enabled=localStorage.futureSound!=='off',leaving=false
function fx(id){let a=sounds[id];if(!enabled||document.hidden||leaving)return;if(!a.loop)a.currentTime=0;a.play().catch(()=>{})}
function sync(){if($("#still").open||!enabled||document.hidden)Object.values(sounds).forEach(a=>a.pause());else{fx('orbit');if(flying)fx('thrust')}}
const audio=$('#audio')
sounds.orbit.onplaying=sounds.orbit.onpause=()=>{let live=!sounds.orbit.paused;audio.classList.toggle('live',live);audio.title=audio.ariaLabel=live?'关闭环境音':'开启环境音'}
audio.onclick=()=>{enabled=sounds.orbit.paused;localStorage.futureSound=enabled?'on':'off';sync()}
const notes=$('#notes')
function note(show){notes.classList.toggle('open',show);$('#notes button').ariaExpanded=show;$('#notes button').textContent=(show?'−':'＋')+'　创作手记'}
notes.onpointerenter=e=>{if(e.pointerType==='mouse')note(true)}
notes.onpointerleave=e=>{if(e.pointerType==='mouse')note(false)}
$('#notes button').onclick=e=>{if(!e.detail||e.pointerType!=='mouse')note(!notes.classList.contains('open'))}
document.addEventListener('pointerdown',e=>{if(!notes.contains(e.target))note(false);if(!audio.contains(e.target))sync()})
document.onvisibilitychange=sync
let t=0,ph=0,first,prev=0,hover='',drag=null,flying=false,pointer={x:400,y:400},wave=-8,pandas=-8,expression=-8,phrase=0,spin=0,boost=-10,finished=-20,mission=false,popUntil=0,headTilt=0
const tasks=['点击宇航员','点击摩天轮','点击机器人','拖动任意行星','点击熊猫发卡'],done=new Set(),modes=all('.choices button')
function tell(msg,x=400,y=400,length=2.55,final=false){
 sayBox.classList.toggle('final',final);sayBox.textContent=msg;sayBox.hidden=false;popUntil=t+length
 const pad=sayBox.offsetWidth*400/main.clientWidth+14
 sayBox.style.left=clamp(x,pad,800-pad)/8+'%';sayBox.style.top=clamp(y,160,747)/8+'%'
}
function progress(){
 $('#mission').hidden=!mission
 $('ol').innerHTML=tasks.map((s,i)=>'<li class="'+(done.has(i)?'done':tasks.findIndex((_,k)=>!done.has(k))===i?'current':'')+'">'+s+'</li>').join('')
 $('#stars').innerHTML=tasks.map((_,i)=>done.has(i)?'<span class="lit">★</span>':'<span>☆</span>').join('')
 $('#stars').ariaLabel='已收集 '+done.size+' 颗星星'
 $('#hint').textContent=flying?'移动驾驶 · 再次点击或 Esc 返航':mission?'星星收集　'+done.size+' / 5':'拖动宇航员，或点一点飞碟'
}
function mode(on){mission=on;done.clear();finished=-20;sayBox.hidden=true;if(flying)drive(false);modes.forEach((b,i)=>b.ariaPressed=Number(on)===i);progress()}
modes.forEach((b,i)=>b.onclick=()=>{if(mission!==!!i||done.size===5)mode(!!i)})
function collect(i){
 if(!mission||done.has(i))return
 done.add(i);progress();setTimeout(()=>fx('star'),i===2||i===0?450:50)
 if(done.size===5)finished=t
}
function drive(on){flying=on;if(on)fx('thrust');else sounds.thrust.pause();progress()}
sync()
const astro={x:463,y:247,dx:0,dy:0,vx:0,vy:0,z:1},ship={x:112,y:654,r:0}
const worlds=[
 {x:698,y:253,r:39,name:'地球',msg:'这里，是我们出发的地方。'},
 {x:726,y:135,r:62,name:'条纹行星',msg:'如果云层之上也有城市呢？'},
 {x:692,y:60,r:42,name:'星环行星',msg:'下一站，去星环上散步。'}
].map((a,i)=>({...a,bx:a.x,by:a.y,id:'p'+i,z:1,back:-10}))
const phrases=['正在连接未来……','检测到一位充满好奇心的地球人！','宇宙很大，想象力更大。','今天的未来，由你设计。']
const positions={astro:[491,221,'宇航员'],wheel:[163,236,'摩天轮'],bot:[166,467,'机器人'],ship:[114,657,'飞碟'],panda:[751,468,'熊猫发卡'],pin:[114,272,'定位'],p0:[698,253,'地球'],p1:[726,135,'条纹行星'],p2:[676,52,'星环行星']}
for(const [id,[x,y,name]] of Object.entries(positions)){
 let b=document.createElement('button');b.style.cssText='left:'+x/8+'%;top:'+y/8+'%';b.ariaLabel=name;b.onclick=()=>{if(id[0]==='p'&&id.length===2&&mission){const a=worlds[+id[1]];a.x-=68;releasePlanet(a)}activate(id)};$('#access').append(b)
}
function activate(id){
 if(flying){drive(false);return}
 switch(id){
 case 'astro':wave=t;fx('radio');tell('你好，地球探索者！\n准备好出发了吗？',astro.x-132,astro.y-87);collect(0);break
 case 'wheel':boost=t;tell('未来城市，已启动！',215,182,1.6);collect(1);break
 case 'bot':phrase=(phrase+1+Math.floor(random()*3))%4;expression=t;fx('bot');tell(phrases[phrase],210,413);collect(2);break
 case 'pin':tell('未来城 · 星区 06　坐标 114, 272',178,245);break
 case 'ship':drive(true);break
 case 'panda':pandas=t;collect(4);break
 default:if(/^p\d$/.test(id)){let a=worlds[+id[1]];tell(a.msg,590,a.y+135)}
 }
}
function releasePlanet(a){a.sx=a.x;a.sy=a.y;a.back=t;collect(3)}
const background=surface(994,994),base=background.getContext('2d'),sprites={}
function sprite(key,box,outline){
 let [x,y,w,h]=box,canvas=surface(Math.ceil(w*S),Math.ceil(h*S)),g=canvas.getContext('2d'),shape=new Path2D(outline)
 g.scale(S,S);g.translate(-x,-y);g.clip(shape,'evenodd');g.drawImage(img,0,0,800,800)
 sprites[key]={x,y,w,h,canvas,shape}
}
function show(key,x=0,y=0,r=0,z=1,sx=x,sy=y,zy=z){
 let a=sprites[key];c.save();c.translate(x,y);c.rotate(r);c.scale(z,zy);c.drawImage(a.canvas,a.x-sx,a.y-sy,a.w,a.h);c.restore()
}
function cover(key,col){paint(base,sprites[key].shape,col,col,2)}
function init(){
 base.scale(S,S);base.drawImage(img,0,0,800,800)
 sprite('helmet',[368,50,324,281],'M372 204L383 186 377 173 393 146 424 130 447 108 486 89Q546 60 562 57Q605 62 664 115Q678 158 685 202Q691 225 659 242L647 264Q650 279 626 286L559 323 484 303 420 283 379 244 369 225Z')
 sprite('arm',[210,155,148,188],'M353 197L337 179 315 163Q301 165 263 193L239 210 234 239 237 248Q211 265 216 307L225 320 243 336 251 333 243 305 257 281 273 282 292 281Q339 258 355 217Z')
 sprite('hand',[361,281,289,240],'M612 289L638 283Q660 353 598 410L578 420 539 468 517 466 456 500 442 510Q394 525 370 496L371 473 402 451 421 456 458 414 502 388 547 347Z')
 sprite('body',[308,88,288,382],'M317 168L321 133 340 124Q415 83 454 104L381 211 364 244 331 297Q319 339 365 357L399 375 413 380 405 404 412 459 466 424 563 360 587 280 465 190 377 207 352 225 345 198Z')
 sprite('pin',[92,246,44,62],'M112 304Q73 254 111 250Q150 251 112 304Z')
 sprite('wheel',[127,161,84,145],'M130 230Q133 163 163 164Q207 164 208 230Q208 298 166 304Q132 299 130 230Z')
 sprite('train',[0,0,316,239],'M0 214Q57 95 185 23Q252 -16 313 14Q97 108 0 236Z')
 sprite('ufo',[0,522,245,258],'M0 571Q43 482 161 565Q236 566 240 650Q240 681 230 694Q238 729 203 728L151 751Q136 770 114 760L52 763Q36 780 16 770L0 755Z')
 sprite('ring',[630,11,120,97],'M655 61Q621 17 653 20L681 22Q728 14 735 57L746 70 738 85 689 101Q657 102 655 61Z')
 for(let a of worlds.slice(0,2)){let {x,y,r}=a;sprite(a.id,[x-r-3,y-r-3,r*2+6,r*2+6],'M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+(r*2)+' 0a'+r+' '+r+' 0 1 0 '+(-r*2)+' 0')}
 sprite('girl',[534,433,266,367],'M553 800L561 751Q518 724 555 640Q570 599 608 597L590 574 628 558 631 520Q592 466 679 441Q791 420 786 549L799 612Q785 650 742 615L752 650Q805 684 748 743L740 800Z')
 sprite('face',[586,434,214,203],'M591 571L626 561 636 516Q584 458 677 440Q787 426 787 555L798 609Q785 644 742 616L706 595 668 601 640 586Q610 622 591 571Z')
 sprite('fingers',[669,535,83,116],'M672 589L696 598 712 590 693 560 700 552 717 575 721 548 730 539 735 571 748 605 745 648 710 646 707 608 677 608Z')
 sprite('panda0',[729,441,43,37],'M733 471L737 450 744 443 757 445 762 452 769 459 764 472Z')
 sprite('panda1',[723,454,58,40],'M726 476L731 464 739 458 750 459 763 457 772 461 778 484 771 491 760 486 743 491Z')
 // Rebuild the small areas normally occluded by the foreground artwork.
 cover('train','#323e72')
 paint(base,'M0 188Q58 86 165 27L199 0H310Q105 114 0 241Z','#323e72')
 paint(base,'M0 228Q75 92 299 10',null,orange,3)
 cover('pin',blue);cover('wheel',blue);dot(base,177,181,13,blue)
 cover('ufo',orange)
 paint(base,'M0 526Q175 477 247 626L228 650 0 698Z',blue)
 paint(base,'M0 774 Q143 756 230 700',null,ink,3)
 paint(base,'M11 752L61 752 45 800H16Z M98 745L146 731 165 800H113Z M193 711L226 681 249 774 230 774Z',orange,orange,3)
 cover('ring','#333f73');paint(base,'M633 20L648 18 647 63 631 52Z','#333f73')
 paint(base,'M699 23Q733 29 735 61L748 77 725 93 667 108 647 92 638 54Z','#333f73')
 cover('p1',blue);cover('p0',blue)
 paint(base,'M666 105L692 65 773 66 799 122 800 190 753 158Z','#333f73')
 paint(base,'M224 331Q260 335 291 359T364 367L431 317',null,blue,25)
 for(const k of ['arm','body','helmet','hand'])cover(k,blue)
 paint(base,'M291 166L333 156 366 184 352 230 295 241Z M322 307L457 311 548 387 497 434 405 438 380 357Z',blue)
 paint(base,'M321 146L349 115 394 93 464 88 517 78 610 78 658 119 648 197 656 211 645 269 654 307 605 391 543 468 435 478 400 396 315 322 234 318 208 275 235 211Z',blue)
 paint(base,'M531 464Q585 419 626 359L641 363 595 436 545 465Z',blue)
 paint(base,'M432 521L436 471 458 481 497 465 551 453 517 523Z',ink)
 for(let [x,y] of [[466,494],[482,486],[506,494],[519,473]]){
  paint(base,'M'+(x-9)+' 525V'+(y+12)+'l9 -12 8 14V525Z','#c3d6ee',ink,3)
  segment(base,x,y+9,x,521,ink,1.6);dot(base,x,y+9,2,milk,ink,1)
 }
 paint(base,'M365 448Q409 439 411 461L414 521H363Z','#ffbd87',ink,3)
 for(let i=0;i<5;i++)segment(base,369+i*7,453,370+i*7,517,milk,3)
 paint(base,'M416 515L416 482Q432 467 447 478L448 523Z',orange,ink,3)
 dot(base,520,170,2.8,milk);star(base,576,292,8,milk);star(base,359,281,6,milk)
 paint(base,'M0 561L119 547Q164 554 237 630L0 698Z',blue)
 paint(base,'M0 687Q133 673 244 646V723L257 766Q219 762 175 800H0Z',orange)
 paint(base,'M0 645Q99 677 283 643',null,ink,14)
 paint(base,'M0 645Q99 677 283 643',null,blue,6)
 for(let j=0;j<3;j++)paint(base,'M'+(22+70*j)+' 712l18 -26h31l-17 26Z',null,'#ffdeba',2)
 cover('girl',ink)
 // Keep original linework in the rotating wheel, removing only the sky.
 for(const k of ['wheel','arm','body','hand','helmet']){
  const a=sprites[k].canvas,g=a.getContext('2d'),im=g.getImageData(0,0,a.width,a.height),v=im.data
  for(let j=0;j<v.length;j+=4){let r=v[j],h=v[j+1],b=v[j+2]
   if(r>96&&r<156&&h>147&&h<197&&b>193&&b<240&&b-r>71)v[j+3]=0
  }
  g.putImageData(im,0,0)
 }
 c.scale(S,S);c.lineJoin='round';c.lineCap='round';requestAnimationFrame(render)
}
function astronaut(dt){
 const a=astro,k=enter(.32,1.25),dx=pointer.x-a.x,dy=pointer.y-a.y
 if(drag?.id!=='astro'){
  for(const [p,v] of [['dx','vx'],['dy','vy']]){a[v]+=(-a[p]*7.5-a[v]*4.1)*dt;a[p]+=a[v]*dt}
 }
 a.dx=clamp(a.dx,-185,99);a.dy=clamp(a.dy,-45,229)
 a.x=463+a.dx+(1-k)*254;a.y=247+a.dy+sin(ph*1.23)*6-(1-k)*268
 let near=hover==='astro'||drag?.id==='astro'
 a.z+=((near?1.12:1)-a.z)*(1-Math.exp(-dt*7))
 const r=.049*sin(ph*.83),w=t-wave
 c.save();c.globalAlpha=k
 let lead='M222 349 C280 '+(361+sin(ph)*18)+' '+(a.x-141)+' '+(a.y+170)+' '+(a.x-63)+' '+(a.y+84)
 paint(c,lead,null,ink,11);paint(c,lead,null,'#496696',2)
 c.translate(a.x,a.y);c.rotate(r);c.scale(a.z,a.z);c.translate(-463,-247)
 paint(c,'M311 180L330 152 356 173 375 203 348 235Z',milk,ink,3)
 c.save()
 let lift=w<2.1?sin(w*PI/2.1):0
 c.translate(327,194);c.rotate(.026*sin(ph*1.27)+lift*(.62+.26*sin(w*8.7)));c.translate(-327,-194)
 paint(c,'M221 289Q210 312 231 325L242 335Q253 341 253 329L242 313 241 296Z','#ffdab8',ink,2.8)
 show('arm');c.restore()
 show('body')
 show('hand',601,312,.026*sin(ph*1.46))
 const tilt=near?clamp(dx/1700,-.092,.092):.009*sin(ph)
 c.save();c.translate(526,208);c.rotate(tilt);c.translate(-526,-208)
 show('helmet')
 c.save();c.clip(new Path2D('M458 126Q471 113 486 134L584 218Q572 265 506 247Q423 228 458 126Z'))
 if(near){c.globalAlpha=.49;c.drawImage(sprites.p0.canvas,486+dx*.115,171+dy*.085,42,42)}
 const glowX=390+(ph%6)*110
 paint(c,'M'+glowX+' 106 q-65 100 57 177',null,'#fff9e580',5);c.restore();c.restore();c.restore()
}
function planets(dt,over=false){
 for(let j of [2,1,0]){
  let a=worlds[j],hovered=hover===a.id||drag?.id===a.id,k=enter(.83+j*.08),f=ease((t-a.back)/1.04)
  if((drag?.id===a.id||hover===a.id||t-a.back<1.05)!==over)continue
  if(drag?.id!==a.id&&a.back>=0){
   a.x=a.sx+(a.bx-a.sx)*f+36*sin(f*PI)*(a.sx<a.bx?1:-1)
   a.y=a.sy+(a.by-a.sy)*f-min(60,a.sy*.48)*sin(f*PI)
  }
  a.z+=((hovered?1.5:1)-a.z)*(1-Math.exp(-dt*9))
  let x=a.x,y=a.y,z=k*a.z
  if(!z)continue
  if(j===2){
   // The lower-right quarter sits behind the striped planet in the print.
   // Complete the occluded disc and ring for when it floats clear.
   c.save();c.translate(x,y);c.rotate(.12*sin(ph*.64));c.scale(z,z)
   c.rotate(.51)
   let orbit=new Path2D();orbit.ellipse(0,0,61,16,0,0,tau)
   paint(c,orbit,null,ink,11);paint(c,orbit,null,milk,7)
   dot(c,0,0,39,orange,ink,2)
   c.save();c.clip(new Path2D('M-38 0A38 38 0 1 1 38 0A38 38 0 1 1 -38 0'))
   c.rotate(-.51);c.rotate(ph*.07)
   c.drawImage(img,670*S,33*S,45*S,24*S,-43,-44,86,88)
   c.restore()
   let band=new Path2D();band.ellipse(0,0,61,16,0,0,PI)
   paint(c,band,null,ink,11);paint(c,band,null,milk,7)
   c.restore()
   c.save();c.translate(x,y);c.rotate(.12*sin(ph*.64));c.scale(z,z)
   c.globalAlpha=.48;dot(c,22*sin(ph*.46),-23+sin(ph*.52)*3,3,milk);c.restore()
  }
  else show(a.id,x,y,ph*(j?-.043:.067),z,a.bx,a.by)
  if(drag?.id===a.id||flying&&hypot(ship.x-x,ship.y-y)<150){
   for(let i=0;i<12;i++){let angle=i*tau/12+ph*.8,R=(a.r*z+16)+(drag?.id===a.id?32*(1-(ph+i*.17)%1):0);star(c,x+cos(angle)*R,y+sin(angle)*R,i%2?5:9,gold)}
  }
 }
}
const circuits=['M712 451V410L724 422V389','M753 451V386L730 364V315','M753 451V395L758 291','M755 441L780 427V347','M756 416L797 394V360','M552 543V497','M573 553V477','M512 530V488']
const routes=circuits.map(d=>{let p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);return p})
const skyPaths=[[[8,460],[14,501],[52,498],[77,518]],[[558,22],[589,41],[730,10],[764,18],[760,51],[793,72]],[[739,794],[780,769],[790,722]]]
function city(dt){
 c.save();let k=enter(.92,.81);c.globalAlpha=k;c.drawImage(background,0,0,800,800)
 const train=ph%15,offset=train<4?0:ease((train-4)/8)*1.62
 c.save()
 c.clip(new Path2D('M0 0H321L322 12Q92 116 0 242Z'))
 c.globalAlpha*=enter(1.37,.56)
 if(offset===0||offset===1.62)show('train')
 c.restore()
 if(offset>0&&offset<1.62){
  c.save()
  c.clip(new Path2D('M0 0H320V12Q92 116 0 242Z'))
  for(let j of [0,-1]){
   let n=offset+j*1.62
   show('train',437,513,n,1)
  }
  c.restore()
 }
 spin+=dt*(hover==='wheel'||t-boost<3?.52:.104)*(reduce?0:1)
 c.save();c.translate(166,233);c.scale(.51,1);c.rotate(spin);c.scale(1/.51,1);show('wheel',0,0,0,1,166,233);c.restore()
 show('pin',112,276+sin(ph*2.8)*5,0,1,112,276)
 for(let j=0;j<3;j++){
  c.strokeStyle=milk;c.lineWidth=3;c.globalAlpha=k*max(0,sin(ph*3-j*.8));c.beginPath();c.arc(291,630,14+j*9,3.77,5.68);c.stroke()
 }
 for(let j=0;j<11;j++){
  c.globalAlpha=k*(.35+.54*max(0,sin(ph*1.45-j*1.6)))
  c.fillStyle=milk;c.fillRect(251+(j%5)*16,427+Math.floor(j/5)*33,5,11)
 }
 c.globalAlpha=k
 for(let [i,p] of routes.entries()){
  let a=p.getPointAtLength(p.getTotalLength()*((ph*.32+i*.273)%1))
  dot(c,a.x,a.y,4,'#51ccff',milk,1)
 }
 for(let j=0;j<7;j++){
  let q=(ph*.11+j*.143)%1
  dot(c,384+153*sin(q*PI),799-267*q,3.5-2*q,milk)
 }
 for(const line of skyPaths){
  line.forEach(([x,y],j)=>{
   if(j){let [X,Y]=line[j-1],f=ease((ph%5.4-j*.38)/.6);segment(c,X,Y,X+(x-X)*f,Y+(y-Y)*f,'#ffebcbaf',1.3)}
   star(c,x,y,6+sin(ph*2+x)*3,milk)
  })
 }
 c.restore()
}
function robot(){
 let hot=hover==='bot',since=t-expression
 if(!hot&&since>2.2)return
 c.save();paint(c,'M156 452Q209 440 212 416L223 431Q212 467 160 477Z','#25446a',ink,2)
 let lensAngle=Math.atan2(pointer.y-476,pointer.x-212)
 dot(c,213,476,11,ink,orange,1.5)
 dot(c,213+cos(lensAngle)*4,476+sin(lensAngle)*4,4,'#96e4ff',milk,1)
 c.translate(187+clamp((pointer.x-167)*.12,-4,4),450+clamp((pointer.y-465)*.1,-3,3));c.rotate(-.48)
 if(since<2&&phrase===2)paint(c,'M0 8C-29 -6 -9 -16 0 -8C10 -16 26 -5 0 8',orange)
 else{
  for(let x of [-9,9]){if(since<.22)segment(c,x-3,0,x+3,0,milk,3);else dot(c,x,-1,3,'#acedea')}
  if(since<2)paint(c,'M-5 3Q0 9 5 3',null,milk,2)
 }
 c.restore()
}
function girl(){
 let k=enter(1.76,.72);if(!k)return
 const close=hover==='girl'||hover==='panda',follow=flying?ship:astro,blink=(ph%4.7)>4.5
 headTilt+=((close?-.052:0)-headTilt)*.12
 c.save();c.globalAlpha=k;c.translate(0,(1-k)*70)
 show('girl');c.translate(697,590);c.rotate(headTilt);c.translate(-697,-590)
 show('face')
 paint(c,'M749 490Q783 504 777 558Q'+(781+sin(ph*2)*4)+' 626 791 604Q785 635 756 617',null,'#31375f',4+sin(ph*2))
 for(let [x,y] of [[645,525],[695,521]]){
  let skin=x===645?'#ffe1ce':'#ffe7d8'
  dot(c,x,y,x===645?6.9:9,skin)
  if(blink)paint(c,'M'+(x-8)+' '+(y-2)+'q8 7 16 -1',null,ink,2.8)
  else{
   let dx=clamp((follow.x-670)/170,-2,2),dy=clamp((follow.y-520)/142,-1.5,1.5)
   dot(c,x+dx,y+dy,x===645?5.4:7,'#17132a');dot(c,x+dx-1.8,y+dy-2,1.5,milk)
  }
 }
 show('fingers',729,630,.018*sin(ph*2.2))
 if(hover==='panda'||t-pandas<2.6){
  paint(c,'M727 470Q733 438 758 444L774 460 778 472 775 493 745 495Z','#30335f')
  for(let j=0;j<2;j++){
   let q=clamp((t-pandas-j*.28)/1.8),b=sin(PI*q),y=459+15*j
   show('panda'+j,751-(52+j*39)*b,y-b*(119-j*29)-(hover==='panda'?10:0),tau*ease(q),1+b*.45,751,y)
  }
 }
 c.restore()
}
let exhaust=[]
function ufo(dt){
 const k=enter(.08,1.06);if(!k)return
 let dx=flying?clamp(pointer.x,74,722):112,dy=flying?clamp(pointer.y,80,725):654+sin(ph*1.86)*5
 const f=1-Math.exp(-dt*(flying?6:4))
 ship.r+=((flying?clamp((dx-ship.x)*.002,-.42,.42):hover==='ship'?(pointer.x-112)*.001:0)-ship.r)*f
 ship.x+=(dx-ship.x)*f;ship.y+=(dy-ship.y)*f
 if(flying){
  sounds.thrust.volume=.045+.18*clamp(hypot(dx-ship.x,dy-ship.y)/125)
  exhaust.push({x:ship.x+random()*67-28,y:ship.y+63,time:t})
 }
 exhaust=exhaust.filter(a=>t-a.time<.74)
 for(let a of exhaust)dot(c,a.x,a.y+85*(t-a.time),5*(1-(t-a.time)/.74),orange)
 c.save();c.translate(ship.x-(1-k)*300,ship.y+(1-k)*190);c.rotate(ship.r);c.scale(flying?.58:1,flying?.58:1);c.translate(-112,-654)
 for(let [j,[x,y]] of [[32,761],[127,750],[212,717]].entries()){
  c.save();c.translate(x,y);c.rotate(-.2-j*.12);c.scale(1,.8+.24*sin(ph*6+j*2))
  paint(c,'M-15 0Q-12 40 0 79Q15 36 15 0Z',orange,ink,2)
  paint(c,'M-10 5L0 50L11 4L0 12Z',milk);c.restore()
 }
 if(ship.x>112||flying){
  c.save();c.clip(new Path2D('M-54 505H1V800H-54Z'))
  paint(c,'M7 565Q-42 581 -47 667Q-54 742 5 758L12 731Z',orange,ink,6)
  paint(c,'M7 561Q-36 584 -32 630Q-34 666 8 670L13 567Z',milk,ink,7)
  paint(c,'M8 582Q-47 621 9 651Z',blue,ink,5)
  paint(c,'M-45 673Q-37 737 3 739',null,ink,6)
  dot(c,-20,679,10,milk,ink,3);c.restore()
 }
 show('ufo')
 for(let [i,[x,y]] of [[39,710],[144,686],[212,620]].entries()){
  c.globalAlpha=.55+.45*sin(ph*4-i*2);dot(c,x,y,9,'#fff8b3')
 }
 c.save();c.clip(new Path2D('M8 632Q15 516 124 579L145 598Q104 649 8 632'))
 paint(c,'M'+(ph*64%244-20)+' 538l-51 106',null,'#fffdf279',10);c.restore()
 c.restore()
}
function hit(x,y){
 if(flying)return 'ship'
 if(hypot(x-ship.x,y-ship.y)<122)return 'ship'
 if(hypot(x-751,y-469)<35)return 'panda'
 if(hypot(x-689,y-536)<101)return 'girl'
 for(let a of worlds)if(hypot(x-a.x,y-a.y)<a.r*a.z+5)return a.id
 if(((x-166)/42)**2+((y-233)/76)**2<1)return 'wheel'
 if(hypot(x-111,y-275)<25)return 'pin'
 if(hypot(x-166,y-467)<72||hypot(x-227,y-465)<31)return 'bot'
 let X=463+(x-astro.x)/astro.z,Y=247+(y-astro.y)/astro.z
 if(['helmet','arm','body','hand'].some(key=>c.isPointInPath(sprites[key].shape,X*S,Y*S*.999)))return 'astro'
 return ''
}
let particles=[],lastPoint=null
function pos(e){
 const r=art.getBoundingClientRect();return {x:(e.clientX-r.x)*800/r.width,y:(e.clientY-r.y)*800/r.height}
}
function aim(e){
 if(!first)return
 pointer=pos(e)
 let {x,y}=pointer,id=hit(x,y)
 if(id==='bot'&&hover!==id&&!drag&&t-expression>2.2&&t-finished>5)tell('正在连接未来……',220,408,1.45)
 if(hover==='bot'&&id!=='bot'&&t-expression>2.2&&!sayBox.classList.contains('final'))sayBox.hidden=true
 hover=id
 if(!drag||drag.pid!==e.pointerId)return
 if(hypot(x-drag.x,y-drag.y)>5)drag.moved=true
 if(drag.id==='astro'&&drag.moved){
  let dx=clamp(drag.ox+x-drag.x,-185,99),dy=clamp(drag.oy+y-drag.y,-45,229)
  astro.vx=clamp((dx-astro.dx)*22,-170,170);astro.vy=clamp((dy-astro.dy)*22,-170,170);astro.dx=dx;astro.dy=dy
 }
 if(drag.world&&drag.moved){
  const a=drag.world;a.x=clamp(drag.ox+x-drag.x,a.r,800-a.r);a.y=clamp(drag.oy+y-drag.y,a.r,800-a.r)
 }
}
main.onpointerdown=e=>{
 if(!first||drag||e.button||e.target.closest('button'))return
 aim(e);let w=worlds.find(a=>a.id===hover)
 drag={...pointer,id:hover,pid:e.pointerId,world:w,ox:w?w.x:astro.dx,oy:w?w.y:astro.dy}
 if(w&&w.back>=0)w.back=-10
 main.setPointerCapture(e.pointerId)
}
main.onpointermove=aim
main.onpointerleave=()=>{if(!drag)hover=''}
main.onpointerup=main.onpointercancel=e=>{
 if(!drag||drag.pid!==e.pointerId)return
 let d=drag;drag=null
 if(d.world&&d.moved){releasePlanet(d.world);hover=''}
 else if(e.type==='pointerup'&&!d.moved){
  if(d.world){d.world.sx=d.world.x;d.world.sy=d.world.y;d.world.back=t-1.05}
  activate(d.id)
 }
 if(e.pointerType!=='mouse')hover=''
}
window.addEventListener('pointermove',e=>{
 if(reduce)return
 if(flying&&!main.contains(e.target))pointer=pos(e)
 let x=e.clientX,y=e.clientY,dx=x-(lastPoint?.x??x),dy=y-(lastPoint?.y??y)
 if(!lastPoint||hypot(dx,dy)>9){particles.push({x,y,dx,dy,start:t});lastPoint={x,y}}
})
window.addEventListener('pointerdown',e=>{
 if(!reduce)for(let j=0;j<8;j++)particles.push({x:e.clientX,y:e.clientY,start:t,b:j*PI/4})
})
const dust=Array.from({length:110},()=>({a:random()*tau,b:random(),r:random()*2+1}))
function cursor(){
 let g=trail.getContext('2d');g.clearRect(0,0,trail.width,trail.height)
 if(!reduce&&t<1.37)for(let p of dust){
  let x=cos(p.a)*p.b*innerWidth*t,y=sin(p.a)*p.b*innerWidth*t
  g.globalAlpha=1-ease((t-.67)/.7)
  segment(g,innerWidth/2+x*.85,innerHeight/2+y*.85,innerWidth/2+x,innerHeight/2+y,p.r<2?orange:milk,p.r*.62)
 }
 particles=particles.filter(a=>t-a.start<.48).slice(-55)
 for(let p of particles){
  let k=(t-p.start)/.48;g.globalAlpha=1-k
  if(p.b!==undefined)star(g,p.x+cos(p.b)*48*k,p.y+sin(p.b)*48*k,6*(1-k),gold)
  else{if(hypot(p.dx,p.dy)>27)segment(g,p.x,p.y,p.x-p.dx*.62,p.y-p.dy*.62,'#ffd9a6aa',1)
  star(g,p.x,p.y+13*k,5*(1-k),orange,k)}
 }
}
function ending(){
 let age=t-finished
 if(age<0||age>5)return
 if(age>1.12&&age<3.65&&!sayBox.classList.contains('final'))tell('未来，始于每一次好奇。',390,660,3.05,true)
 c.save();c.globalAlpha=1-ease((age-3.4)/1.55)
 for(let i=0;i<24;i++){
  let f=i/23,k=ease((age-3.38)/1.6)
  if(f>age)break
  star(c,astro.x+52+(658-astro.x-52)*f+sin(PI*f)*65+cos(i*4)*k*143,astro.y-34+(520-astro.y+34)*f+sin(i)*k*171,7+sin(i+t*5)*3,i%2?milk:gold)
 }
 c.restore()
}
function render(now){
 requestAnimationFrame(render);if(!first)first=now
 if(now-prev<23)return
 let dt=clamp((now-prev)/1000,0,.056);prev=now;t=(now-first)/1000;ph=reduce?0:t
 c.fillStyle='#253668';c.fillRect(0,0,800,800)
 city(dt);planets(dt);astronaut(dt);girl();robot();planets(dt,true);ufo(dt);ending();cursor()
 if(t>=popUntil)sayBox.hidden=true
}
for(const a of all('a'))a.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();if(leaving)return
 leaving=true;let start=performance.now();function fade(now){
  let f=clamp((now-start)/260)
  Object.values(sounds).forEach(a=>a.volume=a.level*(1-f))
  if(f<1)requestAnimationFrame(fade);else location.assign(a.href)
 }requestAnimationFrame(fade)
}
window.onpageshow=e=>{if(e.persisted){leaving=false;Object.values(sounds).forEach(a=>a.volume=a.level);sync()}}
window.onkeydown=e=>{
 if($('#still').open)return
 if(e.key==='Escape'){if(flying)drive(false);else if(notes.classList.contains('open'))note(false);else if(mission)mode(false);else $('footer>a').click()}
 if(e.key==='ArrowLeft')$('nav a').click();if(e.key==='ArrowRight')$('nav a:last-child').click()
}
img.onload=init;img.src='4.jpg'
const still=$('#still')
$('#original').onclick=()=>{note(false);if(flying)drive(false);still.showModal();Object.values(sounds).forEach(a=>a.pause())}
still.onclick=e=>{if(e.target.tagName!=='IMG')still.close()}
still.onclose=sync
