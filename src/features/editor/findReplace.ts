import {
  SearchQuery,
  closeSearchPanel,
  findNext,
  findPrevious,
  replaceAll,
  replaceNext,
  setSearchQuery,
} from "@codemirror/search";
import type { EditorView, Panel, ViewUpdate } from "@codemirror/view";

import { countPatternMatches, type FindReplaceState } from "./findReplaceQuery";

/**
 * A styled find & replace panel for the editor.
 *
 * The default CodeMirror search panel is replaced with one that matches the
 * application chrome and shows a live match count. The search extension still
 * does the work: highlighting, navigation and replacement run through the
 * standard commands, driven by the query this panel dispatches.
 */

const CLASS_PREFIX = "cm-findReplace";

function button(
  label: string,
  title: string,
  onClick: (event: MouseEvent) => void,
): HTMLButtonElement {
  const element = document.createElement("button");
  element.type = "button";
  element.className = `${CLASS_PREFIX}-button`;
  element.textContent = label;
  element.title = title;
  element.addEventListener("mousedown", (event) => event.preventDefault());
  element.addEventListener("click", onClick);

  return element;
}

function toggleButton(label: string, title: string): HTMLButtonElement {
  const element = button(label, title, () => {
    element.setAttribute(
      "aria-pressed",
      element.getAttribute("aria-pressed") === "true" ? "false" : "true",
    );
    element.dispatchEvent(new CustomEvent("findReplaceChange", { bubbles: true }));
  });
  element.setAttribute("aria-pressed", "false");

  return element;
}

function row(): HTMLDivElement {
  const element = document.createElement("div");
  element.className = `${CLASS_PREFIX}-row`;

  return element;
}

function textInput(placeholder: string, ariaLabel: string): HTMLInputElement {
  const element = document.createElement("input");
  element.type = "text";
  element.placeholder = placeholder;
  element.setAttribute("aria-label", ariaLabel);
  element.className = `${CLASS_PREFIX}-input`;
  element.spellcheck = false;

  return element;
}

/** Refreshes the match count from the current document and caret. */
function refreshCountFromView(view: EditorView, state: FindReplaceState): string {
  if (state.search.length === 0) {
    return "";
  }

  const result = countPatternMatches(
    view.state.doc.toString(),
    state,
    view.state.selection.main.head,
  );

  if ("invalid" in result) {
    return state.regexp ? "Invalid pattern" : "No matches";
  }

  return result.total === 0
    ? "No matches"
    : `${Math.min(result.current + 1, result.total)}/${result.total}`;
}

export function createFindReplacePanel(view: EditorView): Panel {
  const state: FindReplaceState = {
    search: "",
    replace: "",
    caseSensitive: false,
    wholeWord: false,
    regexp: false,
  };

  const dom = document.createElement("div");
  dom.className = `${CLASS_PREFIX}`;

  // --- Find row -----------------------------------------------------------
  const findRow = row();
  const searchInput = textInput("Find", "Find");
  const countLabel = document.createElement("span");
  countLabel.className = `${CLASS_PREFIX}-count`;
  const previousButton = button("‹", "Previous match (Shift+Enter)", () => findPrevious(view));
  const nextButton = button("›", "Next match (Enter)", () => findNext(view));
  findRow.append(searchInput, countLabel, previousButton, nextButton);

  // --- Replace row --------------------------------------------------------
  const replaceRow = row();
  const replaceInput = textInput("Replace with", "Replace with");
  const replaceButton = button("Replace", "Replace next match", () => replaceNext(view));
  const replaceAllButton = button("Replace all", "Replace every match", () => replaceAll(view));
  replaceRow.append(replaceInput, replaceButton, replaceAllButton);

  // --- Options row --------------------------------------------------------
  const optionsRow = row();
  optionsRow.className += ` ${CLASS_PREFIX}-options`;
  const caseButton = toggleButton("Aa", "Match case");
  const wordButton = toggleButton("Whole word", "Whole word");
  wordButton.textContent = "ab|";
  const regexpButton = toggleButton("Regular expression", "Regular expression");
  regexpButton.textContent = ".*";
  const closeButton = button("×", "Close (Escape)", () => closeSearchPanel(view));
  closeButton.className = `${CLASS_PREFIX}-button ${CLASS_PREFIX}-close`;
  optionsRow.append(caseButton, wordButton, regexpButton, closeButton);

  // --- Query plumbing -----------------------------------------------------

  let queryTimer: number | undefined;

  const buildQuery = () =>
    new SearchQuery({
      search: state.search,
      replace: state.replace,
      caseSensitive: state.caseSensitive,
      wholeWord: state.wholeWord,
      regexp: state.regexp,
    });

  const refreshCount = () => {
    const text = refreshCountFromView(view, state);
    countLabel.textContent = text;
    countLabel.className = `${CLASS_PREFIX}-count${text === "Invalid pattern" ? ` ${CLASS_PREFIX}-countError` : ""}`;
  };

  const applyQuery = (navigate: boolean) => {
    view.dispatch({ effects: setSearchQuery.of(buildQuery()) });

    if (navigate && state.search.length > 0) {
      findNext(view);
    }

    refreshCount();
  };

  const scheduleApply = () => {
    window.clearTimeout(queryTimer);
    queryTimer = window.setTimeout(() => applyQuery(false), 120);
  };

  searchInput.addEventListener("input", () => {
    state.search = searchInput.value;
    scheduleApply();
  });

  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      applyQuery(true);
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeSearchPanel(view);
    }
  });

  replaceInput.addEventListener("input", () => {
    state.replace = replaceInput.value;
    // Only the replacement changed; refresh the query without moving.
    view.dispatch({ effects: setSearchQuery.of(buildQuery()) });
  });

  replaceInput.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeSearchPanel(view);
    }
  });

  for (const [element, key] of [
    [caseButton, "caseSensitive"],
    [wordButton, "wholeWord"],
    [regexpButton, "regexp"],
  ] as const) {
    element.addEventListener("findReplaceChange", () => {
      state[key] = element.getAttribute("aria-pressed") === "true";
      applyQuery(false);
    });
  }

  dom.append(findRow, replaceRow, optionsRow);

  return {
    dom,
    mount: () => {
      searchInput.focus();
    },
    update: (update: ViewUpdate) => {
      if (update.docChanged || update.selectionSet) {
        refreshCount();
      }
    },
  };
}
