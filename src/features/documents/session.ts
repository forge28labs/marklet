import { isViewMode } from "./model";
import { normalizeWritingGoal, type WritingGoal } from "../statistics/statistics";

export interface SessionTab {
  path: string;
  mode: string;
  goal: WritingGoal | null;
  /** Unsaved content, kept so changes survive an unexpected shutdown. */
  draft: string | null;
}

/**
 * The persisted application session.
 *
 * This is temporary application state (open tabs, recents), deliberately kept
 * apart from user preferences. Only paths are stored; contents are re-read
 * from disk when the session is restored.
 */
export interface Session {
  version: number;
  tabs: SessionTab[];
  activeTab: number;
  recents: string[];
}

export function normalizeSession(value: unknown): Session {
  const root = typeof value === "object" && value !== null ? (value as Session) : null;

  const tabs = (Array.isArray(root?.tabs) ? root.tabs : []).flatMap((tab): SessionTab[] => {
    if (typeof tab?.path === "string" && tab.path.length > 0) {
      return [
        {
          path: tab.path,
          mode: isViewMode(tab.mode) ? tab.mode : "split",
          goal: normalizeWritingGoal(tab.goal),
          draft: typeof tab.draft === "string" && tab.draft.length > 0 ? tab.draft : null,
        },
      ];
    }

    return [];
  });

  const recents = (Array.isArray(root?.recents) ? root.recents : []).filter(
    (path): path is string => typeof path === "string" && path.length > 0,
  );

  const activeTab =
    typeof root?.activeTab === "number" && Number.isInteger(root.activeTab) ? root.activeTab : -1;

  return { version: 1, tabs, activeTab, recents };
}
