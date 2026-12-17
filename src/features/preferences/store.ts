import { create } from "zustand";

import {
  clampNumber,
  clampZoom,
  createDefaultPreferences,
  LIMITS,
  normalizePreferences,
  sanitizeImageDirectory,
  stepZoom,
  type CodeBlockStyle,
  type Preferences,
  type StartupMode,
} from "./model";

interface PreferencesState {
  preferences: Preferences;
  hydrated: boolean;
  persistenceError: string | null;
  hydrate: (preferences: Preferences, error: string | null) => void;
  setUiTheme: (uiTheme: string) => void;
  toggleTheme: () => void;
  setShowStatusBar: (show: boolean) => void;
  setShowOutline: (show: boolean) => void;
  setZoom: (zoom: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  setEditorFontFamily: (family: string) => void;
  setEditorTabSize: (size: number) => void;
  stepEditorTabSize: (delta: number) => void;
  setEditorWordWrap: (wrap: boolean) => void;
  setEditorLineNumbers: (show: boolean) => void;
  setEditorActiveLine: (show: boolean) => void;
  setPreviewTheme: (theme: string) => void;
  setPreviewFontFamily: (family: string) => void;
  setPreviewLineHeight: (lineHeight: number) => void;
  stepPreviewLineHeight: (delta: number) => void;
  setPreviewHeadingScale: (scale: number) => void;
  stepPreviewHeadingScale: (delta: number) => void;
  setPreviewCodeBlockStyle: (style: CodeBlockStyle) => void;
  setPreviewLinkColor: (colour: string | null) => void;
  setPreviewBackgroundColor: (colour: string | null) => void;
  setPreviewForegroundColor: (colour: string | null) => void;
  setEditorFontSize: (size: number) => void;
  stepEditorFontSize: (delta: number) => void;
  setEditorLineHeight: (lineHeight: number) => void;
  stepEditorLineHeight: (delta: number) => void;
  setPreviewFontSize: (size: number) => void;
  stepPreviewFontSize: (delta: number) => void;
  setPreviewContentWidth: (width: number) => void;
  stepPreviewContentWidth: (delta: number) => void;
  setSplitRatio: (ratio: number) => void;
  setAutoReload: (autoReload: boolean) => void;
  setStartupMode: (startupMode: StartupMode) => void;
  setAutoSave: (autoSave: boolean) => void;
  setAutoSaveDelay: (delay: number) => void;
  setImagesDirectory: (directory: string) => void;
  setCheckOnLaunch: (checkOnLaunch: boolean) => void;
  resetPreferences: () => void;
  importPreferences: (raw: unknown) => void;
  setPersistenceError: (error: string | null) => void;
}

export const usePreferencesStore = create<PreferencesState>()((set, get) => ({
  preferences: createDefaultPreferences(),
  hydrated: false,
  persistenceError: null,

  hydrate: (preferences, error) => set({ preferences, hydrated: true, persistenceError: error }),

  setUiTheme: (uiTheme) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        appearance: {
          ...state.preferences.appearance,
          uiTheme,
          // Keep the legacy light/dark flag in sync for older readers.
          theme:
            uiTheme === "dark" || uiTheme === "graphite" || uiTheme === "midnight"
              ? "dark"
              : "light",
        },
      },
    })),

  toggleTheme: () =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        appearance: {
          ...state.preferences.appearance,
          uiTheme: state.preferences.appearance.uiTheme === "dark" ? "light" : "dark",
          theme: state.preferences.appearance.uiTheme === "dark" ? "light" : "dark",
        },
      },
    })),

  setShowStatusBar: (showStatusBar) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        layout: { ...state.preferences.layout, showStatusBar },
      },
    })),

  setShowOutline: (showOutline) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        layout: { ...state.preferences.layout, showOutline },
      },
    })),

  setZoom: (zoom) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        appearance: { ...state.preferences.appearance, zoom: clampZoom(zoom) },
      },
    })),

  zoomIn: () => {
    const { zoom } = get().preferences.appearance;
    get().setZoom(stepZoom(zoom, 1));
  },

  zoomOut: () => {
    const { zoom } = get().preferences.appearance;
    get().setZoom(stepZoom(zoom, -1));
  },

  resetZoom: () => get().setZoom(1),

  setEditorFontFamily: (editorFontFamily) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: { ...state.preferences.typography, editorFontFamily },
      },
    })),

  setEditorFontSize: (editorFontSize) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: {
          ...state.preferences.typography,
          editorFontSize: clampNumber(
            editorFontSize,
            LIMITS.editorFontSize.min,
            LIMITS.editorFontSize.max,
            state.preferences.typography.editorFontSize,
          ),
        },
      },
    })),

  stepEditorFontSize: (delta) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: {
          ...state.preferences.typography,
          editorFontSize: clampNumber(
            state.preferences.typography.editorFontSize + delta,
            LIMITS.editorFontSize.min,
            LIMITS.editorFontSize.max,
            state.preferences.typography.editorFontSize,
          ),
        },
      },
    })),

  setEditorLineHeight: (editorLineHeight) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: {
          ...state.preferences.typography,
          editorLineHeight: clampNumber(
            editorLineHeight,
            LIMITS.editorLineHeight.min,
            LIMITS.editorLineHeight.max,
            state.preferences.typography.editorLineHeight,
          ),
        },
      },
    })),

  stepEditorLineHeight: (delta) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: {
          ...state.preferences.typography,
          editorLineHeight: clampNumber(
            state.preferences.typography.editorLineHeight + delta,
            LIMITS.editorLineHeight.min,
            LIMITS.editorLineHeight.max,
            state.preferences.typography.editorLineHeight,
          ),
        },
      },
    })),

  setPreviewFontSize: (previewFontSize) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: {
          ...state.preferences.typography,
          previewFontSize: clampNumber(
            previewFontSize,
            LIMITS.previewFontSize.min,
            LIMITS.previewFontSize.max,
            state.preferences.typography.previewFontSize,
          ),
        },
      },
    })),

  stepPreviewFontSize: (delta) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: {
          ...state.preferences.typography,
          previewFontSize: clampNumber(
            state.preferences.typography.previewFontSize + delta,
            LIMITS.previewFontSize.min,
            LIMITS.previewFontSize.max,
            state.preferences.typography.previewFontSize,
          ),
        },
      },
    })),

  setPreviewContentWidth: (previewContentWidth) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: {
          ...state.preferences.typography,
          previewContentWidth: clampNumber(
            previewContentWidth,
            LIMITS.previewContentWidth.min,
            LIMITS.previewContentWidth.max,
            state.preferences.typography.previewContentWidth,
          ),
        },
      },
    })),

  stepPreviewContentWidth: (delta) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: {
          ...state.preferences.typography,
          previewContentWidth: clampNumber(
            state.preferences.typography.previewContentWidth + delta,
            LIMITS.previewContentWidth.min,
            LIMITS.previewContentWidth.max,
            state.preferences.typography.previewContentWidth,
          ),
        },
      },
    })),

  setSplitRatio: (splitRatio) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        layout: {
          ...state.preferences.layout,
          splitRatio: clampNumber(
            splitRatio,
            LIMITS.splitRatio.min,
            LIMITS.splitRatio.max,
            state.preferences.layout.splitRatio,
          ),
        },
      },
    })),

  setAutoReload: (autoReload) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        documents: { ...state.preferences.documents, autoReload },
      },
    })),

  setStartupMode: (startupMode) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        documents: { ...state.preferences.documents, startupMode },
      },
    })),

  setAutoSave: (autoSave) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        documents: { ...state.preferences.documents, autoSave },
      },
    })),

  setAutoSaveDelay: (autoSaveDelay) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        documents: {
          ...state.preferences.documents,
          autoSaveDelay: clampNumber(autoSaveDelay, 500, 10_000, 1500),
        },
      },
    })),

  setImagesDirectory: (directory) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        images: {
          ...state.preferences.images,
          directory: sanitizeImageDirectory(directory, "assets"),
        },
      },
    })),

  setCheckOnLaunch: (checkOnLaunch) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        updates: { ...state.preferences.updates, checkOnLaunch },
      },
    })),

  setEditorTabSize: (editorTabSize) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: {
          ...state.preferences.typography,
          editorTabSize: clampNumber(
            editorTabSize,
            LIMITS.editorTabSize.min,
            LIMITS.editorTabSize.max,
            state.preferences.typography.editorTabSize,
          ),
        },
      },
    })),

  stepEditorTabSize: (delta) =>
    get().setEditorTabSize(
      Math.round((get().preferences.typography.editorTabSize + delta) * 10) / 10,
    ),

  setEditorWordWrap: (editorWordWrap) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: { ...state.preferences.typography, editorWordWrap },
      },
    })),

  setEditorLineNumbers: (editorLineNumbers) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: { ...state.preferences.typography, editorLineNumbers },
      },
    })),

  setEditorActiveLine: (editorActiveLine) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: { ...state.preferences.typography, editorActiveLine },
      },
    })),

  setPreviewTheme: (previewTheme) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: { ...state.preferences.typography, previewTheme },
      },
    })),

  setPreviewFontFamily: (previewFontFamily) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: { ...state.preferences.typography, previewFontFamily },
      },
    })),

  setPreviewLineHeight: (previewLineHeight) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: {
          ...state.preferences.typography,
          previewLineHeight: clampNumber(
            previewLineHeight,
            LIMITS.previewLineHeight.min,
            LIMITS.previewLineHeight.max,
            state.preferences.typography.previewLineHeight,
          ),
        },
      },
    })),

  stepPreviewLineHeight: (delta) =>
    get().setPreviewLineHeight(
      Math.round((get().preferences.typography.previewLineHeight + delta) * 10) / 10,
    ),

  setPreviewHeadingScale: (previewHeadingScale) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: {
          ...state.preferences.typography,
          previewHeadingScale: clampNumber(
            previewHeadingScale,
            LIMITS.previewHeadingScale.min,
            LIMITS.previewHeadingScale.max,
            state.preferences.typography.previewHeadingScale,
          ),
        },
      },
    })),

  stepPreviewHeadingScale: (delta) =>
    get().setPreviewHeadingScale(
      Math.round((get().preferences.typography.previewHeadingScale + delta) * 100) / 100,
    ),

  setPreviewCodeBlockStyle: (previewCodeBlockStyle) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: { ...state.preferences.typography, previewCodeBlockStyle },
      },
    })),

  setPreviewLinkColor: (previewLinkColor) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: { ...state.preferences.typography, previewLinkColor },
      },
    })),

  setPreviewBackgroundColor: (previewBackgroundColor) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: { ...state.preferences.typography, previewBackgroundColor },
      },
    })),

  setPreviewForegroundColor: (previewForegroundColor) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        typography: { ...state.preferences.typography, previewForegroundColor },
      },
    })),

  resetPreferences: () => set({ preferences: createDefaultPreferences() }),

  importPreferences: (raw) => set({ preferences: normalizePreferences(raw) }),

  setPersistenceError: (persistenceError) => set({ persistenceError }),
}));
