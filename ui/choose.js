// Choosing several songs: "Select songs" in the menu with the three dots over a list, a finger held on a song, or Ctrl and Shift with a click. Not by holding the mouse. The bar at the bottom says what can be done with them.
/** What the open page lets one take the chosen songs out of. */
const outWay=()=>{const id=S.path.startsWith('list/')?S.path.slice(5):'';return id==='downloads'?['Bin','selundown','Remove the downloads']:S.lists.some(l=>l.id===id)?['Bin','selout','Take out of this playlist']:S.sel.length&&S.sel.every(episode)?['File','selfile','Save to device']:['Save','seldown','Download']}
function selbar(){const old=$('.selbar'),n=S.sel.length,all=listIds();document.body.classList.toggle('choose9',!!(S.choose||n));if(!n&&!S.choose)return old?.remove();const e=old||document.createElement('div');e.className='selbar';e.setAttribute('role','toolbar');e.setAttribute('aria-label','What to do with the chosen songs');const full=all.length>0&&all.every(i=>S.sel.includes(i))
 morph(e,`<b aria-live="polite">${n?n+' selected':'Choose songs'}</b>${all.length?`<button class="all9" data-a="selall">${full?'None':'All'}</button>`:''}${[['Play','selplay','Play'],['Queue','selq',S.room?'Add to the room':'Add to up next'],['Plus','seladd','Add to a playlist'],outWay()].map(b=>btn(b[0],b[2],b[1]).replace('<button ',n?'<button ':'<button disabled ')).join('')}${btn('Close','Done (Esc)','selno')}`);if(!old)document.body.append(e)}
const listIds=()=>{const e=$('#main .page:not(.gone) .rows');return e?.dataset.ids?e.dataset.ids.split(',').map(Number).filter(isSong):[]}
const showSel=()=>{for(const r of $$('#main [data-song]')){const y=S.sel.includes(+r.dataset.song);r.classList.toggle('sel',y)}selbar()}
const selSet=l=>{S.sel=l;showSel()},selAll=()=>{const l=listIds();if(l.length)selSet([...new Set(l)])},pickSel=id=>selSet(S.sel.includes(id)?S.sel.filter(x=>x!==id):[...S.sel,id])
const selEnd=()=>{S.sel=[];S.choose=false;selbar()}
/** The first line in the menu with the three dots of a list, an album or a singer. */
const pickKey=()=>listIds().length?[['Check','Select songs','choose']]:[]
const chooseAct={
choose(){if(S.choose||S.sel.length)return A.selno();S.choose=true;showSel()},
selall(){const l=listIds();l.every(i=>S.sel.includes(i))?selSet([]):selAll()},selno(){selEnd();showSel()},
selplay(){const l=S.sel;selEnd();playIds(l)},selq(){if(amGuest())S.sel.forEach(i=>A.wish(i));else if(S.q.length)queue1(S.sel);else playIds(S.sel);toast('In up next');A.selno()},seladd(){addTo(S.sel.join())},seldown(){save(S.sel);selEnd();redo()},
selundown(_,e){const n=S.sel.length;ask1(n>1?`Remove ${n} downloads?`:'Remove the download?',`${n>1?'They':'It'} then need${n>1?'':'s'} internet again.`,'Remove','selundown2',1,e)},
selundown2(){shutDlg();const l=S.sel;selEnd();l.forEach(unsave)},
selout(){const l=S.lists.find(x=>x.id===S.path.slice(5)),out=S.sel;if(!l)return;const was=[...l.s];l.s=l.s.filter(i=>!out.includes(i));selEnd();keep();redo();toast(`${plural(was.length-l.s.length)} out of ${l.n}`,['Undo',()=>{l.s=was;keep();redo()}])}}
