import { getCurrentWindow } from "@tauri-apps/api/window";

import { isTauri } from "./tauri";

export function minimizeWindow(): void {
  if (!isTauri()) {
    return;
  }
  void getCurrentWindow().minimize();
}

export function toggleMaximizeWindow(): void {
  if (!isTauri()) {
    return;
  }
  void getCurrentWindow().toggleMaximize();
}

/** Allows the next close request through the listener registered below. */
let allowNextClose = false;

/**
 * Closes the window immediately, skipping the unsaved-changes confirmation.
 *
 * Only call this once every pending confirmation has been resolved; otherwise
 * use the application's exit command, which runs the confirmation flow first.
 */
export function closeWindow(): void {
  if (!isTauri()) {
    return;
  }

  allowNextClose = true;
  void getCurrentWindow()
    .close()
    .catch(() => {
      allowNextClose = false;
    });
}

export async function isWindowMaximized(): Promise<boolean> {
  if (!isTauri()) {
    return false;
  }
  return getCurrentWindow().isMaximized();
}

export async function onWindowResized(callback: () => void): Promise<() => void> {
  if (!isTauri()) {
    return () => undefined;
  }

  return getCurrentWindow().onResized(callback);
}

/**
 * Calls `callback` when the user closes the window (title bar, Alt+F4).
 *
 * The close is prevented so the callback can run confirmation flows first;
 * `closeWindow` lets the next close request through once those are resolved.
 */
export async function onWindowCloseRequested(callback: () => void): Promise<() => void> {
  if (!isTauri()) {
    return () => undefined;
  }

  return getCurrentWindow().onCloseRequested((event) => {
    if (allowNextClose) {
      allowNextClose = false;
      return;
    }

    event.preventDefault();
    callback();
  });
}
