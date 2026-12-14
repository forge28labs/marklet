import { invoke } from "@tauri-apps/api/core";

/** File-dialog and plain-text bridges for preference import and export. */

function tauriOnly<T>(fallback: () => T, action: () => Promise<T>): Promise<T> {
  if (typeof window === "undefined" || !("__TAURI_INTERNALS__" in window)) {
    return Promise.resolve(fallback());
  }

  return action();
}

export function pickImportFile(): Promise<string | null> {
  return tauriOnly(
    () => null,
    () => invoke<string | null>("pick_import_json_file"),
  );
}

export function pickExportFile(defaultName: string): Promise<string | null> {
  return tauriOnly(
    () => null,
    () => invoke<string | null>("pick_export_json_file", { defaultName }),
  );
}

export function readTextFile(path: string): Promise<string> {
  return tauriOnly(
    () => {
      throw new Error("Import and export work inside the desktop application.");
    },
    () => invoke<string>("read_text_file", { path }),
  );
}

export function writeTextFile(path: string, contents: string): Promise<void> {
  return tauriOnly(
    () => {
      throw new Error("Import and export work inside the desktop application.");
    },
    () => invoke<void>("write_text_file", { path, contents }),
  );
}
