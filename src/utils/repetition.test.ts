import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateNextReview, isReviewDue } from './repetition.ts';

test('calculateNextReview scales interval on consecutive successful recall', () => {
  const base = new Date('2026-10-18T00:00:00Z');
  
  // First correct review: interval is 1 day
  const r1 = calculateNextReview(true, 0, base);
  assert.equal(r1.repetitions, 1);
  assert.equal(r1.intervalDays, 1);
  assert.equal(r1.isMastered, false);
  assert.equal(r1.nextReviewDate, '2026-10-19');

  // Second correct review: interval is 3 days
  const r2 = calculateNextReview(true, 1, base);
  assert.equal(r2.repetitions, 2);
  assert.equal(r2.intervalDays, 3);
  assert.equal(r2.nextReviewDate, '2026-10-21');

  // Fourth correct review: marks as mastered
  const r4 = calculateNextReview(true, 3, base);
  assert.equal(r4.repetitions, 4);
  assert.equal(r4.intervalDays, 14);
  assert.equal(r4.isMastered, true);
});

test('calculateNextReview resets interval to 1 day on incorrect answer', () => {
  const base = new Date('2026-10-18T00:00:00Z');
  const rFail = calculateNextReview(false, 3, base);
  assert.equal(rFail.repetitions, 0);
  assert.equal(rFail.intervalDays, 1);
  assert.equal(rFail.isMastered, false);
  assert.equal(rFail.nextReviewDate, '2026-10-19');
});

test('isReviewDue correctly checks dates', () => {
  const today = new Date('2026-10-18T10:00:00Z');
  assert.equal(isReviewDue('2026-10-17', today), true);
  assert.equal(isReviewDue('2026-10-18', today), true);
  assert.equal(isReviewDue('2026-10-19', today), false);
});
