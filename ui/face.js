// The person's own picture. It stays on this computer, one for each account; without one the picture of the account is shown (core/Face.kt).
let ownFace={};try{ownFace=JSON.parse(localStorage.sam2face||'{}')||{}}catch{}
const whose9=()=>S.user?.id||'guest',myFace=()=>ownFace[whose9()]||S.user?.pic||''
const facePic=()=>myFace()?`<img src="${esc(myFace())}" alt="" referrerpolicy="no-referrer">`:''
function setFace(v){if(v)ownFace[whose9()]=v;else delete ownFace[whose9()];try{localStorage.sam2face=JSON.stringify(ownFace)}catch{toast('There is no room to keep the picture')}side();if(S.path==='account')page(1)}
/** The middle of the picture, small and square. A photo that was taken on its side stands upright. */
async function squareOf(file){const url=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)}),i=new Image();i.src=url;await i.decode();const W=i.naturalWidth,H=i.naturalHeight,s=Math.min(W,H);if(!s)throw Error('empty');const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,256);g.imageSmoothingQuality='high';g.drawImage(i,(W-s)/2,(H-s)/2,s,s,0,0,256,256);return c.toDataURL('image/jpeg',.88)}
const faceAct={
 myface(_,e){const own=!!ownFace[whose9()];if(!own&&!S.user.pic)return A.pickface();const r=(e||$('.me1 .big')).getBoundingClientRect();menu([['File','Choose a picture','pickface'],...(own?[S.user.pic?['Person','Use my Google picture','noface']:['Bin','Take it away','noface']]:[])],r.left,r.bottom+6)},
 pickface(){shutMenu();const f=document.createElement('input');f.type='file';f.accept='image/png,image/jpeg,image/webp';f.onchange=async()=>{const x=f.files[0];if(!x)return;try{setFace(await squareOf(x));toast('That’s you now')}catch{toast('SAM can’t open this picture. Try a JPG or PNG.')}};A.pickface.f=f;f.click()},
 noface(){shutMenu();setFace('')}}
