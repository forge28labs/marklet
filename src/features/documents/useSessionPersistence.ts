import { useEffect } from "react";

import { usePreferencesStore } from "../preferences/store";
import { loadSession, saveSession } from "./bridge";
import { isMarkdownPath, isViewMode } from "./model";
import type { Session } from "./session";
import { useDocumentsStore } from "./store";

const SAVE_DEBOUNCE_MS = 400;

/** Resolves once the preferences have loaded, so the startup mode is known. */
function whenPreferencesReady(): Promise<void> {
  if (usePreferencesStore.getState().hydrated) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const unsubscribe = usePreferencesStore.subscribe((state) => {
      if (state.hydrated) {
        unsubscribe();
        resolve();
      }
    });
  });
}

/**
 * Persists the open tabs and recent documents, and restores them once at
 * application start.
 *
 * The session only ever stores paths of documents that exist on disk, so a
 * restored tab always re-reads the current file contents. When the Startup
 * preference asks for the welcome screen, the saved tabs are left untouched
 * until a document is actually opened, so the preference can be switched back.
 */
export function useSessionPersistence(): void {
  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let preservedSession: Session | null = null;

    const restore = async () => {
      await whenPreferencesReady();

      if (cancelled) {
        return;
      }

      const session = await loadSession();

      if (cancelled) {
        return;
      }

      const tabs = session.tabs
        .filter((tab) => isMarkdownPath(tab.path))
        .map((tab) => ({
          path: tab.path,
          mode: isViewMode(tab.mode) ? tab.mode : ("split" as const),
          goal: tab.goal,
          draft: tab.draft,
        }));

      const startupMode = usePreferencesStore.getState().preferences.documents.startupMode;

      if (tabs.length > 0 && startupMode === "restore") {
        await useDocumentsStore.getState().restoreSession(tabs, session.recents);
        return;
      }

      if (startupMode === "welcome" && tabs.length > 0) {
        preservedSession = session;
      }

      if (session.recents.length > 0) {
        useDocumentsStore.setState({ recents: session.recents });
      }
    };

    void restore();

    const persist = () => {
      const state = useDocumentsStore.getState();
      let tabs: Session["tabs"] = state.documents
        .filter((document) => document.path !== null)
        .map((document) => ({
          path: document.path as string,
          mode: document.mode,
          goal: document.goal,
          // Unsaved content rides along so it can be recovered after an
          // unexpected shutdown.
          draft: document.dirty ? document.content : null,
        }));

      let activeTab = state.documents.findIndex(
        (document) => document.id === state.activeId && document.path !== null,
      );

      if (preservedSession) {
        if (state.documents.length > 0) {
          preservedSession = null;
        } else {
          tabs = preservedSession.tabs;
          activeTab = preservedSession.activeTab;
        }
      }

      void saveSession({
        version: 1,
        tabs,
        activeTab,
        recents: state.recents,
      });
    };

    const unsubscribe = useDocumentsStore.subscribe(() => {
      if (timer) {
        clearTimeout(timer);
      }

      timer = setTimeout(persist, SAVE_DEBOUNCE_MS);
    });

    return () => {
      cancelled = true;
      unsubscribe();

      if (timer) {
        clearTimeout(timer);
      }
    };
  }, []);
}
