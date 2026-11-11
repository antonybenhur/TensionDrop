import { getEyeExercise } from "../lib/eyes";
import type { MasterResult,MasterRoutine } from "../lib/practices";
export type SessionState={index:number;elapsed:number;ready:boolean;paused:boolean;phase:"practice"|"transition"|"complete";transition:number;results:(MasterResult&{stepKey:string})[]};
export const initialSession=():SessionState=>({index:0,elapsed:0,ready:false,paused:false,phase:"practice",transition:4,results:[]});
const readyFor=(id:string)=>id.startsWith("eye:")&&Boolean(getEyeExercise(id.slice(4)).pattern);
export function advanceSession(s:SessionState,delta:number,routine:MasterRoutine):SessionState{
 if(s.paused||s.phase==="complete"||s.phase==="practice"&&!s.ready)return s;
 const elapsedDelta=Math.max(0,Number.isFinite(delta)?delta:0);
 if(s.phase==="transition"){
  const left=s.transition-elapsedDelta;if(left>0)return{...s,transition:left};
  const next=s.index+1;if(next>=routine.steps.length)return{...s,phase:"complete"};
  return{...s,index:next,elapsed:0,ready:readyFor(routine.steps[next].exerciseId),phase:"practice",transition:4};
 }
 const step=routine.steps[s.index],elapsed=Math.min(step.seconds,s.elapsed+elapsedDelta);
 if(elapsed<step.seconds)return{...s,elapsed};
 return{...s,elapsed,results:[...s.results,{stepKey:step.key,exerciseId:step.exerciseId,seconds:step.seconds,completed:true}],phase:s.index===routine.steps.length-1?"complete":"transition",transition:4};
}
export function navigateSession(s:SessionState,offset:number,routine:MasterRoutine):SessionState{
 if(s.phase==="complete")return s;
 const step=routine.steps[s.index];
 const results=s.phase==="practice"?[...s.results,{stepKey:step.key,exerciseId:step.exerciseId,seconds:Math.round(s.elapsed),completed:false}]:s.results;
 const target=s.index+offset;if(target>=routine.steps.length)return{...s,results,phase:"complete"};
 if(target<0)return s;
 return{...s,results,index:target,elapsed:0,ready:readyFor(routine.steps[target].exerciseId),paused:false,phase:"practice"};
}
export const activeSeconds=(s:SessionState)=>s.results.reduce((n,r)=>n+r.seconds,0);
export const sessionCanSave=(s:SessionState)=>s.phase==="complete"&&activeSeconds(s)>0;
