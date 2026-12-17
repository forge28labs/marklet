import type { EditorView } from "@codemirror/view";

/**
 * Inserts a Markdown image (`![alt](src)`) at the caret, keeping the
 * surrounding spacing readable. The caret selects the alt text so it is easy
 * to edit.
 */
export function insertImageReference(view: EditorView, image: string): void {
  const { from, to, empty } = view.state.selection.main;
  const before = view.state.doc.sliceString(Math.max(0, from - 1), from);
  const after = view.state.doc.sliceString(to, to + 1);
  const prefix = from === 0 || before === "\n" || before === "" ? "" : " ";
  const suffix = after === "" || after === "\n" ? "" : " ";
  const insertion = `${prefix}${image}${suffix}`;
  const altStart = from + prefix.length + 2;
  const altLength = insertion.indexOf("](", prefix.length) - prefix.length - 2;

  view.dispatch({
    changes: { from, to: empty ? from : to, insert: insertion },
    selection: { anchor: altStart, head: altStart + Math.max(0, altLength) },
    scrollIntoView: true,
  });

  view.focus();
}

/** Image extensions Marklet can store, mirroring the Rust backend. */
const IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "gif", "webp", "svg"];

const IMAGE_MIME_EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/svg+xml": "svg",
};

const DATA_IMAGE_PREFIX = /^data:image\/([a-z0-9.+-]+)[^,]*;base64,/i;

/** True when the file name ends in a supported image extension. */
export function hasImageExtension(fileName: string): boolean {
  return new RegExp(`\\.(${IMAGE_EXTENSIONS.join("|")})$`, "i").test(fileName);
}

/** Extension implied by a file's MIME type or (whitelisted) name. */
function nameExtension(fileName: string): string | undefined {
  if (!fileName.includes(".")) {
    return undefined;
  }

  const extension = fileName.split(".").pop()?.toLowerCase();

  return extension !== undefined && IMAGE_EXTENSIONS.includes(extension) ? extension : undefined;
}

/** File extension for a pasted image, preferring its MIME type over the (often empty) name. */
export function imageFileExtension(file: File): string {
  return IMAGE_MIME_EXTENSIONS[file.type] ?? nameExtension(file.name) ?? "png";
}

/** True when the file's MIME type or name maps to a supported image format. */
export function isSupportedImageFile(file: File): boolean {
  return file.type in IMAGE_MIME_EXTENSIONS || nameExtension(file.name) !== undefined;
}

/**
 * Normalises pasted base64 image data — either a full `data:image/...;base64,`
 * URI or raw base64 — into a canonical data URI for inline embedding. Returns
 * null when the input cannot be decoded as base64.
 */
export function normalizeBase64Image(input: string): string | null {
  const trimmed = input.trim();

  if (trimmed.length === 0) {
    return null;
  }

  const match = DATA_IMAGE_PREFIX.exec(trimmed);
  const declaredMime = match ? `image/${match[1]?.toLowerCase()}` : null;
  const payload = (match ? trimmed.slice(match[0].length) : trimmed).replace(/\s+/g, "");

  if (payload.length === 0) {
    return null;
  }

  try {
    atob(payload);
  } catch {
    return null;
  }

  // The declared image type is kept verbatim — the data URI is embedded
  // as-is, so mislabelling it would only break rendering. Raw base64
  // without a declaration defaults to png.
  return `data:${declaredMime ?? "image/png"};base64,${payload}`;
}

/** Sensible alt text for an imported image: its file name without extension. */
export function altTextFromFileName(fileName: string): string {
  const stem = fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .trim();

  return stem.length > 0 ? stem : "image";
}
