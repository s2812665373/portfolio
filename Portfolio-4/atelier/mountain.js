const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], room=$('#room'),main=$('main'),modal=$('dialog'),panel=$('section'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
function svg(parent,name,attrs){let a=document.createElementNS(room.namespaceURI,name);for(const k in attrs)a.setAttribute(k,attrs[k]);parent.append(a);return a}
const paths=[
'M385 339A99 99 0 1 1 582 341L592 346 592 371 573 371Q564 394 545 408H537Q559 391 566 371H372Q369 368 371 358L367 356 368 341ZM392 340L420 345 466 298 490 317 504 313 557 346 575 345A92 92 0 1 0 392 340Z M390 371Q400 397 421 409H430Q407 394 397 371Z',
'M32 391L34 378 82 375C95 289 159 294 175 369L259 365Q288 367 268 397L296 402 303 423 301 453 277 454 198 489 198 577 187 585 34 584 32 445 79 393ZM88 374L107 359 121 375 151 351 171 367C154 300 105 300 88 374ZM183 379L218 415 260 407C226 404 272 379 256 378ZM46 480L178 478 177 492 47 561ZM49 568L178 501 178 571Z M199 498L291 451 201 531Z',
'M676 442L680 423 703 420Q697 382 737 386L798 387C809 308 873 315 888 390L927 391Q944 390 943 410L897 410 941 463 941 595 789 590 782 580 782 512 687 453ZM804 389L826 365 838 384 847 376 858 389 865 373 881 391C873 326 818 318 804 389ZM716 407H777L789 398Q710 392 716 407ZM805 495L928 494 929 573ZM801 504L917 579 802 578Z',
'M238 493L338 408 621 408 702 495 704 550 686 553 776 617 737 618 620 554 340 554 268 619 236 619 264 503 238 500ZM272 592L315 554 288 553 288 502 277 502Z',
'M86 284H295V300H86Z M63 337H286V353H63Z M147 299H157V337H147Z M671 282H858V305H671Z M675 336H882V353H675Z M778 299H809V337H778Z M727 317H779V337H727Z M103 250L128 212 213 174 252 221 207 233 184 266 215 269 208 282 145 282 142 267 166 265 151 253Z'
]
const names=['圆月山峦椅','左扶手椅','右扶手椅','山水茶几','置物架']
let active=-1,tea=false,hoverTimer,leaveTimer,poured=false,msgTimer
function say(s,duration=3000){let a=$('output');a.hidden=false;a.textContent=s;clearTimeout(msgTimer);msgTimer=setTimeout(()=>a.hidden=true,duration)}
function clear(){if(active===4)$('output').hidden=true;clearTimeout(leaveTimer);clearTimeout(hoverTimer);if(active===3)delete parts[3].dataset.tapped;$('#invite').hidden=true;main.classList.remove('focus');all('.active').forEach(g=>g.classList.remove('active'));active=-1}
function focus(i){
 clearTimeout(leaveTimer);if(tea||active===i||modal.open)return;clear();active=i
 let a=parts[i];a.parentNode.append(a);a.classList.add('active');main.classList.add('focus')
 if(i===4)say('置物架　横向层板借窗景入室，留白容纳松影。')
 if(i===3)hoverTimer=setTimeout(()=>$('#invite').hidden=false,1900)
}
const parts=paths.map((d,i)=>{
 let c=svg($('defs'),'clipPath',{id:'cut'+i})
 svg(c,'path',{d,'clip-rule':'evenodd'})
 let g=svg($('#objects'),'g',{tabindex:0,role:'button','aria-label':names[i]})
 g.style.transformOrigin=['484px 337px','163px 490px','824px 490px','480px 510px','480px 283px'][i]
 g.style.setProperty('--zoom',[1.25,1.14,1.14,1.18,1.015][i]);g.style.setProperty('--move',[0,50,-50,0,0][i]+'px')
 let u=svg(g,'use',{href:'#original','clip-path':'url(#cut'+i+')','pointer-events':'none'})
 if(!reduce)u.animate([{opacity:0,translate:"0 9px"},{opacity:1,translate:"0 0"}],{duration:720,delay:550+i*175,fill:'backwards'})
 if(!i)svg(g,'circle',{cx:484,cy:336,r:98,class:'trace'})
 svg(g,'path',{d,fill:'transparent','fill-rule':'evenodd'})
 g.onpointerenter=e=>{if(e.pointerType==='mouse')focus(i)}
 g.onpointerleave=e=>{if(active===i&&e.pointerType==='mouse')leaveTimer=setTimeout(clear,450)}
 g.onfocus=()=>focus(i);g.onblur=()=>{if(active===i)leaveTimer=setTimeout(clear,300)}
 g.onclick=e=>{if(i===3&&e?.pointerType==='touch'&&!tea&&!g.dataset.tapped){
  focus(3);g.dataset.tapped='yes';clearTimeout(hoverTimer);invite.hidden=false;return}
 if(tea){endTea();return}if(i===4){focus(i);say('置物架　横向层板借窗景入室，留白容纳松影。');return}showModel(i)}
 g.onkeydown=e=>{if(e.key==='Enter')g.onclick()}
 return g
})
const wind=new Audio('pines.mp3'),pour=new Audio('tea.mp3')
wind.loop=true;wind.volume=.27;pour.volume=.5
let enabled=localStorage.mountainSound!=='off'
function audio(){
 if(document.hidden||!enabled){wind.pause();pour.pause()}else wind.play().catch(()=>{})
}
wind.onplaying=wind.onpause=()=>{$('#sound').classList.toggle('live',!wind.paused);$('#sound').title=wind.paused?'打开环境音':'关闭环境音'}
$('#sound').onclick=()=>{enabled=wind.paused;localStorage.mountainSound=enabled?'on':'off';audio()}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#sound'))audio()});document.onvisibilitychange=audio;audio()
const invite=$('#invite')
invite.onpointerenter=()=>clearTimeout(leaveTimer)
invite.onpointerleave=()=>leaveTimer=setTimeout(clear,250)
invite.onclick=()=>{clear();tea=true;main.classList.add('served');say('轻点茶壶，斟一杯茶。',1900)}
function endTea(){clearTimeout(hoverTimer);$('#invite').hidden=true;tea=poured=false;main.classList.remove('served','pour');$('output').hidden=true;pour.pause();clearTimeout(teatime)}
let teatime
$('#service').onclick=e=>{
 if(!tea)return
 if(poured||!e.target.closest('#kettle')){endTea();return}
 poured=true;main.classList.add('pour');$('output').hidden=true
 $('#kettle').animate([{transform:'none'},{transform:'translate(5px,-38px) rotate(32deg)',offset:.19},{transform:'translate(5px,-38px) rotate(32deg)',offset:.79},{transform:'none'}],{duration:2500,easing:'ease-in-out'})
 if(enabled){pour.currentTime=0;pour.play().catch(()=>{})}
 teatime=setTimeout(()=>say('偷得浮生半日闲。',5500),2550)
}
let drift=0
main.onpointermove=e=>{
 drift=Math.max(-14,Math.min(14,drift+e.movementX*.4))
 let r=room.getBoundingClientRect(),x=(e.clientX-r.x)*960/r.width,y=(e.clientY-r.y)*645/r.height
 if(y<280&&x>300&&x<765&&!reduce&&!$('#branches').getAnimations().some(a=>a.id==='wind')){
 for(let a of [$('#shade'),$('#branches')])a.animate([{rotate:'0deg'},{rotate:'1.5deg'},{rotate:'-.9deg'},{rotate:'0deg'}],{duration:1300,id:'wind'})
 }
}
for(let j=0;j<8;j++){
 let g=svg($('#shade'),'g',{transform:'translate('+(360+j*48)+' '+(34+12*Math.sin(j))+') rotate('+(-28+j*9)+')'})
 for(let k=0;k<8;k++)svg(g,'ellipse',{cx:k*5,cy:k%2?6:-6,rx:3,ry:9,transform:'rotate('+(k%2?-38:38)+' '+k*5+' 0)'})
}
for(let j=0;j<16;j++){
 let x=288+j*25.6
 svg($('#bars'),'rect',{x,y:405,width:6,height:280})
 if(!reduce)svg($('#lattice'),'rect',{x,y:70,width:26,height:257,fill:'#332116'}).animate([{opacity:.87},{opacity:0}],{duration:460,delay:j*43,fill:'both'})
}
if(!reduce)$('#scene').animate([{opacity:.23,filter:'blur(7px)'},{opacity:.8,filter:'blur(3px)',offset:.44},{opacity:1,filter:'blur(0px)'}],{duration:2050})
if(!reduce)$('#beam').animate([{opacity:0},{opacity:.84},{opacity:0}],{delay:300,duration:1960,fill:'backwards'})
const range=$('input'),stops=[[6,114,146,174,.37,.84,-.79],[9,255,235,198,.16,.97,-1.15],[12,255,246,212,.11,1.13,.08],[16,255,212,135,0,1,.62],[18,220,106,26,.29,.83,1.26],[19,31,28,58,.52,.65,1.63]]
function clock(v){
 let t=v/60,i=stops.findIndex(a=>a[0]>=t);i=Math.max(i,1)
 let a=stops[i-1],b=stops[i],f=(t-a[0])/(b[0]-a[0]),[,r,g,blue,o,light,s]=a.map((n,k)=>n+(b[k]-n)*f)
 range.value=v;$('time').textContent=[Math.floor(t),v%60].map(j=>String(j).padStart(2,'0')).join(':')
 all('[data-t]').forEach(a=>a.classList.toggle('on',Number(a.dataset.t)===t))
 $('#tone').setAttribute('fill','rgb('+[r,g,blue].map(Math.round)+')');$('#tone').style.opacity=o
 $('#lamps').style.opacity=Math.max(0,t-17)*.4
 $('#scene').style.setProperty('--b',light)
 for(let [k,part] of parts.entries())part.firstChild.style.filter='brightness('+(light*(1-o*.34))+') sepia('+o*.52+')'
 $('#bars').setAttribute('transform','translate(0 405) skewX('+Math.atan(s)*57.2958+') scale(1 '+(.18+.61*Math.abs(s))+') translate(0 -405)')
 $('#bars').style.opacity=Math.min(.22,Math.abs(t-16)*.072)*(t>18?19-t:1)
 $('#baseShadows').setAttribute('transform','translate('+(s*28)+' 515) scale(1 '+(.25+.8*Math.abs(s))+') translate(0 -515)')
 $('#baseShadows').style.opacity=Math.min(.23,Math.abs(t-16)*.08)
 $('#beam').style.opacity=Math.min(.27,Math.abs(t-16)*.035)
 $('#beam').setAttribute('transform','translate(480 0) skewX('+Math.atan(s-.62)*36+') translate(-480 0)')
}
let frame
function moveTime(dest,duration){cancelAnimationFrame(frame);let start=performance.now(),from=+range.value
 function step(now){let a=Math.min(1,(now-start)/duration);clock(Math.round(from+(dest-from)*a*a*(3-2*a)));if(a<1)frame=requestAnimationFrame(step);else $('#light').textContent='光影流转'}
 frame=requestAnimationFrame(step)}
all('[data-t]').forEach(b=>b.onclick=()=>moveTime(+b.dataset.t*60,950))
range.oninput=()=>{cancelAnimationFrame(frame);clock(+range.value);$('#light').textContent='光影流转'}
$('#light').onclick=()=>{if($('#light').textContent==='暂停流转'){range.oninput();return}clock(360);moveTime(1140,21000);$('#light').textContent='暂停流转'}
clock(960)
const steam=[0,1,2].map(()=>svg($('#steam'),'path',{}))
for(let i=0;i<51&&!reduce;i++){
 let a=svg($('#dust'),'circle',{cx:110+Math.random()*635,cy:35+Math.random()*375,r:.4+Math.random()})
 a.animate([{opacity:0,transform:'translate(0,0)'},{opacity:.73,offset:.4},{opacity:0,transform:'translate(22px,-43px)'}],{duration:6000+Math.random()*8000,delay:-Math.random()*13000,iterations:Infinity})
}
function vapor(t){
 if(tea)steam.forEach((a,i)=>{let dx=Math.sin(t*.003+i)*6+drift,y=30+Math.cos(t*.002+i*2)*7;a.setAttribute('d','M'+(32+4*i)+' -7 q'+dx+' -9 0 -16 t'+dx+' -'+y);a.style.opacity=.29+Math.sin(t*.003+i)*.14})
 drift*=.945;requestAnimationFrame(vapor)}
vapor(0)
document.addEventListener('pointerdown',e=>{if(tea&&!e.target.closest('#service,#invite,#objects'))endTea();if(!e.target.closest('#objects,#invite')&&active>=0)clear()})
let model
function hide(){model?.dispose();model=null;panel.onwheel=null;panel.replaceChildren()}
function openPanel(html){clear();endTea();hide();panel.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
$('.close').onclick=()=>modal.close()
modal.onclose=hide
modal.onclick=e=>{if(e.target===modal)modal.close()}
function showModel(i=0){
 openPanel('<h2>'+names[i]+'</h2><div class="desc">拖动旋转　·　滚轮或双指缩放　·　触碰部件查看细节</div><div class="tools" id="choose"></div><canvas id="model"></canvas><div class="caption"></div><div class="tools"><button id="split">结构探索</button><button id="spin">暂停旋转</button><button id="reset">复位</button></div><p class="desc">根据单张效果图重建的概念模型。背面、支撑和材质为造型推演，未定义具体连接工艺。</p>')
 names.slice(0,4).forEach((s,j)=>{const b=document.createElement('button');b.textContent=s;b.classList.toggle('on',i===j);b.onclick=()=>showModel(j);$('#choose').append(b)})
 $('.caption').textContent=['圆月环抱层山，坐垫在明暗之间形成一道水平线。','弧形扶手与山形靠背相接。','弧形扶手与山形靠背相接。','深浅两种饰面沿流水曲线交汇。'][i]
 try{model=window.furniture(i,$('#model'),$('.caption'))}catch(error){console.error(error);$('.caption').textContent='请启用浏览器硬件加速以查看三维模型。';return}
 $('#split').onclick=e=>e.target.textContent=model.split()?'重新组合':'结构探索'
 $('#reset').onclick=()=>{model.reset();$('#split').textContent='结构探索'};$('#spin').onclick=e=>e.target.textContent=model.auto()?'暂停旋转':'自动旋转'
}
$('#look').onclick=()=>showModel()
$('#idea').onclick=()=>{
 openPanel(`<h2>山月入座</h2><div class="desc">Mountains and Moonlight　 /　东方山水意象家具设计</div>
 <article><p>从东方山水画中提取山峦、圆月与流水的形态语言，将自然意象转化为家具的结构与轮廓。以圆形构架勾勒月影，以层叠折线塑造远山，以流动曲线分割桌面。</p>
 <svg viewBox="0 0 660 208" class="diagram"><defs><linearGradient id="ink" x2="0" y2="1"><stop stop-color="#6a7a73"/><stop offset="1" stop-color="#e3e0cf"/></linearGradient></defs>
 <g stroke-linejoin="round" stroke-width="2.5" stroke="#77482c">
 <circle id="moon" cx="112" cy="88" r="60" fill="#efba72"/><path id="hill" fill="url(#ink)" />
 <g id="waves" fill="none" stroke="#727c73"></g>
 <g fill="none" id="lines"><path d="M45 99H179V108H45Z M57 99L96 65 135 99M93 99L130 76 166 99M63 108L54 150M162 108L170 150"/>
 <path d="M255 120H405V133H255Z M265 133V155M395 133V155 M312 120L359 80 398 120"/>
 <path d="M474 125L503 52H591L620 125Z M474 125V140H620V125M487 140V161M608 140V161"/></g></g>
 <g text-anchor="middle" font-size="16" fill="#503626"><text x="112" y="192">月 · 圆形构架</text><text x="330" y="192">山 · 层叠靠背</text><text x="547" y="192">水 · 桌面分割</text></g></svg>
 <input class="steps" type="range" aria-label="设计演变" min="0" max="100" value="0"><div class="desc">自然意象　　　　　　　　滚动或拖动，推演造型　　　　　　　　家具结构</div>
 <p>当光线穿过窗棂，山影与月形在空间中彼此呼应。家具承载着日常的坐卧与交谈，也为繁忙的生活留下一方可以静坐、观照与休憩的天地。</p></article>`)
 const slider=$('.steps')
 for(let j=-2;j<=2;j++)svg($('#waves'),'path',{d:'M551 52C483 81 508 110 565 125',transform:'translate('+j*14+',0)'})
 function morph(){
 let v=slider.value/100,z=Math.min(1,2*v),q=Math.max(0,2*v-1)
 $('#moon').style.fillOpacity=1-z;$('#moon').style.strokeWidth=1+5*q
 $('#hill').style.fillOpacity=1-z
 let path=''
 for(let n=0;n<=140;n++){let h=120-Math.min(n/60,(140-n)/80)*74
 path+=(n?'L':'M')+(260+n)+' '+(h+(1-z)*(Math.sin(n*.14)*11+Math.sin(n*.49)*4))}
 $('#hill').setAttribute('d',path)
 all('#waves path').forEach((p,i)=>{p.style.opacity=i===2?1:1-z;p.style.strokeWidth=2+4*q})
 all('#lines path').forEach(a=>{let len=a.getTotalLength();a.style.strokeDasharray=len;a.style.strokeDashoffset=len*(1-q)})}
 let manual=false;slider.oninput=()=>{manual=true;morph()}
 panel.onwheel=e=>{if(modal.scrollHeight>modal.clientHeight+5&&!e.target.closest('svg,input'))return;e.preventDefault();slider.value=+slider.value+e.deltaY*.11;slider.oninput()}
 let initial=performance.now();function anim(t){if(manual||!slider.isConnected)return;slider.value=reduce?100:(t-initial)/42;morph();if(+slider.value<100)requestAnimationFrame(anim)}requestAnimationFrame(anim)
}
document.addEventListener('keydown',e=>{
 if(modal.open||e.target.tagName==='INPUT')return
 if(e.key==='Escape'){if(tea)endTea();else $('header a').click()}
 if(e.key==='ArrowLeft')$('.links a').click();if(e.key==='ArrowRight')$('.links a:last-child').click()
})
