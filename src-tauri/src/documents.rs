use std::fs;
use std::io::ErrorKind;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager, WebviewWindow};
const SESSION_FILE: &str = "session.json";
const SESSION_VERSION: u32 = 1;

/// File extensions Marklet opens as Markdown documents.
const MARKDOWN_EXTENSIONS: [&str; 5] = ["md", "markdown", "mdown", "mkd", "mdx"];

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LoadedFile {
    pub path: String,
    pub name: String,
    pub content: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SessionTab {
    pub path: String,
    pub mode: String,
    /// Per-document writing goal; only meaningful to the frontend.
    #[serde(default)]
    pub goal: Option<serde_json::Value>,
    /// Unsaved document content, kept so changes survive an unexpected shutdown.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub draft: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Session {
    #[serde(default = "default_session_version")]
    pub version: u32,
    #[serde(default)]
    pub tabs: Vec<SessionTab>,
    #[serde(default = "default_active_tab")]
    pub active_tab: i32,
    #[serde(default)]
    pub recents: Vec<String>,
}

impl Default for Session {
    fn default() -> Self {
        Self {
            version: SESSION_VERSION,
            tabs: Vec::new(),
            active_tab: default_active_tab(),
            recents: Vec::new(),
        }
    }
}

fn default_session_version() -> u32 {
    SESSION_VERSION
}

fn default_active_tab() -> i32 {
    -1
}

pub fn is_markdown_path(path: &Path) -> bool {
    path.extension()
        .and_then(|extension| extension.to_str())
        .map(|extension| {
            MARKDOWN_EXTENSIONS.contains(&extension.to_ascii_lowercase().as_str())
        })
        .unwrap_or(false)
}

/// Shows the native Windows file picker and returns the chosen file paths.
///
/// The dialog blocks until the user closes it, so it runs on its own thread
/// and reports back to the webview once a selection has been made.
#[tauri::command]
pub async fn pick_markdown_files(window: WebviewWindow) -> Result<Vec<String>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let file_dialog = rfd::FileDialog::new()
            .set_title("Open Markdown File")
            .add_filter(
                "Markdown",
                &MARKDOWN_EXTENSIONS.map(|extension| extension.to_string()),
            )
            .set_parent(&window);

        file_dialog
            .pick_files()
            .map(|files| {
                files
                    .into_iter()
                    .map(|path| path.to_string_lossy().into_owned())
                    .collect()
            })
            .unwrap_or_default()
    })
    .await
    .map_err(|error| format!("Could not open the file picker: {error}"))
}

/// Reads a Markdown document from disk.
///
/// The frontend is only told about a file's contents when it explicitly asks
/// for a known path, so the webview never gains broad filesystem access.
#[tauri::command]
pub fn read_markdown_file(path: String) -> Result<LoadedFile, String> {
    let path = PathBuf::from(&path);

    if !is_markdown_path(&path) {
        return Err("Marklet only opens Markdown files (.md, .markdown, .mdown, .mkd, .mdx)".into());
    }

    let bytes = match fs::read(&path) {
        Ok(bytes) => bytes,
        Err(error) if error.kind() == ErrorKind::NotFound => {
            return Err(format!("The file could not be found: {}", path.display()));
        }
        Err(error) => return Err(format!("Could not read the file: {error}")),
    };

    // Documents produced by other tools are not guaranteed to be valid UTF-8;
    // replacing invalid sequences keeps Marklet open instead of failing.
    let content = String::from_utf8_lossy(&bytes).into_owned();

    Ok(LoadedFile {
        path: path.to_string_lossy().into_owned(),
        name: path
            .file_name()
            .map(|name| name.to_string_lossy().into_owned())
            .unwrap_or_else(|| "Untitled".into()),
        content,
    })
}

/// Shows the native Windows save dialog and returns the chosen path.
#[tauri::command]
pub async fn pick_save_markdown_path(
    window: WebviewWindow,
    default_name: String,
) -> Result<Option<String>, String> {
    tauri::async_runtime::spawn_blocking(move || -> Result<Option<String>, String> {
        let safe_name = default_name
            .chars()
            .map(|character| {
                if matches!(character, '/' | '\\' | ':' | '*' | '?' | '"' | '<' | '>' | '|') {
                    '-'
                } else {
                    character
                }
            })
            .collect::<String>();

        let path: Option<PathBuf> = rfd::FileDialog::new()
            .set_title("Save Markdown File")
            .add_filter(
                "Markdown",
                &MARKDOWN_EXTENSIONS.map(|extension| extension.to_string()),
            )
            .set_file_name(&safe_name)
            .set_parent(&window)
            .save_file();

        Ok(path.map(|path| path.to_string_lossy().into_owned()))
    })
    .await
    .map_err(|error| format!("Could not open the save dialog: {error}"))?
    .map_err(|error| format!("Could not open the save dialog: {error}"))
}

/// Writes document contents back to disk.
///
/// The write goes through a temporary file and a rename so a crash or power
/// loss mid-save can never leave a half-written document behind.
#[tauri::command]
pub fn save_markdown_file(path: String, contents: String) -> Result<(), String> {
    let path = PathBuf::from(&path);

    if !is_markdown_path(&path) {
        return Err("Marklet only saves Markdown files (.md, .markdown, .mdown, .mkd, .mdx)".into());
    }

    if let Some(directory) = path.parent() {
        fs::create_dir_all(directory)
            .map_err(|error| format!("Could not create the folder: {error}"))?;
    }

    let temporary_path = path.with_extension(format!(
        "{}.tmp",
        path.extension()
            .map(|extension| extension.to_string_lossy().into_owned())
            .unwrap_or_else(|| "md".into())
    ));

    fs::write(&temporary_path, &contents)
        .map_err(|error| format!("Could not write the file: {error}"))?;

    if let Err(error) = fs::rename(&temporary_path, &path) {
        let _ = fs::remove_file(&temporary_path);
        return Err(format!("Could not replace the file: {error}"));
    }

    Ok(())
}

fn session_path(app: &AppHandle) -> Result<PathBuf, String> {
    app.path()
        .app_config_dir()
        .map(|directory| directory.join(SESSION_FILE))
        .map_err(|error| format!("Could not resolve the application config directory: {error}"))
}

#[tauri::command]
pub fn load_session(app: AppHandle) -> Result<Session, String> {
    let path = session_path(&app)?;

    match fs::read_to_string(&path) {
        Ok(contents) => match serde_json::from_str::<Session>(&contents) {
            Ok(session) => Ok(session),
            Err(error) => {
                eprintln!("Marklet: invalid session file ({error}); starting without a session");
                Ok(Session::default())
            }
        },
        Err(error) if error.kind() == ErrorKind::NotFound => Ok(Session::default()),
        Err(error) => Err(format!("Could not read the session: {error}")),
    }
}

#[tauri::command]
pub fn save_session(app: AppHandle, session: Session) -> Result<(), String> {
    let path = session_path(&app)?;
    let session = Session {
        version: SESSION_VERSION,
        ..session
    };

    if let Some(directory) = path.parent() {
        fs::create_dir_all(directory)
            .map_err(|error| format!("Could not create the config directory: {error}"))?;
    }

    let json = serde_json::to_string_pretty(&session)
        .map_err(|error| format!("Could not serialise the session: {error}"))?;

    let temporary_path = path.with_extension("json.tmp");
    fs::write(&temporary_path, json)
        .map_err(|error| format!("Could not write the session: {error}"))?;

    if let Err(error) = fs::rename(&temporary_path, &path) {
        let _ = fs::remove_file(&temporary_path);
        return Err(format!("Could not replace the session: {error}"));
    }

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn markdown_extensions_are_recognised() {
        for extension in MARKDOWN_EXTENSIONS {
            assert!(is_markdown_path(Path::new(&format!("document.{extension}"))));
            assert!(is_markdown_path(Path::new(&format!("DOCUMENT.{extension}"))));
        }

        assert!(!is_markdown_path(Path::new("document.txt")));
        assert!(!is_markdown_path(Path::new("document")));
    }

    #[test]
    fn the_default_session_has_no_tabs() {
        let session = Session::default();

        assert_eq!(session.version, SESSION_VERSION);
        assert!(session.tabs.is_empty());
        assert_eq!(session.active_tab, -1);
    }

    #[test]
    fn a_session_round_trips_with_tabs_and_recents() {
        let stored = serde_json::json!({
            "version": 1,
            "tabs": [
                { "path": "C:/Notes/ideas.md", "mode": "split" },
                { "path": "C:/Notes/todo.md", "mode": "preview" }
            ],
            "activeTab": 1,
            "recents": ["C:/Notes/todo.md", "C:/Notes/ideas.md"]
        });

        let session: Session = serde_json::from_value(stored).expect("valid session");
        assert_eq!(session.tabs.len(), 2);
        assert_eq!(session.tabs[1].mode, "preview");
        assert_eq!(session.active_tab, 1);
        assert_eq!(session.recents.len(), 2);

        let serialised = serde_json::to_value(&session).expect("serialisable");
        assert!(serialised["tabs"][0]["path"].as_str().unwrap().contains("ideas.md"));
    }

    #[test]
    fn missing_session_fields_fall_back_to_defaults() {
        let session: Session = serde_json::from_str(r#"{ "tabs": [] }"#).expect("valid session");

        assert_eq!(session.version, SESSION_VERSION);
        assert_eq!(session.active_tab, -1);
    }
}
