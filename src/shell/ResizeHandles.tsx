import { getCurrentWindow } from "@tauri-apps/api/window";
import { useCallback, type MouseEvent } from "react";

import { isTauri } from "../lib/tauri";
import styles from "./ResizeHandles.module.css";

type ResizeDirection =
  "East" | "North" | "NorthEast" | "NorthWest" | "South" | "SouthEast" | "SouthWest" | "West";

interface ResizeHandle {
  direction: ResizeDirection;
  className: string;
}

/**
 * Invisible edges that let the user resize the window.
 *
 * A window without decorations has no system frame to grab, and Windows only
 * offers a resize border on the top edge while an undecorated shadow is drawn.
 * These handles restore the expected edge and corner behaviour.
 */
const HANDLES: ResizeHandle[] = [
  { direction: "West", className: styles.west },
  { direction: "East", className: styles.east },
  { direction: "South", className: styles.south },
  { direction: "SouthWest", className: styles.southWest },
  { direction: "SouthEast", className: styles.southEast },
];

export function ResizeHandles() {
  const startResize = useCallback(
    (event: MouseEvent<HTMLDivElement>, direction: ResizeDirection) => {
      event.preventDefault();
      event.stopPropagation();
      void getCurrentWindow().startResizeDragging(direction);
    },
    [],
  );

  if (!isTauri()) {
    return null;
  }

  return (
    <div aria-hidden="true" className={styles.handles}>
      {HANDLES.map((handle) => (
        <div
          className={`${styles.handle} ${handle.className}`}
          key={handle.direction}
          onMouseDown={(event) => startResize(event, handle.direction)}
        />
      ))}
    </div>
  );
}
