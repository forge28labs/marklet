import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { EditorView } from "@codemirror/view";
import { tags } from "@lezer/highlight";

/**
 * The editor appearance.
 *
 * Every colour is expressed as a design token so the editor follows the light
 * and dark application themes without needing a second theme.
 */
export const editorTheme = EditorView.theme({
  "&": {
    backgroundColor: "transparent",
    color: "var(--cm-text)",
    fontSize: "var(--cm-font-size)",
    height: "100%",
  },
  ".cm-scroller": {
    fontFamily: "var(--cm-font-family)",
    lineHeight: "var(--cm-line-height)",
    overflow: "auto",
  },
  ".cm-content": {
    caretColor: "var(--cm-caret)",
    padding: "14px 0 45vh",
  },
  ".cm-line": {
    padding: "0 20px",
  },
  ".cm-cursor, .cm-dropCursor": {
    borderLeftColor: "var(--cm-caret)",
    borderLeftWidth: "2px",
  },
  "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": {
    backgroundColor: "var(--cm-selection)",
  },
  ".cm-selectionBackground, .cm-content ::selection": {
    backgroundColor: "var(--cm-selection)",
  },
  ".cm-gutters": {
    backgroundColor: "transparent",
    borderRight: "1px solid var(--border-subtle)",
    color: "var(--cm-gutter-text)",
  },
  ".cm-activeLine": {
    backgroundColor: "var(--cm-active-line)",
  },
  ".cm-activeLineGutter": {
    backgroundColor: "transparent",
    color: "var(--cm-text-secondary)",
  },
  ".cm-selectionMatch": {
    backgroundColor: "var(--cm-match)",
  },
  ".cm-matchingBracket, &.cm-focused .cm-matchingBracket": {
    backgroundColor: "var(--cm-match)",
    color: "inherit",
    outline: "none",
  },
  ".cm-foldPlaceholder": {
    backgroundColor: "var(--surface-sunken)",
    border: "none",
    color: "var(--text-muted)",
    padding: "0 6px",
  },
  ".cm-panels": {
    backgroundColor: "var(--cm-panel-bg)",
    borderTop: "1px solid var(--border-subtle)",
    color: "var(--text)",
  },
  ".cm-panels.cm-panels-bottom": {
    borderTop: "1px solid var(--border-subtle)",
    borderBottom: "none",
  },
  ".cm-searchMatch": {
    backgroundColor: "var(--cm-match)",
  },
  ".cm-searchMatch.cm-searchMatch-selected": {
    backgroundColor: "var(--cm-match-selected)",
  },
  ".cm-findReplace": {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    padding: "8px 10px",
    borderBottom: "1px solid var(--border-subtle)",
    fontFamily: "var(--font-ui)",
    fontSize: "12px",
  },
  ".cm-findReplace-row": {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  ".cm-findReplace-input": {
    flex: "1",
    minWidth: "0",
    padding: "3px 8px",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-sm)",
    backgroundColor: "var(--cm-input-bg)",
    color: "var(--cm-input-text)",
    fontFamily: "inherit",
    fontSize: "12px",
  },
  ".cm-findReplace-input:focus-visible": {
    outline: "2px solid var(--focus-ring)",
    outlineOffset: "1px",
  },
  ".cm-findReplace-count": {
    flex: "none",
    minWidth: "52px",
    textAlign: "center",
    color: "var(--text-muted)",
    fontVariantNumeric: "tabular-nums",
  },
  ".cm-findReplace-countError": {
    color: "var(--danger)",
  },
  ".cm-findReplace-button": {
    flex: "none",
    padding: "3px 8px",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-sm)",
    backgroundColor: "transparent",
    color: "var(--text)",
    fontFamily: "inherit",
    fontSize: "12px",
    cursor: "pointer",
  },
  ".cm-findReplace-button:hover": {
    backgroundColor: "var(--menu-hover)",
  },
  ".cm-findReplace-button[aria-pressed='true']": {
    backgroundColor: "var(--accent-soft)",
    borderColor: "var(--accent)",
    color: "var(--text)",
  },
  ".cm-findReplace-close": {
    marginLeft: "auto",
    fontSize: "14px",
    lineHeight: "1",
  },
  ".cm-panel input, .cm-panel button": {
    backgroundColor: "var(--cm-input-bg)",
    border: "1px solid var(--border)",
    borderRadius: "3px",
    color: "var(--cm-input-text)",
    fontFamily: "var(--font-ui)",
    fontSize: "12px",
    padding: "2px 6px",
  },
  ".cm-tooltip": {
    backgroundColor: "var(--surface-raised)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-sm)",
    boxShadow: "var(--shadow-menu)",
    color: "var(--text)",
  },
  ".cm-tooltip-autocomplete ul li[aria-selected]": {
    backgroundColor: "var(--accent-soft)",
    color: "var(--text)",
  },
  ".cm-lint-marker": {
    backgroundColor: "transparent",
  },
});

/**
 * The Markdown syntax colours.
 *
 * The generic heading rule is listed first so the per-level rules can refine
 * the size without repeating the colour.
 */
export const editorHighlightStyle = HighlightStyle.define([
  { tag: tags.heading, color: "var(--cm-heading)", fontWeight: "600" },
  { tag: tags.heading1, fontSize: "1.3em" },
  { tag: tags.heading2, fontSize: "1.18em" },
  { tag: tags.heading3, fontSize: "1.08em" },
  { tag: tags.strong, color: "var(--cm-strong)", fontWeight: "700" },
  { tag: tags.emphasis, color: "var(--cm-emphasis)", fontStyle: "italic" },
  { tag: tags.link, color: "var(--cm-link)", textDecoration: "underline" },
  { tag: tags.url, color: "var(--cm-url)" },
  { tag: tags.monospace, color: "var(--cm-code)" },
  { tag: tags.quote, color: "var(--cm-quote)", fontStyle: "italic" },
  { tag: tags.list, color: "var(--cm-list-marker)" },
  { tag: tags.contentSeparator, color: "var(--cm-muted)" },
  { tag: tags.processingInstruction, color: "var(--cm-muted)" },
  { tag: tags.meta, color: "var(--cm-muted)" },
  { tag: tags.labelName, color: "var(--cm-muted)" },
  { tag: tags.strikethrough, color: "var(--cm-muted)", textDecoration: "line-through" },
]);

export const editorSyntaxHighlighting = syntaxHighlighting(editorHighlightStyle);
