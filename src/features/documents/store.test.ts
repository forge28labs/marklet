import { beforeEach, describe, expect, it, vi } from "vitest";

import { closeWindow } from "../../lib/window";
import { readMarkdownFile, saveMarkdownFile } from "./bridge";
import { useDocumentsStore } from "./store";

vi.mock("../../lib/window", () => ({ closeWindow: vi.fn() }));

vi.mock("./bridge", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./bridge")>();

  return {
    ...actual,
    pickSaveMarkdownPath: vi.fn(async () => null),
    readMarkdownFile: vi.fn(async () => {
      throw new Error("not mocked");
    }),
    saveMarkdownFile: vi.fn(async () => undefined),
  };
});

function resetStore() {
  useDocumentsStore.setState({
    documents: [],
    activeId: null,
    cursors: {},
    recents: [],
    pendingClose: null,
    pendingCloseBusy: false,
    exitAfterClose: false,
    openError: null,
  });
}

function fileDoc(id: string, content: string, dirty: boolean) {
  return {
    id,
    name: `${id}.md`,
    path: `C:/notes/${id}.md`,
    content,
    dirty,
    mode: "split" as const,
    conflict: false,
    diskChanged: false,
    fileMissing: false,
    goal: null,
  };
}

function sampleDoc() {
  useDocumentsStore.getState().openSampleDocument();
  const document = useDocumentsStore.getState().documents[0];
  if (!document) {
    throw new Error("the sample document should be open");
  }

  return document;
}

beforeEach(() => {
  resetStore();
  vi.clearAllMocks();
});

describe("the documents store", () => {
  it("opens the sample document once and activates it", () => {
    const store = useDocumentsStore.getState();
    store.openSampleDocument();
    const first = useDocumentsStore.getState();
    const documentId = first.documents[0]?.id;
    expect(first.documents).toHaveLength(1);
    expect(first.activeId).toBe(documentId);

    first.openSampleDocument();
    const second = useDocumentsStore.getState();
    expect(second.documents).toHaveLength(1);
    expect(second.activeId).toBe(documentId);
  });

  it("rejects paths that are not Markdown files", async () => {
    await useDocumentsStore.getState().openPath("C:/notes/readme.txt");

    expect(useDocumentsStore.getState().documents).toHaveLength(0);
    expect(useDocumentsStore.getState().openError).toContain("Markdown");
  });

  it("marks a document dirty when its content changes", () => {
    const document = sampleDoc();
    useDocumentsStore.getState().setContent(document.id, "changed");

    const updated = useDocumentsStore.getState().documents[0];
    expect(updated.dirty).toBe(true);
    expect(updated.content).toBe("changed");
  });

  it("closes a clean document immediately and asks about dirty ones", () => {
    const store = useDocumentsStore.getState();
    store.openSampleDocument();
    const document = useDocumentsStore.getState().documents[0];

    store.requestClose(document.id);
    expect(useDocumentsStore.getState().documents).toHaveLength(0);
    expect(useDocumentsStore.getState().pendingClose).toBeNull();

    useDocumentsStore.getState().openSampleDocument();
    const dirty = useDocumentsStore.getState().documents[0];
    useDocumentsStore.getState().setContent(dirty.id, "edited");

    useDocumentsStore.getState().requestClose(dirty.id);
    expect(useDocumentsStore.getState().documents).toHaveLength(1);
    expect(useDocumentsStore.getState().pendingClose).toEqual({
      kind: "one",
      id: dirty.id,
    });

    useDocumentsStore.getState().resolvePendingClose("cancel");
    expect(useDocumentsStore.getState().pendingClose).toBeNull();
    expect(useDocumentsStore.getState().documents).toHaveLength(1);

    useDocumentsStore.getState().requestClose(dirty.id);
    useDocumentsStore.getState().resolvePendingClose("discard");
    expect(useDocumentsStore.getState().documents).toHaveLength(0);
  });

  it("close all cycles through each dirty document", async () => {
    useDocumentsStore.getState().openSampleDocument();
    const first = useDocumentsStore.getState().documents[0];
    useDocumentsStore.getState().newDocument();
    const second = useDocumentsStore.getState().documents[1];

    useDocumentsStore.getState().setContent(first.id, "first edits");
    useDocumentsStore.getState().setContent(second.id, "second edits");

    useDocumentsStore.getState().requestCloseAll();
    expect(useDocumentsStore.getState().pendingClose).toEqual({
      kind: "all",
      id: first.id,
    });

    // Discarding the first advances to the second.
    useDocumentsStore.getState().resolvePendingClose("discard");
    expect(useDocumentsStore.getState().pendingClose).toEqual({
      kind: "all",
      id: second.id,
    });

    // Cancelling stops the cycle; the first document is already gone and the
    // second keeps its unsaved changes.
    useDocumentsStore.getState().resolvePendingClose("cancel");
    expect(useDocumentsStore.getState().pendingClose).toBeNull();
    expect(useDocumentsStore.getState().documents.map((document) => document.id)).toEqual([
      second.id,
    ]);

    // Restarting the cycle and discarding the last finishes the close-all.
    useDocumentsStore.getState().requestCloseAll();
    useDocumentsStore.getState().resolvePendingClose("discard");
    expect(useDocumentsStore.getState().pendingClose).toBeNull();
    expect(useDocumentsStore.getState().documents).toHaveLength(0);
  });

  it("close all with saving keeps the cycle going after the write", async () => {
    useDocumentsStore.getState().openSampleDocument();
    const document = useDocumentsStore.getState().documents[0];
    useDocumentsStore.getState().setContent(document.id, "edited");

    useDocumentsStore.getState().requestCloseAll();
    await useDocumentsStore.getState().resolvePendingClose("save");

    // The sample document has no path, so the save needs a Save As dialog;
    // it stays dirty and the dialog stays on it rather than discarding.
    expect(useDocumentsStore.getState().pendingClose).toEqual({
      kind: "all",
      id: document.id,
    });
    expect(useDocumentsStore.getState().documents).toHaveLength(1);
  });

  it("close all saves each dirty document before closing", async () => {
    useDocumentsStore.setState({
      documents: [fileDoc("a", "alpha", true), fileDoc("b", "beta", true)],
      activeId: "a",
    });

    useDocumentsStore.getState().requestCloseAll();
    await useDocumentsStore.getState().resolvePendingClose("save");

    expect(saveMarkdownFile).toHaveBeenCalledWith("C:/notes/a.md", "alpha");
    expect(
      useDocumentsStore.getState().documents.find((document) => document.id === "a")?.dirty,
    ).toBe(false);
    expect(useDocumentsStore.getState().pendingClose).toEqual({ kind: "all", id: "b" });

    await useDocumentsStore.getState().resolvePendingClose("save");

    expect(saveMarkdownFile).toHaveBeenCalledWith("C:/notes/b.md", "beta");
    expect(useDocumentsStore.getState().documents).toHaveLength(0);
    expect(useDocumentsStore.getState().pendingClose).toBeNull();
  });

  it("closing one tab only asks about that tab", () => {
    useDocumentsStore.setState({
      documents: [fileDoc("a", "alpha", true), fileDoc("b", "beta", true)],
      activeId: "b",
    });

    useDocumentsStore.getState().requestClose("a");
    expect(useDocumentsStore.getState().pendingClose).toEqual({ kind: "one", id: "a" });

    useDocumentsStore.getState().resolvePendingClose("discard");
    expect(useDocumentsStore.getState().documents.map((document) => document.id)).toEqual(["b"]);
    expect(useDocumentsStore.getState().pendingClose).toBeNull();
  });

  it("exiting closes immediately when every document is saved", () => {
    useDocumentsStore.setState({
      documents: [fileDoc("a", "alpha", false)],
      activeId: "a",
    });

    useDocumentsStore.getState().requestExit();

    expect(closeWindow).toHaveBeenCalledTimes(1);
    expect(useDocumentsStore.getState().pendingClose).toBeNull();
    expect(useDocumentsStore.getState().exitAfterClose).toBe(false);
  });

  it("exiting cycles through dirty documents before closing the window", () => {
    useDocumentsStore.setState({
      documents: [fileDoc("a", "alpha", true), fileDoc("b", "beta", true)],
      activeId: "a",
    });

    useDocumentsStore.getState().requestExit();
    expect(useDocumentsStore.getState().pendingClose).toEqual({ kind: "all", id: "a" });
    expect(useDocumentsStore.getState().exitAfterClose).toBe(true);

    // Discarding the first advances to the second without closing the window.
    useDocumentsStore.getState().resolvePendingClose("discard");
    expect(useDocumentsStore.getState().pendingClose).toEqual({ kind: "all", id: "b" });
    expect(closeWindow).not.toHaveBeenCalled();

    // Discarding the last finishes the cycle and closes the window.
    useDocumentsStore.getState().resolvePendingClose("discard");
    expect(closeWindow).toHaveBeenCalledTimes(1);
    expect(useDocumentsStore.getState().documents).toHaveLength(0);
    expect(useDocumentsStore.getState().exitAfterClose).toBe(false);
  });

  it("cancelling an exit keeps the window and every document open", () => {
    useDocumentsStore.setState({
      documents: [fileDoc("a", "alpha", true), fileDoc("b", "beta", true)],
      activeId: "a",
    });

    useDocumentsStore.getState().requestExit();
    useDocumentsStore.getState().resolvePendingClose("cancel");

    expect(useDocumentsStore.getState().pendingClose).toBeNull();
    expect(useDocumentsStore.getState().exitAfterClose).toBe(false);
    expect(useDocumentsStore.getState().documents).toHaveLength(2);
    expect(closeWindow).not.toHaveBeenCalled();
  });

  it("ignores a second answer while a save is still running", async () => {
    useDocumentsStore.setState({
      documents: [fileDoc("a", "alpha", true), fileDoc("b", "beta", true)],
      activeId: "a",
    });

    let finishSave: (() => void) | undefined;
    vi.mocked(saveMarkdownFile).mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finishSave = resolve;
        }),
    );

    useDocumentsStore.getState().requestCloseAll();
    void useDocumentsStore.getState().resolvePendingClose("save");
    useDocumentsStore.getState().resolvePendingClose("discard");

    expect(useDocumentsStore.getState().pendingClose).toEqual({ kind: "all", id: "a" });
    expect(useDocumentsStore.getState().pendingCloseBusy).toBe(true);

    finishSave?.();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(useDocumentsStore.getState().pendingClose).toEqual({ kind: "all", id: "b" });
    expect(saveMarkdownFile).toHaveBeenCalledTimes(1);
  });

  it("activating another document keeps every document in place", () => {
    const store = useDocumentsStore.getState();
    store.openSampleDocument();
    const first = useDocumentsStore.getState().documents[0];
    useDocumentsStore.setState({
      documents: [
        ...useDocumentsStore.getState().documents,
        {
          id: "second",
          name: "second.md",
          path: "C:/notes/second.md",
          content: "# Second",
          dirty: false,
          mode: "preview",
          conflict: false,
          diskChanged: false,
          fileMissing: false,
          goal: null,
        },
      ],
      activeId: "second",
    });

    useDocumentsStore.getState().setMode("edit");
    expect(useDocumentsStore.getState().documents.find((d) => d.id === "second")?.mode).toBe(
      "edit",
    );
    // The first document keeps its own mode.
    expect(useDocumentsStore.getState().documents.find((d) => d.id === first.id)?.mode).toBe(
      "split",
    );

    useDocumentsStore.getState().activate(first.id);
    expect(useDocumentsStore.getState().activeId).toBe(first.id);
    expect(useDocumentsStore.getState().documents).toHaveLength(2);
  });

  it("closes the active document and activates a neighbour", () => {
    useDocumentsStore.setState({
      documents: [
        {
          id: "a",
          name: "a.md",
          path: "C:/a.md",
          content: "a",
          dirty: false,
          mode: "split",
          conflict: false,
          diskChanged: false,
          fileMissing: false,
          goal: null,
        },
        {
          id: "b",
          name: "b.md",
          path: "C:/b.md",
          content: "b",
          dirty: false,
          mode: "split",
          conflict: false,
          diskChanged: false,
          fileMissing: false,
          goal: null,
        },
        {
          id: "c",
          name: "c.md",
          path: "C:/c.md",
          content: "c",
          dirty: false,
          mode: "split",
          conflict: false,
          diskChanged: false,
          fileMissing: false,
          goal: null,
        },
      ],
      activeId: "b",
    });

    useDocumentsStore.getState().requestClose("b");
    expect(useDocumentsStore.getState().activeId).toBe("c");
    expect(useDocumentsStore.getState().documents.map((document) => document.id)).toEqual([
      "a",
      "c",
    ]);
  });
});

describe("external change handling", () => {
  function makeFileDoc(content: string, dirty: boolean) {
    useDocumentsStore.setState({
      documents: [
        {
          id: "disk-doc",
          name: "watched.md",
          path: "C:/notes/watched.md",
          content,
          dirty,
          mode: "split",
          conflict: false,
          diskChanged: false,
          fileMissing: false,
          goal: null,
        },
      ],
      activeId: "disk-doc",
    });
  }

  it("flags a manual-reload notice when auto reload is off", async () => {
    makeFileDoc("original", false);

    await useDocumentsStore.getState().handleExternalChange("C:/notes/watched.md", false);

    const document = useDocumentsStore.getState().documents[0];
    expect(document.diskChanged).toBe(true);
    expect(document.conflict).toBe(false);
    expect(document.fileMissing).toBe(false);
  });

  it("never overwrites local edits, regardless of the preference", async () => {
    makeFileDoc("my edits", true);

    await useDocumentsStore.getState().handleExternalChange("C:/notes/watched.md", true);

    const document = useDocumentsStore.getState().documents[0];
    expect(document.conflict).toBe(true);
    expect(document.content).toBe("my edits");
    expect(document.dirty).toBe(true);

    useDocumentsStore.getState().keepLocalChanges("disk-doc");
    expect(useDocumentsStore.getState().documents[0].conflict).toBe(false);
    expect(useDocumentsStore.getState().documents[0].dirty).toBe(true);
  });

  it("ignores changes for documents that are not open", async () => {
    makeFileDoc("original", false);

    await useDocumentsStore.getState().handleExternalChange("C:/notes/other.md", true);

    expect(useDocumentsStore.getState().documents[0].diskChanged).toBe(false);
  });
});

describe("saving documents", () => {
  it("keeps a document untouched when the save dialog is cancelled", async () => {
    useDocumentsStore.getState().openSampleDocument();
    const document = useDocumentsStore.getState().documents[0];
    useDocumentsStore.getState().setContent(document.id, "edited");

    // Outside the desktop app the save dialog is unavailable and resolves to
    // no path, which must be treated as a cancelled save.
    await useDocumentsStore.getState().saveDocument(document.id);

    const after = useDocumentsStore.getState().documents[0];
    expect(after.dirty).toBe(true);
    expect(after.content).toBe("edited");
    expect(useDocumentsStore.getState().openError).toBeNull();
  });

  it("ignores save requests for unknown documents", async () => {
    await useDocumentsStore.getState().saveDocument("does-not-exist");
    await useDocumentsStore.getState().saveDocumentAs("does-not-exist");

    expect(useDocumentsStore.getState().documents).toHaveLength(0);
    expect(useDocumentsStore.getState().openError).toBeNull();
  });
});

describe("writing goals", () => {
  it("sets and clears the goal of the given document", () => {
    useDocumentsStore.getState().openSampleDocument();
    const document = useDocumentsStore.getState().documents[0];

    useDocumentsStore.getState().setGoal(document.id, { metric: "words", target: 750 });
    expect(useDocumentsStore.getState().documents[0].goal).toEqual({
      metric: "words",
      target: 750,
    });

    useDocumentsStore.getState().setGoal(document.id, null);
    expect(useDocumentsStore.getState().documents[0].goal).toBeNull();
  });

  it("restores a goal with a restored session tab", async () => {
    vi.mocked(readMarkdownFile).mockResolvedValue({
      path: "C:/notes/goal.md",
      name: "goal.md",
      content: "words",
    });

    await useDocumentsStore.getState().restoreSession(
      [
        {
          path: "C:/notes/goal.md",
          mode: "split",
          goal: { metric: "words", target: 500 },
          draft: null,
        },
      ],
      [],
    );

    expect(useDocumentsStore.getState().documents[0].goal).toEqual({
      metric: "words",
      target: 500,
    });
  });

  it("restores unsaved draft content as a dirty document", async () => {
    vi.mocked(readMarkdownFile).mockResolvedValue({
      path: "C:/notes/draft.md",
      name: "draft.md",
      content: "saved text",
    });

    await useDocumentsStore
      .getState()
      .restoreSession(
        [{ path: "C:/notes/draft.md", mode: "split", goal: null, draft: "unsaved text" }],
        [],
      );

    const document = useDocumentsStore.getState().documents[0];
    expect(document.content).toBe("unsaved text");
    expect(document.dirty).toBe(true);
  });
});
