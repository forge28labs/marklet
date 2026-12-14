use std::path::PathBuf;
use std::process::{Command, Output};

use serde::{Deserialize, Serialize};

const UNINSTALLER: &str = "uninstall.exe";

/// The update details printed by `uninstall.exe --check-update --json`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpdateCheck {
    #[serde(default)]
    pub app: String,
    pub current: String,
    #[serde(default)]
    pub latest: Option<String>,
    pub available: bool,
    #[serde(default)]
    pub downloaded: bool,
    #[serde(default)]
    pub notes: Option<String>,
    #[serde(default)]
    pub size: Option<u64>,
}

/// The updater lives next to the running executable in the install folder.
fn uninstaller_path() -> Result<PathBuf, String> {
    let executable = std::env::current_exe()
        .map_err(|error| format!("Could not find Marklet's install folder: {error}"))?;
    let directory = executable
        .parent()
        .ok_or_else(|| "Could not find Marklet's install folder.".to_string())?;
    let path = directory.join(UNINSTALLER);

    if !path.is_file() {
        return Err(
            "Update checks are only available in the installed version of Marklet.".to_string(),
        );
    }

    Ok(path)
}

/// Runs the uninstaller without flashing a console window.
fn run_uninstaller(args: &[&str]) -> Result<Output, String> {
    let path = uninstaller_path()?;
    let mut command = Command::new(&path);
    command.args(args);
    if let Some(directory) = path.parent() {
        command.current_dir(directory);
    }
    hide_console(&mut command);

    command
        .output()
        .map_err(|error| format!("Could not start the updater: {error}"))
}

#[cfg(windows)]
fn hide_console(command: &mut Command) {
    use std::os::windows::process::CommandExt;

    const CREATE_NO_WINDOW: u32 = 0x0800_0000;
    command.creation_flags(CREATE_NO_WINDOW);
}

#[cfg(not(windows))]
fn hide_console(_command: &mut Command) {}

fn parse_update_check(json: &str) -> Result<UpdateCheck, String> {
    serde_json::from_str(json.trim()).map_err(|_| {
        "The update service returned an unexpected response. Check your internet connection and try again."
            .to_string()
    })
}

fn describe_failure(action: &str, output: &Output) -> String {
    let stdout = String::from_utf8_lossy(&output.stdout);

    if let Ok(value) = serde_json::from_str::<serde_json::Value>(stdout.trim()) {
        if let Some(message) = value.get("error").and_then(|value| value.as_str()) {
            return format!("Could not {action}: {message}");
        }
    }

    let stderr = String::from_utf8_lossy(&output.stderr);
    let detail = if stderr.trim().is_empty() {
        stdout.trim()
    } else {
        stderr.trim()
    };

    if detail.is_empty() {
        format!("Could not {action}. Check your internet connection and try again.")
    } else {
        format!("Could not {action}: {detail}")
    }
}

/// Asks the installed updater whether the feed announces a newer version.
#[tauri::command]
pub async fn check_for_updates() -> Result<UpdateCheck, String> {
    tauri::async_runtime::spawn_blocking(|| {
        let output = run_uninstaller(&["--check-update", "--json"])?;
        let stdout = String::from_utf8_lossy(&output.stdout);

        match output.status.code() {
            Some(0) | Some(10) => parse_update_check(&stdout),
            _ => Err(describe_failure("check for updates", &output)),
        }
    })
    .await
    .map_err(|error| format!("Could not check for updates: {error}"))?
}

/// Downloads a newer version in the background. `true` means it is ready to apply.
#[tauri::command]
pub async fn download_update() -> Result<bool, String> {
    tauri::async_runtime::spawn_blocking(|| {
        let output = run_uninstaller(&["--download-update"])?;

        match output.status.code() {
            Some(10) => Ok(true),
            Some(0) => Ok(false),
            _ => Err(describe_failure("download the update", &output)),
        }
    })
    .await
    .map_err(|error| format!("Could not download the update: {error}"))?
}

/// Starts the installer in the background; it waits for Marklet to exit and then
/// relaunches it. The frontend closes the window right after this returns.
#[tauri::command]
pub fn apply_update_and_restart() -> Result<(), String> {
    let path = uninstaller_path()?;
    let mut command = Command::new(&path);
    let process_id = std::process::id().to_string();
    command.args([
        "--apply-update",
        "--wait-for",
        process_id.as_str(),
        "--launch",
    ]);
    if let Some(directory) = path.parent() {
        command.current_dir(directory);
    }
    hide_console(&mut command);

    command
        .spawn()
        .map(|_| ())
        .map_err(|error| format!("Could not start the update: {error}"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_an_available_update() {
        let check = parse_update_check(
            r#"{"app":"Marklet","current":"0.1.0","latest":"0.2.0","available":true,"downloaded":false,"notes":"Faster start","size":123456}"#,
        )
        .expect("valid update details");

        assert_eq!(check.app, "Marklet");
        assert_eq!(check.current, "0.1.0");
        assert_eq!(check.latest.as_deref(), Some("0.2.0"));
        assert!(check.available);
        assert!(!check.downloaded);
        assert_eq!(check.notes.as_deref(), Some("Faster start"));
        assert_eq!(check.size, Some(123_456));
    }

    #[test]
    fn parses_an_up_to_date_answer() {
        let check = parse_update_check(
            r#"{"app":"Marklet","current":"0.2.0","latest":"0.2.0","available":false,"downloaded":false}"#,
        )
        .expect("valid update details");

        assert!(!check.available);
        assert_eq!(check.notes, None);
        assert_eq!(check.size, None);
    }

    #[test]
    fn rejects_output_that_is_not_update_details() {
        assert!(parse_update_check("up to date").is_err());
        assert!(parse_update_check("").is_err());
    }
}
