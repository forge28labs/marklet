import { useRef } from "react";

import { XIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import type { MarkdownDocument } from "../features/documents/model";
import { useDocumentsStore } from "../features/documents/store";
import styles from "./TabBar.module.css";

interface TabBarProps {
  onCloseDocument: (id: string) => void;
}

/**
 * The document tab bar.
 *
 * Tabs show the file name and an unsaved-changes marker, and can be closed
 * with their close button or a middle click. Clicking a tab only switches the
 * active document; closing is always an explicit action.
 */
export function TabBar({ onCloseDocument }: TabBarProps) {
  const documents = useDocumentsStore((state) => state.documents);
  const activeId = useDocumentsStore((state) => state.activeId);
  const activate = useDocumentsStore((state) => state.activate);

  const scrollRef = useRef<HTMLDivElement>(null);

  // Hidden entirely until there is something to show; the shell's grid rows
  // are pinned per section, so removing the bar does not shift the layout.
  if (documents.length === 0) {
    return null;
  }

  return (
    <div className={styles.tabBar} role="tablist" aria-label="Open documents">
      <div className={styles.tabs} ref={scrollRef}>
        {documents.map((document: MarkdownDocument) => {
          const active = document.id === activeId;

          return (
            <div
              aria-selected={active}
              className={`${styles.tab} ${active ? styles.tabActive : ""}`}
              id={`tab-${document.id}`}
              key={document.id}
              onClick={() => activate(document.id)}
              onAuxClick={(event) => {
                if (event.button === 1) {
                  event.preventDefault();
                  onCloseDocument(document.id);
                }
              }}
              onPointerDown={(event) => {
                // Focus follows a single click, but not auxiliary buttons so
                // middle clicks stay a close action only.
                if (event.button === 0) {
                  activate(document.id);
                }
              }}
              role="tab"
              tabIndex={active ? 0 : -1}
              title={document.path ?? document.name}
            >
              <span className={styles.tabLabel}>{document.name}</span>
              {document.dirty ? (
                <span aria-label="Unsaved changes" className={styles.dirtyDot} />
              ) : null}
              <button
                aria-label={`Close ${document.name}`}
                className={styles.closeButton}
                onClick={(event) => {
                  event.stopPropagation();
                  onCloseDocument(document.id);
                }}
                onPointerDown={(event) => event.stopPropagation()}
                type="button"
              >
                <HugeiconsIcon icon={XIcon} size={14} strokeWidth={2} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
