// V4.1 · local observations and on-demand OSM facilities (no bulk polling)
export const POI_SOURCE="https://www.openstreetmap.org/copyright";
export const POI_RADIUS=1500;
export const POI_TYPES={"parking":"Otopark","toilets":"Tuvalet","water":"İçme suyu","tackle":"Balık avı malzemesi","market":"Market","food":"Kafe / yemek","transport":"Toplu taşıma"};
export const SUBSTRATES=["Bilinmiyor","Kumluk / çamurlu","Taşlık / kayalık","Karışık","Yosunlu"];
export const ACCESS=["Bilinmiyor","Yürüyerek kolay","Merdiven / zor yaklaşım","Erişim kısıtlı"];
export const LIGHTING=["Bilinmiyor","Aydınlatılmış","Karanlık / zayıf"];
export const SITE_RISK=["Bilinmiyor","Kaygan taş / zemin","Dalga alan kıyı","Dik kenar / düşme riski","Gözlemde belirgin tehlike yok"];
export const PARKING=["Bilinmiyor","Yakında gözlemledim","Bulamadım"];
const GEO=6371000;
export function distanceM(a,b,c,d){const r=x=>x*Math.PI/180,da=r(c-a),dl=r(d-b),x=Math.sin(da/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(dl/2)**2;return Math.round(2*GEO*Math.asin(Math.min(1,Math.sqrt(x))))}
export const poiKey=(lat,lon)=>Number(lat).toFixed(4)+","+Number(lon).toFixed(4);
export const osmURL=(lat,lon,zoom=16)=>"https://www.openstreetmap.org/?mlat="+Number(lat).toFixed(6)+"&mlon="+Number(lon).toFixed(6)+"#map="+zoom+"/"+Number(lat).toFixed(6)+"/"+Number(lon).toFixed(6);
function cat(t){
 if(t.amenity==="parking")return "parking";
 if(t.amenity==="toilets")return "toilets";
 if(t.amenity==="drinking_water")return "water";
 if(t.shop==="fishing"||(["sports","outdoor"].includes(t.shop)&&String(t.sport||"").split(";").includes("fishing")))return "tackle";
 if(["supermarket","convenience","greengrocer"].includes(t.shop))return "market";
 if(["cafe","restaurant","fast_food"].includes(t.amenity))return "food";
 if(t.highway==="bus_stop"||t.railway==="station"||t.railway==="tram_stop"||t.public_transport==="station"||t.amenity==="ferry_terminal")return "transport";
 return null
}
export function normalizePOIs(j,lat,lon){
 if(!j||!Array.isArray(j.elements)||j.remark&&/error|timeout|runtime/i.test(j.remark))throw Error("Eksik harita yanıtı");
 const out=[],seen=new Set();
 for(const x of j.elements){
  const t=x.tags||{},kind=cat(t),y=x.lat??x.center?.lat,z=x.lon??x.center?.lon;
  if(!kind||!Number.isFinite(y)||!Number.isFinite(z)||["no","private"].includes(t.access)||t.parking==="private")continue;
  const distance=distanceM(lat,lon,y,z);if(distance>POI_RADIUS)continue;
  const name=String(t.name||t.brand||POI_TYPES[kind]).slice(0,120),key=kind+"|"+name.toLocaleLowerCase("tr")+"|"+y.toFixed(4)+"|"+z.toFixed(4);
  if(seen.has(key))continue;seen.add(key);
  out.push({kind,name,distance,lat:y,lon:z,fee:t.fee==="yes"?"Ücretli olarak işaretli":t.fee==="no"?"Ücretsiz olarak işaretli":"",access:t.access==="customers"?"Müşterilere özel":t.access==="permissive"?"İzinli erişim etiketi":"Erişim doğrulanmadı"});
 }
 const sorted=out.sort((a,b)=>a.distance-b.distance),counts={};return sorted.filter(x=>(counts[x.kind]=(counts[x.kind]||0)+1)<=24)
}
const prefix="sahil-v41-poi:";let pending=null,last=0;
export function cachedPOIs(lat,lon){try{const x=JSON.parse(localStorage.getItem(prefix+poiKey(lat,lon))||"null");if(x&&Date.now()-x.at<86400000&&Array.isArray(x.items))return x}catch{}return null}
function cachePOIs(lat,lon,result){try{const keys=Object.keys(localStorage).filter(k=>k.startsWith(prefix));if(keys.length>=20&&!keys.includes(prefix+poiKey(lat,lon))){keys.sort((a,b)=>(JSON.parse(localStorage.getItem(a)||"{}").at||0)-(JSON.parse(localStorage.getItem(b)||"{}").at||0));localStorage.removeItem(keys[0])}localStorage.setItem(prefix+poiKey(lat,lon),JSON.stringify(result))}catch{}}
export function overpassQuery(lat,lon){if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)throw Error("Geçersiz koordinat");const dy=POI_RADIUS/111320,dx=POI_RADIUS/(111320*Math.max(.01,Math.cos(lat*Math.PI/180)));const near="("+[lat-dy,lon-dx,lat+dy,lon+dx].map(v=>v.toFixed(5)).join(",")+")";return '[out:json][timeout:15];(nwr'+near+'["amenity"~"^(parking|toilets|drinking_water|cafe|restaurant|fast_food|ferry_terminal)$"];nwr'+near+'["shop"~"^(fishing|supermarket|convenience|greengrocer)$"];nwr'+near+'["shop"~"^(sports|outdoor)$"]["sport"~"(^|;)fishing(;|$)"];nwr'+near+'["highway"="bus_stop"];nwr'+near+'["railway"~"^(station|tram_stop)$"];nwr'+near+'["public_transport"="station"];);out center;'}
export async function findPOIs(lat,lon){
 const cached=cachedPOIs(lat,lon);if(cached)return cached;
 const key=poiKey(lat,lon);if(pending){if(pending.key===key)return pending.task;throw Error("Önceki çevre sorgusu sürüyor.")}
 if(Date.now()-last<30000)throw Error("Servisi korumak için yeni sorgudan önce 30 saniye bekleyin.");
 last=Date.now();
 const task=(async()=>{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
 try{const url="https://overpass.private.coffee/api/interpreter?data="+encodeURIComponent(overpassQuery(lat,lon));const resp=await fetch(url,{signal:controller.signal,headers:{Accept:"application/json"}});if(!resp.ok)throw Error("Harita servisi yanıt vermedi ("+resp.status+").");const result={at:Date.now(),items:normalizePOIs(await resp.json(),lat,lon)};cachePOIs(lat,lon,result);return result}
 catch(e){if(e?.name==="AbortError")throw Error("Çevre sorgusu zaman aşımına uğradı.");throw e}finally{clearTimeout(timer);pending=null}})();
 pending={key,task};return task
}
export function candidateFish(observation,depth){
 if(observation?.access==="Erişim kısıtlı")return [];
 if(depth?.kind==="water"&&depth.depth>50)return [];
 const sub=observation?.substrate,shore=observation?.shore;
 if(sub==="Kumluk / çamurlu")return ["Mırmır","Çipura","Mezgit","Tekir","Barbunya","Levrek"];
 if(sub==="Taşlık / kayalık"||sub==="Yosunlu"||shore==="Kayalık / mendirek")return ["Karagöz","Sargoz","Eşkina","Levrek","İsparoz (İspari)","İzmarit"];
 if(shore==="İskele / rıhtım")return ["İstavrit","Zargana","İzmarit","Lüfer","Kefal"];
 if(depth?.kind==="water"&&depth.depth<5)return ["Zargana","Levrek","Kefal","Mırmır","Çipura"];
 return ["İstavrit","Zargana","Levrek","Lüfer","İzmarit","Mezgit"];
}
