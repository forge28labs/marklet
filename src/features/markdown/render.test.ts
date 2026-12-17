import { describe, expect, it } from "vitest";

import { renderMarkdown } from "./render";

describe("renderMarkdown", () => {
  it("renders headings and emphasis", () => {
    const html = renderMarkdown("# Title\n\nSome **bold** and *italic* text.");

    expect(html).toContain("<h1 data-line=");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<em>italic</em>");
  });

  it("renders GitHub flavoured tables", () => {
    const html = renderMarkdown("| A | B |\n| --- | --- |\n| 1 | 2 |");

    expect(html).toContain("<table data-line=");
    expect(html).toContain("<th>A</th>");
    expect(html).toContain("<td>1</td>");
  });

  it("renders task lists", () => {
    const html = renderMarkdown("- [x] done\n- [ ] todo");

    expect(html).toContain('type="checkbox"');
    expect(html).toContain("checked");
  });

  it("renders fenced code blocks", () => {
    const html = renderMarkdown("```ts\nconst value = 1;\n```");

    expect(html).toContain("<pre>");
    expect(html).toContain("<code");
    expect(html).toContain("const value = 1;");
  });

  it("removes scripts from raw HTML", () => {
    const html = renderMarkdown('Hello <script>alert("x")</script>');

    expect(html).not.toContain("<script");
    expect(html).not.toContain("alert(");
    expect(html).toContain("Hello");
  });

  it("removes event handler attributes from raw HTML", () => {
    const html = renderMarkdown('<img src="x.png" onerror="alert(1)">');

    expect(html).not.toContain("onerror");
  });

  it("drops javascript urls from links", () => {
    const html = renderMarkdown("[click](javascript:alert(1))");

    expect(html).not.toContain("javascript:");
  });

  it("rewrites image sources through the resolver", () => {
    const html = renderMarkdown("![alt](pic.png)", {
      resolveImageSrc: (src) => `resolved:${src}`,
    });

    expect(html).toContain('src="resolved:pic.png"');
  });

  it("keeps data URIs on images", () => {
    const html = renderMarkdown("![alt](data:image/png;base64,aGVsbG8=)");

    expect(html).toContain('src="data:image/png;base64,aGVsbG8="');
  });

  it("returns an empty string for an empty document", () => {
    expect(renderMarkdown("")).toBe("");
  });
});

describe("markdown compatibility", () => {
  it("renders strikethrough", () => {
    const html = renderMarkdown("~~struck~~ text");

    expect(html).toContain("<del>struck</del>");
  });

  it("renders ordered lists, blockquotes and rules", () => {
    const html = renderMarkdown("1. one\n2. two\n\n> quoted\n\n---");

    expect(html).toContain("<ol data-line=");
    expect(html).toContain("<blockquote data-line=");
    expect(html).toContain("<hr");
  });

  it("renders links and images", () => {
    const html = renderMarkdown("[text](https://example.com)\n\n![alt](img.png)");

    expect(html).toContain('<a href="https://example.com">text</a>');
    expect(html).toContain("<img");
    expect(html).toContain('alt="alt"');
  });

  it("renders inline code and autolink-free plain urls safely", () => {
    const html = renderMarkdown("Use `npm test` now.");

    expect(html).toContain("<code>npm test</code>");
  });

  it("keeps safe raw html but strips event handlers", () => {
    const html = renderMarkdown('<span onclick="evil()" onmouseover="evil()">ok</span>');

    expect(html).not.toContain("onclick");
    expect(html).not.toContain("onmouseover");
    expect(html).toContain("ok");
  });

  it("neutralises javascript urls", () => {
    const html = renderMarkdown("[click](javascript:alert(1))");

    expect(html).not.toContain("javascript:");
  });

  it("renders deeply nested lists", () => {
    const html = renderMarkdown("- a\n  - b\n    - c\n- d");

    expect(html.match(/<ul[ >]/g)?.length).toBeGreaterThanOrEqual(3);
  });

  it("handles an empty document", () => {
    expect(renderMarkdown("")).toBe("");
  });

  it("handles a large document quickly", () => {
    const large = "# Heading\n\nParagraph text.\n\n- item\n".repeat(2000);

    const started = performance.now();
    renderMarkdown(large);
    const elapsed = performance.now() - started;

    // A ~60k-character document should render in well under a second.
    expect(elapsed).toBeLessThan(1000);
  });
});
