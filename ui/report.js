// "Report a problem", as on the phone (ReportPage.kt). What is written stays until it is sent. The window adds the version, the system and the log of the sound.
const Oops={about:'Sound',words:'',trail:[]}
const oops=t=>{Oops.trail.push(String(t).slice(0,160));if(Oops.trail.length>4)Oops.trail.shift()}
addEventListener('error',e=>oops(`${e.message} ${(e.filename||'').split('/').pop()}:${e.lineno||0}`))
addEventListener('unhandledrejection',e=>oops(e.reason?.message||e.reason))
const oopsSay=how=>{const words=($('.oops9 textarea')?.value||'').trim();if(!words)return $('.oops9 textarea').focus();Oops.words=words;part2('report',{do:how,words,about:Oops.about,trail:[S.path,...Oops.trail].join(' | ')})}
Object.assign(A,{
 oops(){dlg(`<div class="dh"><h2>Report a problem</h2>${btn('Close','Close','nodlg')}</div><p>What went wrong, and what did you do just before?</p><div class="chips" role="group" aria-label="What is it about?">${['Sound','Downloads','Rooms','Sign in','Screens','Something else'].map(k=>`<button type="button" class="chip${k===Oops.about?' on':''}" aria-pressed="${k===Oops.about}" data-a="oopsis:${k}">${k}</button>`).join('')}</div><form data-f="oops"><textarea class="inp" name="v" rows="5" maxlength="1000" aria-label="What went wrong" placeholder="For example: the song stops when I close the lid"></textarea><p class="sm9">SAM adds its version, the name of your system and its own error log. Not your name, songs or chats.</p><div class="foot"><button type="button" class="key t" data-a="oopstext">Copy the report</button><button class="key">Send</button></div></form>`,'oops9');const t=$('.oops9 textarea');t.value=Oops.words;t.oninput=()=>{Oops.words=t.value};setTimeout(()=>t.focus(),60)},
 oopsis(k){Oops.about=k;$$('.oops9 .chip').forEach(b=>{const y=b.dataset.a==='oopsis:'+k;b.classList.toggle('on',y);b.setAttribute('aria-pressed',y)})},
 oopstext(){oopsSay('text')}})
F.oops=v=>{if(!v)return $('.oops9 textarea').focus();oopsSay('send');Oops.words='';shutDlg();toast('Thank you. Your report is on its way.')}
window.samReport=e=>{if(e?.is==='text')copy(e.text,'The report is copied');if(e?.is==='later')toast('No answer just now. SAM sends your report the next time it opens.')}
