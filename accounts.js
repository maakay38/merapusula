// V5.1 - Real account authentication, private per-user cloud records.
import { firebaseConfig } from "./account-config.js?v=5-1";
export const keys=["favorites","gear","journal","mera-observations","pollution","checklist"];
export const configured=!!(firebaseConfig?.apiKey&&firebaseConfig?.projectId&&firebaseConfig?.authDomain&&firebaseConfig?.appId);
let auth=null,db=null,F=null,T=null,S=null,profile=null,ready=false,records={},versions={},generation=0,pending=false,initPromise=null;
let listener=()=>{},adminRole=false,sessionUntil=0,sessionTimer=0,expiring=false;
export const SESSION_MS=3*60*60*1000;
export function sessionExpiry(authTime){const t=typeof authTime==='number'?authTime*1000:Date.parse(authTime);return Number.isFinite(t)&&t>0?t+SESSION_MS:0}
export const remainingSession=(until=sessionUntil,now=Date.now())=>Math.max(0,until-now);
const blank=()=>Object.fromEntries(keys.map(k=>[k,[]]));
export const member=()=>!!(profile?.emailVerified&&ready&&remainingSession()>0&&auth?.currentUser?.uid===profile.uid);
export function communitySession(){if(!member())throw Error("Doğrulanmış üyelik gerekli.");return {db,S,uid:profile.uid};}
export const busy=()=>pending;
export const isAdmin=()=>member()&&adminRole;
export const user=()=>profile?{uid:profile.uid,name:profile.displayName||"Balıkçı",email:profile.email,verified:profile.emailVerified}:null;
export const read=k=>member()&&keys.includes(k)?JSON.parse(JSON.stringify(records[k]||[])):[];
export const legacy=()=>{let o=blank();for(const k of keys){try{const x=JSON.parse(localStorage.getItem("sahil-v3-"+k)||"[]");if(Array.isArray(x))o[k]=x}catch{}}return o};
const base="https://www.gstatic.com/firebasejs/13.5.1/";
export async function start(onChange){
 listener=onChange;
 if(!configured){listener({state:"unconfigured"});return}
 if(initPromise)return initPromise;
 initPromise=(async()=>{
  try{
   [F,T,S]=await Promise.all([import(base+"firebase-app.js"),import(base+"firebase-auth.js"),import(base+"firebase-firestore.js")]);
   const app=F.initializeApp(firebaseConfig);
   auth=T.getAuth(app);await T.setPersistence(auth,T.browserLocalPersistence);db=S.getFirestore(app);
   window.addEventListener('focus',checkSession);window.addEventListener('pageshow',checkSession);document.addEventListener('visibilitychange',checkSession);
   T.onAuthStateChanged(auth,u=>activate(u).catch(e=>listener({state:"error",error:explain(e)})));
  }catch(e){listener({state:"error",error:explain(e)});initPromise=null}
 })();return initPromise
}
function reset(){clearTimeout(sessionTimer);sessionTimer=0;sessionUntil=0;adminRole=false;ready=false;records=blank();versions={};pending=false}
function checkSession(){if(!profile||!sessionUntil||expiring)return;if(!remainingSession()){expireSession(profile).catch(()=>{});return}clearTimeout(sessionTimer);sessionTimer=setTimeout(checkSession,remainingSession()+25)}
async function expireSession(u){if(expiring||!u||auth?.currentUser?.uid!==u.uid)return;expiring=true;++generation;profile=null;reset();listener({state:'loading'});try{await T.signOut(auth);listener({state:'expired'})}catch(e){listener({state:'error',error:'Oturum süresi doldu. Sayfayı yenileyip tekrar giriş yapın.'})}finally{expiring=false}}
// One attempted anonymous visit per browser tab; never sends an identifier.
let guestAttempted=false;
export async function recordGuestVisit(){
 if(guestAttempted||!initPromise)return false;
 await initPromise;if(!auth||!db||!S)return false;await auth.authStateReady();
 if(auth.currentUser||guestAttempted||!navigator.onLine)return false;
 try{if(sessionStorage.getItem('merapusula-guest-v1'))return false;sessionStorage.setItem('merapusula-guest-v1','1')}catch{}
 guestAttempted=true;
 await S.setDoc(S.doc(db,'analytics','guestVisits'),{count:S.increment(1),updatedAt:S.serverTimestamp()},{merge:true});return true;
}
async function activate(u){
 const g=++generation;profile=u;reset();
 if(!u){listener({state:"signed-out"});return}
 listener({state:"loading"});
 try{
  const token=await u.getIdTokenResult();if(g!==generation)return;
  sessionUntil=sessionExpiry(token.authTime);if(!remainingSession()){await expireSession(u);return}checkSession();
  if(!u.emailVerified){listener({state:"verify"});return}
  const result=await Promise.all(keys.map(k=>loadKey(u.uid,k)));
  if(g!==generation)return;
  result.forEach((x,i)=>{records[keys[i]]=x.value;versions[keys[i]]=x.version});
  ready=true;
  // Role check is always server-side; a failed lookup never grants access.
  try{const role=await S.getDocFromServer(S.doc(db,"communityAdmins",u.uid));if(g!==generation)return;adminRole=role.exists()&&role.data().enabled===true}catch{if(g!==generation)return;adminRole=false}
  listener({state:"member"});syncMemberDirectory().catch(()=>{});
 }catch(e){if(g===generation){reset();listener({state:"error",error:explain(e)})}}
}
// A local cooldown reduces repeated Firebase verification requests. Firebase remains authoritative.
const VERIFY_WAIT=120000, VERIFY_LIMIT_WAIT=1800000, verificationDeadlines=new Map();
export function verificationDelay(uid,now=Date.now()){
 if(!uid)return 0;
 let deadline=verificationDeadlines.get(uid)||0;
 try{deadline=Math.max(deadline,Number(localStorage.getItem("sahil-verify-until-"+uid))||0)}catch{}
 return Math.max(0,Math.ceil((deadline-now)/1000));
}
function setVerificationWait(uid,ms){
 const until=Date.now()+ms;verificationDeadlines.set(uid,until);
 try{localStorage.setItem("sahil-verify-until-"+uid,String(until))}catch{}
}
async function sendVerification(u){
 if(!u||u.emailVerified)throw Error("Doğrulanmamış hesabınızla giriş yapın.");
 const remaining=verificationDelay(u.uid);
 if(remaining)throw Error("Tekrar göndermek için "+remaining+" saniye bekleyin.");
 setVerificationWait(u.uid,VERIFY_WAIT);
 try{await T.sendEmailVerification(u)}
 catch(e){if(e?.code==="auth/too-many-requests"||e?.code==="auth/quota-exceeded"){
   setVerificationWait(u.uid,VERIFY_LIMIT_WAIT);
   throw Error("Firebase e-posta gönderimini geçici olarak sınırlandırdı. Yeni deneme yapmadan önce en az 30 dakika bekleyin; süre dolduğunda da sınır devam edebilir.");
  }throw e}
}

// Profile and password settings only modify the authenticated Firebase account.
// Directory is minimal and server rules bind values to the verified Auth token.
export function directoryFields(claims,stamp){
 if(claims?.email_verified!==true||typeof claims.email!=="string"||!claims.email||claims.email.length>320)throw Error("Doğrulanmış e-posta gerekli.");
 const name=typeof claims.name==="string"?claims.name:"Balıkçı";
 if(name.length>256)throw Error("Profil adı çok uzun.");
 return {displayName:name,email:claims.email,lastSeen:stamp};
}
export async function syncMemberDirectory(){
 if(!member()||pending)throw Error("Doğrulanmış üyelik gerekli.");
 const u=auth.currentUser,g=generation;
 const token=await u.getIdTokenResult();
 if(g!==generation||auth.currentUser?.uid!==u.uid||pending)throw Error("Oturum değişti.");
 await S.setDoc(S.doc(db,"memberDirectory",u.uid),directoryFields(token.claims,S.serverTimestamp()));
}
export function validateDisplayName(value){
 const name=String(value??"").trim();
 if(name.length<3||name.length>40||/[<>\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069@]/.test(name))throw Error("Görünen ad 3–40 karakter olmalı; e-posta veya kişisel iletişim bilgisi kullanmayın.");
 return name;
}
export function validateNewPassword(current,next){
 if(!current)throw Error("Mevcut şifrenizi girin.");
 if(typeof next!=="string"||next.length<10)throw Error("Yeni şifre en az 10 karakter olmalı.");
 if(current===next)throw Error("Yeni şifreniz mevcut şifreden farklı olmalı.");
}
export function canChangePassword(){return member()&&(auth.currentUser.providerData||[]).some(p=>p.providerId==="password")}
export async function updateDisplayName(value){
 if(!member())throw Error("Önce doğrulanmış hesabınızla giriş yapın.");
 const u=auth.currentUser,name=validateDisplayName(value),g=generation;
 await T.updateProfile(u,{displayName:name});
 if(g!==generation||auth.currentUser?.uid!==u.uid)throw Error("Oturum değişti.");
 profile=u;u.getIdToken(true).then(()=>syncMemberDirectory()).catch(()=>{});return name;
}
export async function changePassword(current,next){
 if(!member())throw Error("Önce doğrulanmış hesabınızla giriş yapın.");
 if(!canChangePassword())throw Error("Google ile giriş yaptığınız hesabın şifresini Google üzerinden yönetin.");
 validateNewPassword(current,next);
 const u=auth.currentUser,g=generation;
 await T.reauthenticateWithCredential(u,T.EmailAuthProvider.credential(u.email,current));
 if(g!==generation||auth.currentUser?.uid!==u.uid)throw Error("Oturum değişti.");
 await T.updatePassword(u,next);
}

export async function signUp(name,email,password){
 if(!auth)throw Error("Üyelik servisi henüz hazır değil.");
 name=validateDisplayName(name);
 if(password.length<10)throw Error("Şifre en az 10 karakter olmalı.");
 const result=await T.createUserWithEmailAndPassword(auth,email.trim(),password);
 await T.updateProfile(result.user,{displayName:name});await activate(result.user);await sendVerification(result.user);
}
export async function login(email,password){if(!auth)throw Error("Üyelik servisi hazır değil.");await T.signInWithEmailAndPassword(auth,email.trim(),password)}
// Google provides a verified identity when available. The same member() and Firestore rules still apply.
export async function loginGoogle(){
 if(!auth)throw Error("Üyelik servisi hazır değil.");
 const provider=new T.GoogleAuthProvider();
 provider.setCustomParameters({prompt:"select_account"});
 const result=await T.signInWithPopup(auth,provider);
 await T.reload(result.user);
 await result.user.getIdToken(true);
 await activate(result.user);
}
export async function resend(){if(!auth?.currentUser)throw Error("Önce giriş yapın.");await sendVerification(auth.currentUser)}
export async function verifyEmail(){
 if(!auth?.currentUser)throw Error("Önce giriş yapın.");
 await T.reload(auth.currentUser);await auth.currentUser.getIdToken(true);await activate(auth.currentUser);if(!auth.currentUser?.emailVerified)throw Error("E-posta henüz doğrulanmamış. Gelen kutusu, Spam ve Gereksiz klasörlerini kontrol edin.")
}
export async function resetPassword(email){if(!auth)throw Error("Üyelik servisi hazır değil.");if(!email.trim())throw Error("E-posta adresinizi yazın.");await T.sendPasswordResetEmail(auth,email.trim())}
export async function logout(){if(pending)throw Error("Kayıt işlemi tamamlanana kadar bekleyin.");if(auth)await T.signOut(auth);else {profile=null;reset();listener({state:"signed-out"})}}
export async function reloadData(){if(auth?.currentUser)await activate(auth.currentUser)}
export function explain(e){const code=e?.code||"";return ({
 "auth/email-already-in-use":"Bu e-posta kullanılıyor. Giriş yapın veya şifrenizi sıfırlayın.",
 "auth/invalid-email":"Geçerli bir e-posta yazın.",
 "auth/invalid-credential":"E-posta veya şifre hatalı.",
 "auth/wrong-password":"E-posta veya şifre hatalı.",
 "auth/user-not-found":"E-posta veya şifre hatalı.",
 "auth/weak-password":"Daha güçlü bir şifre seçin.",
 "auth/password-does-not-meet-requirements":"Yeni şifre güvenlik politikasındaki koşulları karşılamıyor.",
 "auth/requires-recent-login":"Güvenlik için yeniden giriş yapıp tekrar deneyin.",
 "auth/too-many-requests":"Çok fazla deneme yapıldı. Daha sonra tekrar deneyin.",
 "auth/network-request-failed":"İnternet bağlantısı kurulamadı.",
 "auth/operation-not-allowed":"Bu giriş yöntemi Firebase'de henüz etkinleştirilmedi.",
 "auth/popup-blocked":"Tarayıcı giriş penceresini engelledi. Bu site için açılır pencerelere izin verip yeniden deneyin.",
 "auth/popup-closed-by-user":"Google giriş penceresi kapatıldı. Yeniden deneyebilirsiniz.",
 "auth/cancelled-popup-request":"Önceki Google giriş penceresini kapatıp tekrar deneyin.",
 "auth/unauthorized-domain":"Bu site Firebase giriş ayarlarında yetkilendirilmemiş.",
 "auth/account-exists-with-different-credential":"Bu e-posta başka bir giriş yöntemiyle kayıtlı. Mevcut yönteminizle giriş yapın; farklı bir Google adresi ayrı bir hesap oluşturur.",
 "auth/credential-already-in-use":"Bu Google hesabı farklı bir üyeliğe bağlı. Mevcut hesabınızla devam edin.",
 "permission-denied":"Kişisel verilere erişilemedi. Firebase kurallarını veya e-posta doğrulamasını kontrol edin.",
 "unavailable":"Bağlantı yok. Veri kaydedilmedi."
})[code]||e?.message||"Hesap işlemi tamamlanamadı."}
const root=(uid,k)=>S.doc(db,"users",uid,"lists",k);
const chunkRef=(uid,k,i)=>S.doc(db,"users",uid,"lists",k,"chunks",String(i));
const MAX=40,STEP=120000;
export function encode(value){
 if(!Array.isArray(value))throw Error("Geçersiz kayıt.");
 const str=JSON.stringify(value),out=[];let i=0;
 while(i<str.length){let end=Math.min(i+STEP,str.length);if(end<str.length&&/[\uD800-\uDBFF]/.test(str[end-1]))end--;out.push(str.slice(i,end));i=end;if(out.length>MAX)throw Error("Bu liste depolama sınırına ulaştı. Önce eski kayıtları azaltın.")}
 return out
}
export function decode(parts){const v=JSON.parse(parts.join(""));if(!Array.isArray(v))throw Error("Geçersiz kayıt biçimi.");return v}
async function loadKey(uid,k,retry=true){
 const snap=await S.getDocFromServer(root(uid,k));if(!snap.exists())return {value:[],version:0};
 const m=snap.data();if(!Number.isInteger(m.count)||m.count<1||m.count>MAX||!Number.isInteger(m.version)||m.version<1)throw Error("Kayıt sürümü geçersiz.");
 const chunks=await Promise.all(Array.from({length:m.count},(_,i)=>S.getDocFromServer(chunkRef(uid,k,i))));
 if(chunks.some(x=>!x.exists()||x.data().version!==m.version||typeof x.data().payload!=="string")){
  if(retry)return loadKey(uid,k,false);throw Error("Kayıt başka cihazda değişti. Yeniden yükleyin.");
 }
 return {value:decode(chunks.map(x=>x.data().payload)),version:m.version}
}
export async function write(k,value){
 if(!member()||!keys.includes(k))throw Error("Kayıt için doğrulanmış üye hesabı gereklidir.");
 if(pending)throw Error("Önceki kayıt işlemi sürüyor.");
 const uid=profile.uid,g=generation,expected=versions[k]||0,parts=encode(value);
 pending=true;
 try{
  await S.runTransaction(db,async tx=>{
   const ref=root(uid,k),old=await tx.get(ref),m=old.exists()?old.data():{count:0,version:0};
   if(m.version!==expected)throw Error("Liste başka bir cihazda değişmiş. Hesabım > Kayıtları yenile ile yeniden yükleyin.");
   if(!Number.isInteger(m.count)||m.count<0||m.count>MAX)throw Error("Kayıt biçimi geçersiz.");
   const version=expected+1;
   parts.forEach((payload,i)=>tx.set(chunkRef(uid,k,i),{version,payload}));
   for(let i=parts.length;i<m.count;i++)tx.delete(chunkRef(uid,k,i));
   tx.set(ref,{version,count:parts.length});
  });
  if(g!==generation||!member())return false;
  records[k]=decode(parts);versions[k]=expected+1;return true
 }finally{if(g===generation)pending=false}
}

export async function exportData(){
 if(!member()||pending)throw Error("Önce doğrulanmış hesabınızla giriş yapın; kayıt işleminin bitmesini bekleyin.");
 const uid=profile.uid,g=generation;const lists=await Promise.all(keys.map(k=>loadKey(uid,k)));
 if(g!==generation||!member()||profile.uid!==uid)throw Error("Oturum değişti. Dışa aktarma iptal edildi.");
 return {format:"sahil-deniz-private-v1",exportedAt:new Date().toISOString(),profile:{name:profile.displayName||"Balıkçı",email:profile.email},records:Object.fromEntries(keys.map((k,i)=>[k,lists[i].value]))};
}
export function deletionMethod(){const providers=auth?.currentUser?.providerData||[];return providers.some(p=>p.providerId==="google.com")?"google":providers.some(p=>p.providerId==="password")?"password":null}
export async function deleteOwnAccount(password=""){
 if(!member()||pending)throw Error("Önce doğrulanmış hesabınızla giriş yapın.");
 const u=auth.currentUser,uid=u.uid,method=deletionMethod();
 if(!method)throw Error("Bu giriş yöntemiyle hesap silme desteklenmiyor.");
 if(method==="google"){const provider=new T.GoogleAuthProvider();provider.setCustomParameters({prompt:"select_account"});await T.reauthenticateWithPopup(u,provider)}
 else {if(!password)throw Error("Mevcut şifrenizi girin.");await T.reauthenticateWithCredential(u,T.EmailAuthProvider.credential(u.email,password))}
 if(!member()||auth.currentUser?.uid!==uid||pending)throw Error("Oturum değişti veya başka bir kayıt işlemi başladı.");
 pending=true;const g=generation;let purged=false;
 try{
  // Delete community reports before deleting the identity; fail closed on server errors.
  for(;;){
   if(auth.currentUser?.uid!==uid||generation!==g)throw Error("Oturum değişti.");
   const page=await S.getDocsFromServer(S.query(S.collection(db,"communityReports"),S.where("ownerUid","==",uid),S.limit(100)));
   if(page.empty)break;
   const batch=S.writeBatch(db);for(const item of page.docs)batch.delete(item.ref);await batch.commit();
  }
  await S.runTransaction(db,async tx=>{
   if(auth.currentUser?.uid!==uid||generation!==g)throw Error("Oturum değişti.");
   await Promise.all(keys.map(k=>tx.get(root(uid,k))));
   for(const k of keys){for(let i=0;i<MAX;i++)tx.delete(chunkRef(uid,k,i));tx.delete(root(uid,k))}
   tx.delete(S.doc(db,"memberDirectory",uid));
  });
  purged=true;
  if(g!==generation||auth.currentUser?.uid!==uid)throw Error("Oturum değişti.");
  records=blank();versions={};await T.deleteUser(u);
 }catch(e){if(purged)throw Error("Özel bulut kayıtları silindi ancak üyelik silinemedi: "+explain(e)+" Hesabı tekrar doğrulayarak silmeyi deneyin.");throw e}
 finally{if(g===generation)pending=false}
}
