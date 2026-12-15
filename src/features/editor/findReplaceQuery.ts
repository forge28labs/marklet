/**
 * Pure query logic for the find & replace panel.
 *
 * Kept apart from the panel DOM so the matching behaviour can be tested
 * without a document or a CodeMirror view.
 */

export interface FindReplaceState {
  search: string;
  replace: string;
  caseSensitive: boolean;
  wholeWord: boolean;
  regexp: boolean;
}

/** Builds the regular expression a query matches with, or null when invalid. */
export function queryRegExp(state: FindReplaceState): RegExp | null {
  if (state.search.length === 0) {
    return null;
  }

  const source = state.regexp ? state.search : state.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = state.wholeWord ? `\\b(?:${source})\\b` : source;

  try {
    return new RegExp(pattern, "gd" + (state.caseSensitive ? "" : "i"));
  } catch {
    return null;
  }
}

export interface MatchCounts {
  /** Matches at or before the caret (1-based once a match is selected). */
  current: number;
  total: number;
}

/** Counts every match in the text and locates the one at or before the caret. */
export function countPatternMatches(
  text: string,
  state: FindReplaceState,
  caret: number,
): MatchCounts | { invalid: true } {
  const regexp = queryRegExp(state);

  if (regexp === null) {
    return { invalid: true };
  }

  let total = 0;
  let current = 0;

  for (const match of text.matchAll(regexp)) {
    total += 1;

    if (match.index < caret) {
      current += 1;
    }
  }

  return { current, total };
}
