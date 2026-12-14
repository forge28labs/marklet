import { useCallback, useEffect, useState } from "react";

import { isTauri } from "../lib/tauri";
import {
  isWindowMaximized,
  minimizeWindow,
  onWindowResized,
  toggleMaximizeWindow,
} from "../lib/window";

export function useWindowControls() {
  const [isMaximized, setIsMaximized] = useState(false);
  const desktop = isTauri();

  useEffect(() => {
    if (!desktop) {
      return;
    }

    let disposed = false;
    let unlisten: (() => void) | undefined;

    const syncMaximizedState = async () => {
      try {
        const maximized = await isWindowMaximized();
        if (!disposed) {
          setIsMaximized(maximized);
        }
      } catch (error) {
        console.warn("Marklet: could not read the window state.", error);
      }
    };

    void syncMaximizedState();
    void onWindowResized(() => void syncMaximizedState())
      .then((stopListening) => {
        if (disposed) {
          stopListening();
        } else {
          unlisten = stopListening;
        }
      })
      .catch((error: unknown) => {
        console.warn("Marklet: could not listen for window resize events.", error);
      });

    return () => {
      disposed = true;
      unlisten?.();
    };
  }, [desktop]);

  const minimize = useCallback(() => minimizeWindow(), []);
  const toggleMaximize = useCallback(() => toggleMaximizeWindow(), []);

  return { isMaximized, desktop, minimize, toggleMaximize };
}
