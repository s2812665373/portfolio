export const still=matchMedia('(prefers-reduced-motion:reduce)')
export function magnet(el,k=.28){
 if(!el)return
 el.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||still.matches)return
  const r=el.getBoundingClientRect()
  el.style.setProperty('--mx',(e.clientX-r.left-r.width/2)*k+'px')
  el.style.setProperty('--my',(e.clientY-r.top-r.height/2)*k+'px')
 })
 const release=()=>{el.style.setProperty('--mx','0px');el.style.setProperty('--my','0px')}
 el.addEventListener('pointerleave',release);el.addEventListener('pointercancel',release)
 el.classList.add('magnetic')
}
export function tilt(el,target=el,scale=1.08){
 let turn
 el.addEventListener('pointermove',e=>{
  if(still.matches||e.pointerType==='touch')return
  const a=el.getBoundingClientRect()
  const x=(e.clientX-a.left)/a.width-.5,y=(e.clientY-a.top)/a.height-.5
  turn?.cancel()
  target.style.transform='perspective(950px) rotateX('+(-y*13)+'deg) rotateY('+(x*14)+'deg) scale('+scale+')'
 })
 el.addEventListener('pointerleave',()=>{
  if(still.matches)return
  let state=getComputedStyle(target).transform
  target.style.transform=''
  turn=target.animate([{transform:state},{transform:'scale(.967) rotate(-.7deg)',offset:.35},{transform:'scale(1.014)',offset:.65},{transform:'none'}],{duration:620,easing:'ease-out'})
 })
}
