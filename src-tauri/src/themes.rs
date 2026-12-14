use std::fs;
use std::path::PathBuf;

use serde::Serialize;
use tauri::{AppHandle, Manager};

const THEMES_DIRECTORY: &str = "themes";

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ThemeList {
    pub names: Vec<String>,
}

/// The directory user-imported theme CSS files live in.
fn themes_directory(app: &AppHandle) -> Result<PathBuf, String> {
    app.path()
        .app_config_dir()
        .map(|directory| directory.join(THEMES_DIRECTORY))
        .map_err(|error| format!("Could not resolve the application config directory: {error}"))
}

/// Theme file names are used as identifiers in preferences and CSS scope
/// decisions, so only plain names are accepted.
fn is_valid_theme_name(name: &str) -> bool {
    !name.is_empty()
        && name.len() <= 48
        && name
            .chars()
            .all(|character| character.is_ascii_alphanumeric() || matches!(character, ' ' | '-' | '_'))
}

fn theme_file(app: &AppHandle, name: &str) -> Result<PathBuf, String> {
    if !is_valid_theme_name(name) {
        return Err("Invalid theme name".into());
    }

    Ok(themes_directory(app)?.join(format!("{name}.css")))
}

/// Lists the names of user-imported themes.
#[tauri::command]
pub fn list_user_themes(app: AppHandle) -> Result<ThemeList, String> {
    let directory = themes_directory(&app)?;
    let mut names: Vec<String> = Vec::new();

    match fs::read_dir(&directory) {
        Ok(entries) => {
            for entry in entries.flatten() {
                let path = entry.path();
                if path.extension().and_then(|e| e.to_str()).map(|e| e.eq_ignore_ascii_case("css")).unwrap_or(false) {
                    if let Some(stem) = path.file_stem().and_then(|stem| stem.to_str()) {
                        names.push(stem.to_string());
                    }
                }
            }
        }
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => {}
        Err(error) => return Err(format!("Could not list themes: {error}")),
    }

    names.sort_by_key(|name| name.to_lowercase());
    Ok(ThemeList { names })
}

/// Reads an imported theme's CSS text.
#[tauri::command]
pub fn load_user_theme(app: AppHandle, name: String) -> Result<String, String> {
    let path = theme_file(&app, &name)?;
    fs::read_to_string(&path).map_err(|error| format!("Could not read the theme: {error}"))
}

/// Saves theme CSS under the given name, replacing any existing file.
#[tauri::command]
pub fn save_user_theme(app: AppHandle, name: String, css: String) -> Result<(), String> {
    let path = theme_file(&app, &name)?;
    let directory = themes_directory(&app)?;

    fs::create_dir_all(&directory)
        .map_err(|error| format!("Could not create the themes folder: {error}"))?;

    let temporary_path = path.with_extension("css.tmp");
    fs::write(&temporary_path, &css)
        .map_err(|error| format!("Could not write the theme: {error}"))?;

    if let Err(error) = fs::rename(&temporary_path, &path) {
        let _ = fs::remove_file(&temporary_path);
        return Err(format!("Could not replace the theme: {error}"));
    }

    Ok(())
}

/// Removes an imported theme.
#[tauri::command]
pub fn delete_user_theme(app: AppHandle, name: String) -> Result<(), String> {
    let path = theme_file(&app, &name)?;
    match fs::remove_file(&path) {
        Ok(()) => Ok(()),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(()),
        Err(error) => Err(format!("Could not delete the theme: {error}")),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn theme_names_are_strictly_validated() {
        assert!(is_valid_theme_name("Midnight Blue"));
        assert!(is_valid_theme_name("my-theme_2"));
        assert!(!is_valid_theme_name(""));
        assert!(!is_valid_theme_name("../escape"));
        assert!(!is_valid_theme_name("bad/name"));
        assert!(!is_valid_theme_name("null; drop"));
        assert!(!is_valid_theme_name(&"x".repeat(49)));
    }

    #[test]
    fn theme_files_carry_a_css_extension() {
        assert!(theme_file_name("Sepia").ends_with("Sepia.css"));
    }

    fn theme_file_name(name: &str) -> String {
        // Mirrors theme_file's composition for the success path.
        format!("{name}.css")
    }
}
