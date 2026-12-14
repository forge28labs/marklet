import { create } from "zustand";

import { checkForUpdates, type UpdateCheck } from "./bridge";

export type UpdateStatus = "idle" | "checking" | "ready" | "error";

interface UpdatesState {
  status: UpdateStatus;
  /** The last successful answer from the updater. */
  check: UpdateCheck | null;
  error: string | null;
  /** Asks the updater whether a newer version exists; shares one request. */
  checkNow: () => Promise<UpdateCheck | null>;
}

let inFlight: Promise<UpdateCheck | null> | null = null;

/**
 * One shared update state so the launch check, the status bar, the About
 * dialog and the update dialog all agree on what was found.
 */
export const useUpdatesStore = create<UpdatesState>()((set) => ({
  status: "idle",
  check: null,
  error: null,

  checkNow: () => {
    if (inFlight) {
      return inFlight;
    }

    set({ status: "checking", error: null });

    inFlight = (async () => {
      try {
        const check = await checkForUpdates();
        set({ status: "ready", check, error: null });
        return check;
      } catch (error) {
        set({
          status: "error",
          check: null,
          error: error instanceof Error ? error.message : String(error),
        });
        return null;
      } finally {
        inFlight = null;
      }
    })();

    return inFlight;
  },
}));
