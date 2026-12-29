// Busy flags belong to the controls they disabled, including newly rendered forms.
const attr="data-account-busy";
export function lockAccountControls(root){
 if(!root)return;
 for(const el of root.querySelectorAll("button,input"))if(!el.disabled){el.setAttribute(attr,"");el.disabled=true}
}
export function unlockAccountControls(root){
 if(!root)return;
 for(const el of root.querySelectorAll("["+attr+"]")){el.removeAttribute(attr);el.disabled=false}
}
