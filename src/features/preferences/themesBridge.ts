import { invoke } from "@tauri-apps/api/core";

/** Bridges for the user-imported theme files stored in the config directory. */

function tauriOnly<T>(fallback: () => T, action: () => Promise<T>): Promise<T> {
  if (typeof window === "undefined" || !("__TAURI_INTERNALS__" in window)) {
    return Promise.resolve(fallback());
  }

  return action();
}

export function listUserThemes(): Promise<{ names: string[] }> {
  return tauriOnly(
    () => ({ names: [] }),
    () => invoke<{ names: string[] }>("list_user_themes"),
  );
}

export function loadUserTheme(name: string): Promise<string> {
  return tauriOnly(
    () => {
      throw new Error("Imported themes work inside the desktop application.");
    },
    () => invoke<string>("load_user_theme", { name }),
  );
}

export function saveUserTheme(name: string, css: string): Promise<void> {
  return tauriOnly(
    () => undefined,
    () => invoke<void>("save_user_theme", { name, css }),
  );
}

export function deleteUserTheme(name: string): Promise<void> {
  return tauriOnly(
    () => undefined,
    () => invoke<void>("delete_user_theme", { name }),
  );
}
