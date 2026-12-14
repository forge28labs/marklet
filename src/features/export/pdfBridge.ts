import { invoke } from "@tauri-apps/api/core";

/** Bridges for the native PDF export pipeline. */

export interface PdfExportOptions {
  /** One of `a4`, `letter` or `legal`. */
  paper: string;
  landscape: boolean;
  /** Page margins in millimetres. */
  marginMm: number;
}

function tauriOnly<T>(fallback: () => T, action: () => Promise<T>): Promise<T> {
  if (typeof window === "undefined" || !("__TAURI_INTERNALS__" in window)) {
    return Promise.resolve(fallback());
  }

  return action();
}

/** Opens the save dialog; `null` means the user cancelled. */
export function pickPdfSavePath(documentName: string): Promise<string | null> {
  return tauriOnly(
    () => null,
    () => invoke<string | null>("pick_pdf_save_path", { documentName }),
  );
}

/** Renders the styled HTML into a PDF at `target`. */
export function exportPdf(
  html: string,
  options: PdfExportOptions,
  target: string,
): Promise<string> {
  return tauriOnly(
    () => {
      throw new Error("PDF export works inside the desktop application.");
    },
    () => invoke<string>("export_pdf", { html, options, target }),
  );
}
