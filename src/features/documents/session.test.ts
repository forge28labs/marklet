import { describe, expect, it } from "vitest";

import { normalizeSession } from "./session";

describe("normalizeSession", () => {
  it("keeps valid per-tab word-count goals", () => {
    const session = normalizeSession({
      tabs: [{ path: "C:/Notes/ideas.md", mode: "split", goal: { metric: "words", target: 750 } }],
    });

    expect(session.tabs[0]?.goal).toEqual({ metric: "words", target: 750 });
  });

  it("drops invalid or missing goals", () => {
    const session = normalizeSession({
      tabs: [
        { path: "C:/Notes/ideas.md", mode: "split", goal: { metric: "words", target: -5 } },
        { path: "C:/Notes/todo.md", mode: "split" },
        { path: "C:/Notes/old.md", mode: "split", goal: { metric: "words", target: 2_000_000 } },
      ],
    });

    expect(session.tabs.map((tab) => tab.goal)).toEqual([null, null, null]);
  });
});
