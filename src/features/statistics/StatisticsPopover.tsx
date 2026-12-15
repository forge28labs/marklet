import { useEffect, useId, useMemo, useRef, useState } from "react";

import {
  computeDocumentStatistics,
  computeGoalProgress,
  formatCount,
  formatReadingEstimate,
  GOAL_METRICS,
  MAX_GOAL_TARGET,
  normalizeWritingGoal,
  type WritingGoal,
} from "./statistics";
import styles from "./StatisticsPopover.module.css";

interface StatisticsPopoverProps {
  content: string;
  goal: WritingGoal | null;
  onSetGoal: (goal: WritingGoal | null) => void;
  onClose: () => void;
}

/** One labelled statistic row in the panel. */
function Statistic({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.statistic}>
      <dt className={styles.statisticLabel}>{label}</dt>
      <dd className={styles.statisticValue}>{value}</dd>
    </div>
  );
}

export function StatisticsPopover({ content, goal, onSetGoal, onClose }: StatisticsPopoverProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const [draftGoal, setDraftGoal] = useState(goal);
  const [goalDraft, setGoalDraft] = useState(goal === null ? "" : String(goal.target));
  const [metricDraft, setMetricDraft] = useState<WritingGoal["metric"]>(
    goal === null ? "words" : goal.metric,
  );

  const statistics = useMemo(() => computeDocumentStatistics(content), [content]);
  const progress = computeGoalProgress(statistics, goal);

  // Reset the drafts when a different document (or session restore) swaps the
  // goal underneath the open panel.
  if (draftGoal !== goal) {
    setDraftGoal(goal);
    setGoalDraft(goal === null ? "" : String(goal.target));
    setMetricDraft(goal === null ? "words" : goal.metric);
  }

  // Close on Escape and on any click outside the panel.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      }
    };

    const onMouseDown = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("mousedown", onMouseDown, true);

    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("mousedown", onMouseDown, true);
    };
  }, [onClose]);

  const applyGoal = () => {
    const trimmed = goalDraft.trim();

    if (trimmed.length === 0) {
      onSetGoal(null);
      return;
    }

    onSetGoal(normalizeWritingGoal({ metric: metricDraft, target: Number(trimmed) }));
  };

  const submitGoal = (event: React.FormEvent) => {
    event.preventDefault();
    applyGoal();
    inputRef.current?.blur();
  };

  const clearGoal = () => {
    onSetGoal(null);
    setGoalDraft("");
  };

  return (
    <div
      aria-labelledby={titleId}
      className={styles.panel}
      onClick={(event) => event.stopPropagation()}
      ref={panelRef}
      role="dialog"
    >
      <h2 className={styles.title} id={titleId}>
        Statistics
      </h2>

      <dl className={styles.statistics}>
        <Statistic label="Words" value={formatCount(statistics.words)} />
        <Statistic
          label="Characters"
          value={`${formatCount(statistics.characters)} / ${formatCount(
            statistics.charactersWithoutSpaces,
          )}`}
        />
        <Statistic label="Sentences" value={formatCount(statistics.sentences)} />
        <Statistic label="Paragraphs" value={formatCount(statistics.paragraphs)} />
        <Statistic label="Lines" value={formatCount(statistics.lines)} />
        <Statistic label="Headings" value={formatCount(statistics.headings)} />
        <Statistic label="Reading time" value={formatReadingEstimate(statistics.words)} />
      </dl>

      <form className={styles.goal} onSubmit={submitGoal}>
        <h3 className={styles.goalTitle}>Writing goal</h3>
        <div className={styles.goalRow}>
          <input
            aria-label="Goal target"
            className={styles.goalInput}
            inputMode="numeric"
            max={MAX_GOAL_TARGET}
            min={1}
            onBlur={applyGoal}
            onChange={(event) => setGoalDraft(event.target.value)}
            placeholder="Target…"
            ref={inputRef}
            type="number"
            value={goalDraft}
          />
          <select
            aria-label="Goal metric"
            className={styles.goalMetric}
            onChange={(event) => {
              const metric = event.target.value as WritingGoal["metric"];
              setMetricDraft(metric);

              // Applying a metric switch keeps any entered target.
              if (goalDraft.trim().length > 0) {
                onSetGoal(normalizeWritingGoal({ metric, target: Number(goalDraft) }));
              }
            }}
            value={metricDraft}
          >
            {GOAL_METRICS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {goal !== null ? (
            <button
              className={styles.goalClear}
              onClick={clearGoal}
              title="Remove the writing goal"
              type="button"
            >
              Clear
            </button>
          ) : null}
        </div>

        {progress ? (
          <div className={styles.progress}>
            <div aria-hidden="true" className={styles.progressTrack} role="presentation">
              <div
                className={`${styles.progressBar} ${
                  progress.reached ? styles.progressBarReached : ""
                }`}
                style={{ width: `${Math.round(progress.ratio * 100)}%` }}
              />
            </div>
            <p className={styles.progressText}>
              {progress.reached
                ? `Goal reached — ${formatCount(progress.written)} of ${formatCount(
                    progress.goal.target,
                  )} ${progress.goal.metric}`
                : `${formatCount(progress.written)} of ${formatCount(progress.goal.target)} ${
                    progress.goal.metric
                  }, ${formatCount(progress.remaining)} to go`}
            </p>
          </div>
        ) : null}
      </form>
    </div>
  );
}
