mod database;
mod scheduler;
mod activity;

use std::sync::{Mutex,atomic::{AtomicI64,Ordering}};
use chrono::{Local,Datelike,Utc};
use rusqlite::Connection;
use serde_json::{json,Value,Map};
use tauri::{Manager,Emitter,State,menu::{Menu,MenuItem},tray::TrayIconBuilder};
use tauri_plugin_notification::NotificationExt;
use tauri_plugin_global_shortcut::{GlobalShortcutExt,ShortcutState};
use tauri_plugin_autostart::ManagerExt;

struct Runtime{db:Mutex<Connection>,session_until:AtomicI64}
fn check_window(window:&tauri::WebviewWindow)->Result<(),String>{if window.label()=="main"{Ok(())}else{Err("Only the local main window may use this command".into())}}
fn show(app:&tauri::AppHandle){if let Some(w)=app.get_webview_window("main"){let _=w.show();let _=w.unminimize();let _=w.set_focus();}}
fn changed(app:&tauri::AppHandle,key:&str,value:&Value){let _=app.emit("tdrop:record",json!({"key":key,"value":value}));}

#[tauri::command]
fn load_records(window:tauri::WebviewWindow,state:State<Runtime>)->Result<Map<String,Value>,String>{check_window(&window)?;database::snapshot(&*state.db.lock().map_err(|_|"Database lock unavailable")?)}
#[tauri::command]
fn save_record(window:tauri::WebviewWindow,key:String,value:Value,state:State<Runtime>)->Result<(),String>{check_window(&window)?;database::write(&*state.db.lock().map_err(|_|"Database lock unavailable")?,&key,&value)}
#[tauri::command]
fn restore_records(window:tauri::WebviewWindow,records:Map<String,Value>,state:State<Runtime>)->Result<(),String>{
 check_window(&window)?;if records.len()>database::KEYS.len(){return Err("Too many records".into());}
 let mut db=state.db.lock().map_err(|_|"Database lock unavailable")?;
 let previous=database::snapshot(&db)?;let tx=db.transaction().map_err(|e|e.to_string())?;
 database::put_internal(&tx,"recovery_snapshot",&serde_json::to_string(&previous).map_err(|e|e.to_string())?)?;
 tx.execute("DELETE FROM records",[]).map_err(|e|e.to_string())?;
 for (key,value) in records{database::write(&tx,&key,&value)?;}
 tx.execute("DELETE FROM internal WHERE key='pending'",[]).map_err(|e|e.to_string())?;
 tx.commit().map_err(|e|e.to_string())
}
#[tauri::command]
fn desktop_context(window:tauri::WebviewWindow,active:bool,state:State<Runtime>)->Result<(),String>{check_window(&window)?;state.session_until.store(if active{Utc::now().timestamp_millis()+90000}else{0},Ordering::Relaxed);Ok(())}
#[tauri::command]
fn rollback_records(window:tauri::WebviewWindow,state:State<Runtime>)->Result<(),String>{
 check_window(&window)?;let mut db=state.db.lock().map_err(|_|"Database unavailable")?;
 let raw=database::internal(&db,"recovery_snapshot").ok_or("No recovery snapshot")?;
 let records:Map<String,Value>=serde_json::from_str(&raw).map_err(|_|"Recovery snapshot is invalid")?;
 let tx=db.transaction().map_err(|e|e.to_string())?;tx.execute("DELETE FROM records",[]).map_err(|e|e.to_string())?;
 for(key,value)in records{database::write(&tx,&key,&value)?;}tx.commit().map_err(|e|e.to_string())
}
#[tauri::command]
fn pending_delivery(window:tauri::WebviewWindow,state:State<Runtime>)->Result<Option<Value>,String>{check_window(&window)?;if !window.is_visible().unwrap_or(false){return Ok(None);}let db=state.db.lock().map_err(|_|"Database lock unavailable")?;Ok(database::internal(&db,"pending").and_then(|v|serde_json::from_str(&v).ok()))}
#[tauri::command]
fn acknowledge_delivery(window:tauri::WebviewWindow,id:String,state:State<Runtime>)->Result<(),String>{check_window(&window)?;let db=state.db.lock().map_err(|_|"Database lock unavailable")?;if database::internal(&db,"pending").and_then(|v|serde_json::from_str::<Value>(&v).ok()).and_then(|v|v["id"].as_str().map(str::to_owned)).as_deref()==Some(&id){db.execute("DELETE FROM internal WHERE key='pending'",[]).map_err(|e|e.to_string())?;}Ok(())}
#[tauri::command]
fn configure_desktop(window:tauri::WebviewWindow,preferences:Value,app:tauri::AppHandle,state:State<Runtime>)->Result<(),String>{
 check_window(&window)?;
 let shortcut=preferences["shortcut"].as_str().unwrap_or("");
 if shortcut.len()>100{return Err("Shortcut is too long".into());}
 let old=database::read(&*state.db.lock().map_err(|_|"Database lock unavailable")?,"desktop");
 let previous=old["shortcut"].as_str().unwrap_or("");
 if shortcut!=previous&&!shortcut.is_empty(){app.global_shortcut().register(shortcut).map_err(|e|format!("Shortcut unavailable; previous shortcut retained: {e}"))?;}
 let autostart=preferences["autostart"].as_bool().unwrap_or(false);
 let result=if autostart{app.autolaunch().enable()}else{app.autolaunch().disable()};
 if let Err(e)=result{if shortcut!=previous&&!shortcut.is_empty(){let _=app.global_shortcut().unregister(shortcut);}return Err(format!("Startup preference could not be applied: {e}"));}
 if shortcut!=previous&&!previous.is_empty(){let _=app.global_shortcut().unregister(previous);}
 database::write(&*state.db.lock().map_err(|_|"Database lock unavailable")?,"desktop",&preferences)?;Ok(())
}
#[tauri::command]
fn open_external(window:tauri::WebviewWindow,url:String,app:tauri::AppHandle)->Result<(),String>{
 use tauri_plugin_opener::OpenerExt;check_window(&window)?;
 let parsed=url::Url::parse(&url).map_err(|_|"Invalid link")?;
 if parsed.scheme()!="https"||!matches!(parsed.host_str(),Some("www.youtube.com"|"youtube.com"|"youtu.be"|"somafm.com"|"www.osha.gov"|"www.nhs.uk"|"pmc.ncbi.nlm.nih.gov"|"my.clevelandclinic.org"|"newsinhealth.nih.gov"|"www.hopkinsmedicine.org")){return Err("This link is not an approved external wellness/media link".into());}
 app.opener().open_url(url,None::<&str>).map_err(|e|e.to_string())
}
#[tauri::command]
fn quit_app(window:tauri::WebviewWindow,app:tauri::AppHandle)->Result<(),String>{check_window(&window)?;app.exit(0);Ok(())}

fn run_scheduler(app:tauri::AppHandle){std::thread::spawn(move||{
 let mut last_tick=Utc::now().timestamp_millis();let mut was_idle=false;
 loop{
  std::thread::sleep(std::time::Duration::from_secs(2));
  let now=Utc::now().timestamp_millis();let state=app.state::<Runtime>();
  let Ok(mut db)=state.db.lock()else{continue;};
  let settings=database::read(&db,"settings");let preferences=database::read(&db,"desktop");
  let idle=preferences["idleAware"].as_bool()==Some(true)&&activity::idle_seconds().is_some_and(|v|v>=600);
  let fullscreen=preferences["fullscreenAware"].as_bool()==Some(true)&&activity::fullscreen();
  let quiet=settings["quiet"].as_bool()==Some(true)||preferences["presentation"].as_bool()==Some(true);
  let active=state.session_until.load(Ordering::Relaxed)>now;
  let resumed=was_idle&&!idle||now-last_tick>90000;was_idle=idle;last_tick=now;
  let offset=Local::now().offset().local_minus_utc().to_string();
  let timezone_changed=database::internal(&db,"offset").is_some_and(|v|v!=offset);
  let _=database::put_internal(&db,"offset",&offset);
  let mut routines=serde_json::from_value::<Vec<scheduler::RoutineReminder>>(database::read(&db,"routineReminders")).unwrap_or_default();
  let day=Local::now().weekday().num_days_from_sunday();let mut updates=false;
  for r in &mut routines{
   if !r.enabled{continue;}
   if timezone_changed&&r.mode=="time"||r.next_at<=now&&!r.days.contains(&day){if let Some(next)=scheduler::next_occurrence(r,now,&Local){r.next_at=next;updates=true;}}
   else if resumed&&r.next_at<=now{r.next_at=now+120000;updates=true;}
  }
  if updates{let value=json!(routines);if database::write(&db,"routineReminders",&value).is_ok(){changed(&app,"routineReminders",&value);}}
  if quiet||idle||fullscreen||active||database::internal(&db,"pending").is_some(){continue;}
  let mut personal=database::read(&db,"genericReminders").as_array().cloned().unwrap_or_default();
  let routine=routines.iter().filter(|r|scheduler::eligible(r,now,day,false)).min_by_key(|r|r.next_at).cloned();
  let p_index=personal.iter().enumerate().filter(|(_,p)|p["enabled"].as_bool()==Some(true)&&p["done"].as_bool()!=Some(true)&&p["when"].as_i64().is_some_and(|v|v<=now)).min_by_key(|(_,p)|p["when"].as_i64().unwrap_or(now)).map(|(i,_)|i);
  let p_first=p_index.is_some_and(|i|routine.as_ref().is_none_or(|r|personal[i]["when"].as_i64().unwrap_or(now)<=r.next_at));
  let (pending,key,value,notif_title,notif_body)=if p_first{
   let i=p_index.unwrap();let p=personal[i].clone();let due=p["when"].as_i64().unwrap_or(now);let id=p["id"].as_str().unwrap_or("personal");
   let title=p["title"].as_str().filter(|s|!s.trim().is_empty()).unwrap_or("TensionDrop reminder").to_owned();
   let body=p["note"].as_str().filter(|s|!s.trim().is_empty()).unwrap_or("A small nudge, right when you asked for it.").to_owned();
   personal[i]["when"]=json!(now+600000);
   (json!({"id":scheduler::token(id,due),"kind":"personal","reminder":p}),"genericReminders",json!(personal),title,body)
  }else if let Some(r)=routine{
   let custom_name=database::read(&db,"masterRoutines").as_array().and_then(|v|v.iter().find(|v|v["id"].as_str()==Some(&r.routine_id))).and_then(|v|v["name"].as_str()).map(str::to_owned);
   let known=r.routine_id.starts_with("master:")||custom_name.is_some();
   if !known{continue;}
   let routine_name=custom_name.unwrap_or_else(||match r.routine_id.as_str(){
    "master:complete"=>"The complete reset",
    "master:meetings"=>"Between meetings",
    "master:evening"=>"Leave the day behind",
    _=>"Routine reset",
   }.into());
   let pending=json!({"id":scheduler::token(&r.id,r.next_at),"kind":"routine","routineId":r.routine_id});
   for value in &mut routines{if value.id==r.id{value.next_at=scheduler::next_occurrence(&r,now,&Local).unwrap_or(now+86400000);}}
   (pending,"routineReminders",json!(routines),routine_name,"Time for a short pause. Open TensionDrop when convenient.".into())
  }else{continue;};
  let Ok(tx)=db.transaction()else{continue;};
  if database::put_internal(&tx,"pending",&pending.to_string()).and_then(|_|database::write(&tx,key,&value)).is_err(){continue;}
  if tx.commit().is_err(){continue;}
  changed(&app,key,&value);let _=app.emit("tdrop:delivery",&pending);
  if preferences["notifications"].as_bool()==Some(true){let _=app.notification().builder().title(notif_title).body(notif_body).show();}
 }
});}

pub fn run(){
 tauri::Builder::default()
 .plugin(tauri_plugin_notification::init())
 .plugin(tauri_plugin_autostart::init(tauri_plugin_autostart::MacosLauncher::LaunchAgent,None))
 .plugin(tauri_plugin_opener::init())
 .plugin(tauri_plugin_global_shortcut::Builder::new().with_handler(|app,_,event|{if event.state==ShortcutState::Pressed{show(app);let _=app.emit("tdrop:quick-reset",());}}).build())
 .invoke_handler(tauri::generate_handler![load_records,save_record,restore_records,rollback_records,desktop_context,pending_delivery,acknowledge_delivery,configure_desktop,open_external,quit_app])
 .setup(|app|{
  let dir=app.path().app_data_dir()?;std::fs::create_dir_all(&dir)?;
  let db=Connection::open(dir.join("tensiondrop.sqlite"))?;
  database::migrate(&db).map_err(std::io::Error::other)?;
  app.manage(Runtime{db:Mutex::new(db),session_until:AtomicI64::new(0)});
  let labels=[("show","Open TensionDrop"),("hide","Hide window"),("quick","Quick Reset"),("pause","Pause / resume reminders"),("quiet","Toggle Quiet mode"),("quit","Quit TensionDrop")];
  let items:Vec<_>=labels.iter().map(|(id,label)|MenuItem::with_id(app,*id,*label,true,None::<&str>)).collect::<Result<_,_>>()?;
  let refs:Vec<&dyn tauri::menu::IsMenuItem<_>>=items.iter().map(|v|v as &dyn tauri::menu::IsMenuItem<_>).collect();
  let menu=Menu::with_items(app,&refs)?;
  TrayIconBuilder::new().icon(tauri::image::Image::from_bytes(include_bytes!("../icons/icon.png"))?).tooltip("TensionDrop — small pauses").menu(&menu).on_menu_event(|app,event|match event.id.as_ref(){
   "show"=>show(app),"hide"=>{if let Some(w)=app.get_webview_window("main"){let _=w.hide();}},
   "quick"=>{show(app);let _=app.emit("tdrop:quick-reset",());},"quit"=>app.exit(0),
   "quiet"|"pause"=>{let state=app.state::<Runtime>();if let Ok(db)=state.db.lock(){let mut settings=database::read(&db,"settings");if settings.is_object(){settings["quiet"]=json!(settings["quiet"].as_bool()!=Some(true));if database::write(&db,"settings",&settings).is_ok(){changed(app,"settings",&settings);}}};},_=>{}
  }).build(app)?;
  {let state=app.state::<Runtime>();let db=state.db.lock().map_err(|_|std::io::Error::other("Database unavailable"))?;let preferences=database::read(&db,"desktop");if let Some(shortcut)=preferences["shortcut"].as_str().filter(|v|!v.is_empty()){if let Err(e)=app.global_shortcut().register(shortcut){let _=app.emit("tdrop:desktop-error",format!("Shortcut unavailable: {e}"));}}}
  if let Some(window)=app.get_webview_window("main"){let handle=app.handle().clone();window.on_window_event(move|event|{if let tauri::WindowEvent::CloseRequested{api,..}=event{let state=handle.state::<Runtime>();let close_to_tray=state.db.lock().ok().is_some_and(|db|database::read(&db,"desktop")["closeToTray"].as_bool()==Some(true));if close_to_tray{api.prevent_close();if let Some(w)=handle.get_webview_window("main"){let _=w.hide();}}else{handle.exit(0);}}});}
  run_scheduler(app.handle().clone());Ok(())
 })
 .run(tauri::generate_context!()).expect("TensionDrop could not start; existing database was not reset");
}

