use chrono::{DateTime, Datelike, Duration, LocalResult, NaiveTime, TimeZone, Timelike, Utc};
use serde::{Deserialize,Serialize};
#[derive(Clone,Debug,Serialize,Deserialize)]
#[serde(rename_all="camelCase")]
pub struct RoutineReminder{pub id:String,pub routine_id:String,pub enabled:bool,pub mode:String,pub interval:f64,pub time:String,pub days:Vec<u32>,pub next_at:i64}
pub fn next_occurrence<T:TimeZone>(r:&RoutineReminder,now:i64,tz:&T)->Option<i64>{
 if r.days.is_empty(){return None;}
 let now_utc=DateTime::<Utc>::from_timestamp_millis(now)?;
 let base=if r.mode=="interval"{now_utc+Duration::milliseconds((r.interval.clamp(1.,10080.)*60000.) as i64)}else{now_utc};
 let local=base.with_timezone(tz);
 let time=NaiveTime::parse_from_str(&r.time,"%H:%M").ok()?;
 for offset in 0..9{
  let date=local.date_naive()+Duration::days(offset);
  if !r.days.contains(&date.weekday().num_days_from_sunday()){continue;}
  let naive=date.and_time(if r.mode=="interval"{local.time()}else{time});
  // Spring-forward gaps resolve to the next real local minute. Fall-back picks
  // the first occurrence still in the future, with no duplicate replay.
  for minute in 0..=120{
   let candidate=naive+Duration::minutes(minute);
   let choices=match tz.from_local_datetime(&candidate){LocalResult::Single(v)=>vec![v],LocalResult::Ambiguous(a,b)=>vec![a,b],LocalResult::None=>continue};
   if let Some(at)=choices.iter().map(|v|v.timestamp_millis()).filter(|v|*v>now).min(){return Some(at);}
   break;
  }
 }None
}
pub fn eligible(r:&RoutineReminder,now:i64,day:u32,blocked:bool)->bool{!blocked&&r.enabled&&r.next_at<=now&&r.days.contains(&day)}
pub fn token(id:&str,due:i64)->String{format!("{id}:{due}")}
pub fn next_personal(when:i64,repeat:&str,now:i64)->i64{
 let Some(mut d)=DateTime::<Utc>::from_timestamp_millis(when).map(|v|v.with_timezone(&chrono::Local))else{return now+600000;};
 let step=if repeat=="weekly"{7}else{1};
 for _ in 0..37000 {if d.timestamp_millis()>now{return d.timestamp_millis();}let date=d.date_naive()+Duration::days(step);if let Some(next)=chrono::Local.from_local_datetime(&date.and_time(d.time())).earliest(){d=next;}else{d+=Duration::hours(24*step);}}
 now+600000
}
#[cfg(test)]mod tests{
 use super::*;
 fn r()->RoutineReminder{RoutineReminder{id:"a".into(),routine_id:"r".into(),enabled:true,mode:"time".into(),interval:20.,time:"02:30".into(),days:vec![0,1,2,3,4,5,6],next_at:0}}
 #[test]fn dst_gap(){let tz=chrono_tz::America::New_York;let now=tz.with_ymd_and_hms(2026,3,8,0,0,0).unwrap().timestamp_millis();let next=next_occurrence(&r(),now,&tz).unwrap();let local=DateTime::from_timestamp_millis(next).unwrap().with_timezone(&tz);assert_eq!(local.hour(),3);}
 #[test]fn dst_fold(){let tz=chrono_tz::America::New_York;let mut r=r();r.time="01:30".into();let now=tz.with_ymd_and_hms(2026,11,1,0,0,0).unwrap().timestamp_millis();let next=next_occurrence(&r,now,&tz).unwrap();assert!(next>now);assert!(next_occurrence(&r,next,&tz).unwrap()>next);}
 #[test]fn coalesce_interval(){let mut r=r();r.mode="interval".into();r.next_at=1;assert_eq!(next_occurrence(&r,1_000_000,&Utc),Some(2_200_000));}
 #[test]fn suppression(){assert!(!eligible(&r(),100,0,true));assert!(!eligible(&RoutineReminder{days:vec![1],..r()},100,0,false));}
 #[test]fn stable_tokens(){assert_eq!(token("a",10),token("a",10));assert_ne!(token("a",10),token("a",11));}
}
