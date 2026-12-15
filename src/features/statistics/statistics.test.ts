import { describe, expect, it } from "vitest";

import {
  computeDocumentStatistics,
  computeGoalProgress,
  estimateReadingMinutes,
  formatReadingEstimate,
  formatReadingTime,
  normalizeWritingGoal,
} from "./statistics";

describe("computeDocumentStatistics", () => {
  it("counts the words, sentences and paragraphs of simple prose", () => {
    const statistics = computeDocumentStatistics(
      ["The first sentence.", "", "A new paragraph here."].join("\n"),
    );

    expect(statistics.words).toBe(7);
    expect(statistics.sentences).toBe(2);
    expect(statistics.paragraphs).toBe(2);
    expect(statistics.lines).toBe(3);
    expect(statistics.nonBlankLines).toBe(2);
    expect(statistics.headings).toBe(0);
  });

  it("leaves fenced code out of the prose counts", () => {
    const statistics = computeDocumentStatistics(
      [
        "Some prose.",
        "",
        "```ts",
        "const value = compute(something);",
        "// a comment in code",
        "```",
        "",
        "More prose.",
      ].join("\n"),
    );

    expect(statistics.words).toBe(4);
    expect(statistics.sentences).toBe(2);
    expect(statistics.paragraphs).toBe(2);
    expect(statistics.lines).toBe(8);
    expect(statistics.nonBlankLines).toBe(6);
  });

  it("does not count Markdown syntax as words", () => {
    const statistics = computeDocumentStatistics(
      ["# A heading", "", "- a list item", "- another one", "", "> quoted text"].join("\n"),
    );

    expect(statistics.words).toBe(9);
    expect(statistics.headings).toBe(1);
    // One heading, one paragraph per list item and one quote.
    expect(statistics.paragraphs).toBe(4);
  });

  it("counts link text but not link targets", () => {
    const statistics = computeDocumentStatistics(
      "Read [the guide](https://example.com/docs) and ![a diagram](assets/picture.png).",
    );

    expect(statistics.words).toBe(6);
    expect(statistics.sentences).toBe(1);
  });

  it("ignores YAML frontmatter", () => {
    const statistics = computeDocumentStatistics(
      ["---", "title: A long document title", "tags: [one, two]", "---", "", "Body text."].join(
        "\n",
      ),
    );

    expect(statistics.words).toBe(2);
    expect(statistics.paragraphs).toBe(1);
    expect(statistics.headings).toBe(0);
  });

  it("counts characters with and without whitespace", () => {
    const statistics = computeDocumentStatistics("ab cd\nef");

    expect(statistics.characters).toBe(8);
    expect(statistics.charactersWithoutSpaces).toBe(6);
  });

  it("treats a document without terminal punctuation as one sentence", () => {
    expect(computeDocumentStatistics("A list item without a full stop").sentences).toBe(1);
  });

  it("handles an empty document and trailing blank lines", () => {
    expect(computeDocumentStatistics("")).toEqual({
      words: 0,
      characters: 0,
      charactersWithoutSpaces: 0,
      sentences: 0,
      paragraphs: 0,
      lines: 0,
      nonBlankLines: 0,
      headings: 0,
    });

    expect(computeDocumentStatistics("One line.\n\n\n").lines).toBe(1);
  });

  it("counts heading levels H1–H6 but not hashtags", () => {
    const statistics = computeDocumentStatistics(
      ["# One", "###### Six", "#NotAHeading", "```", "# Also not", "```"].join("\n"),
    );

    expect(statistics.headings).toBe(2);
  });
});

describe("estimateReadingMinutes", () => {
  it("rounds up to whole minutes at the standard reading speed", () => {
    expect(estimateReadingMinutes(0)).toBe(0);
    expect(estimateReadingMinutes(1)).toBe(1);
    expect(estimateReadingMinutes(200)).toBe(1);
    expect(estimateReadingMinutes(201)).toBe(2);
    expect(estimateReadingMinutes(1200)).toBe(6);
  });
});

describe("formatReadingTime", () => {
  it("reads naturally for short and long documents", () => {
    expect(formatReadingTime(0)).toBe("Less than a minute");
    expect(formatReadingTime(1)).toBe("1 min");
    expect(formatReadingTime(59)).toBe("59 min");
    expect(formatReadingTime(60)).toBe("1 hr");
    expect(formatReadingTime(95)).toBe("1 hr 35 min");
    expect(formatReadingEstimate(1000)).toBe("5 min");
  });
});

describe("computeGoalProgress", () => {
  it("reports the remaining words and progress towards the goal", () => {
    const statistics = computeDocumentStatistics("Just enough words here.");
    expect(computeGoalProgress(statistics, { metric: "words", target: 1000 })).toEqual({
      goal: { metric: "words", target: 1000 },
      written: statistics.words,
      remaining: 1000 - statistics.words,
      ratio: statistics.words / 1000,
      reached: false,
    });
  });

  it("measures whichever metric the goal is set against", () => {
    const statistics = computeDocumentStatistics("One. Two. Three.\n\nFour.");

    expect(computeGoalProgress(statistics, { metric: "sentences", target: 4 })?.reached).toBe(true);
    expect(computeGoalProgress(statistics, { metric: "paragraphs", target: 2 })?.reached).toBe(
      true,
    );
    expect(computeGoalProgress(statistics, { metric: "headings", target: 1 })?.reached).toBe(false);
  });

  it("caps progress once the goal is reached", () => {
    const statistics = computeDocumentStatistics("Far beyond the goal by a lot of words");
    expect(computeGoalProgress(statistics, { metric: "words", target: 3 })).toEqual({
      goal: { metric: "words", target: 3 },
      written: 3,
      remaining: 0,
      ratio: 1,
      reached: true,
    });
  });

  it("returns nothing when no goal is set", () => {
    const statistics = computeDocumentStatistics("words");
    expect(computeGoalProgress(statistics, null)).toBeNull();
    expect(computeGoalProgress(statistics, { metric: "words", target: 0 })).toBeNull();
  });
});

describe("normalizeWritingGoal", () => {
  it("keeps sensible goals and rejects everything else", () => {
    expect(normalizeWritingGoal({ metric: "words", target: 500 })).toEqual({
      metric: "words",
      target: 500,
    });
    expect(normalizeWritingGoal({ metric: "characters", target: 499.6 })).toEqual({
      metric: "characters",
      target: 500,
    });
    expect(normalizeWritingGoal({ metric: "words", target: 0 })).toBeNull();
    expect(normalizeWritingGoal({ metric: "words", target: -10 })).toBeNull();
    expect(normalizeWritingGoal({ metric: "words", target: Number.NaN })).toBeNull();
    expect(normalizeWritingGoal({ metric: "words", target: 2_000_000 })).toBeNull();
    expect(normalizeWritingGoal({ metric: "words", target: "500" })).toBeNull();
    expect(normalizeWritingGoal({ metric: "bananas", target: 5 })).toBeNull();
    expect(normalizeWritingGoal(undefined)).toBeNull();
  });
});
