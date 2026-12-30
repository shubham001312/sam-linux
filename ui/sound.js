// Between the screens and the part that plays. The screens only change S; once a picture this compares S with what the engine was told last and says what is new.
// Without an engine nothing is sent, and nothing pretends to play.
const Sound={on:false,state:'',busy:{},was:{nth:-1,on:false,t:0,vol:-1,set:{}}},NOENGINE='The player isn’t in this build yet, so nothing is heard.'
const toEngine=o=>part2('engine',o),waits=()=>Sound.on&&Sound.state==='loading'
/** What the engine gets to know about a song. Both sides know it by its id. src says where it comes from when it is not the usual place, art is only for the list of downloads. */
const songFor=i=>{const x=T[i];return{id:x.id,title:x.full||x.t,by:x.by,album:x.al,seconds:x.s,language:People.tongue(People.named(main1(x)))||'',live:x.live,src:x.src,art:x.c}}
const settings=()=>({quality:quality(),tone:S.eq.join(),loud:on('loud',true),fade:on('fade',false),'8d':on('8d',false)})
function soundSync(){const x=cur();if(!Sound.on||!x)return;const w=Sound.was
 for(const [k,v] of Object.entries(settings()))if(w.set[k]!==v){w.set[k]=v;toEngine({do:'set',name:k,value:k==='tone'?[...S.eq]:v})}
 if(w.vol!==S.vol)toEngine({do:'volume',to:w.vol=S.vol})
 // A new song is only said when it shall be heard.
 if(S.on&&w.nth!==S.nth){w.nth=S.nth;w.on=true;Sound.state='loading';toEngine({do:'play',song:songFor(x.i),from:x.live?0:S.t});player();mark()}
 else if(w.nth===S.nth){if(w.on!==S.on){Sound.said=performance.now();toEngine({do:(w.on=S.on)?'resume':'pause'});if(S.on&&Sound.state==='paused')Sound.state='playing'}if(!x.live&&Math.abs(S.t-w.t)>1.2)toEngine({do:'seek',to:S.t})}
 // What comes after this song, so the engine can have it ready. Nothing when it repeats or a friend leads.
 if(S.on&&w.nth===S.nth){const l=S.rep||amGuest()?[]:S.q.slice(S.i+1,S.i+4).filter(i=>T[i]&&!T[i].live),k=S.nth+'/'+l;if(w.next!==k){w.next=k;const s=l.map(songFor);toEngine({do:'next',song:s[0]||null,songs:s})}}
 w.t=S.t}
/** How far the song goes on by itself in this moment. The engine's own time corrects it. */
const soundStep=d=>Sound.state==='playing'&&Sound.was.nth===S.nth?d:0
const setTime=t=>{if(typeof t==='number'&&isFinite(t)&&!cur()?.live)S.t=Sound.was.t=Math.max(0,t)}
const DID={
here(){Sound.on=true;player();mark();const go=()=>again8();document.readyState==='loading'?addEventListener('DOMContentLoaded',go,{once:true}):go()}, // a fast engine answers before update.js is read
loading(){Sound.state='loading';player();mark()},
/** The engine was still loading when the person pressed pause: then it stays quiet, a song never starts by itself. */
playing(e){const x=cur();if(!x||e.id&&e.id!==x.id)return;setTime(e.at);if(e.length>0&&!x.live)x.s=e.length;Sound.state=S.on?'playing':'paused';if(!S.on&&!(performance.now()-(Sound.said||0)<1000)){Sound.was.on=false;toEngine({do:'pause'})}player();mark()},
/** An answer to an older press that comes after the person has pressed play again: the newest press counts. */
paused(e){if(S.on&&Sound.was.on&&Sound.was.nth===S.nth)return;Sound.state='paused';setTime(e.at);S.on=Sound.was.on=false;player();mark()},
time(e){if(S.on&&Sound.state!=='playing'){Sound.state='playing';player();mark()}if(Math.abs((e.at??S.t)-S.t)>.35)setTime(e.at)},
ended(){if(S.sleepEnd){S.sleepEnd=false;stop1();return toast('Good night')}if(!cur()?.live)step(1,1)},
failed(e){Sound.state='';S.on=Sound.was.on=false;Sound.was.nth=-1;player();mark();toast(e.why||'This song couldn’t be played',['Try again',()=>A.toggle()])},
have(e){S.down=(e.songs||[]).map(s=>add({t:'song',id:s.id,title:s.title,by:s.by,album:s.album,d:s.seconds,src:s.src,live:s.live,art:s.art})).filter(i=>i>=0);keep();redo()},
saving(e){const i=numOf(e.id);if(i<0||saved(i)&&!(i in Sound.busy))return;Sound.busy[i]=e.part||0;const was=loadOf(i);loadGo(i,e.part||0);if(!was)keys1(i)},
saved(e){const i=numOf(e.id);delete Sound.busy[i];if(i<0)return;const new1=!saved(i);if(new1)S.down.unshift(i);keep();if(new1||loadOf(i))loadDone(i);if(S.path==='library'||S.path==='list/downloads')redraw()},
unsaved(e){const i=numOf(e.id),go1=()=>{S.down=S.down.filter(x=>x!==i);keep();redo()};delete Sound.busy[i];loadDrop(i);if(!saved(i))return;if(S.path==='list/downloads')away(rowsOf(i),go1);else go1();toast('Removed from downloads')},
notsaved(e){const i=numOf(e.id);delete Sound.busy[i];if(i>=0){loadBad(i);keys1(i)}if(e.why)toast(e.why)}}
window.samEngine=e=>DID[e?.is]?.(e)
function save(l){if(!Sound.on){toast('Downloads come with the player. It isn’t in this build yet.');return 0}const n=l.filter(i=>isSong(i)&&!T[i].live&&!saved(i)&&!(i in Sound.busy));n.forEach(i=>{Sound.busy[i]=0;loadGo(i,0);toEngine({do:'download',song:songFor(i)})});return n.length}
const unsave=i=>toEngine({do:'remove',song:songFor(i)})
/** Quicker than the press: when the pointer rests on a cover, or a finger goes down on it, the engine already asks where that song is. It keeps the answer itself, so the press finds it there.
    Not for what is saved or a guest in a room, never two within 0.6 s, at most forty in five minutes: a pointer that only wanders over a page asks for next to nothing. */
const Warm={t:0,l:[],had:new Set()}
function warm(i,now){const x=T[i],n=performance.now(),k=x&&x.id+quality();Warm.l=Warm.l.filter(t=>n-t<3e5);if(!Sound.on||!x||!isSong(i)||x.live||saved(i)||!S.net||amGuest()||S.on&&cur()?.i===i||Warm.had.has(k)||Warm.l.length>39||!now&&n-(Warm.l.at(-1)??-1e3)<600)return;Warm.l.push(n);Warm.had.add(k);setTimeout(()=>Warm.had.delete(k),36e5);toEngine({do:'warm',id:x.id})}
const warmAt=e=>{const a=e.target.closest?.('[data-a^="play:"],.row[data-song]');return a?[+(a.dataset.song??a.dataset.a.slice(5)),!a.dataset.song]:null}
addEventListener('pointerover',e=>{clearTimeout(Warm.t);const w=warmAt(e);if(w)Warm.t=setTimeout(warm,w[1]?90:250,w[0])},{passive:true})
addEventListener('pointerdown',e=>{const w=e.button===0&&!e.target.closest?.('[data-a]:not([data-a^="play:"])')&&warmAt(e);if(w)warm(w[0],true)},{passive:true})
