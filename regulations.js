// V4.6 · 6/2 amateur fishing regulation, verified 2026-12-27.
import D from "./data.js?v=marmara-1";
export const sources={
 base:"https://www.resmigazete.gov.tr/eskiler/2024/08/20240811-4.htm",
 amendment25:"https://www.resmigazete.gov.tr/eskiler/2025/04/20250416-4.htm",
 amendment26:"https://www.resmigazete.gov.tr/eskiler/2026/09/20260916-5.pdf",
 consolidated:"https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatNo=40946&MevzuatTertip=5&MevzuatTur=9",
 traffic:"https://www.resmigazete.gov.tr/eskiler/2019/08/20190815-18.pdf",
 ministry:"https://istanbul.tarimorman.gov.tr/"
};
const dms=(d,m,s)=>d+m/60+s/3600;
const coord=(a,b,c,d,e,f)=>[dms(a,b,c),dms(d,e,f)];
const shape=(id,name,region,article,points,source="base",detail="Su ürünleri avcılığı yasak; yalnız mevzuatta verilen deniz alanı.")=>({id,name,region,article,points,source,detail,kind:"polygon"});
export const zones=[
 shape("bridge","1915 Çanakkale Köprüsü","Çanakkale Boğazı","17/1-k · Harita 15",[
 coord(40,19,49.81,26,39,33.24),coord(40,19,42.26,26,39,11.62),coord(40,20,49.23,26,37,0.13),coord(40,21,1.88,26,37,16.03)],"amendment26"),
 shape("ido","Yalova İDO iskelesi önü","Yalova","17/1-l · Harita 16",[
 coord(40,39,42.41,29,16,43.24),coord(40,39,46.16,29,16,43.93),coord(40,39,45.69,29,16,49.46),coord(40,39,36.87,29,16,47.06)]),
 shape("osman","Osmangazi Köprüsü","Yalova / Kocaeli","17/1-m · Harita 17",[
 coord(40,44,12.7,29,30,59.22),coord(40,46,8.11,29,31,22.69),coord(40,46,11.03,29,30,46.15),coord(40,43,55.02,29,30,30.06)]),
 shape("edremit","Edremit yapay resif alanı","Balıkesir · Ege","17/1-i · Harita 13",[
 coord(39,33,17.64,26,40,22.26),coord(39,33,13.44,26,41,31.98),coord(39,33,29.28,26,42,18.60),coord(39,33,21.48,26,42,21.54),coord(39,33,1.44,26,41,34.86),coord(39,33,6.18,26,40,18.72)]),
 {id:"gokce",name:"Gökçeada Deniz Parkı",region:"Çanakkale · Ege",article:"17/1-j · Harita 14",source:"base",kind:"reference",points:[coord(40,14,11.16,25,54,43.80),coord(40,14,25.92,25,56,6.72)],detail:"Yıldız Koyu–Çiftlik Koyu kıyısı boyunca denize doğru 1 deniz mili yasak alan. Turuncu kesik çizgi yalnız iki referansı bağlar; kıyı/geometri tam modellenmemiştir."},
 {id:"bosphorus",name:"İstanbul Boğazı trafik ayırım şeridi",region:"İstanbul",article:"17/6 · 2026/26",source:"amendment26",kind:"note",points:[[41.082,29.055]],detail:"Trafik ayırım şeridinde av yasaktır. İşaret yalnız bölgeyi hatırlatır; tüm Boğaz yasak değildir. Resmi güncel seyir haritasından şeridi kontrol edin."},
 {id:"dardanelles",name:"Çanakkale Boğazı trafik ayırım şeridi",region:"Çanakkale",article:"17/6 · 2026/26",source:"amendment26",kind:"note",points:[[40.16,26.39]],detail:"Trafik ayırım şeridinde av yasaktır. İşaret yalnız bölgeyi hatırlatır; şerit sınırı değildir. Resmi güncel seyir haritasını kontrol edin."}
];
export const protectedSpecies=["Akdeniz foku","Akdeniz mercanı","Alakır alası","Altı yarıklı bozcamgöz","Balina köpek balığı","Batmaş bantlı çöpçü balığı","Beyaz çalı","Beyaz deniz dalı","Beyaz yüzgeçli köpekbalığı","Büyük beyaz köpekbalığı","Büyük camgöz (güneşlenen) köpekbalığı","Camgöz","Çekiç köpekbalığı","Çivili köpekbalığı","Denizatı","Deniz alası","Deniz çayırları","Deniz kaplumbağaları","Deniz kulağı","Dikburun harharyas","Dikenli keler","Domuz köpekbalığı","İpeksi köpekbalığı","İri gözlü sapan köpekbalığı","Kazıkkuyruk","Keler","Kemane","Kırmızı mercan","Kırmızı yıldız","Kum köpekbalığı","Lekeli keler","Leopar sazanı","Mahmuzlu camgöz","Mantalar","Mavi köpekbalığı","Maya","Mersin balıkları","Mersin morinası","Minare","Mor deniz dalı","Mühreler","Orfoz","Pina","Sapan köpekbalığı","Sarı deniz dalı","Sivriburun harharyas","Siyah mercan","Uzun kemane","Ticari deniz süngerleri","Yağ balığı","Yağlı balık","Yılan balığı","Yunus ve balinalar"];
export const extraSpecies={"Lagos":{size:"50 cm (E. aeneus); diğer Epinephelus türleri için çizelgeye bakın",limit:"1 adet",closed:"1 Haziran – 31 Ağustos",range:["06-01","08-31"]},"Mavi yüzgeçli orkinos":{size:"Resmi çizelgeyi doğrulayın",limit:"Özel izin ve e-BCD gerekir",closed:"Özel usul / izin",permit:true}};
export const species=[...D.species,...Object.keys(extraSpecies),...protectedSpecies];
export const siteOptions=["Bilinmiyor / kontrol edilmedi","Şamandıralı yüzme alanı (kıyıdan ≤ 200 m)","Deniz askeri yasak bölgesi","Boğaz trafik ayırım şeridi","Liman / balıkçı barınağı / çekek yeri","Fok mağarası / girişi","Hiçbiri gözlenmedi (izin değildir)"];
export const methods=["Kıyıdan olta","Tekneden olta","Dalış"];
const valid=p=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&Math.abs(p.lat)<=90&&Math.abs(p.lon)<=180;
export function segmentDistance(p,a,b){
 const k=111195,cos=Math.cos(p.lat*Math.PI/180);
 const ax=(a[1]-p.lon)*k*cos,ay=(a[0]-p.lat)*k,bx=(b[1]-p.lon)*k*cos,by=(b[0]-p.lat)*k,dx=bx-ax,dy=by-ay,den=dx*dx+dy*dy,t=den?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/den)):0;
 return Math.hypot(ax+t*dx,ay+t*dy);
}
export function pointInPolygon(p,points){
 if(!valid(p)||!Array.isArray(points)||points.length<3)return false;
 let inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){
  const a=points[i],b=points[j];if(segmentDistance(p,a,b)<.1)return true;
  if((a[0]>p.lat)!==(b[0]>p.lat)&&p.lon<(b[1]-a[1])*(p.lat-a[0])/(b[0]-a[0])+a[1])inside=!inside;
 }return inside;
}
export function distanceTo(p,z){
 if(!valid(p))return Infinity;
 let min=Infinity;
 if(z.kind==="polygon"&&pointInPolygon(p,z.points))return 0;
 if(z.points.length===1)return segmentDistance(p,z.points[0],z.points[0]);
 for(let i=1;i<z.points.length;i++)min=Math.min(min,segmentDistance(p,z.points[i-1],z.points[i]));
 if(z.kind==="polygon")min=Math.min(min,segmentDistance(p,z.points.at(-1),z.points[0]));
 return min;
}
export function areaCheck(p){
 if(!valid(p))return {level:"unknown",title:"Koordinat geçersiz",reason:"Geçerli nokta seçin.",matched:[],near:[]};
 const polys=zones.filter(z=>z.kind==="polygon"),matched=polys.filter(z=>pointInPolygon(p,z.points)),near=polys.map(z=>({z,meters:distanceTo(p,z)})).filter(x=>x.meters>0&&x.meters<=250).sort((a,b)=>a.meters-b.meters);
 if(matched.length)return {level:"high",title:"YASAK ALANLA ÇAKIŞIYOR",reason:matched.map(z=>z.name+" ("+z.article+")").join(" · ")+"; burada av yapmayın.",matched,near};
 if(near.length)return {level:"caution",title:"Yasak sınırına yakın",reason:near.map(x=>x.z.name+" · yaklaşık "+Math.round(x.meters)+" m").join(" · ")+". 250 m uyarı mesafesi uygulamaya aittir, ek bir yasal yasak değildir. Kesin koordinatı doğrulayın.",matched,near};
 const refs=zones.filter(z=>z.kind!=="polygon"&&distanceTo(p,z)<(z.id==="gokce"?3000:25000)); // broad reminders, NOT geographic prohibition boundaries
 if(refs.length)return {level:"caution",title:"Bölgesel mevzuat kontrolü",reason:refs.map(z=>z.name).join(" · ")+". Referans yakınlığı hukuki sınır değildir; güncel resmi haritayı kontrol edin.",matched,near,refs};
 return {level:"unknown",title:"Haritalanan alanlarla çakışma yok",reason:"Yalnız bu modülde çizilebilen poligonlar kontrol edildi. Yerel yasak, geçici duyuru, liman ve erişim izinleri doğrulanmadı; bu bir av izni değildir.",matched,near};
}
const dateValid=t=>typeof t==="string"&&/^\d{4}-\d\d-\d\d$/.test(t)&&Number.isFinite(Date.parse(t+"T00:00:00Z"))&&new Date(t+"T00:00:00Z").toISOString().slice(0,10)===t;
export function inRange(md,start,end){return start<=end?md>=start&&md<=end:md>=start||md<=end}
export function speciesCheck(f,t){
 const cat=D.catalog[f]||extraSpecies[f];if(protectedSpecies.includes(f))return {level:"high",title:"Avı tamamen yasak",size:"—",limit:"Alıkonulamaz",closed:"Çizelge 1 · 2026/26"};
 if(!cat)return {level:"unknown",title:"Tür tanımlanmadı",size:"—",limit:"—",closed:"Resmi tür listesine bakın."};
 const result={size:cat.size,limit:cat.limit,closed:cat.closed,title:"Tür kurallarını kontrol edin",level:"unknown"};
 if(!dateValid(t)||t<"2026-09-16"||t>"2028-08-31")return {...result,title:"Bu tarih için kural sürümü doğrulanmadı"};
 const range=extraSpecies[f]?.range?[extraSpecies[f].range]:D.seasonalClosures[f]||[];
 if(range.some(([a,b])=>inRange(t.slice(5),a,b)))return {...result,level:"high",title:"Seçili tarihte av yasağı"};
 if(extraSpecies[f]?.permit)return {...result,level:"caution",title:"Özel izin gerekiyor"};
 if(D.noTarget[f])return {...result,level:"caution",title:"Uygulamada hedef av önerisi yok (güvenlik)"};
 return result;
}
export function siteCheck(site,method,t){
 if(!dateValid(t))return {level:"unknown",title:"Tarih geçersiz"};
 if(site===siteOptions[1]&&inRange(t.slice(5),"04-01","11-15"))return {level:"high",title:"Yüzme alanında dönemsel yasak · Madde 16/5"};
 if(site===siteOptions[2])return {level:"high",title:"Askeri deniz yasak bölgesi · Madde 17/5"};
 if(site===siteOptions[3])return {level:"high",title:"Trafik ayırım şeridi · Madde 17/6"};
 if(site===siteOptions[5])return {level:"high",title:"Fok mağarası / girişi · Madde 17/2"};
 if(site===siteOptions[4]&&method==="Dalış")return {level:"high",title:"Liman / barınakta dalışla av yasak · Madde 17/4"};
 if(site===siteOptions[4])return {level:"caution",title:"Liman erişim ve av kısıtlarını yerinde doğrulayın"};
 if(method==="Dalış")return {level:"caution",title:"Dalış izni, belge ve bölge kısıtları kontrol edilmeli"};
 return {level:"unknown",title:"Saha izni doğrulanmadı"};
}
export function decision(p,f,t,site=siteOptions[0],method=methods[0]){
 const area=areaCheck(p),species=speciesCheck(f,t),local=siteCheck(site,method,t);
 const level=[area,species,local].some(x=>x.level==="high")?"high":[area,species,local].some(x=>x.level==="caution")?"caution":"unknown";
 return {area,species,local,level,title:level==="high"?"AV YAPMAYIN":level==="caution"?"ÖNCE KONTROL EDİN":"YASAL UYGUNLUK DOĞRULANMADI"};
}
