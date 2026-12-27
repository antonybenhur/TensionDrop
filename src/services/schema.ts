import { z } from "zod";

const text = z.string().max(20000);
const id = z.string().min(1).max(160);
const number = z.number().finite();
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v => {
  const d = new Date(`${v}T12:00:00`);
  return !Number.isNaN(d.getTime()) && `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}` === v;
}, "Invalid calendar date");
const days = z.array(z.number().int().min(0).max(6)).max(7).refine(v => new Set(v).size === v.length);
export const routineSchema = z.object({
  id, name: z.string().trim().min(1).max(120), description: text,
  steps: z.array(z.object({key:id,exerciseId:id,seconds:number.min(5).max(3600)})).min(1).max(20),
  youtubeUrl:z.string().max(2048),musicStart:number.min(0).max(86400),musicVolume:number.min(0).max(100),
}).strict();
const result = z.object({exerciseId:id,seconds:number.min(0),completed:z.boolean()}).passthrough();
export const schemas: Record<string,z.ZodType> = {
  songLibrary:z.array(z.object({id:z.string().regex(/^[\w-]{11}$/),url:z.string().regex(/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/),title:z.string().min(1).max(120),customTitle:z.boolean(),addedAt:number,start:number.int().min(0).max(86400),volume:number.min(0).max(100)}).strict().refine(song=>song.url.endsWith(song.id),"Video ID and link do not match")).max(500).refine(songs=>new Set(songs.map(song=>song.id)).size===songs.length,"Duplicate songs"),
  settings:z.object({features:z.record(z.string(),z.boolean()),intervals:z.record(z.string(),number.positive()),quiet:z.boolean(),name:z.string().max(32)}).passthrough(),
  completed:z.array(z.object({id:id.optional(),at:number,kind:z.enum(["eyes","release","movement","breathing","sigh","vent","master"]),seconds:number.min(0),exerciseId:id.optional(),routineId:id.optional(),routineName:text.optional(),exercises:z.array(result).optional()}).passthrough()).max(100000),
  entries:z.array(z.object({date,mood:number.int().min(1).max(5).optional(),weight:number.positive().max(700).optional(),weightNote:text.optional()}).strict()).max(50000),
  habits:z.array(z.object({id,name:z.string().min(1).max(120),description:text,color:z.enum(["sage","mist","sand","clay"]),priority:z.boolean(),startDate:date,createdAt:number,archived:z.boolean(),plans:z.array(z.object({from:date,days})).min(1).max(10000)}).strict()).max(1000),
  habitLogs:z.array(z.object({habitId:id,date,status:z.enum(["done","skipped","pending"]),note:z.string().max(500)}).strict()).max(100000),
  supplements:z.object({date,checked:z.array(z.string().max(60)).max(500)}),
  essentials:z.array(z.string().max(60)).max(500),
  fast:z.object({started:number.nullable(),target:number.positive().max(168).nullable()}).strict(),
  fastHistory:z.array(z.object({id:id.optional(),started:number.optional(),ended:number,hours:number.min(0),target:number.positive().nullable().optional(),note:text.optional()}).strict()).max(50000),
  masterRoutines:z.array(routineSchema).max(1000),
  routineReminders:z.array(z.object({id,routineId:id,enabled:z.boolean(),mode:z.enum(["interval","time"]),interval:number.min(1).max(10080),time:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),days,nextAt:number}).strict()).max(2000),
  genericReminders:z.array(z.object({id,title:z.string().min(1).max(160),note:text,when:number,repeat:z.enum(["none","interval","daily","weekly"]),intervalMinutes:number.int().min(1).max(1440).optional(),windowStart:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),windowEnd:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),days:days.optional(),enabled:z.boolean(),done:z.boolean()}).strict()).max(2000),
  dailyNotes:z.record(date,z.string().max(2000)),
  eyePreferred:id,eyeCycle:z.union([z.literal(8),z.literal(16),z.literal(24),z.literal(36),z.literal(48)]),eyeRange:z.union([z.literal(1),z.literal(0.7)]),
  sound:z.enum(["rain","ocean","forest"]),volume:number.min(0).max(100),
  habitScope:z.string().max(160),weightUnit:z.enum(["kg","lb"]),weightGoal:number.positive().max(700).nullable(),
  masterSchedule:z.object({enabled:z.boolean(),routineId:id,interval:number.positive()}).passthrough(),
  accessibility:z.object({reducedMotion:z.boolean(),highContrast:z.boolean(),audioCues:z.boolean(),textScale:number.min(1).max(1.5),seatedOnly:z.boolean(),theme:z.enum(["light","dark","system"]).optional()}).strict(),
  modules:z.record(z.string().max(50),z.boolean()),
  workspace:z.object({checked:z.array(z.string().max(60)).max(20),reviewedAt:number.nullable()}).strict(),
  onboarding:z.object({dismissed:z.boolean(),interest:z.enum(["all","eyes","body","mind"])}).strict(),
  desktop:z.object({closeToTray:z.boolean(),autostart:z.boolean(),shortcut:z.string().max(100),notifications:z.boolean(),presentation:z.boolean(),idleAware:z.boolean(),fullscreenAware:z.boolean()}).strict(),
  affirmations:z.object({custom:z.array(z.object({id,text:z.string().min(1).max(300),category:z.enum(["Calm","Confidence","Focus","Self-kindness","Gratitude"]),custom:z.boolean().optional()}).strict()).max(1000),favorites:z.array(id).max(2000)}).strict(),
  supplementStack:z.object({items:z.array(z.object({id,name:z.string().min(1).max(120),dosage:z.string().max(60),slot:z.enum(["Morning","Afternoon","Evening","Bedtime","Anytime"]),note:z.string().max(300),reminderTime:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),createdAt:number}).strict()).max(500),logs:z.record(date,z.array(id).max(500))}).strict(),
  workouts:z.object({items:z.array(z.object({id,title:z.string().min(1).max(120),type:z.string().min(1).max(40),time:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),duration:number.int().min(1).max(720),days:z.array(z.number().int().min(0).max(6)).max(7),note:z.string().max(500),remind:z.boolean(),createdAt:number}).strict()).max(500),completed:z.record(z.string().max(200),z.boolean()),customCategories:z.array(z.object({name:z.string().min(1).max(40),color:z.string().max(40),soft:z.string().max(80)}).strict()).max(100).optional()}).strict(),
  journal:z.union([
    z.object({locked:z.literal(false),entries:z.array(z.object({id,title:z.string().max(200),html:z.string().max(200000),plain:z.string().max(200000),tag:z.string().max(60),pinned:z.boolean().optional(),createdAt:number,updatedAt:number}).strict()).max(5000)}).strict(),
    z.object({locked:z.literal(true),blob:z.object({version:z.literal(1),salt:z.string().max(200),iv:z.string().max(200),ciphertext:z.string().max(15000000)}).strict()}).strict(),
  ]),
  hydration:z.object({goalMl:number.int().min(250).max(10000),logs:z.record(date,z.array(z.object({id,ml:number.int().min(1).max(5000),at:number}).strict()).max(500))}).strict(),
  sleep:z.object({goalHours:number.min(1).max(16),entries:z.array(z.object({id,date,bedtime:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),wakeTime:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),durationMin:number.int().min(1).max(1440),quality:number.int().min(1).max(5),note:z.string().max(500)}).strict()).max(10000)}).strict(),
};

export function validateStored(key:string,value:unknown) {
  const schema=schemas[key];
  if(!schema) throw new Error(`Unsupported storage field: ${key}`);
  return schema.parse(value);
}
