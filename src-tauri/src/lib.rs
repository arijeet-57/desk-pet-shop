use serde::Serialize;
use tauri::{
    command,
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    AppHandle, Manager, WebviewWindow,
};

// ─── Structs ───────────────────────────────────────────────────

#[derive(Serialize)]
pub struct MonitorBounds {
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
    pub scale_factor: f64,
}

// ─── Tauri Commands ────────────────────────────────────────────

/// Toggle whether the window ignores cursor (mouse) events.
/// When `ignore` is true, clicks pass through the transparent window.
/// When false, the window captures clicks normally (for dragging the pet).
#[command]
fn toggle_click_through(window: WebviewWindow, ignore: bool) -> Result<(), String> {
    window
        .set_ignore_cursor_events(ignore)
        .map_err(|e| e.to_string())
}

/// Return the bounds of the monitor the pet window currently occupies.
/// The frontend uses this to clamp the pet position so it never falls off-screen.
#[command]
fn get_monitor_bounds(window: WebviewWindow) -> Result<MonitorBounds, String> {
    let monitor = window
        .current_monitor()
        .map_err(|e| e.to_string())?
        .ok_or_else(|| "No monitor found".to_string())?;

    let size = monitor.size();
    let position = monitor.position();
    let scale = window.scale_factor().map_err(|e| e.to_string())?;

    Ok(MonitorBounds {
        x: position.x as f64,
        y: position.y as f64,
        width: size.width as f64 / scale,
        height: size.height as f64 / scale,
        scale_factor: scale,
    })
}

/// Move the pet window to a specific logical position on screen.
#[command]
fn set_pet_position(window: WebviewWindow, x: f64, y: f64) -> Result<(), String> {
    window
        .set_position(tauri::Position::Logical(tauri::LogicalPosition { x, y }))
        .map_err(|e| e.to_string())
}

/// Resize the pet window (used when sprite dimensions change).
#[command]
fn set_pet_size(window: WebviewWindow, width: f64, height: f64) -> Result<(), String> {
    window
        .set_size(tauri::Size::Logical(tauri::LogicalSize { width, height }))
        .map_err(|e| e.to_string())
}

// ─── App Setup ─────────────────────────────────────────────────

fn setup_tray(app: &AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    let show_dashboard = MenuItem::with_id(app, "show_dashboard", "Open Dashboard", true, None::<&str>)?;
    let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;

    let menu = Menu::with_items(app, &[&show_dashboard, &quit])?;

    TrayIconBuilder::new()
        .menu(&menu)
        .tooltip("Desktop Pet")
        .on_menu_event(|app, event| {
            match event.id.as_ref() {
                "show_dashboard" => {
                    if let Some(dashboard) = app.get_webview_window("dashboard") {
                        let _ = dashboard.show();
                        let _ = dashboard.set_focus();
                    }
                }
                "quit" => {
                    app.exit(0);
                }
                _ => {}
            }
        })
        .build(app)?;

    Ok(())
}

// ─── Public Runner ─────────────────────────────────────────────

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            toggle_click_through,
            get_monitor_bounds,
            set_pet_position,
            set_pet_size
        ])
        .setup(|app| {
            setup_tray(app.handle())?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running desktop pet application");
}
