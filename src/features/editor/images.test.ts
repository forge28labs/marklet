import { describe, expect, it } from "vitest";

import {
  hasImageExtension,
  imageFileExtension,
  isSupportedImageFile,
  normalizeBase64Image,
} from "./images";

function file(name: string, type: string): File {
  return new File(["data"], name, { type });
}

describe("hasImageExtension", () => {
  it("accepts supported extensions case-insensitively", () => {
    expect(hasImageExtension("photo.png")).toBe(true);
    expect(hasImageExtension("photo.JPG")).toBe(true);
    expect(hasImageExtension("photo.svg")).toBe(true);
    expect(hasImageExtension("notes.md")).toBe(false);
    expect(hasImageExtension("png")).toBe(false);
  });
});

describe("imageFileExtension", () => {
  it("prefers the MIME type over the name", () => {
    expect(imageFileExtension(file("", "image/jpeg"))).toBe("jpg");
    expect(imageFileExtension(file("x.png", "image/webp"))).toBe("webp");
  });

  it("falls back to a whitelisted name extension", () => {
    expect(imageFileExtension(file("photo.gif", ""))).toBe("gif");
  });

  it("defaults to png for unknown types", () => {
    expect(imageFileExtension(file("scan.bmp", "image/bmp"))).toBe("png");
    expect(imageFileExtension(file("clipboard", ""))).toBe("png");
  });
});

describe("isSupportedImageFile", () => {
  it("accepts known image MIME types", () => {
    expect(isSupportedImageFile(file("", "image/png"))).toBe(true);
    expect(isSupportedImageFile(file("", "image/svg+xml"))).toBe(true);
  });

  it("accepts files whose name has a supported extension", () => {
    expect(isSupportedImageFile(file("photo.webp", ""))).toBe(true);
  });

  it("rejects unsupported formats", () => {
    expect(isSupportedImageFile(file("scan.bmp", "image/bmp"))).toBe(false);
    expect(isSupportedImageFile(file("notes.txt", "text/plain"))).toBe(false);
  });
});

describe("normalizeBase64Image", () => {
  it("keeps a valid data URI and its declared MIME type", () => {
    expect(normalizeBase64Image("data:image/png;base64,aGVsbG8=")).toBe(
      "data:image/png;base64,aGVsbG8=",
    );
    expect(normalizeBase64Image("data:image/jpeg;base64,aGk=")).toBe("data:image/jpeg;base64,aGk=");
    expect(normalizeBase64Image("data:image/svg+xml;base64,aGk=")).toBe(
      "data:image/svg+xml;base64,aGk=",
    );
  });

  it("wraps raw base64 in a png data URI", () => {
    expect(normalizeBase64Image("aGVsbG8=")).toBe("data:image/png;base64,aGVsbG8=");
  });

  it("tolerates whitespace in the payload", () => {
    expect(normalizeBase64Image("data:image/png;base64,aG Vs\nbG8=")).toBe(
      "data:image/png;base64,aGVsbG8=",
    );
  });

  it("keeps the declared image type even outside the stored-file whitelist", () => {
    expect(normalizeBase64Image("data:image/bmp;base64,aGk=")).toBe("data:image/bmp;base64,aGk=");
  });

  it("returns null for empty or invalid input", () => {
    expect(normalizeBase64Image("")).toBeNull();
    expect(normalizeBase64Image("   ")).toBeNull();
    expect(normalizeBase64Image("data:image/png;base64,")).toBeNull();
    expect(normalizeBase64Image("!!!not base64!!!")).toBeNull();
  });
});
