import { invoke } from "@tauri-apps/api/core";

import { isTauri } from "../../lib/tauri";
import { createDefaultPreferences, normalizePreferences, type Preferences } from "./model";
import { usePreferencesStore } from "./store";
import { applyPreviewTheme, applyUiTheme, applyZoom } from "./theme";

const BROWSER_STORAGE_KEY = "marklet.preferences.v1";
const SAVE_DEBOUNCE_MS = 300;

let initialized = false;
let saveTimer: ReturnType<typeof setTimeout> | undefined;

async function readPreferences(): Promise<Preferences> {
  if (isTauri()) {
    return normalizePreferences(await invoke<unknown>("load_preferences"));
  }

  // Browser-only fallback so the shell can be inspected with `bun run dev`.
  // The desktop app always goes through the Rust preferences commands.
  const stored = window.localStorage.getItem(BROWSER_STORAGE_KEY);
  if (stored === null) {
    return createDefaultPreferences();
  }

  try {
    return normalizePreferences(JSON.parse(stored));
  } catch {
    return createDefaultPreferences();
  }
}

async function writePreferences(preferences: Preferences): Promise<void> {
  if (isTauri()) {
    await invoke("save_preferences", { preferences });
    return;
  }

  window.localStorage.setItem(BROWSER_STORAGE_KEY, JSON.stringify(preferences));
}

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function scheduleSave(preferences: Preferences): void {
  if (saveTimer !== undefined) {
    clearTimeout(saveTimer);
  }

  saveTimer = setTimeout(() => {
    saveTimer = undefined;
    void writePreferences(preferences)
      .then(() => {
        const state = usePreferencesStore.getState();
        if (state.preferences === preferences) {
          state.setPersistenceError(null);
        }
      })
      .catch((error: unknown) => {
        console.warn("Marklet: could not save preferences.", error);
        usePreferencesStore.getState().setPersistenceError(toErrorMessage(error));
      });
  }, SAVE_DEBOUNCE_MS);
}

export async function initializePreferences(): Promise<void> {
  if (initialized) {
    return;
  }
  initialized = true;

  let preferences: Preferences;
  let error: string | null = null;

  try {
    preferences = await readPreferences();
  } catch (readError) {
    console.warn("Marklet: could not load preferences; using defaults.", readError);
    preferences = createDefaultPreferences();
    error = toErrorMessage(readError);
  }

  const store = usePreferencesStore.getState();
  store.hydrate(preferences, error);
  void applyUiTheme(preferences.appearance.uiTheme);
  void applyPreviewTheme(preferences.typography.previewTheme);
  void applyZoom(preferences.appearance.zoom);

  usePreferencesStore.subscribe((state, previous) => {
    if (!state.hydrated || state.preferences === previous.preferences) {
      return;
    }

    if (state.preferences.appearance.uiTheme !== previous.preferences.appearance.uiTheme) {
      void applyUiTheme(state.preferences.appearance.uiTheme);
    }

    if (
      state.preferences.typography.previewTheme !== previous.preferences.typography.previewTheme
    ) {
      void applyPreviewTheme(state.preferences.typography.previewTheme);
    }

    if (state.preferences.appearance.zoom !== previous.preferences.appearance.zoom) {
      void applyZoom(state.preferences.appearance.zoom);
    }

    scheduleSave(state.preferences);
  });
}
