import { useEffect } from "react";

import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

import { isTauri } from "../../lib/tauri";
import { useDocumentsStore } from "./store";

const EVENT_OPEN_FILES = "marklet://open-files";

interface LaunchFilesPayload {
  paths: string[];
}

/**
 * Opens Markdown files passed on the command line.
 *
 * Files given when Marklet started are fetched once the interface has mounted;
 * files from later launches arrive from the single-instance plugin through
 * the `marklet://open-files` event.
 */
export function useLaunchFiles(): void {
  useEffect(() => {
    if (!isTauri()) {
      return;
    }

    void invoke<LaunchFilesPayload>("get_launch_files").then((files) => {
      if (files.paths.length > 0) {
        void useDocumentsStore.getState().openPaths(files.paths);
      }
    });

    let disposed = false;

    const unlisten = listen<LaunchFilesPayload>(EVENT_OPEN_FILES, (event) => {
      if (!disposed && event.payload.paths.length > 0) {
        void useDocumentsStore.getState().openPaths(event.payload.paths);
      }
    });

    return () => {
      disposed = true;
      void unlisten.then((stop) => stop());
    };
  }, []);
}
