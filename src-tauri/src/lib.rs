use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{Manager, PhysicalPosition, PhysicalSize, Window, WindowEvent};
use tauri_plugin_window_state::{AppHandleExt, StateFlags};

/// Fullscreen is deliberately left out: the app should never reopen in
/// presentation mode, only with the size, position and maximized state the
/// teacher last used.
fn saved_state() -> StateFlags {
    StateFlags::SIZE | StateFlags::POSITION | StateFlags::MAXIMIZED
}

/// Whether the window was maximized before it went fullscreen.
static WAS_MAXIMIZED: AtomicBool = AtomicBool::new(false);

/// A maximized borderless window keeps leaving room for the taskbar in
/// fullscreen (tao 0.35), so it is un-maximized first and maximized again after.
#[tauri::command]
fn set_presenting(window: Window, on: bool) -> tauri::Result<()> {
    if window.is_fullscreen()? == on {
        return Ok(());
    }
    if on {
        let maximized = window.is_maximized()?;
        WAS_MAXIMIZED.store(maximized, Ordering::Relaxed);
        if maximized {
            window.unmaximize()?;
        }
        window.set_fullscreen(true)
    } else {
        window.set_fullscreen(false)?;
        if WAS_MAXIMIZED.swap(false, Ordering::Relaxed) {
            window.maximize()?;
        }
        Ok(())
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![set_presenting])
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .plugin(
            tauri_plugin_window_state::Builder::default()
                .with_state_flags(saved_state())
                .with_filter(|label| label == "main")
                .build(),
        )
        .setup(|app| {
            let window = app
                .get_webview_window("main")
                .expect("main window is declared in tauri.conf.json");

            // First launch: pick a size that fits whatever screen we are on.
            // Later launches are restored by the window-state plugin.
            let has_saved_state = app
                .path()
                .app_config_dir()
                .map(|dir| dir.join(app.handle().filename()).exists())
                .unwrap_or(false);
            if !has_saved_state {
                if let Some(monitor) = window.current_monitor()? {
                    let scale = monitor.scale_factor();
                    let area = monitor.work_area();
                    let (area_w, area_h) = (area.size.width as f64, area.size.height as f64);
                    if area_w / scale < 1440.0 || area_h / scale < 800.0 {
                        window.maximize()?;
                    } else {
                        let width = (area_w * 0.85).min(1680.0 * scale);
                        let height = (area_h * 0.88).min(1050.0 * scale);
                        window.set_size(PhysicalSize::new(width as u32, height as u32))?;
                        window.set_position(PhysicalPosition::new(
                            area.position.x + ((area_w - width) / 2.0) as i32,
                            area.position.y + ((area_h - height) / 2.0) as i32,
                        ))?;
                    }
                }
            }

            // The window starts hidden so it never flashes at the wrong size.
            window.show()?;
            window.set_focus()?;
            Ok(())
        })
        .on_window_event(|window, event| {
            // Closing while fullscreen would store the fullscreen size as the
            // normal one. Leave fullscreen first, then close once it has settled.
            if let WindowEvent::CloseRequested { api, .. } = event {
                if window.label() == "main" && window.is_fullscreen().unwrap_or(false) {
                    api.prevent_close();
                    let window = window.clone();
                    std::thread::spawn(move || {
                        let _ = set_presenting(window.clone(), false);
                        std::thread::sleep(std::time::Duration::from_millis(150));
                        let _ = window.close();
                    });
                }
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
