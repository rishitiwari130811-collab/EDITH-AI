export interface SpacedScheduleResult {
  nextReviewDate: string; // YYYY-MM-DD
  repetitions: number;
  intervalDays: number;
  isMastered: boolean;
}

/**
 * Calculates next spaced repetition review schedule based on Leitner intervals.
 * Consecutive correct reviews increase interval: 1 day -> 3 days -> 7 days -> 14 days -> 30 days.
 * An incorrect review resets interval back to 1 day.
 */
export function calculateNextReview(
  wasCorrect: boolean,
  currentReps: number = 0,
  baseDate: Date = new Date()
): SpacedScheduleResult {
  const intervals = [1, 3, 7, 14, 30];

  let nextReps: number;
  let nextInterval: number;

  if (wasCorrect) {
    nextReps = currentReps + 1;
    const intervalIdx = Math.min(nextReps - 1, intervals.length - 1);
    nextInterval = intervals[intervalIdx];
  } else {
    nextReps = 0;
    nextInterval = 1;
  }

  const reviewDate = new Date(baseDate.getTime());
  reviewDate.setDate(reviewDate.getDate() + nextInterval);

  const year = reviewDate.getFullYear();
  const month = String(reviewDate.getMonth() + 1).padStart(2, '0');
  const day = String(reviewDate.getDate()).padStart(2, '0');

  return {
    nextReviewDate: `${year}-${month}-${day}`,
    repetitions: nextReps,
    intervalDays: nextInterval,
    isMastered: nextReps >= 4,
  };
}

/**
 * Determines whether a given review date string is due (today or earlier).
 */
export function isReviewDue(nextReviewDateStr: string, currentDate: Date = new Date()): boolean {
  if (!nextReviewDateStr) return true;
  const year = currentDate.getFullYear();
  const month = String(currentDate.getMonth() + 1).padStart(2, '0');
  const day = String(currentDate.getDate()).padStart(2, '0');
  const todayStr = `${year}-${month}-${day}`;

  return nextReviewDateStr <= todayStr;
}
