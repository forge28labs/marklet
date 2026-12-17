import { isTauri } from "../../lib/tauri";

/**
 * Local images are served by the `marklet-image` URI scheme registered in the
 * Rust shell. WebView2 only understands http(s) URLs, so on Windows the scheme
 * is reached through the `http://marklet-image.localhost` workaround host —
 * the same trick Tauri itself uses for `tauri://localhost`.
 */
const SCHEME = "marklet-image";
const WINDOWS_BASE = `http://${SCHEME}.localhost/`;
const DEFAULT_BASE = `${SCHEME}://localhost/`;

function protocolBase(): string {
  return /Windows/i.test(navigator.userAgent) ? WINDOWS_BASE : DEFAULT_BASE;
}

/**
 * Matches URLs that already have a scheme (`https:`, `data:`, …) or are
 * protocol-relative. The scheme needs at least two letters so Windows drive
 * paths like `D:\pics\a.png` are not mistaken for a `d:` URI scheme.
 */
const EXTERNAL_SOURCE = /^(?:[a-z][a-z0-9+.-]+:|\/\/)/i;
const WINDOWS_ABSOLUTE = /^[a-zA-Z]:[\\/]/;
const UNC_PATH = /^\\\\/;

function dirnameOf(path: string): string {
  const unified = path.replace(/\\/g, "/");
  const index = unified.lastIndexOf("/");

  return index >= 0 ? unified.slice(0, index) : "";
}

/** Collapses `.` and `..` segments and normalises separators to forward slashes. */
function normalizePath(path: string): string {
  const unified = path.replace(/\\/g, "/");
  const unc = unified.startsWith("//");
  const drive = /^[a-zA-Z]:/.test(unified) ? unified.slice(0, 2) : "";
  const body = unified.slice(drive.length + (unc ? 2 : 0));
  const rooted = unc || drive !== "" || body.startsWith("/");

  const segments: string[] = [];

  for (const segment of body.split("/")) {
    if (segment === "" || segment === ".") {
      continue;
    }

    if (segment === "..") {
      if (segments.length > 0) {
        segments.pop();
      } else if (!rooted) {
        segments.push(segment);
      }
      continue;
    }

    segments.push(segment);
  }

  const prefix = unc ? "//" : drive !== "" ? `${drive}/` : rooted ? "/" : "";
  const joined = segments.join("/");

  if (joined.length === 0) {
    return prefix.length > 0 ? prefix : ".";
  }

  return `${prefix}${joined}`;
}

/**
 * Resolves a Markdown image source to an absolute file-system path, or `null`
 * when the source is already a URL and must be left alone.
 */
export function resolveImageFilePath(documentPath: string, source: string): string | null {
  const trimmed = source.trim();

  if (trimmed.length === 0 || EXTERNAL_SOURCE.test(trimmed)) {
    return null;
  }

  const absolute =
    WINDOWS_ABSOLUTE.test(trimmed) || UNC_PATH.test(trimmed) || trimmed.startsWith("/");
  const combined = absolute ? trimmed : `${dirnameOf(documentPath)}/${trimmed}`;

  return normalizePath(combined);
}

/**
 * Turns a Markdown image source into a URL the preview can actually load.
 *
 * Relative sources are resolved against the document's folder and served by
 * the `marklet-image` scheme; remote URLs, data URIs and anything unresolvable
 * are returned unchanged. Outside Tauri (plain browser dev) sources pass
 * through untouched.
 */
export function imageSourceUrl(documentPath: string | null, source: string): string {
  if (documentPath === null || !isTauri()) {
    return source;
  }

  const filePath = resolveImageFilePath(documentPath, source);

  return filePath === null ? source : `${protocolBase()}${encodeURIComponent(filePath)}`;
}
