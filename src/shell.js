// The page inside its own window: moving it by the empty places, and the keys a window has.
;(()=>{document.body.classList.add('app');window.samWide=w=>document.body.classList.toggle('wide',w);let at=null
const bar=e=>e.button===0&&!e.target.closest('button,input,a')&&(e.target.closest('header.top,.ftop,.mt,.lg,.qh')||e.target.closest('.wel')&&e.clientY<44)
document.addEventListener('mousedown',e=>{at=bar(e)?[e.clientX,e.clientY]:null});document.addEventListener('mousemove',e=>{if(at&&Math.hypot(e.clientX-at[0],e.clientY-at[1])>4){at=null;say2win('drag')}});document.addEventListener('mouseup',()=>at=null)
document.addEventListener('dblclick',e=>{if(bar(e)&&!e.target.closest('.mt'))say2win('max')})
document.addEventListener('keydown',e=>{if(e.key==='F11'){e.preventDefault();say2win('full')}if(e.ctrlKey&&e.key.toLowerCase()==='q'){e.preventDefault();A.quit()}})})()
