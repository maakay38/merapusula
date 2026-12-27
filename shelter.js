// V4.2: relative coastal weather comparison, not a shoreline/safety model.
import * as M from "./model.js?v=marmara-1";
const RAD=Math.PI/180;
export function distanceKm(a,b){const dlat=(b.lat-a.lat)*RAD,dlon=(b.lon-a.lon)*RAD,x=Math.sin(dlat/2)**2+Math.cos(a.lat*RAD)*Math.cos(b.lat*RAD)*Math.sin(dlon/2)**2;return 6371*2*Math.asin(Math.sqrt(Math.min(1,x)))}
export const pointKey=p=>[p.lat.toFixed(5),p.lon.toFixed(5)].join(",");
export function candidates(base,points,radius){const unique=new Map([[pointKey(base),base]]);for(const p of points)if(!unique.has(pointKey(p)))unique.set(pointKey(p),p);return [...unique.values()].map(p=>({...p,distance:distanceKm(base,p),base:pointKey(p)===pointKey(base)})).filter(p=>p.distance<=radius).sort((a,b)=>a.distance-b.distance||a.name.localeCompare(b.name,"tr"))}
// Hand-assigned broad open-water bearings for recognizable coastal stretches.
// Not measurements of the exact point or micro-shelter; unmapped and island locations remain unknown.
const bearings=new Map();
function ref(deg,names){for(const n of names.split("|"))bearings.set(n,deg)}
ref(270,"Beykoz sahil|Paşabahçe sahil|Çubuklu sahil|Kanlıca sahil|Anadolu Hisarı|Kandilli sahil|Çengelköy sahil|Beylerbeyi sahil|Kuzguncuk sahil|Üsküdar sahil|Salacak - Kız Kulesi|Harem sahil|İstanbul - Anadolu Kavağı");
ref(225,"Caddebostan sahil|Suadiye sahil|Bostancı sahil|Küçükyalı sahil|İdealtepe sahil|Maltepe sahil|Maltepe - Dragos sahil|Kartal sahil|Pendik sahil");
ref(180,"İstanbul - Silivri|İstanbul - Selimpaşa|İstanbul - Kumburgaz|İstanbul - Florya|İstanbul - Yeşilköy|İstanbul - Bakırköy|İstanbul - Zeytinburnu|İstanbul - Yenikapı|İstanbul - Kumkapı|Tekirdağ - Yeniçiftlik|Tekirdağ - Sultanköy|Tekirdağ - Süleymanpaşa|Tekirdağ - Barbaros|Tekirdağ - Kumbağ|Tekirdağ - Şarköy|Kocaeli - Hereke|Kocaeli - Körfez (Tütünçiftlik)|Kocaeli - Derince");
ref(90,"İstanbul - Kabataş|İstanbul - Beşiktaş|İstanbul - Ortaköy|İstanbul - Kuruçeşme|İstanbul - Arnavutköy|İstanbul - Bebek|İstanbul - Rumelihisarı|İstanbul - Emirgan|İstanbul - İstinye|İstanbul - Yeniköy|İstanbul - Tarabya|İstanbul - Büyükdere|İstanbul - Sarıyer|İstanbul - Rumelikavağı");
ref(0,"Bursa - Mudanya|Bursa - Güzelyalı|Bursa - Trilye|Bursa - Kumyaka|Bursa - Kurşunlu|Bursa - Eğerce|Bursa - Bayramdere|Bursa - Eşkel|Yalova - Altınova|Yalova - Tavşanlı|Yalova - Çiftlikköy|Yalova - Yalova merkez|Yalova - Çınarcık|Yalova - Esenköy|Kocaeli - Gölcük|Kocaeli - Değirmendere|Kocaeli - Halıdere|Kocaeli - Ulaşlı|Kocaeli - Karamürsel|Kocaeli - Ereğli|İstanbul - Karaburun|İstanbul - Kilyos|İstanbul - Riva|Sakarya - Karasu|Sakarya - Kocaali|Sakarya - Melenağzı");
export function shoreBearing(p,reference){return reference&&Math.abs(reference.lat-p.lat)<.00002&&Math.abs(reference.lon-p.lon)<.00002?bearings.get(p.name)??null:null}
export function exposure(from,bearing){if(M.num(from)===null||from<0||from>360||M.num(bearing)===null)return null;const c=Math.cos((from-bearing)*RAD);return {factor:c,kind:c>.5?"onshore":c<-.5?"offshore":"cross",label:c>.5?"Denizden kıyıya":c<-.5?"Karadan denize":"Kıyıya yandan"}}
const strength={normal:0,caution:1,unknown:2,high:3};
export function evaluate(result,time,duration,bearing=null){
 const list=Array.from({length:duration+1},(_,i)=>result?.rows?.find(r=>r.time===M.hourAdd(time,i))||null),first=list[0];
 const risks=list.map(r=>r?M.assess(r):{level:"unknown",reason:"Saatlik veri yok."});
 const worst=risks.reduce((a,b)=>strength[b.level]>strength[a.level]?b:a);
 const max=k=>list.every(r=>M.num(r?.[k])!==null&&r[k]>=0)?Math.max(...list.map(r=>r[k])):null;
 const wind=max("wind"),gust=max("gust"),wave=max("wave"),rain=max("rain");
 const direction=exposure(first?.wind_dir,bearing),waveDirection=exposure(first?.wave_dir,bearing);
 // Direction is qualitative only: no invented local speed, no threshold reduction.
 let score=null;
 if(worst.level==="normal"||worst.level==="caution"){
  const base=100-35*Math.min(1,wind/30)-25*Math.min(1,gust/40)-30*Math.min(1,wave/.8)-10*Math.min(1,rain/7.5);
  const winds=list.map(r=>exposure(r?.wind_dir,bearing)),waves=list.map(r=>exposure(r?.wave_dir,bearing));
  // Penalize likely exposure only; never reward an inferred offshore direction or treat unknown as sheltered.
  const penalty=Math.max(0,...winds.map((x,i)=>x?Math.max(0,x.factor)*Math.min(1,list[i].wind/15)*5:0))+Math.max(0,...waves.map((x,i)=>x?Math.max(0,x.factor)*Math.min(1,list[i].wave/.4)*5:0));
  score=Math.max(0,Math.min(worst.level==="caution"?59:100,Math.round(base-penalty)));
 }
 return {level:worst.level,reason:worst.reason,score,wind,gust,wave,rain,first,direction,waveDirection,bearing};
}
export function compare(a,b){return strength[a.q.level]-strength[b.q.level]||(b.q.score??-1)-(a.q.score??-1)||a.p.distance-b.p.distance||a.p.name.localeCompare(b.p.name,"tr")}
export function datesFrom(time,days=7){const start=time.slice(0,10)+"T00:00";return Array.from({length:days},(_,i)=>M.hourAdd(start,i*24).slice(0,10))}
export function allowedHours(day,now,duration,lastDay){return Array.from({length:24},(_,i)=>day+"T"+String(i).padStart(2,"0")+":00").filter(t=>t>=now.slice(0,13)+":00"&&M.hourAdd(t,duration)<=lastDay+"T23:00")}
