import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { EditorState } from "@codemirror/state";
import { describe, expect, it } from "vitest";

import {
  clearFormatting,
  formattingKeymap,
  insertLink,
  toggleUnderline,
  toggleWrap,
  toolbarStateAt,
  type EditorLike,
} from "./toolbar";

function createEditor(doc: string, anchor: number, head = anchor): EditorLike {
  let state = EditorState.create({
    doc,
    selection: { anchor, head },
    extensions: [markdown({ base: markdownLanguage })],
  });

  return {
    get state() {
      return state;
    },
    dispatch(spec) {
      state = state.update(spec).state;
    },
    focus() {
      // The commands only move focus; tests do not need a DOM.
    },
  };
}

function snapshot(editor: EditorLike) {
  const selection = editor.state.selection.main;

  return {
    text: editor.state.doc.toString(),
    from: selection.from,
    to: selection.to,
  };
}

describe("toggleWrap", () => {
  it("toggles bold around a selection on and off", () => {
    const editor = createEditor("test", 0, 4);

    toggleWrap(editor, "**");
    expect(snapshot(editor)).toEqual({ text: "**test**", from: 2, to: 6 });

    toggleWrap(editor, "**");
    expect(snapshot(editor)).toEqual({ text: "test", from: 0, to: 4 });
  });

  it("never stacks markers when pressed repeatedly", () => {
    const editor = createEditor("test", 0, 4);

    for (let press = 0; press < 6; press += 1) {
      toggleWrap(editor, "**");
    }

    expect(editor.state.doc.toString()).toBe("test");
  });

  it("unwraps a selection that sits inside existing bold text", () => {
    const editor = createEditor("say **bold** words", 6, 10);

    toggleWrap(editor, "**");

    expect(snapshot(editor)).toEqual({ text: "say bold words", from: 4, to: 8 });
  });

  it("unwraps when the cursor is inside existing bold text", () => {
    const editor = createEditor("**test**", 4);

    toggleWrap(editor, "**");

    expect(snapshot(editor)).toEqual({ text: "test", from: 2, to: 2 });
  });

  it("inserts an empty pair and removes it again", () => {
    const editor = createEditor("", 0);

    toggleWrap(editor, "**");
    expect(snapshot(editor)).toEqual({ text: "****", from: 2, to: 2 });

    toggleWrap(editor, "**");
    expect(snapshot(editor)).toEqual({ text: "", from: 0, to: 0 });
  });

  it("honours the delimiters the parser found", () => {
    const editor = createEditor("a _word_ b", 3, 7);

    toggleWrap(editor, "*");

    expect(editor.state.doc.toString()).toBe("a word b");
  });

  it("toggles strikethrough and inline code", () => {
    const strike = createEditor("~~gone~~", 4);
    toggleWrap(strike, "~~");
    expect(strike.state.doc.toString()).toBe("gone");

    const code = createEditor("`code`", 2);
    toggleWrap(code, "`");
    expect(code.state.doc.toString()).toBe("code");
  });

  it("does not strip a star from bold when italic is toggled", () => {
    const editor = createEditor("**test**", 2, 6);

    toggleWrap(editor, "*");

    expect(editor.state.doc.toString()).toBe("***test***");
  });
});

describe("toggleUnderline", () => {
  it("wraps and unwraps a selection", () => {
    const editor = createEditor("under", 0, 5);

    toggleUnderline(editor);
    expect(snapshot(editor)).toEqual({ text: "<u>under</u>", from: 3, to: 8 });

    toggleUnderline(editor);
    expect(snapshot(editor)).toEqual({ text: "under", from: 0, to: 5 });
  });

  it("unwraps when the cursor is inside the tags", () => {
    const editor = createEditor("<u>under</u>", 5);

    toggleUnderline(editor);

    expect(snapshot(editor)).toEqual({ text: "under", from: 2, to: 2 });
  });

  it("inserts and removes an empty pair", () => {
    const editor = createEditor("", 0);

    toggleUnderline(editor);
    expect(snapshot(editor)).toEqual({ text: "<u></u>", from: 3, to: 3 });

    toggleUnderline(editor);
    expect(editor.state.doc.toString()).toBe("");
  });
});

describe("insertLink", () => {
  it("wraps the selection and unwraps when pressed again", () => {
    const editor = createEditor("label", 0, 5);

    insertLink(editor);
    expect(snapshot(editor)).toEqual({ text: "[label](url)", from: 8, to: 11 });

    insertLink(editor);
    expect(snapshot(editor)).toEqual({ text: "label", from: 0, to: 5 });
  });
});

describe("clearFormatting", () => {
  it("removes the markers around a selection", () => {
    const editor = createEditor("**bold**", 0, 8);

    clearFormatting(editor);

    expect(snapshot(editor)).toEqual({ text: "bold", from: 0, to: 4 });
  });
});

describe("toolbarStateAt", () => {
  it("reports the marks around the cursor", () => {
    const bold = createEditor("a **bold** b", 5);
    expect(toolbarStateAt(bold)).toMatchObject({ bold: true, canClear: true, italic: false });

    const underline = createEditor("<u>under</u>", 4);
    expect(toolbarStateAt(underline)).toMatchObject({ underline: true, canClear: true });

    const plain = createEditor("plain text", 2);
    expect(toolbarStateAt(plain)).toMatchObject({ canClear: false });
  });
});

describe("formattingKeymap", () => {
  it("binds the documented shortcuts", () => {
    expect(formattingKeymap.map((binding) => binding.key)).toEqual([
      "Mod-b",
      "Mod-i",
      "Mod-u",
      "Mod-Shift-x",
      "Mod-e",
      "Mod-k",
      "Mod-\\",
    ]);
  });
});
