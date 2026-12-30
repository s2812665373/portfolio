const $=s=>document.querySelector(s), main=$('main'),[screenArt,fx]=document.querySelectorAll('canvas'),ctx=fx.getContext('2d'),art=new Image()
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const mask=document.createElement('canvas');mask.width=960;mask.height=1280
const m=mask.getContext('2d',{willReadFrequently:true});m.scale(2,2)
const paths=[
'M59 446 Q53 370 163 312 L206 295 478 370 480 463 Q444 595 312 628 Q130 600 78 505Z',
'M28 236 Q35 199 134 243 Q172 252 193 243 Q225 242 240 255 Q212 293 149 285 Q128 302 28 246Z',
'M386 140 Q392 85 480 86 L480 221 Q430 220 411 168Z',
'M121 492 Q124 425 226 436 L352 461 Q399 566 238 547 Q150 550 121 492Z',
'M88 586 Q81 547 124 553 Q143 515 203 546 Q299 523 263 594 Q235 639 141 620 Q84 618 88 586Z',
'M282 609 Q283 572 375 567 Q425 524 480 578 L480 640 319 640Z',
'M176 334 Q177 277 281 232 Q370 179 480 253 L480 397 Q410 475 335 472 Q190 466 176 408Z',
'M249 383 L256 366 Q240 332 275 354 L314 338 Q314 304 349 303 L365 277 376 275 Q378 244 406 259 Q425 283 398 294 L413 295 381 315 410 313 405 325 392 326 369 365 360 346 344 382 314 403 310 414 270 391Z',
'M128 121 L144 104 151 76 182 94 Q205 65 215 41 L234 64 256 56 254 92 305 103 295 115 327 136 293 163 319 182 299 191 311 208 277 215 283 241 Q240 237 220 201 Q198 237 170 212 Q156 184 170 161 Q137 166 128 121Z',
'M257 470 Q256 438 275 428 Q331 455 301 496 Q263 512 257 470Z',
'M340 58 Q346 26 376 41 Q404 72 375 84 Q346 91 340 58Z',
'M390 469 Q461 409 480 432 L480 464 Q464 517 422 546 L376 555Z'
].map(s=>new Path2D(s))
function paint(i){m.fillStyle='rgb('+((i+1)*20)+',0,0)';m.fill(paths[i])}
;[0,11,1,2,3,4,5,6,7,8,9,10].forEach(paint)
m.lineWidth=6;m.strokeStyle='black';m.stroke(new Path2D('M134 280L151 445 M356 460L368 571 M296 491L315 583'))
const field=m.getImageData(0,0,960,1280).data
// Keep R for precise hit testing. G/B encode moving silhouettes and their soft outer fringe.
m.clearRect(0,0,480,640)
m.lineJoin='round'
for(const i of [11,1,2,3,4,5,6,7,8,9,10]){
 for(let r=9;r>0;r--){
  m.lineWidth=r*2
  m.strokeStyle='rgb(0,'+((i+1)*20)+','+Math.round(255*(10-r)/10)+')'
  m.stroke(paths[i])
 }
 m.fillStyle='rgb(0,'+((i+1)*20)+',255)';m.fill(paths[i])
}
const atlas=m.getImageData(0,0,960,1280)
for(let i=0;i<field.length;i+=4){atlas.data[i]=field[i];atlas.data[i+3]=255}
m.putImageData(atlas,0,0)
function pick(x,y){return Math.round((field[4*(Math.floor(y*2)*960+Math.floor(x*2))]||0)/20)}
let night=0,target=0,x=240,y=320,px=240,py=320,t=0,near=false,kick=-10,leaf=0,fall=-10,landed=true,lastWave=-1,timer,toast=$('output'),waves=new Float32Array(24).fill(-80)
function wave(X,Y){waves.copyWithin(3,0,21);waves.set([X,Y,t]);lastWave=t}
function say(str,pos){clearTimeout(timer);toast.textContent=str;toast.style.top=pos+'%';toast.classList.add('show');timer=setTimeout(()=>toast.classList.remove('show'),2000)}
function girl(){say('嘘……她正在做一个关于夏天的梦。',33)}
function flower(){if(landed){fall=t;landed=false}}
$('.hit').onclick=flower;$('.hit+.hit').onclick=girl
const gl=screenArt.getContext('webgl',{alpha:false,antialias:false})
let draw
function setup(){
const program=gl.createProgram()
function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)}
shader(gl.VERTEX_SHADER,'attribute vec2 v; varying vec2 uv;void main(){uv=vec2(.5+.5*v.x,.5-.5*v.y);gl_Position=vec4(v,0.,1.);}')
shader(gl.FRAGMENT_SHADER,`precision highp float;
varying vec2 uv;
uniform sampler2D pic, ids;
uniform vec3 w[8];
uniform float T,N,F,K,L;
uniform vec2 P;
float zone(vec2 q){return floor(texture2D(ids,q).r*12.75+.5);}
void main(){
 vec2 sz=vec2(480.,640.), p=uv*sz;vec3 data=texture2D(ids,uv).rgb;float id=floor(data.g*12.75+.5);vec2 d=vec2(0.);
 float shade=0.,glow=0.;
 vec2 mouse=(P/vec2(240.,320.)-1.);
 float edge=smoothstep(0.,20.,min(min(p.x,480.-p.x),min(p.y,640.-p.y)));
 if(zone(uv)==1.){
  for(int i=0;i<8;i++){
   float age=T-w[i].z;
   if(age>=0.&&age<3.1){
    vec2 a=(p-w[i].xy)*vec2(1.,1.36);float r=length(a);
    float z=r+1.7*sin(p.x*.114+T)+1.4*cos(p.y*.14)-age*52.;
    float amp=exp(-z*z*.004-age*1.08)*smoothstep(0.,6.,r);
    d+=a/max(r,1.)*sin(z*.52)*amp*2.1;shade+=cos(z*.52)*amp*.105;
   }
  }
  if(zone(uv+d/sz)!=1.){d*=0.;shade=0.;}
 }
 if(id>1.){
  vec2 ripple=d;
  float phase=T*(.79+id*.054)+id*2.5;
  float depth=id==5.||id==6.||id==10.?2.8:id==7.||id==8.?1.65:1.;
  d=mouse*depth+vec2(sin(phase),cos(phase+p.x*.019)*.62);
  if(id==7.||id==8.)d=mouse*1.65+vec2(sin(T*.85)*.62,cos(T*.85)*.53);
  if(id==8.){
   d.y+=sin(T*1.65)*.92*exp(-dot(p-vec2(351.,303.),p-vec2(351.,303.))*.0011);
   d.x+=.52*sin(T*2.6+p.y*.16)*(1.-smoothstep(0.,16.,abs(p.y-265.))*smoothstep(0.,17.,abs(p.y-346.)));
  }else{
   if(id==L)d.y+=sin(K*13.)*exp(-K*2.65)*3.8*exp(-length(p-P)*.012);
   if(id==9.){d.x+=sin(F*26.)*exp(-F*3.8)*4.;glow=.28*smoothstep(.56,.78,texture2D(pic,uv).r);}
   shade+=.018*sin(phase+p.x*.026);
  }
  d=mix(ripple,d,data.b);
 }
 vec2 q=uv+d*edge/sz;

 vec3 c=texture2D(pic,q).rgb;
 float ray=exp(-pow(abs((p.x+p.y*.84-507.+sin(T*.47)*17.)*.012),2.));
 c+=vec3(1.,.79,.4)*ray*(.034+.013*sin(T*.72))*edge;
 float lum=dot(c,vec3(.3,.56,.14));
 vec3 moon=c*vec3(.39,.55,.82)+vec3(.045,.04,.17)+vec3(.08,.16,.26)*lum*lum;
 if(id==9.)moon+=vec3(.19,.03,.16)*(c.r+glow);
 if(zone(uv)==1.)moon+=vec3(.06,.11,.18)*ray;
 gl_FragColor=vec4(mix(c,moon,N)+shade,1.);
}`)
gl.linkProgram(program);gl.useProgram(program)
const loc=k=>gl.getUniformLocation(program,k)
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
const idx=gl.getAttribLocation(program,'v');gl.enableVertexAttribArray(idx);gl.vertexAttribPointer(idx,2,gl.FLOAT,false,0,0)
;[art,mask].forEach((a,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
for(const b of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,b,gl.CLAMP_TO_EDGE)
for(const b of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,b,i?gl.NEAREST:gl.LINEAR)
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,a);gl.uniform1i(loc(i?'ids':'pic'),i)})
const u=['T','N','F','K','L','P','w[0]'].map(loc)
draw=()=>{[reduce?0:t,night,t-fall,t-kick,leaf].forEach((v,i)=>gl.uniform1f(u[i],v));gl.uniform2f(u[5],px,py);gl.uniform3fv(u[6],waves);gl.drawArrays(gl.TRIANGLES,0,3)}
}
const info=gl?.getExtension('WEBGL_debug_renderer_info')
const soft=info&&/swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
function resize(){
 let w=Math.min(soft?480:1450,Math.ceil(main.clientWidth*devicePixelRatio)),h=Math.round(w*4/3)
 for(const a of [fx,screenArt]){a.width=w;a.height=h}
 gl?.viewport(0,0,w,h);ctx.setTransform(w/480,0,0,h/640,0,0)
}
addEventListener('resize',resize);resize()
let motes=Array.from({length:82},()=>({a:Math.random()*480,b:Math.random()*640,r:Math.random(),dx:0,dy:0}))
function aim(e){
 let r=main.getBoundingClientRect();x=(e.clientX-r.x)*480/r.width;y=(e.clientY-r.y)*640/r.height
 let id=pick(x,y);near=id===8;main.style.cursor=id===8||id===9?'pointer':'default'
 if(id===1&&t-lastWave>.21)wave(x,y)
 if(id>1&&id!==8&&id!==9&&(leaf!==id||t-kick>.7)){leaf=id;kick=t}
 for(let a of motes){let dx=(a.cx??a.a)-x,dy=(a.cy??a.b)-y;if(dx*dx+dy*dy<1350){a.dx=dx*1.24;a.dy=dy*1.24}}
 return id
}
main.onpointermove=aim
main.onpointerdown=e=>{const id=aim(e);if(id===8)girl();if(id===9)flower()}
main.onpointerleave=()=>{near=false;x=240;y=320}
function light(X,Y,r,alpha){
 ctx.globalAlpha=alpha;ctx.fillStyle=night>.5?'#e8ff96':'#ffdb88';ctx.shadowBlur=6;ctx.shadowColor=ctx.fillStyle;ctx.beginPath();ctx.arc(X,Y,r,0,7);ctx.fill()
}
function overlay(dt){
 ctx.clearRect(0,0,480,640);ctx.save();ctx.globalCompositeOperation='lighter'
 for(const a of motes){
 let z=a.r,phase=t*(.45+z)+a.a
 a.dx*=Math.exp(-dt*2);a.dy*=Math.exp(-dt*2)
 a.cx=a.a+Math.sin(phase)*(6+night*10);a.cy=(a.b+1280-t*(1+z)*2%640+Math.sin(phase*.7)*5)%640;light(a.cx+a.dx,a.cy+a.dy,(.35+z*z)*(1+night*.6),(.42+.33*Math.sin(phase*1.54))*(1-.35*night))
 }
 if(near)for(let i=0;i<9;i++)light(340+85*Math.sin(i*8+t*.42),323+58*Math.cos(i*8+t*.42)-25*Math.sin(i*8+t*.42),1.5,.55+.4*Math.sin(t*4+i))
 ctx.restore()
 let a=Math.min(1,(t-fall)/3.15)
 if(!landed){
 ctx.save();ctx.translate(167-74*a+35*Math.sin(a*9)*(1-a),149+288*a);ctx.rotate(a*7);ctx.scale(.45+.5*Math.abs(Math.cos(a*10)),1)
 ctx.beginPath();ctx.moveTo(0,-14);ctx.bezierCurveTo(-14,-5,-10,9,1,14);ctx.bezierCurveTo(11,3,9,-6,0,-14);ctx.clip();ctx.drawImage(art,645,380,106,166,-11,-16,22,32);ctx.restore()
 if(a>=1){landed=true;wave(93,437);say('一瓣落入水中，一梦藏进夏天。',73)}
 }
}
const tracks=['day','night'].map(s=>{const a=new Audio('lotus-'+s+'.mp3');a.volume=0;a.loop=true;return a})
let enabled=localStorage.lotusSound!=='off',leaving=false
const sound=$('#sound')
function music(){
 let allowed=enabled&&!document.hidden&&!leaving
 if(allowed)tracks.forEach(a=>a.play().catch(()=>{}))
 let live=allowed&&tracks.some(a=>!a.paused)
 sound.classList.toggle('live',live);sound.title=live?'关闭环境音':'开启环境音';sound.ariaLabel=sound.title
}
tracks.forEach(a=>{a.onplaying=()=>{sound.classList.add("live");sound.ariaLabel=sound.title="关闭环境音"};a.onpause=()=>{if(tracks.every(b=>b.paused))sound.classList.remove('live')}})
sound.onclick=()=>{enabled=!sound.classList.contains('live');localStorage.lotusSound=enabled?'on':'off';music()}
document.addEventListener('click',e=>{if(!e.target.closest('a,#sound')&&enabled)music()})
document.onvisibilitychange=()=>{if(document.hidden)tracks.forEach(a=>a.pause());else music()}
const switches=[...document.querySelectorAll('.modes button:not(#sound)')]
switches.forEach((b,i)=>b.onclick=()=>{target=i;document.body.classList.toggle('night',!!i);switches.forEach((a,j)=>a.ariaPressed=j===i)})
let prev=0,volume=0
function loop(now){
 requestAnimationFrame(loop)
 if(now-prev<24)return
 let dt=Math.min(.55,(now-prev)/1000);prev=now;t+=dt
 night+=Math.sign(target-night)*Math.min(dt/2,Math.abs(target-night))
 volume+=Math.sign((enabled&&!leaving?1:0)-volume)*Math.min(dt*(leaving?3.5:1.8),Math.abs((enabled&&!leaving?1:0)-volume))
 tracks.forEach((a,i)=>{a.volume=.31*volume*(i?night:1-night);if(!volume&&!a.paused)a.pause()})
 px+=(x-px)*(1-Math.exp(-dt*5));py+=(y-py)*(1-Math.exp(-dt*5))
 draw();overlay(dt)
}
art.onload=()=>{try{setup()}catch(e){console.warn(e);screenArt.hidden=true;draw=()=>main.style.filter='brightness('+(1-night*.42)+') hue-rotate('+night*215+'deg)'}
 requestAnimationFrame(loop);music()}
art.src='1.jpg'
let note=$('details')
if(matchMedia('(hover:hover)').matches){note.onpointerenter=()=>note.open=true;note.onpointerleave=()=>note.open=false;note.querySelector('summary').onclick=e=>{if(e.detail)e.preventDefault()}}
document.onclick=e=>{if(!note.contains(e.target))note.open=false}
const nav=[...document.querySelectorAll('a')]
nav.forEach(a=>a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();if(leaving)return;leaving=true;document.body.animate([{opacity:1},{opacity:0}],350);setTimeout(()=>location.assign(a.href),325)})
window.onpageshow=e=>{if(e.persisted){leaving=false;music()}}
window.onkeydown=e=>{if(e.key==='Escape'&&note.open)note.open=false;else if(['Escape','ArrowLeft','ArrowRight'].includes(e.key))nav[['Escape','ArrowLeft','ArrowRight'].indexOf(e.key)].click()}
