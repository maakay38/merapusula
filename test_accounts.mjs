import assert from "node:assert/strict";
import test from "node:test";
import * as A from "./accounts.js";
test("guest cannot access or write account data", async()=>{
 assert.equal(A.member(),false);assert.deepEqual(A.read("favorites"),[]);
 await assert.rejects(A.write("favorites",[]),/üye hesabı/);
});
test("record chunk serialization preserves unicode and coordinates",()=>{
 const list=[{name:"Dragos 🎣",lat:40.905,lon:29.149,note:"a".repeat(119998)+"🎣"+"ğ".repeat(140010)}];
 const parts=A.encode(list);assert.ok(parts.length>=3);assert.deepEqual(A.decode(parts),list);
});
test("invalid record and oversized data fail safely",()=>{
 assert.throws(()=>A.encode(null),/Geçersiz/);
 assert.throws(()=>A.encode(["x".repeat(4800001)]),/depolama sınırına/);
});

test("guest cannot export or delete member data",async()=>{await assert.rejects(()=>A.exportData(),/doğrulanmış/);await assert.rejects(()=>A.deleteOwnAccount(),/doğrulanmış/);});
