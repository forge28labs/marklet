import { invoke } from "@tauri-apps/api/core";

import type { Session } from "./session";

export interface LoadedFile {
  path: string;
  name: string;
  content: string;
}

/** Guards calls so the interface also runs in a plain browser during development. */
function tauriOnly<T>(fallback: () => T, action: () => Promise<T>): Promise<T> {
  if (typeof window === "undefined" || !("__TAURI_INTERNALS__" in window)) {
    return Promise.resolve(fallback());
  }

  return action();
}

export function pickMarkdownFiles(): Promise<string[]> {
  return tauriOnly(
    () => [],
    () => invoke<string[]>("pick_markdown_files"),
  );
}

export function readMarkdownFile(path: string): Promise<LoadedFile> {
  return tauriOnly(
    () => {
      throw new Error("Marklet can only open files inside the desktop application.");
    },
    () => invoke<LoadedFile>("read_markdown_file", { path }),
  );
}

export function loadSession(): Promise<Session> {
  return tauriOnly(
    () => ({ version: 1, tabs: [], activeTab: -1, recents: [] }),
    () => invoke<Session>("load_session"),
  );
}

export function saveSession(session: Session): Promise<void> {
  return tauriOnly(
    () => undefined,
    () => invoke<void>("save_session", { session }),
  );
}

export interface FontList {
  families: string[];
}

export function listSystemFonts(): Promise<FontList> {
  return tauriOnly(
    () => ({ families: [] }),
    () => invoke<FontList>("list_system_fonts"),
  );
}

export function pickSaveMarkdownPath(defaultName: string): Promise<string | null> {
  return tauriOnly(
    () => null,
    () => invoke<string | null>("pick_save_markdown_path", { defaultName }),
  );
}

export function saveMarkdownFile(path: string, contents: string): Promise<void> {
  return tauriOnly(
    () => undefined,
    () => invoke<void>("save_markdown_file", { path, contents }),
  );
}
