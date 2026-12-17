import { create } from "zustand";

import { closeWindow } from "../../lib/window";
import { pickSaveMarkdownPath, readMarkdownFile, saveMarkdownFile } from "./bridge";
import {
  documentNameFromPath,
  isMarkdownPath,
  RECENT_DOCUMENT_LIMIT,
  type CursorPosition,
  type MarkdownDocument,
  type ViewMode,
} from "./model";
import { SAMPLE_DOCUMENT, SAMPLE_DOCUMENT_NAME } from "./sample";
import type { WritingGoal } from "../statistics/statistics";

type PendingClose = { kind: "one" | "all"; id: string } | { kind: "reload"; id: string };

export type PendingCloseChoice = "save" | "discard" | "cancel";

interface DocumentsState {
  documents: MarkdownDocument[];
  activeId: string | null;
  cursors: Record<string, CursorPosition>;
  recents: string[];
  /** A close or reload request waiting for confirmation because the document has unsaved changes. */
  pendingClose: PendingClose | null;
  /** True while the pending close is being resolved, so repeated clicks are ignored. */
  pendingCloseBusy: boolean;
  /** Set when a close-all cycle was started by closing the window; the window closes once the cycle ends. */
  exitAfterClose: boolean;
  openError: string | null;
  /** Latest save outcome per document, shown as a status bar indicator. */
  saveState: Record<string, "saving" | "saved">;
  /** Image paths dropped on the window, waiting for the active editor to insert them. */
  pendingImageDrop: string[] | null;
  setPendingImageDrop: (paths: string[] | null) => void;

  openPath: (path: string) => Promise<void>;
  openPaths: (paths: string[]) => Promise<void>;
  openSampleDocument: () => void;
  newDocument: () => void;
  activate: (id: string) => void;
  setMode: (mode: ViewMode) => void;
  setContent: (id: string, content: string) => void;
  setGoal: (id: string, goal: WritingGoal | null) => void;
  setCursor: (id: string, cursor: CursorPosition) => void;
  requestClose: (id: string) => void;
  requestCloseAll: () => void;
  /** Exits the application, confirming unsaved documents first. */
  requestExit: () => void;
  /** Resolves the pending close confirmation: save, discard changes or cancel. */
  resolvePendingClose: (choice: PendingCloseChoice) => Promise<void>;
  requestReload: (id: string) => Promise<void>;
  reloadFromDisk: (id: string) => Promise<void>;
  saveDocument: (id: string) => Promise<void>;
  saveDocumentAs: (id: string) => Promise<void>;
  keepLocalChanges: (id: string) => void;
  handleExternalChange: (path: string, autoReload: boolean) => Promise<void>;
  dismissError: () => void;
  /** Restores a previously persisted session; used once at application start. */
  restoreSession: (
    tabs: { path: string; mode: ViewMode; goal: WritingGoal | null; draft: string | null }[],
    recents: string[],
  ) => Promise<void>;
}

function nextDocumentId(): string {
  return `doc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function pushRecent(recents: string[], path: string): string[] {
  return [path, ...recents.filter((recent) => recent !== path)].slice(0, RECENT_DOCUMENT_LIMIT);
}

function updateDocument(
  state: { documents: MarkdownDocument[] },
  id: string,
  changes: Partial<MarkdownDocument>,
): Partial<DocumentsState> {
  return {
    documents: state.documents.map((document) =>
      document.id === id ? { ...document, ...changes } : document,
    ),
  };
}

export const useDocumentsStore = create<DocumentsState>()((set, get) => {
  const removeDocument = (id: string) => {
    set((state) => {
      const index = state.documents.findIndex((document) => document.id === id);
      const documents = state.documents.filter((document) => document.id !== id);
      const cursors = { ...state.cursors };
      delete cursors[id];
      const saveState = { ...state.saveState };
      delete saveState[id];

      let activeId = state.activeId;

      if (activeId === id) {
        const next = documents[Math.min(index, documents.length - 1)];
        activeId = next?.id ?? null;
      }

      return { documents, cursors, saveState, activeId, pendingClose: null };
    });
  };

  const closeAllImmediately = () =>
    set({
      documents: [],
      cursors: {},
      activeId: null,
      pendingClose: null,
      pendingCloseBusy: false,
      exitAfterClose: false,
      saveState: {},
    });

  const firstDirtyDocument = () => get().documents.find((document) => document.dirty);

  const makeDocument = (
    file: Awaited<ReturnType<typeof readMarkdownFile>>,
    mode: ViewMode = "split",
  ): MarkdownDocument => ({
    id: nextDocumentId(),
    name: file.name || documentNameFromPath(file.path),
    path: file.path,
    content: file.content,
    dirty: false,
    mode,
    conflict: false,
    diskChanged: false,
    fileMissing: false,
    goal: null,
  });

  const applyLoadedFile = (
    state: DocumentsState,
    id: string,
    file: Awaited<ReturnType<typeof readMarkdownFile>>,
  ) => {
    // A reload keeps the document identity, mode and cursor position; only the
    // text and its on-disk bookkeeping change.
    return updateDocument(state, id, {
      content: file.content,
      name: file.name || documentNameFromPath(file.path),
      conflict: false,
      diskChanged: false,
      fileMissing: false,
    });
  };

  return {
    documents: [],
    activeId: null,
    cursors: {},
    recents: [],
    pendingClose: null,
    pendingCloseBusy: false,
    exitAfterClose: false,
    openError: null,
    saveState: {},
    pendingImageDrop: null,

    openPath: async (path) => {
      if (!isMarkdownPath(path)) {
        set({
          openError: "Marklet only opens Markdown files (.md, .markdown, .mdown, .mkd, .mdx)",
        });
        return;
      }

      const existing = get().documents.find((document) => document.path === path);

      if (existing) {
        set((state) => ({
          activeId: existing.id,
          recents: pushRecent(state.recents, path),
        }));
        return;
      }

      try {
        const file = await readMarkdownFile(path);
        const document = makeDocument(file);

        set((state) => ({
          documents: [...state.documents, document],
          activeId: document.id,
          recents: pushRecent(state.recents, document.path ?? path),
          openError: null,
        }));
      } catch (error) {
        set({ openError: error instanceof Error ? error.message : String(error) });
      }
    },

    openPaths: async (paths) => {
      // Open in the order given; each file activates as it loads, so the last
      // one ends up focused, matching Windows file-manager conventions.
      for (const path of paths) {
        await get().openPath(path);
      }
    },

    newDocument: () =>
      set((state) => {
        // Each New command gets its own untitled tab; duplicates are allowed
        // because there is no path to deduplicate on.
        const count = state.documents.filter((document) => document.path === null).length;
        const document: MarkdownDocument = {
          id: nextDocumentId(),
          name: count === 0 ? "Untitled.md" : `Untitled ${count + 1}.md`,
          path: null,
          content: "",
          dirty: false,
          mode: "split",
          conflict: false,
          diskChanged: false,
          fileMissing: false,
          goal: null,
        };

        return {
          documents: [...state.documents, document],
          activeId: document.id,
        };
      }),

    openSampleDocument: () =>
      set((state) => {
        const existing = state.documents.find((document) => document.name === SAMPLE_DOCUMENT_NAME);

        if (existing) {
          return { activeId: existing.id };
        }

        const document: MarkdownDocument = {
          id: nextDocumentId(),
          name: SAMPLE_DOCUMENT_NAME,
          path: null,
          content: SAMPLE_DOCUMENT,
          dirty: false,
          mode: "split",
          conflict: false,
          diskChanged: false,
          fileMissing: false,
          goal: null,
        };

        return {
          documents: [...state.documents, document],
          activeId: document.id,
        };
      }),

    activate: (id) =>
      set((state) =>
        state.documents.some((document) => document.id === id) ? { activeId: id } : state,
      ),

    setMode: (mode) =>
      set((state) => ({
        documents: state.documents.map((document) =>
          document.id === state.activeId ? { ...document, mode } : document,
        ),
      })),

    setContent: (id, content) =>
      set((state) => {
        const target = state.documents.find((document) => document.id === id);

        if (!target || target.content === content) {
          return state;
        }

        // A fresh edit invalidates the previous saved indicator.
        const saveState = { ...state.saveState };
        delete saveState[id];

        return {
          documents: state.documents.map((document) =>
            document.id === id ? { ...document, content, dirty: true } : document,
          ),
          saveState,
        };
      }),

    setPendingImageDrop: (paths) => set({ pendingImageDrop: paths }),

    setCursor: (id, cursor) => set((state) => ({ cursors: { ...state.cursors, [id]: cursor } })),

    setGoal: (id, goal) =>
      set((state) => ({
        documents: state.documents.map((document) =>
          document.id === id && document.goal !== goal ? { ...document, goal } : document,
        ),
      })),

    requestClose: (id) => {
      if (get().pendingClose) {
        return;
      }

      const document = get().documents.find((candidate) => candidate.id === id);

      if (!document) {
        return;
      }

      if (document.dirty) {
        set({ pendingClose: { kind: "one", id }, exitAfterClose: false });
      } else {
        removeDocument(id);
      }
    },

    requestCloseAll: () => {
      if (get().pendingClose) {
        return;
      }

      const next = firstDirtyDocument();

      if (next) {
        // Ask about each dirty document in turn; the dialog advances through
        // the queue as the user resolves each one.
        set({ pendingClose: { kind: "all", id: next.id }, exitAfterClose: false });
      } else {
        closeAllImmediately();
      }
    },

    requestExit: () => {
      if (get().pendingClose) {
        return;
      }

      const next = firstDirtyDocument();

      if (next) {
        set({ exitAfterClose: true, pendingClose: { kind: "all", id: next.id } });
      } else {
        set({ pendingClose: null, exitAfterClose: false });
        closeWindow();
      }
    },

    requestReload: async (id) => {
      if (get().pendingClose) {
        return;
      }

      const document = get().documents.find((candidate) => candidate.id === id);

      if (!document || document.path === null) {
        return;
      }

      if (document.dirty) {
        set({ pendingClose: { kind: "reload", id } });
        return;
      }

      await get().reloadFromDisk(id);
    },

    reloadFromDisk: async (id) => {
      const document = get().documents.find((candidate) => candidate.id === id);

      if (!document || document.path === null) {
        return;
      }

      try {
        const file = await readMarkdownFile(document.path);
        set((state) => applyLoadedFile(state, id, file));
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);

        if (/could not be found/i.test(message)) {
          set((state) => updateDocument(state, id, { fileMissing: true }));
        } else {
          set({ openError: message });
        }
      }
    },

    keepLocalChanges: (id) =>
      set((state) => updateDocument(state, id, { conflict: false, diskChanged: false })),

    saveDocument: async (id) => {
      const document = get().documents.find((candidate) => candidate.id === id);

      if (!document) {
        return;
      }

      if (document.path === null) {
        await get().saveDocumentAs(id);
        return;
      }

      set((state) => ({ saveState: { ...state.saveState, [id]: "saving" } }));

      try {
        await saveMarkdownFile(document.path, document.content);
        set((state) => ({
          ...updateDocument(state, id, { dirty: false }),
          saveState: { ...state.saveState, [id]: "saved" },
        }));
      } catch (error) {
        const saveState = { ...get().saveState };
        delete saveState[id];
        set({ openError: error instanceof Error ? error.message : String(error), saveState });
      }
    },

    saveDocumentAs: async (id) => {
      const document = get().documents.find((candidate) => candidate.id === id);

      if (!document) {
        return;
      }

      try {
        const path = await pickSaveMarkdownPath(document.name);

        if (!path || !isMarkdownPath(path)) {
          return;
        }

        await saveMarkdownFile(path, document.content);

        set((state) => ({
          ...updateDocument(state, id, {
            path,
            name: documentNameFromPath(path),
            dirty: false,
          }),
          saveState: { ...state.saveState, [id]: "saved" },
          recents: pushRecent(state.recents, path),
        }));
      } catch (error) {
        set({ openError: error instanceof Error ? error.message : String(error) });
      }
    },

    handleExternalChange: async (path, autoReload) => {
      const document = get().documents.find((candidate) => candidate.path === path);

      if (!document) {
        return;
      }

      if (document.dirty || document.conflict) {
        // Never overwrite local edits silently: surface the conflict instead.
        set((state) => updateDocument(state, document.id, { conflict: true }));
        return;
      }

      if (autoReload) {
        try {
          const file = await readMarkdownFile(path);
          set((state) => applyLoadedFile(state, document.id, file));
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);

          if (/could not be found/i.test(message)) {
            set((state) => updateDocument(state, document.id, { fileMissing: true }));
          } else {
            set((state) => updateDocument(state, document.id, { diskChanged: true }));
          }
        }

        return;
      }

      set((state) => updateDocument(state, document.id, { diskChanged: true }));
    },

    resolvePendingClose: async (choice) => {
      const pending = get().pendingClose;

      if (!pending || get().pendingCloseBusy) {
        return;
      }

      if (choice === "cancel") {
        set({ pendingClose: null, pendingCloseBusy: false, exitAfterClose: false });
        return;
      }

      if (pending.kind === "reload") {
        set({ pendingClose: null });

        if (choice === "discard") {
          await get().reloadFromDisk(pending.id);
          return;
        }

        set({ pendingCloseBusy: true });

        try {
          await get().saveDocument(pending.id);
          const document = get().documents.find((candidate) => candidate.id === pending.id);

          // Only reload when the write succeeded; a cancelled Save As or a
          // failed write must not replace the user's edits with the disk copy.
          if (document && !document.dirty) {
            await get().reloadFromDisk(pending.id);
          }
        } finally {
          set({ pendingCloseBusy: false });
        }
        return;
      }

      const closeNextOrFinish = () => {
        const next = firstDirtyDocument();

        if (next) {
          set({ pendingClose: { kind: "all", id: next.id }, pendingCloseBusy: false });
          return;
        }

        const exit = get().exitAfterClose;
        closeAllImmediately();

        if (exit) {
          closeWindow();
        }
      };

      if (choice === "discard") {
        removeDocument(pending.id);

        if (pending.kind === "all") {
          closeNextOrFinish();
        }
        return;
      }

      set({ pendingCloseBusy: true });

      try {
        await get().saveDocument(pending.id);
        const document = get().documents.find((candidate) => candidate.id === pending.id);

        if (document?.dirty) {
          // The save was cancelled (Save As) or failed; keep asking about
          // this document instead of discarding the user's edits.
          return;
        }

        if (pending.kind === "one") {
          removeDocument(pending.id);
        } else {
          closeNextOrFinish();
        }
      } finally {
        if (get().pendingCloseBusy) {
          set({ pendingCloseBusy: false });
        }
      }
    },

    dismissError: () => set({ openError: null }),

    restoreSession: async (tabs, recents) => {
      let lastId: string | null = null;

      for (const tab of tabs) {
        const before = get().documents.length;
        await get().openPath(tab.path);

        const opened = get().documents[before];

        if (opened) {
          lastId = opened.id;
          set((state) => ({
            documents: state.documents.map((document) =>
              document.id === opened.id
                ? {
                    ...document,
                    mode: tab.mode,
                    goal: tab.goal,
                    // A draft means the last session ended with unsaved
                    // changes; restore them and keep the document dirty.
                    ...(tab.draft !== null && tab.draft !== document.content
                      ? { content: tab.draft, dirty: true }
                      : {}),
                  }
                : document,
            ),
          }));
        }
      }

      set((state) => ({
        recents: recents.length > 0 ? recents.slice(0, RECENT_DOCUMENT_LIMIT) : state.recents,
        activeId: lastId,
      }));
    },
  };
});
