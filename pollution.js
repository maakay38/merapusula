// V4.5 · Local observations and recent modeled rainfall; not a pollution detector.
export const fields={
 mucus:["Bilinmiyor","Gözlenmedi","Az / şüpheli","Yoğun / yaygın"],
 algae:["Bilinmiyor","Gözlenmedi","Az","Yoğun"],
 litter:["Bilinmiyor","Gözlenmedi","Az","Yoğun"],
 clarity:["Bilinmiyor","Berrak görünüyor","Hafif bulanık","Çok bulanık"],
 oil:["Bilinmiyor","Gözlenmedi","Şüpheli tabaka"],
 odor:["Bilinmiyor","Gözlenmedi","Belirgin koku"],
 dead:["Bilinmiyor","Gözlenmedi","Gözlendi"]
};
export const labels={mucus:"Müsilaj şüphesi",algae:"Yosun",litter:"Kıyı atığı",clarity:"Su berraklığı",oil:"Yağ / kimyasal tabaka şüphesi",odor:"Olağandışı koku",dead:"Balık ölümü"};
export const MAX_REPORTS=30,MAX_PHOTO=140000,NEAR_KM=1;
export const source={rain:"https://open-meteo.com/en/docs",monitor:"https://cevre.ibb.istanbul/deniz-hizmetleri-sube-mudurlugu/marmara-denizinde-musilaj-problemi/",report:"https://alo181.gov.tr/",ministry:"https://cygm.csb.gov.tr/deniz-ve-kiyi-yonetimi-i-83469"};
const finite=v=>typeof v==="number"&&Number.isFinite(v);
export const validCoord=(lat,lon)=>finite(lat)&&finite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180;
export const timeMs=t=>typeof t==="string"&&/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(t)?Date.parse(t+"+03:00"):NaN;
export const nowLocal=(ms=Date.now())=>new Date(ms+10800000).toISOString().slice(0,16);
export function distance(a,b){
 if(!validCoord(a?.lat,a?.lon)||!validCoord(b?.lat,b?.lon))return Infinity;
 const rad=x=>x*Math.PI/180,dlat=rad(b.lat-a.lat),dlon=rad(b.lon-a.lon),h=Math.sin(dlat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dlon/2)**2;
 return 6371*2*Math.asin(Math.sqrt(Math.min(1,h)));
}
export function photoOK(v){return typeof v==="string"&&v.length<=MAX_PHOTO&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v)}
export function validReport(o,now=Date.now()){
 if(!o||typeof o.id!=="string"||!o.id||typeof o.name!=="string"||!validCoord(o.lat,o.lon)||!Number.isFinite(timeMs(o.time))||timeMs(o.time)>now||typeof o.note!=="string"||o.note.length>500)return false;
 if(!Object.entries(fields).every(([k,vals])=>vals.includes(o[k])))return false;
 return (Object.keys(fields).some(k=>o[k]!=="Bilinmiyor")||o.note.trim()||photoOK(o.photo))&&(!o.photo||photoOK(o.photo))?true:false;
}
export function classify(o){
 if(!o)return {level:"unknown",title:"Gözlem yok",reason:"Su kalitesi bilinmiyor."};
 const high=[],caution=[];
 if(o.mucus==="Yoğun / yaygın")high.push("Yoğun müsilaj şüphesi");
 if(o.oil==="Şüpheli tabaka")high.push("Şüpheli yağ / kimyasal tabaka");
 if(o.odor==="Belirgin koku")high.push("Olağandışı koku");
 if(o.dead==="Gözlendi")high.push("Balık ölümü");
 if(o.mucus==="Az / şüpheli")caution.push("Müsilaj şüphesi");
 if(o.algae==="Yoğun"||o.algae==="Az")caution.push("Yosun");
 if(o.litter==="Yoğun"||o.litter==="Az")caution.push("Kıyı atığı");
 if(o.clarity==="Çok bulanık"||o.clarity==="Hafif bulanık")caution.push("Bulanıklık");
 if(high.length)return {level:"high",title:"Kirlilik şüphesi · uzak dur",reason:[...high,...caution].join(" · ")+". Avı erteleyin; ilgili kuruma bildirin."};
 if(caution.length)return {level:"caution",title:"Saha kontrolü gerekli",reason:caution.join(" · ")+". Görsel gözlem kirliliği kesinleştirmez."};
 return {level:"unknown",title:"Görsel kayıt · ölçüm değil",reason:"Gözlemlenen belirti bildirilmemiş olabilir. Bu, suyun temiz veya güvenli olduğunu kanıtlamaz."};
}
export function reportsIn(list,p,hours=24,nearOnly=false,now=Date.now()){
 return list.filter(o=>validReport(o,now)&&(!hours||now-timeMs(o.time)<=hours*3600000)&&(!nearOnly||distance(o,p)<=NEAR_KM)).sort((a,b)=>timeMs(b.time)-timeMs(a.time));
}
export function localSummary(list,p,now=Date.now()){
 const recent=reportsIn(list,p,24,true,now),older=reportsIn(list,p,168,true,now),risk=recent.map(classify),high=risk.find(x=>x.level==="high"),caution=risk.find(x=>x.level==="caution");
 return {recent:recent.length,older:older.length,latest:recent[0]||older[0]||null,level:high?"high":caution?"caution":"unknown",title:high?"Yakında ciddi şüphe kaydı":caution?"Yakında kontrol gerektiren kayıt":recent.length?"Yakında görsel kayıt var":"Yakın çevrede güncel kayıt yok",reason:high||caution||null};
}
export function rainfall(json,now=Date.now()){
 const times=json?.hourly?.time,values=json?.hourly?.precipitation;
 if(!Array.isArray(times)||!Array.isArray(values)||times.length!==values.length||json?.hourly_units?.precipitation!=="mm")throw Error("Yağış model verisi doğrulanamadı.");
 const cutoff=Math.floor(now/3600000)*3600000,byTime=new Map(),duplicates=new Set();
 for(let i=0;i<times.length;i++){const t=timeMs(times[i]),v=values[i];if(!Number.isFinite(t)||t%3600000!==0||t>cutoff)continue;if(byTime.has(t)){duplicates.add(t);continue}byTime.set(t,finite(v)&&v>=0?v:null)}
 const sum=hours=>{
  let count=0,total=0,wet=0,max=0;
  for(let i=0;i<hours;i++){const t=cutoff-i*3600000,v=byTime.get(t);if(duplicates.has(t)||!finite(v))continue;count++;total+=v;if(v>0)wet++;max=Math.max(max,v)}
  return {hours,count,total:count===hours?Math.round(total*100)/100:null,wet:count===hours?wet:null,max:count===hours?max:null};
 };
 return {at:now,end:nowLocal(cutoff),past24:sum(24),past72:sum(72)};
}
export function rainHint(r){
 if(!r||r.past24.total===null||r.past72.total===null)return {level:"unknown",title:"Yağış bağlamı eksik",reason:"Saatlik model kapsamı tam değilse toplam veya kirlilik sonucu üretilmez."};
 const a=r.past24.total,b=r.past72.total;
 if(a>=10||b>=20)return {level:"caution",title:"Yağış sonrası kıyıyı kontrol edin",reason:"Model yağış toplamı uygulamanın dikkat eşiğini aşıyor. Akış ve birikinti mümkün; müsilaj/kirlilik ölçülmüş değildir."};
 if(a>0||b>0)return {level:"unknown",title:"Yakın zamanda model yağışı var",reason:"Dere ağızları ve su renginde değişimi yerinde gözleyin. Yağış kirliliği kanıtlamaz."};
 return {level:"unknown",title:"Modelde yağış kaydı yok",reason:"Yağış olmaması su kalitesi veya müsilaj hakkında sonuç vermez."};
}
export async function fetchRain(lat,lon){
 if(!validCoord(lat,lon))throw Error("Koordinat geçersiz.");
 const params=new URLSearchParams({latitude:lat,longitude:lon,hourly:"precipitation",past_days:3,forecast_days:1,timezone:"Europe/Istanbul",cell_selection:"nearest"});
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),15000);
 try{const res=await fetch("https://api.open-meteo.com/v1/forecast?"+params,{signal:c.signal});if(!res.ok)throw Error("Open-Meteo yanıt vermedi ("+res.status+").");return rainfall(await res.json())}finally{clearTimeout(timer)}
}
