export interface OutlineHeading {
  /** Unique navigation anchor, derived from the heading text and de-duplicated. */
  id: string;
  level: 1 | 2 | 3 | 4 | 5 | 6;
  text: string;
  /** 1-based source line of the heading. */
  line: number;
}

export interface OutlineNode extends OutlineHeading {
  children: OutlineNode[];
}

interface ParsedHeading {
  level: 1 | 2 | 3 | 4 | 5 | 6;
  text: string;
  line: number;
}

const FENCE_PATTERN = /^(\s{0,3})(`{3,}|~{3,})/;

const HEADING_PATTERN = /^(#{1,6})\s+(\S.*?)(\s#+\s*)?$/;

/**
 * Turns heading text into a URL-style slug used as a navigation anchor.
 *
 * Mirrors the common Markdown renderers: lowercase, punctuation stripped and
 * spaces turned into hyphens, with Unicode letters preserved.
 */
export function slugifyHeading(text: string): string {
  const slug = text
    .trim()
    .toLowerCase()
    .replace(/[\p{P}\p{S}]/gu, "")
    .replace(/\s+/g, "-");

  return slug.length > 0 ? slug : "section";
}

function parseHeadings(content: string): ParsedHeading[] {
  const headings: ParsedHeading[] = [];
  const lines = content.split("\n");

  let fence: RegExpMatchArray | null = null;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? "";

    if (fence) {
      // A closing fence must use the same marker and be at least as long.
      if (line.trim().startsWith(fence[2] ?? "")) {
        fence = null;
      }
      continue;
    }

    const openingFence = line.match(FENCE_PATTERN);
    if (openingFence) {
      fence = openingFence;
      continue;
    }

    const heading = line.match(HEADING_PATTERN);
    if (heading) {
      headings.push({
        level: heading[1].length as 1 | 2 | 3 | 4 | 5 | 6,
        text: (heading[2] ?? "").trim(),
        line: index + 1,
      });
    }
  }

  return headings;
}

/** Like `OutlineNode`, but the synthetic root may use level 0. */
type StackEntry = Omit<OutlineNode, "level"> & { level: number };

/**
 * Builds the document outline from Markdown headings.
 *
 * Headings inside fenced code blocks are ignored, and duplicate heading
 * texts get unique anchors (`intro`, `intro-1`, `intro-2`, …) so every
 * navigation entry targets its own heading.
 */
export function buildOutline(content: string): OutlineNode[] {
  const headings = parseHeadings(content);
  const usedIds = new Map<string, number>();

  const withIds: OutlineHeading[] = headings.map((heading) => {
    const base = slugifyHeading(heading.text);
    const seen = usedIds.get(base) ?? 0;
    usedIds.set(base, seen + 1);

    return { ...heading, id: seen === 0 ? base : `${base}-${seen}` };
  });

  const root: StackEntry = { id: "", level: 0, text: "", line: 0, children: [] };
  const stack: StackEntry[] = [root];

  for (const heading of withIds) {
    while (stack.length > 1 && stack[stack.length - 1]!.level >= heading.level) {
      stack.pop();
    }

    const node: OutlineNode = { ...heading, children: [] };
    (stack[stack.length - 1] ?? root).children.push(node);
    stack.push(node);
  }

  return root.children;
}

/**
 * Flattens an outline tree in document order.
 */
export function flattenOutline(nodes: OutlineNode[]): OutlineNode[] {
  return nodes.flatMap((node) => [node, ...flattenOutline(node.children)]);
}

/**
 * Finds the chain of outline entries from the root down to the heading that
 * contains the given source line — the currently active section.
 */
export function findActivePath(nodes: OutlineNode[], line: number): OutlineNode[] {
  const path: OutlineNode[] = [];
  let candidates = nodes;

  while (candidates.length > 0) {
    // The active heading is the last one that starts at or above the line.
    let next: OutlineNode | undefined;

    for (const candidate of candidates) {
      if (candidate.line <= line) {
        next = candidate;
      } else {
        break;
      }
    }

    if (!next) {
      break;
    }

    path.push(next);
    candidates = next.children;
  }

  return path;
}
