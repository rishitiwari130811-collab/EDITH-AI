import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MILITARY_RANK_TIERS,
  DAILY_MICRO_DRILLS,
  calculateOfficerTotalXp,
  computeRankProgress,
  getNextMicroDrill,
} from './retentionEngine';

test('calculateOfficerTotalXp scales deterministically with tasks, mastery, focus, and drills', () => {
  const base = calculateOfficerTotalXp({
    completedTasksCount: 0,
    masteredTopicsCount: 0,
    learningTopicsCount: 0,
    focusMinutesThisWeek: 0,
    waterIntakeMl: 0,
    microDrillsSolvedCount: 0,
    bonusXp: 0,
  });
  assert.equal(base, 180);

  const active = calculateOfficerTotalXp({
    completedTasksCount: 3, // +135
    masteredTopicsCount: 2, // +220
    learningTopicsCount: 4, // +140
    focusMinutesThisWeek: 100, // +120
    waterIntakeMl: 1500, // +50
    microDrillsSolvedCount: 2, // +60
    bonusXp: 25, // +25
  });
  assert.equal(active, 180 + 135 + 220 + 140 + 120 + 50 + 60 + 25);
});

test('computeRankProgress maps XP to correct military rank and percentage progress', () => {
  const r1 = computeRankProgress(250, 5);
  assert.equal(r1.currentRank.shortRank, 'GC Cadet');
  assert.equal(r1.nextRank?.shortRank, 'Cpl. Cadet');
  assert.ok(r1.progressPercent > 0 && r1.progressPercent < 100);
  assert.equal(r1.streakDays, 5);

  const rMax = computeRankProgress(2600, 14);
  assert.equal(
    rMax.currentRank.id,
    MILITARY_RANK_TIERS[MILITARY_RANK_TIERS.length - 1].id
  );
  assert.equal(rMax.nextRank, null);
  assert.equal(rMax.progressPercent, 100);
});

test('getNextMicroDrill prioritizes unsolved micro-drills and cycles cleanly', () => {
  assert.ok(DAILY_MICRO_DRILLS.length >= 5);
  const first = DAILY_MICRO_DRILLS[0];
  const next = getNextMicroDrill(first.id, [first.id]);
  assert.notEqual(next.id, first.id);

  // When all are solved, still cycles to next item without throwing
  const allIds = DAILY_MICRO_DRILLS.map((d) => d.id);
  const cycled = getNextMicroDrill(first.id, allIds);
  assert.equal(cycled.id, DAILY_MICRO_DRILLS[1].id);
});
