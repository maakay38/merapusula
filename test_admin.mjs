import test from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {directoryFields,isAdmin,syncMemberDirectory} from "./accounts.js?v=5-7";
import {adminPageData,matchesMember} from "./admin-cloud.js";
import {readFileSync} from "node:fs";
test("directory only stores verified auth email, display name and timestamp",()=>{
 const stamp={};assert.deepEqual(directoryFields({email_verified:true,email:"sample@example.com",name:"Denizci",uid:"x",password:"secret",phone_number:"extra"},stamp),{email:"sample@example.com",displayName:"Denizci",lastSeen:stamp});
 assert.throws(()=>directoryFields({email_verified:false,email:"sample@example.com"},stamp));
 assert.throws(()=>directoryFields({email_verified:true},stamp));
});
test("guest has no admin or directory access",async()=>{assert.equal(isAdmin(),false);await assert.rejects(()=>adminPageData("members"),/Yönetici/);await assert.rejects(()=>syncMemberDirectory(),/Doğrulanmış/)});
test("search only loaded member name and email",()=>{assert.ok(matchesMember({displayName:"Denizci",email:"user@example.com"},"deniz"));assert.ok(matchesMember({displayName:"Denizci",email:"user@example.com"},"EXAMPLE.COM"));assert.ok(!matchesMember({displayName:"Denizci",email:"user@example.com",private:"hidden"},"hidden"))});
test("admin app syntax and Firestore directory rules preserve trailing deny",()=>{
 execFileSync(process.execPath,["--check",fileURLToPath(new URL("./app.js",import.meta.url))]);
 const rules=readFileSync(new URL("./firestore.rules",import.meta.url),"utf8");
 assert.equal((rules.match(/allow read, write: if false/g)||[]).length,1);
 assert.match(rules,/match \/memberDirectory\/\{uid\}/);
 assert.match(rules,/allow list: if communityAdmin\(\) && request.query.limit <= 100/);
 assert.match(rules,/request.resource.data.email == request.auth.token.email/);
 assert.match(rules,/match \/users\/\{uid\}\/lists\/\{key\}/);
});
