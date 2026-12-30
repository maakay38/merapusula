import * as A from "./accounts.js?v=5-9";
import * as CC from "./community-cloud.js?v=5-10";
export const PAGE_SIZE=40;
export const modes=["members","pending","approved","rejected"];
export async function adminPageData(mode,cursor=null){
 if(!modes.includes(mode)||!A.isAdmin())throw Error("Yönetici yetkisi gerekli.");
 const {db,S,uid}=A.communitySession();
 const role=await S.getDocFromServer(S.doc(db,"communityAdmins",uid));
 if(!role.exists()||role.data().enabled!==true)throw Error("Yönetici yetkisi kaldırılmış.");
 if(mode!=="members")return CC.reportPage(mode,{cursor,pageSize:PAGE_SIZE});
 const col=S.collection(db,"memberDirectory");
 const parts=[];
 parts.push(S.orderBy(S.documentId()),S.limit(PAGE_SIZE));
 if(cursor)parts.push(S.startAfter(cursor));
 const snap=await S.getDocsFromServer(S.query(col,...parts));
 return {rows:snap.docs.map(d=>({...d.data(),id:d.id})),cursor:snap.docs.at(-1)||null,more:snap.size===PAGE_SIZE};
}
export function matchesMember(row,query){
 const q=String(query||"").trim().toLocaleLowerCase("tr");
 return !q||[row.displayName,row.email].some(v=>String(v||"").toLocaleLowerCase("tr").includes(q));
}

export async function guestStats(){if(!A.isAdmin())throw Error("Yönetici yetkisi gerekli.");const {db,S}=A.communitySession();const snap=await S.getDocFromServer(S.doc(db,"analytics","guestVisits"));return snap.exists()?snap.data():{count:0,updatedAt:null}}
