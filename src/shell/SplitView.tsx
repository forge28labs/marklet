import {
  useCallback,
  useEffect,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import type { ViewMode } from "../features/documents/model";
import { LIMITS } from "../features/preferences/model";
import styles from "./SplitView.module.css";

interface SplitViewProps {
  mode: ViewMode;
  ratio: number;
  onRatioChange: (ratio: number) => void;
  editor: ReactNode;
  preview: ReactNode;
}

const KEYBOARD_STEP = 0.02;

/**
 * The editor and preview panes with a draggable divider between them.
 *
 * Both panes stay mounted so switching modes keeps the undo history and the
 * scroll position of the editor. The divider is a real separator: it can be
 * focused and moved with the keyboard, and it reports its position to
 * assistive technology.
 */
export function SplitView({ mode, ratio, onRatioChange, editor, preview }: SplitViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  const ratioFromPointer = useCallback((clientX: number): number => {
    const container = containerRef.current;

    if (!container) {
      return 0.5;
    }

    const bounds = container.getBoundingClientRect();
    const raw = (clientX - bounds.left) / bounds.width;

    return Math.min(LIMITS.splitRatio.max, Math.max(LIMITS.splitRatio.min, raw));
  }, []);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    event.preventDefault();
    onRatioChange(ratioFromPointer(event.clientX));

    const handleMove = (moveEvent: globalThis.PointerEvent) => {
      if (!draggingRef.current) {
        return;
      }

      onRatioChange(ratioFromPointer(moveEvent.clientX));
    };

    const handleUp = () => {
      draggingRef.current = false;
      cleanupRef.current?.();
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);

    cleanupRef.current = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
      cleanupRef.current = null;
    };
  };

  useEffect(() => () => cleanupRef.current?.(), []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;

    if (event.key === "ArrowLeft") {
      next = ratio - KEYBOARD_STEP;
    } else if (event.key === "ArrowRight") {
      next = ratio + KEYBOARD_STEP;
    } else if (event.key === "Home") {
      next = LIMITS.splitRatio.min;
    } else if (event.key === "End") {
      next = LIMITS.splitRatio.max;
    }

    if (next === null) {
      return;
    }

    event.preventDefault();
    onRatioChange(Math.min(LIMITS.splitRatio.max, Math.max(LIMITS.splitRatio.min, next)));
  };

  const percentage = Math.round(ratio * 100);
  const isSplit = mode === "split";

  return (
    <div className={styles.split} ref={containerRef}>
      <div
        className={`${styles.pane} ${mode === "preview" ? styles.hidden : ""}`}
        style={{ flexBasis: isSplit ? `${percentage}%` : "100%" }}
      >
        {editor}
      </div>

      {isSplit ? (
        <div
          aria-label="Resize the editor and preview panes"
          aria-orientation="vertical"
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={percentage}
          className={styles.divider}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          role="separator"
          tabIndex={0}
        />
      ) : null}

      <div
        className={`${styles.pane} ${styles.paneSecondary} ${mode === "edit" ? styles.hidden : ""}`}
      >
        {preview}
      </div>
    </div>
  );
}
