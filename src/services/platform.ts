import { isTauri,invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { acceptExternal,connectNativeStorage,rawSnapshot } from "./storage";
import { validateStored } from "./schema";
export const native=isTauri();
export type DesktopPreferences={closeToTray:boolean;autostart:boolean;shortcut:string;notifications:boolean;presentation:boolean;idleAware:boolean;fullscreenAware:boolean};
export const defaultDesktop:DesktopPreferences={closeToTray:false,autostart:false,shortcut:"",notifications:false,presentation:false,idleAware:false,fullscreenAware:false};
export type NativeDelivery={id:string;kind:"routine";routineId:string}|{id:string;kind:"personal";reminder:import("../lib/planning").GenericReminder};
export async function bootstrapPlatform(){
 if(!native)return;
 const records=await invoke<Record<string,unknown>>("load_records");
 // Native origin has its own storage. Never assume an unrelated browser profile migrated.
 for(const [key,value] of Object.entries(records))acceptExternal(key,value);
 connectNativeStorage((key,value)=>invoke("save_record",{key,value}));
 // Existing values in this webview origin are copied only when absent from SQLite.
 for(const [key,raw] of Object.entries(rawSnapshot()))if(!(key in records))await invoke("save_record",{key,value:validateStored(key,JSON.parse(raw))});
 await listen<{key:string;value:unknown}>("tdrop:record",e=>acceptExternal(e.payload.key,e.payload.value));
 await listen("tdrop:quick-reset",()=>window.dispatchEvent(new Event("tdrop:quick-reset")));
 document.addEventListener("click",event=>{
  const anchor=(event.target as Element)?.closest?.("a[target='_blank']") as HTMLAnchorElement|null;
  if(anchor&&anchor.protocol==="https:"){event.preventDefault();void invoke("open_external",{url:anchor.href}).catch(()=>window.dispatchEvent(new CustomEvent("tdrop:storage-error",{detail:"Could not open this external link."})));}
 });
}
export const desktop={
 rollback:()=>native?invoke<void>("rollback_records"):Promise.resolve(),
 configure:(preferences:DesktopPreferences)=>native?invoke<void>("configure_desktop",{preferences}):Promise.resolve(),
 context:(active:boolean)=>native?invoke<void>("desktop_context",{active}):Promise.resolve(),
 pending:()=>native?invoke<NativeDelivery|null>("pending_delivery"):Promise.resolve(null),
 acknowledge:(id:string)=>native?invoke<void>("acknowledge_delivery",{id}):Promise.resolve(),
 restore:(records:Record<string,unknown>)=>native?invoke<void>("restore_records",{records}):Promise.resolve(),
 quit:()=>native?invoke<void>("quit_app"):Promise.resolve(),
};
