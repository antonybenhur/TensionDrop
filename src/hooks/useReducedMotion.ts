import { useSyncExternalStore } from "react";
function subscribe(callback:()=>void){
 const media=matchMedia("(prefers-reduced-motion: reduce)");
 media.addEventListener("change",callback);window.addEventListener("tdrop:motion",callback);
 return()=>{media.removeEventListener("change",callback);window.removeEventListener("tdrop:motion",callback);};
}
const snapshot=()=>document.documentElement.dataset.reducedMotion==="true"||matchMedia("(prefers-reduced-motion: reduce)").matches;
export const useReducedMotion=()=>useSyncExternalStore(subscribe,snapshot,()=>true);
