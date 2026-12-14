import { invoke } from "@tauri-apps/api/core";

import { isTauri } from "./tauri";

/**
 * Reveals the Tauri window after React has mounted. The window is created
 * hidden so startup never flashes an unpainted white surface.
 */
export function showMainWindow(): void {
  if (!isTauri()) {
    return;
  }

  void invoke("show_main_window").catch((error: unknown) => {
    console.warn("Marklet: could not show the main window.", error);
  });
}
