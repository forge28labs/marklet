import { syntaxTree } from "@codemirror/language";
import type { EditorState, TransactionSpec } from "@codemirror/state";
import type { Command, EditorView, KeyBinding } from "@codemirror/view";

/**
 * Formatting toolbar logic.
 *
 * Actions toggle the formatting around the selection: a second press removes
 * the marks again. The active state is read from the CodeMirror syntax tree:
 * when the cursor sits inside an emphasis run, the matching button lights up.
 */

export interface ToolbarState {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  code: boolean;
  link: boolean;
  /** True when any of the above is active, enabling Clear Formatting. */
  canClear: boolean;
}

export const INITIAL_TOOLBAR_STATE: ToolbarState = {
  bold: false,
  italic: false,
  underline: false,
  strikethrough: false,
  code: false,
  link: false,
  canClear: false,
};

/** The slice of an EditorView the formatting commands need. */
export interface EditorLike {
  readonly state: EditorState;
  dispatch: (spec: TransactionSpec) => unknown;
  focus: () => void;
}

interface MarkRange {
  name: string;
  from: number;
  to: number;
}

interface Delimiters {
  open: string;
  close: string;
}

/** Syntax-tree nodes produced for each kind of inline mark. */
function markNodeNames(marker: string): string[] {
  switch (marker) {
    case "**":
    case "__":
      return ["StrongEmphasis"];
    case "*":
    case "_":
      return ["Emphasis"];
    case "~~":
      return ["Strikethrough"];
    case "`":
      return ["InlineCode"];
    default:
      return [];
  }
}

/** Reads the delimiters actually used by the parsed node. */
function delimitersOf(name: string, text: string): Delimiters | null {
  switch (name) {
    case "StrongEmphasis":
      if (text.startsWith("**") && text.endsWith("**")) {
        return { open: "**", close: "**" };
      }
      if (text.startsWith("__") && text.endsWith("__")) {
        return { open: "__", close: "__" };
      }
      return null;
    case "Emphasis":
      if (text.startsWith("*") && text.endsWith("*")) {
        return { open: "*", close: "*" };
      }
      if (text.startsWith("_") && text.endsWith("_")) {
        return { open: "_", close: "_" };
      }
      return null;
    case "Strikethrough":
      return text.startsWith("~~") && text.endsWith("~~") ? { open: "~~", close: "~~" } : null;
    case "InlineCode": {
      const run = /^`+/.exec(text)?.[0] ?? "";
      if (run.length > 0 && text.endsWith(run) && text.length >= run.length * 2) {
        return { open: run, close: run };
      }
      return null;
    }
    default:
      return null;
  }
}

/** Finds the innermost node of one of `names` that contains the selection. */
function findEnclosing(view: EditorLike, names: string[]): MarkRange | null {
  const { from, to, head } = view.state.selection.main;
  let node = syntaxTree(view.state).resolveInner(head, -1);

  while (node) {
    if (names.includes(node.name) && node.from <= from && to <= node.to) {
      return { name: node.name, from: node.from, to: node.to };
    }

    if (!node.parent) {
      break;
    }

    node = node.parent;
  }

  return null;
}

/** Removes the delimiters of `range`, keeping the selection on the content. */
function unwrapNode(view: EditorLike, range: MarkRange, delimiters: Delimiters): void {
  const innerFrom = range.from + delimiters.open.length;
  const innerTo = range.to - delimiters.close.length;
  const map = (position: number) =>
    Math.min(Math.max(position, innerFrom), innerTo) - delimiters.open.length;
  const selection = view.state.selection.main;

  view.dispatch({
    changes: [
      { from: range.from, to: innerFrom },
      { from: innerTo, to: range.to },
    ],
    selection: { anchor: map(selection.anchor), head: map(selection.head) },
  });
  view.focus();
}

/** True when the marker run starting at `position` is not part of a longer run. */
function isExactRunBefore(state: EditorState, position: number, marker: string): boolean {
  const previous = position > 0 ? state.doc.sliceString(position - 1, position) : "";
  return previous !== marker[0];
}

/** True when the marker run ending at `position` is not part of a longer run. */
function isExactRunAfter(state: EditorState, position: number, marker: string): boolean {
  const end = position + marker.length;
  const next = end < state.doc.length ? state.doc.sliceString(end, end + 1) : "";
  return next !== marker[0];
}

/**
 * Wraps (or unwraps) the selection with `marker`.
 *
 * A selection that already sits inside a matching syntax node loses the whole
 * node's marks; a selection wrapped on the outside or the inside has those
 * marks removed; anything else is wrapped. With an empty selection a marker
 * pair is inserted, and pressing again removes it.
 */
export function toggleWrap(view: EditorLike, marker: string): void {
  const { state } = view;
  const selection = state.selection.main;
  const node = findEnclosing(view, markNodeNames(marker));

  if (node) {
    const delimiters = delimitersOf(node.name, state.sliceDoc(node.from, node.to));
    if (delimiters) {
      unwrapNode(view, node, delimiters);
      return;
    }
  }

  const before = state.sliceDoc(Math.max(0, selection.from - marker.length), selection.from);
  const after = state.sliceDoc(
    selection.to,
    Math.min(state.doc.length, selection.to + marker.length),
  );
  const wrappedOutside =
    before === marker &&
    after === marker &&
    isExactRunBefore(state, selection.from - marker.length, marker) &&
    isExactRunAfter(state, selection.to, marker);

  if (wrappedOutside) {
    view.dispatch({
      changes: [
        { from: selection.from - marker.length, to: selection.from },
        { from: selection.to, to: selection.to + marker.length },
      ],
      selection: {
        anchor: selection.anchor - marker.length,
        head: selection.head - marker.length,
      },
    });
    view.focus();
    return;
  }

  if (selection.empty) {
    view.dispatch({
      changes: { from: selection.from, insert: `${marker}${marker}` },
      selection: { anchor: selection.from + marker.length },
    });
    view.focus();
    return;
  }

  const text = state.sliceDoc(selection.from, selection.to);

  if (text.startsWith(marker) && text.endsWith(marker) && text.length >= marker.length * 2) {
    view.dispatch({
      changes: {
        from: selection.from,
        to: selection.to,
        insert: text.slice(marker.length, text.length - marker.length),
      },
      selection: { anchor: selection.from, head: selection.to - marker.length * 2 },
    });
    view.focus();
    return;
  }

  view.dispatch({
    changes: { from: selection.from, to: selection.to, insert: `${marker}${text}${marker}` },
    selection: { anchor: selection.from + marker.length, head: selection.to + marker.length },
  });
  view.focus();
}

interface UnderlineRange {
  from: number;
  to: number;
}

/** Finds the `<u>…</u>` pair on the line that contains `position`. */
function underlineRangeAt(view: EditorLike, position: number): UnderlineRange | null {
  const line = view.state.doc.lineAt(position);

  for (const match of line.text.matchAll(/<u>([\s\S]*?)<\/u>/g)) {
    const from = line.from + (match.index ?? 0);
    const to = from + match[0].length;

    if (position >= from && position <= to) {
      return { from, to };
    }
  }

  return null;
}

/** Is the position wrapped in an inline `<u>…</u>` on its line? */
function insideUnderline(view: EditorLike, position: number): boolean {
  return underlineRangeAt(view, position) !== null;
}

/** Wraps (or unwraps) the selection in an inline `<u>` pair (Markdown has no underline). */
export function toggleUnderline(view: EditorLike): void {
  const open = "<u>";
  const close = "</u>";
  const { state } = view;
  const selection = state.selection.main;
  const range = underlineRangeAt(view, selection.head);

  if (range && range.from <= selection.from && selection.to <= range.to) {
    const innerFrom = range.from + open.length;
    const innerTo = range.to - close.length;
    const map = (position: number) =>
      Math.min(Math.max(position, innerFrom), innerTo) - open.length;

    view.dispatch({
      changes: [
        { from: range.from, to: innerFrom },
        { from: innerTo, to: range.to },
      ],
      selection: { anchor: map(selection.anchor), head: map(selection.head) },
    });
    view.focus();
    return;
  }

  if (selection.empty) {
    view.dispatch({
      changes: { from: selection.from, insert: `${open}${close}` },
      selection: { anchor: selection.from + open.length },
    });
    view.focus();
    return;
  }

  const text = state.sliceDoc(selection.from, selection.to);

  if (text.startsWith(open) && text.endsWith(close)) {
    view.dispatch({
      changes: {
        from: selection.from,
        to: selection.to,
        insert: text.slice(open.length, text.length - close.length),
      },
      selection: { anchor: selection.from, head: selection.to - open.length - close.length },
    });
    view.focus();
    return;
  }

  view.dispatch({
    changes: { from: selection.from, to: selection.to, insert: `${open}${text}${close}` },
    selection: { anchor: selection.from + open.length, head: selection.to + open.length },
  });
  view.focus();
}

const LINK_PATTERN = /^\[([\s\S]*?)\]\(([\s\S]*)\)$/;

/**
 * Inserts a Markdown link whose label is the selection. When the cursor is
 * already inside a link, the link is unwrapped back to its label instead.
 */
export function insertLink(view: EditorLike): void {
  const { state } = view;
  const selection = state.selection.main;
  const link = findEnclosing(view, ["Link"]);

  if (link) {
    const match = LINK_PATTERN.exec(state.sliceDoc(link.from, link.to));

    if (!match) {
      // Reference and autolink forms cannot be unwrapped safely.
      return;
    }

    const label = match[1];

    view.dispatch({
      changes: { from: link.from, to: link.to, insert: label },
      selection: { anchor: link.from, head: link.from + label.length },
    });
    view.focus();
    return;
  }

  const text = state.sliceDoc(selection.from, selection.to);
  const label = text.length > 0 ? text : "label";

  view.dispatch({
    changes: { from: selection.from, to: selection.to, insert: `[${label}](url)` },
    selection: {
      anchor: selection.from + label.length + 3,
      head: selection.from + label.length + 6,
    },
  });
  view.focus();
}

/** Strips inline formatting markers from the selection (or word under it). */
export function clearFormatting(view: EditorLike): void {
  const markers = ["<u>", "</u>", "***", "___", "**", "__", "~~", "*", "_", "`"];
  const { state } = view;
  const original = state.selection.main;
  let { from, to } = original;

  // With no selection, clear the word under the cursor instead of nothing.
  if (from === to) {
    const line = state.doc.lineAt(from);
    let start = from - line.from;
    let end = to - line.from;

    while (start > 0 && !/\s/.test(line.text[start - 1])) {
      start -= 1;
    }
    while (end < line.text.length && !/\s/.test(line.text[end])) {
      end += 1;
    }

    if (start === end) {
      return;
    }

    from = line.from + start;
    to = line.from + end;
  }

  let text = state.sliceDoc(from, to);

  let before = "";
  while (before !== text) {
    before = text;
    for (const marker of markers) {
      if (text.startsWith(marker)) {
        text = text.slice(marker.length);
      }
      if (text.endsWith(marker)) {
        text = text.slice(0, text.length - marker.length);
      }
    }
  }

  if (text === state.sliceDoc(from, to)) {
    return;
  }

  view.dispatch({
    changes: { from, to, insert: text },
    selection: { anchor: from, head: from + text.length },
  });
  view.focus();
}

/** Reads the formatting marks that contain the cursor's head. */
export function toolbarStateAt(view: EditorLike): ToolbarState {
  const state: ToolbarState = { ...INITIAL_TOOLBAR_STATE };
  let node = syntaxTree(view.state).resolveInner(view.state.selection.main.head, -1);

  while (node) {
    switch (node.name) {
      case "StrongEmphasis":
        state.bold = true;
        break;
      case "Emphasis":
        state.italic = true;
        break;
      case "Strikethrough":
        state.strikethrough = true;
        break;
      case "InlineCode":
        state.code = true;
        break;
      case "Link":
        state.link = true;
        break;
    }

    if (!node.parent) {
      break;
    }
    node = node.parent;
  }

  state.underline = insideUnderline(view, view.state.selection.main.head);
  state.canClear =
    state.bold ||
    state.italic ||
    state.underline ||
    state.strikethrough ||
    state.code ||
    state.link;

  return state;
}

/** Shortcut labels shown in the toolbar tooltips and the documentation. */
export const FORMATTING_SHORTCUTS = {
  bold: "Ctrl+B",
  italic: "Ctrl+I",
  underline: "Ctrl+U",
  strikethrough: "Ctrl+Shift+X",
  code: "Ctrl+E",
  link: "Ctrl+K",
  clear: "Ctrl+\\",
} as const;

const run =
  (action: (view: EditorView) => void): Command =>
  (view) => {
    action(view);
    return true;
  };

/**
 * Local formatting shortcuts.
 *
 * These are bound inside the editor only, so they never collide with the
 * application-wide shortcuts (Ctrl+W, Ctrl+S and friends).
 */
export const formattingKeymap: KeyBinding[] = [
  { key: "Mod-b", run: run((view) => toggleWrap(view, "**")) },
  { key: "Mod-i", run: run((view) => toggleWrap(view, "*")) },
  { key: "Mod-u", run: run(toggleUnderline) },
  { key: "Mod-Shift-x", run: run((view) => toggleWrap(view, "~~")) },
  { key: "Mod-e", run: run((view) => toggleWrap(view, "`")) },
  { key: "Mod-k", run: run(insertLink) },
  { key: "Mod-\\", run: run(clearFormatting) },
];
