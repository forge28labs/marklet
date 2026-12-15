import { describe, expect, it } from "vitest";

import { countPatternMatches, queryRegExp } from "./findReplaceQuery";

const base = {
  replace: "",
  caseSensitive: false,
  wholeWord: false,
  regexp: false,
};

describe("queryRegExp", () => {
  it("returns null for an empty or invalid query", () => {
    expect(queryRegExp({ ...base, search: "" })).toBeNull();
    expect(queryRegExp({ ...base, search: "a(", regexp: true })).toBeNull();
  });

  it("escapes plain text queries", () => {
    const regexp = queryRegExp({ ...base, search: "a.b" });

    expect(regexp).not.toBeNull();
    expect(regexp?.test("a.b")).toBe(true);
    expect(regexp?.test("axb")).toBe(false);
  });

  it("respects the case sensitivity toggle", () => {
    expect(queryRegExp({ ...base, search: "Word" })?.test("word")).toBe(true);
    expect(queryRegExp({ ...base, search: "Word", caseSensitive: true })?.test("word")).toBe(false);
  });

  it("wraps whole-word queries in word boundaries", () => {
    const regexp = queryRegExp({ ...base, search: "cat", wholeWord: true });

    expect(regexp?.test("a cat sat")).toBe(true);
    expect(regexp?.test("category")).toBe(false);
  });
});

describe("countPatternMatches", () => {
  const text = "one Two one\ntwo three";

  it("counts case-insensitive matches and locates the caret", () => {
    const result = countPatternMatches(text, { ...base, search: "one" }, 20);

    expect(result).toEqual({ current: 2, total: 2 });
  });

  it("counts case-sensitive matches when asked", () => {
    const result = countPatternMatches(text, { ...base, search: "two", caseSensitive: true }, 20);

    expect(result).toEqual({ current: 1, total: 1 });
  });

  it("supports regular expressions", () => {
    const result = countPatternMatches(
      text,
      { ...base, search: "\\bo[a-z]+\\b", regexp: true },
      20,
    );

    expect(result).toEqual({ current: 2, total: 2 });
  });

  it("reports invalid patterns", () => {
    expect(countPatternMatches(text, { ...base, search: "a(", regexp: true }, 0)).toEqual({
      invalid: true,
    });
  });

  it("counts matches past the caret so the panel can clamp", () => {
    const result = countPatternMatches(text, { ...base, search: "e" }, 20);

    expect(result).toEqual({ current: 3, total: 4 });
  });
});
