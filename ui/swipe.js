// A shelf held with the mouse goes along with it, as under a finger, runs out by itself and stops at a card. A finger does that without help.
let Swipe=null,swiped=0
const swipeTo=(s,x)=>{const R=s._round?.(),max=s.scrollWidth-s.clientWidth;let by=0;if(R){while(x+by<0)by+=R;while(x+by>max)by-=R}s.scrollLeft=x+by;return by}
addEventListener('pointerdown',e=>{Swipe=null;if(e.pointerType!=='mouse'||e.button)return;const s=e.target.closest?.('.shelf');if(!s||s.scrollWidth<s.clientWidth+5)return;cancelAnimationFrame(s._go);Swipe={s,x:e.clientX,from:s.scrollLeft,t:performance.now(),l:[[e.clientX,performance.now()]],on:s.style.scrollSnapType==='none'}},true)
addEventListener('pointermove',e=>{const w=Swipe;if(!w)return;if(!(e.buttons&1))return swipeEnd();const d=e.clientX-w.x;if(!w.on){if(Math.abs(d)<7)return;w.on=true;w.s.classList.add('swipe');w.s.style.scrollSnapType='none'}
 w.from+=swipeTo(w.s,w.from-d);const n=performance.now();w.l.push([e.clientX,n]);while(w.l.length>2&&n-w.l[0][1]>90)w.l.shift()},true)
function swipeEnd(){const w=Swipe;Swipe=null;if(!w?.on)return;swiped=performance.now();const s=w.s,[a,b]=[w.l[0],w.l.at(-1)],still=performance.now()-b[1]>70,v=still||b[1]===a[1]?0:held((a[0]-b[0])/(b[1]-a[1]),-4,4),pad=parseFloat(getComputedStyle(s).paddingLeft)||0,max=s.scrollWidth-s.clientWidth,R=s._round?.(),goal=s.scrollLeft+v*300
 // it stops where a card begins
 let to=goal,best=1/0;for(const c of s.children)for(const k of R?[-R,0,R]:[0]){const y=c.offsetLeft-s.children[0].offsetLeft+k,x=R?y:Math.min(y,max),far=Math.abs(x-goal)+(v&&(x-s.scrollLeft)*v<0?1e4:0);if(far<best){best=far;to=x}}if(!R)to=held(to,0,max)
 const end=()=>{s.classList.remove('swipe');s.style.scrollSnapType='';ends(s)};if(calm){swipeTo(s,to);return end()}
 let from=s.scrollLeft,t0=0;const way=to-from,ms=held(Math.abs(way)*1.1,180,720),f=n=>{t0||=n;const q=Math.min(1,(n-t0)/ms);from+=swipeTo(s,from+way*(1-(1-q)**3));if(q<1)s._go=requestAnimationFrame(f);else end()};s._go=requestAnimationFrame(f)}
addEventListener('pointerup',swipeEnd,true);addEventListener('blur',swipeEnd)
// The end of a swipe is no press. A song is picked up for a playlist when it is held still for a moment first.
addEventListener('click',e=>{if(performance.now()-swiped<60){e.preventDefault();e.stopImmediatePropagation()}},true)
addEventListener('dragstart',e=>{const w=Swipe;if(!w)return;if(e.target.closest?.('.row[data-song]')&&!w.on&&performance.now()-w.t>300)Swipe=null;else{e.preventDefault();e.stopImmediatePropagation()}},true)
