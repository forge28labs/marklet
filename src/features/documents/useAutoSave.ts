import { useEffect, useRef } from "react";

import { usePreferencesStore } from "../preferences/store";
import { useDocumentsStore } from "./store";

/**
 * Saves documents with unsaved changes automatically after the configured
 * period of inactivity.
 *
 * The hook never saves documents without a path on disk (those need a save
 * dialog and stay manual), and it skips documents flagged as conflicted,
 * externally changed or missing on disk, so a newer file on disk is never
 * overwritten by stale content. Saving is skipped entirely when nothing is
 * dirty, so no unnecessary writes happen.
 */
export function useAutoSave(): void {
  const documents = useDocumentsStore((state) => state.documents);
  const saveDocument = useDocumentsStore((state) => state.saveDocument);
  const autoSave = usePreferencesStore((state) => state.preferences.documents.autoSave);
  const autoSaveDelay = usePreferencesStore((state) => state.preferences.documents.autoSaveDelay);

  const timersRef = useRef(new Map<string, number>());

  useEffect(() => {
    const timers = timersRef.current;

    // Every change restarts the countdown, so the save only fires once the
    // user has actually stopped typing for the configured delay.
    for (const document of documents) {
      const existing = timers.get(document.id);

      if (existing !== undefined) {
        window.clearTimeout(existing);
        timers.delete(document.id);
      }

      const saveable =
        autoSave &&
        document.dirty &&
        document.path !== null &&
        !document.conflict &&
        !document.diskChanged &&
        !document.fileMissing;

      if (saveable) {
        timers.set(
          document.id,
          window.setTimeout(() => {
            timers.delete(document.id);
            void saveDocument(document.id);
          }, autoSaveDelay),
        );
      }
    }

    // Drop timers for documents that are gone.
    for (const [id, timer] of [...timers]) {
      if (!documents.some((document) => document.id === id)) {
        window.clearTimeout(timer);
        timers.delete(id);
      }
    }
  }, [documents, autoSave, autoSaveDelay, saveDocument]);

  // Cancel pending saves when the hook unmounts (application exit).
  useEffect(
    () => () => {
      for (const timer of timersRef.current.values()) {
        window.clearTimeout(timer);
      }
    },
    [],
  );
}
