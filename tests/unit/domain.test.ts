import { describe,it,expect } from "vitest";
import { fastingTiming,fastingPhaseAt } from "../../src/lib/fasting";
import { habitStats,habitLogIndex,setHabitLog,habitDue,archiveHabit,type Habit } from "../../src/lib/habits";
import {
  dailyFrequencyCount,
  genericRepeatLabel,
  nextGenericTime,
  nextRoutineTime,
  type GenericReminder,
  type RoutineReminder,
} from "../../src/lib/planning";
import { schedulerDecision,reconcileRoutine,snoozedUntil } from "../../src/services/scheduler";
import { validateStored } from "../../src/services/schema";

const now=new Date(2026,10,11,10).getTime();
const r:RoutineReminder={id:"r1",routineId:"master:desk",enabled:true,mode:"interval",interval:20,time:"09:00",days:[0,1,2,3,4,5,6],nextAt:now-1};
describe("scheduling",()=>{
  it("uses an interval from the current timestamp and coalesces missed repetitions",()=>expect(nextRoutineTime(r,now)).toBe(now+1200000));
  it("uses next fixed local time",()=>expect(new Date(nextRoutineTime({...r,mode:"time",time:"11:30"},now)).getHours()).toBe(11));
  it("selects the next weekday",()=>expect(new Date(nextRoutineTime({...r,days:[5],mode:"time"},now)).getDay()).toBe(5));
  it.each(["quiet","active","presentation","idle"])("suppresses during %s",flag=>expect(schedulerDecision([r],[],new Set([r.routineId]),{now,quiet:false,active:false,[flag]:true})).toBeNull());
  it("returns one stable delivery token",()=>expect(schedulerDecision([r,r],[],new Set([r.routineId]),{now,quiet:false,active:false})?.token).toBe(`routine:r1:${now-1}`));
  it("reconciles overdue reminders on a non-selected day",()=>expect(reconcileRoutine({...r,days:[5]},now).nextAt).toBeGreaterThan(now));
  it("recalculates fixed local times after timezone change",()=>expect(reconcileRoutine({...r,mode:"time"},now,true).nextAt).toBeGreaterThan(now));
  it("snoozes without replaying missed intervals",()=>expect(snoozedUntil(now)).toBe(now+600000));
});
describe("fasting",()=>{
  it("keeps stopwatch target-free",()=>expect(fastingTiming({started:now-3600000,target:null},now)).toEqual({elapsed:3600000,remaining:null,reached:false,progress:null}));
  it("counts down and stops remaining at zero",()=>expect(fastingTiming({started:now-17*3600000,target:16},now).remaining).toBe(0));
  it("changing a target preserves actual elapsed time after restart",()=>{const f=JSON.parse(JSON.stringify({started:now-3600000,target:16}));expect(fastingTiming({...f,target:18},now).elapsed).toBe(3600000);});
  it("does not treat phase bins as measurements",()=>expect(fastingPhaseAt(12*3600000).id).toBe("fuel-shift"));
});
const habit:Habit={id:"h",name:"Walk",description:"",color:"sage",priority:false,startDate:"2026-11-09",createdAt:now,archived:false,plans:[{from:"2026-11-09",days:[1,2,3,4,5]}]};
describe("habit history",()=>{
  it("uses scheduled days",()=>expect(habitDue(habit,"2026-11-15")).toBe(false));
  it("keeps skips neutral and today pending",()=>{const logs=habitLogIndex([{habitId:"h",date:"2026-11-09",status:"done",note:""},{habitId:"h",date:"2026-11-10",status:"skipped",note:""}]);expect(habitStats(habit,logs,"2026-11-11")).toMatchObject({current:1,completed:1,due30:1});});
  it("historical undo preserves notes and prevents duplicate records",()=>{const logs=setHabitLog([],"h","2026-11-09","done","note");expect(setHabitLog(logs,"h","2026-11-09","pending")).toEqual([{habitId:"h",date:"2026-11-09",status:"pending",note:"note"}]);});
  it("archive preserves history",()=>expect(habitDue(archiveHabit(habit,"2026-11-11"),"2026-11-10")).toBe(true));
});
describe("personal reminder frequency",()=>{
  const base=(patch:Partial<GenericReminder>={}):GenericReminder=>({id:"g1",title:"Drink water",note:"",when:now,repeat:"interval",intervalMinutes:60,windowStart:"09:00",windowEnd:"21:00",enabled:true,done:false,...patch});
  it("advances by interval minutes inside active window",()=>{
    const next=new Date(nextGenericTime(base(),now));
    expect([next.getHours(),next.getMinutes()]).toEqual([11,0]);
  });
  it("rolls past the end of the active window to next morning",()=>{
    const late=new Date(2026,10,11,20,45).getTime();
    const next=new Date(nextGenericTime(base({when:late}),late));
    expect([next.getDate(),next.getHours(),next.getMinutes()]).toEqual([12,9,0]);
  });
  it("clamps early timestamps to window start on the same day",()=>{
    const early=new Date(2026,10,11,6,0).getTime();
    const next=new Date(nextGenericTime(base({when:early}),early));
    expect([next.getDate(),next.getHours(),next.getMinutes()]).toEqual([11,9,0]);
  });
  it("handles overnight windows and all-day intervals",()=>{
    const morning=new Date(2026,10,11,5,30).getTime();
    const wrapped=new Date(nextGenericTime(base({when:morning,windowStart:"22:00",windowEnd:"06:00"}),morning));
    expect([wrapped.getDate(),wrapped.getHours(),wrapped.getMinutes()]).toEqual([11,22,0]);
    const allDay=nextGenericTime(base({when:morning,windowStart:undefined,windowEnd:undefined}),morning);
    expect(allDay).toBe(morning+3600000);
  });
  it("counts reminders per day and formats labels",()=>{
    expect(dailyFrequencyCount(60,"09:00","21:00")).toBe(13);
    expect(dailyFrequencyCount(120)).toBe(12);
    expect(genericRepeatLabel(base())).toMatch(/^every 1 hr · /);
    expect(genericRepeatLabel(base({windowStart:undefined,windowEnd:undefined}))).toBe("every 1 hr · all day");
    expect(genericRepeatLabel(base({repeat:"daily"}))).toBe("daily");
  });
  it("validates both legacy and interval genericReminders",()=>{
    expect(()=>validateStored("genericReminders",[{id:"a",title:"Hi",note:"",when:now,repeat:"daily",enabled:true,done:false}])).not.toThrow();
    expect(()=>validateStored("genericReminders",[base()])).not.toThrow();
    expect(()=>validateStored("genericReminders",[base({repeat:"weekly",days:[1,3,5]})])).not.toThrow();
    expect(()=>validateStored("genericReminders",[base({repeat:"weekly",days:[1,1]})])).toThrow();
    expect(()=>validateStored("genericReminders",[base({intervalMinutes:0})])).toThrow();
  });
  it("advances weekday-scoped reminders to the next selected day",()=>{
    // 2026-11-11 is a Wednesday (3)
    const wed=new Date(2026,10,11,6,0).getTime();
    const fri=new Date(nextGenericTime(base({when:wed,repeat:"weekly",days:[1,3,5]}),wed));
    expect([fri.getDay(),fri.getDate(),fri.getHours()]).toEqual([5,13,6]);
    const mon=new Date(nextGenericTime(base({when:fri.getTime(),repeat:"weekly",days:[1,3,5]}),fri.getTime()));
    expect([mon.getDay(),mon.getDate(),mon.getHours()]).toEqual([1,16,6]);
    expect(genericRepeatLabel(base({repeat:"weekly",days:[5,1,3]}))).toBe("Mon, Wed, Fri");
    expect(genericRepeatLabel(base({repeat:"daily",days:[0,1,2,3,4,5,6]}))).toBe("daily");
  });
});
describe("storage schemas",()=>{
  it("rejects malformed fasting without coercing it",()=>expect(()=>validateStored("fast",{started:"yesterday",target:16})).toThrow());
  it("accepts old fasting records without invented targets",()=>expect(validateStored("fastHistory",[{ended:now,hours:12}])).toEqual([{ended:now,hours:12}]));
  it("rejects impossible calendar dates",()=>expect(()=>validateStored("entries",[{date:"2026-02-31",weight:70}])).toThrow());
});
