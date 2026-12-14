import { describe, expect, it } from "vitest";

import {
  clampZoom,
  createDefaultPreferences,
  MAX_ZOOM,
  MIN_ZOOM,
  normalizePreferences,
  stepZoom,
} from "./model";

describe("clampZoom", () => {
  it("keeps values inside the supported range", () => {
    expect(clampZoom(0.1)).toBe(MIN_ZOOM);
    expect(clampZoom(9)).toBe(MAX_ZOOM);
    expect(clampZoom(1.25)).toBe(1.25);
  });

  it("falls back to 100% for values that are not numbers", () => {
    expect(clampZoom(Number.NaN)).toBe(1);
    expect(clampZoom(Number.POSITIVE_INFINITY)).toBe(1);
  });
});

describe("stepZoom", () => {
  it("moves in bounded increments", () => {
    expect(stepZoom(1, 1)).toBeCloseTo(1.1);
    expect(stepZoom(1, -1)).toBeCloseTo(0.9);
  });

  it("does not step past the limits", () => {
    expect(stepZoom(MAX_ZOOM, 1)).toBe(MAX_ZOOM);
    expect(stepZoom(MIN_ZOOM, -1)).toBe(MIN_ZOOM);
  });
});

describe("createDefaultPreferences", () => {
  it("starts with the light theme and the status bar visible", () => {
    const preferences = createDefaultPreferences();

    expect(preferences.appearance.theme).toBe("light");
    expect(preferences.appearance.zoom).toBe(1);
    expect(preferences.layout.showStatusBar).toBe(true);
    expect(preferences.documents.startupMode).toBe("restore");
  });
});

describe("normalizePreferences", () => {
  it("keeps valid stored values", () => {
    const preferences = normalizePreferences({
      version: 1,
      appearance: { theme: "dark", zoom: 1.5 },
      layout: { showStatusBar: false },
    });

    expect(preferences.appearance.theme).toBe("dark");
    expect(preferences.appearance.zoom).toBe(1.5);
    expect(preferences.layout.showStatusBar).toBe(false);
  });

  it("repairs missing and invalid fields", () => {
    const preferences = normalizePreferences({
      appearance: { theme: "neon", zoom: "large" },
      layout: { showStatusBar: "yes" },
    });

    expect(preferences.appearance.theme).toBe("light");
    expect(preferences.appearance.zoom).toBe(1);
    expect(preferences.layout.showStatusBar).toBe(true);
  });

  it("survives a completely malformed value", () => {
    expect(normalizePreferences(null)).toEqual(createDefaultPreferences());
    expect(normalizePreferences("broken")).toEqual(createDefaultPreferences());
  });

  it("accepts a valid startup mode and repairs an unknown one", () => {
    expect(
      normalizePreferences({ documents: { startupMode: "welcome" } }).documents.startupMode,
    ).toBe("welcome");
    expect(
      normalizePreferences({ documents: { startupMode: "later" } }).documents.startupMode,
    ).toBe("restore");
  });

  it("checks for updates on launch unless turned off", () => {
    expect(normalizePreferences({}).updates.checkOnLaunch).toBe(true);
    expect(normalizePreferences({ updates: { checkOnLaunch: "no" } }).updates.checkOnLaunch).toBe(
      true,
    );
    expect(normalizePreferences({ updates: { checkOnLaunch: false } }).updates.checkOnLaunch).toBe(
      false,
    );
  });
});
