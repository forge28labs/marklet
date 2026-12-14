/**
 * The document Marklet opens with.
 *
 * It doubles as the initial test mechanism for the editor and the preview pane
 * and doubles as a quick tour of the Markdown syntax Marklet renders.
 */
export const SAMPLE_DOCUMENT_NAME = "Welcome to Marklet.md";

export const SAMPLE_DOCUMENT = `# Welcome to Marklet

Marklet is a focused Markdown editor for Windows. This document is a live sample —
edit it on the left and watch the preview on the right.

## Writing

Markdown is rendered with **unified**, *remark* and *rehype*, the same toolchain
that powers many static site generators.

- Lists keep their structure
- Nested items are indented
  - Like this one
- Task lists work too

- [x] Open a document
- [ ] Write something

## Code

\`\`\`typescript
export function greet(name: string): string {
  return \`Hello, \${name}!\`;
}
\`\`\`

Inline code such as \`cargo tauri build\` sits inline with the text.

## Quotes and rules

> Marklet keeps the document in focus and gets out of the way.

---

## Tables

| Feature | Status |
| --- | --- |
| Markdown editor | Working |
| Split preview | Working |
| Typography settings | Working |

## Links

Read the [Tauri documentation](https://v2.tauri.app/) or the
[remark guide](https://remark.js.org/) for more.
`;
