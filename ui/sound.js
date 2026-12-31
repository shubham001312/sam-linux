// Between the screens and the part that plays. The screens only change S; once a picture this compares S with what the engine was told last and says what is new.
// Without an engine nothing is sent, and nothing pretends to play.
const Sound={on:false,state:'',busy:{},was:{nth:-1,on:false,t:0,vol:-1,set:{}}},NOENGINE='The player isn’t in this build yet, so nothing is heard.'
const toEngine=o=>part2('engine',o),waits=()=>Sound.on&&Sound.state==='loading'
/** What the engine gets to know about a song. Both sides know it by its id. src says where it comes from when it is not the usual place, art is only for the list of downloads. */
const songFor=i=>{const x=T[i];return{id:x.id,title:x.full||x.t,by:x.by,album:x.al,seconds:x.s,language:People.tongue(People.named(main1(x)))||'',live:x.live,src:x.src,art:x.c}}
/** Where the sound really is. The engine says it twice a second in tenths; laid over the clock, the middle one of its last five words is right to a few hundredths.
    S.t is for the eye and may be a third of a second off, too much for two people who hear the same song. */
const Real={l:[],from:0,clear(){this.l=[];this.from=performance.now()+250},hear(at){const n=performance.now(),o=at-n/1000;if(typeof at!=='number'||n<this.from)return;if(this.l.length&&Math.abs(o-this.l.at(-1))>.4)this.l=[];this.l.push(o);if(this.l.length>5)this.l.shift()},
 at(){const l=[...this.l].sort((a,b)=>a-b);return l.length?l[l.length>>1]+performance.now()/1000:S.t}}
const settings=()=>({quality:quality(),tone:S.eq.join(),loud:on('loud',true),fade:on('fade',false),'8d':on('8d',false)})
function soundSync(){const x=cur();if(!Sound.on||!x)return;const w=Sound.was
 for(const [k,v] of Object.entries(settings()))if(w.set[k]!==v){w.set[k]=v;toEngine({do:'set',name:k,value:k==='tone'?[...S.eq]:v})}
 if(w.vol!==S.vol)toEngine({do:'volume',to:w.vol=S.vol})
 // A new song is only said when it shall be heard.
 if(S.on&&w.nth!==S.nth){w.nth=S.nth;w.on=true;Sound.state='loading';Real.clear();toEngine({do:'play',song:songFor(x.i),from:x.live?0:S.t});player();mark()}
 else if(w.nth===S.nth){if(w.on!==S.on){Sound.said=performance.now();Real.clear();toEngine({do:(w.on=S.on)?'resume':'pause'});if(S.on&&Sound.state==='paused')Sound.state='playing'}if(!x.live&&Math.abs(S.t-w.t)>1.2){Real.clear();toEngine({do:'seek',to:S.t})}}
 // What comes after this song, so the engine can have it ready. Nothing when it repeats. When a friend leads it is what they play next.
 if(S.on&&w.nth===S.nth){const l=(amGuest()?(S.room.queue||[]).slice(0,3):S.rep?[]:S.q.slice(S.i+1,S.i+4)).filter(i=>T[i]&&!T[i].live),k=S.nth+'/'+l;if(w.next!==k){w.next=k;const s=l.map(songFor);toEngine({do:'next',song:s[0]||null,songs:s})}}
 w.t=S.t}
/** How far the song goes on by itself in this moment. The engine's own time corrects it. */
const soundStep=d=>Sound.state==='playing'&&Sound.was.nth===S.nth?d:0
const setTime=t=>{if(typeof t==='number'&&isFinite(t)&&!cur()?.live)S.t=Sound.was.t=Math.max(0,t)}
const DID={
here(){Sound.on=true;player();mark();const go=()=>again8();document.readyState==='loading'?addEventListener('DOMContentLoaded',go,{once:true}):go()}, // a fast engine answers before update.js is read
loading(){Real.clear();Sound.state='loading';player();mark()},
/** The engine was still loading when the person pressed pause: then it stays quiet, a song never starts by itself. */
playing(e){const x=cur();if(!x||e.id&&e.id!==x.id)return;setTime(e.at);if(e.length>0&&!x.live)x.s=e.length;Sound.state=S.on?'playing':'paused';if(!S.on&&!(performance.now()-(Sound.said||0)<1000)){Sound.was.on=false;toEngine({do:'pause'})}player();mark()},
/** An answer to an older press that comes after the person has pressed play again: the newest press counts. */
paused(e){if(S.on&&Sound.was.on&&Sound.was.nth===S.nth)return;Sound.state='paused';setTime(e.at);S.on=Sound.was.on=false;player();mark()},
time(e){if(S.on&&Sound.state!=='playing'){Sound.state='playing';player();mark()}if(S.on)Real.hear(e.at);if(Math.abs((e.at??S.t)-S.t)>.35)setTime(e.at)},
ended(){if(S.sleepEnd){S.sleepEnd=false;stop1();return toast('Good night')}if(!cur()?.live)step(1,1)},
failed(e){Sound.state='';S.on=Sound.was.on=false;Sound.was.nth=-1;player();mark();if(!lostSong(e))toast(e.why||'This song couldn’t be played',['Try again',()=>A.toggle()])},
have(e){Sound.holds=!!e.holds;S.down=(e.songs||[]).map(s=>add({t:'song',id:s.id,title:s.title,by:s.by,album:s.album,d:s.seconds,src:s.src,live:s.live,art:s.art})).filter(i=>i>=0);keep();redo();comeBack()},
/** wait: the engine itself stands still until the internet is there again. A word that comes after the person has pressed pause, or has given the song up, is too late. */
saving(e){const i=numOf(e.id);if(i<0||heldAt(i)||!S.coming.includes(i))return;Sound.busy[i]=e.part||0;const was=loadOf(i),rest=was?.rest;if(e.wait)Again.set(i,{n:0,at:1/0});else if(e.wait===false||e.part>=.01)Again.delete(i);loadGo(i,e.part||0);loadRest(i);if(!was||rest!==loadOf(i).rest)keys1(i)},
saved(e){const i=numOf(e.id);if(i<0)return;outOfComing(i);const new1=!saved(i);if(new1)S.down.unshift(i);keep();if(new1||loadOf(i))loadDone(i);if(S.path==='library'||S.path==='list/downloads')redraw();pump()},
unsaved(e){const i=numOf(e.id),go1=()=>{S.down=S.down.filter(x=>x!==i);keep();redo()};outOfComing(i);loadDrop(i);pump();if(!saved(i))return;if(S.path==='list/downloads')away(rowsOf(i),go1);else go1();toast('Removed from downloads')},
held(){},
/** The internet is the reason: the song stays in the list and SAM asks again by itself, at once when the computer is online again. Everything else is said, and that's that. */
notsaved(e){const i=numOf(e.id);delete Sound.busy[i];if(i<0)return void(e.why&&toast(e.why));if(heldAt(i))return pump();const a=Again.get(i)||{n:0,at:0};
 if(S.coming.includes(i)&&/internet/i.test(e.why||'')&&a.n<8){const first=!Again.size;if(S.net)a.n++;a.at=performance.now()+[5,5,10,20,40,60][Math.min(a.n,5)]*1e3;Again.set(i,a);loadRest(i);keys1(i);if(first&&S.net)netCheck().then(ok=>{pump();if(ok&&Again.size)toast('The internet is slow. The download goes on by itself')})}
 else{outOfComing(i);loadBad(i);keys1(i);if(e.why)toast(e.why)}keep();pump()}}
window.samEngine=e=>DID[e?.is]?.(e)
// ---- downloads. S.coming is the list of what is on its way: also what waits its turn, what was paused (S.held) and what was there when SAM was closed. The engine gets three at a time;
// fifty at once were three hundred connections, and nothing else came through.
const LANES=3,Again=new Map(),heldAt=i=>S.held.includes(i)
/** Why it stands still: paused by the person, no internet, others are before it. '' when it moves. */
const whyRest=i=>heldAt(i)?'hold':Again.has(i)?'net':i in Sound.busy?'':'line'
function outOfComing(i){delete Sound.busy[i];Again.delete(i);S.coming=S.coming.filter(x=>x!==i);S.held=S.held.filter(x=>x!==i);if(T[i])delete S.heldv[T[i].id]}
function pump(){clearTimeout(pump.t);if(!Sound.on)return;const n=performance.now();let next=1/0;for(const i of S.coming){if((!S.net||Net.job)&&Again.size)break;/* one has found out that there is no internet, or SAM is just looking: the others needn't try */if(heldAt(i)||i in Sound.busy)continue;const at=Again.get(i)?.at||0;if(at>n){next=Math.min(next,at);continue}if(Object.keys(Sound.busy).length>=LANES)break;Sound.busy[i]=0;toEngine({do:'download',song:songFor(i)})}
 for(const i of S.coming){const was=loadOf(i)?.rest;loadRest(i);if(was!==loadOf(i).rest)keys1(i)}if(next<1/0)pump.t=setTimeout(pump,Math.max(200,next-n))}
/** One song asked for by hand comes before the many that wait. */
function save(l){if(!Sound.on){toast('Downloads come with the player. It isn’t in this build yet.');return 0}const n=l.filter(i=>isSong(i)&&!T[i].live&&!saved(i)&&(!S.coming.includes(i)||heldAt(i)));for(const i of n){S.held=S.held.filter(x=>x!==i);Again.delete(i);if(!S.coming.includes(i))l.length===1?S.coming.unshift(i):S.coming.push(i);loadGo(i,S.heldv[T[i].id]||0)}if(n.length){keep();pump()}return n.length}
/** Pause: what is here already stays on the disk, and Resume goes on from there. */
function hold(l){for(const i of l){if(!S.coming.includes(i)||heldAt(i)||!Sound.holds)continue;const at=i in Sound.busy;S.held.push(i);S.heldv[T[i].id]=loadOf(i)?.to||0;delete Sound.busy[i];Again.delete(i);if(at)toEngine({do:'hold',song:songFor(i)});loadRest(i);keys1(i)}keep();pump()}
/** Given up before it was there: nothing of it stays. */
function drop9(l){for(const i of l){if(!S.coming.includes(i))continue;outOfComing(i);loadDrop(i);toEngine({do:'remove',song:songFor(i)})}keep();pump()}
/** SAM was closed while songs were coming: they go on, the paused ones wait. */
function comeBack(){S.coming=S.coming.filter(i=>isSong(i)&&!saved(i));S.held=S.held.filter(i=>S.coming.includes(i));for(const i of S.coming)if(!loadOf(i))loadSet(i,S.heldv[T[i].id]||0);if(S.coming.length)setTimeout(pump,2500)}
addEventListener('samup',()=>{for(const a of Again.values())if(a.at<1/0)a.at=0;setTimeout(pump,700)})
const unsave=i=>toEngine({do:'remove',song:songFor(i)})
/** Quicker than the press: when the pointer rests on a cover, or a finger goes down on it, the engine already asks where that song is. It keeps the answer itself, so the press finds it there.
    Not for what is saved or a guest in a room, never two within 0.6 s, at most forty in five minutes: a pointer that only wanders over a page asks for next to nothing. */
const Warm={t:0,l:[],had:new Set()}
function warm(i,now){const x=T[i],n=performance.now(),k=x&&x.id+quality();Warm.l=Warm.l.filter(t=>n-t<3e5);if(!Sound.on||!x||!isSong(i)||x.live||saved(i)||!S.net||amGuest()||S.on&&cur()?.i===i||Warm.had.has(k)||Warm.l.length>39||!now&&n-(Warm.l.at(-1)??-1e3)<600)return;Warm.l.push(n);Warm.had.add(k);setTimeout(()=>Warm.had.delete(k),36e5);toEngine({do:'warm',id:x.id})}
const warmAt=e=>{const a=e.target.closest?.('[data-a^="play:"],.row[data-song]');return a?[+(a.dataset.song??a.dataset.a.slice(5)),!a.dataset.song]:null}
addEventListener('pointerover',e=>{clearTimeout(Warm.t);const w=warmAt(e);if(w)Warm.t=setTimeout(warm,w[1]?90:250,w[0])},{passive:true})
addEventListener('pointerdown',e=>{const w=e.button===0&&!e.target.closest?.('[data-a]:not([data-a^="play:"])')&&warmAt(e);if(w)warm(w[0],true)},{passive:true})
