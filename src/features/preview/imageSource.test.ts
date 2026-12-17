import { describe, expect, it } from "vitest";

import { imageSourceUrl, resolveImageFilePath } from "./imageSource";

describe("resolveImageFilePath", () => {
  it("resolves relative sources against the document folder", () => {
    expect(resolveImageFilePath("C:/notes/doc.md", "assets/pic.png")).toBe(
      "C:/notes/assets/pic.png",
    );
    expect(resolveImageFilePath("C:/notes/doc.md", "./assets/pic.png")).toBe(
      "C:/notes/assets/pic.png",
    );
    expect(resolveImageFilePath("C:/notes/doc.md", "../shared/pic.png")).toBe("C:/shared/pic.png");
  });

  it("handles Windows-style separators in the document path", () => {
    expect(resolveImageFilePath("C:\\notes\\doc.md", "pic.png")).toBe("C:/notes/pic.png");
  });

  it("keeps absolute Windows paths", () => {
    expect(resolveImageFilePath("C:/notes/doc.md", "D:\\pics\\a.png")).toBe("D:/pics/a.png");
  });

  it("returns null for sources that are already URLs", () => {
    expect(resolveImageFilePath("C:/notes/doc.md", "https://example.com/a.png")).toBeNull();
    expect(resolveImageFilePath("C:/notes/doc.md", "data:image/png;base64,xx")).toBeNull();
    expect(resolveImageFilePath("C:/notes/doc.md", "")).toBeNull();
  });
});

describe("imageSourceUrl", () => {
  it("passes sources through outside Tauri", () => {
    expect(imageSourceUrl("C:/notes/doc.md", "assets/pic.png")).toBe("assets/pic.png");
    expect(imageSourceUrl(null, "assets/pic.png")).toBe("assets/pic.png");
  });
});
