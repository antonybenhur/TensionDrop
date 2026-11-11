import { describe,it,expect } from "vitest";
import { createBackup,parseBackup,mergeRecords,restoreBrowser,recoverBrowserRestore,parsePack,exportPack,importPack } from "../../src/services/portability";
import { starterRoutines,getOption } from "../../src/lib/practices";
import { quickCategories,quickRoutine,wellnessPractices } from "../../src/lib/wellness";
import { initialSession,advanceSession,navigateSession,activeSeconds,sessionCanSave } from "../../src/services/session";
class MemoryStorage implements Storage{
 data=new Map<string,string>();failOnce:string|null=null;
 get length(){return this.data.size;}key(i:number){return [...this.data.keys()][i]??null;}getItem(k:string){return this.data.get(k)??null;}
 setItem(k:string,v:string){if(k===this.failOnce){this.failOnce=null;throw new Error("Storage full");}this.data.set(k,v);}removeItem(k:string){this.data.delete(k);}clear(){this.data.clear();}
}
describe("complete backup and recoverable restore",()=>{
 it("includes formerly omitted essentials/audio/units",()=>{const s=new MemoryStorage();s.setItem("tdrop.v1.essentials",'["Water"]');s.setItem("tdrop.v1.volume","40");s.setItem("tdrop.v1.weightUnit",'"lb"');expect(createBackup(s).records).toEqual({essentials:["Water"],volume:40,weightUnit:"lb"});});
 it("rejects newer schemas",()=>expect(()=>parseBackup(JSON.stringify({format:"tensiondrop-backup",version:99,createdAt:new Date().toISOString(),records:{}}))).toThrow());
 it("rejects corrupt records before changing storage",()=>{const s=new MemoryStorage();s.setItem("tdrop.v1.volume","40");expect(()=>restoreBrowser({volume:"bad"},s)).toThrow();expect(s.getItem("tdrop.v1.volume")).toBe("40");});
 it("rolls back a partially applied restore",()=>{const s=new MemoryStorage();s.setItem("tdrop.v1.volume","40");s.failOnce="tdrop.v1.sound";expect(()=>restoreBrowser({volume:50,sound:"rain"},s)).toThrow();expect(s.getItem("tdrop.v1.volume")).toBe("40");expect(s.getItem("tdrop.v1.sound")).toBeNull();});
 it("recovers an interrupted write on next startup",()=>{const s=new MemoryStorage();s.setItem("tdrop.v1.volume","99");s.setItem("tdrop.restore-journal",JSON.stringify({before:{volume:"40"}}));recoverBrowserRestore(s);expect(s.getItem("tdrop.v1.volume")).toBe("40");});
 it("keeps current conflicting records and adds new records",()=>expect(mergeRecords({essentials:["Water"],dailyNotes:{"2026-11-11":"current"}},{essentials:["Water","Walk"],dailyNotes:{"2026-11-11":"incoming","2026-11-10":"older"}})).toMatchObject({essentials:["Water","Walk"],dailyNotes:{"2026-11-11":"current","2026-11-10":"older"}}));
 it("accepts legacy partial exports",()=>expect(parseBackup(JSON.stringify({exportedAt:new Date().toISOString(),completed:[],fast:{started:null,target:16}})).records.fast).toEqual({started:null,target:16}));
 it("rejects prototype-bearing data",()=>expect(()=>parseBackup('{"format":"tensiondrop-backup","version":1,"createdAt":"2026-11-11T00:00:00.000Z","records":{"__proto__":{}}}')).toThrow());
});
describe("routine packs",()=>{
 it("round-trips declarative data without history or media",()=>{const p=exportPack(starterRoutines);expect(parsePack(JSON.stringify(p))).toEqual(p);expect(JSON.stringify(p)).not.toContain("youtubeUrl");});
 it("rejects unknown practices and executable fields",()=>{const p=exportPack([starterRoutines[0]]);p.routines[0].steps[0].practiceId="run-script";expect(()=>parsePack(JSON.stringify(p))).toThrow();expect(()=>parsePack(JSON.stringify({...p,script:"anything"}))).toThrow();});
 it("skips existing duplicates and permits explicit copies",()=>{const p=exportPack([starterRoutines[0]]);expect(importPack(p,starterRoutines)).toHaveLength(0);expect(importPack(p,starterRoutines,"copy")).toHaveLength(1);});
 it("imports with new IDs and no schedules",()=>{const imported=importPack(exportPack([starterRoutines[0]]),[]);expect(imported[0].id).not.toBe(starterRoutines[0].id);expect(imported[0]).not.toHaveProperty("enabled");});
});
describe("Quick Reset and session execution",()=>{
 it.each(quickCategories.map(c=>c.id))("maps %s deterministically to compatible practices",id=>{const a=quickRoutine(id,120);expect(a).toEqual(quickRoutine(id,120));expect(a.steps.reduce((n,s)=>n+s.seconds,0)).toBe(120);expect(a.steps.every(s=>getOption(s.exerciseId))).toBe(true);});
 it("never asks a seated-only user to stand or walk",()=>{const r=quickRoutine("sitting",240,true);expect(r.steps.every(s=>!wellnessPractices.find(p=>p.id===s.exerciseId)?.standing)).toBe(true);});
 it("does not count preparation or paused time",()=>{const r=quickRoutine("hands",120);const s=initialSession();expect(advanceSession(s,10,r)).toBe(s);expect(advanceSession({...s,ready:true,paused:true},10,r).elapsed).toBe(0);});
 it("records completed active seconds once and excludes transition time",()=>{const r=quickRoutine("hands",120);const s=advanceSession({...initialSession(),ready:true},40,r);expect(activeSeconds(s)).toBe(40);const next=advanceSession(s,4,r);expect(activeSeconds(next)).toBe(40);expect(next.index).toBe(1);});
 it("skips record partial visits without claiming completion",()=>{const r=quickRoutine("hands",120);const s=navigateSession({...initialSession(),ready:true,elapsed:10},1,r);expect(s.results[0]).toMatchObject({seconds:10,completed:false});});
 it("cancellation / all skipped creates no saveable result",()=>{const r=quickRoutine("hands",120);let s=initialSession();for(let i=0;i<3;i++)s=navigateSession(s,1,r);expect(sessionCanSave(s)).toBe(false);});
 it("does not append duplicate completions after completion",()=>{const r={...quickRoutine("hands",120),steps:quickRoutine("hands",120).steps.slice(0,1)};const done=advanceSession({...initialSession(),ready:true},40,r);expect(advanceSession(done,10,r)).toBe(done);expect(done.results).toHaveLength(1);});
});
