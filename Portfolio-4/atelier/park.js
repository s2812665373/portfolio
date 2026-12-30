const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],pic=n=>'qs/'+n+'.jpeg',pad=n=>String(n).padStart(2,'0'),cl=x=>Math.min(1,Math.max(0,x)),time=()=>performance.now()/1000
const night='night.html?v=48',ember='ember.html?v=44#3',dlg=$('dialog'),art=$('article')
let page,node=0,angle=0,auto=0,raw=1,timer,wheel=0,step=0,playing=0,stage=null,hour=1,tipTimer,entered=false,closed=null
function btn(sel,text,fn){let b=document.createElement('button');b.innerHTML=text;b.onclick=fn;$(sel).append(b);return b}
function mark(sel,i){all(sel+' button').forEach((b,j)=>b.classList.toggle('on',i===j))}
function say(s,d=2700){clearTimeout(timer);$('output').textContent=s;timer=setTimeout(()=>$('output').textContent='',d)}
function modal(s){pause();art.innerHTML=s;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function note(title,text){modal('<h2>'+title+'</h2><p>'+text.split('|').join('</p><p>')+'</p>')}
$('#close').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};dlg.onclose=()=>{closed?.();closed=null;art.innerHTML=''}
function source(i){raw=Math.max(1,Math.min(27,i));modal('<small>街区公园设计　/　原始图册</small><a href="qs/original.pdf" target="_blank">完整 PDF ↗</a><a href="qs/original.pdf" download="街区公园.pdf">下载</a><img alt="原稿第'+raw+'页" src="park-'+pad(raw)+'.jpg"><div class="switch"><button onclick="source(raw-1)">←</button>'+pad(raw)+' / 27<button onclick="source(raw+1)">→</button></div><input aria-label="原稿页数" type="range" min="1" max="27" value="'+raw+'" onchange="source(+this.value)">')}
$('#raw').onclick=()=>source(1)
$('#concept').onclick=()=>note('曲水拾境','设计以苏州拙政园的理水与空间组织手法为灵感，将曲折的水岸、通透的花窗、连续的廊道与富有层次的植物景观融入现代街区公园。|通过水系与步道的交织，串联游憩、交流、运动与静思等日常活动，让居民在城市生活中，也能拥有一段可游、可观、可停留的园林时光。<img src="qs/18.jpeg" alt="江南园林长卷">')
$('#analysis').onclick=()=>note('由水及园','拙政园是中国古典园林的代表性作品之一。从拙政园水系的聚散关系中提取曲线形态，将水岸的收放、路径的转折与景观节点的组织转化为现代公园的空间骨架。|结合居民日常活动需求，通过连续步道串联七类功能空间，使游览过程在开敞与围合、动态与静态之间自然转换，形成具有东方园林意境的公共活动空间。<img src="park-17.jpg" alt="设计推演原稿">')
const sounds=['stream','bamboo','park'].map((s,i)=>{let a=new Audio('../'+s+'.mp3');a.volume=[.19,.09,.15][i];a.loop=i!==2;return a})
let audible=localStorage.qsound!=='0',bird
function audio(){clearTimeout(bird);$('#sound').textContent='自然声 · '+(audible?'开':'关');sounds.forEach((a,i)=>{if(!audible||document.hidden)a.pause();else if(i<2)a.play().catch(()=>{})});if(audible&&!document.hidden)bird=setTimeout(function chirp(){sounds[2].play().catch(()=>{});bird=setTimeout(chirp,46000)},4200)}
$('#sound').onclick=()=>{audible=!audible;localStorage.qsound=+audible;audio()};document.addEventListener('pointerdown',audio,{once:true});document.onvisibilitychange=audio;audio()
const topics=['以水为心|以连续水系串联分散的景观节点','移步换景|通过路径转折形成连续变化的游览体验','框景借景|借助洞门与花窗组织视线','虚实相生|通过围合与留白形成空间层次','以小见大|在有限场地中延展视觉与游览感受']
topics.forEach((s,i)=>{let b=btn('#words',s.replace('|','<span>')+'</span>',()=>stage.focus=i);b.onpointerenter=b.onfocus=()=>stage.focus=i;b.onpointerleave=b.onblur=()=>stage.focus=-1})
$('#method').onclick=()=>$('.methods').classList.toggle('open')
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.methods')){$('.methods').classList.remove('open');if(stage)stage.focus=-1}})
$('.methods').onpointerleave=()=>{$('.methods').classList.remove('open');document.activeElement?.blur();if(stage)stage.focus=-1}
;['晨曦','午后','暮色'].forEach((s,i)=>btn('#hours',s,()=>{hour=i;mark('#hours',i);light()}))
function light(){mark('#hours',hour);let f=$('#hero .frame');f.style.transition='filter 1.6s,transform 1.15s';f.style.filter=['brightness(1.1) saturate(.72) hue-rotate(12deg)','none','brightness(.76) saturate(1.35) sepia(.18)'][hour]}
const gates={98:[.529,.507,.146,.24],103:[.5,.592,.635,.98],104:[.5,.56,.8,1.24],107:[.531,.47,.433,.83],108:[.49,.50,.90,1.30],109:[.202,.437,.38,.63],110:[.638,.444,.227,.321]}
const windows=[[.344,.51,.257,.492],[.83,.541,.276,.465]]
const water={98:'M0 657 Q164 663 201 635 L194 702 Q180 739 301 755 Q270 827 104 1000 H0Z',132:'M0 674 Q289 673 605 634 Q729 625 776 641 Q781 647 749 657 C615 662 570 682 534 713 Q650 673 745 744 L686 765 L693 805 L593 823 L530 895 L353 933 L284 807 Q451 757 404 729 Q330 721 0 753Z'}
const course='M620 770 C584 760 531 750 491 762 C462 772 470 800 450 821 S396 854 368 868'
let route=document.createElementNS('http://www.w3.org/2000/svg','path');route.setAttribute('d',course)
const cache={}
function img(n){if(!cache[n]){let a=new Image();a.src=pic(n);cache[n]=a}return cache[n]}
function scene(n,first=false){
 let el=first?$('#hero'):$('#tour'),image=img(n)
 let s=stage={n,first,image,el,start:time(),active:-1,focus:-1,rings:[],boat:0,turn:0,move:0,x:0,y:0,dx:0,dy:0,frames:[0,0],wind:0,leaves:[],last:0}
 el.innerHTML='<div class="frame"><canvas></canvas><div class="shade"></div></div>'
 let f=s.f=el.firstChild;s.c=f.firstChild;s.g=s.c.getContext('2d')
 if(water[n])s.water=new Path2D(water[n])
 function hotspot(type,r,i,fn){
 let b=document.createElement('button');b.className=type;b.setAttribute('aria-label',type==='window'?'花窗 '+(i+1):first?'入园寻境':'前往下一景');b.style.cssText='left:'+(r[0]-r[2]/2)*100+'%;top:'+(r[1]-r[3]/2)*100+'%;width:'+100*r[2]+'%;height:'+100*r[3]+'%'
 f.append(b);b.onpointerenter=b.onfocus=()=>s.active=i;b.onpointerleave=b.onblur=()=>{if(!s.drag)s.active=-1}
 b.onclick=fn;return b
 }
 if(gates[n]){let r=gates[n],b=hotspot('gate',r,0,()=>{pause();if(s.cross)return;s.cross=true;f.style.transformOrigin=r[0]*100+'% '+r[1]*100+'%';f.animate([{scale:1},{scale:first?5:2.4,opacity:.1}],{duration:950,fill:'forwards'});setTimeout(()=>{if(s===stage)first?location.hash=2:advance(1)},910)});b.innerHTML='<span>'+(first?'入园寻境':'穿过洞门')+'　→</span>'}
 if(n===123)windows.forEach((r,i)=>{
 let b=hotspot('window',r,i,()=>{if(!s.moved)s.frames[i]=s.frames[i]===124?125:124;s.chosen=i})
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);s.drag=[e.clientX,e.clientY,s.dx,s.dy];s.moved=false;s.active=s.chosen=i}
 b.onpointerup=b.onpointercancel=()=>{s.drag=null}
 })
 if(n===128||n===129){let b=hotspot('path',[.54,.58,.49,.34],0,()=>{f.style.transformOrigin='55% 53%';f.animate([{scale:1},{scale:1.68}],{duration:1800,fill:'forwards'});setTimeout(()=>{if(stage===s)advance(1)},1770)});b.innerHTML='<span>沿步道前行 ↗</span>'}
 function move(e,click){
 let r=f.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
 s.move=time();s.x=x-.5;s.y=y-.5
 if(s.drag){let u=e.clientX-s.drag[0],v=e.clientY-s.drag[1];s.moved ||= Math.abs(u)+Math.abs(v)>4;s.dx=Math.max(-1,Math.min(1,s.drag[2]+u/100));s.dy=Math.max(-1,Math.min(1,s.drag[3]+v/100))}
 for(let l of s.leaves)if(Math.hypot(l.x-x,l.y-y)<.09)l.v+=Math.sign(e.movementX||1)*.013
 if(!first&&(node===0||node===1))f.style.transform='scale(1.045) translate('+(-s.x*3)+'%,'+(-s.y*2)+'%)'
 if(!s.water)return
 let wet=s.g.isPointInPath(s.water,1000*x,1000*y);s.c.style.cursor=wet?'pointer':''
 if(wet&&(click||time()-s.last>.135)){s.rings.push([x,y,time(),click?2:1]);s.last=time();if(click&&n===132)launch()}
 }
 f.onpointermove=e=>move(e,false);f.onclick=e=>move(e,true)
 image.decode().then(()=>{if(stage!==s)return
 el.style.backgroundImage='url('+image.src+')';s.c.width=image.width;s.c.height=image.height;fit();s.ready=true;paint(s,time())
 f.animate([{opacity:.1,scale:1.05},{opacity:1,scale:1}],800)
 })
}
function fit(){let s=stage;if(!s)return
 let {width:w,height:h}=s.el.getBoundingClientRect(),ratio=s.image.width/s.image.height
 if(!ratio)return
 let W=Math.min(w,h*ratio)
 if(w/h>1.18&&w/h<2.4&&s.first)W=Math.min(w*1.13,Math.max(w,h*ratio))
 s.f.style.width=W+'px';s.f.style.height=W/ratio+'px'
}
window.addEventListener('resize',fit)
function launch(){pause();stage.boat=time();stage.rings=[]}
function drawWindow(s,i){
 let [x,y,a,b]=windows[i],g=s.g,w=s.c.width,h=s.c.height,source=img(s.frames[i]||123)
 if(!source.naturalWidth)return
 let full=source===s.image,sw=source.width,sh=source.height
 let X=full?x:i===0?.512:.485,Y=full?y:.49
 let W=full?a:source===img(124)?.48:.54,H=full?b:.5
 if(!full){const aspect=a*w*sh/(b*h*sw);W=Math.min(W,H*aspect);H=W/aspect}
 let u=i===s.active?s.x:0,v=i===s.active?s.y:0,z=full&&i!==s.chosen&&s.active!==i?1:1.18
 let ox=(i===s.chosen?s.dx:0)*.055+u*.04,oy=(i===s.chosen?s.dy:0)*.055+v*.04
 g.save();g.beginPath();g.rect((x-a/2)*w,(y-b/2)*h,a*w,b*h);g.clip()
 g.drawImage(source,(X-W/2)*sw,(Y-H/2)*sh,W*sw,H*sh,(x-a*z/2+a*ox)*w,(y-b*z/2+b*oy)*h,a*z*w,b*z*h);g.restore()
}
function paint(s,t){
 const {image:a,g,c,n,first}=s,w=c.width,h=c.height,age=t-s.start
 g.drawImage(a,0,0)
 if(s.water){
 g.save();g.scale(w/1000,h/1000);g.clip(s.water);g.scale(1000/w,1000/h)
 s.rings=s.rings.filter(r=>t-r[2]<2.6)
 for(let j=Math.floor(h*.62);j<h;j+=3){
 let dx=1.9*Math.sin(j*.113+1.55*t)+1.65*Math.sin(j*.043-t),dy=1.2*Math.cos(j*.085+t*1.42)
 g.drawImage(a,0,j,w,3,dx,j+dy,w,4)
 }
 for(let [x,y,b,k] of s.rings){
 let v=(t-b)/2.6
 for(let i=0;i<3;i++){
 let r=(v-i*.068)*.135*w;if(r<=0)continue
 g.beginPath();for(let j=0;j<=80;j++){let u=j*Math.PI/40,R=r*(1+.027*Math.sin(7*u+4*t));g.lineTo(x*w+Math.cos(u)*R,y*h+Math.sin(u)*R*.31)}
 g.strokeStyle='rgba(255,253,222,'+(.28*k*(1-v))+')';g.lineWidth=1.8;g.stroke()
 }
 }
 for(let i=0;i<3;i++){g.fillStyle='#ce943bad';g.beginPath();g.ellipse(w*(n===98?.046+i*.055:.24+i*.19)+18*Math.sin(t*.45),h*(n===98?.83-i*.042:.70-i*.018),8,3,t*.16+i,0,Math.PI*2);g.fill()}
 g.restore()
 }
 if(s.boat){
 let u=cl((t-s.boat)/10),len=route.getTotalLength(),p=route.getPointAtLength(u*len)
 g.save();g.translate(p.x*w/1000,p.y*h/1000);g.rotate(.045*Math.sin(t*2.1)-.09);g.scale(-1,1);g.globalAlpha=Math.min(1,(1-u)*9)
 for(let j=1;j<5;j++){g.strokeStyle='#fff9db88';g.lineWidth=1.6;g.beginPath();g.ellipse(-13*j,0,10,j*5,0,1.7,4.6);g.stroke()}
 g.fillStyle='#f8e9ce';g.fill(new Path2D('M-38 -9L0 -1L38 -9L21 9H-21Z'));g.fillStyle='#fffbef';g.fill(new Path2D('M-20 -5L0 -28L21 -5L0 1Z'));g.restore()
 if(u===1){s.boat=0;say('曲水有尽，游意未尽。',3400)}
 }
 if(first||n>=128){
 g.save();g.beginPath()
 if(first){g.ellipse(w*.24,h*.31,w*.18,h*.09,0,0,7);g.moveTo(w*.255,h*.32);g.ellipse(w*.135,h*.32,w*.12,h*.15,0,0,7)}
 else g.rect(0,0,w,h*.36)
 g.clip();for(let y=0;y<h*.48;y+=5)g.drawImage(a,0,y,w,5,1.65*Math.sin(.012*y+t),y,w,5);g.restore()
 if(t-(s.fall||0)>3.6){s.leaves.push({x:first?.09+Math.random()*.25:Math.random(),y:.1,v:0});s.fall=t}
 for(let l of s.leaves){l.y+=.0038;l.x+=Math.sin(l.y*32)*.002+l.v;l.v*=.93;g.fillStyle='#ca9032cd';g.beginPath();g.ellipse(l.x*w,l.y*h,10,4,l.y*14,0,7);g.fill()}
 s.leaves=s.leaves.filter(l=>l.y<.84)
 }
 if(first||n<=95||n===114||n===115||n===128||n===129){
 g.save();g.beginPath();g.moveTo(w*(first?.45:0),h*.68);g.lineTo(w,h*.72);g.lineTo(w,h);g.lineTo(w*(first?.6:0),h);g.clip()
 g.translate(w*.5,h*.65);g.transform(1,.12,first?(hour-1)*.64+.34:.83,1,0,0)
 g.fillStyle='#30291c12';for(let i=-15;i<20;i++){let x=i*75+9*Math.sin(t*.53+i/13);if(first||n>=128){g.save();g.translate(x,155+85*Math.sin(i*2.23));g.scale(1.6,.68)
 for(let j=0;j<5;j++){let X=35*Math.cos(i*j+t*.18),Y=32*Math.sin(i+j*3+t*.13),r=24+10*Math.cos(i+j)
 let tint=g.createRadialGradient(X,Y,0,X,Y,r);tint.addColorStop(0,'#35362616');tint.addColorStop(1,'#35362600')
 g.fillStyle=tint;g.fillRect(X-r,Y-r,2*r,2*r)}g.restore()}else g.fillRect(x,0,17,h)}
 g.restore()
 }
 let r=gates[n];s.turn+=((s.active===0?1:0)-s.turn)*.15
 if(r&&s.turn>.005){let [x,y,u,v]=r,z=1+.10*s.turn;g.save();g.beginPath();g.ellipse(w*x,h*y,w*u/2,h*v/2,0,0,7);g.clip();g.drawImage(a,x*w*(1-z),y*h*(1-z),w*z,h*z);g.restore()}
 if(n===123){drawWindow(s,0);drawWindow(s,1)}
 if(n===128||n===129){g.save();g.scale(w/1000,h/1000);g.strokeStyle='rgba(255,238,164,'+s.turn*.78+')';g.lineWidth=5;g.shadowBlur=20;g.shadowColor='#fff8ca';g.stroke(new Path2D(n===128?'M532 554 Q401 690 675 980':'M504 598 Q330 660 65 990'));g.restore()}
 if(first&&s.focus>=0){let [x,y]=[[.12,.8],[.76,.79],[.53,.5],[.68,.45],[.32,.38]][s.focus],k=g.createRadialGradient(x*w,y*h,0,x*w,y*h,w*.17);k.addColorStop(0,'#ffffc272');k.addColorStop(1,'#fff4c100');g.fillStyle=k;g.fillRect(0,0,w,h)}
 if(!first&&t-s.move>5&&s.f.style.transform)s.f.style.transform=''
}
const waterPaths=[
'M264 31Q258 60 284 54Q338 24 323 54Q313 66 338 70Q356 70 349 91Q360 119 372 91Q370 54 392 74Q423 60 389 46Q355 69 362 31Z',
'M145 216Q142 195 168 202Q187 210 206 200Q222 193 219 216Q215 230 232 229Q262 227 260 257Q253 292 232 266Q224 258 205 259Q184 251 174 256L160 238Q138 235 145 216Z',
'M270 286Q266 251 286 254Q298 254 305 271Q311 277 333 281L363 299Q381 310 361 315Q345 305 334 295Q322 294 316 310Q310 325 294 317Q269 339 278 313Q301 290 270 286Z',
'M74 427Q83 403 116 407Q158 402 127 398Q101 401 111 391Q122 385 160 386Q171 380 135 381Q80 378 110 357Q119 355 145 356Q177 352 130 336Q98 320 124 292Q141 272 159 299Q163 317 139 314Q119 308 139 327Q196 339 175 357Q167 364 128 365Q101 373 150 372Q198 371 181 389Q179 393 149 395Q176 408 124 419L111 427Z']
const walks=['M154 27Q222 139 159 185Q115 142 108 215','M14 158Q103 258 187 271Q270 299 268 350Q345 366 362 281Q436 169 576 163','M243 89Q318 64 340 126Q358 182 379 161Q459 35 489 31','M441 427Q441 318 396 268Q506 243 583 287','M123 424Q182 368 151 286','M583 407Q444 465 452 297']
const foliage=[[97,96,76,62],[61,306,42,100],[227,377,55,46],[278,163,47,57],[477,117,86,23],[530,348,49,54],[353,242,48,30],[505,215,72,26]]
const nodes=[[334,180],[383,216],[410,273],[197,286],[142,354]]
const routePath='M429 426Q466 333 410 273L383 216Q349 202 334 180Q342 102 274 88Q219 83 176 188Q99 125 111 215Q126 261 197 286L142 354Q153 391 125 425'
const areas=[
['入口集散区','连接城市道路，组织人流集散与入园引导',427,382,42,46],
['生态景观区','结合水体与植物，营造自然生态景观',153,340,65,72],
['休闲漫步区','通过连续曲线步道串联游园节点',389,166,54,47],
['儿童活动场地','提供适合儿童探索与亲子陪伴的活动空间',301,145,39,45],
['运动区','满足居民日常运动与户外健身需求',484,111,74,32],
['静谧休息区','利用植物围合与景观遮挡形成安静空间',95,112,63,52],
['社交互动区','为邻里交流与小型公共活动提供场所',357,238,49,39]]
const old=['M71 121Q85 149 82 166L91 224L77 225Z M79 94L112 103L137 105L123 50L139 56L148 118L126 120L118 132L83 130Z','M146 47L179 39L222 43L208 58L197 89L226 121L226 170L210 198L212 138L161 133L156 101L176 93L185 58L146 59Z','M228 47L319 55L332 97L313 90L302 65L269 63L229 98L216 90Z M229 95L276 103L326 97L342 110L327 123L231 131Z']
const regions=['西部|水岸曲折，亭廊与倒影形成丰富的空间层次。','中部|以开阔水面为核心，组织建筑、山岛与游览空间。','东部|疏朗自然，水体与植物形成开阔的田园意境。']
$('#classic').innerHTML='<svg viewBox="0 0 360 255"><image href="qs/47.jpeg" width="360" height="255"/>'+old.map(d=>'<path d="'+d+'" pathLength="1" fill="#347f9b" stroke="#d5ffff" stroke-width="2.8"/>').join('')+'</svg>'
function region(i){mark('#regions',i);$('#region').textContent=regions[i].split('|')[1];all('#classic path').forEach((a,j)=>{a.style.opacity=i===j?'.78':'.08';if(i===j)a.animate([{strokeDasharray:'0 1',fillOpacity:0},{strokeDasharray:'1 1',fillOpacity:1}],1100)})}
regions.forEach((s,i)=>{let b=btn('#regions',s.slice(0,2),()=>region(i));b.onpointerenter=()=>region(i)})
$('#classic').onpointermove=e=>{let r=$('#classic').getBoundingClientRect(),i=Math.min(2,Math.floor((e.clientX-r.left)/r.width*3));if(!$('#regions').children[i]?.matches('.on'))region(i)}
;[83,84,87].forEach((n,i)=>btn('#drafts','<img alt="推演图 '+(i+1)+'" src="'+pic(n)+'">',()=>modal('<img src="'+pic(n)+'"><div class="switch"><button onclick="source(17)">查看推演原稿 ↗</button></div>')))
let layers=new Set,zone=-1,beat=-1,selected=-1
const paths=(list,attrs)=>list.map(d=>'<path d="'+d+'" '+attrs+'/>').join('')
const trees=foliage.map(([x,y,a,b],i)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" transform="rotate('+(i===4?-26:0)+' '+x+' '+y+')"/>').join('')
const rings=areas.map(([name,info,x,y,a,b],i)=>'<g data-zone="'+i+'"><ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="#277f65" fill-opacity=".3" stroke="#fff"/><circle cx="'+x+'" cy="'+y+'" r="12" fill="#224e40"/><text x="'+x+'" y="'+(y+4)+'" font-size="13" text-anchor="middle" fill="white">'+(i+1)+'</text></g>').join('')
const stops=[[429,414],[274,88],[111,215],[126,414]]
const plan=$('#plan')
plan.innerHTML='<svg viewBox="0 0 600 460"><defs><clipPath id="zoomArea"><ellipse/></clipPath></defs><rect width="600" height="460" fill="#f9f8ef"/><g id="early"><path d="M69 370V244H31L61 57L530 108L554 223V380H300V310H204V400H69Z" fill="none" stroke="#766f58" stroke-width="2"/><g transform="translate(-15 -26) scale(1.6 1.9)" stroke="#326f74" fill="#85ada8">'+paths(old,'pathLength="1"')+'</g></g><g id="sketch"><g id="leaves" fill="#819d74">'+trees+'</g><g id="pond" fill="#73a3b4" stroke="#427f98">'+paths(waterPaths,'pathLength="1"')+'</g><g id="roads" stroke="#cfb18b" stroke-width="19" fill="none">'+paths(walks,'pathLength="1"')+'</g></g><image id="map" href="qs/86.jpeg" width="600" height="460"/><image id="zoomed" href="qs/86.jpeg" width="600" height="460" clip-path="url(#zoomArea)"/><g id="overlays"></g><g id="areas">'+rings+'</g><g id="walk"><path d="'+routePath+'" stroke="#c57232" stroke-width="3.6" fill="none" pathLength="1"/>'+stops.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" stroke="white" stroke-width="3" fill="#ad5428" r="8"/>').join('')+'</g></svg>'
const slide=$('#timeline input')
// Match shoreline samples by cyclic shift and direction, then interpolate in plan coordinates.
function shoreline(d,sx=1,sy=1,x=0,y=0){
 const p=route.cloneNode();p.setAttribute('d',d);const length=p.getTotalLength()
 return Array.from({length:120},(_,i)=>{const v=p.getPointAtLength(length*i/120);return [v.x*sx+x,v.y*sy+y]})
}
const sources=old.flatMap(d=>d.split(' M').map((k,i)=>i?'M'+k:k))
const tween=waterPaths.map((d,i)=>{
 const a=shoreline(sources[[3,1,2,0][i]],1.6,1.9,-15,-26),b=shoreline(d)
 let error=Infinity,match
 for(let j=0;j<120;j++)for(let sign of [-1,1]){
 let v=b.map((_,k)=>a[(j+sign*k+120)%120])
 let e=v.reduce((total,[x,y],k)=>total+(x-b[k][0])**2+(y-b[k][1])**2,0)
 if(e<error){error=e;match=v}
 }
 return t=>'M'+match.map(([x,y],k)=>(x+(b[k][0]-x)*t).toFixed(1)+' '+(y+(b[k][1]-y)*t).toFixed(1)).join('L')+'Z'
})
const shore=all('#pond path')
function morph(u){
 step=u;slide.value=Math.round(u*1000)
 let a=cl((u-.23)*15),z=cl((u-.78)/.22),mix=cl((u-.25)/.24)
 $('#early').style.opacity=1-a;$('#early g').style.fillOpacity=cl((u-.11)*6)
 shore.forEach((p,i)=>p.setAttribute('d',mix===1?waterPaths[i]:tween[i](mix*mix*(3-2*mix))))
 for(let [q,k] of [['#early',u*6],['#pond',2],['#roads',(u-.44)*5]])all(q+' path').forEach((p,i)=>p.style.strokeDasharray=cl(k-i*.034)+' 1')
 $('#sketch').style.opacity=a*(1-z);$('#pond').style.fillOpacity=.83;$('#leaves').style.opacity=cl((u-.57)*6);$('#map').style.opacity=z;mark('#steps',Math.round(u*5))
 $('#overlays').style.opacity=$('#areas').style.opacity=$('#walk').style.opacity=z
 if(u<1)$('#zoomed').style.opacity=0
}
function resetLayers(){layers.clear();zone=selected=beat=-1;paintPlan()}
function play(){all('#classic path').forEach((p,i)=>p.animate([{opacity:.08,strokeDasharray:'0 1',fillOpacity:0},{opacity:.87,strokeDasharray:'1 1',fillOpacity:.9,offset:.65},{opacity:i===1?.78:.08}],{duration:1750,delay:Math.abs(i-1)?0:420}));resetLayers();playing=time();morph(0)}
$('#play').onclick=play;slide.oninput=()=>{playing=0;resetLayers();morph(slide.value/1000)}
;['水系研究','形态概括','曲线提取','功能融合','种植铺装','方案生成'].forEach((s,i)=>btn('#steps',s,()=>{playing=0;resetLayers();morph(i/5)}))
function paintPlan(){
 const has=i=>layers.has(i);if(beat<0)$('#beat').textContent='沿游线依次点亮四处空间。'
 all('#layers button').forEach((b,i)=>b.classList.toggle('on',i?has(i):!layers.size))
 $('#overlays').innerHTML=(has(1)?paths(waterPaths,'fill="#198dc4" fill-opacity=".71"'):'')+(has(2)?'<g fill="#42874e" opacity=".48">'+trees+'</g>':'')+(has(3)?paths(walks,'fill="none" stroke="#c47931" stroke-width="12" opacity=".7"'):'')
 $('#map').style.filter=zone>=0?'grayscale(.93) opacity(.43)':layers.size?'saturate(.52)':''
 $('#zoomed').style.opacity=zone>=0?1:0
 if(zone>=0){let [name,desc,...args]=areas[zone];args.forEach((v,i)=>$('#zoomArea ellipse').setAttribute(['cx','cy','rx','ry'][i],v));$('#explain').textContent=name+' · '+desc}
 else $('#explain').textContent=''
 all('[data-zone]').forEach((g,j)=>{g.style.display=(zone===j||has(4)&&zone===-1)?'':'none'})
 mark('#zones',zone);mark('#rhythm',beat)
 $('#walk').style.display=has(5)||beat!==-1?'':'none'
 $('#walk path').style.strokeDasharray=beat<0?'1 1':[.04,.47,.71,1][beat]+' 1'
 all('#walk circle').forEach((c,i)=>{c.style.opacity=beat<0||i<=beat?1:0;c.setAttribute('r',beat===i?13:8)})
}
function complete(){playing=0;morph(1)}
;['原始总平面','水系景观','绿化种植','道路铺装','功能分区','游园路径'].forEach((s,i)=>btn('#layers',s,()=>{complete();zone=selected=beat=-1;if(!i)layers.clear();else if(layers.has(i))layers.delete(i);else layers.add(i);paintPlan()}))
areas.forEach(([s],i)=>{let b=btn('#zones',s,()=>{complete();zone=selected=selected===i?-1:i;paintPlan()});b.dataset.i=pad(i+1);b.onpointerenter=e=>{if(e.pointerType==='mouse'){complete();zone=i;paintPlan()}};b.onpointerleave=()=>{zone=selected;paintPlan()}
 $('[data-zone="'+i+'"]').onclick=b.onclick})
;['起|入口引导，形成游园期待','承|水面展开，进入主要景观空间','转|廊道与洞门不断转换视线','合|静谧空间收束，形成停留与回味'].forEach((s,i)=>btn('#rhythm',s[0],()=>{complete();zone=selected=-1;beat=i;$('#beat').textContent=s.slice(2);paintPlan();$('#walk path').animate([{strokeDashoffset:1},{strokeDashoffset:0}],760)}))
$('#model').onclick=async()=>{
 modal('<h2>空间白模</h2><div id="view"></div><div id="modelTools" class="switch"></div><small>拖动旋转 · 滚轮或双指缩放。根据总平面与效果图重建，竖向关系与尺度为概念示意。</small>')
 try{if(!window.modelPark)await new Promise((ok,no)=>{let s=document.createElement('script');s.src='park3.js?v=45';s.onload=ok;s.onerror=no;document.body.append(s)})
 if(dlg.open&&$('#view'))closed=window.modelPark($('#view'),$('#modelTools'),{waterPaths,walks,foliage})
 }catch(e){console.error(e);if($('#view'))$('#view').innerHTML='请启用 WebGL 2 查看三维模型。<img style="height:80%" src="qs/86.jpeg">'}
}
const scenes=[
 ['曲廊听风',[93,94,95,114,115],'曲折的廊道串联不同景观节点，通过墙体、格栅与植物的遮挡和引导，使每一次转折都带来新的视觉变化。'],
 ['洞门观景',[110,107,109,103,104,108],'洞门连接相邻空间，同时将远处景物收纳于圆形画框之中。空间隔而不断，视线穿透景墙，在行进中呈现层层递进的景致。'],
 ['花窗留白',[123],'以白墙为纸，以花窗为框，将自然景物引入有限的建筑界面。通过虚实对比，在留白中营造含蓄而富有想象的空间意境。'],
 ['林间漫步',[128,129],'延续曲水的形态语言，将自然曲线融入步行系统，在行走与停留之间创造舒适、多样的日常游园体验。'],
 ['曲水流觞',[132,133,134,135],'弯曲的水岸串起树荫、坐凳与草地。水面时宽时窄，散步的人也能沿岸找到停留的位置。']
]
function finish(){
 modal('<small>曲水拾境　/　游园结语</small><h2>将一方江南，留在城市日常</h2><p>园林的意义，在于为日常生活留下一段可以慢下来的时间。</p><p>从曲折的水岸到通透的花窗，从廊下的光影到林间的停留，设计尝试将古典园林的空间智慧融入当代街区，让自然、人与城市在有限的尺度中产生更多联系。</p><p lang="en"><i>A garden brings a quieter rhythm to everyday urban life.</i></p><div class="switch"><button onclick="dlg.close();visit(0)">重新游园</button><button onclick="source(1)">查看完整原稿</button><a href="index.html?v=45">返回个人探索</a><a class="green" href="'+night+'">下一件作品 →</a></div>')
}
function postcard(){
 if(!stage?.ready)return;let c=document.createElement('canvas');let g=c.getContext('2d'),s=stage,i=s.chosen??0,[x,y,w,h]=windows[i],a=s.c
 const width=1080,height=Math.round(width*h*a.height/(w*a.width))
 c.width=width+120;c.height=height+246
 g.fillStyle='#fcfaf0';g.fillRect(0,0,c.width,c.height);g.drawImage(a,(x-w/2)*a.width,(y-h/2)*a.height,w*a.width,h*a.height,60,60,width,height)
 g.fillStyle='#2f5044';g.font='46px serif';g.fillText('曲水拾境　·　花窗留白',60,height+141);g.font='italic 28px Georgia';g.fillText('Scenes Along the Winding Water',62,height+194)
 g.font='23px Georgia';g.textAlign='right';g.fillText('SUN HAOJIA    /    2026',1140,height+190)
 let a1=document.createElement('a');a1.href=c.toDataURL('image/png');a1.download='曲水拾境-花窗明信片.png';a1.click();say('已生成花窗明信片')
}
function visit(i,k=0,keep=false){
 if(!keep)pause()
 if(i>=5){finish();return}
 if(i<0){location.hash=2;return}
 node=i;angle=k
 const [title,views,desc]=scenes[i],n=views[k]
 scene(n);mark('#thumbs',i);mark('#mini div',i)
 $('#rail input').value=i;$('#rail button:last-child').textContent=i===4?'游园结语　→':'下一节点　→'
 $('#caption h2').textContent=title;$('#caption small').textContent=pad(i+1)+' / 05　　'+['曲廊','洞门','花窗','步道','曲水'][i]
 $('#caption button').onclick=()=>note(title,desc)
 $('#action').innerHTML=''
 if(views.length>1){btn('#action','‹',()=>visit(i,(k-1+views.length)%views.length));btn('#action',pad(k+1)+' / '+pad(views.length)+'　›',()=>visit(i,(k+1)%views.length))}
 if(i===2){$('#mini div').hidden=true;$('#mini>button').textContent='游园平面 ＋';img(124);img(125);btn('#action','截取一景 ↗',postcard);btn('#action','框景体验',()=>say('轻触窗框换景，按住拖动观察窗外'))}
 if(i===4)btn('#action','放一叶小舟',()=>{if(n!==132)visit(4);launch()})
 if(i<2)stage.f.animate([{scale:1},{scale:1.045}],{duration:4600})
 if(i<4)img(scenes[i+1][1][0])
}
function pause(){if(auto)clearInterval(auto);auto=0;mark('#modes',0)}
$('#modes button').onclick=pause
$('#modes button:last-child').onclick=()=>{pause();visit(0,0,true);mark('#modes',1);auto=setInterval(()=>visit(node+1,0,true),6000)}
$('#third').addEventListener('pointerdown',e=>{if(!e.target.closest('#modes'))pause()})
$('#third').onpointermove=e=>{if(auto&&!e.target.closest('#modes')&&(e.movementX||e.movementY))pause()}
scenes.forEach(([s,ids],i)=>{btn('#thumbs','<img src="'+pic(ids[0])+'" alt=""><span>'+s+'</span>',()=>visit(i));let b=btn('#mini div',i+1,()=>visit(i));b.style.left=nodes[i][0]/6+'%';b.style.top=nodes[i][1]/4.6+'%';b.title=s})
$('#mini>button').onclick=e=>{let d=$('#mini div');d.hidden=!d.hidden;e.target.textContent=d.hidden?'游园平面 ＋':'收起平面 −'}
$('#rail button').onclick=()=>visit(node-1);$('#rail button:last-child').onclick=()=>visit(node+1);$('#rail input').oninput=e=>visit(+e.target.value)
function advance(d){
 if(page===3){
 pause()
 if(angle+d>=0&&angle+d<scenes[node][1].length)visit(node,angle+d)
 else visit(node+d)
 }else if(page===1&&d<0)location.href=ember
 else if(page===1&&stage.ready)$('#hero .gate').click()
 else location.hash=page+d
}
;['入园寻境','理水成园','游园见景'].forEach((s,i)=>$('#pages').insertAdjacentHTML('beforeend','<a data-no="'+pad(i+1)+'" href="#'+(i+1)+'">'+pad(i+1)+'　'+s+'</a>'))
function switchPage(){
 if(dlg.open)dlg.close();pause();stage=null;playing=0
 page=({1:1,2:2,3:3})[location.hash.slice(1)]||1
 $('#raw').hidden=page===3
 all('section').forEach((e,i)=>e.hidden=i!==page-1);all('#pages a').forEach((e,i)=>e.classList.toggle('on',i===page-1))
 $('#prev').href=page===1?ember:'#'+(page-1);$('#prev').textContent='←　'+(page===1?'上一件':'上一页')
 $('#next').href=page===3?night:'#'+(page+1);$('#next').textContent=(page===3?'下一件':'下一页')+'　→'
 $('#intro').hidden=true;window.scrollTo(0,0)
 if(page===1){scene(98,true);light()
 if(!entered){entered=true;let intro=$('#intro');intro.hidden=false;$('.title').style.animationDelay='2.3s'
 const open=stage.f.animate([{clipPath:'circle(0% at 53% 51%)',scale:1.16},{clipPath:'circle(7% at 53% 51%)',offset:.62,scale:1.08},{clipPath:'circle(81% at 53% 51%)',scale:1}],3050)
 function skip(){intro.hidden=true;open.finish();$('.title').style.animationDelay='0s'}
 $('#intro button').onclick=skip;setTimeout(skip,3060)
 }}else if(page===2){region(1);play()}else{visit(0);$('#mini div').hidden=innerWidth<760;$('#mini>button').textContent=$('#mini div').hidden?'游园平面 ＋':'收起平面 −'}
}
window.onhashchange=switchPage
window.onkeydown=e=>{
 let d=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0
 if(!d||e.target.tagName==='INPUT')return
 if(dlg.open){if($('article input'))source(raw+d);return}
 e.preventDefault();advance(d)
}
window.addEventListener('wheel',e=>{
 if(dlg.open||e.ctrlKey||Math.abs(e.deltaY)<4)return
 let d=Math.sign(e.deltaY),a=e.target.closest('.study')
 if(a&&(d>0?a.scrollTop+a.clientHeight<a.scrollHeight-2:a.scrollTop>1))return
 if(document.body.scrollHeight>innerHeight+3&&(d>0?scrollY+innerHeight<document.body.scrollHeight-2:scrollY>1))return
 e.preventDefault()
 let now=time();if(now-wheel<.66){wheel=now-.32;return}wheel=now;advance(d)
},{passive:false})
let previous=0
function frame(){let t=time();if(!dlg.open&&t-previous>.038){previous=t;if(stage?.ready)paint(stage,t)
 if(page===2&&playing){let u=cl((t-playing)/5.3);morph(u);if(u===1)playing=0}}
 requestAnimationFrame(frame)}
switchPage();frame()
