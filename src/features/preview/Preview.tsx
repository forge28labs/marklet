import { useMemo, type CSSProperties, type Ref, type UIEvent } from "react";

import { renderMarkdown } from "../markdown/render";
import { imageSourceUrl } from "./imageSource";
import type { CodeBlockStyle } from "../preferences/model";
import { CUSTOM_UI_THEME_PREFIX, isCustomThemeId } from "../preferences/model";
import styles from "./Preview.module.css";

/** Preview themes accept built-in ids and imported `custom:<name>` ids. */
function isCustomPreviewThemeId(value: string): boolean {
  return value.startsWith(CUSTOM_UI_THEME_PREFIX) && isCustomThemeId(value);
}

interface PreviewProps {
  markdown: string;
  /** Absolute path of the document on disk; relative image sources resolve against its folder. */
  documentPath?: string | null;
  fontSize: number;
  contentWidth: number;
  theme: string;
  fontFamily: string;
  lineHeight: number;
  headingScale: number;
  codeBlockStyle: CodeBlockStyle;
  linkColor: string | null;
  backgroundColor: string | null;
  foregroundColor: string | null;
  /** Fired when the preview's scroll container scrolls. */
  onScroll?: (event: UIEvent<HTMLDivElement>) => void;
  /** Receives the preview's scroll container for scroll-sync. */
  scrollRef?: Ref<HTMLDivElement>;
  /** Uses tighter padding without the tall reading overscroll at the bottom. */
  compact?: boolean;
}

/**
 * Builds the CSS font-family list for the preview.
 *
 * A custom family is tried first; the embedded UI font follows so a missing
 * or renamed system font still renders a sensible face.
 */
function previewFontStack(fontFamily: string): string {
  const custom = fontFamily.trim();

  return custom.length > 0
    ? `"${custom.replace(/"/g, "")}", ${previewFontStack("")}`
    : "var(--font-ui)";
}

export function Preview({
  markdown,
  documentPath = null,
  fontSize,
  contentWidth,
  theme,
  fontFamily,
  lineHeight,
  headingScale,
  codeBlockStyle,
  linkColor,
  backgroundColor,
  foregroundColor,
  onScroll,
  scrollRef,
  compact = false,
}: PreviewProps) {
  const html = useMemo(
    () =>
      renderMarkdown(markdown, {
        resolveImageSrc: (src) => imageSourceUrl(documentPath, src),
      }),
    [markdown, documentPath],
  );

  const themeAttribute = isCustomPreviewThemeId(theme) ? "custom" : theme;

  const codeClass =
    codeBlockStyle === "default"
      ? ""
      : (styles[`code_${codeBlockStyle}` as keyof typeof styles] ?? "");

  const style = {
    "--preview-font-size": `${fontSize}px`,
    "--preview-content-width": `${contentWidth}ch`,
    "--preview-line-height": String(lineHeight),
    "--preview-heading-scale": String(headingScale),
    "--preview-font-family": previewFontStack(fontFamily),
    ...(linkColor ? { "--preview-link-color": linkColor } : {}),
    ...(backgroundColor ? { "--preview-bg-override": backgroundColor } : {}),
    ...(foregroundColor ? { "--preview-fg-override": foregroundColor } : {}),
  } as CSSProperties;

  return (
    <div
      className={styles.preview}
      data-preview-theme={themeAttribute}
      onScroll={onScroll}
      ref={scrollRef}
      style={style}
    >
      {html.length === 0 ? (
        <p className={styles.placeholder}>Nothing to preview yet.</p>
      ) : (
        <article
          className={`markdown-body ${styles.body} ${compact ? styles.bodyCompact : ""} ${codeClass}`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}
    </div>
  );
}
