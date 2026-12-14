//! Exporting the rendered preview as a PDF.
//!
//! WebView2 exposes a native `PrintToPdf` COM API (ICoreWebView2_16) that wry
//! does not surface, so this module drives it directly: a hidden webview
//! window loads the fully styled preview HTML, and on page load the COM
//! interface prints it to the path the user chose.

use std::{
    fs,
    path::PathBuf,
    sync::mpsc,
    time::{SystemTime, UNIX_EPOCH},
};

use serde::Deserialize;
use tauri::webview::PageLoadEvent;
use tauri::{AppHandle, WebviewUrl, WebviewWindowBuilder};
use webview2_com::Microsoft::Web::WebView2::Win32::{
    ICoreWebView2_16, ICoreWebView2_2, ICoreWebView2Environment6,
    COREWEBVIEW2_PRINT_ORIENTATION_LANDSCAPE,
    COREWEBVIEW2_PRINT_ORIENTATION_PORTRAIT,
};
use webview2_com::PrintToPdfCompletedHandler;

/// How long to wait for the hidden webview to load and finish printing.
const PDF_TIMEOUT: std::time::Duration = std::time::Duration::from_secs(30);

/// Paper sizes in inches (width, height).
fn page_size_inches(paper: &str) -> (f64, f64) {
    match paper {
        "a4" => (8.27, 11.69),
        "legal" => (8.5, 14.0),
        _ => (8.5, 11.0),
    }
}

fn unique_suffix() -> u128 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_millis())
        .unwrap_or(0)
}

fn to_message(error: impl std::fmt::Display) -> String {
    format!("Could not export the PDF: {error}")
}

/// Options the export dialog collects before the export starts.
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PdfExportOptions {
    /// One of `a4`, `letter` or `legal`.
    pub paper: String,
    pub landscape: bool,
    /// Page margins in millimetres.
    pub margin_mm: f64,
}

/// Shows the save dialog for the PDF export.
#[tauri::command]
pub async fn pick_pdf_save_path(
    window: tauri::WebviewWindow,
    document_name: String,
) -> Result<Option<String>, String> {
    let default_name = format!(
        "{}.pdf",
        document_name
            .chars()
            .map(|c| if c.is_ascii_alphanumeric() || c == ' ' || c == '-' || c == '_' { c } else { ' ' })
            .collect::<String>()
            .trim()
    );

    tauri::async_runtime::spawn_blocking(move || -> Result<Option<String>, String> {
        let path = rfd::FileDialog::new()
            .set_title("Export as PDF")
            .add_filter("PDF", &["pdf".to_string()])
            .set_file_name(&default_name)
            .set_parent(&window)
            .save_file();

        Ok(path.map(|path| path.to_string_lossy().into_owned()))
    })
    .await
    .map_err(|error| format!("Could not open the save dialog: {error}"))?
}

/// Renders `html` in a hidden webview and prints it to a PDF.
///
/// `html` must be a complete, self-contained document styled with the current
/// preview theme. Returns the path the PDF was written to, or `None` when the
/// user cancelled the save dialog.
#[tauri::command]
pub async fn export_pdf(
    app: AppHandle,
    html: String,
    options: PdfExportOptions,
    target: String,
) -> Result<String, String> {
    // The HTML goes to a temporary file: data URLs hit size limits and are
    // harder to debug when a document fails to render.
    let directory = std::env::temp_dir().join(format!("marklet-pdf-{}-{}", std::process::id(), unique_suffix()));
    fs::create_dir_all(&directory).map_err(to_message)?;
    let source = directory.join("export.html");
    fs::write(&source, &html).map_err(to_message)?;

    let url = tauri::Url::from_file_path(&source)
        .map_err(|()| "Could not open the export document.".to_string())?;
    let label = format!("pdf-export-{}", unique_suffix());
    let (sender, receiver) = mpsc::channel::<Result<(), String>>();
    let pdf_target = PathBuf::from(&target);

    let window = WebviewWindowBuilder::new(&app, &label, WebviewUrl::External(url))
        .title("Exporting PDF…")
        .visible(false)
        .maximizable(false)
        .minimizable(false)
        .skip_taskbar(true)
        .on_page_load({
            let sender = sender.clone();
            let pdf_target = pdf_target.clone();
            let options = options.clone();

            move |window, event| {
                if !matches!(event.event(), PageLoadEvent::Finished) {
                    return;
                }

                let sender = sender.clone();
                let pdf_target = pdf_target.clone();
                let options = options.clone();

                // Runs on the main thread, which is the WebView2 UI thread the
                // COM calls (and their completion callback) require.
                let _ = window.with_webview(move |webview| {
                    if let Err(error) =
                        print_webview_to_pdf(&webview, &pdf_target, &options, sender.clone())
                    {
                        let _ = sender.send(Err(error));
                    }
                });
            }
        })
        .build()
        .map_err(to_message)?;

    let result = tauri::async_runtime::spawn_blocking(move || {
        receiver.recv_timeout(PDF_TIMEOUT)
    })
    .await
    .map_err(|error| format!("The PDF export was interrupted: {error}"))?;

    let _ = window.close();
    let _ = fs::remove_dir_all(&directory);

    match result {
        Ok(Ok(())) => Ok(target),
        Ok(Err(error)) => Err(error),
        Err(_) => Err("The PDF export timed out.".into()),
    }
}

/// Drives WebView2's native print-to-PDF on the given webview.
///
/// Must run on the main thread. The COM completion callback reports the
/// outcome through `sender`; a failure before the call is made is sent
/// directly.
fn print_webview_to_pdf(
    webview: &tauri::webview::PlatformWebview,
    target: &PathBuf,
    options: &PdfExportOptions,
    sender: mpsc::Sender<Result<(), String>>,
) -> Result<(), String> {
    use windows_core::Interface;

    unsafe {
        let controller = webview.controller();
        let core = controller.CoreWebView2().map_err(to_message)?;

        let environment = core
            .cast::<ICoreWebView2_2>()
            .and_then(|webview| webview.Environment())
            .map_err(to_message)?;
        let settings = environment
            .cast::<ICoreWebView2Environment6>()
            .and_then(|environment| environment.CreatePrintSettings())
            .map_err(to_message)?;

        let (width, height) = page_size_inches(&options.paper);
        settings.SetPageWidth(width).map_err(to_message)?;
        settings.SetPageHeight(height).map_err(to_message)?;

        settings
            .SetOrientation(if options.landscape {
                COREWEBVIEW2_PRINT_ORIENTATION_LANDSCAPE
            } else {
                COREWEBVIEW2_PRINT_ORIENTATION_PORTRAIT
            })
            .map_err(to_message)?;

        let margin = options.margin_mm / 25.4;
        settings.SetMarginTop(margin).map_err(to_message)?;
        settings.SetMarginBottom(margin).map_err(to_message)?;
        settings.SetMarginLeft(margin).map_err(to_message)?;
        settings.SetMarginRight(margin).map_err(to_message)?;

        settings
            .SetShouldPrintBackgrounds(true)
            .map_err(to_message)?;
        settings
            .SetShouldPrintHeaderAndFooter(false)
            .map_err(to_message)?;

        let core = core.cast::<ICoreWebView2_16>().map_err(to_message)?;
        let handler = PrintToPdfCompletedHandler::create(Box::new(move |result, is_successful| {
            if is_successful {
                let _ = sender.send(Ok(()));
            } else {
                let _ = sender.send(Err("The PDF export failed while printing.".into()));
            }
            let _ = result;
            Ok(())
        }));

        let path = windows_core::HSTRING::from(target.as_os_str());
        core.PrintToPdf(&path, &settings, &handler)
            .map_err(to_message)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn paper_sizes_are_in_inches() {
        let (width, height) = page_size_inches("a4");
        assert!((width - 8.27).abs() < 0.01);
        assert!((height - 11.69).abs() < 0.01);

        let (width, height) = page_size_inches("letter");
        assert_eq!(width, 8.5);
        assert_eq!(height, 11.0);

        let (width, _) = page_size_inches("legal");
        assert_eq!(width, 8.5);
    }
}
