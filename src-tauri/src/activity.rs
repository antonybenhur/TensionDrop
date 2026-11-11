// Only aggregate idle duration / foreground geometry; never typed content.
#[cfg(windows)]
pub fn idle_seconds()->Option<u64>{unsafe{
 use windows_sys::Win32::UI::Input::KeyboardAndMouse::{GetLastInputInfo,LASTINPUTINFO};
 use windows_sys::Win32::System::SystemInformation::GetTickCount;
 let mut info=LASTINPUTINFO{cbSize:std::mem::size_of::<LASTINPUTINFO>() as u32,dwTime:0};
 if GetLastInputInfo(&mut info)==0{return None;}Some(GetTickCount().wrapping_sub(info.dwTime) as u64/1000)
}}
#[cfg(not(windows))]pub fn idle_seconds()->Option<u64>{None}
#[cfg(windows)]
pub fn fullscreen()->bool{unsafe{
 use windows_sys::Win32::{Foundation::RECT,UI::WindowsAndMessaging::{GetForegroundWindow,GetWindowRect},Graphics::Gdi::{MonitorFromWindow,GetMonitorInfoW,MONITORINFO,MONITOR_DEFAULTTONEAREST}};
 let w=GetForegroundWindow();if w.is_null(){return false;}
 let mut rect=RECT::default();let mut info=MONITORINFO{cbSize:std::mem::size_of::<MONITORINFO>() as u32,..Default::default()};
 if GetWindowRect(w,&mut rect)==0||GetMonitorInfoW(MonitorFromWindow(w,MONITOR_DEFAULTTONEAREST),&mut info)==0{return false;}
 rect.left<=info.rcMonitor.left&&rect.top<=info.rcMonitor.top&&rect.right>=info.rcMonitor.right&&rect.bottom>=info.rcMonitor.bottom
}}
#[cfg(not(windows))]pub fn fullscreen()->bool{false}
