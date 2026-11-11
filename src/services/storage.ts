import { validateStored } from "./schema";

export const STORAGE_PREFIX = "tdrop.v1.";
let nativeWrite: ((key:string,value:unknown)=>Promise<void>) | undefined;
let queue=Promise.resolve();
const blocked=new Set<string>();
export function storageProblem(message:string) {
  console.warn("TensionDrop storage:",message);
  window.dispatchEvent(new CustomEvent("tdrop:storage-error",{detail:message}));
}
export function connectNativeStorage(write:typeof nativeWrite) { nativeWrite=write; }
export function flushStorage(){ return queue; }
export function readStored<T>(key:string,fallback:T):T {
  try {
    const raw=localStorage.getItem(STORAGE_PREFIX+key);
    if(raw===null)return fallback;
    return validateStored(key,JSON.parse(raw)) as T;
  } catch {
    blocked.add(key);
    // Preserve the original bytes in place. A fallback must never overwrite them.
    setTimeout(()=>storageProblem(`The saved ${key} record could not be read. It has been preserved for recovery; export raw data before restoring a validated backup.`),0);
    return fallback;
  }
}
export function writeStored(key:string,value:unknown) {
  if(blocked.has(key))return;
  try {
    const validated=validateStored(key,value);
    const raw=JSON.stringify(validated);
    if(localStorage.getItem(STORAGE_PREFIX+key)===raw)return;
    localStorage.setItem(STORAGE_PREFIX+key,raw);
    window.dispatchEvent(new CustomEvent("tdrop:storage-change",{detail:key}));
    if(nativeWrite)queue=queue.then(()=>nativeWrite!(key,validated)).catch(()=>storageProblem("The desktop database could not be updated. Keep this window open and export a backup."));
  }catch{storageProblem(`Could not save ${key}. Your previous saved record was retained. Export a backup before closing.`);}
}
export function acceptExternal(key:string,value:unknown){
  const parsed=validateStored(key,value);
  localStorage.setItem(STORAGE_PREFIX+key,JSON.stringify(parsed));
  blocked.delete(key);
  window.dispatchEvent(new CustomEvent("tdrop:storage-change",{detail:key}));
}
export function rawSnapshot(storage:Storage=localStorage){
  return Object.fromEntries(Array.from({length:storage.length},(_,i)=>storage.key(i)!).filter(k=>k.startsWith(STORAGE_PREFIX)).map(k=>[k.slice(STORAGE_PREFIX.length),storage.getItem(k)!]));
}
