// Is there internet? The system's word alone is not enough: Windows says "offline" for a moment whenever something about the network changes (another WLAN, a VPN, a cable),
// and "online" for a router that leads nowhere. So SAM looks itself before it says anything or stops trying. S.net is what was found out; "samup" and "samdown" tell the other parts.
const Net={t:0,n:0,job:null,places:['https://www.google.com/generate_204','https://i.ytimg.com/generate_204']}
/** True as soon as one of two places answers. SAM asks both all day anyway, for songs and covers, so nobody new hears of it, and nothing about the person goes along. */
let reach=()=>new Promise(r=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);let left=Net.places.length;const no=()=>--left||(clearTimeout(t),r(false));for(const u of Net.places)fetch(u,{mode:'no-cors',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:c.signal}).then(()=>{clearTimeout(t);r(true)},no)})
/** Looks, and looks again a moment later before it says no. While there is none it goes on looking by itself. */
function netCheck(){return Net.job??=(async()=>{let ok=await reach();if(!ok&&S.net){await new Promise(r=>setTimeout(r,1800));ok=await reach()}Net.job=null;clearTimeout(Net.t);if(ok)Net.n=0;else Net.t=setTimeout(netCheck,[3,5,10,20,30][Math.min(Net.n++,4)]*1e3);if(ok!==S.net){S.net=ok;dispatchEvent(new Event(ok?'samup':'samdown'))}return ok})()}
addEventListener('offline',()=>setTimeout(netCheck,900));addEventListener('online',()=>{if(!S.net)netCheck()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!S.net)netCheck()})
if(!navigator.onLine)netCheck()
// ---- a song that stopped because of the internet goes on by itself: twice after a moment, and when the internet was gone as soon as it is back
const Lost9={id:'',n:0,at:0,wait:''}
const goOn=id=>{if(cur()?.id===id&&!S.on&&Sound.on)A.toggle()}
/** True: SAM sees to it itself. */
function lostSong(e){const x=cur(),n=Date.now();if(!x||x.live||amGuest()||!/internet/i.test(e.why||'')&&S.net)return false;if(Lost9.id!==x.id||n-Lost9.at>9e4)Object.assign(Lost9,{id:x.id,n:0});Lost9.at=n;Lost9.wait='';const nth=S.nth
 netCheck().then(ok=>{if(cur()?.id!==x.id||S.on||S.nth!==nth)return;if(!ok){Lost9.wait=x.id;return void toast('No internet. The song goes on when it is back.')}if(Lost9.n>1)return void toast('This song doesn’t come through right now.',['Try again',()=>{Lost9.n=0;goOn(x.id)}]);Lost9.n++;if(Lost9.n===1)toast('The internet is slow. SAM tries again…');setTimeout(()=>{if(S.nth===nth)goOn(x.id)},[900,4000][Lost9.n-1])});return true}
addEventListener('samup',()=>{const id=Lost9.wait;Lost9.wait='';if(id&&Date.now()-Lost9.at<9e5)setTimeout(goOn,600,id)})
