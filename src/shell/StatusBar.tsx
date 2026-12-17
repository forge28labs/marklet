import { SidebarLeftIcon, SidebarLeft01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useMemo, useState } from "react";

import { useDocumentsStore } from "../features/documents/store";
import type { CursorPosition } from "../features/documents/model";
import { usePreferencesStore } from "../features/preferences/store";
import { useUpdatesStore } from "../features/updates/store";
import { computeDocumentStatistics, formatCount } from "../features/statistics/statistics";
import { GoalBar } from "../features/statistics/GoalBar";
import { StatisticsPopover } from "../features/statistics/StatisticsPopover";
import styles from "./StatusBar.module.css";

interface StatusBarProps {
  version: string;
  showOutline: boolean;
  onToggleOutline: () => void;
  onShowUpdate: () => void;
}

const MODE_LABELS = {
  edit: "Edit",
  preview: "Preview",
  split: "Split",
} as const;

const DEFAULT_CURSOR: CursorPosition = { line: 1, column: 1 };

export function StatusBar({ version, showOutline, onToggleOutline, onShowUpdate }: StatusBarProps) {
  const zoom = usePreferencesStore((state) => state.preferences.appearance.zoom);
  const updateAvailable = useUpdatesStore((state) =>
    state.status === "ready" && state.check?.available ? state.check : null,
  );

  const documents = useDocumentsStore((state) => state.documents);
  const activeId = useDocumentsStore((state) => state.activeId);
  const openError = useDocumentsStore((state) => state.openError);
  const dismissError = useDocumentsStore((state) => state.dismissError);
  const mode = useDocumentsStore(
    (state) => state.documents.find((document) => document.id === state.activeId)?.mode ?? "split",
  );
  const cursor = useDocumentsStore((state) =>
    state.activeId && state.cursors[state.activeId]
      ? state.cursors[state.activeId]
      : DEFAULT_CURSOR,
  );

  const document = documents.find((candidate) => candidate.id === activeId) ?? null;

  const [statisticsOpen, setStatisticsOpen] = useState(false);
  const content = document?.content ?? null;
  const statistics = useMemo(
    () => (content === null ? null : computeDocumentStatistics(content)),
    [content],
  );
  const setGoal = useDocumentsStore((state) => state.setGoal);
  const saveState = useDocumentsStore((state) =>
    state.activeId ? state.saveState[state.activeId] : undefined,
  );

  return (
    <footer className={styles.statusbar}>
      {document !== null && statistics !== null && document.goal !== null ? (
        <GoalBar goal={document.goal} statistics={statistics} />
      ) : null}
      <div className={styles.left}>
        <button
          aria-label={showOutline ? "Hide document outline" : "Show document outline"}
          aria-pressed={showOutline}
          className={styles.outlineToggle}
          onClick={onToggleOutline}
          title={`${showOutline ? "Hide" : "Show"} outline (Ctrl+Shift+O)`}
          type="button"
        >
          <HugeiconsIcon
            icon={showOutline ? SidebarLeft01Icon : SidebarLeftIcon}
            size={17}
            strokeWidth={1.6}
          />
        </button>
        <span aria-hidden="true" className={styles.divider} />
        {openError ? (
          <button
            aria-label="Dismiss"
            className={styles.error}
            onClick={dismissError}
            title={openError}
            type="button"
          >
            {openError}
          </button>
        ) : document ? (
          <>
            <span className={styles.statusItem}>{document.name}</span>
            {document.dirty ? (
              <span className={styles.statusItem} title="Unsaved changes">
                •
              </span>
            ) : null}
          </>
        ) : (
          <span className={styles.statusItem}>No document open</span>
        )}
      </div>

      <div className={styles.right}>
        {document ? (
          <>
            <span className={styles.statusItem}>
              Ln {cursor.line}, Col {cursor.column}
            </span>
            <span className={styles.divider} />
            {saveState !== undefined ? (
              <>
                <span
                  className={`${styles.saveState} ${
                    saveState === "saving" ? styles.saveStateSaving : ""
                  }`}
                >
                  {saveState === "saving" ? "Saving…" : "Saved"}
                </span>
                <span className={styles.divider} />
              </>
            ) : null}
            <button
              aria-expanded={statisticsOpen}
              aria-haspopup="dialog"
              className={styles.wordCount}
              onClick={() => setStatisticsOpen((open) => !open)}
              title="Document statistics"
              type="button"
            >
              {formatCount(statistics?.words ?? 0)} words
            </button>
            {statisticsOpen && document ? (
              <StatisticsPopover
                content={document.content}
                goal={document.goal}
                onClose={() => setStatisticsOpen(false)}
                onSetGoal={(goal) => setGoal(document.id, goal)}
              />
            ) : null}
            <span className={styles.divider} />
            <span className={styles.statusItem}>{MODE_LABELS[mode]}</span>
            <span className={styles.divider} />
          </>
        ) : null}
        <span className={styles.statusItem}>{Math.round(zoom * 100)}%</span>
        <span className={styles.divider} />
        {updateAvailable ? (
          <>
            <button
              className={styles.update}
              onClick={onShowUpdate}
              title={`Marklet ${updateAvailable.latest} is available`}
              type="button"
            >
              Update available
            </button>
            <span className={styles.divider} />
          </>
        ) : null}
        <span className={styles.statusItem}>Marklet {version}</span>
      </div>
    </footer>
  );
}
