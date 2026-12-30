import D from "./data.js?v=5-5-fish";
export const repo="https://github.com/maakay38/merapusula";
export const approval="av-raporu-onayli";
export const api="https://api.github.com/repos/maakay38/merapusula/issues?state=open&labels="+approval+"&sort=created&direction=desc&per_page=100";
export const marker="SAHIL-AV-RAPORU-V1";
export const regions=[...new Set(Object.values(D.locationGroups))].sort((a,b)=>a.localeCompare(b,"tr"));
export const species=["Belirtilmedi",...D.species];
export const outcomes=["Balık alıkonuldu","Yakala-bırak","Boş av","Saha gözlemi"];
export const methods=["LRF","Spin","Surf Casting","Dip oltası","Çapari","Şamandıralı","Tekne","Diğer / belirtilmedi"];
export const winds=["Belirtilmedi","Sakin","Hafif","Orta","Kuvvetli"];
export const waves=["Belirtilmedi","Sakin","Hafif dalgalı","Dalgalı","Çok dalgalı"];
export const clarity=["Belirtilmedi","Berrak","Hafif bulanık","Bulanık"];
export const periods=["Sabah","Öğle","Akşam","Gece","Belirtilmedi"];
export const hidden="Mera paylaşılmadı";
export const today=()=>new Date(Date.now()+10800000).toISOString().slice(0,10);
const validDate=(d,t)=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+"T00:00:00Z"))&&new Date(d+"T00:00:00Z").toISOString().slice(0,10)===d&&d<=t&&d>="2000-01-01";
export const places=r=>Object.keys(D.locationGroups).filter(k=>D.locationGroups[k]===r).sort((a,b)=>a.localeCompare(b,"tr"));
const clean=(value,max)=>typeof value==="string"?value.replace(/[\u0000-\u001f\u007f]/g," ").trim().slice(0,max):"";
export function verify(o,t=today()){
 if(!o||!validDate(o.date,t)||!regions.includes(o.region)||!species.includes(o.fish)||!outcomes.includes(o.outcome)||!methods.includes(o.method)||!periods.includes(o.period)||!winds.includes(o.wind)||!waves.includes(o.wave)||!clarity.includes(o.clarity))return null;
 if(o.place!==hidden&&!places(o.region).includes(o.place))return null;
 if(!["",null].includes(o.count)&&(!Number.isInteger(o.count)||o.count<0||o.count>999))return null;
 if(o.outcome==="Boş av"&&o.count!==0)return null;
 if(o.outcome==="Saha gözlemi"&&o.count!==null)return null;
 if(["Balık alıkonuldu","Yakala-bırak"].includes(o.outcome)&&o.count===0)return null;
 return {date:o.date,period:o.period,region:o.region,place:o.place,fish:o.fish,outcome:o.outcome,count:o.count===""?null:o.count,method:o.method,bait:clean(o.bait,70),wind:o.wind,wave:o.wave,clarity:o.clarity,note:clean(o.note,400)};
}
export function issueDraft(o,t=today()){
 const r=verify(o,t);if(!r)throw Error("Rapor alanlarını kontrol edin.");
 const json=JSON.stringify(r).replace(/</g,"\\u003c").replace(/>/g,"\\u003e").replace(/`/g,"\\u0060");
 const title="[AV RAPORU] "+r.region+" · "+r.outcome+" · "+r.date;
 const body="<!-- "+marker+" -->\n**MeraPusula topluluk raporu**\n\n"+r.date+" · "+r.period+" · "+r.region+" · "+r.place+"\n\n"+r.fish+" · "+r.method+" · "+r.outcome+"\n\nRapor verisi (değiştirmeyin):\n\n```json\n"+json+"\n```\n\n### İsteğe bağlı fotoğraf\nBu satırın altına fotoğraf sürükleyip bırakabilirsiniz. Yüz, plaka, özel konum veya GPS/EXIF bilgisi içeren fotoğraf yüklemeyin. Bu kayıt GitHub üzerinde herkese açıktır; uygulamada yayınlanması yönetici onayına bağlıdır.";
 return {title,body,url:repo+"/issues/new?"+new URLSearchParams({title,body}),blankURL:repo+"/issues/new"};
}
export function issueLink(o,t=today()){return issueDraft(o,t).url;}
export function parseIssue(item,t=today()){
 if(!item||item.pull_request||item.state!=="open"||!Number.isSafeInteger(item.number)||item.number<1||!Array.isArray(item.labels)||!item.labels.some(l=>l?.name===approval)||typeof item.body!=="string"||!item.body.startsWith("<!-- "+marker+" -->")||item.body.length>30000)return null;
 const match=item.body.match(/\n```json\r?\n([^\r\n]+)\r?\n```/);if(!match)return null;
 let data;try{data=verify(JSON.parse(match[1]),t)}catch{return null}if(!data)return null;
 const login=typeof item.user?.login==="string"&&/^[A-Za-z0-9_-]{1,39}$/.test(item.user.login)?item.user.login:"GitHub kullanıcısı";
 const after=item.body.slice((match.index||0)+match[0].length);
 const photo=after.match(/https:\/\/github\.com\/user-attachments\/assets\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?=[\s"')<]|$)/i)?.[0]||null;
 return {...data,number:item.number,author:login,url:repo+"/issues/"+item.number,photo,created:typeof item.created_at==="string"?item.created_at:""};
}
export const DEFAULT_REPORT_DAYS=90;
export const REPORT_PAGE_SIZE=25;
export function cutoffDate(days,t=today()){if(!Number.isInteger(days)||days<=0)return "";return new Date(Date.parse(t+"T00:00:00Z")-(days-1)*86400000).toISOString().slice(0,10)}
export function sortReports(records,direction="desc"){
 const factor=direction==="asc"?1:-1;
 return [...records].sort((a,b)=>factor*String(a.date).localeCompare(String(b.date))||(b.updatedAt?.seconds??0)-(a.updatedAt?.seconds??0)||(b.number??0)-(a.number??0)||String(a.id??"").localeCompare(String(b.id??"")));
}
export function filterReports(records,filter={},t=today()){
 const upper=Date.parse(t+"T00:00:00Z");
 return sortReports(records.filter(r=>{
  const age=(upper-Date.parse(r.date+"T00:00:00Z"))/86400000;
  return (!filter.region||r.region===filter.region)&&(!filter.fish||r.fish===filter.fish)&&(!filter.outcome||r.outcome===filter.outcome)&&(!filter.days||(age>=0&&age<filter.days));
 }),filter.sort);
}
export function counts(records){return {total:records.length,catches:records.filter(r=>["Balık alıkonuldu","Yakala-bırak"].includes(r.outcome)).length,empty:records.filter(r=>r.outcome==="Boş av").length,observations:records.filter(r=>r.outcome==="Saha gözlemi").length}}
export async function loadReports(signal){
 const res=await fetch(api,{signal,cache:"no-store",headers:{Accept:"application/vnd.github+json"}});
 if(!res.ok)throw Error(res.status===403||res.status===429?"GitHub istek sınırı veya erişim kısıtı. Bir süre sonra yeniden deneyin.":"GitHub raporlarına şu anda ulaşılamıyor ("+res.status+").");
 const arr=await res.json();if(!Array.isArray(arr))throw Error("Geçersiz rapor yanıtı.");
 return arr.map(x=>parseIssue(x)).filter(Boolean);
}
