import test from "node:test";
import assert from "node:assert/strict";
import * as C from "./migration.js";
test("63 selectable types and size groups; sources for all seasonal events",()=>{assert.equal(C.monthly(12,27).length,63);assert.ok(Object.values(C.phenology).flat().every(e=>C.sources[e.source]&&e.months.every(m=>m>=1&&m<=12)))});
test("inclusive Palamut dates, full and partial months",()=>{assert.equal(C.monthClosure("Palamut",7),"full");assert.equal(C.monthClosure("Palamut",8),"partial");assert.equal(C.status("Palamut",8,14),"closed");assert.equal(C.status("Palamut",8,15),"migration")});
test("laws override seasonal and reproductive events",()=>{assert.equal(C.status("Palamut",6,7),"closed");assert.equal(C.status("Lüfer",5,10),"spawn");assert.equal(C.status("Lüfer",9,10),"migration")});
test("unknown, rare historical, species not targeted are not seasonal candidates",()=>{assert.equal(C.status("Karagöz",5,1),"unknown");assert.equal(C.status("Uskumru",7,15),"historic");assert.equal(C.status("Trakonya",9,1),"noTarget")});
test("generic annual calendar supports Feb 29 and closed dates",()=>{assert.equal(C.dayCount(2),29);assert.equal(C.closedOn("Dil balığı",2,29),true);assert.equal(C.closedOn("Dil balığı",3,14),true);assert.equal(C.closedOn("Dil balığı",3,15),false)});
