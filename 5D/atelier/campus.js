const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],{sin,cos,PI,abs,min,max,random}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),ease=v=>cl(v)**2*(3-2*cl(v)),mix=(a,b,k)=>a+(b-a)*k
const scene=$('#scene'),pop=$('dialog'),panel=$('#panel'),inside=$('#inside'),source=new Image,chars=['小桃之','小李之'],colors=['#bf5256','#78588b'],green='#859b57',red='#c64b3b',ink='#644535',paper='#fff9e8'
let g,t=0,start=0,page=1,tab=0,season=0,progress=0,focus=-1,playing=null,items=[],poses=[],mouse=[0,0],drag=null,near=false,last=0,got=0,active=-1,duet=-20,who=0,hover='',voice=0,volume=localStorage.campus!=='off'
const amb=new Audio('../park.mp3');amb.loop=true;amb.volume=.16
function audio(){amb.muted=!volume;$('#sound').textContent='声音 · '+(volume?'开':'关');if(volume&&!document.hidden)amb.play().catch(()=>{});else amb.pause()}
function fx(n){if(!volume)return;let a=new Audio(n+'.mp3');a.volume=.32;a.play().catch(()=>{})}
$('#sound').onclick=()=>{volume=!volume;localStorage.campus=volume?'on':'off';audio()}
document.addEventListener('pointerdown',()=>{if(amb.paused&&volume)audio()});document.onvisibilitychange=audio
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function local(x,y,s,r,fn,sy=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,sy);fn();g.restore()}
function path(d,f,c,w=2){let p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(c){g.lineWidth=w;g.strokeStyle=c;g.stroke(p)}}
function oval(x,y,a,b,f,r=0){g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fillStyle=f;g.fill()}
function txt(v,x,y,size=20,c=ink,font='sans-serif'){g.fillStyle=c;g.font=size+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillText(v,x,y)}
function rect(x,y,w,h,c,r=8){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()}
function flower(x,y,s,c,r=0){local(x,y,s,r,()=>{for(let j=0;j<5;j++){g.rotate(PI*.4);oval(0,-10,7,10,c)}oval(0,0,4,4,'#ebac4a')})}
function shadow(x,y,s){local(x,y,s,0,()=>{let f=g.createRadialGradient(0,0,0,0,0,115);f.addColorStop(0,'#7d45104d');f.addColorStop(1,'#86520a00');oval(0,0,115,115,f)},s*.12)}
const pieces=[{},{}],portraits=[]
function prepare(){
 for(let i of [0,1]){
 let a=canvas(400,551),ctx=a.getContext('2d');ctx.drawImage(source,i?-880:-115,0)
 let im=ctx.getImageData(0,0,400,551),d=im.data
 for(let j=0;j<d.length;j+=4){let x=j/4%400,y=Math.floor(j/1600),r=d[j],b=d[j+1],c=d[j+2]
 let a=i&&x>247&&y>390?cl((224-b)/110):cl(max((248-r)/12,(239-b)/16,(205-c)/19))
 if(!i&&x>269&&y>380||i&&x<100&&y>450||i&&y>530&&x>265)a=0
 d[j+3]=255*a}
 ctx.putImageData(im,0,0);portraits.push(a.toDataURL())
 const cuts=i?{knot:'M289 364L322 370 375 398V530H306L304 472L235 464V421L290 416Z',leaf:'M187 71Q248 -2 330 72L285 108 244 116 255 81Z',scarf:'M197 333L225 327 230 396 192 393Z',head:'M0 0H400V301L241 308Q185 331 130 311L0 299Z',wave:'M80 320L119 331 130 375 77 384Z'}:{candy:'M328 189L385 193V271L354 285 345 294 323 287 311 278 320 227Z',wave:'M245 330L338 317 346 345 242 373Z',braid:'M2 260L64 267 100 307 78 370H3Z',scarf:'M217 331L241 326 250 403 220 403Z',head:'M34 0H344L320 269 288 297 226 318 160 326 63 302Z'}
 for(let [id,str] of Object.entries(cuts)){
 let b=canvas(400,551),p=b.getContext('2d'),mask=new Path2D(str)
 p.clip(mask);p.drawImage(a,0,0);pieces[i][id]=b;ctx.save();ctx.clip(mask);ctx.clearRect(0,0,400,551);ctx.restore()
 }
 pieces[i].body=a
 }}
function character(i,x,y,s,opt={}){
 let {r=0,jump=0,part='',face=0,wave=0,cap=false,smile=false,flat=false,peace=false,stage=1}=opt
 let f=flat?0:t+i*3,breathe=flat?0:sin(f*2)*.005,look=face||cl((mouse[0]-x)/240,-1,1)
 local(x,y-jump,s,r,()=>{
 g.translate(-200,-546)
 function piece(id,a,b,rot=0,k=1){local(a,b,k*(part===id?1.09:1),rot,()=>g.drawImage(pieces[i][id],-a,-b))}
 if(stage>.5){g.save();g.globalAlpha*=cl((stage-.5)*2);piece('body',200,540,0,1+breathe)
 if(!i)piece('braid',76,293,.075*sin(f*3)-wave*.12)
 let turn=(i?1:-1)*wave*.38
 let handoff=!flat&&page===1&&!pop.open&&i===who?sin(PI*cl((t-duet)/2)):0
 if(!i){local(245,350,1,turn,()=>{g.translate(-245,-350);piece('wave',245,350);path('M316 368L336 276',null,'#a76745',3);piece('candy',330,286,.04*sin(f*3)+handoff*.72)})}
 else{piece('wave',124,359,turn);local(-handoff*219,-handoff*67,1,0,()=>piece('knot',291,366,flat?0:.075*sin(f*3)-look*.13+wave*.22-(page===1&&!pop.open?cl(swing,-.36,.36):0)))}
 if(cap){path('M151 313L101 358 134 396 139 469Q200 486 261 465L260 394 286 360 231 313Z','#323651');path('M135 315L196 391 246 312 222 314 195 350 164 309Z','#eab95c');path('M182 379V466M208 379V466',null,'#565879',4)}
 else piece('scarf',210,335,sin(f*2.5)*.06)
 if(peace)local(i?97:154,i?325:340,1,i?-.4:.4,()=>{oval(0,0,19,17,'#ffdbbc');oval(-8,-17,6,17,'#ffdbbc',-.27);oval(9,-18,6,17,'#ffdbbc',.33)})
 g.restore()}
 local(194,312,part==='head'?1.06:1,flat?0:sin(f*1.8)*.019+look*.054+(part==='head'?.09*sin(t*7):0),()=>{
 g.translate(-194,-312);piece('head',190,300)
 if(i)piece('leaf',193,69,(part==='leaf'?.19:.039)*sin(f*5)+(flat||page!==1?0:leafAngle))
 if(!flat){
 for(let [u,v] of i?[[121,229],[196,237]]:[[175,251],[252,237]]){
 oval(u,v,9,9,i?'#ffdfd6':'#ffe2de')
 if(smile||f%4.6<.14)path('M'+(u-7)+' '+v+'q7 -9 14 0',null,'#462c32',3)
 else{oval(u+look*3,v,6.8,7.3,'#36292d');oval(u+look*3-2,v-3,2,2,'white')}
 if(smile||part==='cheek')oval(u+(u<(i?160:211)?-12:11),v+25,17,10,'#fc626c63')
 }
 if(!i&&(part==='cheek'||smile))path('M207 280Q220 301 231 278Q220 284 207 280','#cc6459')
 }
 })})
}
function campus(w,h,k=0,time=5){
 let c=['#f5aca4','#aac790','#e7b463','#c7d9dc'][k],line=k===3?'#948587':'#b98b58'
 g.fillStyle=['#fff1c955','#daf0ac75','#ffdda56b','#dbe9f6'][k];g.fillRect(0,0,w,h)
 g.save();g.globalAlpha=.49
 local(w/2,h*.86,w/1280,0,()=>{
 path('M-700 0Q-150 -60 690 2L690 40Q0 -6 -700 26Z',k===3?'white':'#e3de9a')
 for(let side of [-1,1])local(0,0,side,0,()=>{
 path('M280 -20V-148H598V-10M270 -148L300 -173H548L608 -148ZM306 -20V-126H564V-20M401 -20V-205L462 -253 523 -205V-20M390 -206L462 -262 534 -206Z M427 -19V-76Q461 -110 495 -76V-19M462 -261V-303l41 11 -41 8',paper,line,3)
 for(let a of [322,353,374,539])for(let b of [-105,-62])rect(a,b,12,25,k===3?'#f39824':line,2)
 oval(462,-158,28,28,line);oval(462,-158,25,25,paper);path('M462 -176v19l13 7M196 -22V-143M178 -135h36l-8 31h-21Z',k===3?'orange':paper,line,3)
 for(let a of [268,563,602]){oval(a,-94,39,70,k===3?'#a3b4be':k===2?'#df9439':'#adbb61');path('M'+a+' -20v-92l18 -18m-18 48 -18 -19',null,line,3)}
 },1)
 if(k===1){oval(0,1,350,31,'#e68a68');oval(0,1,292,17,green);path('M-332 -28V-112H-240V-28M-332 -99h92',null,ink,4);txt('社团招新',-285,-77,20,red)}
 if(k===2){rect(400,-143,146,43,paper);txt('图书馆',472,-122,27,ink)}
 if(k===3){oval(336,-37,41,41,'white');oval(336,-98,30,30,'white');for(let x of [325,345])oval(x,-105,3,3,ink);rect(305,-78,66,9,red)}
 })
 g.restore()
 for(let side of [0,1])local(side?w:0,w<840?118:0,(side?-1:1)*cl(w/1100,.28,1.35),0,()=>{
 g.save();g.beginPath();g.rect(0,0,345*ease(time/.95),240);g.clip()
 path('M-8 0Q55 80 163 81T315 147Q246 89 157 93T-8 31','#996845')
 path('M68 67Q121 44 198 27M127 90Q158 151 230 175M14 41Q16 122 91 162M218 86L275 60',null,'#98664a',4)
 for(let [j,[x,y]] of [[38,57],[78,68],[125,46],[184,30],[110,81],[154,128],[52,134],[19,90],[202,86],[252,103],[275,62],[221,171],[300,138]].entries()){
 let a=ease((time-.33-j*.042)*3);if(!a)continue
 oval(x-12,y+15,22*a,8*a,k===2?'#df9b35':green,-.57+sin(t+j)*.1)
 flower(x,y,a*(j%3?.9:1.32),k===0&&side?'#fff':c,j)
 }g.restore()
 },cl(w/1100,.28,1.35))
 for(let j=0;j<30;j++){let z=(j*83+t*22)%(h+20);oval((j*213+42*sin(z*.014+j)+w)%w,z,3,k===3?3:6,k===3?'white':c,sin(j+t)+j)}
}
const words=[['今天去哪里呀？','去图书馆，给梦想充充电！'],['第二课堂开始报名啦！','这一次，我们一起参加吧！'],['你觉得大学里最珍贵的是什么？','是我们一起长大的那些日子呀。']]
let leafV=0,leafAngle=0,swing=0,inertia=0;let lineUntil=0,nextChat=3,chat=0,turn=0,alt=0,offset=[[0,0],[0,0]],jumpAt=[-8,-8],width=1200
function say(i,str){let el=$('#talk');el.style.color=colors[i];el.textContent=chars[i]+'　'+str;lineUntil=t+2.25;nextChat=t+17}
function penNib(x,y,size){
 local(x,y,size,0,()=>{
 oval(0,1,41,4,'#95754538')
 rect(-36,-6,72,6,'#b39a7f',2)
 for(let side of [-1,1])local(0,-6,side,0,()=>{
 let gray='#727484',gold='#c98728'
 for(let j=0;j<4;j++)path('M'+(14+j*2)+' -'+(49+j*12)+'L'+(20+j*3)+' 0',null,gray,.67)
 path('M.6 -174H2.6Q3 -152 19 -139L22 -89Q9 -49 23 0H0V-97C18 -97 17 -125 .6 -125Z',side===1?'#858494':'#a1a2aa',gray,.86)
 path('M20 0Q10 -50 20 -88L17 -139Q4 -151 2 -173',null,side===1?'#656879':'#fff4cf',1.7)
 path('M1 -49L.7 -97C18 -97 17 -125 .7 -125L.5 -157',null,gold,1.9)
 path('M1 -50V-96C19 -97 18 -126 1 -126V-151',null,'#f3ca71',1)
 for(let j=0;j<4;j++)for(let dir of [-1,1])local(1,dir===1?-96+j*7:-126-j*6,.88,0,()=>path('M0 0Q6 -1 8 5M4 1L6 -3M7 4L11 2',null,'#f6c867',2),dir*.87)
 for(let j=0;j<9;j++){let a=j*.34-1.4;local(14*cos(a),-111+15*sin(a),1,a,()=>path('M-1 0L4 0M3 0L5 -3M3 0L5 3',null,'#f7cc76',1.4))}
 },1)
 })
}
function hero(){
 leafV=(leafV-.18*leafAngle)*.865;leafAngle+=leafV;inertia=.83*(inertia+(.001*(mouse[0]-width*.5)-swing)*.125);swing+=inertia
 let w=width,h=640,F=t-start,s=min(.641,w/1090),gap=225*s,y=342+280*s
 g=scene.getContext('2d');g.setTransform(scene.width/w,0,0,scene.height/h,0,0);g.clearRect(0,0,w,h);campus(w,h,0,F);penNib(w/2,y-7,s*1.55)
 if(w>1100){
 g.save();g.globalAlpha=.68
 local(w*.244,247,.72,-.18,()=>{
 path('M0 25Q-28 4 -67 6V-54Q-28 -54 0 -36Q38 -52 67 -54V6Q33 4 0 25Z',paper,ink)
 path('M0 22V-34M-53 -35l39 10M-53 -18l39 11M13 -22l41 -12M13 -4l41 -12',null,'#b7956d')
 flower(65,12,.9,'#f49b8e')})
 local(w*.756,236,.73,.42,()=>{
 path('M-10 -59H10V39L0 62 -10 39Z','#ffc56d',ink);path('M-9 -44H10M-10 39L10 39M0 -44V38',null,ink)
 path('M0 62q61 -9 45 15t37 6',null,ink);flower(28,-36,.9,'#fcf6d5')})
 g.restore()}
 if(t>lineUntil)$('#talk').textContent=''
 if(!drag&&t>=nextChat&&F>=3){say(chat%2,words[turn][chat%2]);chat++;if(chat<6){nextChat=t+2.6;turn=Math.floor(chat/2)}else{turn=Math.floor(random()*3);chat=4;nextChat=t+22}}
 let dist=gap*2+offset[1][0]-offset[0][0],u=t-duet
 for(let i of [0,1]){
 let dir=i?1:-1,run=.22*ease((F-.52-.09*i)/.42)+.78*ease((F-1.12-.05*i)/.91),bump=sin(cl((F-2.08)/.42)*PI),moving=drag?.i===i
 if(!moving&&!drag&&u>4){offset[i][0]*=.9;offset[i][1]*=.9}
 let x=w/2+dir*(mix(w*.54,gap,run)-64*s*bump+sin(cl(u*2)*PI)*24)+offset[i][0]
 let foot=y+offset[i][1],j=(1-run)*abs(sin(15*F))*28+sin(PI*cl((t-jumpAt[i])/.54))*(i?16:41)+bump*20
 poses[i]={x,y:foot,s}
 shadow(x,y,1.38*s*(1-j/104+offset[i][1]/480))
 character(i,x,foot,s,{jump:j,face:dist<410*s&&(drag||u<2)?-dir:0,part:active===i?hover:'',smile:bump>.02||u<4||hover==='cheek'&&active===i,wave:F>2.35&&F<3.3?abs(sin(11*F)):u<2&&i===who||active===i&&['knot','candy'].includes(hover)?1:0,r:(1-run)*sin(F*17)*.12,peace:u>2&&u<4})
 
 }
}
function pos(e,c=scene){let r=c.getBoundingClientRect();return [(e.clientX-r.x)/r.width*(c===scene?width:c.width),(e.clientY-r.y)/r.height*(c===scene?640:c.height)]}
function hit(e){mouse=pos(e);let v=-1,m=1e6
 poses.forEach(({x,y,s},i)=>{let a=200+(mouse[0]-x)/s,b=546+(mouse[1]-y)/s,d=abs(a-195)
 if(b<28||b>551||a<25||a>374||d>=m)return
 v=i;m=d;hover=b>452&&a<280?'shoe':i&&a>249&&b>350?'knot':!i&&a>300&&b>177?'candy':i&&b<95?'leaf':b<203?'head':b<300?'cheek':'scarf'})
 if(v!==active&&v>=0&&chat>=6&&!drag)say(v,words[alt++%3][v])
 active=v;if(v<0)hover=''
}
scene.onpointerdown=e=>{hit(e);if(active<0)return;scene.setPointerCapture(e.pointerId);drag={i:active,p:mouse,o:offset[active].slice(),part:hover,moved:false};fx('gulu-bubble')}
scene.onpointermove=e=>{
 if(!drag){let prev=hover;hit(e);if(hover==='leaf'&&prev!=='leaf')leafV=.18;if(hover==='knot')inertia+=cl(e.movementX*.004,-.09,.09);if(hover==='shoe'&&prev!==hover)jumpAt[active]=t;return}
 mouse=pos(e);let {i,p,o}=drag,s=poses[i].s,dx=mouse[0]-p[0],dy=mouse[1]-p[1]
 if(abs(dx)+abs(dy)<5&&!drag.moved)return;drag.moved=true
 offset[i]=[cl(o[0]+dx,i?-124*s:-width/2+400*s,i?width/2-400*s:124*s),cl(o[1]+dy,-90,39)]
 if((i?1:-1)*offset[i][0]<-88*s&&t-duet>1.4){duet=t;who=i;fx('star');say(i,i?'把今天的好运，也送给你！':'甜甜的大学生活，要不要尝一口？')}
}
scene.onpointerup=()=>{if(!drag)return;let {i,moved,part}=drag;drag=null
 if(!moved){jumpAt[i]=t;say(i,part==='knot'?'把今天的好运，也送给你！':part==='candy'?'甜甜的大学生活，要不要尝一口？':words[alt++%3][i])}
 
}
scene.onpointercancel=()=>drag=null;scene.onpointerleave=()=>{active=-1;hover=''}
function dialog(markup){panel.innerHTML=markup;pop.showModal()}
$('#close').onclick=()=>pop.close();pop.onclose=()=>{playing=null;panel.replaceChildren()}
pop.onclick=e=>{if(e.target===pop&&e.clientX<pop.getBoundingClientRect().left)pop.close()}
$('#notes').onclick=()=>dialog('<h2>小桃之与小李之</h2><em>Peach & Plum · Campus Mascots</em><p><b>高校第二课堂 IP 形象设计</b></p><p>以“桃李满天下”为文化切入点，将桃与李的自然形态转化为具有亲和力的校园卡通形象。通过圆润的造型、明快的色彩与富有生活气息的配饰，塑造性格互补的校园伙伴。</p><p>小桃之与小李之以陪伴者的身份融入校园学习、社团活动与第二课堂实践之中，传递青春、成长与探索的精神，增强学生对校园文化的认同感与归属感。</p>')
function movable(b,click){
 let x=0,y=0,p,travel=false
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);p=[e.clientX-x,e.clientY-y];travel=false;b.style.zIndex=++voice}
 b.onpointermove=e=>{if(!p)return;let r=b.getBoundingClientRect(),a=e.clientX-p[0],d=e.clientY-p[1]
 if(!travel&&abs(a-x)+abs(d-y)<4)return
 travel=true;x=cl(a,x+5-r.left,x+innerWidth-r.right-5);y=cl(d,y+5-r.top,y+innerHeight-r.bottom-5);b.style.translate=x+'px '+y+'px'}
 b.onpointerup=b.onpointercancel=()=>p=null;b.onclick=e=>{if(!travel||!e.detail)click()}
}
$('#cards').onclick=()=>{
 fx('gulu-letter')
 dialog('<div class="passes">'+chars.map((n,i)=>'<button class="id" style="--c:'+colors[i]+'"><div><strong>第二课堂　 /　校园学生证　 TL-00'+(i+1)+'</strong><img src="'+portraits[i]+'"><b>'+n+'</b><br>第二课堂'+(i?'成长陪伴官<br>温暖、细心、富有好奇心<br>阅读、志愿服务、传统文化<br>随身物品　中国结<br>一起去发现新的可能！':'活力体验官<br>热情、开朗、喜欢分享<br>社团活动、摄影、美食<br>随身物品　糖葫芦<br>今天也要甜甜的！')+'</div><div>'+n+'　✿<br>'+(i?'愿你在书页间遇见远方':'愿你每一天都有小惊喜')+'</div></button>').join('')+'</div><div class="hint">角色设定延伸　·　拖动学生证，轻点翻面</div>')
 all('.id').forEach(b=>{let angle=0;movable(b,()=>{angle+=180;b.style.transform='rotateY('+angle+'deg)';fx('gulu-letter')});b.addEventListener('pointermove',e=>{if(e.buttons)return;let r=b.getBoundingClientRect();b.style.transform='rotateY('+(angle+12*((e.clientX-r.x)/r.width-.5))+'deg) rotateX('+8*(.5-(e.clientY-r.y)/r.height)+'deg)'});b.onpointerleave=()=>b.style.transform='rotateY('+angle+'deg)'})
}
const parts=['桃与李','嫩叶','红围巾','糖葫芦','中国结'],mean=['桃李满天下，寓意育人成才','青春、成长与生命力','热情、活力与校园情感','甜蜜的校园生活与地域文化','祝福、团结与文化传承']
function life(n){
 tab=n;focus=-1;all('.bar button').forEach((b,j)=>b.classList.toggle('on',j===n))
 if(n===2)return stickers()
 inside.innerHTML=(n?'<div>'+['春 · 迎新','夏 · 社团','秋 · 图书馆','冬 · 初雪'].map((s,i)=>'<button class="pill" data-s="'+i+'">'+s+'</button>').join(' ')+'</div>':'')+'<canvas width="1080" height="460"></canvas>'+(n?'':'<label>果实<input type="range" min="0" max="100" value="100">校园伙伴</label><div id="elements">'+parts.map(v=>'<button class="pill">'+v+'</button>').join('')+'</div>')+'<div class="desc"></div>'
 if(n){all('[data-s]').forEach((b,i)=>b.onclick=()=>{season=i;got=t;all('[data-s]').forEach((a,j)=>a.classList.toggle('on',i===j));$('.desc').textContent=['迎新日，接住第一片花瓣。','社团活动结束，一起吃冰淇淋吧！','借一本书，分享一个秋天。','路灯亮了，雪人也戴上了围巾。'][i]});all('[data-s]')[season].click();$('#inside canvas').onclick=()=>all('[data-s]')[(season+1)%4].click()}
 else{progress=100;$('#inside input').oninput=e=>{progress=+e.target.value;focus=-1}
 $('.desc').textContent='滚动鼠标或拖动滑块，回看造型演变'
 all('#elements button').forEach((b,i)=>{b.onpointerenter=b.onclick=()=>{focus=i;progress=100;$('#inside input').value=100;$('.desc').textContent=mean[i]};b.onpointerleave=()=>{focus=-1}})}
}
function lifeDraw(){
 let c=$('#inside canvas');g=c.getContext('2d');g.resetTransform();g.clearRect(0,0,c.width,c.height)
 if(!tab){
 let mobile=innerWidth<=660
 if(c.width!==(mobile?740:1080)){c.width=mobile?740:1080;c.height=mobile?520:460;c.className='analysis'}
 g.setTransform(1,0,0,1,mobile?-170:0,mobile?30:0)
 txt('桃李满天下',540,105,34,red);txt('教育 · 成长 · 传承',540,166,mobile?19:23)
 path(mobile?'M540 127v18M502 203L460 252l-1 -15M578 203L616 252l1 -15':'M540 127v18M487 196L340 260l9 -14M593 196L740 260l-9 -14',null,green,3)
 txt(progress<30?'果实轮廓':progress<65?'圆润头套':'校园伙伴',540,293,27,green)
 for(let i of [0,1]){
 let x=mobile?(i?748:332):(i?855:225),k=progress/100
 if(k<.5){g.save();g.globalAlpha=1-2*k;local(x,190,i?-1:1,0,()=>{path(i?'M0 -114C160 -135 156 119 0 119S-166 -140 0 -114Z':'M0 -124C25 -76 145 -60 120 33S12 111 0 111S-132 117 -120 9Q-115 -55 0 -124Z',i?'#d5bedb':'#ffc0b4',colors[i],4);oval(41,-116,56,18,green,-.43)});g.restore()}
 g.save();g.globalAlpha=cl(2*k);character(i,x,405,.7,{stage:k,part:focus===3&&i||focus===4&&!i?'':['head','leaf','scarf','candy','knot'][focus]});g.restore()
 txt(k<.5?['桃','李'][i]:chars[i],x,436,26,colors[i])
 if(focus>=0&&!(focus===3&&i||focus===4&&!i||focus===1&&!i)){let u=x+[0,38,5,90,82][focus],v=[102,67,271,190,329][focus];g.setLineDash([7,5]);path('M540 363L'+u+' '+v,null,colors[i],2);g.setLineDash([]);oval(u,v,6,6,red)}
 }}
 else{
 campus(1080,460,season);let z=ease((t-got)*1.4)
 for(let i of [0,1]){let x=i?670:410;shadow(x,416,.96);character(i,x,416,.68,{wave:season<2?z:0,face:i?-1:1,smile:true})
 if(season===0)flower(x+(i?-60:66),88+z*163,1.2,i?'white':'#ff8f98',t)
 if(season===1)local(x+(i?-58:75),245,1,-.2,()=>{path('M-17 -16L0 30 17 -16Z','#d69553');oval(0,-24,20,21,i?'#aee3cf':'#fcadac')})
 if(season===2)local(x,301,1,0,()=>{path('M-67 -35L0 -20 67 -35V35L0 48 -67 35Z','#446e75',paper,4);path('M0 -20V48',null,paper)})
 if(season===3){rect(x-46,253,91,23,i?'#e6b147':'#7ca2cc');rect(x+15,259,22,65,i?'#e6b147':'#7ca2cc')}
 }}
}
const phrases=['早八加油！','收到！','下课啦！','学习中……','干饭去！','考试必过！','开心转圈','辛苦啦！','给你比心','点个赞！','放假快乐','晚安好梦']
function stickers(){
 inside.innerHTML='<div id="stickers"></div><div>拖动贴纸装饰页面　<button class="pill">恢复排列</button></div>';$('#inside button').onclick=stickers
 phrases.forEach((s,j)=>{let b=document.createElement('button'),c=canvas(320,288);b.ariaLabel=s;b.style.setProperty('--a',(j%3-1)*5+'deg');b.append(c);$('#stickers').append(b)
 const draw=u=>{let i=j%2,k=sin(PI*u);g=c.getContext('2d');g.clearRect(0,0,320,288)
 local(160,144,1,j===6?2*PI*u:0,()=>{
 oval(0,-10,113,121,'white');oval(0,-10,102,111,i?'#ebdff3':'#ffe3cf')
 character(i,0,78,.378,{flat:!u,jump:k*(j%4)*8,wave:k,r:k*.19*(i?-1:1),smile:j===11||k>.4})
 txt(['☀','✓','♫','✎','🍚','A⁺','✧','☕','♥','★','☀','☾'][j],74,-68-16*k,41+9*k,colors[i])
 rect(-111,64,222,58,'white',28);txt(s,0,92,33,colors[i],'sans-serif')
 })}
 draw(0);let id=0;b.onpointerenter=()=>{let a=performance.now();cancelAnimationFrame(id);function go(now){let u=cl((now-a)/940);draw(u);if(u<1)id=requestAnimationFrame(go)}id=requestAnimationFrame(go)}
 movable(b,()=>{fx('gulu-letter');b.animate([{transform:'perspective(360px) rotateX(0)'},{transform:'perspective(360px) rotateX(32deg) scale(1.16)'},{transform:'none'}],440);b.onpointerenter()})
 })
}
const products=['亚克力钥匙扣','毛绒玩偶','校园帆布袋','搪瓷徽章','校园明信片','笔记本','手机壳','毕业纪念礼盒'],tips=['左右拨动挂件','轻点玩偶，看看它的回弹','点击切换正反面','移动鼠标，观察搪瓷反光','点击翻面，读一读祝福','左右拖动书页翻阅','点击切换桃李款式','点击盒盖，打开或收纳']
function product(c,j,u=0,m=0,d=0){
 g=c.getContext('2d');g.clearRect(0,0,540,410)
 let gold='#c39851',lilac='#d9c4e4',pink='#f9b6a6',mint='#a4bc93'
 function print(i,x,y,s){character(i,x,y,s,{flat:true})}
 shadow(270,372,1.85)
 local(270,205,1,0,()=>{
 g.shadowColor='#6c432633';g.shadowBlur=12;g.shadowOffsetY=9
 if(j===0){local(0,-149,1,m*.45,()=>{
 oval(0,0,40,40,'#c2ac87');oval(0,0,32,32,paper);rect(-5,28,10,46,gold);oval(0,178,121,128,'#fffefa');g.shadowColor='transparent';oval(0,178,113,120,'#ffe7d8');print(0,0,295,.465);flower(84,102,1.1,pink);path('M-95 140q6 -31 31 -49',null,'white',7)})}
 if(j===1){local(0,158,1+.22*u,0,()=>{g.filter='contrast(.92) saturate(1.18)';print(1,0,0,.67);g.filter='none';g.shadowColor='transparent';g.globalAlpha=.11;for(let q=0;q<800;q++){let x=sin(q*31)*80,y=-228+cos(q*37)*74;oval(x,y,1,3,paper,q)}} ,1-.39*u)}
 if(j===2||j===4)local(0,0,max(.015,abs(cos(PI*u))),0,()=>{
 if(j===2){path('M-74 -54V-90C-74 -224 74 -224 74 -90V-54',null,'#c2a582',17);path('M-146 -68H146L129 163H-128Z','#f4e4c5','#c7a983',3);g.shadowColor='transparent'
 g.setLineDash([5,4]);path('M-141 -49H140M-123 147H120',null,gold);g.setLineDash([]);print(+(u>.5),0,107,.321);txt(u>.5?'小李之':'小桃之',0,128,22,ink,'ink');flower(-85,6,1,pink);flower(88,46,1,lilac)}
 else{rect(-218,-130,436,260,'#fffcf1');g.shadowColor='transparent';if(u<.5){rect(-206,-118,412,236,'#fbe6bf');print(0,-75,83,.39);print(1,75,83,.39);txt('桃李相遇，正好是你。',0,98,25,red,'ink')}
 else{txt('愿此去繁花似锦，',-62,-23,29,ink,'ink');txt('归来仍是少年。',-54,20,29,ink,'ink');flower(146,-69,2,pink);path('M88 14h100M88 48h100M88 82h100',null,gold)}}})
 if(j===3)local(0,0,1-abs(m)*.12,m*.15,()=>{oval(0,0,153,153,gold);g.shadowColor='transparent';oval(0,0,143,143,lilac);oval(0,0,132,132,paper);print(1,0,116,.47);let f=g.createLinearGradient(-195+m*170,0,150+m*170,171);['#fff0','#fff0','#fffc','#fff1','#fff0'].forEach((v,q)=>f.addColorStop(q*.25,v));oval(0,0,151,151,f)})
 if(j===5){rect(-218,-113,436,254,mint);for(let a of [-1,1]){rect(a*104-102,-121,204,248,paper);for(let y=-88;y<118;y+=26)rect(a*105-86,y,175,1,'#b7aa92');flower(a*108,0,1.75,a<0?pink:lilac)}
 local(0,0,cos(u*PI)||.001,0,()=>{rect(1,-121,205,249,'#fff7e3');print(0,95,92,.385)});path('M0 -121V125',null,'#a5865a',3)}
 if(j===6){rect(-93,-174,186,353,u>.5?lilac:pink,31);rect(-81,-162,76,76,'#f8f1dc',21);for(let [x,y] of [[-60,-141],[-26,-122],[-59,-104]])oval(x,y,16,16,'#433744');g.shadowColor='transparent';print(+(u>.5),0,133,.39);flower(47,-116,1.2,paper)}
 if(j===7){rect(-202,-66,404,222,'#b65349');rect(-189,-56,378,195,paper);print(0,-91,129,.36);print(1,77,129,.36)
 local(0,-64,1,0,()=>{rect(-203,0,406,217,'#edb783');rect(-194,8,388,201,'#ffe4b0');txt('小桃之与小李之',0,108,38,red,'ink');flower(-150,42,1.4,pink);flower(150,171,1.5,lilac)},1-u*1.55)}
 })
}
function shopBuild(){
 products.forEach((s,j)=>{let b=document.createElement('button'),c=canvas(540,410);b.append(c);b.insertAdjacentHTML('beforeend','<span>'+s+'　↗</span>');$('#goods').append(b);product(c,j)
 b.onpointermove=e=>{if(j===0||j===3)product(c,j,0,(e.clientX-b.getBoundingClientRect().left)/b.offsetWidth*2-1)}
 b.onpointerleave=()=>product(c,j)
 b.onclick=()=>{dialog('<h2>'+s+'</h2><canvas width="540" height="410"></canvas><div class="hint">'+tips[j]+'　·　概念设计延伸</div>')
 let a=$('#panel canvas'),u=0,d=0,m=0,z=0,p=-5,down=null
 a.onpointerdown=e=>{down=pos(e,a)[0];a.setPointerCapture(e.pointerId)}
 a.onpointermove=e=>{let x=pos(e,a)[0];m=cl((x-270)/215,-1,1);if(j===5&&down!==null)d=cl((445-x)/350)}
 a.onpointerleave=()=>m=0
 a.onpointerup=e=>{if(j===5&&abs(pos(e,a)[0]-down)>5)d=+(d>.5);else d=1-d;down=null;p=t;if(j===0)m=.68;fx(j===1?'gulu-bubble':'gulu-letter')}
 playing=()=>{u+=(d-u)*.125;z+=(m-z)*.14;product(a,j,j===1?sin(PI*cl((t-p)*2))**1.2:u,j===0?z*cos((t-p)*7)*Math.exp(-max(0,t-p)*1.6)+m*.55:z)}
 }
 })
}
$('#cap').onclick=()=>{
 dialog('<canvas class="photo" width="1600" height="1100"></canvas><button class="pill" hidden>保存毕业纪念照　↓</button>')
 let c=$('.photo'),b=$('#panel button'),a=t,snapped=false
 b.onclick=()=>{let link=document.createElement('a');link.href=c.toDataURL();link.download='桃李相遇-毕业纪念照.png';link.click()}
 playing=()=>{
 let f=t-a,k=ease((f-.9)/1.35),j=sin(PI*k)
 g=c.getContext('2d');g.setTransform(1.6,0,0,1.6,0,0);rect(0,0,1000,690,paper,0);campus(1000,546,0)
 txt('毕业快乐',500,78,62,red,'ink')
 for(let i of [0,1]){let x=i?630:370;shadow(x,474,1-j*.3);character(i,x,474,.64,{cap:true,jump:j*64,smile:true,wave:k,peace:k>.6})
 local(x+(i?1:-1)*k*180,147-j*107-39*k,.95,(i?1:-1)*k*5.7,()=>{rect(-43,-1,86,28,'#39384f');path('M-75 0L0 -28 75 0 0 21Z','#22233b');path('M0 0L60 3V46',null,'#ebb342',4)})}
 if(k>0)for(let q=0;q<63;q++){let x=q*131%1000,y=(q*53+f*96)%525;if(y>118&&y<485&&x>252&&x<748||y<121&&x>334&&x<666)continue;if(q%4)oval(x,y,4,9,[green,red,'#eed174','#be8abe'][q%4],q+f);else flower(x,y,.65,q%8?'white':'#fcafac',f)}
 if(f>1.8){g.globalAlpha=ease((f-1.8)*1.25);['初见时，桃李初绽。','再见时，我们已各自成林。','愿此去繁花似锦，归来仍是少年。'].forEach((s,q)=>txt(s,500,563+40*q,31,ink,'ink'));g.globalAlpha=1}
 if(f>2.8&&!snapped){snapped=true;b.hidden=false;playing=null;shutter();c.animate([{opacity:0},{opacity:1}],420)}
 }
}
function shutter(){if(!volume||!window.AudioContext)return;let ctx=new AudioContext(),a=ctx.createBuffer(1,ctx.sampleRate*.19,ctx.sampleRate),v=a.getChannelData(0);for(let j=0;j<v.length;j++){let x=j/ctx.sampleRate;v[j]=(random()-.5)*.46*Math.exp(-75*(x<.098?x:x-.098))}let b=ctx.createBufferSource();b.buffer=a;b.connect(ctx.destination);b.onended=()=>ctx.close();b.start()}
function resize(){if(page!==1)return;width=scene.clientWidth/scene.clientHeight*640;scene.width=scene.clientWidth*min(2,devicePixelRatio);scene.height=scene.clientHeight*min(2,devicePixelRatio)}
window.onresize=resize
function route(){
 drag=null;active=-1;hover='';
 page=+location.hash[1]||1;if(page>3)page=1
 all('main section').forEach((e,i)=>e.hidden=i!==page-1)
 $('#pages').innerHTML=[1,2,3].map(i=>'<button class="'+(i===page?'on':'')+'" data-page="'+i+'">0'+i+'</button>').join('')
 all('[data-page]').forEach(b=>b.onclick=()=>location.hash=b.dataset.page)
 $('#prev').href=page===1?'gulu.html?v=40':'#'+(page-1);$('#next').href=page===3?'bloom.html?v=41':'#'+(page+1)
 $('#prev').textContent=page===1?'←　上一件':'←　上一页';$('#next').textContent=page===3?'下一件　→':'下一页　→'
 all('nav button').forEach((b,j)=>b.classList.toggle('on',page===3&&j===3||page===2&&j===(tab?2:1)))
 if(page===1){resize();start=t;chat=turn=0;nextChat=t+3;offset=[[0,0],[0,0]];duet=-20;lineUntil=0}
 else if(page===2)life(tab)
}
function show(n){tab=n;if(page!==2)location.hash=2;else route()}
$('#roots').onclick=()=>show(0);$('#days').onclick=()=>show(1);$('#shop').onclick=()=>location.hash=3
all('[data-tab]').forEach((b,i)=>b.onclick=()=>show(i))
window.onhashchange=route
let lock=0
window.onwheel=e=>{
 if(pop.open||drag||abs(e.deltaY)<3||t<lock)return
 if(page===2&&!tab&&e.target.closest('#inside')&&$('#inside input')){
 let v=cl(progress+e.deltaY*.12,0,100)
 if(v!==progress){progress=v;focus=-1;$('#inside input').value=v;return}
 }
 lock=t+.9;$(e.deltaY>0?'#next':'#prev').click()
}
window.onkeydown=e=>{if(!pop.open&&e.target.tagName!=='INPUT'){if(e.key==='ArrowLeft')$('#prev').click();if(e.key==='ArrowRight')$('#next').click()}}
function tick(now){requestAnimationFrame(tick);if(now*.001-t<.029)return;t=now*.001
 if(pop.open){playing?.();return}
 if(page===1)hero();else if(page===2&&tab!==2)lifeDraw()
}
source.onload=()=>{prepare();t=performance.now()/1000;route();shopBuild();audio();requestAnimationFrame(tick)}
source.src='6.jpg'
