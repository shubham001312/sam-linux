// SAM Music for Linux: what is known, what is kept on this computer, and the small parts every page is made of.
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)],esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
let calm=false
IC.Arrow=['l','M12 19V5M6.5 10.5 12 5l5.5 5.5'];IC.New=['l','M20 11A8 8 0 1 0 19 16M20 5v6h-6']
const ico=(n,s=20)=>{const [k,d,f]=IC[n];return `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${k==='s'?`<path d="${d}" fill="currentColor"/>`:`<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`}${f?`<path d="${f}" fill="currentColor"/>`:''}</svg>`}
const swirl=s=>`<svg viewBox="0 0 100 100" width="${s}" height="${s}" aria-hidden="true"><path d="${SAMD}" fill="currentColor"/></svg>`
const mm=s=>{s=Math.max(0,Math.floor(s));const h=s/3600|0,m=(s/60|0)%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')},plural=(n,w='song')=>`${n} ${w}${n===1?'':'s'}`,cap=s=>s[0].toUpperCase()+s.slice(1)
const bare=t=>t.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,''),langOf=k=>TONGUES.find(t=>t.key===k)
/** The window around the page, see src/sam-music. In a plain browser nobody listens. */
const say2win=w=>window.webkit?.messageHandlers?.sam?.postMessage(w),part2=(name,o)=>say2win(name+':'+JSON.stringify(o))
/** A newer SAM (update.js). */
/** "1.0.0~beta1" as people read it. */
const ver9=v=>(v||'').replace(/~([a-z]+)/,' $1 ')
const Up8={mine:'',is:'',new:null,open:false,part:0}
// ---- everything SAM has heard of since it was opened: songs, albums, lists, singers, shows. Pages and lists only carry the number.
/** The film a song is from stands with the album; in the name it only gets cut off. */
const short=t=>{const s=t.replace(/\s*[([]\s*from\b[^)\]]*[)\]]?\s*/i,' ').replace(/\s+[-–|]\s*from\s+["“'].*$/i,'').replace(/\s*[([]\s*(official|lyric|lyrical|full)\b[^)\]]*[)\]]\s*/i,' ').trim();return s||t}
const T=[],Ids=new Map(),KINDS=['song','album','list','artist','show']
function add(x){if(!x?.id||!x.title)return -1;const k=x.t==='mood'?'list':KINDS.includes(x.t)?x.t:'song',nm=k==='song'?short(x.title):x.title,key=k+' '+x.id+(k==='list'&&/^FE/.test(x.id)?' '+(x.params||''):''),y={k,id:x.id,t:nm,full:nm===x.title?'':x.title,by:x.by||'',byId:x.byId||'',al:x.album||'',alId:x.albumId||'',c:x.art||'',s:x.d||0,v:x.v||'',live:!!x.live,src:x.src==='yt'?'':x.src||'',params:x.params||''};let i=Ids.get(key);if(i==null){i=T.length;T.push({i,...y});Ids.set(key,i)}else{const o=T[i];for(const f in y)if(!o[f]&&y[f]&&!(f==='c'&&o.np))o[f]=y[f]}return i}
/** The same thing the way both apps keep it (core/Item.kt). */
const item=i=>{const x=T[i],o={t:x.k,id:x.id,title:x.full||x.t};for(const [a,b] of[['by','by'],['byId','byId'],['album','al'],['albumId','alId'],['art','c'],['d','s'],['v','v'],['live','live'],['src','src'],['params','params']])if(x[b])o[a]=x[b];return o}
const nums=l=>[...new Set((l||[]).map(add).filter(i=>i>=0))],numOf=(id,k='song')=>Ids.get(k+' '+id)??-1
/** Everybody named on a song, as written (play/Artists.kt). */
const artistsOf=x=>[...new Set(x.by.replace(/ - Topic$/,'').split(/\s*,\s*|\s+&\s+|\s+feat\.?\s+|\s+ft\.?\s+/i).map(n=>n.trim()).filter(Boolean))]
const main1=x=>x.by.split(/, | & | and | feat\.? /)[0].trim(),isSong=i=>T[i]?.k==='song'
// ---- singers: the phone app's own list stands first, whoever the catalogue knows comes on top (music/Singers.kt, music/Wall.kt)
SINGERS.rows.forEach(r=>{const i=add({t:'artist',id:r[1]||'name:'+bare(r[0]),title:r[0],art:r[2]||''});if(r[1]&&!r[2])T[i].np=true})
const People={by:new Map(SINGERS.rows.map((r,k)=>[bare(r[0]),k])),
 named(n){return this.by.get(bare(n))??T.findIndex(x=>x.k==='artist'&&bare(x.t)===bare(n))},
 /** The first faces: kinds and languages take turns, so on top stands one of everything. */
 first(mine,many=4){const l=mine.map(k=>SINGERS.langs[k]).filter(Boolean),most=Math.max(0,...l.map(x=>x.length)),out=[];for(let n=0;n<Math.min(many,Math.max(4,...l.flat().map(g=>g.length)));n++)for(let kind=0;kind<most;kind++)for(const x of l){const g=x[kind];if(g&&(many>4||n<g[0])&&g[n+1]!=null)out.push(g[n+1])}return [...new Set(out)]},
 /** Who is like singer k in our own list: the same kind, the person's languages first. */
 beside(k,mine){const home=[...mine.map(m=>SINGERS.langs[m]).filter(Boolean),...Object.keys(SINGERS.langs).filter(m=>!mine.includes(m)).map(m=>SINGERS.langs[m])].flat();return [...new Set(home.filter(g=>g.slice(1).includes(k)).flatMap(g=>g.slice(1)))].filter(x=>x!==k)},
 tongue(k){return Object.keys(SINGERS.langs).find(m=>SINGERS.langs[m].some(g=>g.slice(1).includes(k)))}}
// ---- what is kept on this computer. Songs are kept whole, so they stand there without internet too.
const FIRST={user:null,tongues:[],singers:[],look:'light',tint:'purple',wave:'classic',panel:true,beside:true,tab:'next',liked:[],down:[],coming:[],held:[],heldv:{},lists:[],kept:[],played:[],heard:{},days:{},vol:70,radio:true,sw:{},eq:[50,50,50,50,50],eqn:'Normal',q:[],i:0,up:false,recent:[],banned:[],zoom:1,told:''}
const LISTS=['singers','liked','down','coming','held','kept','played','q','banned'],S={...structuredClone(FIRST),t:0,on:false,room:null,sel:[],full:false,sleep:0,hist:[],fwd:[],path:'home',shuf:false,rep:0,calls:[],friends:[],link:'',net:true}
function wake(d){for(const k in FIRST)if(k in d&&!LISTS.includes(k)&&!['lists','heard'].includes(k))S[k]=d[k];for(const k of LISTS)if(d[k])S[k]=nums(d[k]);if(d.lists)S.lists=d.lists.map(l=>({...l,s:nums(l.songs),songs:undefined}));if(d.heard)S.heard=Object.fromEntries(d.heard.map(h=>[add(h.x),[h.n,h.s,h.at]]).filter(h=>h[0]!=='-1'));S.i=Math.min(S.i||0,Math.max(0,S.q.length-1))}
try{wake(JSON.parse(localStorage.sam2||'{}'))}catch{}
const kept=()=>({...Object.fromEntries(Object.keys(FIRST).map(k=>[k,S[k]])),...Object.fromEntries(LISTS.map(k=>[k,(k==='q'?S.q.slice(0,200):S[k]).map(item)])),lists:S.lists.map(({s,...l})=>({...l,songs:s.map(item)})),heard:Object.entries(S.heard).map(([i,h])=>({x:item(i),n:h[0],s:h[1],at:h[2]}))})
/** The second where the song stands, kept while it plays. A song that was paused, or was there when SAM was closed, stands in the player below the next time too, quiet, at the same second. */
const keepAt=()=>{const x=cur();if(x&&!x.live)try{localStorage.sam2at=x.id+' '+Math.round(S.t)}catch{}},wasAt=()=>{const x=cur(),l=(localStorage.sam2at||'').split(' ');return x&&l[0]===x.id?Math.max(0,Math.min(+l[1]||0,(x.s||1e6)-5)):0}
let kt,sent='';const keepNow=()=>{clearTimeout(kt);kt=0;if(S.t>1)keepAt();try{localStorage.sam2=JSON.stringify(kept())}catch{}}
/** Kept a moment later, once for many changes. What belongs to the account goes there too. */
const keep=()=>{if(!kt)kt=setTimeout(()=>{keepNow();share2()},700)}
addEventListener('pagehide',()=>{if(kt)keepNow();share2(1)})
const forAccount=()=>({liked:S.liked.map(item),lists:S.lists.map(l=>({id:l.id,name:l.n,songs:l.s.map(item)})),played:S.played.slice(0,100).map(item),follows:S.singers.map(item),tongues:S.tongues,look:S.look,days:S.days})
/** A guest's things go there too: they stay on this computer, and come along when the guest signs in. */
let st2;function share2(now){if(!S.user)return;clearTimeout(st2);const go1=()=>{const d=JSON.stringify(forAccount());if(!S.user||d===sent)return;sent=d;part2('account',{do:'keep',data:JSON.parse(d),at:S.at})};if(now)go1();else st2=setTimeout(go1,900)}
const cur=()=>T[S.q[S.i]]||null,liked=i=>S.liked.includes(i),saved=i=>S.down.includes(i),today=(d=new Date())=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)
const mineTongues=()=>S.tongues.length?S.tongues:['hindi','english']
// ---- questions to the catalogue. A page asks with got(): it gets what is known now and is drawn again when more is there.
const Cat={state:'wait',n:0,wait:new Map(),kept:new Map(),used:new Set()},ATHOME=/^(front|charts|fm-|moods|news)/
const ask=what=>Cat.state==='off'?Promise.resolve(null):new Promise(r=>{const n=++Cat.n;Cat.wait.set(n,r);if(Cat.state==='on')part2('catalogue',{...what,n});else(Cat.early??=[]).push({...what,n});setTimeout(()=>{if(Cat.wait.delete(n))r(null)},4e4)})
window.samCatalogue=e=>{if(e?.is==='here'){Cat.state='on';(Cat.early||[]).forEach(o=>part2('catalogue',o));Cat.early=[];return}const r=Cat.wait.get(e?.n);if(r){Cat.wait.delete(e.n);r(e.a??null)}}
/** An answer with numbers in the place of things. */
function turn(a){const o={...a};for(const k of['items','quick','lists','artists'])if(Array.isArray(a[k]))o[k]=nums(a[k]);if('top' in a)o.top=a.top?add(a.top):-1;if(a.picks)o.picks=a.picks.map(p=>({i:add(p.x),why:p.why||''})).filter(p=>p.i>=0);if(a.sections)o.sections=a.sections.map(s=>({...s,items:nums(s.items)})).filter(s=>s.items.length);return o}
function got(key,what,fresh=18e5){Cat.used.add(key);let k=Cat.kept.get(key);if(!k)Cat.kept.set(key,k={a:null,at:0,busy:false,bad:false,miss:0});if(!k.busy&&(k.a?Date.now()-k.at>fresh:!k.bad||Date.now()-k.at>3e4))fetch2(key,k,what,fresh);return k}
/** Nothing came: a page the person still looks at asks again by itself after 2, 5, 15, 30 and 60 seconds, so that a short hole in the internet needs no press. */
function fetch2(key,k,what,fresh){k.busy=true;ask(what).then(a=>{k.busy=false;if(a){k.a=turn(a);k.at=Date.now();k.bad=false;k.miss=0;if(ATHOME.test(key))store2(key,a)}else if(k.a)k.at=Date.now()-fresh+9e4;else{k.bad=true;netCheck();k.at=Date.now();k.miss=(k.miss||0)+1;const s=[0,2,5,15,30,60][k.miss];if(s)setTimeout(()=>{if(k.bad&&!k.busy&&S.net&&!document.hidden&&Cat.used.has(key))fetch2(key,k,what,fresh)},s*1e3)}if(Cat.used.has(key))redraw()})}
const again=key=>{const k=Cat.kept.get(key);if(k){k.bad=false;k.at=0;k.miss=0}redraw()}
/** The home page of the last time stands at once, the new one comes behind it. */
let old2={};try{old2=JSON.parse(localStorage.sam2home||'{}');for(const [key,v] of Object.entries(old2))Cat.kept.set(key,{a:turn(v.a),at:v.at,busy:false,bad:false})}catch{}
const store2=(key,a)=>{old2[key]={a,at:Date.now()};const l=Object.keys(old2);if(l.length>14)delete old2[l[0]];try{localStorage.sam2home=JSON.stringify(old2)}catch{old2={}}}
/** Drawn again because something came. Under the big player nobody sees the page: it is renewed when the player has gone, not while it comes in. */
let rq=0,late9=false;const redraw=()=>{if(!rq)rq=requestAnimationFrame(()=>{rq=0;if(S.user&&!W.open){if(S.full)late9=true;else{late9=false;page(2)}if(showing('words')&&(paneOn()||S.full))part()}})}
// ---- what the person really listens to
function heardNow(d){const x=cur();if(!x)return;const k=today();S.days[k]=(S.days[k]||0)+d;S.run=(S.run||0)+d;if(!S.counted&&S.run>=Math.min(30,(x.s||60)/2)){S.counted=true;const h=S.heard[x.i]||[0,0,0];S.heard[x.i]=[h[0]+1,h[1]+Math.round(x.s||S.run),Date.now()];S.played=[x.i,...S.played.filter(i=>i!==x.i)].slice(0,300);const l=Object.keys(S.days);if(l.length>120)delete S.days[l.sort()[0]];keep()}}
const topSongs=(since=0)=>Object.entries(S.heard).filter(h=>T[h[0]]&&h[1][2]>=since).sort((a,b)=>b[1][0]-a[1][0]||b[1][2]-a[1][2]).map(h=>+h[0]),timesOf=i=>S.heard[i]?.[0]||0
function topSingers(since=0){const m=new Map();for(const i of topSongs(since)){const n=main1(T[i]);if(!n)continue;const h=m.get(bare(n))||{n,times:0,i};h.times+=timesOf(i);m.set(bare(n),h)}return [...m.values()].sort((a,b)=>b.times-a.times)}
const singerOf=i=>{const x=T[i],n=main1(x);if(x.byId)return add({t:'artist',id:x.byId,title:n});const k=People.named(n);return k>=0?k:-1}
/** The [k]th singer of a song. The number the song carries is the first one's; the others are known by name, and their page finds them. */
const singerAt=(i,k)=>{const x=T[i],n=artistsOf(x)[k];if(!n)return -1;if(!k&&x.byId)return add({t:'artist',id:x.byId,title:n});const p=People.named(n);return p>=0?p:add({t:'artist',id:'name:'+bare(n),title:n})}
const lastWeek=()=>Array.from({length:7},(_,k)=>{const d=new Date(Date.now()-(6-k)*864e5);return{d,s:S.days[today(d)]||0}}),longTime=s=>{const m=Math.round(s/60);return m===1?'1 minute':m<120?m+' minutes':Math.round(m/60)+' hours'}
/** Whether a song or singer may come. Somebody who sent a singer away doesn't get their songs either. */
let Sent={};const fine=i=>{const l=S.banned;if(l.includes(i))return false;if(Sent.l!==l||Sent.n!==l.length)Sent={l,n:l.length,by:new Set(l.filter(b=>T[b]?.k==='artist').map(b=>bare(T[b].t)))};return !Sent.by.size||!isSong(i)||!artistsOf(T[i]).some(n=>Sent.by.has(bare(n)))}
/** Who of the hidden songs and singers keeps these away. */
const senders=l=>S.banned.filter(b=>l.includes(b)||T[b]?.k==='artist'&&l.some(i=>isSong(i)&&artistsOf(T[i]).some(n=>bare(n)===bare(T[b].t))))
// ---- pictures
/** A picture as big as it is shown. */
const dens=Math.min(2,devicePixelRatio||1),z1=px=>Math.ceil(px*dens/16)*16,pix=(u,w=160,face)=>/(googleusercontent|ggpht)\.com/.test(u)?u.replace(/=[^=/]*$/,'')+`=w${w}-h${w}${face?'-p':''}-l90-rj`:Pics.other.get(u)||u
/** One picture. What was loaded before stands there at once; only new ones come in softly. Else every change of the page would look like loading. */
const pimg=u=>`<img src="${esc(u)}" alt=""${Pics.seen.has(u)?' class="ok" decoding="sync"':''} loading="lazy" referrerpolicy="no-referrer">`
const pic=(src,w=160,c='')=>`<span class="pc ${c}">${ico('Music',20)}${src?pimg(pix(src,w)):''}</span>`
/** Something without a picture, most often a radio station: its name on SAM's dusty paper. A picture that comes lies on top. */
const plate=(x,w,c)=>{const s=SKIES[hueOf(x.t)];return `<span class="pc plate ${c}" ${paper(s)}><b style="font-size:${(w>200?15:11)/Math.max(1,Math.sqrt(Math.max(...x.t.split(' ').map(y=>y.length))/8))}cqw">${esc(x.t.split(' ').slice(0,4).join(' '))}</b>${x.c?pimg(pix(x.c,w)):''}</span>`}
const art=(i,w=160,c='')=>T[i]?.live?plate(T[i],w,c):pic(T[i]?.c||'',w,c)
/** A round picture. Until it is there, and without internet, the first letters stand in its place. */
const portrait=(i,w=z1(150))=>{const x=T[i];if(!x.c)faceFor(i);return `<span class="por${Faces.l.has(i)?' seek':''}"${x.c?'':` data-f="${i}"`}><i>${esc(x.t.split(/[ .-]+/).filter(Boolean).slice(0,2).map(y=>y[0]).join('').toUpperCase())}</i>${x.c?pimg(pix(x.c,w,1)):''}</span>`}
/** Pictures that didn't come are asked for again: after 2, 8 and 30 seconds, at once when the internet is back, never more than six at a time, and only those on the screen. One that still fails while others come is asked for in another size, and after that every two minutes as long as it is on the screen. */
const smaller=u=>/\/vi(_webp)?\/[\w-]{11}\/(maxres|sd|hq720)/.test(u)?u.replace(/\/(maxresdefault|sddefault|hq720)(\.\w+).*$/,'/hqdefault$2'):''
const Pics={due:new Map(),other:new Map(),seen:new Set(),ok:0,t:0},picsNow=()=>{for(const k of Pics.due.values())k.at=0;picsRun()}
function picsRun(){if(Pics.t||!Pics.due.size)return;Pics.t=setTimeout(()=>{Pics.t=0;const n=Date.now();let many=0;if(S.net&&!document.hidden)for(const [u,k] of Pics.due){if(k.at>n||many>5)continue;const l=$$('img.no').filter(i=>i.getAttribute('src')===u);if(!l.length){Pics.due.delete(u);continue}const see=l.filter(i=>{const r=i.parentElement.getBoundingClientRect();return r.width&&r.bottom>-200&&r.top<innerHeight+200&&r.right>-200&&r.left<innerWidth+200});if(!see.length)continue;many++;k.at=1/0;for(const i of see){i.classList.remove('no');i.src=u}}picsRun()},Pics.due.size&&[...Pics.due.values()].some(k=>!k.at)?60:1000)}
document.addEventListener('load',e=>{const i=e.target;if(i.nodeName!=='IMG')return;i.classList.remove('no');i.classList.add('ok');Pics.ok=Date.now();const u=i.getAttribute('src');if(Pics.seen.size>4000)Pics.seen.clear();Pics.seen.add(u);if(Pics.due.delete(u))for(const o of $$('img.no'))if(o.getAttribute('src')===u){o.classList.remove('no');o.src=u}},true)
document.addEventListener('error',e=>{const i=e.target;if(i.nodeName!=='IMG')return;const p=i.parentElement,u=i.getAttribute('src')||'';Pics.seen.delete(u);if(p?.classList.contains('pc'))p.style.backgroundImage='';if(!/^https/.test(u))return i.remove();i.classList.remove('ok');i.classList.add('no');const k=Pics.due.get(u)||{n:0,first:Date.now()};if(k.n&&k.at<1/0)return;if(k.n>0&&Pics.ok>k.first){const o=smaller(u);if(o&&o!==u){Pics.other.set(u,o);Pics.due.delete(u);for(const x of $$('img.no'))if(x.getAttribute('src')===u){x.classList.remove('no');x.src=o}return}if(k.n>9)return Pics.due.delete(u)}k.at=Date.now()+([2e3,8e3,3e4][k.n]||12e4);k.n++;Pics.due.set(u,k);picsRun()},true)
/** A singer without a face: asked for by their own page, else by name, one question every three seconds, those on the screen first. The place shines meanwhile. A singer who really has none is left alone for a week. */
const Faces={l:new Set(),t:0,n:0,none:(()=>{try{return JSON.parse(localStorage.sam2noface||'{}')}catch{return{}}})()}
function faceFor(i){const x=T[i];if(x.k!=='artist'||x.c||Faces.n>40||Date.now()-(Faces.none[x.id||x.t]||0)<6048e5)return;Faces.l.add(i);Faces.t||=setTimeout(faceNext,900)}
/** The same singer: the same number, or a name whose words all stand in the other one ("Muzical Doctorz" and "Muzical Doctorz Sukhe"). One single word has to be the whole name. */
const sameFace=(x,y)=>{if(!y.art)return false;if(y.id===x.id||bare(y.title)===bare(x.t))return true;const w=s=>s.toLowerCase().split(/[\s.,&-]+/).filter(Boolean),[a,b]=[w(x.t),w(y.title)].sort((p,q)=>p.length-q.length);return a.length>1&&a.every(k=>b.includes(k))}
async function faceNext(){Faces.t=0;const l=[...Faces.l],on=k=>$$(`.por[data-f="${k}"]`).some(e=>{const r=e.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth}),i=l.find(on)??l[0];if(i==null)return;const x=T[i],again=()=>{if(Faces.l.size)Faces.t||=setTimeout(faceNext,3000)};if(!S.net||document.hidden)return again()
 if(!x.c){Faces.n++;const own=!/^name:/.test(x.id)&&!Faces.asked?.has(i),had=own&&Cat.kept.get('open:'+x.id+x.params)?.a;(Faces.asked??=new Set()).add(i);const a=had||await ask(own?{do:'open',id:x.id,params:''}:{do:'search',kind:'artists',q:x.t}),art=own?a?.art:a?.items?.find(y=>sameFace(x,y))?.art
  if(art){x.c=art;keep();redraw();for(const e of $$(`.menu .por[data-f="${i}"]`))e.outerHTML=portrait(i,80)}else if(own&&a)return again();else if(a){Faces.none[x.id||x.t]=Date.now();try{localStorage.sam2noface=JSON.stringify(Faces.none);localStorage.removeItem('sam2faces')}catch{}}}
 Faces.l.delete(i);if(!x.c)for(const e of $$(`.por[data-f="${i}"]`))e.classList.remove('seek');again()}
const four=ids=>{const c=[...new Set(ids.map(i=>T[i].c).filter(Boolean))].slice(0,4);return c.length<4?pic(c[0]||'',300):`<span class="pc q4">${c.map(x=>pimg(pix(x,z1(90)))).join('')}</span>`}
const own=n=>`<span class="pc"><img src="a/m-${n}.jpg" alt=""></span>`
// ---- looks, with the numbers of ui/Theme.kt
const TINTS={purple:'#5b3fc4',blue:'#2457c5',green:'#1c7348',pink:'#bd2467',orange:'#ad450d'},LOOK={}
const plain=(dark,m)=>dark?[m,'#121116','#121116','#121116','#1f1d26','#f4f2fa','#b9b4c7',mixed('#ffffff',m,.42),mixed('#292632',m,.14),mixed('#292632',m,.45),'#292632','#ffffff1c','#aecce8']:[m,'#eaf1fb','#eaf1fb','#eaf1fb','#ffffff','#1d1c22','#4a4956',m,mixed('#ffffff',m,.09),mixed('#ffffff',m,.2),'#1d1c22','#dbe2ef','#6fa5da']
const lookOf=k=>k==='auto'?lookOf(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):WORLDS[k]?[WORLDS[k][1],[...WORLDS[k][2],WORLDS[k][1]?'#ffffff1f':'#0000001a',WORLDS[k][2][7]]]:[k==='dark',plain(k==='dark',TINTS[S.tint]||TINTS.purple)]
function paint(k=S.look){const [dark,v]=lookOf(k),r=document.documentElement.style;'main page mid end card ink muted link soft soft2 mini line mark'.split(' ').forEach((n,i)=>{r.setProperty('--'+n,v[i]);LOOK[n]=v[i]});r.setProperty('--alert',dark?'#ff9dba':'#b3123f');r.setProperty('--deep',mixed('#000000',v[0],.86));r.setProperty('--tint',LOOK.tint=mixed('#ffffff',v[0],.42));r.setProperty('--shade',dark?'#0000004d':mixed(v[5],v[1],.2)+'2e');r.colorScheme=dark?'dark':'light';LOOK.dark=dark}
// ---- small parts
const bars='<canvas class="bars" aria-hidden="true"></canvas>',quality=()=>S.sw.quality||'Ultra HD',tag=(c='')=>`<button class="hd ${c}"${c?'':' tabindex="-1"'} data-a="quality" title="Sound quality">${quality()}</button>`,winKeys=()=>`<span class="wnk">${btn('WMin','Minimise','min','wbtn',21)}<button class="wbtn mx" data-a="max" title="Full size or normal size" aria-label="Full size or normal size">${ico('WMax',21)}${ico('WBack',21)}</button>${btn('WShut','Close','shut','wbtn x',21)}</span>`
const btn=(icon,label,a,c='ib',s=20)=>`<button class="${c}" data-a="${a}" title="${esc(label)}" aria-label="${esc(label)}">${ico(icon,s)}</button>`
const heartSvg=(on,s)=>`<svg class="hrt" viewBox="0 0 48 48" width="${s}" height="${s}" aria-hidden="true"><path class="fil" d="${HEARTD}"/><path d="${HEARTD}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>`
const loveKey=(i,c='ib',s=22)=>`<button class="${c} lk1${liked(i)?' lov':''}" data-a="like:${i}" aria-pressed="${liked(i)}" title="${liked(i)?'In Liked':'Love'}" aria-label="Love ${esc(T[i].t)}">${heartSvg(liked(i),s*1.45)}</button>`
const isNow=i=>cur()?.i===i
/** The sign over a cover: play, one moment, or the bars. */
const sign=(i,s=18)=>isNow(i)&&S.on?(waits()?chalkSpin(s+4):bars):ico('Play',s)
const row=(id,o={})=>{const x=T[id],now=isNow(id);return `<div class="row${o.al?' wide':''}${o.box?' box':''}${now?' now':''}${S.sel.includes(id)?' sel':''}" data-k="s${id}" data-song="${id}" draggable="true" tabindex="0" aria-label="${esc(x.t)}, ${esc(x.by)}">${o.no?`<span class="no">${o.no}</span>`:''}<button class="cv" tabindex="-1" data-a="play:${id}" aria-label="Play ${esc(x.t)}">${art(id,z1(60))}<span class="ov">${sign(id)}</span></button><div class="tt"><b class="one">${esc(x.t)}</b><span class="sb">${x.live?'<i class="hd">Live</i>':tag()}${x.by?`<button class="by one" tabindex="-1" data-a="by:${id}">${esc(x.by)}</button>`:''}</span></div>${o.al?`<button class="al one" tabindex="-1" data-a="album:${id}">${esc(x.al)}</button>`:''}${o.note?`<span class="nt">${o.note(id)}</span>`:''}<span class="do">${loveKey(id,'ib hov',18)}${btn('Dots','More for '+x.t,'songmenu:'+id,'ib')}</span>${savedSign(id)}<span class="tm">${x.s?mm(x.s):''}</span></div>`}
/** Which part of a long list is drawn: the first row, how many, and how high one is. */
const VR={a:0,n:140,h:68}
const rows=(ids,o={})=>{const long=ids.length>200&&!o.all,a=long?Math.min(VR.a,Math.max(0,ids.length-VR.n)):0,l=long?ids.slice(a,a+VR.n):ids;return `<div class="rows${o.al?' table':''}${o.box?' boxes':''}" data-ids="${ids.join()}"${long?` data-v="${a}" style="padding-top:${Math.round(a*VR.h)}px;padding-bottom:${Math.round((ids.length-a-l.length)*VR.h)}px"`:''}>${l.map((x,i)=>row(x,{...o,no:o.al||o.no?a+i+1:0})).join('')}</div>`}
const tile=(o)=>`<div class="tile${o.rd?' ar':''}${o.now?' now':''}" data-k="${esc(o.key)}"${o.ctx!=null?` data-ctx="${o.ctx}"`:''}${o.list?` data-list="${o.list}"`:''}${o.w?` style="--w:${o.w}px"`:''}><button class="im" data-a="${o.go}" aria-label="${esc(o.t)}${o.sub?', '+esc(o.sub):''}">${o.im}</button>${o.play?`<button class="tpl" data-a="${o.play}" aria-label="Play ${esc(o.t)}">${o.now?(waits()?chalkSpin(22):bars):ico('Play',18)}</button>`:''}<b class="${o.rd?'one':'two'}">${esc(o.t)}</b>${o.sub?`<small class="one">${esc(o.sub)}</small>`:''}</div>`
/** Any thing of the catalogue as a tile. */
const card=i=>{const x=T[i];if(x.k==='artist')return tile({ctx:i,key:'t'+i,t:x.t,rd:1,im:portrait(i),go:'go:item/'+i});if(x.k==='song')return tile({ctx:i,key:'t'+i,t:x.t,sub:x.live?x.by||'Live':x.by,im:art(i,z1(200)),go:x.live?'play:'+i:'album:'+i,play:'play:'+i,now:isNow(i)&&S.on});return tile({ctx:i,key:'t'+i,t:x.t,sub:x.by,im:art(i,z1(200)),go:'go:item/'+i,play:x.k==='show'?'':'playitem:'+i})}
const ghost=(n,c='tile')=>Array.from({length:n},(_,k)=>c==='tile'||c==='ar'?`<div class="tile gho${c==='ar'?' ar':''}" data-k="g${k}"><span class="im"></span><b></b><small></small></div>`:c==='box'?`<div class="row box gho" data-k="g${k}"></div>`:`<div class="row gho" data-k="g${k}"><span class="cv"></span><span class="tt"><b></b><small></small></span></div>`).join('')
const sh=(t,all,x='')=>`<div class="sh"><h2>${t}</h2>${x}${all?`<button class="all" data-a="${all}">See all</button>`:''}</div>`
/** A row that moves sideways, with its own two arrows for the mouse. */
/** The two arrows of a row that goes on to the side. */
const arrows=t=>`<span class="arr">${btn('Back','Back in '+t,'slide:-1','ib',18)}${btn('Chevron','More in '+t,'slide:1','ib',18)}</span>`
const shelf=(t,l,all,c='')=>`<section class="sec" data-k="${esc(t)}">${sh(esc(t),all,arrows(t))}<div class="shelf ${c}">${l.join('')}</div></section>`
/** A shelf that waits for the catalogue: grey shapes first, nothing at all when it has nothing. */
const asked=(t,k,list,o={})=>{const l=k.a?list(k.a):null;return l?(l.length>(o.least??1)?shelf(t,l.slice(0,o.most||24).map(o.card||card),o.all,o.c):''):k.bad?'':shelf(t,[ghost(8,o.g)],'',o.c)}
const none=(ic,t,s,key='',a='')=>`<div class="none"><span class="nic">${ico(ic,34)}</span><h2>${t}</h2><p>${s}</p>${key?`<button class="key" data-a="${a}">${key}</button>`:''}</div>`
const sorry=(key,t='Couldn’t load this')=>S.net?none('Music',t,'The catalogue doesn’t answer. SAM asks again by itself.','Try again','again:'+key):none('Save','No internet','This page opens when you are online again. Your downloads still play.','Open downloads','go:list/downloads')
const on=(k,d)=>!!(S.sw[k]??d),sw=v=>`<span class="sw${v?' on':''}"><i></i></span>`
const set=(ic,t,s,a,r='')=>`<button class="set" data-a="${a}">${ico(ic)}<span class="tt"><b>${t}</b>${s?`<small>${s}</small>`:''}</span>${r||ico('Chevron',17)}</button>`
const flip=(ic,t,s,k,d)=>`<button class="set" role="switch" aria-checked="${on(k,d)}" data-a="sw:${k}:${d?1:0}">${ico(ic)}<span class="tt"><b>${t}</b>${s?`<small>${s}</small>`:''}</span>${sw(on(k,d))}</button>`
const chips=(l,now,a)=>`<div class="chips">${l.map(x=>{const [k,t]=Array.isArray(x)?x:[x,x],y=Array.isArray(now)?now.includes(k):now===k;return `<button class="chip${y?' on':''}" aria-pressed="${y}" data-a="${a}:${k}">${t}</button>`}).join('')}</div>`
/** A row of choices in one frame. The coloured place glides to the chosen one. */
const seg=(l,now,a,c='')=>`<div class="seg ${c}" role="group"><i class="mk"></i>${l.map(([k,t])=>`<button type="button" class="${now===k?'on':''}" aria-pressed="${now===k}" data-a="${a}:${k}">${t}</button>`).join('')}</div>`
const field=(label,name,val='',o='')=>`<label class="fld"><span>${label}</span><input class="inp" name="${name}" value="${esc(val)}" ${o}></label>`
const foot=(yes,a,o='')=>`<div class="foot"><button type="button" class="key t" data-a="nodlg">Cancel</button><button class="key ${o}" ${a?`type="button" data-a="${a}"`:''}>${yes}</button></div>`
const paper=(sky,x='')=>`data-paper="${sky.join()}" style="background-color:${sky[0]};${x}"`
