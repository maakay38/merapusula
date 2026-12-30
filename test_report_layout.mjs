import test from "node:test";
import assert from "node:assert/strict";
import * as Q from "./community.js";
import {readFileSync} from "node:fs";
const rows=[{id:"old",date:"2026-01-01"},{id:"new",date:"2026-12-30"},{id:"mid",date:"2026-10-02"},{id:"boundary",date:"2026-10-01"}];
test("90 days includes today and the previous 89 days, newest first",()=>{
 assert.equal(Q.DEFAULT_REPORT_DAYS,90);assert.equal(Q.cutoffDate(90,"2026-12-30"),"2026-10-02");
 assert.deepEqual(Q.filterReports(rows,{days:90},"2026-12-30").map(x=>x.id),["new","mid"]);
 assert.deepEqual(Q.filterReports(rows,{days:90,sort:"asc"},"2026-12-30").map(x=>x.id),["mid","new"]);
 assert.equal(Q.filterReports(rows,{days:0},"2026-12-30").length,4);
});
test("query pagination and report photo viewer are enabled",()=>{
 const app=readFileSync(new URL("./app.js",import.meta.url),"utf8"),cloud=readFileSync(new URL("./community-cloud.js",import.meta.url),"utf8");
 assert.match(app,/data-report-photo/);assert.match(app,/dlg\.showModal\(\)/);assert.match(app,/Av tekniği/);assert.match(app,/Yem \/ takım/);assert.match(app,/comMore/);
 assert.match(cloud,/S.orderBy\("date",direction\)/);assert.match(cloud,/S.startAfter\(cursor\)/);assert.match(cloud,/failed-precondition/);
 const indexes=JSON.parse(readFileSync(new URL("./firestore.indexes.json",import.meta.url),"utf8"));assert.equal(indexes.indexes.length,3);
});
