'use strict'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],{sin,cos,PI,min,max,abs,hypot,exp}=Math,cl=(x,l=0,h=1)=>min(h,max(l,x)),smooth=x=>cl(x)**2*(3-2*cl(x)),mix=(a,b,k)=>a+(b-a)*k
const W=3035,H=1088,view=$('#view'),img=new Image(),box=$('dialog'),info=$('#info'),care=$('#care'),guide=$('#guide'),marks=$('#marks'),hint=$('#hint')
let g,t=0,last=0,start=0,dt=0,weather=0,fadeAt=-10,weights=[1,0,0,0],prior=weights,zoom=1,target=1,pan=0,py=0,scale=1,tx=0,ty=0,mode='',focus=-1,watering=false,done=false,finish=-99,selected=-1,historyAt=0,visible=true,returnAt=-10,returnX=0,returnY=0,hover='',messageAt=0,flight=-40,idle=0,px=1517,ry=560,aimX=1517,aimY=560,mx=0,my=0,drag=0,pinch=0,lastTap=-5,lastHit=-3,auto=0
const points=new Map(),zones=[
[560,671,'观叶植物','明亮的散射光','表土稍干后浇透，避免积水。','#92d699'],
[1065,777,'紫色花丛','温和的早晨日光','保持土壤微润，避开花心。','#cc98f5'],
[1510,631,'浅黄花丛','充足的柔和日光','干湿交替，沿根部慢慢浇。','#fff294'],
[1814,793,'蓝绿叶丛','半阴，避开烈日','盆土略干再补水，保持通风。','#79ead8'],
[2440,600,'垂吊植物','通风处的散射光','检查盆心湿度，避免长期过湿。','#a3d49a']
].map(([x,y,name,sun,water,color])=>({x,y,name,sun,water,color,growth:0,amount:0}))
const sounds=['../park.mp3','lotus-day.mp3','bloom-rain.mp3','lotus-night.mp3','bloom-pour.mp3'].map(f=>{let a=new Audio(f);a.loop=true;a.volume=0;return a})
let sound=localStorage.bloom!=='off',unlocked=false
function audio(){unlocked=true;sounds.forEach(a=>{if(!sound||document.hidden)a.pause();else if(a.paused)a.play().catch(()=>{})})}
function soundLabel(){$('#audio').textContent='声音 · '+(sound?'开':'关')}
soundLabel();document.addEventListener('pointerdown',()=>{if(!unlocked)audio()});document.onvisibilitychange=audio
$('#audio').onclick=()=>{sound=!sound;localStorage.bloom=sound?'on':'off';soundLabel();audio()}
function sheet(w=W,h=H){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function local(x,y,s,r,fn){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);fn();g.restore()}
function oval(x,y,a,b,c,r=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()}
function glow(x,y,r,c){let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,'transparent');oval(x,y,r,r,f)}
function path(d,c,w=0){let p=new Path2D(d);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}else{g.fillStyle=c;g.fill(p)}}
function fill(c,x=0,y=0,w=W,h=H){g.fillStyle=c;g.fillRect(x,y,w,h)}
function gradient(y,h,a,b,x=0,w=W){let f=g.createLinearGradient(0,y,0,y+h);f.addColorStop(0,a);f.addColorStop(1,b);fill(f,x,y,w,h)}
function message(v,d=2.45){$('output').textContent=v;messageAt=t+d}
const background=sheet(),layers={},wind=Array.from({length:42},(_,i)=>({x:i*74,d:0,v:0}))
function prepare(){
 let b=background.getContext('2d');b.drawImage(img,0,0)
 function cut(id,x,y,w,h,d,patch){
 let a=sheet(w,h),p=a.getContext('2d'),mask=new Path2D(d)
 p.translate(-x,-y);p.clip(mask);p.drawImage(img,0,0);layers[id]={a,x,y}
 b.save();b.clip(mask);if(typeof patch==='string'){b.fillStyle=patch;b.fillRect(x,y,w,h)}else b.drawImage(img,x+patch,y,w,h,x,y,w,h);b.restore()
 }
 cut('can',2135,578,141,110,'M2161 603Q2163 586 2182 595L2186 583Q2220 580 2227 590L2229 630L2242 609L2240 602Q2256 585 2270 635L2250 629L2230 657L2193 641L2214 677L2178 666L2165 678L2138 676L2146 650L2158 648L2154 669L2160 670L2179 607L2167 609Z','#a0d8e4')
 cut('left',884,409,153,211,'M963 430C989 392 1024 427 1013 459Q1042 507 1013 553L999 599L977 593L934 578L967 617Q920 606 910 553Q886 560 889 523Q895 431 963 430',-155)
 cut('right',1994,385,165,171,'M2022 419Q2066 360 2118 412L2129 440Q2173 460 2144 494L2109 503L2101 526L2062 539Q2027 520 2018 498L2030 532Q1980 469 2022 419',-191)
 cut('hand',916,620,117,97,'M921 652Q937 612 961 630L1025 694L1010 711L964 675L936 671Z','#957ab8')
 cut('vine',1320,180,135,217,'M1325 285L1372 211L1393 275L1406 351L1447 183L1455 187Q1442 342 1391 395L1399 356L1381 319L1351 331L1385 300L1374 231L1340 295Z','#e7e6e1')
}
function part(id,x,y,r=0,dx=0,dy=0,k=1){let {a,x:l,y:h}=layers[id];local(x+dx,y+dy,k,r,()=>g.drawImage(a,l-x,h-y))}
function leaf(x,y,r,s,c){if(s<.01)return;local(x,y,s,r,()=>{path('M0 0 Q-29 -13 -6 -53 Q21 -25 0 0',c);path('M0 0 Q1 -28 -5 -46','#fff9bb80',1.6)})}
function flower(x,y,r,s,c){if(s<.01)return;local(x,y,s,r,()=>{for(let j=0;j<6;j++){g.rotate(PI/3);oval(0,-12,6.5,12,c,.16)}oval(0,0,5,5,'#ffbc55')})}
function dew(x,y,s){oval(x,y,s,s*1.3,'#cbfffe9c');oval(x-1,y-2,s*.48,s*.36,'white')}
function grow(i,k){
 let {x,y,color}=zones[i],down=i===4?1:-1,dx=wind[Math.round(x/74)].d
 for(let q=-2;q<=2;q++){
 let v=smooth(k*1.45-abs(q)*.21);if(!v)continue
 let h=(74+19*sin(q*5+i))*v*down,u=q*20+sin(t+q)*4+dx
 local(x+q*17,y+cos(q)*10,1,0,()=>{
 path('M0 0 Q'+(u*.2)+' '+h*.58+' '+u+' '+h,'#508879',3)
 for(let a of [.45,.76])leaf(u*a*a,h*a,(a===.45?-1:1)*.98+(down>0?PI:0),v*(i===3?1:.69),i===0||i===3?color:'#7bbb99')
 if(i===1||i===2||done&&t-finish>i*.16)flower(u,h,q+t*.08,smooth((v-.53)*2.2)*(i===2?1.06:.86)*(i===1||i===2?1:smooth(t-finish-i*.16)),i===0?'#fff6ce':color)
 if(i===3)dew(u,h,5*v)
 })
 }}
function people(){
 let a=hover==='girl1',b=hover==='girl2',meet=done&&t-finish<5||t%19>16
 part('left',989,590,.025*sin(t*1.2)+(a||meet?-.093:.014),mx*2,2*sin(t*2))
 part('right',2074,533,.023*sin(t*.91)+(b||meet?.078:0),-mx*2,1.8*sin(t*2.5))
 part('hand',989,679,.067*sin(t*2),-1,1.9*sin(t*3))
 for(let j=0;j<2;j++){
 let open=j?b||meet:a||meet,blink=(t+j*1.8)%4.9<.17
 if(open&&j===0)path('M954 577Q968 584 977 569','#a95062',2.6)
 if(open&&!blink)for(let [x,y] of j?[[2029,481],[2065,467]]:[[924,554],[969,541]])oval(x,y,4,5,'#564259')
 }
 path('M907 488 Q879 569 '+(932+sin(t*2.6)*7)+' 588','#352650bf',3)
 path('M2014 427 Q1992 500 '+(2033+sin(t*2)*6)+' 532','#60423ab0',2.5)
}
const seams=[sheet(1518,140),sheet(1518,140)]
const skyPad=sheet(980,600),basePad=sheet(980,650)
function extensions(){
 seams.forEach((c,i)=>{
 g=c.getContext('2d')
 for(let y=0;y<140;y++){
 let v=i?y:139-y
 g.filter=v<10?'none':'blur('+Math.round(v*.08)+'px)'
 if(v<10)g.drawImage(img,0,i?H-4:0,W,4,0,y,1518,1)
 }
 g.filter='blur(4px)';g.drawImage(img,0,i?H-4:0,W,4,-10,-10,1538,160)
 g.filter='none';g.globalCompositeOperation='destination-in';gradient(0,140,i?'black':'transparent',i?'transparent':'black',0,1518)
 })
 g=skyPad.getContext('2d')
 gradient(0,600,'#3962ac','#598ced',0,980)
 for(let i=0;i<32;i++)glow(i*107%1020,164+sin(i)*150,115,'#c5edff23')
 g.filter='blur(20px)';g.drawImage(img,-38,-5,W+76,118,-14,502,1008,161);g.filter='none'
 g=basePad.getContext('2d')
 gradient(0,650,'#525987','#142457',0,980)
 g.filter='blur(21px)';g.drawImage(img,0,808,W,280,-22,-160,1024,430)
 g.filter='none'
 for(let i=0;i<20;i++)glow((i*147)%1030,145+90*cos(i),96,i%2?'#20265fa3':'#15576966')
 let c=sheet(980,650);g=c.getContext('2d')
 for(let i=0;i<27;i++){
 let x=i*73%1060-50,y=280+sin(i)*135
 local(x,y,2+sin(i),sin(i*13)*1.1,()=>{
 path('M0 370 Q-42 130 0 0','#102545',7)
 for(let j=0;j<8;j++)leaf(-j,28*j,(-1)**j*1.09,2.15,i%2?'#153051':'#182557')
 })}
 g=basePad.getContext('2d');g.filter='blur(13px)';g.globalAlpha=.68;g.drawImage(c,0,0)
}
function backdrop(){
 let {width:w,height:h}=view
 let z=1+.075*(1-smooth((t-start)/3))
 scale=min(w/W,h/H)*zoom*z
 pan=cl(pan,-max(0,(scale*W-w)/2),max(0,(scale*W-w)/2));py=cl(py,-max(0,(scale*H-h)/2),max(0,(scale*H-h)/2))
 tx=(w-W*scale)/2+pan;ty=(h-H*scale)/2+py
 g.resetTransform();fill('#628edb',0,0,w,h)
 let top=ty/scale,bot=(h-ty)/scale
 g.translate(tx,ty);g.scale(scale,scale)
 if(top>0){
 g.drawImage(skyPad,0,600-min(600,top*.56),980,min(600,top*.56),0,-top,W,top+1)
 g.drawImage(basePad,0,0,980,min(650,(bot-H)*.61),-52-mx*30,H-1,W+104,bot-H+1)
 let f=min(410,top)
 g.drawImage(seams[0],0,-f,W,f+1);g.drawImage(seams[1],0,H-1,W,f+1)

 }
}
function world(){
 let [sun,mist,rain,night]=weights,delay=t-start,enter=1-smooth(delay/3),x=mx*3
 g.save();g.beginPath();g.rect(0,0,W,H);g.clip()
 g.drawImage(background,-4+x,-2,W+8,H+4)
 // Layered flower trusses, figures, planters, and rail.
 part('vine',1380,216,.035*sin(t*1.35)+.006*wind[19].d,-x)
 people()
 for(let j=0;j<wind.length;j++){
 let o=wind[j];o.v-=o.d*62*dt;o.v*=exp(-6*dt);o.d=cl(o.d+o.v*dt,-16,16)
 }
 for(let i=0;i<W;i+=12){
 let j=i/74|0,u=i/74-j,v=mix(wind[j].d,wind[j+1]?.d||0,u),peak=i<380?403:i>2290?370:i>1110&&i<1310?509:674
 let d=v+sin(i*.017+t*1.35)*3+sin(i*.044+t*2)*1.45+rain*sin(i+t*9)*1.4-mx*5
 let y=peak+18*sin(i*.034),l=min(13,W-i)
 if(i>880&&i<1090||i>1980&&i<2280)y=max(y,727)
 g.drawImage(background,cl(i-d,0,W-l),y,l,875-y,i,y,l,875-y)
 }
 for(let i=0;i<5;i++){
 let o=zones[i];if(o.amount>0)glow(o.x,o.y,106,'rgba(150,255,171,'+o.amount*.16+')')
 grow(i,o.growth)
 }
 g.drawImage(background,0,878,W,210,-18-mx*14,876+my*2,W+36,214)
 g.restore()
 can()
 let top=-ty/scale,span=view.height/scale
 fill('rgba(49,66,117,'+(rain*.33+night*.74)+')',0,top,W,span)
 if(night){
 g.save();g.globalAlpha=night
 glow(2075,492,235,'#ffbd7754');glow(964,493,204,'#ffbd7754')
 for(let j=0;j<19;j++)for(let k=0;k<4;k++)if(sin(j*23+k*7)>.3&&night>(j+k)/34){fill('#ffe2a6',1162+j*32,94+k*34,14,15)}
 for(let j=0;j<18;j++){let x=1518+j*47,y=156+abs(sin(j*PI/8.5))*29;glow(x,y,33,'#ffe77d7a');oval(x,y,5,6,'#ffedb4')}
 path('M1518 155Q1718 207 1918 155Q2118 207 2317 155','#877a77',2);g.restore()
 }
 if(done&&t-finish<3){g.save();g.globalAlpha=.38*sin(PI*(t-finish)/3);path('M1930 0L1118 874 1530 874 1990 0Z','#fffede88');glow(1510,614,530,'#fffdb8');g.restore()}
 if(sun){glow(1560+sin(t*.36)*114,348,777,'rgba(255,231,155,'+(sun*(.12+.02*sin(t)+.18*exp(-abs(t-finish))))+')')}
 if(mist||enter){
 g.save();g.globalAlpha=cl(mist*.86+enter)
 gradient(top,span*.72,'#c4d6fc','#e0f1ff00')
 for(let j=0;j<15;j++){
 let l=((j*307+t*23)%3700)-330+(j%2?1:-1)*(1-enter)*170
 let d=hypot(l-px,450-ry);g.globalAlpha=cl(mist*.52+enter)*(.1+.9*smooth(d/405))
 glow(l,412+sin(t*.35+j)*194,516,'#edf9ffb0')
 }g.restore()
 }
 if(rain){
 g.save();g.globalAlpha=rain
 for(let j=0;j<570;j++){
 let y=top+(j*89+t*(440+j%4*175))%span,x=(j*253-y*.145+W)%W
 g.strokeStyle=j%3?'#d5efff77':'#effaffb5';g.lineWidth=1+j%3*.5;g.beginPath();g.moveTo(x,y);g.lineTo(x-3,y+11+j%4*5);g.stroke()
 }
 for(let j=0;j<25;j++){let k=(t*.82+j*.425)%1;dew(114+j*119,908+k**4*164,4*(1-k*.6))}
 g.restore()
 }
 if(mist||rain)for(let j=0;j<68;j++)dew(320+j*36,689+sin(j*39)*67+rain*((t*32+j)%42),3.3*(mist+rain))
 for(let j=0;j<69;j++){
 let x=(j*411+t*13)%W,y=sin(t*.57+j*37)*62+(j*233%860)
 if(night&&hypot(x-px,y-ry)<390){x=mix(x,px+sin(t+j)*62,.65*night);y=mix(y,ry+cos(t+j)*57,.65*night)}
 if(night)glow(x,y,18,'rgba(249,255,86,'+night*(.38+.17*sin(j+t*3))+')')
 oval(x,y,2+j%2,2+j%2,'rgba(255,251,161,'+cl(.52*sun+night)+')')
 }
}
function stream(x,y,a,b){
 for(let j=0;j<42;j++){
 let k=(t*1.9+j/42)%1
 let u=mix(x,a,k)+sin(PI*k)*18+sin(j*86)*k*7,v=mix(y,b,k*k)
 oval(u,v,2.6,5,'#dbffffbd',-.42)
 }
 for(let j=0;j<14;j++){let k=(t*2.1+j*.23)%1;dew(a+sin(j*11)*k*42,b-sin(k*PI)*22+k*k*31,3.8*(1-k))}
}
function nearest(){
 let n=-1,d=1
 zones.forEach(({x,y},i)=>{let h=hypot((x-px)/183,(y-ry)/203);if(h<d){d=h;n=i}})
 return n
}
function can(){
 let lift=hover==='can',moving=mode==='water',out=smooth((t-returnAt)/.54)
 auto=(!moving&&weather!==2)?smooth(sin(t*.9)*3-1.92):0
 let l=moving?px-125:mix(returnX,2202,out),h=moving?ry-126:mix(returnY,636-lift*20,out),k=moving?1.48:lift?1.18:1
 if(moving){l=cl(l,-10,W-118);h=cl(h,54,H-83)}
 let a=moving?watering?.61:.03:auto*.32+sin(t*1.2)*.036
 let n=nearest()
 let x=l+k*(57*cos(a)+20*sin(a)),y=h+k*(57*sin(a)-20*cos(a))
 part('can',2202,636,a,l-2202,h-636,k)
 if(moving&&watering){
 let o=zones[n]
 stream(x,y,o?o.x:px,o?o.y:ry)
 if(o){
 wind[Math.round(o.x/74)].v+=sin(t*27)*17
 if(o.amount<1){
 o.amount=cl(o.amount+dt*1.42);o.growth=o.amount
 if(o.amount===1){
 update();message(o.name+' · 浇灌完成',1)
 if(zones.every(z=>z.amount===1)&&!done){
 finish=t;done=true;choose('');$('#save').hidden=false
 setTimeout(()=>{if(box.open)box.close();openBox(true)},2500)
 }
 }
 }
 }
 }else if(auto>.55)stream(x,y,2331,685)
}
function animals(){
 for(let j=0;j<(zones[2].amount===1?3:2);j++){
 let a=[741,2355,1510][j],q=t*.73+j*9,k=smooth(sin(q*.55)*2+.65),x=a+sin(q)*160*k,y=(j===2?558:618)-k*(172+112*cos(q*1.7))
 if(t-idle>3&&j===1&&px>0&&ry>0&&ry<H){x=mix(x,px+26,smooth((t-idle-3)/2));y=mix(y,ry-29,smooth((t-idle-3)/2))}
 else if(hypot(x-px,y-ry)<208)y-=67*(1-hypot(x-px,y-ry)/208)
 if(done)y-=240*exp(-abs(t-finish-1))
 local(x,y,.9,.4*sin(q),()=>{let w=abs(sin(t*10+j))*.84+.16
 for(let side of [-1,1]){oval(side*11*w,-6,10*w,16,j===1?'#ffe9eb':'#ffe394',side*.52);oval(side*8*w,6,7*w,8,j===1?'#ef9ca8':'#ffad57');oval(side*12*w,-10,3,4,'#fff9de')}oval(0,0,2,11,'#6b4164')})
 }
 let f=t-flight,b=smooth(f/1.45)*(1-smooth((f-7)/1.7))
 local(1850+435*b,139-b*246,1-b*.8,.12*sin(t*3),()=>{
 path('M8 -16L55 -9 4 -2','#3f5f86');oval(1,-14,24,16,'#486693');oval(-10,-12,14,11,'#ffeab4')
 oval(-16,-29,14,14,'#476289');oval(-20,-32,3,3,'white');path('M-27 -30l-12 5 11 1','#ffbc54')
 oval(10,-17,20,8,'#8098bd',b*sin(t*21)-.12)})
}
function front(){
 let top=-ty/scale,h=view.height/scale
 if(top<0){gradient(top,-top,'#22397080','#26327800');gradient(H,h+top-H,'#17254500','#131c4fbf')}
 else{gradient(top,h*.25,'#1d255989','#24386600');gradient(top+.7*h,h*.3,'#10235500','#18204ee3')}
 if(weights[3])fill('rgba(21,13,70,'+weights[3]*.12+')',0,top,W,h)
 let f=1-smooth((t-start)/3)
 if(f>0){fill('rgba(189,208,248,'+f*.86+')',0,top,W,h);glow(W*f*.45,470,1200,'rgba(227,245,255,'+f+')');glow(W-W*f*.44,500,1200,'rgba(227,245,255,'+f+')')}
}
function time(now){
 requestAnimationFrame(time);if(now-last<26)return;t=now/1000;dt=min(.06,(now-last)/1000);last=now
 let f=smooth((t-fadeAt)/2);weights=prior.map((v,i)=>mix(v,+(i===weather),f))
 zoom=mix(zoom,target,.18);mx=mix(mx,cl(px/W*2-1,-1,1),.09);my=mix(my,cl(ry/H*2-1,-1,1),.09)
 sounds.forEach((a,i)=>{let v=i===4?(watering||auto>.6?.43:0):weights[i]*[.18,.11,.31,.16][i];a.volume=mix(a.volume,v,.16)})
 g=view.getContext('2d');backdrop();world();animals();front()
 if(messageAt<t)$('output').textContent=''
 if(mode){
 zones.forEach(({x,y,amount},i)=>{
 let b=marks.children[i],u=(x*scale+tx)/view.width*innerWidth,v=(y*scale+ty)/view.height*innerHeight
 b.style.left=u+'px';b.style.top=v+'px';b.hidden=u<0||u>innerWidth||v<0||v>innerHeight
 if(mode==='water')b.style.background='conic-gradient(#e1b04c '+amount*360+'deg,#468e7e 0deg)'
 })
 }
 if(focus>=0){
 let c=$('#info canvas'),z=zones[focus];g=c.getContext('2d');g.setTransform(1,0,0,1,0,0)
 g.drawImage(img,z.x-210,z.y-95,420,170,0,0,420,170)
 g.translate(210-z.x,95-z.y);grow(focus,+$('input').value/100)
 }
}
function count(){return zones.filter(z=>z.amount===1).length}
function update(){
 care.textContent=mode==='water'?'放回水壶　'+count()+'/5':'照料花园'
 hint.textContent=mode==='water'?'按住标记浇水　·　点水壶原位或 Esc 放回':mode==='guide'?'选择绿点，拖动时间轴观察生长':innerWidth>700?'拖动全景　·　滚轮缩放　·　双击复位':'双指缩放　·　拖动查看　·　双击复位'
 zones.forEach((z,i)=>{let b=marks.children[i];b.textContent=z.amount===1?'✓':'';b.classList.toggle('done',z.amount===1);b.style.background=''})
}
function choose(m){
 if(mode==='water'){returnAt=t;returnX=px-125;returnY=ry-126}
 watering=false;mode=m;focus=-1;info.hidden=true;marks.hidden=!m;marks.style.visibility='visible'
 care.classList.toggle('on',m==='water');guide.classList.toggle('on',m==='guide')
 marks.style.display=m?'block':'none'
 for(let b of marks.children)b.style.pointerEvents=m==='guide'?'auto':'none'
 if(m==='water'){px=2310;ry=748}
 update()
}
care.onclick=()=>choose(mode==='water'?'':'water');guide.onclick=()=>choose(mode==='guide'?'':'guide')
zones.forEach((z,i)=>{
 let b=document.createElement('button');b.ariaLabel=z.name;marks.append(b)
 b.onclick=b.onpointerenter=()=>{if(mode!=='guide')return;focus=i;info.hidden=false
 $('#info b').textContent=z.name;$('#info p').innerHTML='光照　'+z.sun+'<br>浇水　'+z.water
 $('input').value=100;let r=b.getBoundingClientRect()
 info.style.left=cl(r.left-105,8,innerWidth-info.offsetWidth-8)+'px'
 info.style.top=cl(r.top-info.offsetHeight-13,5,innerHeight-info.offsetHeight-5)+'px'}
})
$('#hide').onclick=()=>{focus=-1;info.hidden=true}
all('#sky button').forEach((b,i)=>b.onclick=()=>{prior=weights.slice();weather=i;fadeAt=t;all('#sky button').forEach((a,j)=>a.classList.toggle('on',i===j))})
function openBox(win){$('section').hidden=win;$('article').hidden=!win;box.showModal()}
$('#note').onclick=()=>openBox(false);$('#close').onclick=()=>box.close()
$('#save').onclick=$('#download').onclick=()=>{
 let c=sheet(2420,1036);g=c.getContext('2d');fill('#f7f6ea',0,0,c.width,c.height)
 g.save();g.translate(38,38);g.scale(2344/W,2344/W);g.beginPath();g.rect(0,0,W,H);g.clip()
 let vals=[mode,auto,hover,returnAt,ty,scale];mode='';hover='';returnAt=-99;ty=0;scale=view.height/H
 world();animals();[mode,auto,hover,returnAt,ty,scale]=vals;g.restore()
 g.fillStyle='#22465c';g.font='68px brush,serif';g.fillText('晴雾·共生',62,979);g.font='italic 38px Georgia';g.fillText('Blooming Together',425,975);g.font='49px brush,serif';g.fillText('城市在生长，我们也在。',1790,974)
 let a=document.createElement('a');a.download='晴雾共生-'+['晴天','薄雾','小雨','夜晚'][weather]+'.png';a.href=c.toDataURL();a.click()
}
function reset(){pan=py=0;target=1}
function distance(){let [a,b]=points.values();return hypot(a[0]-b[0],a[1]-b[1])}
function locate(e){
 let x=(e.clientX*view.width/innerWidth-tx)/scale,y=(e.clientY*view.height/innerHeight-ty)/scale
 let v=cl(x-px,-70,70)
 if(y>490&&y<855)wind.forEach(o=>o.v+=v*1.14*exp(-(((o.x-x)/116)**2)))
 if(y<374&&abs(x-1400)<139)wind[19].v+=v
 px=x;ry=y;idle=t
 let prev=hover
 hover=abs(px-2200)<84&&abs(ry-631)<62?'can':hypot(px-1850,ry-118)<62?'bird':hypot(px-953,ry-536)<119?'girl1':hypot(px-2073,ry-507)<118?'girl2':''
 if(prev!==hover&&hover==='can'&&!mode)message('试着给植物浇浇水')
 view.style.cursor=mode==='water'?'crosshair':hover?'pointer':points.size?'grabbing':'grab'
}
view.onpointerdown=e=>{
 view.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);locate(e);drag=0
 if(points.size===2){pinch=distance();watering=false;drag=99;return}
 if(mode==='water'){if(hover==='can'&&nearest()<0){choose('');drag=99}else watering=true}
 if(mode==='guide')$('#hide').click()
}
view.onpointermove=e=>{
 let p=points.get(e.pointerId)
 if(p){points.set(e.pointerId,[e.clientX,e.clientY]);let x=e.clientX-p[0],y=e.clientY-p[1];drag+=abs(x)+abs(y)
 if(points.size===2){let d=distance();target=cl(target*d/max(1,pinch),1,4);pinch=d}
 else if(mode!=='water'){if(target===1&&drag>8)target=1.16;pan+=x*view.width/innerWidth;py+=y*view.height/innerHeight}}
 locate(e)
}
view.onpointerup=e=>{
 points.delete(e.pointerId);watering=false
 if(mode==='water'&&drag<6&&nearest()===-1){choose('');return}
 if(drag>6||mode)return
 if(hover==='can')choose('water')
 else if(hover==='girl1')message('你看，它又长出了一片新叶子。')
 else if(hover==='girl2')message('要不要一起照顾这座小花园？')
 else if(hover==='bird')flight=t
 else if(t-lastTap<.31)reset()
 lastTap=t
}
view.onpointercancel=e=>{points.delete(e.pointerId);watering=false}
view.ondblclick=reset
view.onwheel=e=>{e.preventDefault();target=cl(target*exp(-e.deltaY*.0012),1,4)}
window.onkeydown=e=>{if(e.key==='Escape'&&!box.open)choose('');if(box.open||e.target.tagName==='INPUT')return;if(e.key==='ArrowRight')$('footer a:last-child:not(:first-child)').click();if(e.key==='ArrowLeft')$('footer div a').click()}
function resize(){let r=min(2,devicePixelRatio,2560/innerWidth);view.width=innerWidth*r;view.height=innerHeight*r}
window.onresize=resize
img.onload=()=>{prepare();extensions();resize();choose('');start=performance.now()/1000;requestAnimationFrame(time)}
img.src='7.jpg'
