import { useEffect, type RefObject } from "react";
import type { EditorView } from "@codemirror/view";

/**
 * Bidirectional scroll-sync between the editor and the preview.
 *
 * The mapping is line-anchored: the preview renderer tags every top-level
 * block with `data-line` (the source line it came from). Scrolling the editor
 * finds the block for the first visible line and aligns it with the top of
 * the preview; scrolling the preview finds the block at its top and aligns
 * the matching editor line with the top of the editor. Gaps between blocks
 * (blank lines) resolve to the nearest block, which is exact enough for
 * documents where blocks vary in rendered height.
 *
 * A short lock stops the two handlers from feeding each other: whichever pane
 * started the movement wins for ~100 ms.
 */

/** How long a programmatic scroll suppresses the other pane's handler. */
const SYNC_LOCK_MS = 100;

/** Ignore preview scrolls triggered by sub-pixel drift and momentum. */
const PREVIEW_TOP_THRESHOLD_PX = 8;

export function useScrollSync(
  editorView: RefObject<EditorView | null>,
  previewContainer: RefObject<HTMLDivElement | null>,
  enabled: boolean,
): void {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    let lock: "editor" | "preview" | null = null;
    let lockTimer: ReturnType<typeof setTimeout> | null = null;

    const acquire = (source: "editor" | "preview") => {
      lock = source;

      if (lockTimer) {
        clearTimeout(lockTimer);
      }

      lockTimer = setTimeout(() => {
        lock = null;
      }, SYNC_LOCK_MS);
    };

    /** The last preview block whose source line is at or above `line`. */
    const blockForLine = (container: HTMLElement, line: number): HTMLElement | null => {
      const blocks = container.querySelectorAll<HTMLElement>("[data-line]");
      let best: HTMLElement | null = null;

      for (const block of blocks) {
        if (Number(block.dataset.line) <= line) {
          best = block;
        } else {
          break;
        }
      }

      return best ?? (blocks.length > 0 ? blocks[0] : null);
    };

    /** The last preview block that starts above `offset` pixels of the top. */
    const blockAtTop = (container: HTMLElement, offset: number): HTMLElement | null => {
      const containerRect = container.getBoundingClientRect();
      const blocks = container.querySelectorAll<HTMLElement>("[data-line]");
      let best: HTMLElement | null = null;

      for (const block of blocks) {
        if (block.getBoundingClientRect().top - containerRect.top <= offset) {
          best = block;
        } else {
          break;
        }
      }

      return best;
    };

    const handleEditorScroll = () => {
      const view = editorView.current;
      const container = previewContainer.current;

      if (!view || !container) {
        return;
      }

      if (lock === "preview") {
        return;
      }

      acquire("editor");

      const block = view.lineBlockAtHeight(view.scrollDOM.scrollTop + view.documentTop);
      const line = view.state.doc.lineAt(block.from).number;
      const target = blockForLine(container, line);

      if (target) {
        const containerRect = container.getBoundingClientRect();
        container.scrollTop =
          target.getBoundingClientRect().top - containerRect.top + container.scrollTop;
      }
    };

    const handlePreviewScroll = () => {
      const view = editorView.current;
      const container = previewContainer.current;

      if (!view || !container) {
        return;
      }

      if (lock === "editor") {
        return;
      }

      acquire("preview");

      const target = blockAtTop(container, PREVIEW_TOP_THRESHOLD_PX);
      if (!target) {
        return;
      }

      const doc = view.state.doc;
      const line = Math.min(Number(target.dataset.line) || 1, doc.lines);
      const block = view.lineBlockAt(doc.line(line).from);
      view.scrollDOM.scrollTop = block.top - view.documentTop;
    };

    const view = editorView.current;
    const container = previewContainer.current;

    if (!view || !container) {
      return;
    }

    view.scrollDOM.addEventListener("scroll", handleEditorScroll);
    container.addEventListener("scroll", handlePreviewScroll, { passive: true });

    return () => {
      view.scrollDOM.removeEventListener("scroll", handleEditorScroll);
      container.removeEventListener("scroll", handlePreviewScroll);

      if (lockTimer) {
        clearTimeout(lockTimer);
      }
    };
  }, [editorView, previewContainer, enabled]);
}
