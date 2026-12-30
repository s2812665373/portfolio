(async()=>{
const $=q=>document.querySelector(q),d=$('dialog'),pop=$('section'),main=$('main'),foot=$('footer'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
let page=0,board,choice=0,locked=-1,active=false,busy=false,muted=false,token=0,clean=[],last=0,ac,selected=-1
const names=['粉色款','绿色款','橙色款'],titles=['高原祈愿','风过雪域','转动的色彩'],colors=['#ed9398','#55886c','#f68744'],palette=['#ECAFA4','#94B4DB','#F6CF66','#E57541','#4AA577']
const el=(p,c='',t='',tag='div')=>{let a=document.createElement(tag);a.className=c;a.textContent=t;p.append(a);return a}
const button=(p,t,f,c='pill')=>{let b=el(p,c,t,'button');b.onclick=e=>{e.stopPropagation();f(b,e)};return b}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const put=(a,[x,y,w,h],W=805,H=569)=>{Object.assign(a.style,{position:'absolute',left:100*x/W+'%',top:100*y/H+'%',width:100*w/W+'%',height:100*h/H+'%'});return a}
const box=(r,c='',t='',p=board)=>put(el(p,c,t),r)
const hit=(r,t,f,c='hit')=>{let a=put(button(board,'',f,c),r);a.ariaLabel=t;return a}
function play(a,k,time=650,delay=0,other={}){return a.animate(k,{duration:reduce?1:time,delay:reduce?0:delay,easing:'cubic-bezier(.22,.69,.3,1)',fill:'backwards',...other})}
function lift(a,i){play(a,[{opacity:0,translate:'0 2cqw'},{opacity:1,translate:'none'}],690,i*120)}
function range(p,t,v,f,max=100){let a=el(p,'slider','','input');a.type='range';a.max=max;a.value=v;a.ariaLabel=t;a.oninput=()=>f(+a.value);return a}
function drag(a,move,up,start){let pt;a.style.touchAction='none';a.onpointerdown=e=>{if(e.button!==0)return;e.stopPropagation();pt=[e.clientX,e.clientY];a.setPointerCapture(e.pointerId);start?.(e)};a.addEventListener('pointermove',e=>{if(pt)move(e.clientX-pt[0],e.clientY-pt[1],e)});a.onlostpointercapture=e=>{if(pt)up?.(e.clientX-pt[0],e.clientY-pt[1]);pt=null}}
function magnet(a){a.onpointermove=e=>{let r=a.getBoundingClientRect();a.style.translate=(e.clientX-r.x-r.width/2)*.16+'px '+(e.clientY-r.y-r.height/2)*.19+'px'};a.onpointerleave=()=>a.style.translate='';return a}
function pin(x,y,t,f){let a=magnet(button(board,t,f));a.style.cssText='position:absolute;left:'+x/8.05+'%;top:'+y/5.69+'%';return a}
function purge(){clean.splice(0).forEach(f=>f());pop.replaceChildren();token++}
function close(){d.close();purge()}
$('#close').onclick=close;d.oncancel=e=>{e.preventDefault();close()};d.onclick=e=>{if(e.target===d)close()}
function panel(t,c=''){purge();pop.className=c;el(pop,'eyebrow','05   /   ZANGDA CANDY');el(pop,'modalTitle',t,'h2');if(!d.open)d.showModal();pop.scrollTop=0;d.scrollTop=0;return pop}
function hint(t,x=402,y=265,time=2100){board.querySelector('.hint')?.remove();let a=box([x,y,1,1],'hint',t);play(a,[{opacity:0,translate:'-50% -15%'},{opacity:1,translate:'-50% -50%',offset:.16},{opacity:1,offset:.85},{opacity:0}],time);setTimeout(()=>a.remove(),time)}
const wind=new Audio('22s.mp3');wind.loop=true;wind.volume=.24
function sound(){if(!muted&&!document.hidden){wind.play().catch(()=>{});ac?.resume()}else wind.pause()}
function paper(tear=false){if(muted)return;let a=new Audio('3s.mp3');a.volume=tear?.45:.31;a.currentTime=tear?1.05:0;a.play().catch(()=>{});setTimeout(()=>a.pause(),tear?1740:720)}
function ratchet(){if(muted||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.setValueAtTime(240,t);o.frequency.exponentialRampToValueAtTime(83,t+.061);g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.0001,t+.075);o.connect(g).connect(ac.destination);o.start();o.stop(t+.08)}
document.addEventListener('pointerdown',()=>{ac??=new AudioContext();sound()},{once:true});document.onvisibilitychange=sound
$('header').innerHTML='<a href="../index.html"><svg viewBox="0 0 36 30"><path d="M1 23 14 6l15 17M6 17V27H23V17M12 27v-9l3-4 3 4v9M26 16l4-5 5 10h-5v6M2 27h31"/><circle cx="23" cy="6" r="3"/></svg>「嘉」House</a><a href="../index.html#cover">封面</a><a href="../book.html?v=33#1">目录</a>'
button($('header'),'高原风 · 开',a=>{muted=!muted;sound();a.textContent='高原风 · '+(muted?'关':'开')},'audio')
const zoomPage=button($('header'),'放大',a=>{a.textContent=main.classList.toggle('max')?'适屏':'放大';main.scrollLeft=main.scrollTop=0},'zoomPage')
button($('header'),'页览　⊞',()=>{let p=panel('藏达糖糖 · 页览'),g=el(p,'overview');for(let j=1;j<=3;j++){let a=button(g,'0'+j+'　'+['包装初见','高原故事','从插画到包装'][j-1],()=>{close();go(j)},'');let im=el(a,'','','img');im.src='candy'+j+'.jpg';a.prepend(im)}})
const glow=el(document.body,'glow');let prevX=0,dx=0,pt=0
function scatter(p,x,y,count=9){if(reduce)return;for(let i=0;i<count;i++){let a=el(p,'scrap');a.drift=0;a.style.cssText='left:'+x+'px;top:'+y+'px;background:'+palette[i%5];let v=(Math.random()-.5)*155+clamp(dx,-10,10)*5;play(a,[{opacity:1},{transform:'translate('+v+'px,-42px) rotate(110deg)',offset:.36},{transform:'translate('+v*.7+'px,95px) rotateX(300deg) rotate(310deg)',opacity:0}],890+Math.random()*690).onfinish=()=>a.remove()}}
document.onpointermove=e=>{dx=e.clientX-prevX;prevX=e.clientX;document.querySelectorAll('.scrap').forEach(a=>{a.drift+=clamp(dx,-30,30)*.14;a.style.translate=a.drift+'px 0'});glow.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';if(!d.open&&Math.abs(dx)>27&&performance.now()-pt>450){pt=performance.now();scatter(document.body,e.clientX,e.clientY,3)}}
const images=await Promise.all([5,6,7].map(async n=>{let a=new Image;a.src='b-0'+n+'.jpg';await a.decode();return a}))
function art(a,i,[x,y,w,h]){Object.assign(a.style,{backgroundImage:'url('+images[i].src+')',backgroundSize:80500/w+'% '+56900/h+'%',backgroundPosition:100*x/(805-w||1)+'% '+100*y/(569-h||1)+'%'});return a}
const orig=[[26,15,247.5,247.5],[282,15,248.5,248],[538.5,14,249.5,249]],crys=[[31,18.5,247,246.5],[287.5,18.5,246.5,246.5],[544.5,18.5,247,246.5]],logos=[[51,108,201,73],[313,108,196,67],[573,106,190,69]]
function logo(p,i){return art(el(p,'brand l'+i),2,logos[i])}
function drawing(a,i){return art(a,1,orig[i])}
function canvas(p,n=600){let a=el(p,'','','canvas');a.width=a.height=n;return a}
function source(i,n=640){let a=document.createElement('canvas');a.width=a.height=n;let [x,y,w,h]=orig[i];a.getContext('2d').drawImage(images[1],x*2450/805,y*1733/569,w*2450/805,h*1733/569,0,0,n,n);return a}
let sources=[0,1,2].map(i=>source(i)),tiles=new Map()
function mosaic(a,i,size){let n=a.width,g=a.getContext('2d'),src=sources[i];g.drawImage(src,0,0,n,n);if(size<2)return
 let key=i+'-'+size
 if(!tiles.has(key)){
 let z=document.createElement('canvas');z.width=z.height=640;let c=z.getContext('2d'),pix=src.getContext('2d').getImageData(0,0,640,640).data
 let seed=44,rand=()=>((seed=seed*16807%2147483647)/2147483647),points=[]
 for(let y=-size;y<680;y+=size){let row=[];for(let x=-size;x<680;x+=size)row.push([x+rand()*size*.72,y+rand()*size*.72]);points.push(row)}
 for(let j=1;j<points.length;j++)for(let k=1;k<points[j].length;k++){let vs=[points[j-1][k-1],points[j-1][k],points[j][k],points[j][k-1]],x=clamp(Math.round(vs[0][0]+size/2),0,639),y=clamp(Math.round(vs[0][1]+size/2),0,639),o=4*(y*640+x);c.fillStyle=c.strokeStyle='rgb('+pix[o]+','+pix[o+1]+','+pix[o+2]+')';c.beginPath();vs.forEach(v=>c.lineTo(...v));c.closePath();c.fill();c.stroke()}
 if(tiles.size>22)tiles.delete(tiles.keys().next().value);tiles.set(key,z)}
 g.drawImage(tiles.get(key),0,0,n,n)}
function texture(a,i){mosaic(a,i,16);let g=a.getContext('2d'),n=a.width;g.drawImage(images[2],...crys[i].map((v,j)=>v*(j%2?1733/569:2450/805)),0,0,n,n);let patch=document.createElement('canvas');patch.width=patch.height=n;let ctx=patch.getContext('2d')
 ctx.drawImage(tiles.get(i+'-16'),0,0,n,n);ctx.globalCompositeOperation='destination-in';ctx.filter='blur(11px)';ctx.fillStyle='black';ctx.fillRect(n*.045,n*.32,n*.91,n*.36);g.drawImage(patch,0,0)}
function colorsRow(p,i,fn,labels=names){let r=el(p,'choices');[1,2,0].forEach(j=>{let a=button(r,labels[j],()=>{select(j);fn(j)},'chip');a.style.setProperty('--chip',colors[j]);a.dataset.color=j});function select(j){for(let a of r.children)a.classList.toggle('picked',+a.dataset.color===j)}select(i);return r}
// Linked hinges. The back is the child of the right side, and travels with it.
function carton(p,i,single=false){
 const world=el(p,'world'),cam=el(world,'camera'),solid=el(cam,'solid')
 const front=el(solid,'face front'),left=el(front,'face left'),right=el(front,'face right'),back=el(right,'face rear'),lid=el(back,'face lid'),tab=el(lid,'face tuck'),base=el(front,'face bottom')
 let parcels=Array.from({length:4},(_,j)=>{let a=el(solid,'packet');a.style.left=3+j*24+'%';return a}),sweet=el(solid,'sweet')
 let yaw=-23,pitch=-12,zoom=1,f=1,open=0,hover=false
 function tint(j){i=j;world.style.setProperty('--tone',colors[i]);for(let a of [front,left,right,back,lid,base,...parcels]){a.querySelector('.print')?.remove();let layer=el(a,'print');a.prepend(layer);art(layer,2,crys[i]);if([front,back,...parcels].includes(a)){layer.style.transform='rotate(90deg)';drawing(layer,i);layer.style.backgroundSize='325% 367%';logo(layer,i)}else drawing(layer,i)}}
 function paint(){
  let bend=clamp(f*4)*90,fold=clamp(f*4-1)*90,seal=clamp(f*4-3),lift=clamp(f*4-2)
  solid.style.transform='translateX('+(-54*(1-f))+'%) scale('+(zoom*(.65+.35*f))+') rotateX('+pitch+'deg) rotateY('+yaw+'deg)'
  left.style.transform='rotateY('+(-bend)+'deg)';right.style.transform='rotateY('+bend+'deg)';back.style.transform='rotateY('+fold+'deg)'
  lid.style.transform='rotateX('+(90*seal-open*112)+'deg)';tab.style.transform='rotateX('+(90*seal-open*86)+'deg)'
  base.style.transform='rotateX('+(-fold)+'deg)'
  parcels.forEach((a,j)=>{a.style.transform='translate3d(0,'+(-95*(1-lift)-open*(17+j*6))+'%,-.04em)';a.style.opacity=single?0:clamp((f-.5)*10);a.style.pointerEvents=open>.7&&!single?'auto':'none'})
  sweet.style.opacity=single?clamp((f-.5)*10):0;sweet.style.transform='translate3d(0,'+(-94*(1-lift))+'%,0)'
  world.classList.toggle('flat',f<.2)
 }
 function type(v){single=v;world.classList.toggle('single',v);paint()}
 tint(i);type(single)
 function spin(x,y){yaw=x;pitch=y;paint()}
 let x0,y0;drag(world,(x,y)=>spin(x0+x*.63,clamp(y0-y*.42,-80,78)),null,()=>{x0=yaw;y0=pitch})
 world.onwheel=e=>{e.preventDefault();e.stopPropagation();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.53,2.1);paint()}
 return {world,spin,parcels,lid,tint:j=>{tint(j);play(cam,[{rotate:'y -30deg'},{rotate:'y 0deg'}],510)},fold:q=>{f=q;paint()},open:q=>{open=q;paint()},type}
}
function model(i,mode='look'){
 let p=panel(mode==='fold'?'一张纸的折叠过程':'拿起来看看'),v=carton(p,i),row=el(p,'tools'),status=el(p,'status'),now=1,opening=0,frame,kind=false,auto
 function stop(){cancelAnimationFrame(frame);clearTimeout(auto)}
 clean.push(stop)
 function run(from,to,ms,fn,done){stop();let start=performance.now();function draw(t){let x=clamp((t-start)/ms);fn(from+(to-from)*x*x*(3-2*x));if(x<1)frame=requestAnimationFrame(draw);else done?.()}frame=requestAnimationFrame(draw)}
 if(mode==='fold'){
  let s=range(p,'包装进度',0,x=>{stop();set(x/100)})
  function set(x){now=x;v.fold(x);s.value=x*100;status.textContent=Math.round(x*100)+'%　'+['包装展开图','折叠侧面','封合底部',kind?'放入糖果':'放入独立包装','完整包装'][Math.round(x*4)]+'　·　拖动旋转，滚轮缩放'}
  v.spin(-6,-8);set(0)
  button(row,'自动折叠',()=>{paper();run(now>=.995?0:now,1,4000,set)})
  button(row,'反向拆解',()=>{paper();run(now<=.005?1:now,0,3600,set)})
  button(row,'隐藏折痕',b=>{b.textContent=v.world.classList.toggle('noLine')?'显示折痕':'隐藏折痕'})
  button(row,'切换独立糖纸',b=>{stop();kind=!kind;v.type(kind);set(now);b.textContent=kind?'切换外盒':'切换独立糖纸'})
 }else{
  v.world.classList.add('noLine')
  let lid=button(row,'打开包装盒',()=>toggle(!opening))
  function set(x){opening=x;v.open(x);lid.textContent=x>.5?'合上包装盒':'打开包装盒';status.textContent=x>.55?'02　选择一支糖，向上拖出或点击取出':'01　向上拖动盒盖　·　拖动盒身旋转，滚轮缩放'}
  function toggle(up){paper();run(opening,+up,720,set)}
  set(0)
  let old;drag(v.lid,(x,y)=>set(clamp(old-y/72)),()=>toggle(opening>.25),()=>{stop();old=opening})
  v.lid.title='向上拖开盒盖';v.lid.style.cursor='ns-resize'
  v.parcels.forEach(a=>{a.onclick=()=>{if(opening>.65)unwrap(i)};drag(a,(x,y)=>a.style.translate='0 '+Math.min(0,y)+'px',(x,y)=>{a.style.translate='';if(y<-20){a.style.pointerEvents='none';paper();play(a,[{translate:'0 '+y+'px'},{translate:'0 -135%',opacity:0}],310,0,{fill:'forwards'});auto=setTimeout(()=>{if(a.isConnected)unwrap(i)},300)}})})
  button(row,'拆开一颗糖 ↗',()=>{if(opening>.7)unwrap(i);else{v.spin(-14,-19);toggle(true)}})
  for(let [t,x] of [['正面',0],['侧面',90],['背面',180]])button(row,t,()=>v.spin(x,-6),'quiet')
 }
 colorsRow(p,i,j=>{choice=i=j;v.tint(j)})
}
function unwrap(i){
 let p=panel('一颗糖，藏着一段远方的故事。'),a=el(p,'unpack'),story=drawing(el(a,'story'),i),candy=el(a,'chew'),halves=[],step=0
 let text=el(p,'status'),row=el(p,'tools');play(a,[{opacity:0,scale:.52,rotate:'-14deg'},{opacity:1,scale:1,rotate:'0deg'}],520)
 for(let j=0;j<2;j++){let silver=el(a,'foil side'+j),piece=art(el(a,'wrap side'+j),2,crys[i]);halves.push([piece,silver]);drag(piece,x=>set(clamp(Math.abs(x)/110)),()=>advance());drag(silver,x=>set(1+clamp(Math.abs(x)/95)),()=>advance())}
 halves.forEach(([w])=>{drawing(w,i);logo(w,i)});let next=button(row,'撕开糖纸',()=>advance())
 function set(t){halves.forEach(([w,s],j)=>{for(let [k,b] of [w,s].entries()){let f=clamp(t-k);b.style.transform='translateX('+(j?1:-1)*f*82+'%) rotate('+(j?1:-1)*f*16+'deg)';b.style.opacity=1-f;b.style.pointerEvents=f>.96?'none':'auto'}});story.style.opacity=clamp(t-2);story.style.scale=.38+.62*clamp(t-2);candy.style.opacity=clamp(3-t)}
 function advance(){if(step===3)return go(2);paper(step===0);step++;set(step);next.textContent=['撕开糖纸','展开银色内衬','读包装上的故事','走进插画 ↗'][step];text.textContent=['03　沿包装边缘向外拖动，撕开彩纸','04　拉开内层，露出糖果','05　展开糖纸，找找画里的故事','一颗糖，藏着一段远方的故事。'][step];if(step===3){play(story,[{transform:'rotateX(77deg) scale(.5)',clipPath:'inset(39% 0)'},{transform:'rotateX(0) scale(1)',clipPath:'inset(0)'}],920);story.onclick=()=>go(2);selected=choice=i}}
 set(0);text.textContent='03　沿包装边缘向外拖动，撕开彩纸';button(row,'再拆一次',()=>model(i),'quiet')
}
function wave(p,t){let a=Array.from(t,c=>el(p,'',c,'span')),old=[];p.onpointermove=e=>{let i=a.indexOf(e.target);old.forEach(x=>x.style.transform='');old=[];if(i<0)return;for(let j=-3;j<=3;j++){let b=a[i+j];if(b){let u=1-Math.abs(j)/4;b.style.transform='translateY('+(-4*u)+'px) scale('+(1+.27*u)+')';old.push(b)}}};p.onpointerleave=()=>old.forEach(x=>x.style.transform='')}
function tilt(a,b,power=16){a.addEventListener('pointermove',e=>{let r=a.getBoundingClientRect();b.style.rotate='y '+(((e.clientX-r.left)/r.width-.5)*power)+'deg'});a.addEventListener('pointerleave',()=>b.style.rotate='')}
const packs=[[304,118,42,72],[503,112,40,101],[684,122,41,73],[302,234,41,101],[492,253,41,73],[704,239,40,102]]
function cutpack(p,i,type,r,pg=0){let a=art(el(p,'obj '+type),pg,r);a.style.clipPath=type==='bar'?'polygon(0 9%,45% 0,100% 91%,54% 100%)':'polygon(1% 2%,48% 0,99% 3%,94% 95%,28% 100%,10% 94%)';return a}
function first(){
 const num=art(box([25,20,82,67],'number'),0,[25,20,82,67]);play(num,[{scale:0},{scale:1.18},{scale:.92},{scale:1.1},{scale:1}],900,1150)
 box([125,40,120,49],'en','Zangda Candy\nEco-Friendly Candy Packaging Design')
 let title=box([304,29,468,55],'headline');Array.from('“ 藏达糖糖 ”').forEach((c,i)=>{let a=el(title,'',c,'span');play(a,[{scale:.1,opacity:0},{scale:1.14},{scale:1}],520,1300+i*90)})
 play(el(title,'','——环保糖果包装设计','small'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],550,1920)
 let intro=box([26,121,172,385],'intro')
 for(let txt of ['「藏达糖糖」是一款围绕可持续发展与地域文化传播展开的糖果包装设计，为益未来玛氏箭牌「可持续马GO青年环保创新项目」而设计。','项目以藏族传统龙达纸为设计灵感，提取高原山川、经幡、民族服饰与生活场景等视觉元素，通过现代插画与几何化色彩语言，重新诠释传统文化在当代消费场景中的表达方式。','在包装材料方面，设计探索以植物基纸材与天然原料替代部分传统包装材料的可能性，关注包装使用后的环境影响，并通过内外包装结构设计提升使用体验。','希望每一次打开包装，都能成为一次了解地域文化的契机，让日常消费与环境责任、文化传承产生更紧密的联系。'])wave(el(intro,'','','p'),txt)
 let items=[]
 ;[[247,99,156,105],[435,99,155,114],[626,103,156,105],[247,234,156,106],[436,234,154,106],[626,234,155,106]].forEach((r,j)=>{
  let i=[2,1,1,2,0,0][j],z=packs[j],a=hit(r,names[i]+([0,2,4].includes(j)?'糖纸':'包装盒'),()=>model(i),'product item'+j);items.push(a)
  let o=put(el(a,'holder'),[z[0]-r[0],z[1]-r[1],z[2],z[3]],r[2],r[3]);cutpack(o,i,[0,2,4].includes(j)?'bar':'carton',z);tilt(a,o,j===1?62:18)
  if(j===5){let flap=el(o,'flap');drawing(flap,i)}
  play(o,[{translate:'0 -25%',opacity:0},{translate:'0 5%',opacity:1},{translate:'none'}],530,j===1?980:1200+j*135)
 })
 let stage=box([0,0,805,569],'opening'),v=carton(stage,1),start=performance.now()
 function introTick(t){let q=reduce?1:clamp((t-start)/1430);v.fold(clamp(q*1.5-.22));v.spin(-150+132*q,-24+10*q);if(q<1&&stage.isConnected)requestAnimationFrame(introTick);else stage.remove()}
 requestAnimationFrame(introTick);play(stage,[{translate:'0 -63%',opacity:.2},{opacity:1,translate:'0 0',offset:.42},{scale:.29,translate:'15% -22%',opacity:1,offset:.8},{scale:.3,translate:'15% -22%',opacity:0}],1430)
 let group=box([269,382,235,159],'group')
 ;[[278,411,61,108],[356,411,61,108],[435,411,61,108]].forEach((r,j)=>{let a=put(el(group,'float'),[r[0]-269,r[1]-382,r[2],r[3]],235,159);cutpack(a,j,'bar',[549+80*j,411,61,108]);a.style.animationDelay=-j*1.1+'s';tilt(group,a,30)})
 let badge=hit([304,433,164,58],'DOUBLEMINT',b=>{paper();play(b,[{scale:1},{scale:1.19},{scale:1}],1160);[...group.children].forEach((a,j)=>play(a,[{translate:'none'},{translate:(j-1)*45+'% '+(j===1?-30:18)+'%'},{translate:'none'}],1200));scatter(group,group.clientWidth/2,group.clientHeight/2,16)},'badge')
 art(badge,0,[304,433,164,58])
 let trio=box([540,382,240,159],'trio')
 ;[1,2,0].forEach((i,j)=>{let a=button(trio,'',()=>model(i),'variant');a.ariaLabel=names[i];a.style.background=colors[i];drawing(el(a,'watermark'),i);let o=el(a,'miniBar');cutpack(o,i,'bar',[549+80*j,411,61,108]);a.onpointerenter=()=>play(items[[1,3,5][j]],[{scale:1},{scale:1.09},{scale:1}],560)})
 pin(26,504,'打开包装里的故事　↗',()=>go(2))
}
function picture(parent,i,canOpen=true){
 const frame=el(parent,'frame'),pic=drawing(el(frame,'picture'),i)
 frame.ariaLabel=titles[i]
 if(canOpen){frame.tabIndex=0;frame.role='button';frame.onkeydown=e=>{if(e.key==='Enter')view(i)}}
 function part(x,y,w,h,shape,c,info){
 let a=put(el(pic,'actor '+c),[x,y,w,h],100,100),[X,Y,W,H]=orig[i]
 art(a,1,[X+x*W/100,Y+y*H/100,W*w/100,H*h/100]);if(shape)a.style.clipPath=shape.startsWith('circle')?shape:'polygon('+shape+')'
 if(info){a.onpointerenter=()=>{frame.querySelector('.culture')?.remove();let b=el(frame,'culture',info);a.onpointerleave=()=>b.remove()};a.onclick=e=>{e.stopPropagation();if(!frame.querySelector('.culture'))a.onpointerenter()};a.onpointerdown=e=>e.stopPropagation()}
 return a
 }
 const cloud='0 95%,5% 54%,19% 27%,31% 37%,44% 7%,61% 8%,70% 35%,82% 27%,100% 74%,100% 100%'
 let moved=false
 if(!i){
 part(0,67,100,33,'0 52%,8% 30%,25% 39%,38% 10%,52% 25%,65% 16%,79% 30%,100% 9%,100% 100%,0 100%','ridge')
 part(0,56,100,22,cloud,'cloud')
 part(59.3,27.7,13.2,13.2,'circle(49%)','sun')
 ;[[7.8,4.5,17.9,38],[45,1,13,23],[74.8,5,18,44],[6.8,61,18,33],[41,74,11,19],[72,61,20,33]].forEach(([x,y,w,h],j)=>{
 let a=part(x,y,w,h,'44% 0,57% 0,72% 12%,96% 19%,99% 39%,81% 53%,82% 83%,73% 84%,78% 100%,22% 100%,28% 84%,12% 80%,20% 54%,0 38%,2% 20%,28% 9%',j<3?'arms':'robe');a.style.animationDelay=-j*.64+'s'
 if(j===0||j===2)part(x,y,w,h*.51,'45% 0,57% 0,94% 32%,99% 71%,79% 100%,19% 100%,0 68%,5% 23%','sleeve')
 })
 part(50,41,11.3,10,'0 12%,65% 0,93% 12%,100% 55%,64% 100%,53% 42%,0 30%','tail')
 let horse=part(34.5,28,21,39,'0 55%,5% 16%,39% 0,67% 1%,61% 10%,66% 32%,49% 30%,35% 19%,34% 32%,83% 33%,99% 56%,64% 61%,52% 94%,40% 94%,33% 63%,22% 94%,7% 100%,11% 84%,10% 62%','horse')
 part(34.8,28.5,13.6,16.6,'0 100%,4% 32%,46% 0,94% 2%,88% 27%,99% 64%,75% 71%,50% 48%,54% 76%,66% 100%','head')
 part(49,52,9,17,'17% 19%,34% 0,73% 0,95% 33%,84% 96%,15% 100%,0 45%','gold','金色器物与太阳的暖色相呼应，寄托对丰足生活的祝愿。')
 let paw=part(36,49,4.6,18,'0 0,100% 0,66% 78%,88% 100%,2% 99%,31% 64%','paw')
 for(let a of [horse,paw,pic.querySelector('.head')])a.onclick=e=>{e.stopPropagation();play(paw,[{rotate:'0deg'},{rotate:'23deg'},{rotate:'0deg'}],560);play(pic.querySelector('.cloud'),[{translate:'0'},{translate:'-9%'},{translate:'0'}],1900);let t=el(frame,'culture','风越过山川，也捎来远方的祝愿。');setTimeout(()=>t.remove(),2000)}
 }else if(i===1){
 part(0,72,100,28,'0 0,19% 5%,33% 32%,45% 67%,62% 85%,100% 32%,100% 100%,0 100%','ridge')
 part(2,0,46,11,cloud,'cloud');part(52,3,30,12,cloud,'cloud')
 part(0,17.5,56,35,'0 25%,8% 24%,8% 4%,16% 0,43% 9%,71% 21%,73% 38%,97% 47%,100% 57%,98% 99%,78% 96%,44% 73%,0 43%','palace','布达拉宫　依红山而建。画中的白墙与红宫沿山势层叠，连接天空与山谷。')
 ;[[5,10,9,4],[16,10,10,5],[29,10,11,6],[51,14,9,6],[59,14,10,6],[69,14,9,6],[2,49,13,13],[10,59,14,9],[25,64,16,11],[40,64,12,9],[75,69,12,9],[87,72,12,9]].forEach((r,k)=>{
 let f=part(...r,k===6?'0 34%,44% 0,100% 60%,40% 100%':'19% 0,100% 6%,74% 100%,0 85%','flag');f.style.animationDuration=1.7+(k*7%9)*.19+'s';f.style.animationDelay=-k*.32+'s'
 f.onpointermove=e=>{if(frame.closest('.paused'))return;let u=clamp(Math.abs(e.movementX)*1.4+Math.abs(e.movementY),5,29);play(f,[{rotate:'0deg'},{rotate:u+'deg',skew:'0deg'},{rotate:'-6deg'},{rotate:'0deg'}],700)}
 })
 part(55,51,8,10,'45% 0,72% 0,100% 98%,0 90%,12% 46%','monk')
 part(51,64,19,28,'20% 100%,0 59%,20% 22%,29% 0,84% 18%,100% 44%,56% 52%,47% 100%','walk')
 part(75,60,25,14,cloud,'cloud')
 }else{
 part(0,14,47,14,cloud,'cloud')
 part(26,4,22,15,'0 0,49% 34%,99% 5%,74% 49%,96% 84%,38% 69%,8% 98%,23% 61%','bird')
 part(15,62,34,34,'0 44%,8% 6%,27% 0,35% 37%,49% 15%,62% 40%,96% 44%,100% 85%,83% 63%,81% 100%,72% 97%,73% 72%,33% 70%,19% 85%,13% 65%','walk')
 let ribbon=part(38,60,46,40,'0 100%,37% 39%,54% 3%,75% 0,92% 24%,100% 100%','stream')
 let wheel=part(51.7,10.4,32.2,17.5,'0 1%,100% 1%,98% 100%,2% 100%','wheel','转经筒　向左拖动筒面，沿俯视顺时针方向转动。')
 let face=part(52,11,31.7,16.4,null,'cylinder');face.style.pointerEvents='none'
 let angle=0,speed=0,stamp=0,raf
 function turn(v){angle+=v;face.style.backgroundPositionX=(75+angle%100)+'%';face.style.backgroundRepeat='repeat-x';ribbon.style.transform='skewX('+(Math.sin(angle*.11)*4)+'deg)';if(performance.now()-stamp>160){ratchet();stamp=performance.now()}}
 face.style.backgroundSize='100% 100%'
 let texture=canvas(face,300);texture.height=155;let [X,Y,W,H]=orig[i];texture.getContext('2d').drawImage(images[1],(X+.52*W)*2450/805,(Y+.11*H)*1733/569,.317*W*2450/805,.164*H*1733/569,0,0,300,155);face.style.backgroundImage='url('+texture.toDataURL()+')';texture.remove()
 let old;drag(wheel,x=>{if(frame.closest('.paused'))return;if(old>x){speed=clamp(old-x,0,12);turn(speed)};old=x},()=>{function coast(){if(!frame.isConnected||frame.closest('.paused'))return;speed*=.955;if(speed>.14){turn(speed);raf=requestAnimationFrame(coast)}}coast()},()=>{old=0;cancelAnimationFrame(raf)})
 }
 let slip=0
 pic.addEventListener('pointermove',e=>{if(frame.closest('.paused'))return;let r=pic.getBoundingClientRect();pic.style.setProperty('--drift',((e.clientX-r.x)/r.width-.5)*3+'%')})
 pic.onpointerleave=()=>pic.style.setProperty('--drift','0%')
 if(i===1)drag(pic,x=>{moved=Math.abs(x)>4;pic.style.translate=clamp(x*.18,-20,20)+'px 0'},()=>pic.style.translate='',()=>moved=false)
 if(canOpen)frame.onclick=()=>{if(!moved)view(i);moved=false}
 return frame
}
function view(i){
 let p=panel(titles[i],'viewer'),holder=el(p,'viewArt'),f=picture(holder,i,false),r=el(p,'tools'),z=1
 function zoom(v){z=clamp(v,1,2.8);f.style.scale=z}
 holder.onwheel=e=>{e.preventDefault();zoom(z-e.deltaY*.002)}
 holder.onpointermove=e=>{let b=holder.getBoundingClientRect();f.style.transformOrigin=(e.clientX-b.x)/b.width*100+'% '+(e.clientY-b.y)/b.height*100+'%'}
 button(r,'←',()=>view((i+2)%3));button(r,'暂停 · 看原画',b=>b.textContent=holder.classList.toggle('paused')?'继续动画':'暂停 · 看原画');button(r,'−',()=>zoom(z-.28));button(r,'＋',()=>zoom(z+.28));button(r,'→',()=>view((i+1)%3))
}
function paperView(r,i){let p=panel(['风马纸 · 图案','版面与印刷','纸张与色彩'][i]),a=art(el(p,'macro'),1,r),lens=art(el(a,'lens'),1,r);a.style.aspectRatio=r[2]/r[3];let [x,y,w,h]=r;lens.style.backgroundSize=80500/w*5+'% auto';function move(e){let b=a.getBoundingClientRect(),u=clamp((e.clientX-b.x)/b.width),v=clamp((e.clientY-b.y)/b.height);lens.style.left=u*100+'%';lens.style.top=v*100+'%';lens.style.backgroundPosition=(x+w*(u-.1))/(805-w*.2)*100+'% '+(y+h*v-w*.1)/(569-w*.2)*100+'%'}a.onpointermove=move;let b=a.getBoundingClientRect();move({clientX:b.x+b.width/2,clientY:b.y+b.height/2});el(p,'status','移动查看原稿中的纸张与印刷细节')}
function heading(x,y,t,en){let a=box([x,y,405,28],'label',t);el(a,'',en,'small')}
function lab(){
 let a=box([441,298,341,250],'lab'),r=el(a,'tools'),host=el(a,'labBody')
 function swap(j){host.replaceChildren();[...r.children].forEach((b,k)=>b.classList.toggle('picked',k===j))
 if(j){let stack=el(host,'stack');['表面印刷层｜民族文化插画与品牌视觉','外包装层｜植物纤维纸材设计方案','内包装层｜食品接触用阻隔材料方案','包装结构｜探索减量化与便于回收的设计'].forEach((v,k)=>{let o=el(stack,'sheet');o.style.setProperty('--j',k);drawing(o,choice);let b=el(host,'layerInfo',v.replace('｜','　'));b.style.top=(14+18*k)+'%'});el(host,'labNote','概念结构示意　/　材料性能与食品接触适用性仍需验证');stack.onclick=()=>stack.classList.toggle('spread');return}
 let artboard=el(host,'transformer'),a=canvas(artboard,500),l=logo(artboard,choice),model=carton(host,choice),note=el(host,'labNote'),bar=range(host,'插画转包装',0,set)
 function set(x){let v=clamp((x-68)/32);mosaic(a,choice,Math.round(clamp(x/30)*17));l.style.opacity=clamp((x-32)/28);model.world.style.opacity=clamp(v*5);artboard.style.opacity=1-clamp(v*5);model.fold(v);model.spin(-v*29,-v*11);note.textContent=x+'%　'+(x<20?'原创插画':x<53?'晶格化处理':x<72?'品牌标识':x<98?'沿折痕收拢':'完整包装')}
 colorsRow(host,choice,k=>{choice=k;l.remove();l=logo(artboard,k);model.tint(k);set(+bar.value)},titles);set(0)
 }
 button(r,'一幅画，如何变成一颗糖？',()=>swap(0),'tab');button(r,'材料探索',()=>swap(1),'tab');swap(0)
}
function second(){
 let row=box([26,14,762,249],'trip')
 const list=[0,1,2].map(i=>{let a=picture(row,i);if(i===selected)a.classList.add('special');return a})
 row.onpointerleave=()=>list.forEach(b=>b.classList.remove('special'))
 if(selected>=0)setTimeout(()=>list.forEach(b=>b.classList.remove('special')),2200)
 ;['高原祈愿　 /　 民族服饰、白马与云海','风过雪域　 /　 Tibetan Culture','转动的色彩　 /　 转经筒与五色飘带'].forEach((t,i)=>box([26+i*256,267,247,19],'legend',t))
 heading(36,298,'糖果包装材料选择','Selection of Candy Packaging Materials')
 ;[[37,333,59,38],[101,333,61,38],[167,333,61,38]].forEach((r,i)=>{let a=hit(r,'查看纸张 '+(i+1),()=>paperView(r,i),'photo');art(a,1,r);tilt(a,a,23);play(a,[{translate:'0 -24%',rotate:'6deg',opacity:0},{translate:'none',rotate:'0deg',opacity:1}],700,450+i*130)})
 box([242,335,181,38],'copy','文化灵感　传统龙达纸\n外包装方案　植物纤维纸材')
 box([36,379,389,76],'copy','龙达，又称风马旗或风马纸，是藏族传统文化中承载祈愿与祝福的一种表达形式。其鲜明的色彩、具有象征意义的图案及随风飘动的视觉形态，为本次包装设计提供了创作灵感。\n设计提取其中的色彩关系与视觉构成，通过现代插画手法进行重新演绎，并探索植物纤维纸材在食品外包装中的应用可能。')
 heading(36,455,'设计说明','Design Explanation')
 box([36,483,390,82],'copy','包装插画以高原自然景观与藏族生活文化为创作基础，选取民族服饰、山川云海、布达拉宫、经幡及马匹等具有代表性的视觉元素，通过几何化造型、颗粒肌理与丰富的色彩层次，构建三组具有独立叙事性的插画。\n在保留品牌识别性的同时，将地域文化融入年轻化的包装视觉，使消费者在接触产品的过程中感受高原自然与人文景观的独特魅力。')
 let info=box([217,454,207,23],'tone'),dots=[],cache=[]
 const sample=sourcePage(1),labels=['珊瑚粉','天空蓝','金黄色','橙红色','草木绿']
 function focus(j){dots.forEach((b,k)=>b.classList.toggle('locked',k===locked));info.textContent=j<0?'':labels[j]+'　'+palette[j]+(locked===j?'　已锁定':'')
 list.forEach((a,k)=>{let mask=a.querySelector('.toneMask')||el(a,'toneMask');mask.style.opacity=j<0?0:1;if(j<0)return
 let id=j*3+k;if(!cache[id]){let c=source(k,420),g=c.getContext('2d'),im=g.getImageData(0,0,420,420),data=im.data;for(let n=0;n<data.length;n+=4){let r=data[n],g=data[n+1],b=data[n+2],m=Math.max(r,g,b),d=m-Math.min(r,g,b),h=d===0?0:(360+60*(m===r?(g-b)/d:m===g?2+(b-r)/d:4+(r-g)/d))%360;let valid=[h>332||h<12&&b>115,h>186&&h<256,h>31&&h<65,h<32&&b<126,h>72&&h<=186][j];if(!valid){let w=(r*.27+g*.57+b*.16)*.8+45;data[n]=data[n+1]=data[n+2]=w}}g.putImageData(im,0,0);cache[id]=c.toDataURL()}mask.style.backgroundImage='url('+cache[id]+')'})}
 for(let j=0;j<5;j++){let c=sample.getImageData(Math.round((96.5+j*13.95)*2450/805),1432,1,1).data;palette[j]='#'+Array.from(c.slice(0,3),v=>v.toString(16).padStart(2,'0')).join('').toUpperCase()
 let b=hit([126+17*j,457,11,11],labels[j],()=>{locked=locked===j?-1:j;focus(locked)},'toneDot');dots.push(b);b.style.background=palette[j];b.onpointerenter=()=>focus(j);b.onpointerleave=()=>focus(locked)}
 focus(locked);lab();board.querySelectorAll('.copy,.label,.lab').forEach((a,j)=>lift(a,j+3))
}
function sourcePage(i){let a=document.createElement('canvas');a.width=2450;a.height=1733;let g=a.getContext('2d');g.drawImage(images[i],0,0);return g}
function compare(i){
 let p=panel('原创插画　/　晶格化包装'),a=drawing(el(p,'compare'),i),z=canvas(a),line=el(a,'line')
 function set(x){z.style.clipPath='inset(0 0 0 '+x+'%)';line.style.left=x+'%'}
 let slider=range(p,'原画与晶格对比',49,set);set(49)
 function point(e){let r=a.getBoundingClientRect();slider.value=clamp((e.clientX-r.left)/r.width)*100;set(slider.value)}
 drag(a,(x,y,e)=>point(e),null,point);el(p,'status','晶格大小　·　左右拖动画面改变分界');range(p,'晶格大小',16,x=>mosaic(z,i,x),45);mosaic(z,i,16)
}
function panorama(){
 let p=panel('藏在包装里的高原故事','panorama'),row=el(p,'trip')
 ;[0,1,2].forEach(i=>{let a=picture(row,i,false),r=board.querySelectorAll('.crystal')[i].getBoundingClientRect(),b=a.getBoundingClientRect();play(a,[{translate:(r.x-b.x)+'px '+(r.y-b.y)+'px',filter:'blur(5px)'},{translate:'none',filter:'none'}],950)})
 lift(el(p,'wish','山川有色，风有方向。\n愿每一份甜，都带着远方的祝福。'),7)
}
function third(){
 let visited=new Set,posters=[],products=[]
 function egg(){if(visited.size!==3||board.querySelector('.secret'))return;let a=hit([770,536,15,15],'还有一幅藏起来的画。',panorama,'secret');a.onpointerenter=()=>hint('还有一幅藏起来的画。',676,517)}
 crys.forEach((r,i)=>{
 let a=box(r,'crystal'),z=canvas(a),clear=canvas(a),g=clear.getContext('2d'),l=logo(a,i);texture(z,i);clear.className='clear';let lockedLogo=false
 l.role='button';l.tabIndex=0;l.ariaLabel='仅看包装图案';l.onclick=e=>{e.stopPropagation();lockedLogo=!lockedLogo;l.classList.toggle('off',lockedLogo);l.ariaLabel=lockedLogo?'显示品牌标识':'仅看包装图案'};l.onkeydown=e=>{if(e.key==='Enter')l.click()}
 a.onclick=()=>compare(i);a.onpointerenter=()=>{visited.add(i);egg()};let raf,last=0
 function reveal(x,y){g.globalCompositeOperation='source-over';for(let j=0;j<6;j++){let u=x+(Math.random()-.5)*65,v=y+(Math.random()-.5)*81,r=53+Math.random()*66,grad=g.createRadialGradient(u,v,0,u,v,r);grad.addColorStop(0,'#000');grad.addColorStop(1,'#0000');g.fillStyle=grad;g.fillRect(u-r,v-r,r*2,r*2)}
 g.globalCompositeOperation='source-in';g.drawImage(sources[i],0,0,600,600);last=performance.now();if(!raf)raf=requestAnimationFrame(fade)}
 function fade(t){if(!a.isConnected)return;g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,.042)';g.fillRect(0,0,600,600);if(t-last<2200)raf=requestAnimationFrame(fade);else{g.clearRect(0,0,600,600);raf=0}}
 a.onpointermove=e=>{let b=a.getBoundingClientRect();reveal((e.clientX-b.x)/b.width*600,(e.clientY-b.y)/b.height*600)}
 posters.push(reveal);play(l,[{filter:'blur(9px)',opacity:0},{filter:'drop-shadow(0 0 12px white)',opacity:1}],880,260+i*110)
 })
 heading(37,276,'包装设计细节及标识设计','Packaging Details & Brand Identity')
 box([37,305,738,37],'copy','包装图案以藏族人物、马匹、布达拉宫、转经筒及高原自然景观为主要视觉元素，通过鲜明的色彩关系与晶格化图像处理，形成具有颗粒肌理和绘画质感的包装视觉。根据不同插画的主色调调整品牌标识配色，在保持品牌识别性的同时，使标识与包装图案形成更加协调的视觉关系。')
 heading(37,343,'内包装设计','Inner Packaging Design')
 box([166,347,424,34],'copy','采用独立分装与外盒组合的包装形式，将系列插画延伸至单支包装。通过色彩与图案的差异化表达，增强产品的系列识别性，使每一次拆开包装都成为探索文化图案的过程。')
 let structure=pin(641,345,'探索包装结构　↗',()=>model(choice,'fold')),timeout
 structure.onpointerenter=e=>{if(e.pointerType==='mouse')timeout=setTimeout(()=>{if(structure.isConnected&&!d.open)model(choice,'fold')},460)};structure.addEventListener('pointerleave',()=>clearTimeout(timeout))
 ;[[209,388,39,101],[330,391,41,100],[437,392,41,102]].forEach((r,i)=>{
 let a=hit(r,names[i],()=>model(i),'stand');cutpack(a,i,'carton',r,2);tilt(a,a,26);products.push(a);play(a,[{translate:'0 65%',opacity:0,rotate:'y 75deg'},{translate:'none',opacity:1,rotate:'y 0deg'}],840,200+i*200)})
 let pack=hit([44,393,77,84],'组合包装',()=>model(choice),'bundle')
 ;[0,1,2].forEach((i)=>{let a=art(el(pack,'stick'),2,[45,393+22*i,75,23]);a.style.top=i*26+'%';play(a,[{translate:'none'},{translate:(i-1)*18+'% -94%',rotate:(i-1)*9+'deg',offset:.28},{translate:(i-1)*18+'% -94%',rotate:(i-1)*9+'deg',offset:.72},{translate:'none'}],2310,1170+i*95)})
 let cover=art(el(pack,'cover'),2,[45,459,74,18]);play(cover,[{rotate:'x 0deg'},{rotate:'x 115deg',offset:.16},{rotate:'x 115deg',offset:.85},{rotate:'x 0deg'}],2800,960)
 let inner=hit([509,383,271,109],'独立糖纸折叠',()=>{model(choice,'fold');[...pop.querySelectorAll('button')].find(b=>b.textContent.includes('独立糖纸')).click()},'inner');art(inner,2,[509,383,271,109])
 heading(37,493,'项目创新性','Design Innovation')
 box([36,522,720,46],'copy','项目从地域文化、视觉表达与可持续设计三个维度展开探索。提取传统龙达纸的色彩及构成特征，通过现代插画与晶格化处理，赋予传统文化元素更加年轻的视觉表达。\n在包装结构与材料选择方面，关注包装减量、材料适配及使用后的回收可能性，探索文化传播与环境责任相结合的包装设计方式。')
 ;['文化转译　Culture','材料探索　Material','可持续设计　Sustainability'].forEach((t,i)=>{
 let b=pin([184,345,504][i],491,t,()=>i===0?panorama():i===1?model(choice,'fold'):hint('材料选择 → 包装减量 → 消费使用 → 分类回收',560,440));b.classList.add('key')
 let h,loop; b.onpointerenter=()=>{if(!i){let draw=()=>posters.forEach((f,k)=>{f([185,326,345][k],[230,160,220][k]);f([302,205,244][k],[375,366,456][k])});draw();loop=setInterval(draw,285)}
 else if(i===1){h=box([170,376,346,111],'layers');['植物纤维外盒','食品接触阻隔层','糖果'].forEach((t,k)=>{let q=el(h,'layer layer'+k);let piece=el(q,'sample');if(!k)drawing(piece,choice);el(q,'',t);lift(q,k)})}
 else h=box([492,385,196,99],'cycle','材料选择　→　包装减量\n↑　　　　　　　↓\n分类回收　←　消费使用')}
 b.addEventListener('pointerleave',()=>{h?.remove();clearInterval(loop)});b.stop=()=>clearInterval(loop)
 })
}
const delays=ms=>new Promise(ok=>setTimeout(ok,reduce?0:ms))
async function transition(){
 if(reduce)return
 if(page===1){
 const wraps=board.querySelectorAll('.miniBar')
 orig.forEach((r,i)=>{let a=drawing(box(r,'flying creased'),i),u=wraps[[2,0,1][i]].getBoundingClientRect(),v=a.getBoundingClientRect();play(a,[{transform:'translate('+(u.x-v.x-v.width*.4)+'px,'+(u.y-v.y-v.height*.3)+'px) rotate(-18deg) scale(.18,.42)',clipPath:'inset(0 23%)'},{transform:'translate('+(1-i)*74+'%,55%) scale(.34,.64)',offset:.48},{transform:'none',clipPath:'inset(0)'}],1030,i*55,{fill:'both'})});await delays(1140)
 }else if(page===2){
 board.classList.add('paused');let zs=orig.map((r,i)=>{let a=box(r,'flying'),z=canvas(a);play(a,[{translate:'none'},{translate:'2% 1.5%'}],1460,0,{fill:'both'});return z})
 for(let j of [1,5,8,11,14,17,21]){zs.forEach((z,i)=>mosaic(z,i,j));await delays(133)}
 zs.forEach((z,i)=>{texture(z,i);play(logo(z.parentElement,i),[{opacity:0,filter:'blur(7px)'},{opacity:1,filter:'none'}],510)});await delays(515)

 }
}
async function go(j){
 if(busy||j===page)return;busy=true;if(d.open)close();paper()
 if(j===page+1&&j<=3)await transition()
 if(j<1||j>3){location.href=j<1?'../book.html?v=33#43':'index.html?v=47';return}
 render(j);busy=false
}
function render(j){
 main.classList.remove('max');zoomPage.textContent='放大';board?.querySelectorAll('.key').forEach(a=>a.stop?.());page=j;history.replaceState(null,'','#candy'+(j===1?'':'-'+j));main.replaceChildren();foot.replaceChildren()
 board=el(main,'board p'+page);document.title='藏达糖糖 · '+['环保糖果包装设计','藏在包装里的高原故事','从插画到包装'][page-1]+' ｜ 嘉 House';board.ariaLabel=document.title
 el(board,'stripe');el(board,'folio',42+page);[first,second,third][j-1]()
 button(foot,j===1?'←　上一章节':'←　上一页',()=>go(j-1),'nav')
 let track=el(foot,'track');for(let k=1;k<4;k++){let b=button(track,'',()=>go(k),k<=j?'past':'');b.ariaLabel='第'+k+'页'}
 el(foot,'count','Ⅴ　0'+j+' / 03')
 if(j===3){magnet(button(foot,'重新浏览',()=>go(1),'nav'));for(let [t,url] of [['返回目录','../book.html?v=33#1'],['回到小屋','../index.html']])magnet(el(foot,'nav',t,'a')).href=url}
 magnet(button(foot,j<3?'下一页　→':'个人探索　→',()=>go(j+1),'nav'))
 let mob=el(main,'mobile')
 el(mob,'eyebrow','05    /    '+['ZANGDA CANDY','THE STORIES BEHIND THE PACKAGING','FROM ILLUSTRATION TO PACKAGING'][j-1])
 el(mob,'mobileTitle',['藏达糖糖','藏在包装里的高原故事','从插画到包装'][j-1])
 let shortcuts=el(mob,'tools')
 if(j===1){button(shortcuts,'拆开一颗糖',()=>model(choice));button(shortcuts,'打开包装里的故事 ↗',()=>go(2),'quiet')}
 if(j===2)titles.forEach((t,i)=>button(shortcuts,t,()=>view(i),'quiet'))
 if(j===3){button(shortcuts,'探索包装结构',()=>model(choice,'fold'));button(shortcuts,'对比原画',()=>compare(choice),'quiet')}
 let read=el(mob,'reading')
 board.querySelectorAll('.intro p,.copy,.label').forEach(q=>el(read,q.matches('.label')?'sub':'',q.matches('.label')?q.firstChild.textContent:q.textContent,'p'))
 last=performance.now()
}
render(clamp(+location.hash.split('-')[1]||1,1,3));sound()
window.onpageshow=e=>{if(e.persisted){busy=false;render(page);sound()}}
window.onhashchange=()=>{if(!location.hash.startsWith('#candy'))location.reload();else go(clamp(+location.hash.split('-')[1]||1,1,3))}
window.onkeydown=e=>{if(d.open||e.target.tagName==='INPUT')return;if(['ArrowRight','ArrowDown','PageDown'].includes(e.key))go(page+1);if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key))go(page-1)}
let total=0,wheelTime=0
window.onwheel=e=>{let t=performance.now();if(d.open||e.ctrlKey||busy||t-last<460||main.classList.contains('max')||e.target.closest('.reading'))return;if(t-wheelTime>200||total*e.deltaY<0)total=0;wheelTime=t;total+=e.deltaY*(e.deltaMode?16:1);if(Math.abs(total)>=10){go(page+Math.sign(total));total=0}}
let start;main.ontouchstart=e=>start=main.classList.contains('max')||e.target.closest('.world,.wheel,input,.reading')?null:e.touches[0].clientY;main.ontouchend=e=>{let y=start-e.changedTouches[0].clientY;if(start!=null&&Math.abs(y)>64)go(page+Math.sign(y))}
})()
