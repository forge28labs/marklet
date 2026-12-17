import { useCallback, useEffect, useState } from "react";

import { useDocumentsStore } from "../features/documents/store";
import { documentNameFromPath } from "../features/documents/model";
import { useAutoSave } from "../features/documents/useAutoSave";
import { useExternalChanges } from "../features/documents/useExternalChanges";
import { useLaunchFiles } from "../features/documents/useLaunchFiles";
import { useSessionPersistence } from "../features/documents/useSessionPersistence";
import { initializePreferences } from "../features/preferences/persistence";
import { PreferencesDialog } from "../features/preferences/PreferencesDialog";
import { usePreferencesStore } from "../features/preferences/store";
import { useStartupUpdateCheck } from "../features/updates/useStartupUpdateCheck";
import { pickMarkdownFiles } from "../features/documents/bridge";
import { showMainWindow } from "../lib/appWindow";
import { onWindowCloseRequested } from "../lib/window";
import { AboutDialog } from "./AboutDialog";
import { PdfExportDialog } from "../features/export/PdfExportDialog";
import { ConfirmCloseDialog } from "./ConfirmCloseDialog";
import { MenuBar } from "./MenuBar";
import { ResizeHandles } from "./ResizeHandles";
import { StatusBar } from "./StatusBar";
import { TabBar } from "./TabBar";
import { TitleBar } from "./TitleBar";
import { UpdateDialog } from "./UpdateDialog";
import { useAppVersion } from "./useAppVersion";
import { useFileDrop } from "./useFileDrop";
import { useGlobalShortcuts } from "./useGlobalShortcuts";
import { Workspace } from "./Workspace";
import styles from "./AppShell.module.css";

/**
 * The Marklet application shell: custom window chrome, menu bar, document tabs,
 * workspace and status bar.
 */
export function AppShell() {
  const version = useAppVersion();
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [updatesOpen, setUpdatesOpen] = useState(false);
  const [updateAutoStart, setUpdateAutoStart] = useState(false);

  // Restores the previous session, persists tabs and recents, and keeps open
  // documents in sync with the files on disk.
  useSessionPersistence();
  useAutoSave();
  useExternalChanges();
  useLaunchFiles();
  useStartupUpdateCheck();

  const theme = usePreferencesStore((state) => state.preferences.appearance.uiTheme);
  const zoom = usePreferencesStore((state) => state.preferences.appearance.zoom);
  const showStatusBar = usePreferencesStore((state) => state.preferences.layout.showStatusBar);
  const setTheme = usePreferencesStore((state) => state.setUiTheme);
  const toggleTheme = usePreferencesStore((state) => state.toggleTheme);
  const setShowStatusBar = usePreferencesStore((state) => state.setShowStatusBar);
  const zoomIn = usePreferencesStore((state) => state.zoomIn);
  const zoomOut = usePreferencesStore((state) => state.zoomOut);
  const resetZoom = usePreferencesStore((state) => state.resetZoom);

  const mode = useDocumentsStore(
    (state) => state.documents.find((document) => document.id === state.activeId)?.mode ?? "split",
  );
  const documents = useDocumentsStore((state) => state.documents);
  const activeDocument = documents.find(
    (document) => document.id === useDocumentsStore.getState().activeId,
  );
  const [pdfExportOpen, setPdfExportOpen] = useState(false);
  const recents = useDocumentsStore((state) => state.recents);
  const openPath = useDocumentsStore((state) => state.openPath);
  const openPaths = useDocumentsStore((state) => state.openPaths);
  const requestClose = useDocumentsStore((state) => state.requestClose);
  const setMode = useDocumentsStore((state) => state.setMode);

  const hasDocument = documents.length > 0;

  useEffect(() => {
    // The window is created hidden; reveal it once the stored preferences have
    // been applied so the first painted frame already uses the right theme.
    void initializePreferences().finally(() => showMainWindow());
  }, []);

  const openPreferences = useCallback(() => setPreferencesOpen(true), []);
  const openAbout = useCallback(() => setAboutOpen(true), []);
  const openUpdateCheck = useCallback(() => {
    setUpdateAutoStart(false);
    setUpdatesOpen(true);
  }, []);
  const openUpdateNow = useCallback(() => {
    setUpdateAutoStart(true);
    setUpdatesOpen(true);
  }, []);
  const closeUpdates = useCallback(() => {
    setUpdatesOpen(false);
    setUpdateAutoStart(false);
  }, []);

  const openFiles = useCallback(() => {
    void pickMarkdownFiles().then((paths) => {
      if (paths.length > 0) {
        void openPaths(paths);
      }
    });
  }, [openPaths]);

  const openRecent = useCallback(
    (path: string) => {
      void openPath(path);
    },
    [openPath],
  );

  const closeActiveDocument = useCallback(() => {
    const state = useDocumentsStore.getState();
    if (state.activeId) {
      state.requestClose(state.activeId);
    }
  }, []);

  const closeAllDocuments = useCallback(() => {
    useDocumentsStore.getState().requestCloseAll();
  }, []);

  const cycleTab = useCallback((direction: 1 | -1) => {
    const state = useDocumentsStore.getState();

    if (state.documents.length < 2) {
      return;
    }

    const index = state.documents.findIndex((document) => document.id === state.activeId);
    const next =
      state.documents[(index + direction + state.documents.length) % state.documents.length];

    if (next) {
      state.activate(next.id);
    }
  }, []);

  const nextTab = useCallback(() => cycleTab(1), [cycleTab]);
  const previousTab = useCallback(() => cycleTab(-1), [cycleTab]);

  const reloadActive = useCallback(() => {
    const state = useDocumentsStore.getState();

    if (state.activeId) {
      void state.requestReload(state.activeId);
    }
  }, []);

  const saveActiveDocument = useCallback(() => {
    const state = useDocumentsStore.getState();

    if (state.activeId) {
      void state.saveDocument(state.activeId);
    }
  }, []);

  const saveActiveDocumentAs = useCallback(() => {
    const state = useDocumentsStore.getState();

    if (state.activeId) {
      void state.saveDocumentAs(state.activeId);
    }
  }, []);

  const autoReload = usePreferencesStore((state) => state.preferences.documents.autoReload);
  const setAutoReload = usePreferencesStore((state) => state.setAutoReload);
  const showOutline = usePreferencesStore((state) => state.preferences.layout.showOutline);
  const setShowOutline = usePreferencesStore((state) => state.setShowOutline);

  const toggleOutline = useCallback(
    () => setShowOutline(!showOutline),
    [setShowOutline, showOutline],
  );

  const [dragOver, setDragOver] = useState(false);
  const [dropFeedback, setDropFeedback] = useState<string | null>(null);
  const setPendingImageDrop = useDocumentsStore((state) => state.setPendingImageDrop);

  useFileDrop({
    onDrop: (paths) => void openPaths(paths),
    onOverChange: setDragOver,
    onImages: (paths) => {
      // Drops only make sense with a document open; without one the paths
      // would sit in the store until an unrelated document appears.
      if (useDocumentsStore.getState().documents.length === 0) {
        setDropFeedback("Open a document before adding images.");
        return;
      }

      setPendingImageDrop(paths);
    },
    onRejected: (paths) =>
      setDropFeedback(
        paths.length === 1
          ? `“${paths[0]?.split(/[\\/]/).pop()}” can't be opened — only Markdown and image files are supported`
          : `${paths.length} dropped files can't be opened — only Markdown and image files are supported`,
      ),
  });

  // Transient feedback for dropped files Marklet cannot open.
  useEffect(() => {
    if (dropFeedback === null) {
      return;
    }

    const timer = window.setTimeout(() => setDropFeedback(null), 4000);

    return () => window.clearTimeout(timer);
  }, [dropFeedback]);

  useGlobalShortcuts({
    newDocument: useCallback(() => useDocumentsStore.getState().newDocument(), []),
    openFile: openFiles,
    openPreferences,
    openAbout,
    toggleTheme,
    zoomIn,
    zoomOut,
    resetZoom,
    setEditMode: () => setMode("edit"),
    setPreviewMode: () => setMode("preview"),
    setSplitMode: () => setMode("split"),
    toggleOutline,
    reloadDocument: reloadActive,
    closeActiveDocument,
    closeAllDocuments,
    saveActiveDocument,
    saveActiveDocumentAs,
    nextTab,
    previousTab,
  });

  const closePreferences = useCallback(() => setPreferencesOpen(false), []);
  const closeAbout = useCallback(() => setAboutOpen(false), []);

  const exitApplication = useCallback(() => {
    useDocumentsStore.getState().requestExit();
  }, []);

  // Intercept the window close so unsaved documents are confirmed first.
  useEffect(() => {
    let disposed = false;
    let unlisten: (() => void) | undefined;

    void onWindowCloseRequested(() => {
      useDocumentsStore.getState().requestExit();
    })
      .then((stop) => {
        if (disposed) {
          stop();
        } else {
          unlisten = stop;
        }
      })
      .catch(() => undefined);

    return () => {
      disposed = true;
      unlisten?.();
    };
  }, []);

  return (
    <div className={styles.shell}>
      <TitleBar onClose={exitApplication} />
      <MenuBar
        hasDocument={hasDocument}
        mode={mode}
        recents={recents.map((path) => ({ path, name: documentNameFromPath(path) }))}
        autoReload={autoReload}
        onReload={reloadActive}
        onToggleAutoReload={() => setAutoReload(!autoReload)}
        onCloseAll={closeAllDocuments}
        onCloseDocument={closeActiveDocument}
        onCheckForUpdates={openUpdateCheck}
        onSaveDocument={saveActiveDocument}
        onSaveDocumentAs={saveActiveDocumentAs}
        onExportPdf={() => setPdfExportOpen(true)}
        onExit={exitApplication}
        onOpenAbout={openAbout}
        onNewDocument={() => useDocumentsStore.getState().newDocument()}
        onOpenFile={openFiles}
        onOpenPreferences={openPreferences}
        onOpenRecent={openRecent}
        onResetZoom={resetZoom}
        onSetMode={setMode}
        onSetTheme={setTheme}
        onToggleOutline={toggleOutline}
        showOutline={showOutline}
        onToggleStatusBar={() => setShowStatusBar(!showStatusBar)}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        showStatusBar={showStatusBar}
        theme={theme}
        zoom={zoom}
      />
      <TabBar onCloseDocument={requestClose} />
      <Workspace
        onOpenAbout={openAbout}
        onOpenFile={openFiles}
        onOpenPreferences={openPreferences}
      />
      {showStatusBar ? (
        <StatusBar
          onShowUpdate={openUpdateCheck}
          onToggleOutline={toggleOutline}
          showOutline={showOutline}
          version={version}
        />
      ) : null}
      <ResizeHandles />

      {dragOver ? (
        <div className={styles.dropOverlay}>
          <div className={styles.dropOverlayBox}>Drop Markdown files to open</div>
        </div>
      ) : null}
      {dropFeedback !== null ? (
        <div className={styles.dropFeedback} role="status">
          {dropFeedback}
        </div>
      ) : null}

      <ConfirmCloseDialog />
      <PdfExportDialog
        documentName={activeDocument?.name ?? "Untitled"}
        documentPath={activeDocument?.path ?? null}
        markdown={activeDocument?.content ?? ""}
        onClose={() => setPdfExportOpen(false)}
        open={pdfExportOpen}
      />
      <PreferencesDialog onClose={closePreferences} open={preferencesOpen} />
      <AboutDialog
        onClose={closeAbout}
        onUpdateNow={openUpdateNow}
        open={aboutOpen}
        version={version}
      />
      <UpdateDialog
        autoStart={updateAutoStart}
        onClose={closeUpdates}
        onRestart={exitApplication}
        open={updatesOpen}
      />
    </div>
  );
}
