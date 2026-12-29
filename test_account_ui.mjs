import test from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {lockAccountControls,unlockAccountControls} from "./account-ui.js";
function control(disabled=false){let attrs=new Set();return {disabled,setAttribute(k){attrs.add(k)},removeAttribute(k){attrs.delete(k)},hasAttribute(k){return attrs.has(k)}}}
const root=(...elements)=>({querySelectorAll(selector){return selector==="button,input"?elements:elements.filter(e=>e.hasAttribute("data-account-busy"))}});
test("logout rerender unlocks newly created controls, preserves disabled inputs",()=>{
 const old=root(control());lockAccountControls(old);
 const login=control(),google=control(),guest=control(),unconfigured=control(true);
 const current=root(login,google,guest,unconfigured);lockAccountControls(current);assert.ok(login.disabled&&google.disabled&&guest.disabled);
 unlockAccountControls(current);assert.ok(!login.disabled&&!google.disabled&&!guest.disabled&&unconfigured.disabled);
});
test("app module is syntactically valid",()=>{execFileSync(process.execPath,["--check",fileURLToPath(new URL("./app.js",import.meta.url))])});
