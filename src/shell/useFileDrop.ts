import { useEffect } from "react";

import { getCurrentWebview } from "@tauri-apps/api/webview";

import { isMarkdownPath } from "../features/documents/model";
import { isTauri } from "../lib/tauri";

/**
 * Opens Markdown files dropped onto the window.
 *
 * The webview reports drag-and-drop events with the file paths already
 * resolved, so no additional filesystem permissions are required. Multiple
 * files in a single drop are all opened.
 */
export function useFileDrop(onDrop: (paths: string[]) => void): void {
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

        if (event.payload.type === "drop") {
          const paths = event.payload.paths.filter(isMarkdownPath);

          if (paths.length > 0) {
            onDrop(paths);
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
    // The drop handler is read through a ref-free closure; the effect is
    // registered once for the lifetime of the window.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
