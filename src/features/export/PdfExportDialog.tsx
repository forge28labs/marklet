import { useRef, useState } from "react";

import { Modal } from "../../components/Modal";
import { renderMarkdown } from "../markdown/render";
import markdownCss from "../markdown/markdown.css?raw";
import previewCss from "../preview/Preview.module.css?raw";
import { Preview } from "../preview/Preview";
import { usePreferencesStore } from "../preferences/store";
import { exportPdf, pickPdfSavePath, type PdfExportOptions } from "./pdfBridge";
import { imageSourceUrl } from "../preview/imageSource";
import styles from "./PdfExportDialog.module.css";

const PAPERS: { value: string; label: string }[] = [
  { value: "a4", label: "A4" },
  { value: "letter", label: "Letter" },
  { value: "legal", label: "Legal" },
];

const MARGINS: { value: number; label: string }[] = [
  { value: 10, label: "Narrow (10 mm)" },
  { value: 19, label: "Normal (19 mm)" },
  { value: 25, label: "Wide (25 mm)" },
];

interface PdfExportDialogProps {
  open: boolean;
  markdown: string;
  documentName: string;
  /** Absolute path of the document on disk; relative image sources resolve against its folder. */
  documentPath?: string | null;
  onClose: () => void;
}

/**
 * Builds a self-contained HTML document that mirrors the live preview:
 * the preview theme tokens are read from a hidden preview instance (which
 * also carries the user's font and colour overrides) and inlined.
 */
function buildExportHtml(
  markdown: string,
  previewTheme: string,
  themeVars: Record<string, string>,
  documentPath: string | null,
): string {
  const vars = Object.entries(themeVars)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join("\n");

  return [
    "<!doctype html>",
    '<html lang="en">',
    "<head>",
    '<meta charset="utf-8">',
    "<style>",
    `:root {\n${vars}\n}`,
    markdownCss,
    previewCss,
    "html, body { margin: 0; padding: 0; }",
    "body { background: var(--pv-bg, #ffffff); }",
    ".preview { height: auto; overflow: visible; }",
    ".body { max-width: none; padding: 0; }",
    "</style>",
    "</head>",
    "<body>",
    `<div class="preview" data-preview-theme="${previewTheme}">`,
    '<article class="markdown-body body">',
    renderMarkdown(markdown, {
      resolveImageSrc: (src) => imageSourceUrl(documentPath, src),
    }),
    "</article>",
    "</div>",
    "</body>",
    "</html>",
  ].join("\n");
}

export function PdfExportDialog({
  open,
  markdown,
  documentName,
  documentPath = null,
  onClose,
}: PdfExportDialogProps) {
  const titleId = "pdf-export-title";
  const [paper, setPaper] = useState("a4");
  const [landscape, setLandscape] = useState(false);
  const [marginMm, setMarginMm] = useState(19);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const hiddenPreviewRef = useRef<HTMLDivElement>(null);

  const typography = usePreferencesStore((state) => state.preferences.typography);

  const handleExport = async () => {
    setBusy(true);
    setStatus(null);

    try {
      const target = await pickPdfSavePath(documentName);
      if (!target) {
        return;
      }

      const previewElement = hiddenPreviewRef.current?.querySelector("[data-preview-theme]");
      if (!previewElement) {
        throw new Error("The preview could not be rendered.");
      }

      const computed = getComputedStyle(previewElement);
      const themeVars: Record<string, string> = {};
      for (let index = 0; index < computed.length; index += 1) {
        const property = computed[index];
        if (property.startsWith("--")) {
          themeVars[property] = computed.getPropertyValue(property).trim();
        }
      }

      const options: PdfExportOptions = { paper, landscape, marginMm };
      const exportHtml = buildExportHtml(
        markdown,
        typography.previewTheme,
        themeVars,
        documentPath,
      );
      await exportPdf(exportHtml, options, target);
      setStatus(`PDF exported to ${target}`);
    } catch (error) {
      setStatus(`Export failed: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal labelledBy={titleId} onClose={busy ? () => undefined : onClose} open={open} width={420}>
      <div className={styles.dialog}>
        <header className={styles.header}>
          <h2 className={styles.title} id={titleId}>
            Export as PDF
          </h2>
        </header>

        <div className={styles.body}>
          <div className={styles.row}>
            <label className={styles.label} htmlFor="pdf-paper">
              Paper size
            </label>
            <select
              className={styles.control}
              id="pdf-paper"
              onChange={(event) => setPaper(event.currentTarget.value)}
              value={paper}
            >
              {PAPERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.row}>
            <span className={styles.label}>Orientation</span>
            <div className={styles.segmented} role="radiogroup" aria-label="Orientation">
              {[
                { value: false, label: "Portrait" },
                { value: true, label: "Landscape" },
              ].map((option) => (
                <button
                  aria-checked={landscape === option.value}
                  className={`${styles.segment} ${landscape === option.value ? styles.segmentActive : ""}`}
                  key={String(option.value)}
                  onClick={() => setLandscape(option.value)}
                  role="radio"
                  type="button"
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.row}>
            <label className={styles.label} htmlFor="pdf-margins">
              Margins
            </label>
            <select
              className={styles.control}
              id="pdf-margins"
              onChange={(event) => setMarginMm(Number(event.currentTarget.value))}
              value={marginMm}
            >
              {MARGINS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <p className={styles.note}>
            The current preview theme and typography are used.{" "}
            {status ?? "The PDF is saved without a header or footer."}
          </p>
        </div>

        <footer className={styles.footer}>
          <button className={styles.textButton} disabled={busy} onClick={onClose} type="button">
            Cancel
          </button>
          <button
            className={styles.primaryButton}
            disabled={busy}
            onClick={() => void handleExport()}
            type="button"
          >
            {busy ? "Exporting…" : "Export PDF"}
          </button>
        </footer>
      </div>

      {/* Hidden preview instance that supplies the theme tokens. */}
      <div
        aria-hidden="true"
        ref={hiddenPreviewRef}
        style={{
          position: "absolute",
          left: -10000,
          top: 0,
          width: 900,
          visibility: "hidden",
        }}
      >
        <Preview
          codeBlockStyle={typography.previewCodeBlockStyle}
          contentWidth={72}
          documentPath={documentPath}
          fontFamily={typography.previewFontFamily}
          fontSize={typography.previewFontSize}
          foregroundColor={typography.previewForegroundColor}
          backgroundColor={typography.previewBackgroundColor}
          headingScale={typography.previewHeadingScale}
          lineHeight={typography.previewLineHeight}
          linkColor={typography.previewLinkColor}
          markdown={markdown}
          theme={typography.previewTheme}
        />
      </div>
    </Modal>
  );
}
