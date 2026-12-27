// EMODnet Bathymetry: a public DTM, not live sonar or a nautical chart.
export const DEPTH_WMS="https://ows.emodnet-bathymetry.eu/wms";
export const DEPTH_LAYER="emodnet:mean_multicolour";
export const DEPTH_LEGEND=DEPTH_WMS+"?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetLegendGraphic&LAYER="+encodeURIComponent(DEPTH_LAYER)+"&FORMAT=image%2Fpng";
export const DEPTH_INFO="https://emodnet.ec.europa.eu/en/bathymetry";
const cache=new Map(), pending=new Map();
export const depthKey=(lat,lon)=>Number(lat).toFixed(5)+","+Number(lon).toFixed(5);
export const depthURL=(lat,lon)=>"https://rest.emodnet-bathymetry.eu/depth_sample?geom="+encodeURIComponent("POINT("+Number(lon).toFixed(5)+" "+Number(lat).toFixed(5)+")");
const isNum=v=>typeof v==="number"&&Number.isFinite(v);
export function parseDepth(d){
 if(!d||!isNum(d.avg)||Math.abs(d.avg)>11000)return {kind:"missing"};
 // The current DTM REST uses signed elevation: underwater negative, land positive.
 if(d.avg>=0)return {kind:"land"};
 if(isNum(d.max)&&d.max>=0)return {kind:"mixed"};
 const depth=-d.avg;const min=isNum(d.max)&&d.max<0?-d.max:null,max=isNum(d.min)&&d.min<0?-d.min:null;
 const reference=String(d.reference?.identifier||"").toUpperCase();
 const fallback=reference.includes("GEBCO");
 const category=depth<5?"0–5 m · çok sığ":depth<10?"5–10 m · sığ":depth<20?"10–20 m":depth<50?"20–50 m":depth<100?"50–100 m":"100 m üzeri";
 return {kind:"water",depth,min,max,category,interpolated:d.interpolationType===true,fallback,reference:fallback?reference:"EMODnet DTM"};
}
export async function fetchDepth(lat,lon){
 if(!isNum(lat)||!isNum(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return {kind:"missing"};
 const key=depthKey(lat,lon);if(cache.has(key))return cache.get(key);if(pending.has(key))return pending.get(key);
 const task=(async()=>{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);try{const res=await fetch(depthURL(lat,lon),{signal:controller.signal,headers:{Accept:"application/json"}});if(!res.ok)throw Error("HTTP "+res.status);const value=parseDepth(await res.json());if(value.kind!=="missing"){if(cache.size>=120)cache.delete(cache.keys().next().value);cache.set(key,value)}return value}catch{return {kind:"error"}}finally{clearTimeout(timer);pending.delete(key)}})();
 pending.set(key,task);return task;
}
