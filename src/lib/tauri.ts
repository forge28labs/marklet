export function isTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

/**
 * Opens a web address in the user's browser. In the app this goes through
 * Tauri's opener (`shell:allow-open` in the capabilities); a plain browser tab
 * is only used when the frontend runs outside the app, as in the dev server.
 */
export async function openExternal(url: string): Promise<void> {
  if (isTauri()) {
    const { openUrl } = await import("@tauri-apps/plugin-opener");
    await openUrl(url);
  } else {
    window.open(url, "_blank", "noopener");
  }
}
