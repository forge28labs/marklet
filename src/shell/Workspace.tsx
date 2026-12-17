import {
  File02Icon,
  InformationCircleIcon,
  KeyboardIcon,
  Moon02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EditorView } from "@codemirror/view";

import { AppMark } from "../components/AppMark";
import { documentNameFromPath, type MarkdownDocument } from "../features/documents/model";
import { importImageFile, writeImageFile } from "../features/documents/bridge";
import { useDocumentsStore } from "../features/documents/store";
import { Editor } from "../features/editor/Editor";
import {
  InsertImageDialog,
  type DroppedImageFile,
  type ImageInsertInput,
} from "../features/editor/InsertImageDialog";
import {
  altTextFromFileName,
  hasImageExtension,
  imageFileExtension,
  insertImageReference,
} from "../features/editor/images";
import { buildOutline, findActivePath, type OutlineNode } from "../features/outline/outline";
import { OutlinePanel } from "../features/outline/OutlinePanel";
import { Preview } from "../features/preview/Preview";
import { usePreferencesStore } from "../features/preferences/store";
import { useDebouncedValue } from "../lib/useDebouncedValue";
import { SplitView } from "./SplitView";
import { useScrollSync } from "./useScrollSync";
import styles from "./Workspace.module.css";

const PREVIEW_DEBOUNCE_MS = 120;
const WELCOME_RECENT_LIMIT = 5;

interface WorkspaceProps {
  onOpenFile: () => void;
  onOpenPreferences: () => void;
  onOpenAbout: () => void;
}

function Keys({ keys }: { keys: string[] }) {
  return (
    <span className={styles.keys}>
      {keys.map((key) => (
        <kbd className={styles.kbd} key={key}>
          {key}
        </kbd>
      ))}
    </span>
  );
}

export function Workspace({ onOpenFile, onOpenPreferences, onOpenAbout }: WorkspaceProps) {
  const documents = useDocumentsStore((state) => state.documents);
  const activeId = useDocumentsStore((state) => state.activeId);

  return (
    <main className={styles.workspace}>
      {documents.map((document) => (
        <div
          aria-hidden={document.id !== activeId}
          className={`${styles.documentPane} ${
            document.id === activeId ? "" : styles.documentPaneHidden
          }`}
          key={document.id}
        >
          <DocumentView document={document} />
        </div>
      ))}

      {documents.length === 0 ? (
        <div className={styles.welcomeHost}>
          <Welcome
            onOpenAbout={onOpenAbout}
            onOpenFile={onOpenFile}
            onOpenPreferences={onOpenPreferences}
          />
        </div>
      ) : null}
    </main>
  );
}

/**
 * One document's editor and preview.
 *
 * Every open document keeps its own panes mounted, so switching tabs preserves
 * the editor contents, undo history, cursor and scroll position.
 */
function DocumentView({ document }: { document: MarkdownDocument }) {
  const reloadFromDisk = useDocumentsStore((state) => state.reloadFromDisk);
  const keepLocalChanges = useDocumentsStore((state) => state.keepLocalChanges);
  const requestReload = useDocumentsStore((state) => state.requestReload);
  const setContent = useDocumentsStore((state) => state.setContent);
  const setCursor = useDocumentsStore((state) => state.setCursor);

  const typography = usePreferencesStore((state) => state.preferences.typography);
  const imagesDirectory = usePreferencesStore((state) => state.preferences.images.directory);
  const activeId = useDocumentsStore((state) => state.activeId);
  const pendingImageDrop = useDocumentsStore((state) => state.pendingImageDrop);
  const setPendingImageDrop = useDocumentsStore((state) => state.setPendingImageDrop);
  const showOutline = usePreferencesStore((state) => state.preferences.layout.showOutline);
  const splitRatio = usePreferencesStore((state) => state.preferences.layout.splitRatio);
  const setSplitRatio = usePreferencesStore((state) => state.setSplitRatio);

  // The preview catches up shortly after typing stops, so the editor stays
  // responsive even in larger documents.
  const previewMarkdown = useDebouncedValue(document.content, PREVIEW_DEBOUNCE_MS);

  const editorViewRef = useRef<EditorView | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);

  // The outline follows the document as it changes and highlights the section
  // the caret sits in.
  const outline = useMemo(() => buildOutline(document.content), [document.content]);
  const cursorLine = useDocumentsStore((state) => state.cursors[document.id]?.line ?? 1);
  const activePath = useMemo(
    () => findActivePath(outline, cursorLine).map((node) => node.id),
    [outline, cursorLine],
  );

  const goToHeading = useCallback((node: OutlineNode) => {
    const view = editorViewRef.current;

    if (view) {
      const line = view.state.doc.line(node.line);
      view.dispatch({
        selection: { anchor: line.from },
        effects: EditorView.scrollIntoView(line.from, { y: "center" }),
      });
      view.focus();
    }

    const container = previewRef.current;

    if (container) {
      const block = container.querySelector<HTMLElement>(`[data-line="${node.line}"]`);

      if (block) {
        const containerRect = container.getBoundingClientRect();
        container.scrollTop = Math.max(
          0,
          block.getBoundingClientRect().top - containerRect.top + container.scrollTop - 12,
        );
      }
    }
  }, []);

  // --- Image insertion -----------------------------------------------------

  const [insertImageOpen, setInsertImageOpen] = useState(false);
  const [dialogDrop, setDialogDrop] = useState<DroppedImageFile | null>(null);

  const reportImageError = useCallback((message: string) => {
    useDocumentsStore.setState({ openError: message });
  }, []);

  const openInsertImageDialog = useCallback(() => {
    setDialogDrop(null);
    setInsertImageOpen(true);
  }, []);

  const insertAtCaret = useCallback((reference: string) => {
    const view = editorViewRef.current;

    if (view) {
      insertImageReference(view, reference);
    }
  }, []);

  const closeInsertImageDialog = useCallback(() => {
    setDialogDrop(null);
    setInsertImageOpen(false);
  }, []);

  const consumeDialogDrop = useCallback(() => setDialogDrop(null), []);

  const handleInsertImage = useCallback(
    async (input: ImageInsertInput) => {
      if (input.kind === "url" || input.kind === "base64") {
        const source = input.kind === "url" ? input.url : input.dataUri;
        insertAtCaret(`![${input.alt}](${source})`);
        closeInsertImageDialog();
        return;
      }

      if (input.kind === "path") {
        if (document.path === null) {
          throw new Error("Save the document before adding images.");
        }

        const imported = await importImageFile(input.sourcePath, document.path, imagesDirectory);
        insertAtCaret(`![${input.alt}](${imported.relativePath})`);
        closeInsertImageDialog();
        return;
      }

      if (document.path === null) {
        throw new Error("Save the document before adding images.");
      }

      const bytes = new Uint8Array(await input.file.arrayBuffer());
      const extension = imageFileExtension(input.file);
      const name = hasImageExtension(input.file.name) ? input.file.name : `image.${extension}`;
      const imported = await writeImageFile(document.path, name, imagesDirectory, bytes);

      insertAtCaret(`![${input.alt}](${imported.relativePath})`);
      closeInsertImageDialog();
    },
    [closeInsertImageDialog, document.path, imagesDirectory, insertAtCaret],
  );

  const handlePasteImages = useCallback(
    (files: File[]) => {
      if (document.path === null) {
        reportImageError("Save the document before adding images.");
        return;
      }

      const path = document.path;

      void (async () => {
        for (const file of files) {
          try {
            const bytes = new Uint8Array(await file.arrayBuffer());
            const extension = imageFileExtension(file);
            const name = hasImageExtension(file.name) ? file.name : `pasted-image.${extension}`;
            const imported = await writeImageFile(path, name, imagesDirectory, bytes);

            insertAtCaret(`![${altTextFromFileName(imported.fileName)}](${imported.relativePath})`);
          } catch (error) {
            reportImageError(error instanceof Error ? error.message : String(error));
            break;
          }
        }
      })();
    },
    [document.path, imagesDirectory, insertAtCaret, reportImageError],
  );

  // Images dropped on the window land in the active document — or in the
  // insert dialog when it is open.
  useEffect(() => {
    if (pendingImageDrop === null || document.id !== activeId) {
      return;
    }

    const paths = pendingImageDrop;
    setPendingImageDrop(null);

    if (insertImageOpen) {
      const sourcePath = paths[0];

      if (sourcePath !== undefined) {
        // Deferred so the state update does not run synchronously inside the
        // store-subscription effect.
        queueMicrotask(() =>
          setDialogDrop({
            fileName: sourcePath.split(/[\\/]/).pop() ?? "image",
            sourcePath,
          }),
        );
      }

      return;
    }

    if (document.path === null) {
      reportImageError("Save the document before adding images.");
      return;
    }

    const path = document.path;

    void (async () => {
      for (const sourcePath of paths) {
        try {
          const imported = await importImageFile(sourcePath, path, imagesDirectory);

          insertAtCaret(`![${altTextFromFileName(imported.fileName)}](${imported.relativePath})`);
        } catch (error) {
          reportImageError(error instanceof Error ? error.message : String(error));
          break;
        }
      }
    })();
  }, [
    activeId,
    document.id,
    document.path,
    imagesDirectory,
    insertAtCaret,
    insertImageOpen,
    pendingImageDrop,
    reportImageError,
    setPendingImageDrop,
  ]);

  // --- End image insertion --------------------------------------------------

  // Scroll-sync only matters when both panes are visible.
  useScrollSync(editorViewRef, previewRef, document.mode === "split");

  // The preview's content (and therefore its scroll mapping) changes while
  // the user types; re-align the two panes after it settles.
  useEffect(() => {
    const view = editorViewRef.current;
    const container = previewRef.current;

    if (document.mode !== "split" || !view || !container) {
      return;
    }

    const block = view.lineBlockAtHeight(view.scrollDOM.scrollTop + view.documentTop);
    const line = view.state.doc.lineAt(block.from).number;
    const blocks = container.querySelectorAll<HTMLElement>("[data-line]");
    let target: HTMLElement | null = null;

    for (const candidate of blocks) {
      if (Number(candidate.dataset.line) <= line) {
        target = candidate;
      } else {
        break;
      }
    }

    if (target) {
      const containerRect = container.getBoundingClientRect();
      container.scrollTop =
        target.getBoundingClientRect().top - containerRect.top + container.scrollTop;
    }
  }, [previewMarkdown, document.mode]);

  return (
    <div className={styles.documentColumn}>
      {insertImageOpen ? (
        <InsertImageDialog
          canStoreImages={document.path !== null}
          directory={imagesDirectory}
          droppedFile={dialogDrop}
          onClose={closeInsertImageDialog}
          onDropConsumed={consumeDialogDrop}
          onSubmit={handleInsertImage}
          open
        />
      ) : null}
      {document.conflict ? (
        <div className={styles.banner} role="alert">
          <span className={styles.bannerText}>
            {document.name} changed on disk while you were editing.
          </span>
          <div className={styles.bannerActions}>
            <button
              className={styles.bannerButton}
              onClick={() => void reloadFromDisk(document.id)}
              type="button"
            >
              Reload from Disk
            </button>
            <button
              className={styles.bannerButton}
              onClick={() => keepLocalChanges(document.id)}
              type="button"
            >
              Keep My Changes
            </button>
          </div>
        </div>
      ) : document.fileMissing ? (
        <div className={styles.banner} role="status">
          <span className={styles.bannerText}>
            {document.name} no longer exists on disk. Your edits are kept in Marklet.
          </span>
          <div className={styles.bannerActions}>
            <button
              className={styles.bannerButton}
              onClick={() => void reloadFromDisk(document.id)}
              type="button"
            >
              Try Again
            </button>
          </div>
        </div>
      ) : document.diskChanged ? (
        <div className={styles.banner} role="status">
          <span className={styles.bannerText}>{document.name} changed on disk.</span>
          <div className={styles.bannerActions}>
            <button
              className={styles.bannerButton}
              onClick={() => void requestReload(document.id)}
              type="button"
            >
              Reload
            </button>
          </div>
        </div>
      ) : null}

      <div className={styles.bodyRow}>
        <OutlinePanel
          activePath={activePath}
          collapsed={!showOutline}
          nodes={outline}
          onSelect={goToHeading}
        />
        <SplitView
          editor={
            <Editor
              fontFamily={typography.editorFontFamily}
              fontSize={typography.editorFontSize}
              lineHeight={typography.editorLineHeight}
              tabSize={typography.editorTabSize}
              wordWrap={typography.editorWordWrap}
              lineNumbers={typography.editorLineNumbers}
              activeLine={typography.editorActiveLine}
              outlineVisible={showOutline}
              onToggleOutline={() => usePreferencesStore.getState().setShowOutline(!showOutline)}
              onChange={(content) => setContent(document.id, content)}
              onCursorChange={(position) => setCursor(document.id, position)}
              onViewReady={(view) => {
                editorViewRef.current = view;
              }}
              onInsertImage={openInsertImageDialog}
              onPasteImages={handlePasteImages}
              value={document.content}
            />
          }
          mode={document.mode}
          onRatioChange={setSplitRatio}
          preview={
            <Preview
              contentWidth={typography.previewContentWidth}
              fontFamily={typography.previewFontFamily}
              fontSize={typography.previewFontSize}
              headingScale={typography.previewHeadingScale}
              lineHeight={typography.previewLineHeight}
              linkColor={typography.previewLinkColor}
              backgroundColor={typography.previewBackgroundColor}
              foregroundColor={typography.previewForegroundColor}
              codeBlockStyle={typography.previewCodeBlockStyle}
              documentPath={document.path}
              markdown={previewMarkdown}
              scrollRef={previewRef}
              theme={typography.previewTheme}
            />
          }
          ratio={splitRatio}
        />
      </div>
    </div>
  );
}

function Welcome({
  onOpenFile,
  onOpenPreferences,
  onOpenAbout,
}: {
  onOpenFile: () => void;
  onOpenPreferences: () => void;
  onOpenAbout: () => void;
}) {
  const recents = useDocumentsStore((state) => state.recents);
  const openPath = useDocumentsStore((state) => state.openPath);
  const toggleTheme = usePreferencesStore((state) => state.toggleTheme);
  const recentFiles = recents.slice(0, WELCOME_RECENT_LIMIT);

  return (
    <section className={styles.welcome}>
      <div className={styles.identity}>
        <AppMark className={styles.mark} size={46} />
        <div className={styles.identityText}>
          <h1 className={styles.title}>Marklet</h1>
          <p className={styles.tagline}>A focused Markdown editor for Windows.</p>
        </div>
      </div>

      <div className={styles.empty}>
        {recentFiles.length > 0 ? (
          <>
            <p className={styles.emptyLabel}>Recent files</p>
            <div className={styles.recentList}>
              {recentFiles.map((path) => (
                <button
                  className={styles.recentItem}
                  key={path}
                  onClick={() => void openPath(path)}
                  title={path}
                  type="button"
                >
                  <span className={styles.recentIcon}>
                    <HugeiconsIcon icon={File02Icon} size={15} strokeWidth={1.6} />
                  </span>
                  <span className={styles.recentText}>
                    <span className={styles.recentName}>{documentNameFromPath(path)}</span>
                    <span className={styles.recentPath}>{path}</span>
                  </span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <p className={styles.emptyLabel}>No document open</p>
            <p className={styles.emptyText}>
              Open a Markdown file with Ctrl+O, or drop one onto the window.
            </p>
          </>
        )}

        <button className={styles.openButton} onClick={onOpenFile} type="button">
          Open a file…
        </button>
      </div>

      <div aria-label="Keyboard shortcuts" className={styles.shortcuts}>
        <button className={styles.shortcutRow} onClick={onOpenFile} type="button">
          <span className={styles.shortcutIcon}>
            <HugeiconsIcon icon={KeyboardIcon} size={14} strokeWidth={1.6} />
          </span>
          <span className={styles.shortcutLabel}>Open a file</span>
          <Keys keys={["Ctrl", "O"]} />
        </button>
        <button className={styles.shortcutRow} onClick={onOpenPreferences} type="button">
          <span className={styles.shortcutIcon}>
            <HugeiconsIcon icon={KeyboardIcon} size={14} strokeWidth={1.6} />
          </span>
          <span className={styles.shortcutLabel}>Preferences</span>
          <Keys keys={["Ctrl", ","]} />
        </button>
        <button className={styles.shortcutRow} onClick={toggleTheme} type="button">
          <span className={styles.shortcutIcon}>
            <HugeiconsIcon icon={Moon02Icon} size={14} strokeWidth={1.6} />
          </span>
          <span className={styles.shortcutLabel}>Toggle theme</span>
          <Keys keys={["Ctrl", "Shift", "L"]} />
        </button>
        <button className={styles.shortcutRow} onClick={onOpenAbout} type="button">
          <span className={styles.shortcutIcon}>
            <HugeiconsIcon icon={InformationCircleIcon} size={14} strokeWidth={1.6} />
          </span>
          <span className={styles.shortcutLabel}>About Marklet</span>
          <Keys keys={["F1"]} />
        </button>
      </div>
    </section>
  );
}
