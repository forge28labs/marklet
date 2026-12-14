import { getCurrentWebview } from "@tauri-apps/api/webview";

import { isTauri } from "../../lib/tauri";
import { customThemeName, CUSTOM_UI_THEME_PREFIX, isCustomThemeId } from "./model";
import { loadUserTheme } from "./themesBridge";

const THEME_CACHE_KEY = "marklet.theme-cache";
const UI_STYLE_ELEMENT_ID = "marklet-custom-ui-theme";
const PREVIEW_STYLE_ELEMENT_ID = "marklet-custom-preview-theme";

/** Cache of imported theme CSS so switching is instant after first load. */
const customCssCache = new Map<string, string>();

function injectCustomUiTheme(css: string): void {
  let element = document.getElementById(UI_STYLE_ELEMENT_ID) as HTMLStyleElement | null;

  if (!element) {
    element = document.createElement("style");
    element.id = UI_STYLE_ELEMENT_ID;
    document.head.appendChild(element);
  }

  element.textContent = css;
}

/**
 * Applies a UI theme by identifier.
 *
 * Built-in ids map to the token blocks in tokens.css. Imported themes use the
 * `custom:<name>` form: the element is tagged `data-ui-theme="custom"` and the
 * theme's CSS is injected into the document, letting user stylesheets override
 * any token or add further rules.
 */
export async function applyUiTheme(uiTheme: string): Promise<void> {
  const root = document.documentElement;

  if (isCustomThemeId(uiTheme)) {
    const name = customThemeName(uiTheme);

    try {
      const css = customCssCache.get(name) ?? (await loadUserTheme(name));
      customCssCache.set(name, css);
      injectCustomUiTheme(css);
    } catch (error) {
      console.warn(
        `Marklet: could not load the "${name}" theme; staying on the current theme.`,
        error,
      );
      return;
    }

    root.dataset.uiTheme = "custom";
  } else {
    const styleElement = document.getElementById(UI_STYLE_ELEMENT_ID);
    styleElement?.remove();
    root.dataset.uiTheme = uiTheme;
  }

  const dark =
    root.dataset.uiTheme === "dark" ||
    root.dataset.uiTheme === "graphite" ||
    root.dataset.uiTheme === "midnight" ||
    (root.dataset.uiTheme === "custom" &&
      customCssCache.get(customThemeName(uiTheme))?.includes("color-scheme: dark"));
  root.style.colorScheme = dark ? "dark" : "light";

  try {
    window.localStorage.setItem(THEME_CACHE_KEY, uiTheme);
  } catch {
    // A blocked storage backend should never stop the theme from applying.
  }
}

/**
 * Applies the theme cached by the previous run before the preferences file has
 * been read, avoiding a light flash when starting in a dark theme. Imported
 * themes need their CSS loaded first, so only built-ins apply synchronously.
 */
export function applyCachedTheme(): void {
  try {
    const cached = window.localStorage.getItem(THEME_CACHE_KEY);
    if (cached && !isCustomThemeId(cached)) {
      const root = document.documentElement;
      root.dataset.uiTheme = cached;
      root.style.colorScheme =
        cached === "dark" || cached === "graphite" || cached === "midnight" ? "dark" : "light";
    }
  } catch {
    // Ignore storage access failures during startup.
  }
}

/**
 * Applies a preview theme by identifier.
 *
 * Built-in ids are styled through Preview.module.css attribute selectors.
 * Imported `custom:<name>` ids tag the preview container
 * `data-preview-theme="custom"` and inject the theme's CSS, which defines the
 * `--pv-*` tokens on `[data-preview-theme="custom"]`.
 */
export async function applyPreviewTheme(previewTheme: string): Promise<void> {
  const element = document.getElementById(PREVIEW_STYLE_ELEMENT_ID) as HTMLStyleElement | null;

  if (isCustomThemeId(previewTheme)) {
    const name = previewTheme.slice(CUSTOM_UI_THEME_PREFIX.length);

    try {
      const css = customCssCache.get(name) ?? (await loadUserTheme(name));
      customCssCache.set(name, css);

      const style = element ?? document.createElement("style");
      style.id = PREVIEW_STYLE_ELEMENT_ID;
      style.textContent = css;
      if (!element) {
        document.head.appendChild(style);
      }
    } catch (error) {
      console.warn(`Marklet: could not load the "${name}" preview theme.`, error);
      element?.remove();
    }
  } else {
    element?.remove();
  }
}

export async function applyZoom(zoom: number): Promise<void> {
  if (!isTauri()) {
    // The browser preview has no native webview zoom, so the interface is
    // scaled with CSS instead.
    document.documentElement.style.zoom = String(zoom);
    return;
  }

  try {
    await getCurrentWebview().setZoom(zoom);
  } catch (error) {
    console.warn("Marklet: could not apply the interface zoom.", error);
  }
}
