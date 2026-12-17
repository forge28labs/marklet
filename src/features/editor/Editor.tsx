import { markdown, markdownKeymap } from "@codemirror/lang-markdown";
import { markdownLanguage } from "@codemirror/lang-markdown";
import { openSearchPanel, search } from "@codemirror/search";
import { Compartment, EditorState, Prec } from "@codemirror/state";
import { basicSetup } from "codemirror";
import { EditorView, highlightActiveLine, keymap, lineNumbers } from "@codemirror/view";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import type { CursorPosition } from "../documents/model";
import styles from "./Editor.module.css";
import { editorSyntaxHighlighting, editorTheme } from "./editorTheme";
import { EditorToolbar } from "./EditorToolbar";
import { createFindReplacePanel } from "./findReplace";
import {
  INITIAL_TOOLBAR_STATE,
  formattingKeymap,
  toolbarStateAt,
  type ToolbarState,
} from "./toolbar";

interface EditorProps {
  value: string;
  readOnly?: boolean;
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  tabSize: number;
  wordWrap: boolean;
  lineNumbers: boolean;
  activeLine: boolean;
  onChange: (value: string) => void;
  onCursorChange?: (position: CursorPosition) => void;
  /** Hands the CodeMirror view to the parent for scroll-sync. */
  onViewReady?: (view: EditorView) => void;
  /** Opens the image insertion flow; shows the toolbar button when set. */
  onInsertImage?: () => void;
  /** Receives pasted image files for import into the document. */
  onPasteImages?: (files: File[]) => void;
  /** Whether the document outline sidebar is shown. */
  outlineVisible?: boolean;
  onToggleOutline?: () => void;
}

const readOnlyCompartment = new Compartment();
const wrapCompartment = new Compartment();
const gutterCompartment = new Compartment();
const activeLineCompartment = new Compartment();
const tabSizeCompartment = new Compartment();

/** Ctrl+F and Ctrl+H both open the find & replace panel. */
const searchKeymap = Prec.high(
  keymap.of([
    { key: "Mod-f", run: openSearchPanel },
    { key: "Mod-h", run: openSearchPanel },
  ]),
);

/**
 * Builds the CSS font-family list for the editor.
 *
 * A custom family is tried first; the embedded default mono stack follows so
 * a missing or renamed system font still renders a sensible monospace face.
 */
function editorFontStack(fontFamily: string): string {
  const custom = fontFamily.trim();

  return custom.length > 0
    ? `"${custom.replace(/"/g, "")}", ${editorFontStack("")}`
    : "var(--font-mono)";
}

/**
 * The Markdown editor.
 *
 * CodeMirror owns the document state; the surrounding application only reads
 * the text and writes back when the document is replaced, for example when a
 * different file is opened or an external change is reloaded.
 */
export function Editor({
  value,
  readOnly = false,
  fontFamily,
  fontSize,
  lineHeight,
  tabSize,
  wordWrap,
  lineNumbers: showLineNumbers,
  activeLine: highlightLine,
  onChange,
  onCursorChange,
  onViewReady,
  outlineVisible = false,
  onToggleOutline,
  onInsertImage,
  onPasteImages,
}: EditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const [toolbarView, setToolbarView] = useState<EditorView | null>(null);
  const [toolbarState, setToolbarState] = useState<ToolbarState>(INITIAL_TOOLBAR_STATE);
  const onChangeRef = useRef(onChange);
  const onCursorChangeRef = useRef(onCursorChange);
  const onViewReadyRef = useRef(onViewReady);
  const pasteImagesRef = useRef(onPasteImages);

  // The editor is created once, so the callbacks are read from refs.
  useEffect(() => {
    onChangeRef.current = onChange;
    onCursorChangeRef.current = onCursorChange;
    onViewReadyRef.current = onViewReady;
    pasteImagesRef.current = onPasteImages;
  });

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const view = new EditorView({
      parent: container,
      state: EditorState.create({
        doc: value,
        extensions: [
          basicSetup,
          markdown({ base: markdownLanguage }),
          search({ top: true, createPanel: createFindReplacePanel }),
          searchKeymap,
          Prec.high(keymap.of(formattingKeymap)),
          keymap.of(markdownKeymap),
          editorTheme,
          editorSyntaxHighlighting,
          wrapCompartment.of(EditorView.lineWrapping),
          gutterCompartment.of(lineNumbers()),
          activeLineCompartment.of(highlightActiveLine()),
          tabSizeCompartment.of(EditorState.tabSize.of(tabSize)),
          EditorView.contentAttributes.of({
            "aria-label": "Markdown editor",
            spellcheck: "false",
          }),
          readOnlyCompartment.of(EditorState.readOnly.of(readOnly)),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              onChangeRef.current(update.state.doc.toString());
            }

            if (update.selectionSet || update.docChanged) {
              const head = update.state.selection.main.head;
              const line = update.state.doc.lineAt(head);
              onCursorChangeRef.current?.({
                line: line.number,
                column: head - line.from + 1,
              });
              setToolbarState(toolbarStateAt(update.view));
            }
          }),
        ],
      }),
    });

    viewRef.current = view;
    setToolbarView(view);
    onViewReadyRef.current?.(view);
    view.focus();

    const dom = view.dom;
    const handlePaste = (event: ClipboardEvent) => {
      const files = Array.from(event.clipboardData?.files ?? []).filter((file) =>
        file.type.startsWith("image/"),
      );

      if (files.length > 0 && pasteImagesRef.current) {
        event.preventDefault();
        pasteImagesRef.current(files);
      }
    };

    dom.addEventListener("paste", handlePaste);

    return () => {
      dom.removeEventListener("paste", handlePaste);
      viewRef.current = null;
      view.destroy();
    };
    // The view is created once; later prop changes are applied by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const view = viewRef.current;

    if (!view) {
      return;
    }

    const current = view.state.doc.toString();

    if (current === value) {
      return;
    }

    // The document is being replaced from outside the editor (a reload after
    // an external change), so keep the viewport and the caret roughly where
    // they were instead of jumping back to the top of the file.
    const scrollTop = view.scrollDOM.scrollTop;
    const selection = view.state.selection.main;
    const length = value.length;

    view.dispatch({
      changes: { from: 0, to: current.length, insert: value },
      selection: {
        anchor: Math.min(selection.anchor, length),
        head: Math.min(selection.head, length),
      },
    });
    view.scrollDOM.scrollTop = scrollTop;
  }, [value]);

  useEffect(() => {
    const view = viewRef.current;

    if (!view) {
      return;
    }

    view.dispatch({
      effects: [
        readOnlyCompartment.reconfigure(EditorState.readOnly.of(readOnly)),
        wrapCompartment.reconfigure(wordWrap ? EditorView.lineWrapping : []),
        gutterCompartment.reconfigure(showLineNumbers ? lineNumbers() : []),
        activeLineCompartment.reconfigure(highlightLine ? highlightActiveLine() : []),
        tabSizeCompartment.reconfigure(EditorState.tabSize.of(tabSize)),
      ],
    });
  }, [readOnly, wordWrap, showLineNumbers, highlightLine, tabSize]);

  const style = {
    "--cm-font-family": editorFontStack(fontFamily),
    "--cm-font-size": `${fontSize}px`,
    "--cm-line-height": String(lineHeight),
    "--cm-tab-size": String(tabSize),
  } as CSSProperties;

  return (
    <div className={styles.host} style={style}>
      <EditorToolbar
        onInsertImage={onInsertImage}
        outlineVisible={outlineVisible}
        onToggleOutline={onToggleOutline}
        state={toolbarState}
        view={toolbarView}
      />
      <div className={styles.surface} ref={containerRef} />
    </div>
  );
}
