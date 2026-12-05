use std::sync::Mutex;
use std::time::Duration;

use tauri::{
    menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Emitter, LogicalSize, Manager, Monitor, PhysicalPosition, State, WebviewWindow, WindowEvent, Wry,
};

/// Shared state for both windows.
struct AppState {
    /// JSON of the clock/timer/stopwatch state, owned by whichever window last changed it.
    clock: Mutex<String>,
    /// Pop the mini window up when the main window loses focus (Teams style).
    popup: Mutex<bool>,
    /// Where the pop-up sits, as a gap (logical px) from the right and bottom edges of a screen.
    /// Updated when you drag it, reused on whichever screen you are working on.
    mini_gap: Mutex<(f64, f64)>,
    /// Whether the pop-up is currently showing.
    mini_shown: Mutex<bool>,
    /// Last "can the main clock be seen?" we told the main window (None = not told yet).
    main_seen: Mutex<Option<bool>>,
}

#[tauri::command]
fn get_state(state: State<AppState>) -> String {
    state.clock.lock().unwrap().clone()
}

#[tauri::command]
fn set_state(app: AppHandle, state: State<AppState>, value: String) {
    *state.clock.lock().unwrap() = value.clone();
    let _ = app.emit("clock-state", value);
}

#[tauri::command]
fn show_main(app: AppHandle) {
    set_mini(&app, false);
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.unminimize();
        let _ = w.show();
        let _ = w.set_focus();
    }
}

#[tauri::command]
fn hide_main(app: AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.hide();
    }
    if *app.state::<AppState>().popup.lock().unwrap() {
        set_mini(&app, true);
    }
}

/// The tray's "Pop-up widget" tick, kept in step with the setting.
struct PopupItem(CheckMenuItem<Wry>);

/// Settings → Pop-up: turn the Teams-style floating widget on or off.
#[tauri::command]
fn set_popup(app: AppHandle, on: bool) {
    *app.state::<AppState>().popup.lock().unwrap() = on;
    if !on {
        set_mini(&app, false);
    }
    if let Some(item) = app.try_state::<PopupItem>() {
        let _ = item.0.set_checked(on);
    }
}

/// Main window size at 100 %, in logical pixels (same as tauri.conf.json).
const MAIN_W: f64 = 340.0;
const MAIN_H: f64 = 560.0;

/// Settings → Size: scale the whole main window (character, clock, buttons).
/// Keeps the bottom-left corner where it is, so the clock doesn't jump.
#[tauri::command]
fn set_size(app: AppHandle, scale: f64) {
    let s = scale.clamp(0.6, 1.6);
    let Some(w) = app.get_webview_window("main") else { return };
    let factor = w.scale_factor().unwrap_or(1.0);
    let old = w.outer_size().ok();
    let pos = w.outer_position().ok();
    let _ = w.set_size(LogicalSize::new(MAIN_W * s, MAIN_H * s));
    let _ = w.set_zoom(s);
    if let (Some(old), Some(pos)) = (old, pos) {
        let new_h = (MAIN_H * s * factor) as i32;
        let y = pos.y + old.height as i32 - new_h;
        let _ = w.set_position(PhysicalPosition::new(pos.x, y.max(0)));
    }
}

#[tauri::command]
fn minimize_main(app: AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.minimize();
    }
}

fn set_mini(app: &AppHandle, visible: bool) {
    *app.state::<AppState>().mini_shown.lock().unwrap() = visible;
    if let Some(m) = app.get_webview_window("mini") {
        if visible {
            if let Some(mon) = cursor_monitor(app) {
                place_mini(app, &m, &mon);
            }
            let _ = m.show();
            float_everywhere(&m);
        } else {
            let _ = m.hide();
        }
        // the pop-up only draws its 3D character while it is on screen
        let _ = m.emit("render-visible", visible);
    }
}

/// Can any part of the main clock be seen right now? Used to pause its 3D drawing
/// (saves GPU and battery while only the pop-up is showing). Hidden or minimised
/// on every system; on macOS also when another window or Space covers it completely.
fn main_seen(main: &WebviewWindow) -> bool {
    if !main.is_visible().unwrap_or(true) || main.is_minimized().unwrap_or(false) {
        return false;
    }
    #[cfg(target_os = "macos")]
    {
        use objc2_app_kit::{NSWindow, NSWindowOcclusionState};
        if let Ok(ptr) = main.ns_window() {
            // SAFETY: live NSWindow; called from update_mini on the main thread.
            let ns: &NSWindow = unsafe { &*(ptr as *const NSWindow) };
            return ns.occlusionState().contains(NSWindowOcclusionState::Visible);
        }
    }
    true
}

/// Tell the main window to pause or resume its 3D scene, only when it changes.
fn update_main_render(app: &AppHandle) {
    let Some(main) = app.get_webview_window("main") else { return };
    let seen = main_seen(&main);
    let state = app.state::<AppState>();
    let mut last = state.main_seen.lock().unwrap();
    if *last != Some(seen) {
        *last = Some(seen);
        let _ = main.emit("render-visible", seen);
    }
}

/// The screen the mouse is on right now (falls back to the primary screen).
fn cursor_monitor(app: &AppHandle) -> Option<Monitor> {
    app.cursor_position()
        .ok()
        .and_then(|p| app.monitor_from_point(p.x, p.y).ok().flatten())
        .or_else(|| app.primary_monitor().ok().flatten())
}

/// Put the pop-up at its usual corner of the given screen.
fn place_mini(app: &AppHandle, mini: &WebviewWindow, mon: &Monitor) {
    let (gap_r, gap_b) = *app.state::<AppState>().mini_gap.lock().unwrap();
    let scale = mon.scale_factor();
    let size = mon.size();
    let pos = mon.position();
    let win = mini.outer_size().unwrap_or_default();
    let x = pos.x + size.width as i32 - win.width as i32 - (gap_r * scale) as i32;
    let y = pos.y + size.height as i32 - win.height as i32 - (gap_b * scale) as i32;
    let _ = mini.set_position(PhysicalPosition::new(x, y));
}

/// Remember where you dragged the pop-up, relative to the screen it is on.
fn remember_gap(app: &AppHandle, mini: &WebviewWindow) {
    let (Ok(Some(mon)), Ok(pos), Ok(win)) = (mini.current_monitor(), mini.outer_position(), mini.outer_size()) else { return };
    let scale = mon.scale_factor();
    let right = (mon.position().x + mon.size().width as i32 - pos.x - win.width as i32) as f64 / scale;
    let bottom = (mon.position().y + mon.size().height as i32 - pos.y - win.height as i32) as f64 / scale;
    if right >= 0.0 && bottom >= 0.0 {
        *app.state::<AppState>().mini_gap.lock().unwrap() = (right, bottom);
    }
}

fn same_monitor(a: &Monitor, b: &Monitor) -> bool {
    a.position() == b.position() && a.size() == b.size()
}

/// Teams-style rule: show the pop-up only when you can't see the main clock.
/// Some(true) = show, Some(false) = hide, None = leave it as it is.
fn wants_mini(app: &AppHandle) -> Option<bool> {
    if !*app.state::<AppState>().popup.lock().unwrap() {
        return Some(false);
    }
    let main = app.get_webview_window("main")?;
    // main clock closed to the tray or minimised
    if !main.is_visible().unwrap_or(true) || main.is_minimized().unwrap_or(false) {
        return Some(true);
    }
    // you're using the main clock
    if main.is_focused().unwrap_or(false) {
        return Some(false);
    }
    // you're clicking the pop-up itself: don't make it vanish under your mouse
    if let Some(mini) = app.get_webview_window("mini") {
        if mini.is_focused().unwrap_or(false) {
            return None;
        }
    }
    // you're working on another screen
    if let (Some(cursor), Ok(Some(main_mon))) = (cursor_monitor(app), main.current_monitor()) {
        if !same_monitor(&cursor, &main_mon) {
            return Some(true);
        }
    }
    // another window covers the main clock
    main_covered(app, &main)
}

/// Runs on the main thread a few times a second.
fn update_mini(app: &AppHandle) {
    update_main_render(app);
    let shown = *app.state::<AppState>().mini_shown.lock().unwrap();
    match wants_mini(app) {
        Some(true) if !shown => set_mini(app, true),
        Some(false) if shown => set_mini(app, false),
        _ => {}
    }
    // keep the pop-up on the screen you are working on
    if *app.state::<AppState>().mini_shown.lock().unwrap() {
        if let Some(mini) = app.get_webview_window("mini") {
            if let (Some(target), Ok(Some(current))) = (cursor_monitor(app), mini.current_monitor()) {
                if !same_monitor(&target, &current) {
                    place_mini(app, &mini, &target);
                    float_everywhere(&mini);
                }
            }
        }
    }
}

/// macOS tells us directly whether any part of a window can be seen
/// (it is "not visible" when covered, on another Space, or behind a full-screen app).
#[cfg(target_os = "macos")]
fn main_covered(_app: &AppHandle, main: &WebviewWindow) -> Option<bool> {
    use objc2_app_kit::{NSWindow, NSWindowOcclusionState};
    let ptr = main.ns_window().ok()?;
    // SAFETY: live NSWindow; update_mini always runs on the main thread.
    let ns: &NSWindow = unsafe { &*(ptr as *const NSWindow) };
    Some(!ns.occlusionState().contains(NSWindowOcclusionState::Visible))
}

/// Windows: the clock counts as covered when the app in front overlaps most of it.
#[cfg(target_os = "windows")]
fn main_covered(app: &AppHandle, main: &WebviewWindow) -> Option<bool> {
    use std::ffi::c_void;
    #[repr(C)]
    #[derive(Default)]
    struct Rect { left: i32, top: i32, right: i32, bottom: i32 }
    #[link(name = "user32")]
    extern "system" {
        fn GetForegroundWindow() -> *mut c_void;
        fn GetWindowRect(hwnd: *mut c_void, rect: *mut Rect) -> i32;
    }
    let own = |label: &str| app.get_webview_window(label).and_then(|w| w.hwnd().ok()).map(|h| h.0 as *mut c_void);
    // SAFETY: plain Win32 calls with a valid out-pointer.
    let fg = unsafe { GetForegroundWindow() };
    if fg.is_null() || Some(fg) == own("main") || Some(fg) == own("mini") {
        return None;
    }
    let mut r = Rect::default();
    if unsafe { GetWindowRect(fg, &mut r) } == 0 {
        return None;
    }
    let pos = main.outer_position().ok()?;
    let size = main.outer_size().ok()?;
    let (ml, mt, mr, mb) = (pos.x, pos.y, pos.x + size.width as i32, pos.y + size.height as i32);
    let w = (mr.min(r.right) - ml.max(r.left)).max(0) as i64;
    let h = (mb.min(r.bottom) - mt.max(r.top)).max(0) as i64;
    let area = (size.width as i64 * size.height as i64).max(1);
    Some(w * h * 100 / area >= 40)
}

#[cfg(not(any(target_os = "macos", target_os = "windows")))]
fn main_covered(_app: &AppHandle, _main: &WebviewWindow) -> Option<bool> {
    Some(true)
}

/// macOS: turn the pop-up into a non-activating floating panel (like Spotlight).
/// Only panels may appear on top of other apps' full-screen spaces.
#[cfg(target_os = "macos")]
fn make_panel(win: &WebviewWindow) {
    use objc2::runtime::{AnyClass, AnyObject, Bool, ClassBuilder, Sel};
    use objc2::{sel, ClassType};
    use objc2_app_kit::{NSPanel, NSWindowStyleMask};
    use std::sync::OnceLock;

    static PANEL_CLASS: OnceLock<&'static AnyClass> = OnceLock::new();
    extern "C-unwind" fn yes(_this: &AnyObject, _cmd: Sel) -> Bool {
        Bool::YES
    }

    let w = win.clone();
    let _ = win.run_on_main_thread(move || {
        let Ok(ptr) = w.ns_window() else { return };
        let cls = *PANEL_CLASS.get_or_init(|| {
            let mut b = ClassBuilder::new(c"DoctorClockPanel", NSPanel::class()).expect("panel class");
            // SAFETY: canBecomeKeyWindow takes no arguments and returns BOOL.
            unsafe {
                b.add_method(sel!(canBecomeKeyWindow), yes as extern "C-unwind" fn(_, _) -> _);
            }
            b.register()
        });
        // SAFETY: ptr is the live NSWindow of this webview window; we are on the main thread.
        let obj: &AnyObject = unsafe { &*(ptr as *const AnyObject) };
        unsafe { AnyObject::set_class(obj, cls) };
        let panel: &NSPanel = unsafe { &*(ptr as *const NSPanel) };
        panel.setStyleMask(panel.styleMask() | NSWindowStyleMask::NonactivatingPanel);
        panel.setFloatingPanel(true);
        panel.setBecomesKeyOnlyIfNeeded(true);
        panel.setHidesOnDeactivate(false);
    });
}

/// Keep the pop-up above every other app, on every desktop / Space,
/// and over full-screen apps too.
#[cfg(target_os = "macos")]
fn float_everywhere(win: &WebviewWindow) {
    use objc2_app_kit::{NSWindow, NSWindowCollectionBehavior};
    let w = win.clone();
    let _ = win.run_on_main_thread(move || {
        let Ok(ptr) = w.ns_window() else { return };
        // SAFETY: Tauri hands us the live NSWindow of this webview window, and we are on the main thread.
        let ns: &NSWindow = unsafe { &*(ptr as *const NSWindow) };
        // 25 = NSStatusWindowLevel: above normal and floating windows, like menu-bar extras
        ns.setLevel(25);
        ns.setCollectionBehavior(
            NSWindowCollectionBehavior::CanJoinAllSpaces
                | NSWindowCollectionBehavior::FullScreenAuxiliary
                | NSWindowCollectionBehavior::Stationary
                | NSWindowCollectionBehavior::IgnoresCycle,
        );
        ns.orderFrontRegardless();
    });
}

#[cfg(not(target_os = "macos"))]
fn float_everywhere(win: &WebviewWindow) {
    let _ = win.set_always_on_top(true);
    let _ = win.set_visible_on_all_workspaces(true);
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(AppState {
            clock: Mutex::new(String::new()),
            popup: Mutex::new(true),
            mini_gap: Mutex::new((20.0, 90.0)),
            mini_shown: Mutex::new(false),
            main_seen: Mutex::new(None),
        })
        .invoke_handler(tauri::generate_handler![
            get_state,
            set_state,
            show_main,
            hide_main,
            minimize_main,
            set_popup,
            set_size
        ])
        .setup(|app| {
            let handle = app.handle().clone();

            // macOS: run as a menu-bar app (no Dock icon). This is what lets the
            // pop-up float over other apps' full-screen windows as well.
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);
            if let Some(m) = app.get_webview_window("mini") {
                #[cfg(target_os = "macos")]
                make_panel(&m);
                float_everywhere(&m);
                // remember where you drag it
                let h = app.handle().clone();
                let m2 = m.clone();
                m.on_window_event(move |e| {
                    if let WindowEvent::Moved(_) = e {
                        if m2.is_visible().unwrap_or(false) {
                            remember_gap(&h, &m2);
                        }
                    }
                });
            }

            // check a few times a second whether the main clock is out of sight
            let watcher = app.handle().clone();
            std::thread::spawn(move || loop {
                std::thread::sleep(Duration::from_millis(400));
                let h = watcher.clone();
                let _ = watcher.run_on_main_thread(move || update_mini(&h));
            });

            // ----- tray icon -----
            let open = MenuItem::with_id(app, "open", "Open CP Clock", true, None::<&str>)?;
            let popup = CheckMenuItem::with_id(app, "popup", "Pop-up widget when I switch windows", true, true, None::<&str>)?;
            let on_top = CheckMenuItem::with_id(app, "on_top", "Keep main clock on top", true, false, None::<&str>)?;
            let sep = PredefinedMenuItem::separator(app)?;
            let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&open, &popup, &on_top, &sep, &quit])?;

            app.manage(PopupItem(popup.clone()));
            let popup_item = popup.clone();
            let on_top_item = on_top.clone();
            TrayIconBuilder::with_id("main-tray")
                .icon(app.default_window_icon().unwrap().clone())
                .tooltip("CP Clock")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(move |app, event| match event.id.as_ref() {
                    "open" => show_main(app.clone()),
                    "popup" => {
                        let on = popup_item.is_checked().unwrap_or(true);
                        *app.state::<AppState>().popup.lock().unwrap() = on;
                        if !on {
                            set_mini(app, false);
                        }
                        // keep Settings → Pop-up in step with the tray
                        let _ = app.emit("popup-setting", on);
                    }
                    "on_top" => {
                        let on = on_top_item.is_checked().unwrap_or(false);
                        if let Some(w) = app.get_webview_window("main") {
                            let _ = w.set_always_on_top(on);
                        }
                    }
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        show_main(tray.app_handle().clone());
                    }
                })
                .build(app)?;

            // ----- Teams-style pop-up -----
            let main = app.get_webview_window("main").expect("main window");
            let h = handle.clone();
            main.on_window_event(move |event| match event {
                WindowEvent::Focused(true) => set_mini(&h, false),
                WindowEvent::CloseRequested { api, .. } => {
                    // closing hides to the tray instead of quitting
                    api.prevent_close();
                    hide_main(h.clone());
                }
                _ => {}
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running CP Clock");
}
