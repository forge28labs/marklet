import {
  Edit02Icon,
  EyeIcon,
  File02Icon,
  Refresh01Icon,
  Settings02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  useState,
  useEffect,
  useLayoutEffect,
  useId,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { Modal } from "../../components/Modal";
import { Preview } from "../preview/Preview";
import { pickExportFile, pickImportFile, readTextFile, writeTextFile } from "./preferencesBridge";
import { useSystemFonts } from "./useSystemFonts";
import {
  CODE_BLOCK_STYLES,
  EMBEDDED_FONTS,
  LIMITS,
  MAX_ZOOM,
  MIN_ZOOM,
  PREVIEW_THEMES,
  STARTUP_MODES,
  UI_THEMES,
  isStartupMode,
  type CodeBlockStyle,
} from "./model";
import { listUserThemes, saveUserTheme } from "./themesBridge";
import { usePreferencesStore } from "./store";
import styles from "./PreferencesDialog.module.css";

interface PreferencesDialogProps {
  open: boolean;
  onClose: () => void;
}

type PreferenceTabId = "general" | "documents" | "editor" | "preview" | "updates";

interface PreferenceTab {
  id: PreferenceTabId;
  label: string;
  icon: typeof Settings02Icon;
}

const PREFERENCE_TABS: readonly PreferenceTab[] = [
  { id: "general", label: "General", icon: Settings02Icon },
  { id: "documents", label: "Documents", icon: File02Icon },
  { id: "editor", label: "Editor", icon: Edit02Icon },
  { id: "preview", label: "Preview", icon: EyeIcon },
  { id: "updates", label: "Updates", icon: Refresh01Icon },
];

/** Reduces a file name to a valid theme name: letters, digits, spaces, dashes. */
function themeNameFromFileName(fileName: string): string | null {
  const stem = fileName.replace(/\.css$/i, "");
  const cleaned = stem
    .replace(/[^A-Za-z0-9 _-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 48)
    .trim();

  return cleaned.length > 0 ? cleaned : null;
}

/** A short sample document so font, theme and spacing changes can be judged live. */
const SAMPLE_PREVIEW = `# Headings & text

Body text with **bold**, *emphasis* and \`inline code\`.

- A short list
- With two items

> A quoted line.

\`\`\`js
const sample = "code block";
\`\`\`

A [link](https://example.com) and a table:

| A | B |
| - | - |
| 1 | 2 |
`;

function Stepper({
  ariaLabel,
  onDecrease,
  onIncrease,
  canDecrease,
  canIncrease,
  value,
}: {
  ariaLabel: string;
  onDecrease: () => void;
  onIncrease: () => void;
  canDecrease: boolean;
  canIncrease: boolean;
  value: string;
}) {
  return (
    <div className={styles.stepper}>
      <button
        aria-label={`Decrease ${ariaLabel}`}
        className={styles.stepperButton}
        disabled={!canDecrease}
        onClick={onDecrease}
        type="button"
      >
        −
      </button>
      <span className={styles.stepperValue}>{value}</span>
      <button
        aria-label={`Increase ${ariaLabel}`}
        className={styles.stepperButton}
        disabled={!canIncrease}
        onClick={onIncrease}
        type="button"
      >
        +
      </button>
    </div>
  );
}

function ImageDirectoryInput({
  directory,
  onChange,
}: {
  directory: string;
  onChange: (directory: string) => void;
}) {
  const [draft, setDraft] = useState(directory);
  const [seen, setSeen] = useState(directory);

  // Follow preference changes from import/reset while preserving typing.
  if (seen !== directory) {
    setSeen(directory);
    setDraft(directory);
  }

  return (
    <input
      className={styles.fontInput}
      id="images-directory"
      onBlur={() => onChange(draft)}
      onChange={(event) => setDraft(event.currentTarget.value)}
      title="Folder imported images are copied into, relative to the document"
      type="text"
      value={draft}
    />
  );
}

function SwitchRow({
  label,
  checked,
  onChange,
  title,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  title?: string;
}) {
  return (
    <div className={styles.row}>
      <span className={styles.label}>{label}</span>
      <label className={styles.switch} title={title}>
        <input
          checked={checked}
          className={styles.switchInput}
          onChange={(event) => onChange(event.currentTarget.checked)}
          type="checkbox"
        />
        <span aria-hidden="true" className={styles.switchTrack}>
          <span className={styles.switchThumb} />
        </span>
      </label>
    </div>
  );
}

function StepperRow({ label, ...stepper }: { label: string } & Parameters<typeof Stepper>[0]) {
  return (
    <div className={styles.row}>
      <span className={styles.label}>{label}</span>
      <Stepper {...stepper} />
    </div>
  );
}

function FontSelect({
  id,
  label,
  value,
  defaultLabel,
  fonts,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  defaultLabel: string;
  fonts: string[];
  onChange: (family: string) => void;
}) {
  const known = value.length > 0 && value !== EMBEDDED_FONTS.mono && value !== EMBEDDED_FONTS.sans;
  const options = known && !fonts.includes(value) ? [value, ...fonts] : fonts;

  return (
    <div className={styles.row}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <select
        className={styles.fontSelect}
        id={id}
        onChange={(event) => onChange(event.currentTarget.value)}
        value={value}
      >
        <option value="">{defaultLabel}</option>
        {options.map((family) => (
          <option key={family} value={family}>
            {family}
          </option>
        ))}
      </select>
    </div>
  );
}

function ColourRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string | null;
  onChange: (colour: string | null) => void;
}) {
  return (
    <div className={styles.row}>
      <label className={styles.label}>{label}</label>
      <input
        className={styles.colourInput}
        onChange={(event) => {
          const text = event.currentTarget.value.trim();
          onChange(text.length === 0 ? null : text);
        }}
        placeholder="Theme default"
        spellCheck={false}
        type="text"
        value={value ?? ""}
      />
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>{title}</h3>
      {children}
    </section>
  );
}

export function PreferencesDialog({ open, onClose }: PreferencesDialogProps) {
  const headingId = useId();
  const tabsId = useId();
  const [activeTab, setActiveTab] = useState<PreferenceTabId>("general");
  const [transferMessage, setTransferMessage] = useState<string | null>(null);
  const [customThemes, setCustomThemes] = useState<string[]>([]);
  const [bodyHeight, setBodyHeight] = useState<number | undefined>(undefined);
  const [animateHeight, setAnimateHeight] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const panelContentRef = useRef<HTMLDivElement>(null);
  const bodyHeightRef = useRef<number | undefined>(undefined);
  const animateHeightRef = useRef(false);
  const previousTabRef = useRef<PreferenceTabId>(activeTab);
  const tabRefs = useRef<Partial<Record<PreferenceTabId, HTMLButtonElement | null>>>({});
  const uiThemeInputRef = useRef<HTMLInputElement>(null);
  const previewThemeInputRef = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    if (!open) {
      animateHeightRef.current = false;
      previousTabRef.current = activeTab;

      // The dialog is hidden while closed, so the reset can wait for the next
      // frame; deferring keeps it out of the effect's synchronous render path.
      const frame = requestAnimationFrame(() => {
        setAnimateHeight(false);
        setIsResizing(false);
      });

      return () => cancelAnimationFrame(frame);
    }

    const content = panelContentRef.current;
    if (!content) {
      return;
    }

    const nextHeight = Math.ceil(content.getBoundingClientRect().height);
    const tabChanged = previousTabRef.current !== activeTab;
    previousTabRef.current = activeTab;

    if (
      tabChanged &&
      animateHeightRef.current &&
      bodyHeightRef.current !== undefined &&
      nextHeight !== bodyHeightRef.current
    ) {
      setIsResizing(true);
    }

    const measure = () => {
      const measured = Math.ceil(content.getBoundingClientRect().height);
      bodyHeightRef.current = measured;
      setBodyHeight(measured);
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(content);

    const frame = requestAnimationFrame(() => {
      animateHeightRef.current = true;
      setAnimateHeight(true);
    });

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [open, activeTab]);

  useEffect(() => {
    if (!isResizing) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setIsResizing(false);
    }, 240);

    return () => window.clearTimeout(timeout);
  }, [isResizing, activeTab]);

  const tabId = (id: PreferenceTabId) => `${tabsId}-tab-${id}`;
  const panelId = (id: PreferenceTabId) => `${tabsId}-panel-${id}`;

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % PREFERENCE_TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + PREFERENCE_TABS.length) % PREFERENCE_TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = PREFERENCE_TABS.length - 1;
    }

    if (nextIndex === null) {
      return;
    }

    event.preventDefault();
    const nextTab = PREFERENCE_TABS[nextIndex];
    setActiveTab(nextTab.id);
    tabRefs.current[nextTab.id]?.focus();
  };

  useEffect(() => {
    if (!open) {
      return;
    }

    let cancelled = false;
    listUserThemes()
      .then(({ names }) => {
        if (!cancelled) {
          setCustomThemes(names);
        }
      })
      .catch(() => setCustomThemes([]));

    return () => {
      cancelled = true;
    };
  }, [open]);

  const importTheme = async (file: File, kind: "ui" | "preview") => {
    try {
      const name = themeNameFromFileName(file.name);
      if (!name) {
        setTransferMessage("Theme import failed: the file name must contain letters or digits.");
        return;
      }

      const css = await file.text();
      await saveUserTheme(name, css);
      setCustomThemes((previous) =>
        previous.includes(name)
          ? previous
          : [...previous, name].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())),
      );

      const themeId = `custom:${name}`;
      if (kind === "ui") {
        setUiTheme(themeId);
      } else {
        setPreviewTheme(themeId);
      }

      setTransferMessage(`Imported theme "${name}".`);
    } catch (error) {
      setTransferMessage(
        `Theme import failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  };

  const theme = usePreferencesStore((state) => state.preferences.appearance.uiTheme);
  const zoom = usePreferencesStore((state) => state.preferences.appearance.zoom);
  const showStatusBar = usePreferencesStore((state) => state.preferences.layout.showStatusBar);
  const autoReload = usePreferencesStore((state) => state.preferences.documents.autoReload);
  const startupMode = usePreferencesStore((state) => state.preferences.documents.startupMode);
  const autoSave = usePreferencesStore((state) => state.preferences.documents.autoSave);
  const autoSaveDelay = usePreferencesStore((state) => state.preferences.documents.autoSaveDelay);
  const imagesDirectory = usePreferencesStore((state) => state.preferences.images.directory);
  const checkOnLaunch = usePreferencesStore((state) => state.preferences.updates.checkOnLaunch);
  const typography = usePreferencesStore((state) => state.preferences.typography);

  const setUiTheme = usePreferencesStore((state) => state.setUiTheme);
  const zoomIn = usePreferencesStore((state) => state.zoomIn);
  const zoomOut = usePreferencesStore((state) => state.zoomOut);
  const setShowStatusBar = usePreferencesStore((state) => state.setShowStatusBar);
  const setAutoReload = usePreferencesStore((state) => state.setAutoReload);
  const setStartupMode = usePreferencesStore((state) => state.setStartupMode);
  const setAutoSave = usePreferencesStore((state) => state.setAutoSave);
  const setAutoSaveDelay = usePreferencesStore((state) => state.setAutoSaveDelay);
  const setImagesDirectory = usePreferencesStore((state) => state.setImagesDirectory);
  const setCheckOnLaunch = usePreferencesStore((state) => state.setCheckOnLaunch);
  const setEditorFontFamily = usePreferencesStore((state) => state.setEditorFontFamily);
  const stepEditorFontSize = usePreferencesStore((state) => state.stepEditorFontSize);
  const stepEditorLineHeight = usePreferencesStore((state) => state.stepEditorLineHeight);
  const setEditorTabSize = usePreferencesStore((state) => state.setEditorTabSize);
  const setEditorWordWrap = usePreferencesStore((state) => state.setEditorWordWrap);
  const setEditorLineNumbers = usePreferencesStore((state) => state.setEditorLineNumbers);
  const setEditorActiveLine = usePreferencesStore((state) => state.setEditorActiveLine);
  const setPreviewTheme = usePreferencesStore((state) => state.setPreviewTheme);
  const setPreviewFontFamily = usePreferencesStore((state) => state.setPreviewFontFamily);
  const stepPreviewFontSize = usePreferencesStore((state) => state.stepPreviewFontSize);
  const stepPreviewLineHeight = usePreferencesStore((state) => state.stepPreviewLineHeight);
  const stepPreviewHeadingScale = usePreferencesStore((state) => state.stepPreviewHeadingScale);
  const stepPreviewContentWidth = usePreferencesStore((state) => state.stepPreviewContentWidth);
  const setPreviewCodeBlockStyle = usePreferencesStore((state) => state.setPreviewCodeBlockStyle);
  const setPreviewLinkColor = usePreferencesStore((state) => state.setPreviewLinkColor);
  const setPreviewBackgroundColor = usePreferencesStore((state) => state.setPreviewBackgroundColor);
  const setPreviewForegroundColor = usePreferencesStore((state) => state.setPreviewForegroundColor);
  const resetPreferences = usePreferencesStore((state) => state.resetPreferences);

  const systemFonts = useSystemFonts();

  const handleExport = async () => {
    try {
      const path = await pickExportFile("marklet-preferences.json");
      if (!path) {
        return;
      }

      await writeTextFile(
        path,
        JSON.stringify(usePreferencesStore.getState().preferences, null, 2),
      );
      setTransferMessage(`Preferences exported to ${path}`);
    } catch (error) {
      setTransferMessage(
        `Export failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  };

  const handleImport = async () => {
    try {
      const path = await pickImportFile();
      if (!path) {
        return;
      }

      const contents = await readTextFile(path);
      const parsed: unknown = JSON.parse(contents);
      usePreferencesStore.getState().importPreferences(parsed);
      setTransferMessage(`Preferences imported from ${path}`);
    } catch (error) {
      setTransferMessage(
        `Import failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  };

  return (
    <Modal labelledBy={headingId} onClose={onClose} open={open} width={540}>
      <div className={styles.dialog}>
        <header className={styles.header}>
          <h2 className={styles.heading} id={headingId}>
            Preferences
          </h2>
        </header>

        <div aria-label="Preference sections" className={styles.tabList} role="tablist">
          {PREFERENCE_TABS.map((tab, index) => {
            const selected = activeTab === tab.id;
            return (
              <button
                aria-controls={panelId(tab.id)}
                aria-selected={selected}
                className={`${styles.tab} ${selected ? styles.tabActive : ""}`}
                id={tabId(tab.id)}
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                ref={(element) => {
                  tabRefs.current[tab.id] = element;
                }}
                role="tab"
                tabIndex={selected ? 0 : -1}
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" icon={tab.icon} size={14} strokeWidth={1.8} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div
          className={`${styles.body} ${animateHeight ? styles.bodyAnimated : ""} ${
            isResizing ? styles.bodyResizing : ""
          }`}
          onTransitionEnd={(event) => {
            if (event.target === event.currentTarget && event.propertyName === "height") {
              setIsResizing(false);
            }
          }}
          style={bodyHeight === undefined ? undefined : { height: bodyHeight }}
        >
          <div className={styles.panelContent} ref={panelContentRef}>
            {activeTab === "general" ? (
              <div aria-labelledby={tabId("general")} id={panelId("general")} role="tabpanel">
                <Section title="General">
                  <div className={styles.row}>
                    <span className={styles.label}>UI theme</span>
                    <div className={styles.themeControls}>
                      <select
                        aria-label="UI theme"
                        className={styles.fontSelect}
                        id="ui-theme"
                        onChange={(event) => setUiTheme(event.currentTarget.value)}
                        value={theme}
                      >
                        {UI_THEMES.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                        {customThemes.map((name) => (
                          <option key={`custom:${name}`} value={`custom:${name}`}>
                            {name}
                          </option>
                        ))}
                      </select>
                      <button
                        className={styles.textButton}
                        onClick={() => uiThemeInputRef.current?.click()}
                        type="button"
                      >
                        Import…
                      </button>
                      <input
                        accept=".css,text/css"
                        hidden
                        onChange={(event) => {
                          const file = event.currentTarget.files?.[0];
                          if (file) {
                            void importTheme(file, "ui");
                          }
                          event.currentTarget.value = "";
                        }}
                        ref={uiThemeInputRef}
                        type="file"
                      />
                    </div>
                  </div>

                  <div className={styles.row}>
                    <span className={styles.label}>Interface zoom</span>
                    <Stepper
                      ariaLabel="interface zoom"
                      canDecrease={zoom > MIN_ZOOM}
                      canIncrease={zoom < MAX_ZOOM}
                      onDecrease={zoomOut}
                      onIncrease={zoomIn}
                      value={`${Math.round(zoom * 100)}%`}
                    />
                  </div>

                  <SwitchRow
                    checked={showStatusBar}
                    label="Show status bar"
                    onChange={setShowStatusBar}
                  />
                </Section>
              </div>
            ) : null}

            {activeTab === "documents" ? (
              <div aria-labelledby={tabId("documents")} id={panelId("documents")} role="tabpanel">
                <Section title="Documents">
                  <div className={styles.row}>
                    <label className={styles.label} htmlFor="startup-mode">
                      On startup
                    </label>
                    <select
                      className={styles.fontSelect}
                      id="startup-mode"
                      onChange={(event) => {
                        const value = event.currentTarget.value;
                        if (isStartupMode(value)) {
                          setStartupMode(value);
                        }
                      }}
                      value={startupMode}
                    >
                      {STARTUP_MODES.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <SwitchRow
                    checked={autoReload}
                    label="Auto reload"
                    onChange={setAutoReload}
                    title="Reload open documents automatically when they change on disk"
                  />

                  <SwitchRow
                    checked={autoSave}
                    label="Automatically save"
                    onChange={setAutoSave}
                    title="Save changed documents after a period of inactivity"
                  />

                  {autoSave ? (
                    <div className={styles.row}>
                      <label className={styles.label} htmlFor="autosave-delay">
                        Save after
                      </label>
                      <select
                        className={styles.fontSelect}
                        id="autosave-delay"
                        onChange={(event) => setAutoSaveDelay(Number(event.currentTarget.value))}
                        value={autoSaveDelay}
                      >
                        <option value="1000">1 second of inactivity</option>
                        <option value="1500">1.5 seconds of inactivity</option>
                        <option value="2000">2 seconds of inactivity</option>
                        <option value="3000">3 seconds of inactivity</option>
                        <option value="5000">5 seconds of inactivity</option>
                      </select>
                    </div>
                  ) : null}

                  <div className={styles.row}>
                    <label className={styles.label} htmlFor="images-directory">
                      Image folder
                    </label>
                    <ImageDirectoryInput
                      directory={imagesDirectory}
                      onChange={setImagesDirectory}
                    />
                  </div>

                  <p className={styles.sectionNote}>
                    Imported images are copied next to the document and referenced with a relative
                    path. Unsaved changes are also kept across restarts.
                  </p>
                </Section>
              </div>
            ) : null}

            {activeTab === "updates" ? (
              <div aria-labelledby={tabId("updates")} id={panelId("updates")} role="tabpanel">
                <Section title="Updates">
                  <SwitchRow
                    checked={checkOnLaunch}
                    label="Check when Marklet starts"
                    onChange={setCheckOnLaunch}
                    title="Look for a newer version in the background each time Marklet opens. Marklet never restarts without asking."
                  />
                  <p className={styles.sectionNote}>
                    Installed copies also update in the background, at most every four hours, while
                    Marklet is closed. Check for a newer version at any time from Help → Check for
                    Updates.
                  </p>
                </Section>
              </div>
            ) : null}

            {activeTab === "editor" ? (
              <div aria-labelledby={tabId("editor")} id={panelId("editor")} role="tabpanel">
                <Section title="Editor appearance">
                  <FontSelect
                    defaultLabel={`Default (${EMBEDDED_FONTS.mono})`}
                    fonts={systemFonts}
                    id="editor-font"
                    label="Font"
                    onChange={setEditorFontFamily}
                    value={typography.editorFontFamily}
                  />

                  <StepperRow
                    ariaLabel="editor font size"
                    canDecrease={typography.editorFontSize > LIMITS.editorFontSize.min}
                    canIncrease={typography.editorFontSize < LIMITS.editorFontSize.max}
                    label="Font size"
                    onDecrease={() => stepEditorFontSize(-1)}
                    onIncrease={() => stepEditorFontSize(1)}
                    value={`${typography.editorFontSize}px`}
                  />

                  <StepperRow
                    ariaLabel="editor line height"
                    canDecrease={typography.editorLineHeight > LIMITS.editorLineHeight.min}
                    canIncrease={typography.editorLineHeight < LIMITS.editorLineHeight.max}
                    label="Line height"
                    onDecrease={() => stepEditorLineHeight(-0.1)}
                    onIncrease={() => stepEditorLineHeight(0.1)}
                    value={typography.editorLineHeight.toFixed(1)}
                  />

                  <StepperRow
                    ariaLabel="tab size"
                    canDecrease={typography.editorTabSize > LIMITS.editorTabSize.min}
                    canIncrease={typography.editorTabSize < LIMITS.editorTabSize.max}
                    label="Tab size"
                    onDecrease={() => setEditorTabSize(typography.editorTabSize - 1)}
                    onIncrease={() => setEditorTabSize(typography.editorTabSize + 1)}
                    value={`${typography.editorTabSize}`}
                  />

                  <SwitchRow
                    checked={typography.editorWordWrap}
                    label="Word wrap"
                    onChange={setEditorWordWrap}
                  />
                  <SwitchRow
                    checked={typography.editorLineNumbers}
                    label="Line numbers"
                    onChange={setEditorLineNumbers}
                  />
                  <SwitchRow
                    checked={typography.editorActiveLine}
                    label="Highlight current line"
                    onChange={setEditorActiveLine}
                  />
                </Section>
              </div>
            ) : null}

            {activeTab === "preview" ? (
              <div aria-labelledby={tabId("preview")} id={panelId("preview")} role="tabpanel">
                <Section title="Preview appearance">
                  <div className={styles.livePreview}>
                    <Preview
                      backgroundColor={typography.previewBackgroundColor}
                      codeBlockStyle={typography.previewCodeBlockStyle}
                      compact
                      contentWidth={80}
                      fontFamily={typography.previewFontFamily}
                      fontSize={Math.min(typography.previewFontSize, 14)}
                      foregroundColor={typography.previewForegroundColor}
                      headingScale={typography.previewHeadingScale}
                      lineHeight={typography.previewLineHeight}
                      linkColor={typography.previewLinkColor}
                      markdown={SAMPLE_PREVIEW}
                      theme={typography.previewTheme}
                    />
                  </div>

                  <div className={styles.row}>
                    <span className={styles.label}>Theme</span>
                    <div className={styles.themeControls}>
                      <select
                        className={styles.fontSelect}
                        id="preview-theme"
                        onChange={(event) => setPreviewTheme(event.currentTarget.value)}
                        value={typography.previewTheme}
                      >
                        {PREVIEW_THEMES.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                        {customThemes.map((name) => (
                          <option key={`custom-preview:${name}`} value={`custom:${name}`}>
                            {name}
                          </option>
                        ))}
                      </select>
                      <button
                        className={styles.textButton}
                        onClick={() => previewThemeInputRef.current?.click()}
                        type="button"
                      >
                        Import…
                      </button>
                      <input
                        accept=".css,text/css"
                        hidden
                        onChange={(event) => {
                          const file = event.currentTarget.files?.[0];
                          if (file) {
                            void importTheme(file, "preview");
                          }
                          event.currentTarget.value = "";
                        }}
                        ref={previewThemeInputRef}
                        type="file"
                      />
                    </div>
                  </div>

                  <FontSelect
                    defaultLabel={`Default (${EMBEDDED_FONTS.sans})`}
                    fonts={systemFonts}
                    id="preview-font"
                    label="Font"
                    onChange={setPreviewFontFamily}
                    value={typography.previewFontFamily}
                  />

                  <StepperRow
                    ariaLabel="preview font size"
                    canDecrease={typography.previewFontSize > LIMITS.previewFontSize.min}
                    canIncrease={typography.previewFontSize < LIMITS.previewFontSize.max}
                    label="Font size"
                    onDecrease={() => stepPreviewFontSize(-1)}
                    onIncrease={() => stepPreviewFontSize(1)}
                    value={`${typography.previewFontSize}px`}
                  />

                  <StepperRow
                    ariaLabel="preview line height"
                    canDecrease={typography.previewLineHeight > LIMITS.previewLineHeight.min}
                    canIncrease={typography.previewLineHeight < LIMITS.previewLineHeight.max}
                    label="Line height"
                    onDecrease={() => stepPreviewLineHeight(-0.1)}
                    onIncrease={() => stepPreviewLineHeight(0.1)}
                    value={typography.previewLineHeight.toFixed(1)}
                  />

                  <StepperRow
                    ariaLabel="heading scale"
                    canDecrease={typography.previewHeadingScale > LIMITS.previewHeadingScale.min}
                    canIncrease={typography.previewHeadingScale < LIMITS.previewHeadingScale.max}
                    label="Heading scale"
                    onDecrease={() => stepPreviewHeadingScale(-0.05)}
                    onIncrease={() => stepPreviewHeadingScale(0.05)}
                    value={`×${typography.previewHeadingScale.toFixed(2)}`}
                  />

                  <StepperRow
                    ariaLabel="preview width"
                    canDecrease={typography.previewContentWidth > LIMITS.previewContentWidth.min}
                    canIncrease={typography.previewContentWidth < LIMITS.previewContentWidth.max}
                    label="Content width"
                    onDecrease={() => stepPreviewContentWidth(-4)}
                    onIncrease={() => stepPreviewContentWidth(4)}
                    value={`${typography.previewContentWidth}ch`}
                  />

                  <div className={styles.row}>
                    <span className={styles.label}>Code blocks</span>
                    <div
                      aria-label="Code block appearance"
                      className={styles.segmented}
                      role="radiogroup"
                    >
                      {CODE_BLOCK_STYLES.map((option) => (
                        <button
                          aria-checked={typography.previewCodeBlockStyle === option.value}
                          className={`${styles.segment} ${
                            typography.previewCodeBlockStyle === option.value
                              ? styles.segmentActive
                              : ""
                          }`}
                          key={option.value}
                          onClick={() => setPreviewCodeBlockStyle(option.value as CodeBlockStyle)}
                          role="radio"
                          type="button"
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <ColourRow
                    label="Link colour"
                    onChange={setPreviewLinkColor}
                    value={typography.previewLinkColor}
                  />
                  <ColourRow
                    label="Background"
                    onChange={setPreviewBackgroundColor}
                    value={typography.previewBackgroundColor}
                  />
                  <ColourRow
                    label="Text colour"
                    onChange={setPreviewForegroundColor}
                    value={typography.previewForegroundColor}
                  />
                </Section>
              </div>
            ) : null}
          </div>
        </div>

        <p className={styles.note}>
          {transferMessage ??
            "Changes apply immediately and are saved to your Marklet configuration."}
        </p>

        <footer className={styles.footer}>
          <div className={styles.footerGroup}>
            <button className={styles.textButton} onClick={() => void handleExport()} type="button">
              Export…
            </button>
            <button className={styles.textButton} onClick={() => void handleImport()} type="button">
              Import…
            </button>
            <button className={styles.textButton} onClick={() => resetPreferences()} type="button">
              Reset to defaults
            </button>
          </div>
          <button className={styles.primaryButton} onClick={onClose} type="button">
            Close
          </button>
        </footer>
      </div>
    </Modal>
  );
}
