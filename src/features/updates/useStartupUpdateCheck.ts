import { useEffect } from "react";

import { isTauri } from "../../lib/tauri";
import { usePreferencesStore } from "../preferences/store";
import { useUpdatesStore } from "./store";

/**
 * Checks for a newer version in the background once the stored preferences
 * have loaded, unless the user turned the launch check off.
 */
export function useStartupUpdateCheck(): void {
  const hydrated = usePreferencesStore((state) => state.hydrated);
  const enabled = usePreferencesStore((state) => state.preferences.updates.checkOnLaunch);

  useEffect(() => {
    if (hydrated && enabled && isTauri()) {
      void useUpdatesStore.getState().checkNow();
    }
  }, [enabled, hydrated]);
}
