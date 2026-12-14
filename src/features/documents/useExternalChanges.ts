import { useEffect } from "react";

import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

import { useDocumentsStore } from "./store";
import { usePreferencesStore } from "../preferences/store";
import { isTauri } from "../../lib/tauri";

const EVENT_EXTERNAL_CHANGES = "documents://external-changes";

interface ExternalChangesPayload {
  paths: string[];
}

/**
 * Keeps open documents in sync with the files on disk.
 *
 * The Rust watcher debounces filesystem events and reports the affected
 * paths; this hook applies them to open documents, honouring the Auto Reload
 * preference and protecting local edits from being overwritten.
 */
export function useExternalChanges(): void {
  useEffect(() => {
    if (!isTauri()) {
      return;
    }

    let disposed = false;

    const unlisten = listen<ExternalChangesPayload>(EVENT_EXTERNAL_CHANGES, (event) => {
      if (disposed) {
        return;
      }

      const state = useDocumentsStore.getState();
      const autoReload = usePreferencesStore.getState().preferences.documents.autoReload;

      for (const path of event.payload.paths) {
        void state.handleExternalChange(path, autoReload);
      }
    });

    // Watch the set of open files so the watcher always matches the tabs, but
    // only re-arm the watcher when the set of paths actually changes.
    let watchedPaths = "";
    const unsubscribe = useDocumentsStore.subscribe((state) => {
      const paths = state.documents
        .map((document) => document.path)
        .filter((path): path is string => path !== null)
        .sort();
      const key = paths.join("\n");

      if (key === watchedPaths) {
        return;
      }

      watchedPaths = key;
      void invoke("watch_documents", { paths }).catch(() => undefined);
    });

    return () => {
      disposed = true;
      void unlisten.then((stop) => stop());
      unsubscribe();
    };
  }, []);
}
