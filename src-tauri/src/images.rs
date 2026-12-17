use std::fs;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use tauri::http::{Request, Response, StatusCode};

/// Image extensions Marklet can reference in Markdown.
const IMAGE_EXTENSIONS: [&str; 6] = ["png", "jpg", "jpeg", "gif", "webp", "svg"];

/// MIME types served for each supported image extension.
const IMAGE_MIME_TYPES: [(&str, &str); 6] = [
    ("png", "image/png"),
    ("jpg", "image/jpeg"),
    ("jpeg", "image/jpeg"),
    ("gif", "image/gif"),
    ("webp", "image/webp"),
    ("svg", "image/svg+xml"),
];

/// URI scheme the preview uses to load images that live next to a document.
pub const IMAGE_PROTOCOL_SCHEME: &str = "marklet-image";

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

/// Returns the MIME type for a supported image extension, or `None`.
fn image_mime_type(path: &Path) -> Option<&'static str> {
    let extension = path.extension()?.to_string_lossy().to_lowercase();

    IMAGE_MIME_TYPES
        .iter()
        .find(|(candidate, _)| *candidate == extension)
        .map(|(_, mime)| *mime)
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
    // Only the final path component is kept: a crafted name must never let a
    // write escape the document's image directory.
    let file_name = Path::new(&file_name)
        .file_name()
        .map(|name| name.to_string_lossy().into_owned())
        .filter(|name| !name.is_empty())
        .ok_or_else(|| "The image file name is not valid".to_string())?;

    if !is_image_path(Path::new(&file_name)) {
        return Err("Marklet supports PNG, JPG, JPEG, GIF, WebP and SVG images".into());
    }

    // Stored names stay markdown-safe (no spaces or punctuation) and use the
    // canonical lowercase extension.
    let extension = Path::new(&file_name)
        .extension()
        .map(|extension| extension.to_string_lossy().to_lowercase())
        .unwrap_or_else(|| "png".into());
    let file_name = format!("{}.{extension}", sanitize_stem(&file_name));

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

/// Decodes `%XX` sequences; anything malformed is passed through unchanged.
fn percent_decode(input: &str) -> String {
    fn hex_value(byte: u8) -> Option<u8> {
        match byte {
            b'0'..=b'9' => Some(byte - b'0'),
            b'a'..=b'f' => Some(byte - b'a' + 10),
            b'A'..=b'F' => Some(byte - b'A' + 10),
            _ => None,
        }
    }

    let bytes = input.as_bytes();
    let mut decoded = Vec::with_capacity(bytes.len());
    let mut index = 0;

    while index < bytes.len() {
        if bytes[index] == b'%' && index + 2 < bytes.len() {
            if let (Some(high), Some(low)) =
                (hex_value(bytes[index + 1]), hex_value(bytes[index + 2]))
            {
                decoded.push(high << 4 | low);
                index += 3;
                continue;
            }
        }

        decoded.push(bytes[index]);
        index += 1;
    }

    String::from_utf8_lossy(&decoded).into_owned()
}

fn empty_response(status: StatusCode) -> Response<Vec<u8>> {
    Response::builder()
        .status(status)
        .body(Vec::new())
        .expect("a status-only response always builds")
}

/// Serves an image file to the preview over the `marklet-image` scheme.
///
/// The frontend rewrites relative image sources to
/// `{scheme}://localhost/<percent-encoded absolute path>`. Only files with a
/// supported image extension are ever returned, so the scheme cannot be used
/// to read arbitrary files from disk.
pub fn image_protocol_response(request: &Request<Vec<u8>>) -> Response<Vec<u8>> {
    let encoded = request.uri().path().trim_start_matches('/');
    let path = PathBuf::from(percent_decode(encoded));

    let Some(mime) = image_mime_type(&path) else {
        return empty_response(StatusCode::NOT_FOUND);
    };

    if !path.is_file() {
        return empty_response(StatusCode::NOT_FOUND);
    }

    match fs::read(&path) {
        Ok(bytes) => Response::builder()
            .status(StatusCode::OK)
            .header("Content-Type", mime)
            .header("Cache-Control", "no-cache")
            .body(bytes)
            .unwrap_or_else(|_| empty_response(StatusCode::INTERNAL_SERVER_ERROR)),
        Err(_) => empty_response(StatusCode::NOT_FOUND),
    }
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

    #[test]
    fn write_image_file_keeps_only_the_final_name_component() {
        let directory = std::env::temp_dir().join(format!("marklet-images-{}", std::process::id()));
        let document = directory.join("doc.md");
        fs::create_dir_all(&directory).expect("create temp dir");

        let imported = write_image_file(
            document.to_string_lossy().into_owned(),
            "../../escape.png".into(),
            "assets".into(),
            vec![1, 2, 3],
        )
        .expect("image writes inside the assets folder");

        assert_eq!(imported.file_name, "escape.png");
        assert!(directory.join("assets").join("escape.png").is_file());
        assert!(!directory.join("escape.png").exists());

        let _ = fs::remove_dir_all(&directory);
    }

    #[test]
    fn image_protocol_serves_only_image_files() {
        let directory = std::env::temp_dir().join(format!("marklet-protocol-{}", std::process::id()));
        fs::create_dir_all(&directory).expect("create temp dir");
        let image = directory.join("pixel.png");
        fs::write(&image, [137, 80, 78, 71]).expect("write temp image");
        let note = directory.join("note.txt");
        fs::write(&note, b"not an image").expect("write temp note");

        let image_url = format!(
            "{IMAGE_PROTOCOL_SCHEME}://localhost/{}",
            image.to_string_lossy().replace('\\', "/")
        );
        let request = Request::builder()
            .uri(image_url)
            .body(Vec::new())
            .expect("request builds");
        let response = image_protocol_response(&request);
        assert_eq!(response.status(), StatusCode::OK);
        assert_eq!(response.headers()["Content-Type"], "image/png");
        assert_eq!(response.body(), &[137, 80, 78, 71]);

        let note_url = format!(
            "{IMAGE_PROTOCOL_SCHEME}://localhost/{}",
            note.to_string_lossy().replace('\\', "/")
        );
        let request = Request::builder()
            .uri(note_url)
            .body(Vec::new())
            .expect("request builds");
        assert_eq!(image_protocol_response(&request).status(), StatusCode::NOT_FOUND);

        let _ = fs::remove_dir_all(&directory);
    }

    #[test]
    fn percent_decode_handles_encoded_and_malformed_sequences() {
        assert_eq!(percent_decode("C%3A/notes/a%20b.png"), "C:/notes/a b.png");
        assert_eq!(percent_decode("100%"), "100%");
        assert_eq!(percent_decode("a%2"), "a%2");
        assert_eq!(percent_decode("plain/path.png"), "plain/path.png");
    }
}
