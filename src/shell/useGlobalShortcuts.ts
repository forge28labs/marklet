import { useEffect, useRef } from "react";

export interface GlobalShortcutHandlers {
  newDocument: () => void;
  openFile: () => void;
  openPreferences: () => void;
  openAbout: () => void;
  toggleTheme: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  setEditMode: () => void;
  setPreviewMode: () => void;
  setSplitMode: () => void;
  toggleOutline: () => void;
  reloadDocument: () => void;
  closeActiveDocument: () => void;
  closeAllDocuments: () => void;
  saveActiveDocument: () => void;
  saveActiveDocumentAs: () => void;
  nextTab: () => void;
  previousTab: () => void;
}

/**
 * Application-level keyboard shortcuts.
 *
 * Editing shortcuts (undo, find, and so on) belong to the editor itself; only
 * commands that reach outside the editor are handled here.
 */
export function useGlobalShortcuts(handlers: GlobalShortcutHandlers): void {
  const handlersRef = useRef(handlers);

  // The listener is registered once, so the latest handlers are read from a ref.
  useEffect(() => {
    handlersRef.current = handlers;
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const current = handlersRef.current;

      if (event.key === "F1") {
        event.preventDefault();
        current.openAbout();
        return;
      }

      if (event.key === "F5") {
        event.preventDefault();
        current.reloadDocument();
        return;
      }

      // Tab cycling uses Ctrl (+ Shift) with the actual Tab key.
      if (event.ctrlKey && !event.altKey && event.key === "Tab") {
        event.preventDefault();
        if (event.shiftKey) {
          current.previousTab();
        } else {
          current.nextTab();
        }
        return;
      }

      if (!event.ctrlKey && !event.metaKey) {
        return;
      }

      switch (event.key.toLowerCase()) {
        case "n":
          event.preventDefault();
          current.newDocument();
          break;
        case "o":
          if (event.shiftKey) {
            event.preventDefault();
            current.toggleOutline();
          } else {
            event.preventDefault();
            current.openFile();
          }
          break;
        case "w":
          event.preventDefault();
          if (event.shiftKey) {
            current.closeAllDocuments();
          } else {
            current.closeActiveDocument();
          }
          break;
        case "s":
          event.preventDefault();
          if (event.shiftKey) {
            current.saveActiveDocumentAs();
          } else {
            current.saveActiveDocument();
          }
          break;
        case ",":
          event.preventDefault();
          current.openPreferences();
          break;
        case "=":
        case "+":
          event.preventDefault();
          current.zoomIn();
          break;
        case "-":
          event.preventDefault();
          current.zoomOut();
          break;
        case "0":
          event.preventDefault();
          current.resetZoom();
          break;
        case "l":
          if (event.shiftKey) {
            event.preventDefault();
            current.toggleTheme();
          }
          break;
        case "1":
          event.preventDefault();
          current.setEditMode();
          break;
        case "2":
          event.preventDefault();
          current.setPreviewMode();
          break;
        case "3":
          event.preventDefault();
          current.setSplitMode();
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);
}
