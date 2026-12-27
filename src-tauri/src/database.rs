use rusqlite::{Connection, params};
use serde_json::{Value,Map};
pub const KEYS:&[&str]=&["songLibrary","settings","completed","entries","habits","habitLogs","supplements","essentials","fast","fastHistory","masterRoutines","routineReminders","genericReminders","dailyNotes","eyePreferred","eyeCycle","eyeRange","sound","volume","habitScope","weightUnit","weightGoal","masterSchedule","accessibility","modules","workspace","onboarding","desktop","affirmations","supplementStack","workouts","journal","hydration","sleep"];
pub fn migrate(db:&Connection)->Result<(),String>{
    let version:i64=db.pragma_query_value(None,"user_version",|r|r.get(0)).map_err(|e|e.to_string())?;
    if version>1{return Err("Database is from a newer TensionDrop version. No changes made.".into());}
    db.execute_batch("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS records(key TEXT PRIMARY KEY, value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS internal(key TEXT PRIMARY KEY, value TEXT NOT NULL); PRAGMA user_version=1;").map_err(|e|e.to_string())
}
pub fn read(db:&Connection,key:&str)->Value{
    db.query_row("SELECT value FROM records WHERE key=?1",[key],|r|r.get::<_,String>(0)).ok().and_then(|v|serde_json::from_str(&v).ok()).unwrap_or(Value::Null)
}
pub fn write(db:&Connection,key:&str,value:&Value)->Result<(),String>{
    if !KEYS.contains(&key){return Err("Unsupported record key".into());}
    let raw=serde_json::to_string(value).map_err(|e|e.to_string())?;
    if raw.len()>20_000_000{return Err("Record too large".into());}
    db.execute("INSERT INTO records(key,value) VALUES(?1,?2) ON CONFLICT(key) DO UPDATE SET value=excluded.value",params![key,raw]).map_err(|e|e.to_string())?;Ok(())
}
pub fn snapshot(db:&Connection)->Result<Map<String,Value>,String>{
    let mut stmt=db.prepare("SELECT key,value FROM records").map_err(|e|e.to_string())?;
    let rows=stmt.query_map([],|r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?))).map_err(|e|e.to_string())?;
    let mut values=Map::new();for row in rows{let(k,v)=row.map_err(|e|e.to_string())?;values.insert(k,serde_json::from_str(&v).map_err(|_|"A database record is corrupt; original database retained.".to_string())?);}Ok(values)
}
pub fn internal(db:&Connection,key:&str)->Option<String>{db.query_row("SELECT value FROM internal WHERE key=?1",[key],|r|r.get(0)).ok()}
pub fn put_internal(db:&Connection,key:&str,value:&str)->Result<(),String>{db.execute("INSERT INTO internal(key,value) VALUES(?1,?2) ON CONFLICT(key) DO UPDATE SET value=excluded.value",params![key,value]).map_err(|e|e.to_string())?;Ok(())}

#[cfg(test)]mod tests{
 use super::*;
 #[test]fn migration_idempotent(){let c=Connection::open_in_memory().unwrap();migrate(&c).unwrap();write(&c,"essentials",&serde_json::json!(["Water"])).unwrap();migrate(&c).unwrap();assert_eq!(read(&c,"essentials"),serde_json::json!(["Water"]));}
 #[test]fn future_schema_refused(){let c=Connection::open_in_memory().unwrap();c.pragma_update(None,"user_version",99).unwrap();assert!(migrate(&c).is_err());}
 #[test]fn transaction_rollback(){let mut c=Connection::open_in_memory().unwrap();migrate(&c).unwrap();write(&c,"volume",&serde_json::json!(30)).unwrap();{let t=c.transaction().unwrap();write(&t,"volume",&serde_json::json!(60)).unwrap();}assert_eq!(read(&c,"volume"),serde_json::json!(30));}
}
