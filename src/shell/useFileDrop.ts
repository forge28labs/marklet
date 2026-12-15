import { useEffect } from "react";

import { getCurrentWebview } from "@tauri-apps/api/webview";

import { isMarkdownPath } from "../features/documents/model";
import { isTauri } from "../lib/tauri";

interface FileDropHandlers {
  /** Opens every Markdown file in the drop. */
  onDrop: (paths: string[]) => void;
  /** Tracks whether files are currently dragged over the window. */
  onOverChange: (over: boolean) => void;
  /** Reports dropped paths that could not be opened. */
  onRejected?: (paths: string[]) => void;
}

/**
 * Handles files dropped onto the window.
 *
 * The webview reports drag-and-drop events with the file paths already
 * resolved, so no additional filesystem permissions are required. Multiple
 * Markdown files in a single drop are all opened; anything else is reported
 * through `onRejected` so the interface can give feedback.
 */
export function useFileDrop({ onDrop, onOverChange, onRejected }: FileDropHandlers): void {
  useEffect(() => {
    if (!isTauri()) {
      return;
    }

    let disposed = false;
    const unlistenPromises = [
      getCurrentWebview().onDragDropEvent((event) => {
        if (disposed) {
          return;
        }

        if (event.payload.type === "enter" || event.payload.type === "over") {
          onOverChange(true);
        } else if (event.payload.type === "leave") {
          onOverChange(false);
        } else if (event.payload.type === "drop") {
          onOverChange(false);

          const accepted = event.payload.paths.filter(isMarkdownPath);
          const rejected = event.payload.paths.filter((path) => !isMarkdownPath(path));

          if (accepted.length > 0) {
            onDrop(accepted);
          }

          if (rejected.length > 0) {
            onRejected?.(rejected);
          }
        }
      }),
    ];

    return () => {
      disposed = true;
      void Promise.all(unlistenPromises).then((unlisteners) => {
        for (const unlisten of unlisteners) {
          unlisten();
        }
      });
    };
    // The handlers are read through a ref-free closure; the effect is
    // registered once for the lifetime of the window.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
