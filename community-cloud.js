import * as A from "./accounts.js?v=5-6-1";
import * as Q from "./community.js?v=5-5-1-report";
export const MAX_PHOTO=120000;
export function validPhoto(p){return typeof p==="string"&&p.length<=MAX_PHOTO&&(p===""||/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(p))}
export function prepare(report,author,photo=""){
 const r=Q.verify(report);const name=String(author??"").trim();
 if(!r)throw Error("Rapor alanlarını kontrol edin.");
 if(name.length<3||name.length>40||/[<>\u0000-\u001f@]/.test(name))throw Error("3–40 karakterlik bir görünen ad girin; e-posta kullanmayın.");
 if(!validPhoto(photo))throw Error("Fotoğraf boyutu veya biçimi geçersiz.");
 return {...r,author:name,photo};
}
export async function compressPhoto(file){
 if(!file)return "";
 if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>12*1024*1024)throw Error("JPG, PNG veya WebP seçin (en fazla 12 MB).");
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;await img.decode();
  if(!img.width||!img.height||img.width*img.height>50000000)throw Error("Fotoğraf çözünürlüğü fazla büyük.");
  const canvas=document.createElement("canvas");const ctx=canvas.getContext("2d");
  for(const side of [800,640,480,320]){
   const scale=Math.min(1,side/Math.max(img.width,img.height));canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
   ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   for(const quality of [.82,.65,.48,.32]){const p=canvas.toDataURL("image/jpeg",quality);if(validPhoto(p))return p}
  }
  throw Error("Fotoğraf küçültülemedi.");
 }finally{URL.revokeObjectURL(url)}
}
function session(){return A.communitySession()}
function reportRef(s,id){return s.S.doc(s.db,"communityReports",id)}
export async function load(){
 const s=session(),{S,db,uid}=s, col=S.collection(db,"communityReports");
 const query=async(field,value)=>(await S.getDocsFromServer(S.query(col,S.where(field,"==",value),S.limit(100)))).docs.map(doc=>({...doc.data(),id:doc.id})).sort((a,b)=>b.date.localeCompare(a.date)||(b.updatedAt?.seconds??0)-(a.updatedAt?.seconds??0));
 const role=await S.getDocFromServer(S.doc(db,"communityAdmins",uid)),admin=role.exists()&&role.data().enabled===true;
 const [feed,mine,pending]=await Promise.all([query("status","approved"),query("ownerUid",uid),admin?query("status","pending"):[]]);
 return {feed,mine,pending,admin};
}
export async function save(report,author,photo,id=null){
 const s=session(),{S,db,uid}=s,payload=prepare(report,author,photo);
 const fields={...payload,status:"pending",moderationNote:"",updatedAt:S.serverTimestamp()};
 if(id){await S.runTransaction(db,async tx=>{const ref=reportRef(s,id),old=await tx.get(ref);if(!old.exists()||old.data().ownerUid!==uid)throw Error("Bu kayıt size ait değil.");tx.update(ref,fields)});return id}
 const ref=S.doc(S.collection(db,"communityReports"));await S.setDoc(ref,{...fields,ownerUid:uid,createdAt:S.serverTimestamp()});return ref.id;
}
export async function remove(id){const s=session();await s.S.deleteDoc(reportRef(s,id))}
export async function moderate(id,status,note,expected){
 if(!["approved","rejected"].includes(status))throw Error("Geçersiz karar.");
 const s=session();const text=String(note??"").trim().slice(0,200);
 await s.S.runTransaction(s.db,async tx=>{const ref=reportRef(s,id),old=await tx.get(ref);if(!old.exists()||!old.data().updatedAt?.isEqual(expected))throw Error("Rapor değişti. Yenileyip tekrar inceleyin.");tx.update(ref,{status,moderationNote:text,updatedAt:s.S.serverTimestamp()})});
}
export function error(e){return e?.code==="permission-denied"?"Topluluk erişimi reddedildi. V5.6 Firebase kurallarının yayınlandığını ve hesabınızın doğrulandığını kontrol edin.":e?.code==="resource-exhausted"?"Firebase kullanım kotası doldu; daha sonra tekrar deneyin.":e?.code==="unavailable"?"Sunucuya ulaşılamıyor. Bağlantıyı kontrol edin.":e?.message||"İşlem tamamlanamadı."}
