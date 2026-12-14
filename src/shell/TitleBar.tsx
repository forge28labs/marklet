import { Copy01Icon, Cancel01Icon, MinusSignIcon, SquareIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { AppMark } from "../components/AppMark";
import styles from "./TitleBar.module.css";
import { useWindowControls } from "./useWindowControls";

export function TitleBar({ onClose }: { onClose: () => void }) {
  const { isMaximized, desktop, minimize, toggleMaximize } = useWindowControls();
  const controlsDisabled = !desktop;

  return (
    <header className={styles.titlebar}>
      {/*
        The drag region is declared with the `app-region: drag` CSS property
        rather than the `data-tauri-drag-region` attribute. WebView2 turns the
        region into a native caption, so dragging and double-click maximising
        are handled by Windows itself instead of being emulated in JavaScript.
        See https://v2.tauri.app/learn/window-customization/.
      */}
      <div className={styles.dragRegion}>
        <span className={styles.brand}>
          <AppMark className={styles.mark} size={16} />
          <span className={styles.wordmark}>Marklet</span>
        </span>
      </div>

      <div className={styles.windowControls}>
        <button
          aria-label="Minimize"
          className={styles.windowButton}
          disabled={controlsDisabled}
          onClick={minimize}
          title="Minimize"
          type="button"
        >
          <HugeiconsIcon icon={MinusSignIcon} size={13} strokeWidth={1.8} />
        </button>
        <button
          aria-label={isMaximized ? "Restore" : "Maximize"}
          className={styles.windowButton}
          disabled={controlsDisabled}
          onClick={toggleMaximize}
          title={isMaximized ? "Restore" : "Maximize"}
          type="button"
        >
          <HugeiconsIcon icon={isMaximized ? Copy01Icon : SquareIcon} size={12} strokeWidth={1.8} />
        </button>
        <button
          aria-label="Close"
          className={`${styles.windowButton} ${styles.closeButton}`}
          disabled={controlsDisabled}
          onClick={onClose}
          title="Close"
          type="button"
        >
          <HugeiconsIcon icon={Cancel01Icon} size={13} strokeWidth={1.8} />
        </button>
      </div>
    </header>
  );
}
