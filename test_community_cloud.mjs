import test from "node:test";
import assert from "node:assert/strict";
import {prepare,validPhoto,MAX_PHOTO} from "./community-cloud.js";
import * as Q from "./community.js";
const r={date:"2026-11-08",period:"Gece",region:Q.regions[0],place:Q.hidden,fish:"Belirtilmedi",outcome:"Boş av",count:0,method:"Dip oltası",bait:"Hamsi",wind:"Hafif",wave:"Sakin",clarity:"Berrak",note:"Test"};
test("report strips owner, status and private coordinates",()=>{const v=prepare({...r,ownerUid:"other",status:"approved",lat:1,lon:2,email:"x@y"},"Balıkçı");assert.equal(v.author,"Balıkçı");assert.equal(v.status,undefined);assert.equal(v.ownerUid,undefined);assert.equal(v.lat,undefined);assert.equal(v.email,undefined)});
test("reject email nickname, invalid outcome count, foreign place",()=>{assert.throws(()=>prepare(r,"a@b.com"));assert.throws(()=>prepare({...r,count:9},"Balıkçı"));assert.throws(()=>prepare({...r,place:"Özel koordinat"},"Balıkçı"))});
test("bounded JPEG only",()=>{assert.ok(validPhoto(""));assert.ok(validPhoto("data:image/jpeg;base64,AAAA"));assert.ok(!validPhoto("data:image/svg+xml;base64,AAAA"));assert.ok(!validPhoto("data:image/jpeg;base64,"+"A".repeat(MAX_PHOTO)));assert.ok(!validPhoto("data:image/jpeg;base64,<script>"))});
