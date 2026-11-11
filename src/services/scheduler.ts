import { nextRoutineTime, type RoutineReminder, type GenericReminder } from "../lib/planning";

export type ScheduleContext={now:number;quiet:boolean;active:boolean;presentation?:boolean;idle?:boolean};
export function schedulerDecision(routines:RoutineReminder[],generic:GenericReminder[],routineIds:Set<string>,context:ScheduleContext){
  if(context.quiet||context.active||context.presentation||context.idle)return null;
  const day=new Date(context.now).getDay();
  const routine=routines.filter(r=>r.enabled&&r.nextAt<=context.now&&r.days.includes(day)&&routineIds.has(r.routineId)).sort((a,b)=>a.nextAt-b.nextAt||a.id.localeCompare(b.id))[0];
  const personal=generic.filter(r=>r.enabled&&!r.done&&r.when<=context.now).sort((a,b)=>a.when-b.when||a.id.localeCompare(b.id))[0];
  if(personal&&(!routine||personal.when<=routine.nextAt))return{kind:"personal" as const,reminder:personal,token:`personal:${personal.id}:${personal.when}`};
  return routine?{kind:"routine" as const,reminder:routine,token:`routine:${routine.id}:${routine.nextAt}`}:null;
}
export function reconcileRoutine(r:RoutineReminder,now:number,timezoneChanged=false){
  if(!r.enabled)return r;
  if(!r.days.includes(new Date(now).getDay())&&r.nextAt<=now||timezoneChanged&&r.mode==="time")return{...r,nextAt:nextRoutineTime(r,now)};
  return r;
}
export const snoozedUntil=(now:number,minutes=10)=>now+Math.max(1,minutes)*60000;
