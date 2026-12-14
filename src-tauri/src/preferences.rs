use std::fs;
use std::io::ErrorKind;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager, WebviewWindow};

const PREFERENCES_FILE: &str = "preferences.json";
const CONFIG_VERSION: u32 = 1;
const MIN_ZOOM: f64 = 0.75;
const MAX_ZOOM: f64 = 2.0;
const MIN_EDITOR_FONT_SIZE: f64 = 12.0;
const MAX_EDITOR_FONT_SIZE: f64 = 22.0;
const MIN_EDITOR_LINE_HEIGHT: f64 = 1.3;
const MAX_EDITOR_LINE_HEIGHT: f64 = 2.2;
const MIN_PREVIEW_FONT_SIZE: f64 = 13.0;
const MAX_PREVIEW_FONT_SIZE: f64 = 22.0;
const MIN_PREVIEW_CONTENT_WIDTH: f64 = 45.0;
const MAX_PREVIEW_CONTENT_WIDTH: f64 = 110.0;
const MIN_TAB_SIZE: f64 = 2.0;
const MAX_TAB_SIZE: f64 = 8.0;
const MIN_PREVIEW_LINE_HEIGHT: f64 = 1.3;
const MAX_PREVIEW_LINE_HEIGHT: f64 = 2.2;
const MIN_HEADING_SCALE: f64 = 1.0;
const MAX_HEADING_SCALE: f64 = 1.8;
const MAX_FONT_NAME_LENGTH: usize = 64;
const MIN_SPLIT_RATIO: f64 = 0.2;
const MAX_SPLIT_RATIO: f64 = 0.8;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DocumentPreferences {
    #[serde(default = "default_auto_reload")]
    pub auto_reload: bool,
    #[serde(default = "default_startup_mode")]
    pub startup_mode: String,
}

impl Default for DocumentPreferences {
    fn default() -> Self {
        Self {
            auto_reload: default_auto_reload(),
            startup_mode: default_startup_mode(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdatePreferences {
    #[serde(default = "default_check_on_launch")]
    pub check_on_launch: bool,
}

impl Default for UpdatePreferences {
    fn default() -> Self {
        Self {
            check_on_launch: default_check_on_launch(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Preferences {
    #[serde(default = "default_version")]
    pub version: u32,
    #[serde(default)]
    pub appearance: AppearancePreferences,
    #[serde(default)]
    pub typography: TypographyPreferences,
    #[serde(default)]
    pub layout: LayoutPreferences,
    #[serde(default)]
    pub documents: DocumentPreferences,
    #[serde(default)]
    pub updates: UpdatePreferences,
}

impl Default for Preferences {
    fn default() -> Self {
        Self {
            version: CONFIG_VERSION,
            appearance: AppearancePreferences::default(),
            typography: TypographyPreferences::default(),
            layout: LayoutPreferences::default(),
            documents: DocumentPreferences::default(),
            updates: UpdatePreferences::default(),
        }
    }
}

impl Preferences {
    fn normalized(mut self) -> Self {
        self.version = CONFIG_VERSION;
        if !is_valid_ui_theme_id(&self.appearance.ui_theme) {
            // Legacy configs only carry theme: "light" | "dark".
            self.appearance.ui_theme = match self.appearance.theme {
                Theme::Dark => "dark".into(),
                _ => "light".into(),
            };
        }
        self.appearance.zoom = self.appearance.zoom.clamp(MIN_ZOOM, MAX_ZOOM);
        self.typography.editor_font_size = self
            .typography
            .editor_font_size
            .clamp(MIN_EDITOR_FONT_SIZE, MAX_EDITOR_FONT_SIZE);
        self.typography.editor_line_height = self
            .typography
            .editor_line_height
            .clamp(MIN_EDITOR_LINE_HEIGHT, MAX_EDITOR_LINE_HEIGHT);
        self.typography.preview_font_size = self
            .typography
            .preview_font_size
            .clamp(MIN_PREVIEW_FONT_SIZE, MAX_PREVIEW_FONT_SIZE);
        self.typography.preview_content_width = self
            .typography
            .preview_content_width
            .clamp(MIN_PREVIEW_CONTENT_WIDTH, MAX_PREVIEW_CONTENT_WIDTH);
        self.layout.split_ratio = self
            .layout
            .split_ratio
            .clamp(MIN_SPLIT_RATIO, MAX_SPLIT_RATIO);
        self.typography.editor_tab_size = self
            .typography
            .editor_tab_size
            .clamp(MIN_TAB_SIZE, MAX_TAB_SIZE);
        self.typography.preview_line_height = self
            .typography
            .preview_line_height
            .clamp(MIN_PREVIEW_LINE_HEIGHT, MAX_PREVIEW_LINE_HEIGHT);
        self.typography.preview_heading_scale = self
            .typography
            .preview_heading_scale
            .clamp(MIN_HEADING_SCALE, MAX_HEADING_SCALE);
        self.typography.editor_font_family =
            sanitize_font_name(self.typography.editor_font_family.clone());
        self.typography.preview_font_family =
            sanitize_font_name(self.typography.preview_font_family.clone());
        self.typography.preview_link_color =
            sanitize_colour(self.typography.preview_link_color.clone());
        self.typography.preview_background_color =
            sanitize_colour(self.typography.preview_background_color.clone());
        self.typography.preview_foreground_color =
            sanitize_colour(self.typography.preview_foreground_color.clone());
        if self.documents.startup_mode != "restore" && self.documents.startup_mode != "welcome" {
            self.documents.startup_mode = default_startup_mode();
        }
        self
    }
}

/// Font names come from the system or user input and end up in CSS, so only
/// plausible family names survive normalisation.
fn sanitize_font_name(name: String) -> String {
    let trimmed = name.trim().chars().take(MAX_FONT_NAME_LENGTH).collect::<String>();
    let cleaned: String = trimmed
        .chars()
        .filter(|character| {
            character.is_alphanumeric()
                || matches!(character, ' ' | '-' | '_' | '.' | '\u{2019}')
        })
        .collect();

    cleaned.trim().to_string()
}

/// Colour overrides are optional and must be plain hex colours to be accepted.
fn sanitize_colour(colour: Option<String>) -> Option<String> {
    let value = colour?.trim().to_string();

    if value.len() == 4 || value.len() == 7 {
        let digits = &value[1..];

        if value.starts_with('#') && digits.chars().all(|c| c.is_ascii_hexdigit()) {
            return Some(value.to_ascii_lowercase());
        }
    }

    None
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppearancePreferences {
    #[serde(default)]
    pub theme: Theme,
    /// Identifier of the active UI theme: a built-in id or `custom:<name>`.
    #[serde(default)]
    pub ui_theme: String,
    #[serde(default = "default_zoom")]
    pub zoom: f64,
}

impl Default for AppearancePreferences {
    fn default() -> Self {
        Self {
            theme: Theme::default(),
            ui_theme: "light".into(),
            zoom: default_zoom(),
        }
    }
}

const UI_THEME_NAME_PATTERN: &str = "custom:";

fn is_valid_ui_theme_id(value: &str) -> bool {
    const BUILT_INS: [&str; 5] = ["light", "dark", "graphite", "sepia", "midnight"];

    if BUILT_INS.contains(&value) {
        return true;
    }

    if let Some(name) = value.strip_prefix(UI_THEME_NAME_PATTERN) {
        return !name.is_empty()
            && name.len() <= 48
            && name
                .chars()
                .all(|c| c.is_ascii_alphanumeric() || matches!(c, ' ' | '-' | '_'));
    }

    false
}

#[derive(Debug, Clone, Copy, Default, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Theme {
    #[default]
    Light,
    Dark,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LayoutPreferences {
    #[serde(default = "default_show_status_bar")]
    pub show_status_bar: bool,
    #[serde(default = "default_split_ratio")]
    pub split_ratio: f64,
}

impl Default for LayoutPreferences {
    fn default() -> Self {
        Self {
            show_status_bar: true,
            split_ratio: default_split_ratio(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TypographyPreferences {
    #[serde(default)]
    pub editor_font_family: String,
    #[serde(default = "default_editor_font_size")]
    pub editor_font_size: f64,
    #[serde(default = "default_editor_line_height")]
    pub editor_line_height: f64,
    #[serde(default = "default_editor_tab_size")]
    pub editor_tab_size: f64,
    #[serde(default = "default_editor_word_wrap")]
    pub editor_word_wrap: bool,
    #[serde(default = "default_editor_line_numbers")]
    pub editor_line_numbers: bool,
    #[serde(default = "default_editor_active_line")]
    pub editor_active_line: bool,
    #[serde(default)]
    pub preview_theme: String,
    #[serde(default)]
    pub preview_font_family: String,
    #[serde(default = "default_preview_font_size")]
    pub preview_font_size: f64,
    #[serde(default = "default_preview_line_height")]
    pub preview_line_height: f64,
    #[serde(default = "default_preview_heading_scale")]
    pub preview_heading_scale: f64,
    #[serde(default = "default_preview_content_width")]
    pub preview_content_width: f64,
    #[serde(default)]
    pub preview_code_block_style: String,
    #[serde(default)]
    pub preview_link_color: Option<String>,
    #[serde(default)]
    pub preview_background_color: Option<String>,
    #[serde(default)]
    pub preview_foreground_color: Option<String>,
}

impl Default for TypographyPreferences {
    fn default() -> Self {
        Self {
            editor_font_family: String::new(),
            editor_font_size: default_editor_font_size(),
            editor_line_height: default_editor_line_height(),
            editor_tab_size: default_editor_tab_size(),
            editor_word_wrap: default_editor_word_wrap(),
            editor_line_numbers: default_editor_line_numbers(),
            editor_active_line: default_editor_active_line(),
            preview_theme: String::new(),
            preview_font_family: String::new(),
            preview_font_size: default_preview_font_size(),
            preview_line_height: default_preview_line_height(),
            preview_heading_scale: default_preview_heading_scale(),
            preview_content_width: default_preview_content_width(),
            preview_code_block_style: String::new(),
            preview_link_color: None,
            preview_background_color: None,
            preview_foreground_color: None,
        }
    }
}

fn default_version() -> u32 {
    CONFIG_VERSION
}

fn default_zoom() -> f64 {
    1.0
}

fn default_show_status_bar() -> bool {
    true
}

fn default_split_ratio() -> f64 {
    0.5
}

fn default_auto_reload() -> bool {
    true
}

fn default_startup_mode() -> String {
    "restore".into()
}

fn default_check_on_launch() -> bool {
    true
}

fn default_editor_font_size() -> f64 {
    14.0
}

fn default_editor_line_height() -> f64 {
    1.6
}

fn default_editor_tab_size() -> f64 {
    4.0
}

fn default_editor_word_wrap() -> bool {
    true
}

fn default_editor_line_numbers() -> bool {
    true
}

fn default_editor_active_line() -> bool {
    true
}

fn default_preview_line_height() -> f64 {
    1.7
}

fn default_preview_heading_scale() -> f64 {
    1.25
}

fn default_preview_font_size() -> f64 {
    16.0
}

fn default_preview_content_width() -> f64 {
    72.0
}

fn preferences_path(app: &AppHandle) -> Result<PathBuf, String> {
    app.path()
        .app_config_dir()
        .map(|directory| directory.join(PREFERENCES_FILE))
        .map_err(|error| format!("Could not resolve the application config directory: {error}"))
}

fn backup_invalid_file(path: &Path) {
    let backup = path.with_file_name("preferences.invalid.json");
    if let Err(error) = fs::rename(path, &backup) {
        eprintln!("Marklet: could not back up an invalid preferences file: {error}");
    }
}

#[tauri::command]
pub fn load_preferences(app: AppHandle) -> Result<Preferences, String> {
    let path = preferences_path(&app)?;

    match fs::read_to_string(&path) {
        Ok(contents) => match serde_json::from_str::<Preferences>(&contents) {
            Ok(preferences) => Ok(preferences.normalized()),
            Err(error) => {
                eprintln!("Marklet: invalid preferences file ({error}); using defaults");
                backup_invalid_file(&path);
                Ok(Preferences::default())
            }
        },
        Err(error) if error.kind() == ErrorKind::NotFound => Ok(Preferences::default()),
        Err(error) => Err(format!("Could not read preferences: {error}")),
    }
}

#[tauri::command]
pub fn save_preferences(app: AppHandle, preferences: Preferences) -> Result<(), String> {
    let path = preferences_path(&app)?;
    let preferences = preferences.normalized();

    if let Some(directory) = path.parent() {
        fs::create_dir_all(directory)
            .map_err(|error| format!("Could not create the config directory: {error}"))?;
    }

    let json = serde_json::to_string_pretty(&preferences)
        .map_err(|error| format!("Could not serialise preferences: {error}"))?;

    // Write to a temporary file first so a failed save cannot corrupt the existing config.
    let temporary_path = path.with_extension("json.tmp");
    fs::write(&temporary_path, json)
        .map_err(|error| format!("Could not write preferences: {error}"))?;

    if let Err(error) = fs::rename(&temporary_path, &path) {
        let _ = fs::remove_file(&temporary_path);
        return Err(format!("Could not replace preferences: {error}"));
    }

    Ok(())
}

/// Shows the native Windows open dialog for a JSON file.
#[tauri::command]
pub async fn pick_import_json_file(window: WebviewWindow) -> Result<Option<String>, String> {
    tauri::async_runtime::spawn_blocking(move || -> Result<Option<String>, String> {
        let path = rfd::FileDialog::new()
            .set_title("Import Preferences")
            .add_filter("JSON", &["json".to_string()])
            .set_parent(&window)
            .pick_file();

        Ok(path.map(|path| path.to_string_lossy().into_owned()))
    })
    .await
    .map_err(|error| format!("Could not open the file picker: {error}"))?
}

/// Shows the native Windows save dialog for a JSON file.
#[tauri::command]
pub async fn pick_export_json_file(
    window: WebviewWindow,
    default_name: String,
) -> Result<Option<String>, String> {
    tauri::async_runtime::spawn_blocking(move || -> Result<Option<String>, String> {
        let path = rfd::FileDialog::new()
            .set_title("Export Preferences")
            .add_filter("JSON", &["json".to_string()])
            .set_file_name(&default_name)
            .set_parent(&window)
            .save_file();

        Ok(path.map(|path| path.to_string_lossy().into_owned()))
    })
    .await
    .map_err(|error| format!("Could not open the save dialog: {error}"))?
}

/// Reads a UTF-8 text file chosen by the user.
#[tauri::command]
pub fn read_text_file(path: String) -> Result<String, String> {
    fs::read_to_string(&path).map_err(|error| format!("Could not read the file: {error}"))
}

/// Writes a UTF-8 text file atomically.
#[tauri::command]
pub fn write_text_file(path: String, contents: String) -> Result<(), String> {
    let path = PathBuf::from(&path);

    if let Some(directory) = path.parent() {
        fs::create_dir_all(directory)
            .map_err(|error| format!("Could not create the folder: {error}"))?;
    }

    let temporary_path = path.with_extension("tmp");
    fs::write(&temporary_path, &contents)
        .map_err(|error| format!("Could not write the file: {error}"))?;

    if let Err(error) = fs::rename(&temporary_path, &path) {
        let _ = fs::remove_file(&temporary_path);
        return Err(format!("Could not replace the file: {error}"));
    }

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sample_json() -> &'static str {
        r#"{
            "version": 1,
            "appearance": { "theme": "dark", "zoom": 1.25 },
            "layout": { "showStatusBar": false }
        }"#
    }

    #[test]
    fn preferences_round_trip_uses_camel_case() {
        let preferences: Preferences = serde_json::from_str(sample_json()).expect("valid JSON");
        let serialised = serde_json::to_string(&preferences).expect("serialisable");

        assert!(serialised.contains("\"showStatusBar\":false"));
        assert!(serialised.contains("\"theme\":\"dark\""));
        assert!(serialised.contains("\"zoom\":1.25"));
    }

    #[test]
    fn invalid_ui_themes_fall_back_to_the_legacy_theme() {
        let preferences: Preferences = serde_json::from_str(
            r#"{ "version": 1, "appearance": { "theme": "dark", "uiTheme": "../evil" } }"#,
        )
        .expect("valid JSON");
        assert_eq!(preferences.normalized().appearance.ui_theme, "dark");

        let preferences: Preferences = serde_json::from_str(
            r#"{ "version": 1, "appearance": { "uiTheme": "custom:Midnight Blue" } }"#,
        )
        .expect("valid JSON");
        assert_eq!(
            preferences.normalized().appearance.ui_theme,
            "custom:Midnight Blue"
        );

        let preferences: Preferences = serde_json::from_str(
            r#"{ "version": 1, "appearance": { "uiTheme": "sepia" } }"#,
        )
        .expect("valid JSON");
        assert_eq!(preferences.normalized().appearance.ui_theme, "sepia");
    }

    #[test]
    fn zoom_is_clamped_when_loading() {
        let preferences: Preferences = serde_json::from_str(
            r#"{ "version": 1, "appearance": { "theme": "light", "zoom": 12.0 }, "layout": { "showStatusBar": true } }"#,
        )
        .expect("valid JSON");

        assert_eq!(preferences.normalized().appearance.zoom, MAX_ZOOM);
    }

    #[test]
    fn missing_fields_fall_back_to_defaults() {
        let preferences: Preferences = serde_json::from_str(r#"{ "version": 1 }"#).expect("valid JSON");
        let preferences = preferences.normalized();

        assert_eq!(preferences.version, CONFIG_VERSION);
        assert!(matches!(preferences.appearance.theme, Theme::Light));
        assert_eq!(preferences.appearance.zoom, 1.0);
        assert!(preferences.layout.show_status_bar);
    }

    #[test]
    fn a_missing_appearance_section_keeps_the_default_zoom() {
        let preferences: Preferences =
            serde_json::from_str(r#"{ "version": 1, "layout": { "showStatusBar": true } }"#)
                .expect("valid JSON");
        let preferences = preferences.normalized();

        assert_eq!(preferences.appearance.zoom, 1.0);
        assert!(matches!(preferences.appearance.theme, Theme::Light));
    }

    #[test]
    fn the_default_preferences_match_the_frontend_defaults() {
        let preferences = Preferences::default();

        assert_eq!(preferences.version, CONFIG_VERSION);
        assert!(matches!(preferences.appearance.theme, Theme::Light));
        assert_eq!(preferences.appearance.ui_theme, "light");
        assert_eq!(preferences.appearance.zoom, 1.0);
        assert!(preferences.layout.show_status_bar);
        assert_eq!(preferences.layout.split_ratio, 0.5);
        assert_eq!(preferences.typography.editor_font_family, "");
        assert_eq!(preferences.typography.editor_font_size, 14.0);
        assert_eq!(preferences.typography.editor_line_height, 1.6);
        assert_eq!(preferences.typography.editor_tab_size, 4.0);
        assert!(preferences.typography.editor_word_wrap);
        assert!(preferences.typography.editor_line_numbers);
        assert!(preferences.typography.editor_active_line);
        assert_eq!(preferences.typography.preview_theme, "");
        assert_eq!(preferences.typography.preview_font_size, 16.0);
        assert_eq!(preferences.typography.preview_line_height, 1.7);
        assert_eq!(preferences.typography.preview_heading_scale, 1.25);
        assert_eq!(preferences.typography.preview_content_width, 72.0);
        assert_eq!(preferences.typography.preview_code_block_style, "");
        assert_eq!(preferences.typography.preview_link_color, None);
        assert!(preferences.documents.auto_reload);
        assert_eq!(preferences.documents.startup_mode, "restore");
        assert!(preferences.updates.check_on_launch);
    }

    #[test]
    fn update_checks_are_enabled_unless_turned_off() {
        let preferences: Preferences =
            serde_json::from_str(r#"{ "version": 1 }"#).expect("valid JSON");
        assert!(preferences.normalized().updates.check_on_launch);

        let preferences: Preferences = serde_json::from_str(
            r#"{ "version": 1, "updates": { "checkOnLaunch": false } }"#,
        )
        .expect("valid JSON");
        let preferences = preferences.normalized();

        assert!(!preferences.updates.check_on_launch);
        assert!(
            serde_json::to_string(&preferences)
                .expect("serialisable")
                .contains("\"checkOnLaunch\":false")
        );
    }

    #[test]
    fn startup_mode_is_validated_when_loading() {
        let preferences: Preferences =
            serde_json::from_str(r#"{ "version": 1, "documents": { "startupMode": "welcome" } }"#)
                .expect("valid JSON");
        assert_eq!(preferences.normalized().documents.startup_mode, "welcome");

        let preferences: Preferences =
            serde_json::from_str(r#"{ "version": 1, "documents": { "startupMode": "nonsense" } }"#)
                .expect("valid JSON");
        assert_eq!(preferences.normalized().documents.startup_mode, "restore");
    }

    #[test]
    fn typography_is_stored_using_camel_case() {
        let preferences: Preferences = serde_json::from_str(
            r#"{
                "version": 1,
                "appearance": { "theme": "dark", "zoom": 1 },
                "typography": {
                    "editorFontFamily": "sans",
                    "editorFontSize": 16,
                    "editorLineHeight": 1.8,
                    "previewFontSize": 18,
                    "previewContentWidth": 80
                },
                "layout": { "showStatusBar": true, "splitRatio": 0.4 }
            }"#,
        )
        .expect("valid JSON");

        let preferences = preferences.normalized();
        let serialised = serde_json::to_string(&preferences).expect("serialisable");

        assert!(serialised.contains("\"editorFontFamily\":\"sans\""));
        assert!(serialised.contains("\"editorFontSize\":16.0"));
        assert!(serialised.contains("\"previewContentWidth\":80.0"));
        assert!(serialised.contains("\"splitRatio\":0.4"));
    }

    #[test]
    fn typography_values_are_clamped_when_loading() {
        let preferences: Preferences = serde_json::from_str(
            r#"{
                "version": 1,
                "typography": {
                    "editorFontSize": 99,
                    "editorLineHeight": 0.2,
                    "previewFontSize": 4,
                    "previewContentWidth": 900
                },
                "layout": { "splitRatio": 5 }
            }"#,
        )
        .expect("valid JSON");

        let preferences = preferences.normalized();

        assert_eq!(preferences.typography.editor_font_size, MAX_EDITOR_FONT_SIZE);
        assert_eq!(preferences.typography.editor_line_height, MIN_EDITOR_LINE_HEIGHT);
        assert_eq!(preferences.typography.preview_font_size, MIN_PREVIEW_FONT_SIZE);
        assert_eq!(
            preferences.typography.preview_content_width,
            MAX_PREVIEW_CONTENT_WIDTH
        );
        assert_eq!(preferences.layout.split_ratio, MAX_SPLIT_RATIO);
    }
}

#[cfg(test)]
mod sanitisation_tests {
    use super::*;

    #[test]
    fn font_names_keep_plausible_characters_only() {
        assert_eq!(sanitize_font_name("Cascadia Code".into()), "Cascadia Code");
        assert_eq!(sanitize_font_name("  IBM Plex Sans  ".into()), "IBM Plex Sans");
        assert_eq!(sanitize_font_name("JetBrains Mono".into()), "JetBrains Mono");
        assert_eq!(sanitize_font_name("Fira<script>".into()), "Firascript");
        assert_eq!(sanitize_font_name("'; drop table".into()), "drop table");
    }

    #[test]
    fn font_names_are_limited_in_length() {
        let long = "A".repeat(100);
        assert_eq!(sanitize_font_name(long).len(), MAX_FONT_NAME_LENGTH);
    }

    #[test]
    fn colour_overrides_accept_only_plain_hex() {
        assert_eq!(sanitize_colour(Some("#1F1E1B".into())), Some("#1f1e1b".to_string()));
        assert_eq!(sanitize_colour(Some("#abc".into())), Some("#abc".to_string()));
        assert_eq!(sanitize_colour(Some("red".into())), None);
        assert_eq!(sanitize_colour(Some("url(javascript:x)".into())), None);
        assert_eq!(sanitize_colour(Some("#12345".into())), None);
        assert_eq!(sanitize_colour(None), None);
    }
}
