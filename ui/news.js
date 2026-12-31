// After an update: one card inside SAM that tells what is new. It comes once for each version, and Settings opens it again.
/** What the person can see that is new: icon, a few words, one sentence. Written anew for every release; build.sh final wants its number here. */
const NEWS={v:'1.0.6',l:[
 ['Speed','A better connection','Pages and songs come sooner, also on a slow or restless network. “No internet” is said only when there really is none, and a song that stopped goes on by itself.'],
 ['Check','Select songs','The three dots over Downloads, a playlist or an album: choose several songs, then play, add or remove them together.'],
 ['File','Save to device','An episode of a podcast as a file in Downloads, folder SAM. It stands in the three dots beside the episode.'],
 ['Invite','Share SAM','A card with your name and your own link for a friend. Press your picture at the top.']]}
/** A hill in the evening, and on it the person's own face with SAM in both ears. */
class Hill{constructor(c){this.c=c;this.at=0}
 back(W,H,z){const k=W+'/'+H;if(this.k===k)return this.b;this.k=k;const d=Math.min(2,devicePixelRatio||1),c=this.b=document.createElement('canvas');c.width=W*d;c.height=H*d;const g=c.getContext('2d'),[a,b]=SKIES[1],dark=t=>mixed(a,'#0a0918',t),by=seeded(8);g.scale(d,d)
  const sky=g.createLinearGradient(0,0,0,H);[[0,dark(.72)],[.5,dark(.25)],[1,mixed(a,b,.75)]].forEach(q=>sky.addColorStop(...q));g.fillStyle=sky;g.fillRect(0,0,W,H)
  g.fillStyle='#fff8ea';for(let n=0;n<70;n++){const y=by()**1.5*H*.7;g.globalAlpha=.25+.55*by();g.beginPath();g.arc(by()*W,y,.6+by()*1.2,0,TURN);g.fill()}g.globalAlpha=1
  const hill=(y,h,at,wide,col,edge)=>{const p=new Path2D(),e=new Path2D();for(let x=-10;x<=W+10;x+=8){const v=y-h*Math.exp(-(((x/W-at)/wide)**2));x<0?(p.moveTo(x,v),e.moveTo(x,v)):(p.lineTo(x,v),e.lineTo(x,v))}p.lineTo(W+20,H+5);p.lineTo(-20,H+5);p.closePath();g.fillStyle=col;g.fill(p);chalk(g,e,2.2,mixed(b,'#ffffff',.4),edge)}
  hill(H*.93,H*.3,.36,.2,mixed(dark(.2),b,.24),.3);hill(H*.97,H*.23,.78,.3,dark(.55),.5)
  for(let n=0;n<16;n++){const x=W*(.5+.5*by()),y=H*(.86+.12*by());for(let k=-1;k<2;k++){const p=new Path2D();p.moveTo(x+k*3,y);p.quadraticCurveTo(x+k*3,y-5,x+k*6,y-10);chalk(g,p,1.6,mixed(b,'#ffffff',.25),.4)}}
  g.globalAlpha=.07;g.fillStyle=gritOn(g);g.fillRect(0,0,W,H);g.globalAlpha=1;return c}
 draw(n){if(this.at&&n-this.at<(calm?400:30))return;const g=pen(this.c);if(!g)return;this.t0??=n;this.at=n;const t=calm?0:(n-this.t0)/1000,W=this.c.clientWidth,H=this.c.clientHeight,r=H*.215,x=W*.78,beat=Math.sin(t*2.6),y=H*.74-r*.96-3*Math.abs(beat)
  g.drawImage(this.back(W,H),0,0,W,H)
  // the lights, from one side to the other
  const at=q=>[q*W,H*.07+Math.sin(Math.PI*q)*H*.13],p=new Path2D();for(let k=0;k<=40;k++){const q=at(k/40);k?p.lineTo(...q):p.moveTo(...q)}chalk(g,p,2.2,'#fff8ea',.6)
  const tones=['#ffd98a','#ff9fb6','#a9dcc0','#a8d0f5'],many=W>480?17:10;for(let k=1;k<many;k++){const [X,Y]=at(k/many);g.globalAlpha=.55+.45*Math.sin(t*1.9+k*1.7);g.fillStyle=tones[k%4];g.beginPath();g.ellipse(X,Y+10,4.6,6.4,0,0,TURN);g.fill()}g.globalAlpha=1
  // the wire hangs from both ears and meets below the chin
  const w=new Path2D();for(const k of[-1,1]){w.moveTo(x+k*r*.97,y+r*.06);w.bezierCurveTo(x+k*r*1.2,y+r*.9,x+k*r*.3,y+r*1.16,x,y+r*1.34)}w.lineTo(x,H);chalk(g,w,3,'#ffffff',.95)
  person(g,x,y,r,dress([myName()])[0],{joy:t%7>5.6&&!calm?0:1},beat*4,1);bud(g,x-r*.97,y+r*.04,r)
  // what is heard goes up into the evening
  if(!calm)for(let k=0;k<4;k++){const q=(t*.24+k/4)%1,side=k%2?1:-1,X=x+side*(r*1.25+q*r*.8)+6*Math.sin(t*2+k*2),Y=y-r*.1-q*H*.46;g.globalAlpha=Math.sin(Math.PI*q)*.9;g.save();g.translate(X,Y);g.rotate(.2*Math.sin(t+k));g.fillStyle=g.strokeStyle='#fff8ea';g.lineWidth=2.2;g.beginPath();g.ellipse(-3,6,4.4,3.4,-.3,0,TURN);g.fill();g.beginPath();g.moveTo(1,5);g.lineTo(1,-8);g.lineTo(7,-4);g.stroke();g.restore()}g.globalAlpha=1}}
const newsCard=()=>{const v=esc(ver9(Up8.mine||NEWS.v));dlg(`<div class="sky9"><canvas id="hill9" aria-hidden="true"></canvas><div class="hd9"><small>Version ${v}</small><h2>SAM Music is updated</h2></div></div><ul class="lst9">${NEWS.l.map(([i,t,s],k)=>`<li><span class="im9" ${paper(SKIES[[1,3,0,4,2,5][k%6]])}>${ico(i,22)}</span><span><b>${esc(t)}</b><small>${esc(s)}</small></span></li>`).join('')}</ul><div class="foot"><small>You find this again in Settings.</small><button class="key" data-a="nodlg">Good, thanks</button></div>`,'new9');papered($('.new9'));scene($('#hill9'),null,Hill)
 if(!calm)$$('.lst9 li').forEach((e,k)=>e.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:240,delay:90+k*55,easing:FOSI,fill:'backwards'}))}
/** 1.0.0~test10 < 1.0.0~beta1 < 1.0.0 < 1.0.1, as in src/update.py. */
const newer8=(a,b)=>{const n=x=>{const l=(x.match(/\d+/g)||[]).map(Number);return[l[0]||0,l[1]||0,l[2]||0,/test/.test(x)?0:/beta/.test(x)?1:2,l[3]||0]},p=n(a),q=n(b),k=p.findIndex((v,i)=>v!==q[i]);return k>=0&&p[k]>q[k]}
/** Once after every update. Somebody who has only just installed SAM has nothing to compare with, and an older one put back is no news. */
function fresh8(v){const was=localStorage.sam2seen;if(!v||v===was)return;if(!S.user||was&&!newer8(v,was)){localStorage.sam2seen=v;return}
 const f=()=>{if(W.open||$('.veil')||S.full||Up8.open)return setTimeout(f,4000);localStorage.sam2seen=v;newsCard()};setTimeout(f,1200)}
A.news9=newsCard
