use std::fs;
use std::io::ErrorKind;
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::time::{Duration, Instant};

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager, WebviewWindow, WindowEvent};

const WINDOW_STATE_FILE: &str = "window-state.json";
const MIN_WIDTH: f64 = 760.0;
const MIN_HEIGHT: f64 = 500.0;

/// The persisted main-window geometry.
///
/// Physical pixels plus the maximised flag: the values come straight from the
/// window and are reapplied as-is, so the window reopens exactly where it was
/// on the same monitor setup.
#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WindowState {
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
    #[serde(default)]
    pub maximized: bool,
}

fn window_state_path(app: &AppHandle) -> Result<PathBuf, String> {
    app.path()
        .app_config_dir()
        .map(|directory| directory.join(WINDOW_STATE_FILE))
        .map_err(|error| format!("Could not resolve the application config directory: {error}"))
}

fn current_state(window: &WebviewWindow) -> Option<WindowState> {
    if window.is_maximized().ok()? {
        // While maximised the outer position is the monitor's work area, not
        // the restored geometry, so the last saved normal state is kept.
        return read_state_file(window).ok().flatten().map(|mut state| {
            state.maximized = true;
            state
        });
    }

    let position = window.outer_position().ok()?;
    let size = window.inner_size().ok()?;

    Some(WindowState {
        x: position.x,
        y: position.y,
        width: size.width,
        height: size.height,
        maximized: false,
    })
}

fn read_state_file(window: &WebviewWindow) -> Result<Option<WindowState>, String> {
    let path = window_state_path(window.app_handle())?;

    match fs::read_to_string(&path) {
        Ok(contents) => match serde_json::from_str::<WindowState>(&contents) {
            Ok(state) => Ok(Some(state)),
            Err(error) => {
                eprintln!("Marklet: invalid window state file ({error}); using defaults");
                Ok(None)
            }
        },
        Err(error) if error.kind() == ErrorKind::NotFound => Ok(None),
        Err(error) => Err(format!("Could not read the window state: {error}")),
    }
}

fn write_state(window: &WebviewWindow, state: WindowState) {
    let Ok(path) = window_state_path(window.app_handle()) else {
        return;
    };

    if let Some(directory) = path.parent() {
        let _ = fs::create_dir_all(directory);
    }

    if let Ok(json) = serde_json::to_string(&state) {
        let temporary = path.with_extension("json.tmp");
        if fs::write(&temporary, json).is_ok() {
            let _ = fs::rename(&temporary, &path);
        }
    }
}

/// Restores the last saved window geometry before the window is shown.
pub fn restore(window: &WebviewWindow) {
    let Ok(Some(state)) = read_state_file(window) else {
        return;
    };

    let width = state.width.max(MIN_WIDTH as u32);
    let height = state.height.max(MIN_HEIGHT as u32);
    let _ = window.set_size(tauri::PhysicalSize::new(width, height));
    let _ = window.set_position(tauri::PhysicalPosition::new(state.x, state.y));

    if state.maximized {
        let _ = window.maximize();
    }
}

/// Starts persisting the window geometry.
///
/// Moves and resizes are written at most once per second; focus loss and the
/// close request always flush immediately.
pub fn track(window: &WebviewWindow) {
    let tracked = window.clone();
    let pending = Arc::new(AtomicBool::new(false));
    let last_write = Arc::new(std::sync::Mutex::new(Instant::now()));

    window.on_window_event(move |event| {
        match event {
            WindowEvent::Moved(_) | WindowEvent::Resized(_) => {
                if pending.swap(true, Ordering::Relaxed) {
                    return;
                }

                let window = tracked.clone();
                let pending = pending.clone();
                let last_write = last_write.clone();

                std::thread::spawn(move || {
                    let elapsed = last_write.lock().map(|time| time.elapsed()).unwrap_or_default();
                    let wait = Duration::from_secs(1).saturating_sub(elapsed);
                    std::thread::sleep(wait);

                    if pending.swap(false, Ordering::Relaxed) {
                        if let Some(state) = current_state(&window) {
                            write_state(&window, state);
                            if let Ok(mut time) = last_write.lock() {
                                *time = Instant::now();
                            }
                        }
                    }
                });
            }
            WindowEvent::Focused(false) | WindowEvent::CloseRequested { .. } => {
                if let Some(state) = current_state(&tracked) {
                    write_state(&tracked, state);
                }
            }
            _ => {}
        }
    });
}
