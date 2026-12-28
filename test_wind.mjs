import test from "node:test";
import assert from "node:assert/strict";
import {mountWind,vector,windDensity,sample} from "./wind.js";
test("wind density and interpolated direction stay physically consistent",()=>{
 assert.ok(windDensity(5)<windDensity(10)&&windDensity(10)<windDensity(15)&&windDensity(15)<windDensity(20));
 const n=vector(10,0),s=vector(10,180);
 assert.ok(n.v>0&&s.v<0);
 const p=sample({cols:2,rows:2,values:[n,n,s,s]},50,50,100,100);
 assert.ok(Math.abs(p.v)<1e-9);
});
test("pan and nested zoom never show point fallback; late requests cannot repaint",async()=>{
 const original={document:globalThis.document,window:globalThis.window,fetch:globalThis.fetch,requestAnimationFrame:globalThis.requestAnimationFrame,cancelAnimationFrame:globalThis.cancelAnimationFrame};
 const status=[],handlers=new Map(),canvases=[],requests=[];let strokes=0,raf;
 const ctx={setTransform(){},clearRect(){},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},putImageData(){},beginPath(){},moveTo(){},lineTo(){},stroke(){strokes++},createLinearGradient(){return {addColorStop(){}}}};
 globalThis.window={devicePixelRatio:1};globalThis.document={createElement(){const c={hidden:false,isConnected:true,setAttribute(){},getContext(){return ctx},remove(){this.isConnected=false}};canvases.push(c);return c}};
 globalThis.requestAnimationFrame=cb=>{raf=cb;return 1};globalThis.cancelAnimationFrame=()=>{};
 globalThis.fetch=(url,{signal})=>new Promise((resolve,reject)=>{requests.push({url,signal,resolve,reject})});
 const map={containerPointToLatLng:([x,y])=>({lat:40+y/1000,lng:29+x/1000}),on(types,fn){for(const t of types.split(" "))handlers.set(t,fn)},off(types){for(const t of types.split(" "))handlers.delete(t)}};
 const event=type=>handlers.get(type)({type});
 let layer;try{
  layer=mountWind({map,container:{clientWidth:400,clientHeight:230,append(){}},row:{wind:12,wind_dir:90,time:"2026-12-28T21:00"},days:3,showColors:()=>true,onStatus:s=>status.push(s)});
  assert.equal(status.at(-1),"loading");raf(10);assert.equal(strokes,0);
  event("movestart");event("zoomstart");assert.equal(status.at(-1),"moving");assert.ok(requests[0].signal.aborted);
  event("zoomend");assert.equal(status.at(-1),"moving");
  event("moveend");assert.equal(status.at(-1),"loading");raf(30);assert.equal(strokes,0);
  const response={ok:true,json:async()=>Array.from({length:20},()=>({hourly:{time:["2026-12-28T21:00"],wind_speed_10m:[10],wind_direction_10m:[0]}}))};
  requests[0].resolve(response);await new Promise(r=>setImmediate(r));assert.equal(status.at(-1),"loading");
  await new Promise(r=>setTimeout(r,730));
  // The earlier result may be cached; it may only be used after the debounce and for matching coordinates.
  if(requests.length>1){requests.at(-1).resolve(response);await new Promise(r=>setImmediate(r))}
  assert.equal(status.at(-1),"regional");assert.equal(canvases[1].hidden,false);
  event("movestart");assert.equal(canvases[1].hidden,true);event("moveend");
  layer.stop();assert.equal(handlers.size,0);assert.ok(canvases.every(x=>!x.isConnected));
 }finally{layer?.stop();Object.assign(globalThis,original)}
});
