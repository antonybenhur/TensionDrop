import { useEffect,useRef } from "react";
import { desktop,native } from "../services/platform";
import { schedulerDecision,reconcileRoutine } from "../services/scheduler";
import { nextRoutineTime,type RoutineReminder,type GenericReminder } from "../lib/planning";
import type { MasterRoutine } from "../lib/practices";
type Options={quiet:boolean;active:boolean;presentation:boolean;routines:MasterRoutine[];reminders:RoutineReminder[];personal:GenericReminder[];onRoutines:(update:(r:RoutineReminder[])=>RoutineReminder[])=>void;onRoutine:(r:MasterRoutine)=>void;onPersonal:(r:GenericReminder)=>void;onError:(s:string)=>void};
export function useReminderEngine(options:Options){
 const latest=useRef(options);useEffect(()=>{latest.current=options;});
 const delivery=useRef<string|null>(null);
 useEffect(()=>{
  if(!native)return;
  void desktop.context(options.active).catch(()=>latest.current.onError("The native scheduler could not receive session status."));
  if(!options.active&&delivery.current){const id=delivery.current;delivery.current=null;void desktop.acknowledge(id).catch(()=>latest.current.onError("Could not acknowledge the reminder. It remains recoverable."));}
 },[options.active]);
 useEffect(()=>{
  let busy=false;let lastOffset=new Date().getTimezoneOffset();
  const timer=setInterval(async()=>{
   if(busy)return;busy=true;
   try{
    const o=latest.current;
    if(native){
     await desktop.context(o.active);
     if(o.active||o.quiet||o.presentation)return;
     const pending=await desktop.pending();
     if(pending&&pending.id!==delivery.current){
      delivery.current=pending.id;
      if(pending.kind==="personal")o.onPersonal(pending.reminder);
      else{const routine=o.routines.find(r=>r.id===pending.routineId);if(routine)o.onRoutine(routine);else{await desktop.acknowledge(pending.id);delivery.current=null;}}
     }return;
    }
    const now=Date.now(),offset=new Date().getTimezoneOffset();
    const reminders=o.reminders.map(r=>reconcileRoutine(r,now,offset!==lastOffset));lastOffset=offset;
    if(reminders.some((r,i)=>r!==o.reminders[i]))o.onRoutines(()=>reminders);
    const due=schedulerDecision(reminders,o.personal,new Set(o.routines.map(r=>r.id)),{now,quiet:o.quiet,active:o.active,presentation:o.presentation});
    if(!due){if(!o.active)delivery.current=null;return;}
    if(delivery.current===due.token)return;delivery.current=due.token;
    if(due.kind==="personal")o.onPersonal(due.reminder);
    else{const routine=o.routines.find(r=>r.id===due.reminder.routineId)!;o.onRoutines(values=>values.map(r=>r.id===due.reminder.id?{...r,nextAt:nextRoutineTime(r,now)}:r));o.onRoutine(routine);}
   }catch{oSafeError();}finally{busy=false;}
  },native?2000:1000);
  function oSafeError(){latest.current.onError("Reminder service unavailable. Saved schedules have been retained.");}
  return()=>{clearInterval(timer);if(native)void desktop.context(false);};
 },[]);
}
