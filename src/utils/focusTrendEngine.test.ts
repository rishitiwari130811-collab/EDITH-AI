import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_WEEKLY_FOCUS_DATA,
  computeWeeklyFocusSummary,
  applyFocusSessionToTrendPoints,
} from './focusTrendEngine';

test('computeWeeklyFocusSummary calculates accurate 7-day focus averages, peak day, and positive trend', () => {
  const summary = computeWeeklyFocusSummary(DEFAULT_WEEKLY_FOCUS_DATA);
  assert.equal(summary.points.length, 7);
  assert.ok(summary.avgFocusScore >= 80 && summary.avgFocusScore <= 95);
  assert.equal(summary.peakFocusScore, 94);
  assert.equal(summary.peakDayLabel, 'Sat');
  assert.ok(summary.totalWeeklyMinutes > 800);
  assert.ok(summary.weekOverWeekDeltaPct > 0);
  assert.equal(summary.trendDirection, 'ascending');
  assert.equal(summary.consistencyDaysCount, 4);
});

test('computeWeeklyFocusSummary dynamically incorporates extra focus minutes and distraction penalties for today', () => {
  const base = computeWeeklyFocusSummary(DEFAULT_WEEKLY_FOCUS_DATA, 0, 0);
  const boosted = computeWeeklyFocusSummary(DEFAULT_WEEKLY_FOCUS_DATA, 30, 0);

  const baseToday = base.points[6];
  const boostedToday = boosted.points[6];

  assert.equal(boostedToday.focusMinutes, baseToday.focusMinutes + 30);
  assert.ok(boostedToday.focusScore > baseToday.focusScore);
  assert.ok(boosted.totalWeeklyMinutes === base.totalWeeklyMinutes + 30);
});

test('applyFocusSessionToTrendPoints updates the targeted weekday focus score, minutes, and session count', () => {
  const updated = applyFocusSessionToTrendPoints(
    DEFAULT_WEEKLY_FOCUS_DATA,
    'Wed',
    25,
    'Physics Optics'
  );
  const wed = updated.find((d) => d.dayKey === 'Wed')!;
  const origWed = DEFAULT_WEEKLY_FOCUS_DATA.find((d) => d.dayKey === 'Wed')!;

  assert.equal(wed.focusMinutes, origWed.focusMinutes + 25);
  assert.ok(wed.focusScore > origWed.focusScore);
  assert.equal(wed.sessionsCompleted, origWed.sessionsCompleted + 1);
  assert.equal(wed.dominantSubject, 'Physics Optics');
});
