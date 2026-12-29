// V4.3 · historical regional phenology. Months are not detection probabilities.
import D from "./data.js?v=5-5-fish";
export const MONTHS=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
export const sources={
 migration:{name:"İstanbul Üniversitesi, Marmara balık göçleri (tez, bölüm 2.3.1)",url:"https://nek.istanbul.edu.tr/ekos/TEZ/51808.pdf#page=30"},
 blue:{name:"Ceyhan ve ark., Lüferin Marmara bölgesindeki göç ve üremesi (2007)",url:"https://avesis.comu.edu.tr/yayin/7e075ac1-d22e-4114-8650-b5db1d460fdf/age-growth-and-reproductive-season-of-bluefish-pomatomus-saltatrix-in-the-marmara-region-turkey"},
 blueSpawn:{name:"Marmara ve Karadeniz lüfer üremesi (2019)",url:"https://dergipark.org.tr/en/pub/jaes/article/543111"},
 horse:{name:"Demirel ve Yüksek, T. mediterraneus, Marmara (2013)",url:"https://doi.org/10.1017/S0025315412001014"},
 horseBay:{name:"Koç ve Erdoğan, Bandırma Körfezi istavriti (2019)",url:"https://dergipark.org.tr/tr/pub/baunfbed/article/546640"},
 bonito:{name:"Kahraman ve ark., palamut üremesi (2014)",url:"https://journals.tubitak.gov.tr/zoology/vol38/iss5/12/"},
 sardine:{name:"Şen ve ark., Marmara / Ege sardalya üremesi (2026)",url:"https://reference-global.com/article/10.26881/oahs-2026.1.08"},
 anchovy:{name:"TÜDAV, The Sea of Marmara (2016), Hamsi bölümü",url:"https://www.marmara.gov.tr/uploads/old-site/2022/06/The-Sea-of-Marmara-TUDAV-2016.pdf#page=643"},
 whiting:{name:"Göksungur, Marmara mezgit biyolojisi (2004)",url:"https://katalog.marmara.edu.tr/veriler/yordambt/cokluortam/5C/T0050813.pdf"},
 redMullet:{name:"Şirin ve ark., Marmara tekiri (2022)",url:"https://www.actabiologicaturcica.com/index.php/abt/article/view/944"},
 shallow:{name:"Marmara sığ kıyı balıkları, kış örneklemesi (TÜBİTAK, 2023)",url:"https://journals.tubitak.gov.tr/cgi/viewcontent.cgi?article=3132&context=zoology#page=8"},
 garfish:{name:"Ordu Üniversitesi, Marmara/Karadeniz zargana örnekleri (2018)",url:"https://earsiv.odu.edu.tr/xmlui/handle/11489/146"},
 mackerel:{name:"Türkiye'de kaybolan balık göçleri (Frontiers, 2020)",url:"https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2020.00650/full"},
 region:{name:"Bakanlık/TÜBİTAK MAM, Oşinografi uzmanlık raporu (2020)",url:"https://webdosya.csb.gov.tr/db/mpgm/icerikler/-5.4.5_bat-metr-_os-nograf-_uzmanlik_raporu-20201217141425.pdf#page=57"}
};
const event=(kind,months,text,source,route="")=>({kind,months,text,source,route});
const g=(months,text,source,route)=>event("migration",months,text,source,route);
const u=(months,text,source)=>event("spawn",months,text,source);
const k=(months,text,source="shallow")=>event("shore",months,text,source);
const h=(months,text,source)=>event("historic",months,text,source);
const winter=[12,1,2],all=[1,2,3,4,5,6,7,8,9,10,11,12];
export const phenology={
 "İstavrit":[g([5],"Bazı sürüler Karadeniz'e üreme göçü yapar.","migration","Marmara → Karadeniz"),g([9,10],"Kışlama alanlarına dönüş dönemi olarak bildirilmiştir.","migration","Karadeniz → Marmara"),u([4,5,6,7,8,9],"Sarıkuyruk istavrit (T. mediterraneus): Bandırma'da Nisan–Eylül; başka Marmara çalışmasında Mayıs–Eylül; zirveler yaz aylarında.","horseBay"),u([5,6,7,8,9],"Marmara çalışmasında Mayıs–Eylül, özellikle Temmuz–Ağustos.","horse")],
 "Lüfer":[g([3,4,5],"İlkbaharda kuzeye üreme göçü.","blue","Ege/Akdeniz → Marmara → Karadeniz"),g([9,10],"Erken sonbaharda güneye dönüş; Boğaz ve Marmara geçişi.","blue","Karadeniz → Marmara → Ege/Akdeniz"),u([5,6,7,8],"2012–2013 örnekleminde Mayıs–Ağustos üreme dönemi.","blueSpawn")],
 "Palamut":[g([4,5,6,7,8],"Nisan sonuyla yaz sonu arasında Ege–Marmara geçişleri bildirilmiştir.","migration","Ege → Marmara"),g([11,12],"Kasım–Aralık Ege'ye dönüş geçişi.","migration","Marmara → Ege"),u([6,7],"Araştırmada üreme yoğunluğunun en yüksek olduğu aylar; tamamının sınırı değildir.","bonito"),h([8],"Tarihsel raporda Ağustos ayında Boğaz'dan Marmara'ya giriş bildirilmiştir.","region")],
 "Hamsi":[g([9,10,11],"Sonbaharda Marmara'da kışlama yönünde göç.","migration","Karadeniz → Marmara"),g([3,4,5],"İlkbaharda beslenme ve üreme için kuzeye geçiş.","migration","Marmara → Karadeniz"),u([5,6,7,8],"Bölgesel kaynaklarda Mayıs–Ağustos üreme dönemi.","anchovy")],
 "Sardalya":[u([11,12,1,2,3,4],"2024 örnekleriyle yapılan Marmara/Ege araştırmasında Kasım–Nisan, en yoğun Şubat.","sardine"),k([1],"Sınırlı kış kıyı örneklemesinde Ocak ayında kaydedilmiştir; tüm yıl kıyaslanmamıştır.")],
 "Mezgit":[u(all,"Eski Marmara araştırmasında yıl boyunca üreme, Kasım–Ocak ve Mart–Nisan yoğun dönemleri.","whiting"),h([10],"Bölgesel uzmanlık raporunda Ekim göçü bildirilir; düzenli güncel sürü hareketi bilinmiyor.","region")],
 "Tekir":[u([5,6,7],"Marmara 2017–2018 örnekleminde Mayıs–Temmuz üreme dönemi.","redMullet")],
 "Zargana":[k([10,11],"Kocaeli'nin Marmara ve Karadeniz kıyılarında 2018 sonbahar örnekleri.","garfish"),k([1],"Kış kıyı araştırmasında Ocak kaydı. Bu, en iyi av ayı anlamına gelmez.")],
 "Mırmır":[k([12,1],"Sığ kıyı kış örneklemesinde Aralık ve Ocak kayıtları; yaz ile karşılaştırma yok.")],
 "Minekop (Kötek)":[k([12],"Kış kıyı örnekleminde Aralık ayında bireyler kaydedilmiş.")],
 "Kalkan":[k([12],"Kış kıyı örnekleminde S. maximus Aralık ayında bildirildi; tür ve yasağı doğrula.")],
 "Gelincik":[k([3],"Kış kıyı örneklemesinin Mart bölümünde G. mediterraneus kaydı.")],
 "Gümüş":[k([12,1],"Atherina boyeri için Aralık–Ocak sığ kıyı kayıtları; tüm gümüş türleri için genellenemez.")],
 "Kefal":[k([2,3],"Sarıkulak kefal (Chelon auratus) Şubat–Mart kıyı örnekleminde gözlenmiştir; kefal türleri farklılaşır.")],
 "Kaya balığı":[k([3],"Pomatoschistus marmoratus ve P. bathi için Mart kıyı kayıtları; tüm kaya balıkları için genellenemez.")],
 "Levrek":[h([5],"Bölgesel raporda Mayıs giriş kaydı; tüm kıyılar için yıllık takvim değil.","region")],
 "Uskumru":[h([6,7,8],"Geçmişte yazın Marmara/Ege'de görülürdü; 1970 civarında Boğaz göçleri kesildi, sonradan sınırlı dönüşler bildirildi.","mackerel")],
 "Kolyoz":[h([6,7,8],"Tarihsel yaz dönemi ve Boğaz geçişleri artık düzenli güncel göç sayılmaz.","mackerel")]
};
for(const [alias,parent] of Object.entries(D.sizeAliases||{}))if(phenology[parent])phenology[alias]=phenology[parent];
export const kinds={migration:"Göç",spawn:"Üreme",shore:"Kıyı kaydı",historic:"Tarihsel kayıt"};
export const marks={migration:"G",spawn:"Ü",shore:"K",historic:"T"};
export const dayCount=m=>new Date(Date.UTC(2000,m,0)).getUTCDate();
const md=(m,d)=>String(m).padStart(2,"0")+"-"+String(d).padStart(2,"0");
export function closedOn(f,m,d){const t=md(m,d);return (D.seasonalClosures[f]||[]).some(([a,b])=>a<=b?t>=a&&t<=b:t>=a||t<=b)}
export function monthClosure(f,m){const n=dayCount(m),count=Array.from({length:n},(_,i)=>closedOn(f,m,i+1)).filter(Boolean).length;return count===0?"none":count===n?"full":"partial"}
export function eventsFor(f,m){return (phenology[f]||[]).filter(x=>x.months.includes(m))}
export function legalText(f){const ranges=D.seasonalClosures[f]||[];return ranges.length?ranges.map(([a,b])=>a.split("-").reverse().join(".")+"–"+b.split("-").reverse().join(".")).join(" / ")+" (iki gün dahil)":"Katalogda bu türe ait özel dönem kaydı yok."}
export function status(f,m,d){const events=eventsFor(f,m);if(closedOn(f,m,d))return "closed";if(D.noTarget[f])return "noTarget";if(events.some(x=>x.kind==="spawn"))return "spawn";if(events.some(x=>x.kind==="migration"))return "migration";if(events.some(x=>x.kind==="shore"))return "shore";if(events.some(x=>x.kind==="historic"))return "historic";return "unknown"}
export const statusLabel={closed:"Av yasağı",noTarget:"Hedef önerisi yok",spawn:"Üreme · koruyun",migration:"Göç gözlem adayı",shore:"Kıyı gözlem adayı",historic:"Tarihsel bilgi",unknown:"Aylık veri yok"};
export function monthly(m,d){return D.species.map(f=>({f,status:status(f,m,d),events:eventsFor(f,m)}))}
export function covered(f){return Boolean(phenology[f]?.length||D.seasonalClosures[f]?.length)}
