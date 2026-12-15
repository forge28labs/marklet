import {
  computeGoalProgress,
  formatCount,
  type DocumentStatistics,
  type WritingGoal,
} from "./statistics";
import styles from "./GoalBar.module.css";

interface GoalBarProps {
  statistics: DocumentStatistics;
  goal: WritingGoal;
}

/**
 * A slim full-width progress strip docked above the status bar, so an active
 * writing goal is visible while writing without opening the statistics panel.
 */
export function GoalBar({ statistics, goal }: GoalBarProps) {
  const progress = computeGoalProgress(statistics, goal);

  if (progress === null) {
    return null;
  }

  return (
    <div
      aria-label={`Writing goal: ${formatCount(progress.written)} of ${formatCount(
        goal.target,
      )} ${goal.metric}`}
      className={styles.goalBar}
      role="status"
    >
      <div aria-hidden="true" className={styles.track}>
        <div
          className={`${styles.fill} ${progress.reached ? styles.fillReached : ""}`}
          style={{ width: `${Math.round(progress.ratio * 100)}%` }}
        />
      </div>
      <span className={styles.status}>
        {progress.reached
          ? `Goal reached · ${formatCount(progress.written)} / ${formatCount(goal.target)}`
          : `${formatCount(progress.written)} / ${formatCount(goal.target)} ${goal.metric}`}
      </span>
    </div>
  );
}
