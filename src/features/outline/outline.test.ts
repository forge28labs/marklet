import { describe, expect, it } from "vitest";

import { buildOutline, findActivePath, flattenOutline, slugifyHeading } from "./outline";

describe("buildOutline", () => {
  it("parses heading levels, text and line numbers", () => {
    const outline = buildOutline(
      ["# Title", "", "## First", "", "text", "", "### Nested", ""].join("\n"),
    );

    expect(outline).toHaveLength(1);
    expect(outline[0]?.text).toBe("Title");
    expect(outline[0]?.level).toBe(1);
    expect(outline[0]?.line).toBe(1);
    expect(outline[0]?.children[0]?.text).toBe("First");
    expect(outline[0]?.children[0]?.line).toBe(3);
    expect(outline[0]?.children[0]?.children[0]?.text).toBe("Nested");
    expect(outline[0]?.children[0]?.children[0]?.line).toBe(7);
  });

  it("supports all heading levels up to H6", () => {
    const outline = buildOutline("###### Deep");

    expect(outline[0]?.level).toBe(6);
  });

  it("ignores headings inside fenced code blocks", () => {
    const outline = buildOutline(
      ["# Real", "", "```md", "## Fake", "~~~", "### Also fake", "```", ""].join("\n"),
    );

    expect(flattenOutline(outline).map((node) => node.text)).toEqual(["Real"]);
  });

  it("ignores lines that are not ATX headings", () => {
    const outline = buildOutline("#Hashtag\n# Real\n    # Indented\nNot # a heading\n");

    expect(flattenOutline(outline).map((node) => node.text)).toEqual(["Real"]);
  });

  it("strips closing hashes from headings", () => {
    const outline = buildOutline("## Closed ##");

    expect(outline[0]?.text).toBe("Closed");
  });

  it("gives duplicate headings unique anchors", () => {
    const outline = buildOutline(["# Intro", "# Intro", "# Intro"].join("\n"));
    const flat = flattenOutline(outline);

    expect(flat.map((node) => node.id)).toEqual(["intro", "intro-1", "intro-2"]);
  });

  it("nests siblings by level, including level skips", () => {
    const outline = buildOutline(["# A", "### B", "## C", "# D"].join("\n"));
    const flat = flattenOutline(outline);

    // B nests under A; C (H2) also nests under A because B is closed by it.
    expect(flat.map((node) => node.text)).toEqual(["A", "B", "C", "D"]);
    expect(outline[0]?.children.map((node) => node.text)).toEqual(["B", "C"]);
    expect(outline[1]?.text).toBe("D");
  });

  it("returns an empty outline for a document without headings", () => {
    expect(buildOutline("Just some text.\n")).toEqual([]);
  });
});

describe("findActivePath", () => {
  const outline = buildOutline(
    ["# A", "text", "## A1", "text", "## A2", "text", "# B", "text"].join("\n"),
  );

  it("returns nothing before the first heading", () => {
    expect(findActivePath(outline, 0)).toEqual([]);
  });

  it("finds the deepest section containing the line", () => {
    expect(findActivePath(outline, 4).map((node) => node.text)).toEqual(["A", "A1"]);
    expect(findActivePath(outline, 6).map((node) => node.text)).toEqual(["A", "A2"]);
  });

  it("falls back to the top-level section", () => {
    expect(findActivePath(outline, 2).map((node) => node.text)).toEqual(["A"]);
    expect(findActivePath(outline, 8).map((node) => node.text)).toEqual(["B"]);
  });
});

describe("slugifyHeading", () => {
  it("slugs plain text", () => {
    expect(slugifyHeading("Getting Started")).toBe("getting-started");
  });

  it("strips punctuation and collapses whitespace", () => {
    expect(slugifyHeading("What's new?   (v2)")).toBe("whats-new-v2");
  });

  it("keeps Unicode letters", () => {
    expect(slugifyHeading("Über alles")).toBe("über-alles");
  });

  it("falls back to a generic anchor for empty text", () => {
    expect(slugifyHeading("!!!")).toBe("section");
  });
});
