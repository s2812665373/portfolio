const $=q=>document.querySelector(q),main=$('main'),d=$('dialog'),sec=$('section'),pad=i=>String(i).padStart(2,'0'),url=(id,n=1)=>'#'+id+'-'+n
let timers=[],dispose,stage,base,art,id,n,count,t,tools,out,ratio,fig
const later=(f,ms)=>timers.push(setTimeout(f,ms)),loop=(f,ms)=>timers.push(setInterval(f,ms))
function add(p,tag,cls='',str=''){let e=document.createElement(tag);e.className=cls;e.innerHTML=str;p.append(e);return e}
function btn(title,fn,p=tools){let b=add(p,'button','',title);b.onclick=()=>fn(b);return b}
function range(name,min,max,v,fn,p=tools){let l=add(p,'label','',name+' <b></b><input type="range" min="'+min+'" max="'+max+'" value="'+v+'">'),i=l.lastChild;i.oninput=()=>{l.firstElementChild.textContent=i.value;fn(+i.value)};i.oninput();return i}
function say(s){out.textContent=s;stage.querySelector('.caption')?.remove();let c=add(stage,'span','caption',s);later(()=>c.remove(),3200)}
function pop(){dispose?.();dispose=null;sec.replaceChildren();if(!d.open)d.showModal();return sec}
$('#close').onclick=()=>d.close();d.onclose=()=>{dispose?.();dispose=null;sec.replaceChildren()};d.onclick=e=>{if(e.target===d)d.close()}
function full(src=art){let img=add(pop(),'img');img.src=src;img.onclick=()=>img.classList.toggle('big')}
function pos(e,[x,y,w,h]){Object.assign(e.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});return e}
function crop(e,src,[x,y,w,h]){e.style.backgroundImage='url("'+src+'")';e.style.backgroundSize=10000/w+'% '+10000/h+'%';e.style.backgroundPosition=(x/(100-w||1)*100)+'% '+(y/(100-h||1)*100)+'%';return e}
function zoom(r,src=art){let im=new Image;im.onload=()=>{let a=im.width*r[2]/im.height/r[3],p=add(pop(),'div');p.style.cssText='width:min(88vw,'+a*83+'vh);aspect-ratio:'+a;crop(p,src,r)};im.src=src}
function hit(r,name,fn,copy=false){let b=pos(add(stage,'button','hit'),r);b.title=b.ariaLabel=name;if(copy)crop(add(b,'span','piece'),art,r);b.onclick=()=>fn?fn(b):zoom(r);return b}
function dot(x,y,name,fn){let b=hit([x,y,1,1],name,fn||(()=>say(name)));b.classList.add('dot');return b}
function sparks(x,y,char='✦',num=9){for(let i=0;i<num;i++){let a=pos(add(stage,'i','spark',char),[x,y,2,2]);a.style.setProperty('--dx',Math.random()*190-95+'px');a.style.animationDelay=Math.random()*.7+'s';later(()=>a.remove(),3500)}}
function ripples(y,limit=100){let last=0;stage.onpointermove=e=>{let r=stage.getBoundingClientRect(),v=(e.clientY-r.top)*100/r.height;if((e.clientX-r.left)*100/r.width<limit&&v>y&&Date.now()-last>130){last=Date.now();let a=pos(add(stage,'i','drop'),[(e.clientX-r.left)*100/r.width,v,5,1.8]);later(()=>a.remove(),1900)}}}
function show(src,r){art=src;let im=new Image,box=stage;im.onload=()=>{if(stage!==box)return;ratio=im.width/im.height*(r?r[2]/r[3]:1);fit();crop(base,src,r||[0,0,100,100])};im.src=src}
function fit(){if(!stage||stage===fig||!ratio)return;let w=Math.min(fig.clientWidth,fig.clientHeight*ratio);stage.style.width=w+'px';stage.style.height=w/ratio+'px'}
window.onresize=fit
function layout(src,title,en,desc,r){document.title=title+' · 嘉 House';main.innerHTML='<figure><div class="stage"><div class="base"></div></div></figure><article><small>'+t+'　/　'+en+'</small><h1>'+title+'</h1><p>'+desc+'</p><div class="tools"></div><output aria-live="polite"></output></article>';fig=$('figure');stage=$('.stage');base=$('.base');tools=$('.tools');out=$('output');show(src,r);main.getAnimations().forEach(a=>a.cancel());main.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:540})}
const palette=['#d69379','#eac752','#49825b','#416996','#c28dac']
function paper(yao){
let i=yao?n:n+4
let info=[
['瑶香寻时','YAO INCENSE','转动刻度，给一缕香气留一点时间。五组瑶绣纹样沿圆筒展开，分别呼应五种机身配色。'],
['从纹样到器物','FORM & PATTERN','从八角纹的聚合与扩散出发，把平面纹样环绕在计时器上。点击图版，查看纹样、结构与材质。'],
['山野入香','BOTANICAL NOTES','将瑶浴中的草木记忆转化为日常香气。沿图中的线索，阅读植物、香型与生活习俗之间的联系。'],
['一刻，留给自己','RITUAL','取下玻璃罩，滴香、旋转、按下。让香气和一段专注的时间一起开始。'],
['藏达糖糖','ZANGDA CANDY','把藏地的节日、山川和日常装进一只口袋。三种底色让同一组包装在货架上也能被快速辨认。'],
['一方风景','ILLUSTRATION','从人物服饰到流动的山形，画面以连续的曲线串起三组场景。选择单幅插画查看细节。'],
['从画面到包装','PACKAGING','把插画延伸到包装的转角，保留画面中心的识别区。对照展开图，查看图案如何从正面延续至侧面。']]
if(yao&&n===5)return booth()
layout('b-0'+i+'.jpg',...info[i-1]);fig.style.background='#fff'
let rects=[[],Array.from({length:5},(_,j)=>[31+j*13.1,22,12.8,59]),[[4,65,30,32],[38,2,22,41],[62,19,35,45],[39,66,58,31]],[[0,0,48,100],[50,15,48,30],[50,50,48,46]],[[57,4,20,29],[78,4,20,29],[57,34,20,29],[78,34,20,29],[2,65,54,31],[57,66,42,31]],Array.from({length:3},(_,j)=>[31+j*15.8,18,15,41]).map((a,j)=>[31+j*23.5,18,19.5,41]),...[6,7].map(k=>[...[0,1,2].map(j=>[4+j*31.8,3,30.6,44]),[3,52,94,44]])][i]
rects.forEach((r,j)=>{let a=hit(r,'查看细节 '+(j+1),null,true);a.firstChild.style.transformOrigin=(r[0]<5?'left':r[0]+r[2]>95?'right':'center')+' '+(r[1]<5?'top':r[1]+r[3]>94?'bottom':'center');a.style.transformOrigin='center';a.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{delay:135*j,duration:700,fill:'backwards'});if(i===1){let b=btn(['杏桃','藤黄','松绿','靛蓝','丁香'][j],()=>zoom(r));b.style.borderColor=palette[j]}})
if(i===4){let fog=[];[[67,16],[88,17],[67,45],[89,46]].forEach(([x,y])=>fog.push(pos(add(stage,'i','smoke'),[x,y,5,10])));let minutes=15;range('计时 · 分钟',1,60,minutes,v=>minutes=v);let end;let startTimer=btn('开始计时',b=>{if(end){end=0;b.textContent='开始计时';out.textContent='';return}end=Date.now()+minutes*60000;b.textContent='停止计时'});loop(()=>{if(end){let left=Math.ceil((end-Date.now())/1000);out.textContent=pad(Math.floor(left/60))+':'+pad(left%60);if(left<=0){end=0;startTimer.textContent='开始计时';say('这一刻，刚刚好。')}}},500)}
if(i===2||i===1)btn('旋转计时器',()=>model('timer'))
if(i>=5)btn('查看包装立体示意',()=>model('box'))
btn('全页细读 ↗',()=>full())
}
function booth(){
layout('b-01.jpg','五色香屿','EXHIBITION CONCEPT','新增概念设计 · 让五扇织纹屏风围合出试香台。先从颜色选香，再拿起试香卡，最后把同一纹样的香囊或手提袋带走。')
fig.style.background='linear-gradient(#fff,#e2edf0)';stage.remove();stage=fig;ratio=0;let m=add(fig,'div');m.style.cssText='position:absolute;inset:0';let load=()=>model('booth',m);load()
btn('展台全景',load);['试香卡','随身香囊','织纹手提袋'].forEach((s,j)=>btn(s,()=>model(['card','pouch','bag'][j],m)));out.textContent='拖动旋转 · 滚轮缩放'
}
let kill
async function model(kind,container){
if(!container){let p=pop();container=add(p,'div','model');let bar=add(p,'div','tools');add(bar,'span','','概念模型　拖动旋转 · 滚轮缩放');btn('分层 / 复原',()=>container.explode?.(),bar);btn('白模 / 原色',()=>container.white?.(),bar);btn('线框',()=>container.wire?.(),bar);if(kind==='fire')range('参与人数',0,4,2,v=>container.people?.(v),bar)}
else kill?.()
container.textContent='正在布置展台…'
if(!window.makeScene)await new Promise(ok=>{let s=add(document.body,'script');s.src='objects.js';s.onload=ok})
if(!container.isConnected)return
container.replaceChildren();try{let stop=window.makeScene(kind,container);if(sec.contains(container))dispose=stop;else kill=stop}catch{container.textContent='请开启浏览器硬件加速以查看三维模型'}
}
function night(){btn('日间 / 夜晚',()=>stage.classList.toggle('night'))}
function explore(){
let im=id+'.jpg'
if(id===1){
layout(im,'碗莲入梦','LOTUS DREAM','一片莲叶刚好托住一个梦。划过水面，点一点花瓣，或听听梦里的人在想什么。');ripples(43);night();dot(51,22,'花开',()=>sparks(51,30,'❀'));dot(80,47,'梦话',()=>say('嘘，等下一朵莲花醒来。'));base.animate([{scale:'1.01'},{scale:'1.045'}],{duration:7600,iterations:Infinity,direction:'alternate'})
}
if(id===2){
layout(im,'山月入座','FURNITURE','窗框借来一轮月，椅背接住远山的轮廓。沿着桌面的曲线，留一道水流经过的空隙。');range('窗外时刻 / 时',6,19,16,v=>base.style.filter='brightness('+(1.06-Math.abs(13-v)*.078)+') sepia('+Math.abs(v-13)*5+'%)');['月 · 圆景','山 · 座椅','水 · 茶几'].forEach((s,j)=>{let r=[[35,12,31,45],[0,46,31,45],[36,61,34,36]][j];hit(r,s,()=>model(['moon','seat','tea'][j]),true);btn(s,()=>model(['moon','seat','tea'][j]))});dot(50,66,'沏茶',()=>{sparks(50,65,'﹏');say('茶满了，坐一会儿吧。')})
}
if(id===3){
layout(im,'伸手，够到了夏天','A SUMMER REACH','风从树梢吹进来，光在指尖停了一下。把小叶子拖到她的手边。')
let l=dot(32,22,'拖动叶片',()=>{});l.className='hit';l.textContent='🍂';l.style.cssText+=';font-size:32px;touch-action:none;translate:-12px -20px';l.onpointerdown=e=>l.setPointerCapture(e.pointerId);l.onpointermove=e=>{if(!l.hasPointerCapture(e.pointerId))return;let r=stage.getBoundingClientRect(),x=100*(e.clientX-r.left)/r.width,y=100*(e.clientY-r.top)/r.height;pos(l,[x,y,5,5]);if(Math.hypot(x-59,y-32)<10){l.releasePointerCapture(e.pointerId);sparks(x,y);say('接住了，夏天的第一封信。')}};loop(()=>sparks(65,65,'·',3),1500);btn('让风吹来',()=>{base.animate([{filter:'brightness(1)'},{filter:'brightness(1.3)'},{filter:'none'}],2400);sparks(55,50,'❧')})
}
if(id===4){
layout(im,'未来已来','SPACE WALK','在宇航员的工作台里，找到五件藏起来的星际装备。');let found=new Set;[[66,22,'宇航员'],[17,46,'导航轮'],[19,80,'飞船'],[85,15,'行星'],[86,69,'熊猫发夹']].forEach(([x,y,s])=>dot(x,y,s,b=>{found.add(s);b.textContent='✓';b.style.background='#ffd567';sparks(x,y);say(found.size===5?'发射准备完成！':s+'　'+found.size+' / 5')}))}
if(id===5){
layout(im,'咕噜邮差','CHARACTER STUDY','从一根线开始，给信使加上明暗，再穿上暖黄色的制服。拖动滑杆查看三个阶段。')
let trio=[[0,0,34,100],[34,0,33,100],[67,0,33,100]];trio.forEach((r,j)=>hit(r,'查看角色',()=>zoom(r),true));btn('创作过程',()=>{let p=add(pop(),'div','card'),a=add(p,'div');a.style.cssText='position:relative;aspect-ratio:1.1';let layers=[1,2,0].map(j=>crop(add(a,'div','piece'),im,trio[j]));range('线稿 → 明暗 → 上色',0,100,50,v=>{layers[1].style.opacity=Math.min(v/50,1);layers[2].style.opacity=Math.max(0,v/50-1)},p);range('换色',0,360,0,v=>layers[2].style.filter='hue-rotate('+v+'deg)',p)});btn('邮差档案',()=>{add(pop(),'div','card','<small>POSTMAN 05</small><h2>咕噜邮差</h2>制服色　向日葵黄<br>随身物　蓝色邮包<br>任务　把没来得及说的话送到。')});btn('收信',()=>{sparks(30,64,'✉');say('有一封寄给明天的信。')})
}
if(id===6)campus()
if(id===7){
layout(im,'晴雾 · 共生','ROOFTOP GARDEN','屋顶花园的天气由你决定。找到五处花丛，浇水后收下一张自己的花园明信片。');let flowers=new Set;['晴','雾','雨','夜'].forEach((s,j)=>btn(s,()=>{stage.className='stage '+['','mist','mist','night'][j];stage.querySelectorAll('.rain').forEach(a=>a.remove());if(j===2)for(let k=0;k<52;k++){let a=pos(add(stage,'i','rain'),[Math.random()*100,0,.1,6]);a.style.background='#fffd';a.animate([{translate:'0 -60px'},{translate:'-60px 600px'}],{duration:1150,delay:-Math.random()*1150,iterations:Infinity})}}))
;[18,32,49,65,84].forEach((x,j)=>dot(x,70-j%2*8,'浇水',b=>{flowers.add(x);b.textContent='🌸';b.className='hit';b.style.fontSize='22px';sparks(x,65,'❀');out.textContent='已浇水 '+flowers.size+' / 5'}));dot(31,41,'对话',()=>say('今天的风，闻起来像薄荷。'));dot(68,37,'对话',()=>say('你看，蝴蝶也来了。'));let b=add(stage,'i','cover','🦋');b.animate([{translate:'15% 40%'},{translate:'75% 23%'}],{duration:9000,direction:'alternate',iterations:Infinity});btn('保存明信片',()=>post(im,'晴雾 · 共生',flowers))}
if(id===8)fire()
if(id===9)park()
if(id<8)btn('看原画 ↗',()=>full(im))
}
function post(src,name,flowers=[]){let img=new Image;img.onload=()=>{let c=document.createElement('canvas');c.width=1600;c.height=1600*img.height/img.width+130;let g=c.getContext('2d');g.fillStyle='#fffaf0';g.fillRect(0,0,c.width,c.height);g.drawImage(img,20,20,1560,c.height-150);g.font='38px serif';g.fillStyle='#433d30';for(let x of flowers)g.fillText('🌸',x*16,c.height*.5);g.fillText(name+'     /     SUN HAOJIA                                        06     PERSONAL EXPLORATION',38,c.height-49);let a=add(pop(),'a','cta','下载明信片 ↓');a.download=name+'.jpg';try{a.href=c.toDataURL('image/jpeg',.94);let i=add(sec,'img');i.src=a.href}catch{a.href=src;a.textContent='保存原图'}};img.src=src}
function campus(){
layout('6.jpg',['小桃之与小李之','四季表情簿','带走一段校园时光'][n-1],'CAMPUS IP','为天津师范大学第二课堂设计的校园形象。取意“桃李”，让两位小伙伴陪同学们走过从初遇到毕业的四季。')
fig.style.background='#fff5d8'
if(n===1){['小桃之','小李之'].forEach((s,j)=>{hit([[0,0,35,100],[68,0,32,100]][j],s,()=>say(j?'走呀，社团见！':'你好，新同学！'),true);btn(s+' · 学生证',()=>{let c=add(pop(),'div','card','<small>天津师范大学　/　第二课堂</small><h2>'+s+'</h2>');let a=crop(add(c,'div'),'6.jpg',j?[68,0,32,100]:[0,0,35,100]);a.style.cssText+=';aspect-ratio:.85;width:45%;margin:auto';add(c,'p','',j?'小李之 · 校园活动搭档':'小桃之 · 新生引路人')})})}
else{base.hidden=true;let deck=add(stage,'div');deck.style.cssText='position:absolute;inset:0;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:minmax(0,1fr);gap:2%';let words=n===2?'早安 加油 收到 比心 谢谢 好耶 冲鸭 辛苦啦 欢迎 晚安 一起去 毕业啦':'徽章 书签 校园卡 钥匙扣 手提袋 贴纸 杯垫 纪念票';words.split(' ').forEach((s,j)=>{let b=btn(s,()=>{say(s+'！');sparks(50,70,'✿')},deck);let a=crop(add(b,'div'),'6.jpg',j%2?[68,0,32,100]:[0,0,35,100]);a.style.cssText+=';height:70%;aspect-ratio:.85;margin:auto;border-radius:'+(['50%','2%','12%'][j%3])+';rotate:'+(j%3-1)*9+'deg;box-shadow:0 3px 12px #69451924';b.style.fontSize='clamp(9px,1.3vw,15px)';b.style.position='relative';if(n===2){a.style.backgroundSize='380% auto';a.style.backgroundPosition=j%2?'92% 8%':'5% 10%';a.style.borderRadius='50%';let tag=add(b,'span','','✦ ♥ ! ♡ ✿ ✧ ↗ ☀ ☆ ☾ ♪ ❀'.split(' ')[j]);tag.style.cssText='position:absolute;top:22%;right:18%;color:#b14832;font-size:1.4em';b.onpointerenter=()=>a.animate([{transform:'translateY(0)'},{transform:'translateY(-8%) rotate(8deg)'},{transform:'none'}],480)}else{a.className='gift g'+j;b.onclick=()=>{let c=add(pop(),'div','card','<small>天津师范大学　/　校园衍生品概念</small><h2>'+s+'</h2>');let copy=a.cloneNode();copy.style.height='32vh';c.append(copy);add(c,'p','',['把校色与人物组合成圆形徽章，别在书包上。','让小李之从书页上沿探出头来。','将桃李形象放在卡片正面，背面预留信息区。','让一颗小李子挂在钥匙旁。','把桃花色延伸到提带，与正面角色呼应。','随手贴在手帐里，记录第二课堂的一天。','以圆形杯垫为底，给图书馆的水杯留个位置。','为毕业季留下一张校园纪念票。'][j])}}});if(n===2)['春','夏','秋','冬'].forEach((s,j)=>btn(s,()=>{fig.style.background=['#ffdeda','#cde9c2','#ffe1a2','#d5eaf8'][j];sparks(40,90,['❀','☀','❧','❄'][j])}));else{out.textContent='校园衍生品概念索引';btn('毕业留念',()=>{for(let x=10;x<100;x+=15)sparks(x,78,'✦');say('毕业快乐，下一站见！')})}}
}
function fire(){
fig=null;let board='8.jpg'
if(n===1){
layout(board,'焱星屿辉','PUBLIC INSTALLATION','一根火柴是一颗星。点亮七束微光，让旧厂房前的广场成为能围坐、交谈的地方。',[18.1,0,63.6,25.4])
let lit=new Set;for(let j=0;j<7;j++)dot([31.9,34,36.4,38.7,41,42.9,44.6][j],[60.2,60.7,59.5,57.9,58.2,60,60.3][j],'点亮 '+(j+1),b=>{lit.add(j);b.style.cssText+=';background:#fff4bc;box-shadow:0 0 28px 13px #ffad32;animation:none';out.textContent='微光 '+lit.size+' / 7';if(lit.size===7){sparks(56,83,'✧',24);say('星火相聚，照亮此刻。')}})
btn('让星火扩散',()=>{for(let j=0;j<4;j++)later(()=>{let a=pos(add(stage,'i','drop'),[49,79,10,4]);a.style.borderColor='#ffbf51';later(()=>a.remove(),2000)},j*350)});btn('黄昏近景',()=>full('fire.jpg'));btn('多角度观察',()=>zoom([18,70.8,64,6.7]));night()
}else if(n===2){
layout(board,'从火柴到火焰','DESIGN PROCESS','提取点火、燃烧和聚拢的形态，将火柴转化成互动光源，让火焰的曲线延伸成座椅。',[18,25.4,64,23])
range('推演细节',0,100,0,v=>{base.style.transformOrigin=v+'% center';base.style.transform='scale('+(1+Math.sin(v/100*Math.PI)*.55)+')'});btn('场地与问题',()=>zoom([18,25.4,64,11]));btn('造型推演',()=>zoom([18,36,64,12]))
}else{
layout(board,'围坐在光里','LIGHT & PLAY','用概念模型查看火焰座椅、灯杆与地面光环的关系。改变参与人数，观察光环的响应。',[18,48,64,30]);btn('互动模型 ↗',()=>model('fire'));btn('构造细节',()=>zoom([18,78,64,22]))}
btn('完整展板 ↗',()=>full())
}
function park(){
if(n===1){layout('park-20.jpg','曲水拾境','NEIGHBORHOOD PARK','沿水而行，透过圆洞看树影和远处的光。转弯时，廊下的阴影把脚步留在了水边。',[0,13,100,87]);night();ripples(65,30);btn('穿过月洞门',()=>location.hash=url(9,2))}
if(n===2){layout('park-18.jpg','一条路，七种停留','SITE PLAN','沿园路查看七个功能区。在动静交替的节点，观察水体、树荫和停留空间之间的关系。',[41.5,18,51.5,65.5])
let zones='入口集散区 生态景观区 休闲漫步区 儿童活动场地 运动区 静谧休息区 社交互动区'.split(' '),all=[];zones.forEach((s,j)=>{let [x,y]=[[53,93],[22,47],[71,18],[70,41],[83,69],[30,79],[44,30]][j];let pick=()=>{all.forEach(([a,b],k)=>{a.style.scale=k===j?1.6:1;b.classList.toggle('active',k===j)});say(s)};let a=dot(x,y,s,pick),b=btn(s,pick);b.onpointerenter=pick;all.push([a,b])});btn('设计推演',()=>full('park-17.jpg'));btn('空间示意',()=>model('park'));btn('核对原图',()=>full())}
if(n===3){
let views=[[19,63,5,33,29],[23,0,0,49,49],[25,22,0,48,49],[26,3,24,45,54],[27,53,52,46,42]],names=['廊下','借景','框景','林荫','漫步'];let j=0,running=false
layout('park-19.jpg','在转角停一停','PARK WALK','沿着廊架、景窗与树阵走一圈。开启自动游园，每处停留六秒。',views[0].slice(1));let select=k=>{j=k;let [no,...r]=views[k];show('park-'+no+'.jpg',r);base.animate([{opacity:.35},{opacity:1}],800);out.textContent=pad(k+1)+'　'+names[k]};names.forEach((s,k)=>btn(s,()=>select(k)));btn('自动游园',b=>{running=!running;b.textContent=running?'暂停':'自动游园'});loop(()=>{if(running&&!d.open)select((j+1)%5)},6000);btn('保存明信片',()=>post(art,'曲水拾境'));btn('放一只纸船',()=>{running=false;show('park-20.jpg',[0,13,100,87]);let boat=pos(add(stage,'i','', '<svg viewBox="0 0 100 55"><path fill="#faf9ee" d="M0 25L38 27L51 0L64 27L100 19L74 50H21Z"/><path fill="#c5c9c7" d="M0 25L74 50L100 19L52 32L51 0L38 27Z"/></svg>'),[0,74,5,6]);boat.animate([{translate:'0 0'},{translate:'350% 75%',opacity:0}],{duration:7000,fill:'forwards'});later(()=>boat.remove(),7100)})}
add(tools,'a','cta','原始图册 · 27 页 ↗').href='index.html#park'
}
function draw(){
if(/^#yao(?:-|$)/.test(location.hash)){location.replace('../book.html?v=32#'+(38+Math.min(5,Math.max(1,+location.hash.split('-')[1]||1))));return}
timers.forEach(clearTimeout);timers=[];kill?.();kill=null;if(d.open)d.close();let [key,num]=location.hash.slice(1).split('-');id=['yao','candy'].includes(key)?key:(+key>=1&&+key<=9?+key:1);let yao=id==='yao',can=id==='candy',chapter=yao?4:can?5:6
count=yao?5:can||[6,8,9].includes(id)?3:1;n=Math.max(1,Math.min(count,+num||1));t=chapter===6?'06.'+pad(id):pad(chapter)+' / '+pad(n);document.body.style.setProperty('--a',yao?'#426b6c':can?'#b14d1c':id===9?'#486a55':'#995420')
if(yao||can)paper(yao);else explore();document.body.classList.toggle('campus',id===6&&n>1);document.body.classList.toggle('ignite',id===8&&n===1)
let prev=n>1?url(id,n-1):yao?'../book.html?v=29#38':can?'../book.html?v=32#43':id===1?'index.html':url(id-1,[7,9].includes(id)?3:1),next=n<count?url(id,n+1):yao?'#candy':can?'index.html':id===9?'night.html?v=44':url(id+1)
$('footer').innerHTML='<a href="'+prev+'">←　'+(n>1?'上一页':'返回')+'</a><div><span>'+pad(n)+' / '+pad(count)+'</span>'+Array.from({length:count},(_,i)=>'<a aria-label="第'+(i+1)+'页" class="'+(i===n-1?'on':'')+'" href="'+url(id,i+1)+'"></a>').join('')+'</div><a href="'+next+'">'+(n<count?'下一页':yao?'藏达糖糖':can?'个人探索':id===9?'抱一盏秋夜':'下一件')+'　→</a>';window.scrollTo(0,0)
}
window.onhashchange=draw;window.onkeydown=e=>{if(d.open||e.target.tagName==='INPUT')return;if(e.key==='ArrowLeft')$('footer>a').click();if(e.key==='ArrowRight')$('footer>a:last-child').click()};draw()

let wheelAt=0,dy=0,lastEvent=0
window.addEventListener('wheel',e=>{
 if(id!=='candy'||d.open||e.ctrlKey||!e.deltaY)return
 if(document.documentElement.scrollHeight>innerHeight+2&&((e.deltaY>0&&scrollY+innerHeight<document.documentElement.scrollHeight-2)||(e.deltaY<0&&scrollY>1)))return
 const now=performance.now()
 if(now-lastEvent>180)dy=0
 lastEvent=now
 if(wheelAt&&now-wheelAt<740)return
 dy+=e.deltaY*(e.deltaMode?18:1)
 if(Math.abs(dy)<10)return
 wheelAt=now;document.querySelector(dy>0?'footer>a:last-child':'footer>a:first-child').click();dy=0
},{passive:true})
