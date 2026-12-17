export type ViewMode = "edit" | "preview" | "split";

import type { WritingGoal } from "../statistics/statistics";

export interface MarkdownDocument {
  id: string;
  name: string;
  /** Absolute path on disk, or null for the built-in sample document. */
  path: string | null;
  content: string;
  dirty: boolean;
  mode: ViewMode;
  /** The file on disk changed while this document had unsaved local edits. */
  conflict: boolean;
  /** The file on disk changed and Marklet is waiting for a manual reload. */
  diskChanged: boolean;
  /** The file could not be found on disk the last time it was read. */
  fileMissing: boolean;
  /** Per-document writing goal, or null when no goal is set. */
  goal: WritingGoal | null;
}

export interface CursorPosition {
  line: number;
  column: number;
}

export const VIEW_MODES: ViewMode[] = ["edit", "preview", "split"];

/** Image extensions Marklet can import into a document's assets folder. */
const IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "gif", "webp", "svg"];

export function isImagePath(path: string): boolean {
  const extension = path.split(".").pop()?.toLowerCase() ?? "";

  return IMAGE_EXTENSIONS.includes(extension);
}

export function isViewMode(value: unknown): value is ViewMode {
  return typeof value === "string" && VIEW_MODES.includes(value as ViewMode);
}

/** File extensions Marklet opens as Markdown documents. */
export const MARKDOWN_EXTENSIONS = [".md", ".markdown", ".mdown", ".mkd", ".mdx"] as const;

export const RECENT_DOCUMENT_LIMIT = 8;

export function isMarkdownPath(path: string): boolean {
  const lower = path.toLowerCase();
  return MARKDOWN_EXTENSIONS.some((extension) => lower.endsWith(extension));
}

export function documentNameFromPath(path: string): string {
  const withoutTrailingSeparators = path.replace(/[\\/]+$/, "");
  const lastSeparator = Math.max(
    withoutTrailingSeparators.lastIndexOf("\\"),
    withoutTrailingSeparators.lastIndexOf("/"),
  );

  return lastSeparator >= 0
    ? withoutTrailingSeparators.slice(lastSeparator + 1)
    : withoutTrailingSeparators;
}
