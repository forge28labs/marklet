import { invoke } from "@tauri-apps/api/core";

import { isTauri } from "../../lib/tauri";

/** The update details reported by the installed updater. */
export interface UpdateCheck {
  app: string;
  current: string;
  latest: string | null;
  available: boolean;
  downloaded: boolean;
  notes: string | null;
  size: number | null;
}

function requireDesktop(): void {
  if (!isTauri()) {
    throw new Error("Update checks are only available in the installed version of Marklet.");
  }
}

export async function checkForUpdates(): Promise<UpdateCheck> {
  requireDesktop();
  return invoke<UpdateCheck>("check_for_updates");
}

/** Downloads a newer version. `false` means the feed no longer offers one. */
export async function downloadUpdate(): Promise<boolean> {
  requireDesktop();
  return invoke<boolean>("download_update");
}

/** Starts the pending update and relaunches Marklet once the window closes. */
export async function applyUpdateAndRestart(): Promise<void> {
  requireDesktop();
  return invoke<void>("apply_update_and_restart");
}
