import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {SESSION_MS,sessionExpiry,remainingSession,member,recordGuestVisit} from "./accounts.js?v=5-9";
import {guestStats} from "./admin-cloud.js?v=5-9";
test("fixed three-hour expiry is based on authentication time, not reload",()=>{
 const auth="Wed, 30 Dec 2026 10:00:00 GMT",start=Date.parse(auth),end=sessionExpiry(auth);
 assert.equal(SESSION_MS,10800000);assert.equal(end,start+SESSION_MS);
 assert.equal(remainingSession(end,start+3600000),7200000);
 assert.equal(remainingSession(end,end),0);assert.equal(remainingSession(end,end+1),0);
 assert.equal(sessionExpiry("invalid"),0);assert.equal(sessionExpiry(null),0);
});
test("unauthenticated code cannot read administrator stats",async()=>{
 assert.equal(member(),false);assert.equal(await recordGuestVisit(),false);await assert.rejects(guestStats,/Yönetici/);
});
test("guest counter is isolated, read only by admin, increments only and is throttled",()=>{
 const r=readFileSync(new URL("./firestore.rules",import.meta.url),"utf8"),block=r.slice(r.indexOf("match /analytics/guestVisits"),r.indexOf("match /{document=**}"));
 assert.match(block,/allow get: if communityAdmin\(\)/);assert.match(block,/allow list, delete: if false/);assert.match(block,/request.auth == null/);assert.match(block,/resource.data.count \+ 1/);assert.match(block,/duration.value\(10, 's'\)/);assert.match(block,/keys\(\).hasOnly\(\['count','updatedAt'\]\)/);
 const s=readFileSync(new URL("./accounts.js",import.meta.url),"utf8");assert.match(s,/browserLocalPersistence/);assert.match(s,/token.authTime/);assert.match(s,/sessionStorage.getItem\('merapusula-guest-v1'\)/);assert.match(s,/increment\(1\)/);
});
