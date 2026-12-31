// Everything that moves, with the numbers of the phone app (ui/Bars.kt, Pop.kt, Kit.kt, play/SongLine.kt …). Springs can be stopped and turned round at any moment.
const TURN=2*Math.PI,held=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),soft3=x=>{x=held(x);return x*x*(3-2*x)}
/** Android's FastOutSlowIn, as CSS and as a function. */
const FOSI='cubic-bezier(.4,0,.2,1)',fosi=x=>{let a=0,b=1;for(let k=0;k<14;k++){const t=(a+b)/2,v=3*(1-t)*(1-t)*t*.4+3*(1-t)*t*t*.2+t*t*t;v<x?a=t:b=t}const t=(a+b)/2;return 3*(1-t)*t*t+t*t*t}
const springs=new Set()
/** Moves s.x to [to]. [z] damping, [k] stiffness, as in Compose. The speed it has is kept when the goal changes. */
function spring(s,to,z,k,draw,o={}){s.v??=0;Object.assign(s,{to,z,k,draw,done:o.done,near:o.near||.2});if(calm){s.x=to;s.v=0;springs.delete(s);draw(to);s.done?.();return}
 if(!springs.has(s)){s.last=0;springs.add(s);if(springs.size===1)requestAnimationFrame(springing)}}
function springing(n){for(const s of [...springs]){const dt=Math.min(.04,s.last?(n-s.last)/1000:.008)/4;s.last=n;for(let k=0;k<4;k++){s.v+=(-s.k*(s.x-s.to)-2*s.z*Math.sqrt(s.k)*s.v)*dt;s.x+=s.v*dt}
  if(Math.abs(s.x-s.to)<s.near&&Math.abs(s.v)<s.near*12){s.x=s.to;s.v=0;springs.delete(s);s.draw(s.x);s.done?.()}else s.draw(s.x)}if(springs.size)requestAnimationFrame(springing)}
/** One run from 0 to 1 in [ms]; a slow picture is never jumped over. Gives back a stop. */
function run(ms,draw,done){if(calm){draw(1);done?.();return()=>{}}let had=0,last=0,on=true;const f=n=>{if(!on)return;had=Math.min(1,had+(last?Math.min(n-last,40)/ms:0));last=n;draw(had);had<1?requestAnimationFrame(f):done?.()};requestAnimationFrame(f);return()=>{on=false}}
/** The coloured place behind the chosen one of a row (.mk) glides to it, like in the phone's bars. */
function glide(root=document){for(const m of root.querySelectorAll('.mk')){const p=m.parentElement,o=p.querySelector(':scope>.on');if(!o||!o.offsetWidth){m.style.opacity=0;m._x?.forEach(s=>springs.delete(s));m._x=null;continue}m.style.opacity=1
 const to=[o.offsetLeft,o.offsetTop,o.offsetWidth,o.offsetHeight],z=+m.dataset.z||.82,k=+m.dataset.k||420;if(!m._x)m._x=to.map(x=>({x,v:0,to:x}));const put=()=>{const [x,y,w,h]=m._x.map(s=>s.x);m.style.transform=`translate(${x}px,${y}px)`;m.style.width=w+'px';m.style.height=h+'px'};put();to.forEach((t,i)=>{if(m._x[i].to!==t)spring(m._x[i],t,z,k,put)})}}
// ---- a new picture of a part without throwing the old one away: what stays, stays, so it can move
const nameOf=n=>n.nodeType===1?n.dataset.k||n.id||'':''
function same1(a,b){return a.nodeType===b.nodeType&&a.nodeName===b.nodeName&&nameOf(a)===nameOf(b)}
function sync(a,b){if(a.nodeType===3){if(a.data!==b.data)a.data=b.data;return}if(a.nodeName==='IMG'){if(a.getAttribute('src')!==b.getAttribute('src')){if(a.classList.contains('ok')&&a.parentElement?.classList.contains('pc')&&!a.parentElement.classList.contains('q4'))a.parentElement.style.backgroundImage=`url("${a.src}")`;a.classList.remove('ok','no');a.src=b.getAttribute('src')}return}if(a.nodeType!==1||a.hasAttribute('data-own')&&b.hasAttribute('data-own')&&a.dataset.own===b.dataset.own)return
 const same3=a._p&&a.dataset.paper===b.dataset.paper;for(const {name,value} of [...b.attributes])if(a.getAttribute(name)!==value&&!(same3&&name==='style'))a.setAttribute(name,value);for(const {name} of [...a.attributes])if(!b.hasAttribute(name)&&name!=='style'&&name!=='inert'&&!(a.nodeName==='CANVAS'&&/^(width|height)$/.test(name)))a.removeAttribute(name)
 if(a.nodeName==='CANVAS')return;if(a.nodeName==='INPUT'||a.nodeName==='TEXTAREA'){if(a!==document.activeElement&&a.value!==b.value)a.value=b.value;return}kids(a,b)}
function kids(a,b,at=a.firstChild,end=null){const new1=[...b.childNodes],names=a.childNodes.length>30?new Set(new1.map(nameOf)):null;for(const n of new1){while(names&&at&&at!==end&&nameOf(at)&&!names.has(nameOf(at))){const x=at.nextSibling;at.remove();at=x}let m=at===end?null:at;if(!m||!same1(m,n)){m=null;for(let x=at;x&&x!==end;x=x.nextSibling)if(same1(x,n)&&(nameOf(n)||!nameOf(x))){m=x;break}}
  if(m){if(m!==at)a.insertBefore(m,at);else at=at.nextSibling;sync(m,n)}else a.insertBefore(n,at)}while(at&&at!==end){const x=at.nextSibling;at.remove();at=x}}
function morph(el,html){const t=el.cloneNode(false);t.innerHTML=html;kids(el,t)}
/** The same page once more, part by part, CUT stands between them: a part whose text is as it was is not even looked at. Home has three thousand things in it; to compare them all for every answer
    from the net held a slow computer for a third of a second, in the middle of whatever moved. True when something was new. */
/** That a picture was seen before is only a word for the moment it is made: it is no reason to renew the part. */
const CUT='<!--9-->',seen9=h=>h.replaceAll(' class="ok" decoding="sync"','')
function morphParts(e,l){const was=e._l,rest=e._rest;e._l=l.map(seen9);e._rest=null;if(rest||was?.length!==l.length){morph(e,l.join(CUT));return true}
 let any=false,at=e.firstChild;l.forEach((h,k)=>{let end=at;while(end&&end.nodeType!==8)end=end.nextSibling;if(e._l[k]!==was[k]){any=true;const t=e.cloneNode(false);t.innerHTML=h;kids(e,t,at,end)}at=end&&end.nextSibling});return any}
/** Things that change their place in a grid go there instead of jumping, and new ones come in. */
function regrid(box,change){if(calm)return change();const was=new Map(),room=box.getBoundingClientRect(),seen=r=>r.bottom>room.top-200&&r.top<room.bottom+200;for(const c of box.children)if(c.dataset.k){const r=c.getBoundingClientRect();if(seen(r))was.set(c.dataset.k,r)}change();let late=0
 for(const c of box.children){if(!c.dataset.k)continue;const r=c.getBoundingClientRect();if(!seen(r))continue;const w=was.get(c.dataset.k);if(!w)c.animate([{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'none'}],{duration:240,delay:Math.min(late++,6)*35,easing:FOSI,fill:'backwards'});else if(Math.abs(w.left-r.left)+Math.abs(w.top-r.top)>1)c.animate([{transform:`translate(${w.left-r.left}px,${w.top-r.top}px)`},{transform:'none'}],{duration:340,easing:FOSI})}}
// ---- small bursts that lie over everything (ui/Pop.kt)
const heartPath=new Path2D('M0 .9C-1.5-.15-.95-1.05-.42-.95C-.15-.9 0-.65 0-.5C0-.65.15-.9.42-.95C.95-1.05 1.5-.15 0 .9Z'),HEARTD='M24 34.4C6.8 22.3 13.1 12.9 19.2 14.1C22.3 14.7 24 17.5 24 19.3C24 17.5 25.7 14.7 28.8 14.1C34.9 12.9 41.3 22.3 24 34.4Z'
const drawHeart=(g,x,y,s,turn,c)=>{g.save();g.translate(x,y);g.rotate(turn*TURN/360);g.scale(s,s);g.fillStyle=c;g.fill(heartPath);g.restore()}
const drawNote=(g,x,y,s,turn,c)=>{g.save();g.translate(x,y);g.rotate(turn*TURN/360);g.fillStyle=g.strokeStyle=c;g.beginPath();g.ellipse(-s*.275,s*.7,s*.475,s*.35,0,0,TURN);g.fill();g.lineCap='round';g.lineWidth=s*.17;g.beginPath();g.moveTo(s*.12,s*.65);g.lineTo(s*.12,-s);g.stroke();g.lineWidth=s*.24;g.beginPath();g.moveTo(s*.12,-s);g.lineTo(s*.75,-s*.45);g.stroke();g.restore()}
const BRIGHT=['#ffc94d','#7ce3ff','#ff8ab8','#b79bff','#8be3a4'],shots=[];let fx
function layer(){if(!fx){fx=document.createElement('canvas');fx.className='fx';fx.setAttribute('aria-hidden','true')}if(!fx.isConnected)document.body.append(fx);const d=Math.min(2,devicePixelRatio||1),w=Math.round(innerWidth*d),h=Math.round(innerHeight*d);if(fx.width!==w||fx.height!==h){fx.width=w;fx.height=h}const g=fx.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,innerWidth,innerHeight);return g}
function shoot(long,draw){if(calm||shots.length>5)return;shots.push({b:0,long,draw});if(shots.length===1){let last=0;const f=n=>{const g=layer(),dt=last?Math.min(40,n-last):0;last=n;for(const s of [...shots]){s.b+=dt;if(s.b>=s.long){shots.splice(shots.indexOf(s),1);continue}g.save();s.draw(g,s.b/s.long,s.b/1000);g.restore()}shots.length?requestAnimationFrame(f):fx.remove()};requestAnimationFrame(f)}}
const bits=(many,size,cols,up)=>Array.from({length:many},(_,i)=>({a:up?-Math.PI*(.28+.24*Math.random()):(i+Math.random())/many*TURN,v:.45+.75*Math.random(),s:size*(.5+.8*Math.random()),t:Math.random()*360,c:cols[i%cols.length],l:i%2===0}))
const midOf=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}
/** Something new comes where it stands: it only grows clearer. A slow computer shows fewer steps of it, never a jump, because nothing travels. */
const settle=(l,ms=220)=>{if(!calm)for(const e of l)e?.animate([{opacity:.15},{opacity:1}],{duration:ms,easing:'ease-out'})}
/** A song was liked: hearts rise and sway. */
function hearts(e,tint='#ff5c8f'){const [x,y]=midOf(e),l=bits(13,9,[tint,mixed(tint,'#ffffff',.4),'#ffffff']);shoot(1150,(g,q,b)=>{g.globalAlpha=Math.min(1,(1-q)*2.6);for(const d of l){const go=(1-Math.exp(-4*b))*74*d.v;drawHeart(g,x+Math.cos(d.a)*go+Math.sin(b*6+d.t)*7*b,y+Math.sin(d.a)*go*.8-95*b*d.v,d.s*(1-.35*q),Math.sin(b*5+d.t)*22,d.c)}})}
/** Something went right. */
function drops(e){const [x,y]=midOf(e),l=bits(18,6,BRIGHT);shoot(800,(g,q,b)=>{g.globalAlpha=Math.min(1,(1-q)*2.6);for(const d of l){const go=(1-Math.exp(-5*b))*66*d.v;g.beginPath();g.arc(x+Math.cos(d.a)*go,y+Math.sin(d.a)*go+60*b*b,d.l?d.s*.55*(1-.5*q):d.s*.6,0,TURN);if(d.l){g.fillStyle=d.c;g.fill()}else{g.strokeStyle=d.c;g.lineWidth=d.s*.28*(1-.5*q);g.stroke()}}})}
/** Marks out of the middle of what was pressed, for a drop that is never quite a circle (ui/OrbitArt.kt). */
function blob(cx,cy,r,rough,phase,n=72){let d='';for(let k=0;k<=n;k++){const a=k/n*TURN,z=r*(1+rough*(Math.sin(3*a+phase)+.35*Math.sin(5*a-phase*1.4)));d+=(k?'L':'M')+(cx+Math.cos(a)*z).toFixed(1)+' '+(cy+Math.sin(a)*z).toFixed(1)}return d+'Z'}
/** A new look flows over the window from the hand: the old picture stays on top, and a hole in it grows like paint. */
let flowing
function flow(at,change){const w=$('.win');if(calm||!w||flowing)return change();const [x,y]=at,css=document.documentElement.style,old=w.cloneNode(true),from=[...w.querySelectorAll('canvas')];[...old.querySelectorAll('canvas')].forEach((c,i)=>{if(from[i].width)c.getContext('2d').drawImage(from[i],0,0)});old.removeAttribute('id');old.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));old.classList.add('old');old.inert=true
 for(const n of css)if(n.startsWith('--'))old.style.setProperty(n,css.getPropertyValue(n));const scr=[...w.querySelectorAll('.main,.pls,.pbody,.shelf')].map(e=>[e.scrollTop,e.scrollLeft]);$('#app').append(old);[...old.querySelectorAll('.main,.pls,.pbody,.shelf')].forEach((e,i)=>{if(scr[i])[e.scrollTop,e.scrollLeft]=scr[i]})
 const W=innerWidth,H=innerHeight,far=Math.hypot(Math.max(x,W-x),Math.max(y,H-y))*1.12,edge=document.createElementNS('http://www.w3.org/2000/svg','svg');edge.setAttribute('class','edge');edge.innerHTML='<path fill="none"/>';flowing=true;change();edge.firstChild.setAttribute('stroke',LOOK.mark);document.body.append(edge)
 const end=()=>{old.remove();edge.remove();flowing=false},hole=q=>{let d='';const r=far*q;for(let k=0;k<=72;k++){const a=k/72*TURN,z=r*(1+(1-q)*(.07*Math.sin(3*a+1+q*4)+.045*Math.sin(7*a+2-q*6)));d+=(k?'L':'M')+(x+Math.cos(a)*z).toFixed(1)+' '+(y+Math.sin(a)*z).toFixed(1)}return d+'Z'}
 requestAnimationFrame(()=>requestAnimationFrame(()=>run(780,t=>{const q=fosi(t),h=hole(q);old.style.clipPath=`path(evenodd,"M0 0H${W}V${H}H0Z${h}")`;const p=edge.firstChild;p.setAttribute('d',h);p.setAttribute('stroke-width',9*(1-q)+1);p.setAttribute('opacity',.9*(1-q))},end)))}
