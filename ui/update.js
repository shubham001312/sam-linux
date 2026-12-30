// A newer SAM: one small card that says so, brings it and offers to start anew. The work is in src/update.py; nothing begins before the person presses Update, then SAM opens again by itself and the song goes on; an open room comes first.
const WHY8={net:'No answer from the internet. Your SAM works on as before.',full:'There is not enough room on the disk.',file:'The file didn’t arrive whole. SAM threw it away.',busy:'Another program is installing something. Try again when it is done.',no:'',key:'Your system couldn’t ask for the password. Type this in a terminal:',failed:'Your system didn’t install it. You can type this in a terminal:'}
const tell8=o=>part2('update',o)
/** This SAM is too old to go on: the whole window, like MustUpdate on the phone. A song goes on. Without internet, or after two tries that failed, nobody is locked out of their songs. */
const wall8=()=>{const u=Up8;return !!u.new?.must&&!u.spared&&u.open&&(S.net||['far','ask','done'].includes(u.is))}
function draw8(){const u=Up8,box=$('#up8'),wall=wall8();if(u.wall!==wall){u.wall=wall;$('.win').inert=wall||W.open;if(!wall&&u.new?.must&&!u.spared&&u.is!=='done')u.open=false}if(S.path==='settings'&&!document.hidden)page(1);if(!u.open){if(box&&!box._bye){box._bye=1;const f=()=>box.remove();calm?f():box.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(14px) scale(.97)'}],{duration:160,easing:'ease-in',fill:'forwards'}).onfinish=f}return}
 const b=box&&!box._bye?box:document.createElement('div'),new1=!b.id;b.id='up8';b.className='up8'+(wall?' must8':'');b.setAttribute('role','status');
 const v=esc(ver9(u.new?.version)),key=(a,t,k='t')=>`<button class="key ${k}" data-a="${a}">${t}</button>`,p=Math.round((u.part||0)*100),line=u.line?`<code class="cmd">${esc(u.line)}</code>`:''
 const [h,s,keys]=u.is==='far'?[`Getting SAM Music ${v}`,`<span class="ln8"><i style="transform:scaleX(${u.part||0})"></i></span><small>${p} %</small>`,key('stop8','Stop')]
 :u.is==='ask'?['Type your password in the new window',`<small>Your computer has opened a password window. It is the password you sign in to this computer with. Can’t see it? Look behind SAM.</small>`,'']
 :wall&&u.is==='done'?[`SAM Music ${v} is installed`,`<small>Open it again and everything is where you left it.</small>`,key('anew8','Restart SAM','ink')]
 :u.is==='done'?[`SAM Music ${v} is installed`,`<small>${S.room?'SAM opens anew when your room is over. Now would take you out of it.':u.hold?'It begins when you open SAM the next time.':'SAM opens again in a moment, and your song goes on.'}</small>`,key('later8','Later')+key('anew8','Restart SAM','ink')]
 :u.is==='bad'?['The update didn’t work',`<small>${WHY8[u.why]||WHY8.failed}</small>${line}`,(wall?u.fails>1||line?key('spare8','Go on for now'):key('quit','Close SAM'):key('later8','Later'))+(line?key('copy8','Copy'):'')+key('get8','Try again','ink')]
 :wall?['SAM needs an update',`<small>This version is too old to go on. SAM Music ${v} takes a minute, and your songs, lists and downloads stay.</small>${u.new.note?`<small>${esc(u.new.note)}</small>`:''}`,(u.new.self?key('quit','Close SAM'):key('spare8','Go on for now'))+(u.new.self?key('get8','Update','ink'):key('web:','Open the site','ink'))]
 :[`SAM Music ${v} is ready`,`<small>${esc(u.new?.note||'Small repairs and improvements.')}${u.new?.size?` ${(u.new.size/1048576).toFixed(1)} MB.`:''}</small>`,key('later8','Later')+(u.new?.self?key('get8','Update','ink'):key('web:','Open the site','ink'))]
 const html=`<div class="hd8">${swirl(26)}<b>${h}</b></div>${s}${keys?`<div class="foot">${keys}</div>`:''}`
 // While it comes only the line and the number move; the keys stay the same ones.
 if(!new1&&b._is===u.is&&b._w===wall&&u.is==='far'){$('.ln8 i',b).style.transform=`scaleX(${u.part||0})`;$('small',b).textContent=p+' %';return}
 b._is=u.is;b._w=wall;b.innerHTML=html;if(new1){document.body.append(b);if(!calm)b.animate([{opacity:0,transform:'translateY(18px) scale(.96)'},{opacity:1,transform:'none'}],{duration:240,easing:FOSI})}else if(!calm)for(const e of b.children)e.animate([{opacity:0},{opacity:1}],{duration:150})}
/** Installed: SAM opens anew by itself, unless the person said Later. Not out of a room, not while they write, and a closed window stays closed. */
function soon8(){const u=Up8;clearTimeout(u.wait);if(u.is!=='done'||u.hold)return;const busy=S.room||document.hidden||W.open||$('.veil')||/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||'')&&document.activeElement.value;u.wait=setTimeout(busy?soon8:()=>A.anew8(),busy?3000:3500)}
/** After opening anew the song goes on where it was. */
function again8(){const at=+localStorage.sam2again||0;localStorage.removeItem('sam2again');if(at&&Date.now()-at<6e4&&cur()&&!S.on&&!S.room)A.toggle()}
window.samUpdate=e=>{const u=Up8;if(e.is==='gone')return A.quit();if(e.is==='here'){u.mine=e.version;fresh8(e.version);if(S.path==='settings')page(1);return}
 if(e.is==='none'){u.is='';toast(`You have the newest SAM Music`,null,'yes');return draw8()}
 if(e.is==='new'){const same=u.asked;u.new=e;u.is='new';u.asked=false;let l={};try{l=JSON.parse(localStorage.sam2later||'{}')}catch{}
  // "Later" holds for six hours for this version, then the next time SAM is opened it says so again. Over the first minutes and a dialog nothing is put.
  if(!e.must&&!same&&l.v===e.version&&Date.now()-l.at<216e5)return draw8();
  if(u.noted!==e.version){u.noted=e.version;tellNow(e.must?'SAM needs an update':`SAM Music ${ver9(e.version)} is ready`,e.must?'This version is too old to go on.':e.note||'Open SAM to install it.','update')}
  const f=()=>W.open||$('.veil')||S.full||e.must&&(S.room||!S.net)?setTimeout(f,4000):(u.open=true,draw8());return f()}
 if(e.is==='bad'&&e.step==='look'){u.is=u.new?'new':'';toast('No answer from SAM’s site. Try again later.');return draw8()}
 if(e.is==='bad'&&e.why==='no'){u.is='new';return draw8()}
 if(e.is==='bad')u.fails=(u.fails||0)+1;u.is=e.is;u.part=e.part??u.part;u.why=e.why;u.line=e.line;if(e.is==='done'){u.new=u.new?.version===e.version?u.new:{version:e.version};u.done=true;soon8()}if(e.is!=='far')u.open=true;draw8()}
Object.assign(A,{look8(){const u=Up8;if(u.new&&u.is!=='look'){u.open=true;return draw8()}if(!S.net)return toast('No internet. Try again when you are online.');u.asked=true;u.is='look';tell8({do:'look'});draw8()},
get8(){const u=Up8;if(!S.net&&!u.line)return toast('No internet. Try again when you are online.');u.is='far';u.part=0;u.open=true;tell8({do:'get'});draw8()},stop8(){tell8({do:'stop'});Up8.is='new';draw8()},
later8(){const u=Up8;u.open=false;if(u.is==='done')u.hold=true;if(u.is!=='done')u.is='new';try{localStorage.sam2later=JSON.stringify({v:u.new?.version,at:Date.now()})}catch{}draw8()},spare8(){const u=Up8;u.spared=true;u.open=false;u.is='new';draw8()},copy8(){say2win('copytext:'+Up8.line);toast('Copied')},anew8(){keepNow();share2(1);try{S.on&&cur()?localStorage.sam2again=Date.now():localStorage.removeItem('sam2again')}catch{}say2win('anew')}})
for(const k of ['online','offline'])addEventListener(k,()=>setTimeout(()=>{const u=Up8;if(u.new?.must&&!u.spared&&!W.open&&!S.room&&!$('.veil')){u.open=S.net||u.open;draw8()}},50))
/** The window is opened or comes to the front, perhaps after days beside the clock: SAM asks again (src/update.py: not more than every ten minutes), and what is known already is said again. */
function opened8(){const u=Up8,n=Date.now();if(document.hidden||n-(u.seen1||0)<6e4)return;u.seen1=n;if(u.new&&u.is==='new'&&!u.open)samUpdate(u.new);tell8({do:'open'})}
tell8({do:'hello'})
