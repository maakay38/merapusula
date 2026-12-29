// V4.4 · practical starting-weight rules, not hydrodynamic simulations.
import D from "./data.js?v=5-5-fish";
import * as M from "./model.js?v=5-5-fish";
export const AUTO="Otomatik";
export const rigLabels={metal:"Metal jig",head:"Jighead + silikon",hard:"Kaşık / maket balık",bottom:"Yemli dip kurşunu",float:"Şamandıralı takım",sabiki:"Çapari kurşunu"};
export const techniques=["LRF","Hafif spin","Spin","Shore jig","Dip takımı","Surfcasting","Şamandıra","Çapari"];
const pelagic=new Set(["İstavrit","Kupes","Hamsi","Sardalya","Uskumru","Kolyoz","Tirsi"]);
const weights=[.5,.8,1,1.5,2,2.5,3,3.5,4,5,6,7,8,9,10,12,14,15,16,18,20,22,24,25,28,30,35,40,45,50,55,60,70,80];
export const isNumber=x=>typeof x==="number"&&Number.isFinite(x);
export function options(f){
 if(D.noTarget[f])return [];
 const out=[];
 for(const t of techniques){
  const range=D.ranges[f]?.[t];if(!range)continue;
  if(t==="LRF"||t==="Hafif spin"){
   if(pelagic.has(f)){
    if(f==="İstavrit"){out.push({t,rig:"head",ranges:[[1,2],[2,4],[4,7]]});out.push({t,rig:"metal",ranges:[[3,5],[4,7],[5,10]]})}
    else out.push({t,rig:"metal",ranges:range});
   }else if(f==="Levrek"){out.push({t,rig:"head",ranges:[[3,7],[5,10],[8,14]]});out.push({t,rig:"hard",ranges:[[7,12],[10,18],[12,22]]})}
   else out.push({t,rig:"head",ranges:range});
  }else if(t==="Spin"){
   if(f==="Levrek"){out.push({t,rig:"head",ranges:[[3,7],[5,10],[8,14]]});out.push({t,rig:"hard",ranges:[[7,12],[10,18],[12,22]]})}
   else if(f==="Lüfer"){out.push({t,rig:"hard",ranges:[[10,18],[15,25],[20,30]]});out.push({t,rig:"metal",ranges:[[10,18],[15,25],[20,30]]})}
   else {out.push({t,rig:"metal",ranges:range});out.push({t,rig:"hard",ranges:range})}
  }else if(t==="Shore jig")out.push({t,rig:"metal",ranges:range});
  else if(t==="Şamandıra")out.push({t,rig:"float",ranges:range});
  else if(t==="Çapari")out.push({t,rig:"sabiki",ranges:range});
  else out.push({t,rig:"bottom",ranges:range});
 }
 return out;
}
export function currentInfo(local,model){
 if(local==="Güçlü")return {tier:2,strong:true,source:"Yerinde güçlü akıntı"};
 // Model speed is only an area-scale clue, not measured water flow at shore.
 const ms=isNumber(model)&&model>=0?model:null;
 if(ms!==null&&ms>=1.5)return {tier:2,strong:true,source:"Deniz modeli güçlü akıntı işareti; kıyıda doğrulayın"};
 if(local==="Orta")return {tier:1,strong:false,source:"Yerel orta akıntı"};
 if(local==="Zayıf / durgun")return {tier:ms!==null&&ms>=.5?1:0,strong:false,source:ms!==null&&ms>=.5?"Yerel gözlem ve model farklı; ihtiyatlı orta sınıf":"Yerel zayıf akıntı"};
 if(ms!==null)return {tier:ms>=.5?1:0,strong:false,source:"Model akıntısı · kıyı değeri değil"};
 return {tier:0,strong:false,source:"Akıntı bilinmiyor",unknown:true};
}
export function depthTier(depth,layer){
 if(!isNumber(depth)||depth<0)return 0;
 return layer==="Yüzey"?Math.min(1,depth>=5?1:0):depth>=12?2:depth>=5?1:0;
}
export function conditions({r,depth,layer,current,wind}){
 const raw=isNumber(r?.wind)?r.wind:wind,w=isNumber(raw)&&raw>=0?raw:null,ci=currentInfo(current,r?.current_speed);
 const wt=isNumber(w)&&w>=15?1:0,dt=depthTier(depth,layer),t=Math.min(2,Math.max(dt,ci.tier,wt)+(ci.tier===1&&wt===1&&dt>=1?1:0));
 return {wind:w,ci,tier:t,depthTier:dt,windTier:wt};
}
export function resolveLight(choice,r){
 if(choice!==AUTO)return {mode:choice,source:"Yerel ışık seçimi"};
 if(!r?.time||!r?.sunrise||!r?.sunset)return {mode:"Bilinmiyor",source:"Gün doğumu / batımı tahmini yok"};
 const mins=x=>Date.parse(x+"+03:00")/60000,t=mins(r.time),rise=mins(r.sunrise),set=mins(r.sunset);
 if(![t,rise,set].every(Number.isFinite))return {mode:"Bilinmiyor",source:"Işık verisi yok"};
 if(Math.min(Math.abs(t-rise),Math.abs(t-set))<=45)return {mode:"Alacakaranlık",source:"Gün doğumu / batımı ±45 dk"};
 if(t<rise||t>set)return {mode:"Gece",source:"Güneş ufuk altında"};
 return {mode:[2,3].includes(r.weather_code)?"Bulutlu":"Gündüz",source:"Saat ve model hava kodu"};
}
export const colors={
 natural:{name:"Doğal gümüş / mavi",hex:["#adc0cc","#42718a","#eaf1f2"],hint:"Yem balığına benzer ton; berrak suda başlangıç denemesi."},
 pearl:{name:"İnci beyazı",hex:["#f7fbff","#c8d8e2"],hint:"Açık siluet ve görünürlüğü karşılaştır."},
 chart:{name:"Chartreuse / limon",hex:["#b8eb32","#e6f443"],hint:"Bulanıklıkta kontrast denemesi."},
 gold:{name:"Altın / bakır",hex:["#d4a13f","#b67239"],hint:"Kısıtlı ışıkta yansıma ve farklı kontrast denemesi."},
 dark:{name:"Siyah / koyu mor",hex:["#212730","#5e436f"],hint:"Özellikle üst katmanda siluet denemesi; renk garantisi yok."},
 shrimp:{name:"Doğal karides / kurt",hex:["#cba793","#a66f5c","#e8d1c3"],hint:"Dipteki doğal besine benzer ton ve form."},
 glow:{name:"Fosforlu / glow beyaz",hex:["#e5f9cf","#a6e0bf"],hint:"Düşük ışıkta bir kontrast seçeneği; derinde renk kaybolabilir."}
};
export function palette(f,clarity,light,layer){
 const bottom=layer==="Dip / dip üstü",base=bottom?"shrimp":"natural";
 if(light==="Gece"||light==="Alacakaranlık")return ["dark",clarity==="Bulanık / düşük görünürlük"?"chart":"glow",base].map(k=>colors[k]);
 if(clarity==="Bulanık / düşük görünürlük")return ["chart","pearl","dark"].map(k=>colors[k]);
 if(light==="Bulutlu")return ["gold","pearl",base].map(k=>colors[k]);
 if(clarity==="Berrak")return [base,"pearl","dark"].map(k=>colors[k]);
 return [base,"pearl","chart"].map(k=>colors[k]);
}
export function defaultLayer(f){
 const p=D.profiles[f]?.layer?.toLocaleLowerCase("tr")||"";
 if(p.startsWith("dip")||p.includes("dibe yakın")&&!p.includes("sığ"))return "Dip / dip üstü";
 if(p.startsWith("yüzey"))return "Yüzey";
 return "Orta su";
}
function compatibleRange(o,tier,lo,hi,extra){
 const r=o.ranges[tier];
 // 90% of declared maximum is a voluntary planning reserve, not a rating or safety certification.
 const cap=Math.floor(hi*.9*1000+1e-8)/1000;
 if(o.rig==="float"){
  return extra>=lo&&extra<=cap&&extra>0?{float:true,total:extra,cap}:null;
 }
 if(!r)return null;
 const low=Math.max(r[0],lo-extra),high=Math.min(r[1],cap-extra);
 if(high+1e-8<low)return null;
 const fitting=weights.filter(w=>w+1e-8>=low&&w<=high+1e-8);
 if(!fitting.length)return null;
 return {start:fitting[0],next:fitting[1]??null,low:fitting[0],high:fitting.at(-1),total:Math.round((fitting[0]+extra)*1000)/1000,cap};
}
export function solve(q){
 const {f,r,time,tech,rig,rodTech,lo,hi,extra,depth,layer,current,wind}=q,opts=options(f),c=conditions(q),risk=r?M.assess(r):{level:"unknown",reason:"Hava ve deniz tahmini alınmadı."};
 const base={c,risk,opts,profile:D.profiles[f],level:"planning",matches:[]};
 const stop=reason=>({...base,level:"blocked",reason});
 if(D.noTarget[f])return stop(D.noTarget[f]);
 const closure=M.closure(f,time);if(closure)return stop(closure);
 if(risk.level==="high")return stop("Tahmin yüksek riskli: "+risk.reason+". Takımı ağırlaştırmak riski azaltmaz; avı erteleyin.");
 if(isNumber(c.wind)&&c.wind>=30)return stop("Rüzgâr 30 km/sa veya üzeri; avı erteleyin.");
 if(c.ci.strong)return stop(c.ci.source+". Ağır takım önerilmez; yeri/koşulları yeniden değerlendirin.");
 if(isNumber(depth)&&depth<0)return {...base,level:"missing",reason:"Hedef derinliği 0 veya üzeri olmalıdır."};
 if(isNumber(depth)&&depth>30)return {...base,level:"missing",reason:"30 m üstünde kıyı başlangıç aralıkları doğrulanamaz. Yerel takım ve derinlik bilgisi gerekli."};
 if(!isNumber(lo)||!isNumber(hi)||lo<0||hi<=0||lo>=hi||hi>500)return {...base,level:"missing",reason:"Kamışın üzerinde yazan geçerli min. ve maks. atarı girin."};
 if(!isNumber(extra)||extra<0||extra>hi)return {...base,level:"missing",reason:"Parça dışındaki toplam yükü tartıp girin (0 ise 0 yazın). Şamandırada tüm takımın ağırlığı."};
 let possible=opts.filter(o=>(tech===AUTO||o.t===tech)&&(rodTech===AUTO||o.t===rodTech)&&(rig===AUTO||rig===o.rig));
 if(!possible.length)return {...base,level:"incompatible",reason:"Seçili teknik ve yem tipi bu hedef balığın tanımlı yöntemiyle veya kayıtlı kamışla uyuşmuyor."};
 if(rig===AUTO&&tech!=="Şamandıra"&&possible.some(o=>o.rig!=="float"))possible=possible.filter(o=>o.rig!=="float");
 const matches=possible.map(o=>({...o,fit:compatibleRange(o,c.tier,lo,hi,extra)})).filter(o=>o.fit);
 if(!matches.length)return {...base,level:"incompatible",reason:"Hedef aralığı ile kamış atarı/toplam atış yükü kesişmiyor. Daha ağır veya hafif takımı zorlamayın; uygun kamış/tekniği seçin.",possible};
 const best=matches[0],complete=isNumber(depth)&&depth>=0&&(layer!=="Dip / dip üstü"||depth>0)&&isNumber(c.wind)&&!c.ci.unknown;
 const level=risk.level==="normal"&&complete?"normal":risk.level==="caution"?"caution":"planning";
 return {...base,level,reason:level==="normal"?"Tahmine ve girilen değerlere göre başlangıç denemesi; güvenlik garantisi değildir.":level==="caution"?"Tahminde dikkat eşiği var. Hesap yalnız hazırlık içindir; koşulları yeniden değerlendirin.":"Eksik veya yalnız tahmini koşullar: hesap hazırlık amaçlıdır, av kararı değildir.",matches,best};
}
export function componentLabel(rig){return {metal:"Jig",head:"Jighead",hard:"Sahte / kaşık",bottom:"Kurşun",sabiki:"Çapari kurşunu",float:"Tüm takım"}[rig]||"Parça"}
export function actionHint(rig,layer,tier){
 if(rig==="float")return "Şamandırayı doğal sürüklenmeye bırakın, derinliği küçük adımlarla ayarlayın. Kapasite etiketi atış ağırlığı değildir.";
 if(rig==="bottom")return "Dip temasını takip edin; takım sürekli sürüklenirse önce yeri ve koşulları değiştirin. Taşa takılmayı zorlamayın.";
 if(rig==="sabiki")return "Kısa kontrollü çekiş ve beklemelerle sürünün seviyesini arayın; izinli iğne sayısını doğrulayın.";
 if(rig==="hard")return "Sahte dalış derinliğini ürün etiketinden doğrulayın; stop–go ve kısa tempolu sarım deneyin. Gramaj tek başına derinliği belirlemez.";
 if(rig==="head")return layer==="Yüzey"?"Yavaş sarım ve kısa duraklamalar; hedef katmanı koruyun.":"Kontrollü batış, kısa kaldır–bırak; dibe yakınsa takılmaları önleyin.";
 return tier>=1?"Kompakt / ince metal jig; kontrollü sarım, kısa kaldırış ve düşüş. Misina boşluğu oluşursa önce yer ve tekniği gözden geçirin.":"Yavaş düşüşlü veya ince metal jig; farklı sarım hızlarında seçili katmanı tarayın.";
}
