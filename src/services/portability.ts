import { z } from "zod";
import { schemas,validateStored } from "./schema";
import { rawSnapshot,STORAGE_PREFIX,flushStorage } from "./storage";
import { desktop,native } from "./platform";
import { getOption,categoryName,type MasterRoutine,youtubeVideoId } from "../lib/practices";
export const backupSchema=z.object({format:z.literal("tensiondrop-backup"),version:z.literal(1),createdAt:z.string().datetime(),records:z.record(z.string(),z.unknown())}).strict();
export type Backup=z.infer<typeof backupSchema>;
function noDangerousKeys(value:unknown,depth=0):void{
 if(depth>20)throw new Error("File nesting is too deep.");
 if(value&&typeof value==="object")for(const [key,child]of Object.entries(value)){if(["__proto__","prototype","constructor"].includes(key))throw new Error("Unsafe object key.");noDangerousKeys(child,depth+1);}
}
function validateRecords(records:Record<string,unknown>){
 const parsed:Record<string,unknown>={};
 for(const [key,value]of Object.entries(records)){parsed[key]=validateStored(key,value);}
 const routines=(parsed.masterRoutines??[]) as MasterRoutine[];
 for(const routine of routines){if(routine.youtubeUrl&&!youtubeVideoId(routine.youtubeUrl))throw new Error("A saved routine contains an invalid media link.");for(const step of routine.steps)if(!getOption(step.exerciseId))throw new Error("Incompatible practice: "+step.exerciseId);}
 return parsed;
}
export function parseBackup(raw:string):Backup{
 if(new TextEncoder().encode(raw).length>20_000_000)throw new Error("Backup exceeds 20 MB.");
 const value=JSON.parse(raw);noDangerousKeys(value);
 if(value.format==="tensiondrop-backup"){const backup=backupSchema.parse(value);return{...backup,records:validateRecords(backup.records)};}
 // Previous personal exports were partial. They can be merged, never treated
 // as a complete replacement. A separate flag in the UI enforces this.
 if(typeof value.exportedAt==="string"&&Array.isArray(value.completed)){
  const records:Record<string,unknown>={};for(const key of Object.keys(schemas))if(key in value)records[key]=value[key];
  if(value.eyePreferences){records.eyePreferred=value.eyePreferences.choiceId??value.eyePreferences.routineId??value.eyePreferences.exerciseId;records.eyeCycle=value.eyePreferences.cycleSeconds;records.eyeRange=value.eyePreferences.range;}
  return{format:"tensiondrop-backup",version:1,createdAt:new Date(value.exportedAt).toISOString(),records:validateRecords(records)};
 }
 throw new Error("This is not a supported TensionDrop backup.");
}
export function createBackup(storage:Storage=localStorage):Backup{
 const raw=rawSnapshot(storage);const records=Object.fromEntries(Object.entries(raw).map(([key,value])=>[key,JSON.parse(value)]));
 return{format:"tensiondrop-backup",version:1,createdAt:new Date().toISOString(),records:validateRecords(records)};
}
export function mergeRecords(current:Record<string,unknown>,incoming:Record<string,unknown>){
 const next={...incoming,...current};
 for(const [key,value]of Object.entries(incoming)){
  const original=current[key];if(original===undefined){next[key]=value;continue;}
  if(Array.isArray(original)&&Array.isArray(value)){
   const identity=(v:unknown)=>{if(v&&typeof v==="object"){const item=v as Record<string,unknown>;return key==="habitLogs"?String(item.habitId)+":"+item.date:String(item.id??item.date??(key==="completed"?String(item.at)+":"+item.kind:item.ended)??JSON.stringify(item));}return JSON.stringify(v);};
   const known=new Set(original.map(identity));next[key]=[...original,...value.filter(v=>{const key=identity(v);if(known.has(key))return false;known.add(key);return true;})];
  }else if(key==="dailyNotes"&&original&&value)next[key]={...(value as object),...(original as object)};
 }
 return validateRecords(next);
}
const JOURNAL="tdrop.restore-journal";
export function recoverBrowserRestore(storage:Storage=localStorage){
 const raw=storage.getItem(JOURNAL);if(!raw)return;
 const journal=JSON.parse(raw) as {before:Record<string,string>;committed?:boolean};
 if(!journal.committed){for(const key of Object.keys(rawSnapshot(storage)))storage.removeItem(STORAGE_PREFIX+key);for(const [key,value]of Object.entries(journal.before))storage.setItem(STORAGE_PREFIX+key,value);}
 storage.removeItem(JOURNAL);
}
export function restoreBrowser(records:Record<string,unknown>,storage:Storage=localStorage){
 validateRecords(records);const before=rawSnapshot(storage);
 storage.setItem(JOURNAL,JSON.stringify({before}));
 try{
  for(const key of Object.keys(before))storage.removeItem(STORAGE_PREFIX+key);
  for(const [key,value]of Object.entries(records))storage.setItem(STORAGE_PREFIX+key,JSON.stringify(value));
  storage.setItem(JOURNAL,JSON.stringify({before,committed:true}));
  storage.removeItem(JOURNAL);
 }catch(error){try{recoverBrowserRestore(storage);}catch{throw new Error("Restore could not finish. Recovery journal retained; do not clear site data. Free storage, then reload to recover.");}throw error;}
}
export async function restoreBackup(records:Record<string,unknown>){
 await flushStorage();validateRecords(records);
 if(native)await desktop.restore(records);
 try{restoreBrowser(records);}catch(error){if(native)await desktop.rollback();throw error;}
}
const packRoutine=z.object({name:z.string().trim().min(1).max(120),description:z.string().max(2000),steps:z.array(z.object({practiceId:z.string().max(160),seconds:z.number().int().min(5).max(3600)}).strict()).min(1).max(20)}).strict();
export const packSchema=z.object({format:z.literal("tensiondrop-routine-pack"),version:z.literal(1),name:z.string().min(1).max(120),routines:z.array(packRoutine).min(1).max(100)}).strict();
export type RoutinePack=z.infer<typeof packSchema>;
export function parsePack(raw:string):RoutinePack{
 if(raw.length>1_000_000)throw new Error("Routine pack exceeds 1 MB.");
 const data=JSON.parse(raw);noDangerousKeys(data);const pack=packSchema.parse(data);
 for(const routine of pack.routines)for(const step of routine.steps)if(!getOption(step.practiceId))throw new Error("Unknown or clinician-guided practice: "+step.practiceId);
 return pack;
}
export function exportPack(routines:MasterRoutine[]):RoutinePack{return{format:"tensiondrop-routine-pack",version:1,name:"My TensionDrop routines",routines:routines.map(r=>({name:r.name,description:r.description,steps:r.steps.map(s=>({practiceId:s.exerciseId,seconds:s.seconds}))}))};}
export function importPack(pack:RoutinePack,existing:MasterRoutine[],duplicates:"skip"|"copy"="skip"){
 const signature=(r:{name:string;steps:unknown})=>JSON.stringify(r);
 const signatures=new Set(exportPack(existing).routines.map(r=>signature({name:r.name,steps:r.steps})));
 return pack.routines.filter(r=>duplicates==="copy"||!signatures.has(signature({name:r.name,steps:r.steps}))).map(r=>({id:crypto.randomUUID(),name:existing.some(e=>e.name===r.name)?r.name.slice(0,110)+" · imported":r.name,description:r.description,steps:r.steps.map(s=>({key:crypto.randomUUID(),exerciseId:s.practiceId,seconds:s.seconds})),youtubeUrl:"",musicStart:0,musicVolume:30}));
}
export const packDescription=(pack:RoutinePack)=>pack.routines.map(r=>({name:r.name,practices:r.steps.map(s=>categoryName(getOption(s.practiceId)!.kind)),seconds:r.steps.reduce((n,s)=>n+s.seconds,0)}));
export function downloadJson(value:unknown,name:string){const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:"application/json"}));const anchor=document.createElement("a");anchor.href=url;anchor.download=name;anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
