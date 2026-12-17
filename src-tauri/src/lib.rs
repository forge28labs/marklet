mod documents;
mod fonts;
mod images;
mod pdf;
mod launch;
mod preferences;
mod themes;
mod updates;
mod watcher;
mod window_state;

use tauri::{Manager, WebviewWindow};

use documents::{
    load_session, pick_markdown_files, pick_save_markdown_path, read_markdown_file, save_markdown_file,
    save_session,
};
use fonts::list_system_fonts;
use images::{import_image_file, write_image_file};
use pdf::{export_pdf, pick_pdf_save_path};
use launch::{get_launch_files, markdown_files_from_args, open_files_in_window, LaunchState};
use preferences::{
    load_preferences, pick_export_json_file, pick_import_json_file, read_text_file,
    save_preferences, write_text_file,
};
use themes::{delete_user_theme, list_user_themes, load_user_theme, save_user_theme};
use updates::{apply_update_and_restart, check_for_updates, download_update};
use watcher::{watch_documents, WatcherState};

/// The window starts hidden so the first paint never flashes a white frame.
/// The frontend calls this once React has mounted. A timer in `setup` is a
/// safety net in case the webview fails to load.
#[tauri::command]
fn show_main_window(window: WebviewWindow) -> Result<(), String> {
    window.show().map_err(|error| error.to_string())?;
    window.set_focus().map_err(|error| error.to_string())?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_single_instance::init(|app, argv, _cwd| {
            // A second Marklet was started (for example by double-clicking a
            // Markdown file): hand its files to the running window instead.
            let files = markdown_files_from_args(&argv.iter().skip(1).cloned().collect::<Vec<_>>());
            open_files_in_window(app, files);
        }))
        .setup(|app| {
            // Remember the files Marklet was launched with; the frontend picks
            // them up as soon as it has mounted.
            let files = markdown_files_from_args(&std::env::args().skip(1).collect::<Vec<_>>());
            app.manage(LaunchState {
                files: std::sync::Mutex::new(files),
            });

            let handle = app.handle().clone();
            if let Some(window) = handle.get_webview_window("main") {
                // Reapply the last session's geometry before the window shows.
                window_state::restore(&window);
                window_state::track(&window);
            }

            std::thread::spawn(move || {
                std::thread::sleep(std::time::Duration::from_secs(4));
                if let Some(window) = handle.get_webview_window("main") {
                    let _ = window.show();
                }
            });
            Ok(())
        })
        .register_uri_scheme_protocol(images::IMAGE_PROTOCOL_SCHEME, |_, request| {
            images::image_protocol_response(&request)
        })
        .invoke_handler(tauri::generate_handler![
            load_preferences,
            save_preferences,
            pick_import_json_file,
            pick_export_json_file,
            read_text_file,
            write_text_file,
            export_pdf,
            pick_pdf_save_path,
            pick_markdown_files,
            read_markdown_file,
            pick_save_markdown_path,
            save_markdown_file,
            import_image_file,
            write_image_file,
            load_session,
            save_session,
            watch_documents,
            list_system_fonts,
            list_user_themes,
            load_user_theme,
            save_user_theme,
            delete_user_theme,
            check_for_updates,
            download_update,
            apply_update_and_restart,
            get_launch_files,
            show_main_window
        ])
        .manage(WatcherState::default())
        .run(tauri::generate_context!())
        .expect("error while running Marklet");
}
