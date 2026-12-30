const mix=(a,b,x)=>a+(b-a)*x
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],{sin,cos,PI,min,max,abs,exp,hypot}=Math,cl=x=>min(1,max(0,x)),ease=x=>cl(x)**2*(3-2*cl(x)),now=()=>performance.now()/1000
let page=1,weather=0,enter=0,ready=false,ending=false,manual=false,sound=localStorage.fireMute!=='1',lastWheel=0,toastTimer,lab
const board=new Image,dlg=$('dialog'),art=$('article'),stage=$('#stage'),screenCanvas=$('#square'),ctx=screenCanvas.getContext('2d')
function crop(x,y,w,h){return '<svg class="crop" viewBox="0 0 '+w+' '+h+'"><svg width="'+w+'" height="'+h+'" overflow="hidden"><image x="'+(-x)+'" y="'+(-y)+'" href="8.jpg" width="3466" height="4900"/></svg></svg>'}
const noise=['ember-plaza','ember-mist','star','glint'].map((n,i)=>{let a=new Audio(n+'.mp3');a.loop=i<2;a.volume=[.16,.066,.22,.16][i];return a})
function audio(){noise.forEach((a,i)=>{if(!sound||document.hidden||i<2&&page!==1&&!ending)a.pause();else if(i<2&&a.paused)a.play().catch(()=>{})});$('#audio').textContent='声音 · '+(sound?'开':'关')}
function fx(i=2){if(!sound)return;let a=noise[i];a.currentTime=0;a.play().catch(()=>{})}
$('#audio').onclick=()=>{sound=!sound;localStorage.fireMute=+!sound;audio()}
window.addEventListener('pointerdown',audio);document.onvisibilitychange=audio
function toast(txt,ms=2200){clearTimeout(toastTimer);$('output').textContent=txt;toastTimer=setTimeout(()=>$('output').textContent='',ms)}
function modal(html){art.innerHTML=html;if(!dlg.open)dlg.showModal()}
$('#close').onclick=()=>dlg.close()
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
$('#full').onclick=$('#board').onclick=()=>{modal('<div id="reader"><img src="8.jpg" alt="焱星屿辉完整展板"></div><button id="fit" class="pill">适应窗口</button>　滚轮浏览 · 点击图片放大');let img=$('#reader img'),r=$('#reader')
 function fit(){img.style.width='auto';img.style.height='100%';img.style.margin='auto';r.scrollTo(0,0)}
 img.onclick=e=>{let k=e.offsetX/img.width,l=e.offsetY/img.height;img.style.width=img.width>1500?'100%':img.width<r.clientWidth*.9?'100%':'2200px';img.style.height='auto';r.scrollTo(img.width*k-r.clientWidth/2,img.height*l-r.clientHeight/2)}
 $('#fit').onclick=fit;fit()}
$('#about').onclick=()=>modal('<h2>焱星屿辉</h2><em>Embers of Togetherness</em><p>火，曾是工业生产的动力，也承载着人们围坐、交流与相聚的记忆。</p><p>设计以天津津一PARK工业遗址为场地，从火焰形态、火柴意象与环形聚集空间中提取设计语言，将休憩家具、互动灯光与水雾投影融为一体。</p><p>当人们靠近、触碰、停留，零散的星火逐渐汇聚成光。从一根火柴到一簇火焰，将工业时代的「生产之火」转化为当代公共生活中的「温暖之火」。</p>')
let aboutDelay;$('#about').onpointerenter=e=>{if(e.pointerType==='mouse')aboutDelay=setTimeout(()=>$('#about').click(),350)};$('#about').onpointerleave=()=>clearTimeout(aboutDelay)
const lamps=[[242,258,254,295],[256,256,264,295],[259.5,263,264,300],[275,253,281,295],[293,249,293,290],[311,249,304,282],[324,258,314,281],[337,259,326,281]],air=[[131,169,145,187],[140,148,155,174],[151,136,164,163],[165,131,174,158],[178,130,181,155],[190,126,188,150],[136,191,146,203],[143,210,151,218]].map(([x,y,u,v])=>[x*760/520,y*430/340,u*760/520,v*430/340])
let lit=new Set(),times=lamps.map(()=>-99),over=-1,lastAll=-20,gust=0,hx=0,hy=0,seatHover=false
function setup(){
 let points=weather===3?air:lamps
 $('#lamps').innerHTML='';$('#touch').innerHTML=''
 points.forEach(([x,y],i)=>{
 let b=document.createElement('button');b.style.left=x/7.6+'%';b.style.top=y/4.3+'%';b.ariaLabel='火柴灯 '+(i+1);b.setAttribute('aria-pressed',lit.has(i));b.onpointerenter=()=>over=i;b.onpointerleave=()=>over=-1
 b.onclick=()=>{enter=min(enter,now()-4);if(lit.has(i)){lit.delete(i);lastAll=-20}else{lit.add(i);times[i]=now();fx();if(lit.size===8){lastAll=now();fx(3);toast('一个人可以点亮一根火柴，\n一群人，可以点亮一座城市。',3200)}}
 b.setAttribute('aria-pressed',lit.has(i))}
 $('#lamps').append(b)
 let pad=btn('#touch',i+1,()=>b.click());pad.classList.toggle('on',lit.has(i))
 b.addEventListener('click',()=>pad.classList.toggle('on',lit.has(i)))})
 all('#weather button').forEach((b,j)=>b.classList.toggle('on',j===weather))
 $('#seat').style.left=weather===3?'52%':'57%';$('#seat').style.top=weather===3?'4%':'26%'
}
all('#weather button').forEach((b,i)=>b.onclick=()=>{weather=i;stage.classList.remove('detail');setup();stage.animate([{opacity:.2},{opacity:1}],660)})
$('#seat').onpointerenter=()=>seatHover=true
$('#seat').onpointerleave=()=>{seatHover=false;stage.classList.remove('detail')}
$('#seat').onclick=()=>stage.classList.toggle('detail')
stage.onpointermove=e=>{let r=stage.getBoundingClientRect();hx=(e.clientX-r.x)*760/r.width;hy=(e.clientY-r.y)*430/r.height;if(abs(hx-410)<90)gust=max(-32,min(32,gust+e.movementX*.48))}
$('#skip').onclick=()=>enter=now()-4
function spot(g,x,y,r,c){let d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,c);d.addColorStop(1,'transparent');g.fillStyle=d;g.fillRect(x-r,y-r,2*r,2*r)}
function stroke(g,d,c,w=1){g.lineWidth=w;g.strokeStyle=c;g.stroke(new Path2D(d))}
function plume(g,x,y,t,h,bend,mist=1,power=1){
 g.save();g.translate(x,y);g.globalCompositeOperation='lighter'
 for(let i=0;i<99;i++){
 let v=(t*(.56+i%7*.035)+i*.618)%1,r=(sin(v*9+i*54+t*1.7)*.11+sin(9*v+t*3)*.06)*h*(.38+v)+bend*v*v
 g.globalAlpha=(1-v)**1.6*.23*mist;spot(g,r,-v*h,h*(.09+.13*v),'#ffdcc3')
 g.globalAlpha=(1-v)*power*.56;spot(g,r*.85,-v*h*.95,h*.074,'#ff691a')
 }
 g.globalAlpha=.74*power;spot(g,0,-4,h*.29,'#ffb436');g.restore()
}
function draw(t){
 let g=ctx,u=t-enter,w=weather,a=w===3,pts=a?air:lamps,X=a?368:409,Y=a?275:346,show=cl((4-t+lastAll)*1.4),n=lit.size
 g.setTransform(2.5,0,0,2.5,0,0);g.fillStyle='#0e0b09';g.fillRect(0,0,760,430)
 g.save();let z=1+.12*(1-ease(u/3.5));g.translate(380,215);g.scale(z,z);g.translate(-380,-215)
 if(a)g.drawImage(board,674,3435,520,340,0,0,760,430)
 else g.drawImage(board,628,0,2210,1250,0,0,760,430)
 let dark=w===1?.61:w===2?.42:.045
 g.fillStyle=w===2?'rgba(20,42,76,'+dark+')':'rgba(11,8,15,'+dark+')';g.fillRect(0,0,760,430)
 if(!a){
 g.save()
 let outline=new Path2D('M426 285Q482 318 484 232Q504 212 498 192Q514 203 503 155Q501 122 524 109Q510 134 536 156Q559 180 543 207Q559 192 550 160Q593 216 556 250Q579 230 570 206Q592 233 578 253L596 284L592 302L562 318L552 282L541 258L532 249L520 252L506 282L494 293L469 294L426 285M427 286Q445 301 496 298L488 329L443 317ZM505 331L556 330L592 310L587 349L505 372Z')
 g.clip(outline);g.globalAlpha=ease((u-1.68)/1.24);g.drawImage(board,628,0,2210,1250,0,0,760,430)
 g.globalCompositeOperation='lighter';let grad=g.createLinearGradient(0,333,0,105);grad.addColorStop(0,'#fc430013');grad.addColorStop(1,'#ffbc4938');g.fillStyle=grad;g.fillRect(420,335-230*ease((u-1.8)/1.1),190,265)
 for(let j=0;j<9;j++)spot(g,519+sin(t*1.3+j)*39,340-(t*48+j*26)%240,27,'#ff67001a')
 if(seatHover)spot(g,hx,hy,54,'#ffa44f9a')
 if(show)spot(g,527,355-((t-lastAll)*92)%250,72,'#ffb84097')
 g.restore()
 if(w){g.save();g.globalCompositeOperation='lighter'
 for(let [x,y] of [[250,211],[273,209],[316,194],[321,173],[346,214],[405,210],[463,215],[630,193],[713,215]])spot(g,x,y,19,'#ffad494d')
 g.restore()}
 }
 g.fillStyle='rgba(10,7,8,'+(.98*(1-ease((u-.4)/2.25)))+')';g.fillRect(0,0,760,430)
 function veil(x,y,width,height,fadeX,fadeY){
 let f=g.createLinearGradient(x,0,x+width,0);f.addColorStop(0,'#0f0b0a');f.addColorStop(fadeX,'#0f0b0a');f.addColorStop(1,'#0f0b0a00')
 g.fillStyle=f;g.fillRect(x,y,width,height-fadeY)
 for(let i=0;i<fadeY;i++){g.globalAlpha=1-ease(i/fadeY);g.fillRect(x,y+height-fadeY+i,width,1)}g.globalAlpha=1
 }
 veil(0,0,232,430,.572,0);veil(0,0,325,210,.738,74)
 g.save();g.globalCompositeOperation='lighter'
 for(let j=0;j<132;j++){
 let x=(j*239.2)%760,y=306+(j*157.3)%122;g.globalAlpha=(.2+.65*show)*cl(u*3-j/93);spot(g,x,y,1+sin(j*44+t)*.67,'#ffd989')}
 g.globalAlpha=1
 if(u<1.3)spot(g,96+ease(u/1.2)*(X-96),Y+41*(1-ease(u/1.2)),9,'#ffd899')
 g.save()
 if(!a){let mask=new Path2D('M0 0H760V430H0ZM233 244H362V301L295 323L285 333V371L260 368L233 343ZM428 249H622V305L579 351L510 373V336L434 308Z');g.clip(mask,'evenodd')}
 for(let j=0;j<3;j++){
 let m=ease((u-.85-j*.18)*2.6);if(m===0)continue
 g.beginPath();g.ellipse(X,Y,(a?75:71)+j*(a?39:47),(a?42:18)+j*(a?32:19),0,0,m*PI*2)
 g.strokeStyle='rgba(255,104,15,'+(.24+n*.052+show*.13)+')';g.lineWidth=.68;g.stroke()
 let theta=t*(show?3:1)+j;spot(g,X+cos(theta)*(71+j*47),Y+sin(theta)*(18+j*19),3+n*.41,'#ff862b')
 }
 g.restore();g.restore()
 pts.forEach(([x,y,l,b],j)=>{
 let act=lit.has(j),hot=over===j,m=ease((u-1.32-j*.083)*4),x1=x+(hot?(hx-x)*.4:0)
 g.save();g.globalAlpha=m
 if(!act&&!hot){g.fillStyle='#2a130bac';g.beginPath();g.arc(x,y,a?5:6,0,7);g.fill()}
 stroke(g,'M'+l+' '+b+'L'+x1+' '+y,act?'#fff4ba':'#a45424',1.8)
 g.fillStyle=act?'#fffde6':hot?'#ffd989':'#bd813c';g.beginPath();g.arc(x1,y,a?4.8:5.4,0,7);g.fill()
 g.globalCompositeOperation='lighter';spot(g,x1,y,act||hot?21:6.4,act||hot?'#ffb853':'#ffc27d')
 if(act){let h=cl((t-times[j])*1.6);if(h<1)spot(g,h<.4?x+(l-x)*h*2.5:l+(X-l)*(h-.4)/.6,h<.4?y+(b-y)*h*2.5:b+(Y-b)*(h-.4)/.6,9,'#ffed87')}
 g.restore()
 })
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.4+n*.06;spot(g,X+81,Y+42,63,'#ff5c0034');g.restore()
 gust*=.91;plume(g,X,Y,t,(26+7*n+show*49)*ease((u-2.07)*1.2),gust)
 if(show)for(let j=0;j<126;j++){let k=(t-lastAll+j*.03)%2;spot(g,X+sin(j*12)*k*153,Y-180*k,1.8,'#ffcd67')}
 if(w===2)for(let j=0;j<240;j++){g.fillStyle='#fff9';g.beginPath();g.arc((j*83+sin(j+t)*16+760)%760,(j*217.2+t*(18+j%13))%430,.38+j%4*.29,0,7);g.fill()}
 g.restore()
 $('#title').style.opacity=ease((u-2.45)*1.4);$('#skip').hidden=u>3.48;$('#hint span').textContent=u>3.48?'点亮火柴　 '+n+' / 8　　·　 轻触火焰座椅查看细节':''
}
const svg=(str,v='0 0 160 94')=>'<svg viewBox="'+v+'" fill="none" stroke="#f6b76b" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65">'+str+'</svg>'
const d=(p,extra='')=>'<path d="'+p+'" '+extra+'/>'
const circle=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
const mapLines='M25 71L41 48 71 63 98 53 121 78 135 47 152 48 169 19 204 10 220 26 196 61 176 75 156 95 183 114 132 146 126 134 91 126 60 104 31 97ZM268 49L311 106 343 91 458 139 372 222 328 183 269 206 245 129Z M501 69L741 112M503 187L673 111 724 77M503 311L674 167 746 189M584 75L692 371M534 74L646 374'
$('#map').innerHTML=crop(641,1311,752,366)+svg(d(mapLines,'stroke-dasharray="1600" class="draw"')+'<circle cx="616" cy="135" r="15" fill="#ff530b"><animate attributeName="r" values="7;23;7" dur="1.7s" repeatCount="indefinite"/></circle>','0 0 752 366')
$('#map').onclick=()=>modal('<h2>天津 · 河东区</h2>'+crop(636,1312,760,380)+'<p>项目位于天津市河东区津一PARK。原展板将场地标注为天津第一机床总厂工业遗址。设计保留工业建筑的历史印记，通过公共艺术家具增加停留、交流和夜间体验的机会。</p>')
const concept='<h2>以火为媒，以聚为形</h2><em>From Fire to Gathering</em><p>设计从工业生产中的火焰与日常生活中的火柴提取形态语言，将火焰的升腾曲线转化为具有包裹感的休憩座椅，将火柴的排列节奏转化为可触发的互动装置。</p><p>环形布局串联不同功能单元，引导人们从靠近、触摸到共同参与。在光影的传递与汇聚中，个体行为逐渐形成集体体验，让工业记忆以更具温度的方式融入当代公共生活。</p>'
$('#idea').onclick=()=>modal(concept)
function btn(parent,s,fn){let b=document.createElement('button');b.innerHTML=s;b.onclick=fn;$(parent).append(b);return b}
const problems=['空间活力不足','夜间氛围单调','互动体验缺乏','工业记忆表达弱','停留设施不足'],responses=['环形布局引导人群聚集','动态灯光塑造夜间视觉中心','触摸感应与多人协作','提取火焰与火柴，延续工业记忆','结合艺术装置与休憩座椅']
function highlight(i){all('#elements button').forEach((b,k)=>b.classList.toggle('on',i===k));all('#forms button').forEach((b,k)=>b.classList.toggle('on',[3,7,8,9][i]===k))}
problems.forEach((s,i)=>{
 let b=btn('#issues','<b>'+svg([circle(12,12,5)+d('M12 1V5M12 19V23M1 12H5M19 12H23M4 4L7 7M17 17L20 20M4 20L7 17M17 7L20 4'),d('M11 2A10 10 0 1 0 22 15Q8 19 11 2Z'),circle(12,7,4)+d('M5 22V16Q12 10 19 16V22M1 4V10M23 4V10'),d('M2 21V4H6V13L14 8V13L22 8V21ZM9 17H11M15 17H17'),d('M2 14H22V17H2ZM5 17V22M19 17V22M5 14V4H19V14M6 9H18')][i],'0 0 24 24')+'</b><span>'+s+'</span><small>'+responses[i]+'</small>',()=>{highlight([2,3,1,0,2][i]);toast(responses[i],1350)})
 b.style.setProperty('--i',i);b.onpointerenter=()=>highlight([2,3,1,0,2][i]);b.onpointerleave=()=>highlight(-1)
})
let nodes=['火','火焰','工业记忆','聚焦','温暖',''],links=''
nodes.forEach((s,j)=>{let a=PI*j*.4-PI/2,x=j===5?50:50+33*cos(a),y=j===5?50:51+37*sin(a)
 links+=d('M100 50L'+x*2+' '+y,'stroke-dasharray="2 6" style="animation:slide 10s infinite linear"')})
$('#web').innerHTML=svg(links,'0 0 200 100').replace('viewBox','preserveAspectRatio="none" viewBox')
nodes.forEach((s,j)=>{let a=PI*j*.4-PI/2,x=j===5?50:50+33*cos(a),y=j===5?50:51+37*sin(a)
 let b=btn('#web',s||svg(d('M34 70Q62 53 58 30Q68 34 69 46Q84 20 95 5Q92 31 119 49Q129 76 88 87Q43 87 34 70Z','fill="#f47823"')+d('M60 73Q83 71 91 33Q120 79 81 82Z','fill="#ffda84"')),()=>{if(j===5){all('#web button').forEach(a=>a.animate([{background:'#ba5714'},{background:'#281911'}],1800));toast('以火为媒，以聚为形。')}else b.onpointerenter()})
 b.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:-'+j+'s';b.onpointerenter=()=>$('#core').textContent=['工厂里的生产动力','提取上升的曲线','保留场地的时间痕迹','围成圆，让视线相遇','由灯光传递相聚的温度','以火为媒，以聚为形。'][j];b.onpointerleave=()=>$('#core').textContent='以火为媒，以聚为形。'
})
const flame='M37 72Q57 76 52 39Q66 49 62 61C86 39 58 29 89 3C79 30 108 27 95 54Q108 46 105 24Q126 49 111 66Q122 61 122 46Q146 86 104 87L69 89Q48 87 37 72Z'
function drawing(i,fill=false){
 let k=i%5,s='',n=fill?'fill="#c64a0b"':''
 if(i<5){s=d(flame,n);if(k!==1)s+=d('M58 75C103 62 71 46 84 25C86 46 109 48 85 73M106 77Q120 69 120 62')
 if(k>=2)s+=d('M36 71Q66 84 109 66Q112 74 101 80Q56 91 36 71Z',n)
 if(k>=3)s+=d('M37 73V80Q58 97 104 86L108 73M43 82Q76 93 117 78M114 73Q126 68 127 61')
 if(k===4)s+=d('M39 76Q66 88 106 76M99 82Q128 78 132 62','stroke="#fff1bc"')
 }else{
 if(k>1)s+=d('M24 68Q60 42 129 54L139 63Q83 53 35 79Z',n)
 if(k>=3)s+=d('M24 68V80L36 90Q78 68 139 78V63M36 90V79',n)
 for(let j=0;j<[1,2,5,7,8][k];j++){
 let x=k===0?94:k===1?70+24*j:38+j*(88/([1,2,5,7,8][k]-1)),y=k===0?80:58+((x-109)**2)*.002,a=k===0?-32:(x-80)*.13
 s+='<g transform="translate('+x+' '+y+')">'+d('M0 0l'+a+' -42m3 42l'+a+' -42')+circle(a+1.5,-48,5.8)+'</g>'
 }}
 return svg(s)
}
let stages=['火焰意象','曲线提取','抽象轮廓','座椅曲面','火焰座椅 ↗','单根火柴','火柴形态','重复排列','弧形演变','火柴座椅 ↗']
function compare(i){
 modal('<h2>'+stages[i].slice(0,4)+'</h2><div class="compare">'+drawing(i)+(i===4?crop(1869,303,516,785):crop(1306,682,386,408))+'</div>线稿　<input type="range" aria-label="对比" style="width:55%">　效果　<button class="pill">进入三维构造 ↗</button>')
 let a=$('.compare').firstElementChild,b=a.nextElementSibling,r=$('article input')
 const box=a.parentNode
 function slide(e){let rect=box.getBoundingClientRect();r.value=100*cl((e.clientX-rect.left)/rect.width);r.oninput()}
 box.onpointerdown=e=>{e.preventDefault();box.setPointerCapture(e.pointerId);slide(e)}
 box.onpointermove=e=>{if(box.hasPointerCapture(e.pointerId))slide(e)}
 r.oninput=()=>{box.style.setProperty('--cut',r.value+'%');a.style.clipPath='inset(0 '+(100-r.value)+'% 0 0)';b.style.clipPath='inset(0 0 0 '+r.value+'%)'};r.oninput();$('article button').onclick=()=>{dlg.close();location.hash=3}
}
stages.forEach((s,i)=>{let b=btn('#forms',drawing(i,i%5===4)+'<span>'+s+'</span>',()=>i%5===4?compare(i):toast(s,1200))
 all('#forms button:last-child path').forEach(p=>{p.setAttribute('pathLength',100);p.style.strokeDasharray='100'})})
$('#morph').oninput=()=>{manual=true;morph(+$('#morph').value)}
function morph(v,auto=false){$('#morph').value=v;all('#forms button').forEach((b,i)=>{let k=cl((auto?cl((v-(i>=5?35:0))/65)*100:v)/20-i%5);b.style.opacity=.25+k*.75;b.querySelectorAll('path').forEach(p=>p.style.strokeDashoffset=100*(1-k));if(i%5===4)b.querySelector('svg').style.filter='drop-shadow(0 0 '+k*6+'px #ff711d)'})}
;['火焰曲线','火柴节点','圆环几何','发光环带'].forEach((s,i)=>{let b=btn('#elements',(i<2?drawing(i?7:2):svg(circle(80,47,40)+circle(80,47,29)+circle(80,47,20)+(i===3?circle(120,47,4):'')))+s,()=>toast(['升腾的曲线塑造靠背','重复的灯杆形成竖向韵律','围合空间鼓励彼此交谈','灯光沿路径传递'][i]))
 b.onpointerenter=()=>highlight(i);b.onpointerleave=()=>highlight(-1)})
function spark(x,y,n){for(let i=0;i<n;i++){let a=document.createElement('i');a.style.cssText='position:fixed;pointer-events:none;background:#ffca73;box-shadow:0 0 6px orange;z-index:12;width:3px;height:3px;border-radius:50%;left:'+x+'px;top:'+y+'px';document.body.append(a);a.animate([{}, {translate:(Math.random()-.5)*n*8+'px '+-Math.random()*n*8+'px',opacity:0}],450).onfinish=()=>a.remove()}}
let lastSpark=0
$('#second').onpointermove=e=>{if(now()-lastSpark>.055){lastSpark=now();spark(e.clientX,e.clientY,2)}}
$('#second').onclick=e=>spark(e.clientX,e.clientY,9)
function route(){
 page=+location.hash[1]||1;if(page>3)page=1
 enter=now();manual=false;ending=false;$('#final').hidden=true;stage.classList.remove('detail')
 all('main section').forEach((s,i)=>s.hidden=page!==i+1)
 $('#steps').innerHTML='';['星火初燃','火的记忆','众焰成辉'].forEach((s,i)=>btn('#steps','0'+(i+1)+'<span>　'+s+'</span>',()=>location.hash=i+1).classList.toggle('on',i+1===page))
 $('#prev').href=page===1?'bloom.html?v=42':'#'+(page-1);$('#prev').textContent=page===1?'← 上一件':'← 上一页'
 $('#next').href=page===3?'park.html?v=45#1':'#'+(page+1);$('#next').textContent=page===3?'下一件 →':'下一页 →'
 if(page===2){let s=document.createElement('i');s.className='fly';document.body.append(s);setTimeout(()=>s.remove(),1460)}
 if(page===3)lab?.start();else lab?.pause()
 if(page===1)stage.classList.remove('detail')
 audio()
}
window.onhashchange=route
window.onwheel=e=>{if(dlg.open||ending||e.target.closest('aside,#story')||page===3&&e.target.closest('#model')||now()-lastWheel<.8||abs(e.deltaY)<5)return;lastWheel=now();$(e.deltaY>0?'#next':'#prev').click()}
window.onkeydown=e=>{if(dlg.open||e.target.tagName==='INPUT')return;if(e.key==='ArrowRight')$('#next').click();if(e.key==='ArrowLeft')$('#prev').click();if(e.key==='Escape'&&ending)route()}
function frame(){requestAnimationFrame(frame);if(document.hidden)return;let t=now()
 if(page===1&&ready)draw(t)
 if(page===2&&!manual){morph(cl((t-enter-.4)/3.1)*100,true);if(t-enter>3.55)manual=true}}
function finish(){
 ending=true;lab.reset();$('#final').hidden=false;let c=document.createElement('canvas');c.width=1500;c.height=900;$('#final canvas')?.remove();$('#final').prepend(c);let g=c.getContext('2d');g.drawImage(board,1202,3476,474,282,0,0,1500,900)
 spark(innerWidth/2,innerHeight*.65,170);audio()
}
all('#final nav>*').forEach(b=>{b.onpointermove=e=>{let r=b.getBoundingClientRect();b.style.translate=(e.clientX-r.left-r.width/2)*.13+'px '+(e.clientY-r.top-r.height/2)*.15+'px'};b.onpointerleave=()=>b.style.translate='none'})
$('#end').onclick=finish;$('#restart').onclick=()=>{lit.clear();weather=0;setup();location.hash=1}
board.onload=()=>ready=true;board.src='8.jpg';setup();route();frame()
