use std::fs;
use std::path::{Path, PathBuf};

use rfd::FileDialog;
use serde::{Deserialize, Serialize};
use tauri::WebviewWindow;

/// Image extensions Marklet can reference in Markdown.
const IMAGE_EXTENSIONS: [&str; 6] = ["png", "jpg", "jpeg", "gif", "webp", "svg"];

/// The result of importing an image next to a document.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ImageImport {
    /// Path relative to the document, with forward slashes for Markdown.
    pub relative_path: String,
    /// The file name the image was stored under.
    pub file_name: String,
}

pub fn is_image_path(path: &Path) -> bool {
    path.extension()
        .map(|extension| {
            let extension = extension.to_string_lossy().to_lowercase();

            IMAGE_EXTENSIONS.contains(&extension.as_str())
        })
        .unwrap_or(false)
}

/// Reduces a file name to a safe stem: alphanumerics, dashes and underscores.
fn sanitize_stem(raw: &str) -> String {
    let stem = Path::new(raw)
        .file_stem()
        .map(|stem| stem.to_string_lossy().into_owned())
        .unwrap_or_else(|| "image".into());

    let cleaned: String = stem
        .trim()
        .chars()
        .map(|character| {
            if character.is_alphanumeric() || character == '-' || character == '_' {
                character
            } else {
                '-'
            }
        })
        .collect();

    let trimmed = cleaned.trim_matches('-');

    if trimmed.is_empty() {
        "image".into()
    } else {
        trimmed.to_lowercase()
    }
}

/// Finds a free name for the image in the destination directory by appending
/// -2, -3, … when the preferred name is taken.
fn free_destination(directory: &Path, file_name: &str) -> PathBuf {
    let candidate = directory.join(file_name);

    if !candidate.exists() {
        return candidate;
    }

    let stem = Path::new(file_name)
        .file_stem()
        .map(|stem| stem.to_string_lossy().into_owned())
        .unwrap_or_else(|| "image".into());
    let extension = Path::new(file_name)
        .extension()
        .map(|extension| format!(".{}", extension.to_string_lossy()))
        .unwrap_or_default();

    for index in 2..1000 {
        let numbered = directory.join(format!("{stem}-{index}{extension}"));

        if !numbered.exists() {
            return numbered;
        }
    }

    directory.join(format!(
        "{stem}-{}{extension}",
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|duration| duration.as_millis())
            .unwrap_or_default()
    ))
}

/// Normalises a path separator to forward slashes and keeps it relative.
fn to_relative_markdown_path(path: &Path) -> String {
    path.to_string_lossy().replace('\\', "/")
}

/// Reduces a user-configured image directory to a safe relative folder name.
fn sanitize_directory_name(raw: &str) -> String {
    let cleaned: String = raw
        .trim()
        .trim_matches(['/', '\\'])
        .chars()
        .map(|character| {
            if character.is_alphanumeric() || matches!(character, '-' | '_' | ' ' | '/') {
                character
            } else {
                '-'
            }
        })
        .collect();
    let without_parent = cleaned
        .split('/')
        .filter(|segment| !segment.is_empty() && *segment != ".." && *segment != ".")
        .collect::<Vec<_>>()
        .join("/");

    if without_parent.is_empty() || without_parent.chars().all(|character| character == '-') {
        "assets".into()
    } else {
        without_parent
    }
}

#[tauri::command]
pub async fn pick_image_file(window: WebviewWindow) -> Result<Option<String>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dialog = FileDialog::new()
            .set_title("Insert Image")
            .add_filter("Image", &IMAGE_EXTENSIONS.map(|extension| extension.to_string()))
            .set_parent(&window);

        Ok(dialog
            .pick_file()
            .map(|path| path.to_string_lossy().into_owned()))
    })
    .await
    .map_err(|error| format!("Could not open the file picker: {error}"))?
}

/// Copies an image from disk into the document's image directory and returns
/// the reference to use in Markdown.
#[tauri::command]
pub fn import_image_file(
    source_path: String,
    document_path: String,
    directory_name: String,
) -> Result<ImageImport, String> {
    let source = PathBuf::from(&source_path);

    if !source.is_file() {
        return Err("The image could not be found on disk".into());
    }

    let extension = source
        .extension()
        .map(|extension| extension.to_string_lossy().to_lowercase())
        .unwrap_or_else(|| "png".into());

    if !IMAGE_EXTENSIONS.contains(&extension.as_str()) {
        return Err("Marklet supports PNG, JPG, JPEG, GIF, WebP and SVG images".into());
    }

    let document_dir = Path::new(&document_path)
        .parent()
        .ok_or_else(|| "The document has no containing folder".to_string())?;
    let directory_name = sanitize_directory_name(&directory_name);
    let directory = document_dir.join(&directory_name);
    fs::create_dir_all(&directory)
        .map_err(|error| format!("Could not create the folder: {error}"))?;

    let file_name = format!(
        "{}.{extension}",
        sanitize_stem(&source.to_string_lossy())
    );
    let destination = free_destination(&directory, &file_name);

    fs::copy(&source, &destination)
        .map_err(|error| format!("Could not copy the image: {error}"))?;

    let stored_name = destination
        .file_name()
        .expect("destination always has a file name")
        .to_string_lossy()
        .into_owned();

    Ok(ImageImport {
        relative_path: format!("{directory_name}/{}", to_relative_markdown_path(Path::new(&stored_name))),
        file_name: stored_name,
    })
}

/// Writes image data (for example from the clipboard) into the document's
/// image directory and returns the reference to use in Markdown.
#[tauri::command]
pub fn write_image_file(
    document_path: String,
    file_name: String,
    directory_name: String,
    contents: Vec<u8>,
) -> Result<ImageImport, String> {
    if !is_image_path(Path::new(&file_name)) {
        return Err("Marklet supports PNG, JPG, JPEG, GIF, WebP and SVG images".into());
    }

    let document_dir = Path::new(&document_path)
        .parent()
        .ok_or_else(|| "The document has no containing folder".to_string())?;
    let directory_name = sanitize_directory_name(&directory_name);
    let directory = document_dir.join(&directory_name);
    fs::create_dir_all(&directory)
        .map_err(|error| format!("Could not create the folder: {error}"))?;

    let destination = free_destination(&directory, &file_name);

    fs::write(&destination, contents)
        .map_err(|error| format!("Could not write the image: {error}"))?;

    let stored_name = destination
        .file_name()
        .expect("destination always has a file name")
        .to_string_lossy()
        .into_owned();

    Ok(ImageImport {
        relative_path: format!("{directory_name}/{}", to_relative_markdown_path(Path::new(&stored_name))),
        file_name: stored_name,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn recognises_image_extensions() {
        assert!(is_image_path(Path::new("C:/pics/photo.PNG")));
        assert!(is_image_path(Path::new("a/b.SVG")));
        assert!(!is_image_path(Path::new("notes.md")));
        assert!(!is_image_path(Path::new("archive.tar")));
    }

    #[test]
    fn sanitises_file_stems() {
        assert_eq!(sanitize_stem("My Holiday Photo.jpg"), "my-holiday-photo");
        assert_eq!(sanitize_stem("  ..\\weird??name.png "), "weird--name");
        assert_eq!(sanitize_stem("???"), "image");
    }

    #[test]
    fn sanitises_directory_names() {
        assert_eq!(sanitize_directory_name("assets"), "assets");
        assert_eq!(sanitize_directory_name(" /imgs/ "), "imgs");
        assert_eq!(sanitize_directory_name("..\\..\\etc"), "------etc");
        assert_eq!(sanitize_directory_name(""), "assets");
        assert_eq!(sanitize_directory_name(".."), "assets");
    }

    #[test]
    fn uses_forward_slash_relative_paths() {
        assert_eq!(
            to_relative_markdown_path(Path::new("C:\\notes\\assets\\pic.png")),
            "C:/notes/assets/pic.png"
        );
    }
}
