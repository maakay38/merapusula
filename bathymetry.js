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
async function rawDepth(lat,lon){
 if(!isNum(lat)||!isNum(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return {kind:"missing"};
 const key=depthKey(lat,lon);if(cache.has(key))return cache.get(key);if(pending.has(key))return pending.get(key);
 const task=(async()=>{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);try{const res=await fetch(depthURL(lat,lon),{signal:controller.signal,headers:{Accept:"application/json"}});if(!res.ok)throw Error("HTTP "+res.status);const value=parseDepth(await res.json());if(value.kind!=="missing"){if(cache.size>=120)cache.delete(cache.keys().next().value);cache.set(key,value)}return value}catch{return {kind:"error"}}finally{clearTimeout(timer);pending.delete(key)}})();
 pending.set(key,task);return task;
}

// OSM Carto water-pixel mask; not surveyed coastline geometry.
export const OSM_TILE="https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const imgs=new Map(),masks=new Map(),depthImgs=new Map(),coastCache=new Map();
function bounded(m,k,v){if(m.size>=100&&!m.has(k))m.delete(m.keys().next().value);m.set(k,v);return v}
const tileKey=(x,y,z)=>z+"/"+x+"/"+y;
function cachedImage(m,k,url,cors){if(m.has(k))return m.get(k);const p=new Promise((resolve,reject)=>{const i=new Image();if(cors)i.crossOrigin="anonymous";const t=setTimeout(()=>reject(Error("Tile timeout")),10000);i.onload=()=>{clearTimeout(t);resolve(i)};i.onerror=()=>{clearTimeout(t);reject(Error("Tile unavailable"))};i.src=url}).catch(e=>{m.delete(k);throw e});return bounded(m,k,p)}
export function rememberMapTile(coords,tile){if(tile?.complete&&tile.naturalWidth&&tile.crossOrigin==="anonymous"){const k=tileKey(coords.x,coords.y,coords.z);if(!imgs.has(k))bounded(imgs,k,Promise.resolve(tile))}}
export function isWaterRGB(r,g,b){return Math.abs(r-170)<=3&&Math.abs(g-211)<=3&&Math.abs(b-223)<=3}
export function maskPixels(rgba){const out=new Uint8Array(rgba.length/4);let count=0;for(let p=0,i=0;p<out.length;p++,i+=4)if(rgba[i+3]>200&&isWaterRGB(rgba[i],rgba[i+1],rgba[i+2])){out[p]=1;count++}return {out,count}}
async function osmMask(x,y,z){const k=tileKey(x,y,z);if(masks.has(k))return masks.get(k);const p=(async()=>{const img=await cachedImage(imgs,k,OSM_TILE.replace("{z}",z).replace("{x}",x).replace("{y}",y),true),cv=document.createElement("canvas");cv.width=cv.height=256;const ctx=cv.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,256,256);const {out,count}=maskPixels(ctx.getImageData(0,0,256,256).data),alpha=ctx.createImageData(256,256);for(let p=0;p<out.length;p++)if(out[p])alpha.data[p*4+3]=255;ctx.putImageData(alpha,0,0);return {cv,out,count}})().catch(e=>{masks.delete(k);throw e});return bounded(masks,k,p)}
export function osmPixel(lat,lon,z){const n=2**z,rad=Math.max(-85.05112878,Math.min(85.05112878,lat))*Math.PI/180,px=(lon+180)/360*n*256,py=(1-Math.asinh(Math.tan(rad))/Math.PI)/2*n*256;return {x:Math.floor(px/256),y:Math.floor(py/256),i:Math.min(255,Math.max(0,Math.floor(px%256))),j:Math.min(255,Math.max(0,Math.floor(py%256)))}}
async function pointMask(lat,lon,z=17){try{const {x,y,i,j}=osmPixel(lat,lon,z),{out}=await osmMask(x,y,z);const water=out[j*256+i]===1;let cnt=0,tot=0;for(let dy=-12;dy<=12;dy+=4)for(let dx=-12;dx<=12;dx+=4){const a=i+dx,b=j+dy;if(a>=0&&a<256&&b>=0&&b<256){tot++;cnt+=out[b*256+a]}}return {kind:water?"water":cnt/Math.max(1,tot)>.65?"ambiguous":"surface",ratio:cnt/Math.max(1,tot)}}catch{return {kind:"unknown",ratio:0}}}
function parentWMS(coords){const z=Math.min(13,coords.z),scale=2**(coords.z-z),x=Math.floor(coords.x/scale),y=Math.floor(coords.y/scale),extent=20037508.342789244,side=2*extent/2**z,left=-extent+x*side,top=extent-y*side;const params=new URLSearchParams({SERVICE:"WMS",REQUEST:"GetMap",VERSION:"1.1.1",LAYERS:DEPTH_LAYER,STYLES:"",FORMAT:"image/png",TRANSPARENT:"true",SRS:"EPSG:3857",BBOX:[left,top-side,left+side,top].join(","),WIDTH:"256",HEIGHT:"256"});return {key:tileKey(x,y,z),url:DEPTH_WMS+"?"+params.toString(),sx:(coords.x-x*scale)*256/scale,sy:(coords.y-y*scale)*256/scale,size:256/scale}}
export function createMaskedDepthLayer(L,options={}){const Masked=L.GridLayer.extend({createTile(coords,done){const cv=document.createElement("canvas");cv.width=cv.height=256;cv.setAttribute("aria-hidden","true");cv.style.pointerEvents="none";(async()=>{const mask=await osmMask(coords.x,coords.y,coords.z);if(!mask.count)return;const p=parentWMS(coords),img=await cachedImage(depthImgs,p.key,p.url,false),ctx=cv.getContext("2d");ctx.drawImage(img,p.sx,p.sy,p.size,p.size,0,0,256,256);ctx.globalCompositeOperation="destination-in";ctx.drawImage(mask.cv,0,0);ctx.globalCompositeOperation="source-over"})().then(()=>done(null,cv),e=>done(e,cv));return cv}});return new Masked({...options,tileSize:256,keepBuffer:1,updateWhenIdle:true,maxZoom:19})}
export function offsetPoint(lat,lon,m,bearing){const rad=bearing*Math.PI/180;return {lat:lat+Math.cos(rad)*m/111320,lon:lon+Math.sin(rad)*m/(111320*Math.max(.01,Math.cos(lat*Math.PI/180))),distance:m}}
async function nearbyWater(lat,lon){for(const dist of [150,320]){const group=[];for(const bearing of [225,270,180,0,45,90,135,315]){const p=offsetPoint(lat,lon,dist,bearing),q=await pointMask(p.lat,p.lon,16);if(q.kind==="water")group.push({...p,ratio:q.ratio})}group.sort((a,b)=>b.ratio-a.ratio);for(const p of group.slice(0,2)){const d=await rawDepth(p.lat,p.lon);if(d.kind==="water")return {kind:"nearby",depth:d.depth,distance:p.distance,sampleLat:p.lat,sampleLon:p.lon,reference:d.reference,interpolated:d.interpolated};if(d.kind==="error")return {kind:"coast",water:true}}}return {kind:"coast",water:true}}
export async function fetchDepth(lat,lon,zoom=17){if(!isNum(lat)||!isNum(lon)||Math.abs(lat)>85||Math.abs(lon)>180)return {kind:"missing"};const z=Math.max(16,Math.min(19,Math.round(zoom||17))),key=depthKey(lat,lon)+"@"+z;if(coastCache.has(key))return coastCache.get(key);const task=(async()=>{const [d,w]=await Promise.all([rawDepth(lat,lon),pointMask(lat,lon,z)]);if(w.kind==="water"){if(d.kind==="water")return d;if(d.kind==="land"||d.kind==="mixed")return await nearbyWater(lat,lon);return d.kind==="error"?d:{kind:"coast",water:true}}if(w.kind==="surface"||w.kind==="ambiguous")return {kind:"surface",ambiguous:w.kind==="ambiguous"};if(d.kind==="water")return {...d,maskUnavailable:true};if(d.kind==="land"||d.kind==="mixed")return {kind:"coast",water:false};return d})();bounded(coastCache,key,task);const result=await task;if(result.kind==="error"||result.kind==="missing")coastCache.delete(key);return result}
