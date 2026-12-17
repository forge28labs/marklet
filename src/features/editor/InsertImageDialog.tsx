import { useEffect, useRef, useState } from "react";

import { Modal } from "../../components/Modal";
import { altTextFromFileName, isSupportedImageFile, normalizeBase64Image } from "./images";
import styles from "./InsertImageDialog.module.css";

export type ImageInsertInput =
  | { kind: "file"; file: File; alt: string }
  | { kind: "path"; sourcePath: string; fileName: string; alt: string }
  | { kind: "url"; url: string; alt: string }
  | { kind: "base64"; dataUri: string; alt: string };

/** An image file dropped on the window while the dialog was open. */
export interface DroppedImageFile {
  fileName: string;
  sourcePath: string;
}

interface InsertImageDialogProps {
  open: boolean;
  /** Local files and base64 need a saved document to live next to. */
  canStoreImages: boolean;
  /** Folder (relative to the document) stored images are copied into. */
  directory: string;
  droppedFile: DroppedImageFile | null;
  onDropConsumed: () => void;
  onSubmit: (input: ImageInsertInput) => Promise<void>;
  onClose: () => void;
}

const TABS = [
  { id: "file", label: "File" },
  { id: "url", label: "URL" },
  { id: "base64", label: "Base64" },
] as const;

type TabId = (typeof TABS)[number]["id"];

type FileChoice =
  { kind: "file"; file: File } | { kind: "path"; fileName: string; sourcePath: string };

const FILE_ACCEPT =
  "image/png,image/jpeg,image/gif,image/webp,image/svg+xml,.png,.jpg,.jpeg,.gif,.webp,.svg";

function choiceName(choice: FileChoice): string {
  return choice.kind === "file" ? choice.file.name : choice.fileName;
}

/**
 * Collects an image reference from a local file, a remote URL or pasted
 * base64 data, then hands it to the document for insertion.
 */
export function InsertImageDialog({
  open,
  canStoreImages,
  directory,
  droppedFile,
  onDropConsumed,
  onSubmit,
  onClose,
}: InsertImageDialogProps) {
  const [tab, setTab] = useState<TabId>("file");
  const [choice, setChoice] = useState<FileChoice | null>(null);
  const [url, setUrl] = useState("");
  const [base64, setBase64] = useState("");
  const [alt, setAlt] = useState("");
  const [altEdited, setAltEdited] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // A file dropped on the window while this dialog is open is treated as the
  // dialog's file selection rather than an immediate insert. The selection is
  // adjusted during render (React's prop-change pattern); the effect only
  // tells the parent the drop was consumed.
  const [seenDrop, setSeenDrop] = useState<DroppedImageFile | null>(null);

  if (droppedFile !== seenDrop) {
    setSeenDrop(droppedFile);

    if (droppedFile !== null) {
      setChoice({
        kind: "path",
        fileName: droppedFile.fileName,
        sourcePath: droppedFile.sourcePath,
      });
      setTab("file");

      if (!altEdited) {
        setAlt(altTextFromFileName(droppedFile.fileName));
      }

      setError(null);
    }
  }

  useEffect(() => {
    if (droppedFile !== null) {
      onDropConsumed();
    }
  }, [droppedFile, onDropConsumed]);

  const suggestAlt = (name: string) => {
    if (!altEdited) {
      setAlt(altTextFromFileName(name));
    }
  };

  const selectFile = (file: File) => {
    if (!isSupportedImageFile(file)) {
      setError("Marklet supports PNG, JPG, JPEG, GIF, WebP and SVG images.");
      return;
    }

    setChoice({ kind: "file", file });
    suggestAlt(file.name || "image");
    setError(null);
  };

  const defaultAlt = (): string => {
    if (tab === "file" && choice !== null) {
      return altTextFromFileName(choiceName(choice));
    }

    if (tab === "url") {
      try {
        return new URL(url.trim()).hostname || "image";
      } catch {
        return "image";
      }
    }

    return "image";
  };

  const submit = async () => {
    setError(null);
    const finalAlt = alt.trim() || defaultAlt();

    let input: ImageInsertInput;

    if (tab === "file") {
      if (choice === null) {
        setError("Choose an image file first.");
        return;
      }

      if (!canStoreImages) {
        setError("Save the document before adding images.");
        return;
      }

      input =
        choice.kind === "file"
          ? { kind: "file", file: choice.file, alt: finalAlt }
          : {
              kind: "path",
              sourcePath: choice.sourcePath,
              fileName: choice.fileName,
              alt: finalAlt,
            };
    } else if (tab === "url") {
      const value = url.trim();

      if (!/^https?:\/\/\S+$/i.test(value)) {
        setError("Enter a valid http(s) image URL.");
        return;
      }

      input = { kind: "url", url: value, alt: finalAlt };
    } else {
      const dataUri = normalizeBase64Image(base64);

      if (dataUri === null) {
        setError("That doesn't look like base64 image data.");
        return;
      }

      input = { kind: "base64", dataUri, alt: finalAlt };
    }

    setBusy(true);

    try {
      await onSubmit(input);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : String(submitError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal labelledBy="insert-image-title" onClose={onClose} open={open} width={460}>
      <div className={styles.body}>
        <h2 className={styles.title} id="insert-image-title">
          Insert image
        </h2>

        <div aria-label="Image source" className={styles.segmented} role="tablist">
          {TABS.map((entry) => (
            <button
              aria-selected={tab === entry.id}
              className={`${styles.segment} ${tab === entry.id ? styles.segmentActive : ""}`}
              key={entry.id}
              onClick={() => {
                setTab(entry.id);
                setError(null);
              }}
              role="tab"
              type="button"
            >
              {entry.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          {tab === "file" ? (
            <div className={styles.tabBody}>
              <div
                className={`${styles.dropzone} ${dragOver ? styles.dropzoneActive : ""}`}
                onClick={() => fileInputRef.current?.click()}
                onDragLeave={() => setDragOver(false)}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragOver(true);
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragOver(false);
                  const file = event.dataTransfer.files.item(0);

                  if (file) {
                    selectFile(file);
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                role="button"
                tabIndex={0}
              >
                {choice !== null ? (
                  <span className={styles.dropzoneName}>{choiceName(choice)}</span>
                ) : (
                  <span>Drop an image here, or click to browse</span>
                )}
                <span className={styles.dropzoneHint}>
                  {choice !== null
                    ? "Drop another image or click to choose a different file"
                    : "PNG, JPG, JPEG, GIF, WebP or SVG"}
                </span>
              </div>
              <input
                accept={FILE_ACCEPT}
                hidden
                onChange={(event) => {
                  const file = event.target.files?.item(0);

                  if (file) {
                    selectFile(file);
                  }

                  event.target.value = "";
                }}
                ref={fileInputRef}
                type="file"
              />
              {canStoreImages ? (
                <p className={styles.detail}>
                  The image is copied into <code>{directory}</code> next to this document.
                </p>
              ) : (
                <p className={styles.notice}>Save the document first to add images.</p>
              )}
            </div>
          ) : null}

          {tab === "url" ? (
            <div className={styles.tabBody}>
              <div className={styles.row}>
                <label className={styles.label} htmlFor="image-url">
                  Image URL
                </label>
                <input
                  autoFocus
                  className={styles.input}
                  id="image-url"
                  onChange={(event) => setUrl(event.target.value)}
                  placeholder="https://example.com/image.png"
                  spellCheck={false}
                  type="text"
                  value={url}
                />
              </div>
              <p className={styles.detail}>
                Linked images are referenced by URL and are not copied into the document.
              </p>
            </div>
          ) : null}

          {tab === "base64" ? (
            <div className={styles.tabBody}>
              <div className={styles.row}>
                <label className={styles.label} htmlFor="image-base64">
                  Base64 data
                </label>
                <textarea
                  autoFocus
                  className={`${styles.input} ${styles.textarea}`}
                  id="image-base64"
                  onChange={(event) => setBase64(event.target.value)}
                  placeholder="data:image/png;base64,iVBORw0KGgo…"
                  spellCheck={false}
                  value={base64}
                />
              </div>
              <p className={styles.detail}>
                The image is embedded in the document as base64 data — no file is created.
              </p>
            </div>
          ) : null}

          <div className={styles.row}>
            <label className={styles.label} htmlFor="image-alt">
              Alternative text
            </label>
            <input
              className={styles.input}
              id="image-alt"
              onChange={(event) => {
                setAlt(event.target.value);
                setAltEdited(true);
              }}
              placeholder="Describe the image"
              type="text"
              value={alt}
            />
          </div>

          {error !== null ? (
            <p className={styles.error} role="alert">
              {error}
            </p>
          ) : null}

          <div className={styles.actions}>
            <button className={styles.secondary} disabled={busy} onClick={onClose} type="button">
              Cancel
            </button>
            <button className={styles.primary} disabled={busy} type="submit">
              {busy ? "Inserting…" : "Insert"}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
