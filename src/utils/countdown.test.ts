import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateDaysRemaining, isValidDateFormat } from './countdown.ts';

test('calculateDaysRemaining calculates correct days difference', () => {
  const from = new Date(2026, 9, 18); // Oct 18, 2026
  const target = '2026-10-28';
  assert.equal(calculateDaysRemaining(target, from), 10);
});

test('calculateDaysRemaining clamps past dates to 0', () => {
  const from = new Date(2027, 5, 1);
  const target = '2027-04-11';
  assert.equal(calculateDaysRemaining(target, from), 0);
});

test('isValidDateFormat validates YYYY-MM-DD properly', () => {
  assert.equal(isValidDateFormat('2027-04-11'), true);
  assert.equal(isValidDateFormat('2027-02-29'), false); // 2027 is not leap year
  assert.equal(isValidDateFormat('invalid-date'), false);
  assert.equal(isValidDateFormat(''), false);
});
