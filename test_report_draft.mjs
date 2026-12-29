import test from "node:test";
import assert from "node:assert/strict";
import * as Q from "./community.js";
const t="2026-12-29",r={date:"2026-11-08",period:"Gece",region:"İstanbul · Avrupa",place:Q.hidden,fish:"Çinekop",outcome:"Yakala-bırak",count:2,method:"Dip oltası",bait:"Türkçe yem & + #",wind:"Hafif",wave:"Sakin",clarity:"Hafif bulanık",note:"Yalnız test; yayımlanmaz."};
test("report draft restores title/body and has blank form fallback",()=>{const d=Q.issueDraft(r,t),url=new URL(d.url);assert.equal(url.searchParams.get("title"),d.title);assert.equal(url.searchParams.get("body"),d.body);assert.equal(d.blankURL,Q.repo+"/issues/new");const parsed=Q.parseIssue({state:"open",number:1,labels:[{name:Q.approval}],body:d.body,user:{login:"test"}},t);assert.equal(parsed.fish,r.fish);assert.equal(parsed.count,r.count);assert.equal(parsed.bait,r.bait);assert.equal(parsed.note,r.note);assert.equal(Q.parseIssue({state:"open",number:1,labels:[],body:d.body},t),null);});
test("invalid reports cannot create draft",()=>{assert.throws(()=>Q.issueDraft({...r,date:"2030-01-01"},t));assert.throws(()=>Q.issueDraft({...r,count:0},t));});
