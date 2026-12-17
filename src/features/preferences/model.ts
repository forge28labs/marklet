export type AppTheme = "light" | "dark";
export type StartupMode = "restore" | "welcome";

/** Built-in UI theme identifiers; imported themes use `custom:<name>`. */
export const UI_THEMES: { value: string; label: string }[] = [
  { value: "light", label: "Slate (Light)" },
  { value: "dark", label: "Slate (Dark)" },
  { value: "graphite", label: "Graphite" },
  { value: "sepia", label: "Sepia" },
  { value: "midnight", label: "Midnight" },
];

export const CUSTOM_UI_THEME_PREFIX = "custom:";

export type PreviewTheme = "default" | "warm" | "minimal" | "high-contrast" | "dark";
export type CodeBlockStyle = "default" | "minimal" | "card";

export const PREVIEW_THEMES: { value: string; label: string }[] = [
  { value: "default", label: "Default Light" },
  { value: "warm", label: "Warm Light" },
  { value: "minimal", label: "Minimal" },
  { value: "high-contrast", label: "High Contrast" },
  { value: "dark", label: "Dark" },
];

export const CODE_BLOCK_STYLES: { value: CodeBlockStyle; label: string }[] = [
  { value: "default", label: "Default" },
  { value: "minimal", label: "Minimal" },
  { value: "card", label: "Card" },
];

export const STARTUP_MODES: { value: StartupMode; label: string }[] = [
  { value: "restore", label: "Reopen previous tabs" },
  { value: "welcome", label: "Show welcome screen" },
];

/**
 * Fonts embedded with the application, offered as the defaults in the font
 * selectors. An empty font preference means "use the embedded default".
 */
export const EMBEDDED_FONTS = {
  mono: "IBM Plex Mono",
  sans: "IBM Plex Sans Variable",
} as const;

export interface AppearancePreferences {
  theme: AppTheme;
  /** Identifier of the active UI theme: a built-in id or `custom:<name>`. */
  uiTheme: string;
  zoom: number;
}

export interface TypographyPreferences {
  editorFontFamily: string;
  editorFontSize: number;
  editorLineHeight: number;
  editorTabSize: number;
  editorWordWrap: boolean;
  editorLineNumbers: boolean;
  editorActiveLine: boolean;
  previewTheme: string;
  previewFontFamily: string;
  previewFontSize: number;
  previewLineHeight: number;
  previewHeadingScale: number;
  previewContentWidth: number;
  previewCodeBlockStyle: CodeBlockStyle;
  previewLinkColor: string | null;
  previewBackgroundColor: string | null;
  previewForegroundColor: string | null;
}

export interface LayoutPreferences {
  showStatusBar: boolean;
  showOutline: boolean;
  splitRatio: number;
}

export interface DocumentPreferences {
  autoReload: boolean;
  startupMode: StartupMode;
  /** Save changed documents automatically after a period of inactivity. */
  autoSave: boolean;
  /** Inactivity period before an automatic save, in milliseconds. */
  autoSaveDelay: number;
}

export interface ImagePreferences {
  /** Folder imported images are copied to, relative to the document. */
  directory: string;
}

export interface UpdatePreferences {
  /** Look for a newer version in the background when Marklet starts. */
  checkOnLaunch: boolean;
}

export interface Preferences {
  version: number;
  appearance: AppearancePreferences;
  typography: TypographyPreferences;
  layout: LayoutPreferences;
  documents: DocumentPreferences;
  images: ImagePreferences;
  updates: UpdatePreferences;
}

export const CONFIG_VERSION = 1;
export const MIN_ZOOM = 0.75;
export const MAX_ZOOM = 2;
export const ZOOM_STEP = 0.1;

export const LIMITS = {
  editorFontSize: { min: 12, max: 22, step: 1 },
  editorLineHeight: { min: 1.3, max: 2.2, step: 0.1 },
  editorTabSize: { min: 2, max: 8, step: 1 },
  previewFontSize: { min: 13, max: 22, step: 1 },
  previewLineHeight: { min: 1.3, max: 2.2, step: 0.1 },
  previewHeadingScale: { min: 1, max: 1.8, step: 0.05 },
  previewContentWidth: { min: 45, max: 110, step: 1 },
  splitRatio: { min: 0.2, max: 0.8, step: 0.01 },
} as const;

export function createDefaultPreferences(): Preferences {
  return {
    version: CONFIG_VERSION,
    appearance: {
      theme: "light",
      uiTheme: "light",
      zoom: 1,
    },
    typography: {
      editorFontFamily: "",
      editorFontSize: 14,
      editorLineHeight: 1.6,
      editorTabSize: 4,
      editorWordWrap: true,
      editorLineNumbers: true,
      editorActiveLine: true,
      previewTheme: "default",
      previewFontFamily: "",
      previewFontSize: 16,
      previewLineHeight: 1.7,
      previewHeadingScale: 1.25,
      previewContentWidth: 72,
      previewCodeBlockStyle: "default",
      previewLinkColor: null,
      previewBackgroundColor: null,
      previewForegroundColor: null,
    },
    layout: {
      showStatusBar: true,
      showOutline: false,
      splitRatio: 0.5,
    },
    documents: {
      autoReload: true,
      startupMode: "restore",
      autoSave: true,
      autoSaveDelay: 1500,
    },
    images: {
      directory: "assets",
    },
    updates: {
      checkOnLaunch: true,
    },
  };
}

export function clampZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) {
    return 1;
  }

  const rounded = Math.round(zoom * 100) / 100;
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, rounded));
}

export function stepZoom(zoom: number, direction: -1 | 1): number {
  return clampZoom(Math.round((zoom + direction * ZOOM_STEP) * 100) / 100);
}

export function clampNumber(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, value));
}

/** Reduces an image folder setting to a safe relative directory name. */
export function sanitizeImageDirectory(value: unknown, fallback: string): string {
  if (typeof value !== "string") {
    return fallback;
  }

  const cleaned = value
    .trim()
    .replace(/^[\\/]+|[\\/]+$/g, "")
    .split(/[\\/]/)
    .filter((segment) => segment.length > 0 && segment !== "." && segment !== "..")
    .map((segment) => segment.replace(/["<>|:*?\\]/g, "-"))
    .join("/");

  return cleaned.length > 0 && !/^[-/]+$/.test(cleaned) ? cleaned : fallback;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/**
 * Turns an arbitrary stored value into a valid preferences object.
 *
 * Configuration files are user-editable and survive application upgrades, so
 * every field is validated individually and falls back to its default.
 */
export const MAX_FONT_NAME_LENGTH = 64;

const VALID_PREVIEW_THEMES = new Set(PREVIEW_THEMES.map((theme) => theme.value));
const VALID_UI_THEMES = new Set(UI_THEMES.map((theme) => theme.value));
const VALID_CODE_BLOCK_STYLES = new Set(CODE_BLOCK_STYLES.map((style) => style.value));

export function isStartupMode(value: unknown): value is StartupMode {
  return value === "restore" || value === "welcome";
}

/** Imported theme ids are `custom:<name>` with a plain name. */
export const CUSTOM_THEME_ID_PATTERN = /^custom:[A-Za-z0-9][A-Za-z0-9 _-]{0,47}$/;

export function isCustomThemeId(value: string): boolean {
  return CUSTOM_THEME_ID_PATTERN.test(value);
}

export function customThemeName(value: string): string {
  return value.slice(CUSTOM_UI_THEME_PREFIX.length);
}

function normalizeThemeId(value: unknown, validBuiltins: Set<string>, fallback: string): string {
  if (typeof value !== "string") {
    return fallback;
  }

  if (validBuiltins.has(value) || CUSTOM_THEME_ID_PATTERN.test(value)) {
    return value;
  }

  return fallback;
}

/** Font names end up in CSS, so only plausible family names are accepted. */
function sanitizeFontName(value: unknown, fallback: string): string {
  if (typeof value !== "string") {
    return fallback;
  }

  const cleaned = value
    .trim()
    .slice(0, MAX_FONT_NAME_LENGTH)
    .split("")
    .filter((character) => /[\p{L}\p{N} '-_.]/u.test(character))
    .join("")
    .trim();

  return cleaned.length > 0 ? cleaned : fallback;
}

/** Colour overrides are optional and must be plain hex colours. */
function sanitizeColour(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();

  if (/^#[0-9a-fA-F]{6}$/.test(trimmed) || /^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    return trimmed.toLowerCase();
  }

  return null;
}

export function normalizePreferences(value: unknown): Preferences {
  const defaults = createDefaultPreferences();
  const root = isRecord(value) ? value : {};
  const appearance = isRecord(root.appearance) ? root.appearance : {};
  const typography = isRecord(root.typography) ? root.typography : {};
  const layout = isRecord(root.layout) ? root.layout : {};
  const documents = isRecord(root.documents) ? root.documents : {};
  const images = isRecord(root.images) ? root.images : {};
  const updates = isRecord(root.updates) ? root.updates : {};

  return {
    version: CONFIG_VERSION,
    appearance: {
      theme: appearance.theme === "dark" ? "dark" : defaults.appearance.theme,
      // Legacy configs only carry theme: "light" | "dark"; map them across.
      uiTheme: normalizeThemeId(
        appearance.uiTheme,
        VALID_UI_THEMES,
        appearance.theme === "dark" ? "dark" : defaults.appearance.uiTheme,
      ),
      zoom:
        typeof appearance.zoom === "number" ? clampZoom(appearance.zoom) : defaults.appearance.zoom,
    },
    typography: {
      editorFontFamily: sanitizeFontName(
        typography.editorFontFamily,
        defaults.typography.editorFontFamily,
      ),
      editorFontSize:
        typeof typography.editorFontSize === "number"
          ? clampNumber(
              typography.editorFontSize,
              LIMITS.editorFontSize.min,
              LIMITS.editorFontSize.max,
              defaults.typography.editorFontSize,
            )
          : defaults.typography.editorFontSize,
      editorLineHeight:
        typeof typography.editorLineHeight === "number"
          ? clampNumber(
              typography.editorLineHeight,
              LIMITS.editorLineHeight.min,
              LIMITS.editorLineHeight.max,
              defaults.typography.editorLineHeight,
            )
          : defaults.typography.editorLineHeight,
      editorTabSize:
        typeof typography.editorTabSize === "number"
          ? clampNumber(
              typography.editorTabSize,
              LIMITS.editorTabSize.min,
              LIMITS.editorTabSize.max,
              defaults.typography.editorTabSize,
            )
          : defaults.typography.editorTabSize,
      editorWordWrap:
        typeof typography.editorWordWrap === "boolean"
          ? typography.editorWordWrap
          : defaults.typography.editorWordWrap,
      editorLineNumbers:
        typeof typography.editorLineNumbers === "boolean"
          ? typography.editorLineNumbers
          : defaults.typography.editorLineNumbers,
      editorActiveLine:
        typeof typography.editorActiveLine === "boolean"
          ? typography.editorActiveLine
          : defaults.typography.editorActiveLine,
      previewTheme: normalizeThemeId(
        typography.previewTheme,
        VALID_PREVIEW_THEMES,
        defaults.typography.previewTheme,
      ),
      previewFontFamily: sanitizeFontName(
        typography.previewFontFamily,
        defaults.typography.previewFontFamily,
      ),
      previewFontSize:
        typeof typography.previewFontSize === "number"
          ? clampNumber(
              typography.previewFontSize,
              LIMITS.previewFontSize.min,
              LIMITS.previewFontSize.max,
              defaults.typography.previewFontSize,
            )
          : defaults.typography.previewFontSize,
      previewLineHeight:
        typeof typography.previewLineHeight === "number"
          ? clampNumber(
              typography.previewLineHeight,
              LIMITS.previewLineHeight.min,
              LIMITS.previewLineHeight.max,
              defaults.typography.previewLineHeight,
            )
          : defaults.typography.previewLineHeight,
      previewHeadingScale:
        typeof typography.previewHeadingScale === "number"
          ? clampNumber(
              typography.previewHeadingScale,
              LIMITS.previewHeadingScale.min,
              LIMITS.previewHeadingScale.max,
              defaults.typography.previewHeadingScale,
            )
          : defaults.typography.previewHeadingScale,
      previewContentWidth:
        typeof typography.previewContentWidth === "number"
          ? clampNumber(
              typography.previewContentWidth,
              LIMITS.previewContentWidth.min,
              LIMITS.previewContentWidth.max,
              defaults.typography.previewContentWidth,
            )
          : defaults.typography.previewContentWidth,
      previewCodeBlockStyle:
        typeof typography.previewCodeBlockStyle === "string" &&
        VALID_CODE_BLOCK_STYLES.has(typography.previewCodeBlockStyle as CodeBlockStyle)
          ? (typography.previewCodeBlockStyle as CodeBlockStyle)
          : defaults.typography.previewCodeBlockStyle,
      previewLinkColor: sanitizeColour(typography.previewLinkColor),
      previewBackgroundColor: sanitizeColour(typography.previewBackgroundColor),
      previewForegroundColor: sanitizeColour(typography.previewForegroundColor),
    },
    layout: {
      showStatusBar:
        typeof layout.showStatusBar === "boolean"
          ? layout.showStatusBar
          : defaults.layout.showStatusBar,
      showOutline:
        typeof layout.showOutline === "boolean" ? layout.showOutline : defaults.layout.showOutline,
      splitRatio:
        typeof layout.splitRatio === "number"
          ? clampNumber(
              layout.splitRatio,
              LIMITS.splitRatio.min,
              LIMITS.splitRatio.max,
              defaults.layout.splitRatio,
            )
          : defaults.layout.splitRatio,
    },
    documents: {
      autoReload:
        typeof documents.autoReload === "boolean"
          ? documents.autoReload
          : defaults.documents.autoReload,
      startupMode: isStartupMode(documents.startupMode)
        ? documents.startupMode
        : defaults.documents.startupMode,
      autoSave:
        typeof documents.autoSave === "boolean" ? documents.autoSave : defaults.documents.autoSave,
      autoSaveDelay:
        typeof documents.autoSaveDelay === "number"
          ? clampNumber(documents.autoSaveDelay, 500, 10_000, defaults.documents.autoSaveDelay)
          : defaults.documents.autoSaveDelay,
    },
    images: {
      directory: sanitizeImageDirectory(images.directory, defaults.images.directory),
    },
    updates: {
      checkOnLaunch:
        typeof updates.checkOnLaunch === "boolean"
          ? updates.checkOnLaunch
          : defaults.updates.checkOnLaunch,
    },
  };
}
