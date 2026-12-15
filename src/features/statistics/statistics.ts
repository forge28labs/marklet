/**
 * Counts the statistics shown in the document statistics panel.
 *
 * Counting happens on the raw Markdown source, with structural markers
 * (fenced code, list bullets, heading hashes, link targets) kept out of the
 * numbers so the counts match what a reader would call words and sentences.
 */

export interface DocumentStatistics {
  /** Words in the prose; code fences, Markdown syntax and URLs are not counted. */
  words: number;
  /** Every character in the document, including whitespace. */
  characters: number;
  charactersWithoutSpaces: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  /** Lines that contain anything but whitespace. */
  nonBlankLines: number;
  headings: number;
}

export interface WritingGoalProgress {
  goal: WritingGoal;
  /** Count achieved, capped at the target. */
  written: number;
  remaining: number;
  /** 0–1, the share of the goal that has been written. */
  ratio: number;
  reached: boolean;
}

/** Quantities a writing goal can be set against. */
export type GoalMetric = "words" | "characters" | "sentences" | "paragraphs" | "lines" | "headings";

export interface WritingGoal {
  metric: GoalMetric;
  target: number;
}

/** The goal metrics offered in the interface, in display order. */
export const GOAL_METRICS: { value: GoalMetric; label: string }[] = [
  { value: "words", label: "Words" },
  { value: "characters", label: "Characters" },
  { value: "sentences", label: "Sentences" },
  { value: "paragraphs", label: "Paragraphs" },
  { value: "lines", label: "Lines" },
  { value: "headings", label: "Headings" },
];

/** Average adult reading speed for prose, in words per minute. */
export const WORDS_PER_MINUTE = 200;

/** Upper bound for a goal target; anything beyond this is treated as unset. */
export const MAX_GOAL_TARGET = 1_000_000;

// A word is a run of letters, digits or underscores (apostrophes continue a
// word), so hyphenated words count once and Markdown punctuation never counts
// as a word of its own.
const WORD_PATTERN = /[\p{L}\p{N}_](?:[\p{L}\p{N}_'’]*[\p{L}\p{N}_])?/gu;

const SENTENCE_END_PATTERN = /[.!?…]+["'”’)\]]*/g;

const LINE_BREAK_PATTERN = /\r\n|\n|\r/;

const FENCE_PATTERN = /^ {0,3}(`{3,}|~{3,})/;

const HEADING_PATTERN = /^ {0,3}#{1,6}\s+\S/;

const LIST_ITEM_PATTERN = /^\s*(?:[-*+]|\d{1,9}[.)])\s+/;

const QUOTE_PATTERN = /^\s*>/;

const THEMATIC_BREAK_PATTERN = /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/;

const REFERENCE_DEFINITION_PATTERN = /^\s*\[[^\]]+\]:\s*\S+\s*$/;

interface SourceLine {
  raw: string;
  /**
   * `prose` lines are ordinary paragraph text, `block` lines are headings,
   * list items, quotes and tables, and `other` lines are fenced code,
   * frontmatter, reference definitions and thematic breaks.
   */
  kind: "prose" | "block" | "other";
}

/**
 * Classifies the source lines of a document, tracking fences and frontmatter
 * so that code and metadata never leak into the counts.
 */
function classifyLines(content: string): SourceLine[] {
  const lines = content.split(LINE_BREAK_PATTERN);
  const classified: SourceLine[] = [];

  let fence: string | null = null;
  let start = 0;

  // YAML frontmatter is metadata, not document prose.
  if (lines[0]?.trim() === "---") {
    const end = lines.findIndex((line, at) => at > 0 && /^\s*(?:---|\.\.\.)\s*$/.test(line));

    if (end > 0) {
      for (let at = 0; at <= end; at += 1) {
        classified.push({ raw: lines[at] ?? "", kind: "other" });
      }

      start = end + 1;
    }
  }

  for (let at = start; at < lines.length; at += 1) {
    const raw = lines[at] ?? "";
    const trimmed = raw.trim();

    if (fence !== null) {
      if (trimmed.startsWith(fence)) {
        fence = null;
      }
      classified.push({ raw, kind: "other" });
      continue;
    }

    const opening = raw.match(FENCE_PATTERN);

    if (opening) {
      fence = opening[1] ?? "";
      classified.push({ raw, kind: "other" });
      continue;
    }

    const other =
      trimmed.length === 0 ||
      THEMATIC_BREAK_PATTERN.test(raw) ||
      REFERENCE_DEFINITION_PATTERN.test(raw);
    const block =
      HEADING_PATTERN.test(raw) || LIST_ITEM_PATTERN.test(raw) || QUOTE_PATTERN.test(raw);

    classified.push({ raw, kind: other ? "other" : block ? "block" : "prose" });
  }

  return classified;
}

/**
 * Removes the structural Markdown from a line so only its prose remains:
 * heading hashes, list and task markers, quote markers, link and image
 * syntax, inline code and emphasis markers.
 */
function stripMarkdown(line: string): string {
  return line
    .replace(/^ {0,3}#{1,6}\s+/, "")
    .replace(/^\s*[-*+]\s+\[[ xX]\]\s+/, "")
    .replace(LIST_ITEM_PATTERN, "")
    .replace(/^\s*(?:>\s?)+/, "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\[[^\]]*\]/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/(\*\*|__|~~)(.+?)\1/g, "$2")
    .replace(/(^|[\s(])([*_])(\S(?:.*?\S)?)\2(?=[\s).,!?:;]|$)/g, "$1$3")
    .replace(/<\/?[a-zA-Z][^>]*>/g, "")
    .replace(/\\[\\`*_{}[\]()#+\-.!|~>]/g, "")
    .replace(/https?:\/\/\S+/g, " ");
}

function countWords(prose: string[]): number {
  let words = 0;

  for (const line of prose) {
    words += stripMarkdown(line).match(WORD_PATTERN)?.length ?? 0;
  }

  return words;
}

function countSentences(prose: string[]): number {
  let sentences = 0;

  for (const line of prose) {
    const text = stripMarkdown(line);

    if (text.trim().length === 0) {
      continue;
    }

    // Every terminal punctuation mark ends a sentence; only prose left over
    // after the last one (a list item without a full stop, say) is one more.
    const ends = [...text.matchAll(SENTENCE_END_PATTERN)];
    const last = ends[ends.length - 1];
    const tail = last === undefined ? text : text.slice((last.index ?? 0) + last[0].length);
    const tailHasWords = (tail.match(WORD_PATTERN)?.length ?? 0) > 0;

    sentences += (last === undefined ? 0 : ends.length) + (tailHasWords ? 1 : 0);
  }

  return sentences;
}

/**
 * Paragraphs are runs of prose separated by blank lines. Headings, list items,
 * quotes and tables are stand-alone blocks and each count as one, so a
 * bulleted list reads as one paragraph per item.
 */
function countParagraphs(lines: SourceLine[]): number {
  let paragraphs = 0;
  let inProse = false;

  for (const line of lines) {
    if (line.kind === "prose" && !inProse) {
      paragraphs += 1;
      inProse = true;
    } else if (line.kind !== "prose") {
      inProse = false;
      paragraphs += line.kind === "block" ? 1 : 0;
    }
  }

  return paragraphs;
}

function countLines(lines: SourceLine[]): number {
  // A document that ends with a line break has no extra trailing line.
  let count = lines.length;

  while (count > 0 && (lines[count - 1]?.raw.trim().length ?? 0) === 0) {
    count -= 1;
  }

  return count;
}

/** Counts everything the statistics panel displays for a Markdown document. */
export function computeDocumentStatistics(content: string): DocumentStatistics {
  const lines = classifyLines(content);
  const prose = lines.filter((line) => line.kind !== "other").map((line) => line.raw);

  return {
    words: countWords(prose),
    characters: [...content].length,
    charactersWithoutSpaces: [...content.replace(/\s/gu, "")].length,
    sentences: countSentences(prose),
    paragraphs: countParagraphs(lines),
    lines: countLines(lines),
    nonBlankLines: lines.filter((line) => line.raw.trim().length > 0).length,
    headings: lines.filter((line) => line.kind !== "other" && HEADING_PATTERN.test(line.raw))
      .length,
  };
}

/** Estimated reading time in whole minutes at the standard reading speed. */
export function estimateReadingMinutes(words: number): number {
  return Math.ceil(words / WORDS_PER_MINUTE);
}

/** Formats a reading duration in minutes the way a reader expects. */
export function formatReadingTime(minutes: number): string {
  if (minutes < 1) {
    return "Less than a minute";
  }

  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
}

export function formatReadingEstimate(words: number): string {
  return formatReadingTime(estimateReadingMinutes(words));
}

/** Progress towards a writing goal, or null when no goal is set. */
export function computeGoalProgress(
  statistics: DocumentStatistics,
  goal: WritingGoal | null,
): WritingGoalProgress | null {
  if (goal === null || !Number.isFinite(goal.target) || goal.target <= 0) {
    return null;
  }

  const written = statistics[goal.metric];
  const remaining = Math.max(0, goal.target - written);

  return {
    goal,
    written: Math.min(written, goal.target),
    remaining,
    ratio: Math.min(1, written / goal.target),
    reached: remaining === 0,
  };
}

/** Rounds an arbitrary stored target to a usable goal, or null. */
export function normalizeWritingGoal(value: unknown): WritingGoal | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  const { metric, target } = value as { metric?: unknown; target?: unknown };

  if (typeof metric !== "string" || !GOAL_METRICS.some((option) => option.value === metric)) {
    return null;
  }

  const goalMetric = metric as GoalMetric;

  if (typeof target !== "number" || !Number.isFinite(target)) {
    return null;
  }

  const rounded = Math.round(target);

  return rounded > 0 && rounded <= MAX_GOAL_TARGET ? { metric: goalMetric, target: rounded } : null;
}

/** Formats a number with thousands separators, e.g. 12,480. */
export function formatCount(value: number): string {
  return value.toLocaleString("en-GB");
}
