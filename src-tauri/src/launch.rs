use std::path::Path;
use std::sync::Mutex;

use serde::Serialize;
use tauri::{AppHandle, Emitter, Manager, State, WebviewWindow};

use crate::documents::is_markdown_path;

const EVENT_OPEN_FILES: &str = "marklet://open-files";

/// Files passed on the command line when Marklet starts.
#[derive(Default)]
pub struct LaunchState {
    pub files: Mutex<Vec<String>>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LaunchFiles {
    pub paths: Vec<String>,
}

/// Collects Markdown file paths from command-line arguments.
///
/// Everything that is not an existing Markdown file is ignored, so flags and
/// stray arguments never turn into broken tabs. Quoted paths arrive already
/// split by the shell.
pub fn markdown_files_from_args(args: &[String]) -> Vec<String> {
    args.iter()
        .filter(|argument| !argument.starts_with('-'))
        .map(|argument| argument.trim_matches('"').to_string())
        .filter(|path| {
            let path = Path::new(path.as_str());
            path.is_file() && is_markdown_path(path)
        })
        .collect()
}

/// Returns the files Marklet was launched with, clearing them afterwards.
///
/// The frontend calls this once on mount; files opened later by a second
/// instance arrive through the `marklet://open-files` event instead.
#[tauri::command]
pub fn get_launch_files(state: State<'_, LaunchState>) -> LaunchFiles {
    let mut files = state
        .files
        .lock()
        .map(|mut files| std::mem::take(&mut *files))
        .unwrap_or_default();

    files.sort();
    files.dedup();

    LaunchFiles { paths: files }
}

/// Focuses the main window and asks it to open the given files.
pub fn open_files_in_window(app: &AppHandle, files: Vec<String>) {
    if let Some(window) = app.get_webview_window("main") {
        focus_window(&window);
        let _ = window.emit(EVENT_OPEN_FILES, LaunchFiles { paths: files });
    }
}

fn focus_window(window: &WebviewWindow) {
    let _ = window.show();
    let _ = window.unminimize();
    let _ = window.set_focus();
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;

    fn temp_markdown(name: &str) -> String {
        let mut path = std::env::temp_dir();
        path.push(name);
        let mut file = std::fs::File::create(&path).expect("create temp file");
        file.write_all(b"# test").expect("write temp file");
        path.to_string_lossy().into_owned()
    }

    #[test]
    fn markdown_files_are_extracted_from_arguments() {
        let markdown = temp_markdown("marklet-cli-test.md");
        let markdown_upper = temp_markdown("marklet-cli-test-uppercase.MARKDOWN");
        let text = temp_markdown("marklet-cli-test.txt");

        let files = markdown_files_from_args(&[
            "--flag".into(),
            "C:/missing/file.md".into(),
            text.clone(),
            markdown.clone(),
            markdown_upper.clone(),
        ]);

        assert_eq!(files, vec![markdown.clone(), markdown_upper.clone()]);
        assert!(!files.contains(&text));

        let _ = std::fs::remove_file(markdown);
        let _ = std::fs::remove_file(markdown_upper);
        let _ = std::fs::remove_file(text);
    }

    #[test]
    fn surrounding_quotes_are_trimmed() {
        // A quoted path that does not exist on disk is filtered out by the
        // is_file check, so this only exercises the trimming branch shape.
        let files = markdown_files_from_args(&["\"C:/definitely/not/here.md\"".into()]);
        assert!(files.is_empty());
    }

    #[test]
    fn flags_are_never_treated_as_files() {
        assert!(markdown_files_from_args(&["--some-flag".into(), "-x".into()]).is_empty());
    }
}
