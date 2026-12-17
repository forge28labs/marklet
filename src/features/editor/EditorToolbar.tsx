import {
  BoldIcon,
  Image01Icon,
  ItalicIcon,
  LayoutPanelLeftIcon,
  Link01Icon,
  SourceCodeIcon,
  StrikethroughIcon,
  TextClearIcon,
  UnderlineIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef } from "react";
import type { EditorView } from "@codemirror/view";

import {
  clearFormatting,
  FORMATTING_SHORTCUTS,
  insertLink,
  toggleUnderline,
  toggleWrap,
  type ToolbarState,
} from "./toolbar";
import styles from "./EditorToolbar.module.css";

interface EditorToolbarProps {
  view: EditorView | null;
  state: ToolbarState;
  /** Whether the document outline sidebar is shown. */
  outlineVisible?: boolean;
  onToggleOutline?: () => void;
  /** Opens the image insertion flow; the button is only shown when set. */
  onInsertImage?: () => void;
}

interface ToolButton {
  id: string;
  label: string;
  icon: typeof BoldIcon;
  active: boolean;
  shortcut: string;
  action: (view: EditorView) => void;
}

const TOOLS: (state: ToolbarState) => ToolButton[] = (state) => [
  {
    id: "bold",
    label: "Bold",
    icon: BoldIcon,
    active: state.bold,
    shortcut: FORMATTING_SHORTCUTS.bold,
    action: (v) => toggleWrap(v, "**"),
  },
  {
    id: "italic",
    label: "Italic",
    icon: ItalicIcon,
    active: state.italic,
    shortcut: FORMATTING_SHORTCUTS.italic,
    action: (v) => toggleWrap(v, "*"),
  },
  {
    id: "underline",
    label: "Underline",
    icon: UnderlineIcon,
    active: state.underline,
    shortcut: FORMATTING_SHORTCUTS.underline,
    action: toggleUnderline,
  },
  {
    id: "strikethrough",
    label: "Strikethrough",
    icon: StrikethroughIcon,
    active: state.strikethrough,
    shortcut: FORMATTING_SHORTCUTS.strikethrough,
    action: (v) => toggleWrap(v, "~~"),
  },
  {
    id: "code",
    label: "Inline code",
    icon: SourceCodeIcon,
    active: state.code,
    shortcut: FORMATTING_SHORTCUTS.code,
    action: (v) => toggleWrap(v, "`"),
  },
  {
    id: "link",
    label: "Insert link",
    icon: Link01Icon,
    active: state.link,
    shortcut: FORMATTING_SHORTCUTS.link,
    action: insertLink,
  },
  {
    id: "image",
    label: "Insert image",
    icon: Image01Icon,
    active: false,
    shortcut: "",
    action: () => undefined,
  },
  {
    id: "clear",
    label: "Clear formatting",
    icon: TextClearIcon,
    active: false,
    shortcut: FORMATTING_SHORTCUTS.clear,
    action: clearFormatting,
  },
];

/** Turns a shortcut label into the DOM key names used by aria-keyshortcuts. */
function ariaShortcut(shortcut: string): string {
  return shortcut.replace("Ctrl", "Control").replace("\\", "Backslash");
}

export function EditorToolbar({
  view,
  state,
  outlineVisible,
  onToggleOutline,
  onInsertImage,
}: EditorToolbarProps) {
  const tools = TOOLS(state)
    // The image button only appears when an insertion flow is available.
    .filter((tool) => tool.id !== "image" || onInsertImage !== undefined)
    .map((tool) => (tool.id === "image" ? { ...tool, action: () => onInsertImage?.() } : tool));
  const buttonsRef = useRef<HTMLDivElement>(null);

  // Keep the buttons from stealing the editor selection on click.
  useEffect(() => {
    const container = buttonsRef.current;

    const blockMouseDown = (event: MouseEvent) => {
      event.preventDefault();
    };

    container?.addEventListener("mousedown", blockMouseDown);
    return () => container?.removeEventListener("mousedown", blockMouseDown);
  }, []);

  return (
    <div aria-label="Formatting" className={styles.toolbar} ref={buttonsRef} role="toolbar">
      {tools.map((tool) => (
        <span key={tool.id} className={styles.slot}>
          {tool.id === "clear" ? <span aria-hidden="true" className={styles.separator} /> : null}
          <button
            aria-keyshortcuts={tool.shortcut === "" ? undefined : ariaShortcut(tool.shortcut)}
            aria-label={tool.label}
            aria-pressed={tool.active}
            className={`${styles.button} ${tool.active ? styles.active : ""}`}
            disabled={view === null}
            onClick={() => {
              if (view) {
                tool.action(view);
              }
            }}
            title={tool.shortcut === "" ? tool.label : `${tool.label} (${tool.shortcut})`}
            type="button"
          >
            <HugeiconsIcon icon={tool.icon} size={15} strokeWidth={1.8} />
          </button>
        </span>
      ))}
      {onToggleOutline ? (
        <>
          <span aria-hidden="true" className={styles.separator} />
          <button
            aria-keyshortcuts={ariaShortcut("Ctrl+Shift+O")}
            aria-label="Toggle document outline"
            aria-pressed={outlineVisible}
            className={`${styles.button} ${outlineVisible ? styles.active : ""}`}
            onClick={onToggleOutline}
            title="Toggle outline (Ctrl+Shift+O)"
            type="button"
          >
            <HugeiconsIcon icon={LayoutPanelLeftIcon} size={15} strokeWidth={1.8} />
          </button>
        </>
      ) : null}
    </div>
  );
}
