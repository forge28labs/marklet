import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";

/**
 * Sanitisation rules for rendered Markdown.
 *
 * The default schema keeps the output safe but drops the class names and check
 * boxes that GitHub flavoured Markdown relies on, so those are added back.
 */
const schema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), "input", "u"],
  attributes: {
    ...defaultSchema.attributes,
    "*": [...(defaultSchema.attributes?.["*"] ?? []), "className", "dataLine"],
    code: [...(defaultSchema.attributes?.code ?? []), "className"],
    div: [...(defaultSchema.attributes?.div ?? []), "className"],
    input: ["checked", "disabled", "type"],
    li: [...(defaultSchema.attributes?.li ?? []), "className"],
    span: [...(defaultSchema.attributes?.span ?? []), "className"],
  },
};

/**
 * Copies each top-level block's source line into a `data-line` attribute so
 * scroll-sync can map editor lines to preview blocks. Nested elements keep
 * their position untouched; only the blocks the preview pane lays out get one.
 */
function annotateSourceLines() {
  return (tree: import("unist").Node) => {
    if (tree.type !== "root") {
      return;
    }

    for (const child of (
      tree as { children?: Array<{ type: string; position?: { start?: { line?: number } } }> }
    ).children ?? []) {
      const line = child.position?.start?.line;
      if (typeof line === "number") {
        (child as unknown as { data?: Record<string, unknown> }).data ??= {};
        (child as unknown as { data: { hProperties?: Record<string, unknown> } }).data.hProperties =
          {
            ...(child as unknown as { data: { hProperties?: Record<string, unknown> } }).data
              .hProperties,
            dataLine: line,
          };
      }
    }
  };
}

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(annotateSourceLines)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  .use(rehypeSanitize, schema)
  .use(rehypeStringify);

/**
 * Renders Markdown to sanitised HTML.
 *
 * Raw HTML inside a document is allowed, but everything is passed through the
 * sanitiser so a document can never run scripts in the preview.
 */
export function renderMarkdown(markdown: string): string {
  if (markdown.length === 0) {
    return "";
  }

  return String(processor.processSync(markdown));
}
