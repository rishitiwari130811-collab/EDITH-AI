import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeRadialGaugeGeometry,
  buildSubjectMilestoneStages,
  computeMilestoneSummary,
  filterMilestoneSubjectsByPaper,
} from './milestoneTrackerEngine';

test('computeRadialGaugeGeometry calculates accurate circumference and strokeDashoffset', () => {
  const geom50 = computeRadialGaugeGeometry(50, 30);
  assert.equal(geom50.clampedPct, 50);
  assert.ok(Math.abs(geom50.circumference - 188.5) < 0.2);
  assert.ok(Math.abs(geom50.strokeDashoffset - geom50.circumference * 0.5) < 0.2);

  const geom100 = computeRadialGaugeGeometry(120, 30);
  assert.equal(geom100.clampedPct, 100);
  assert.equal(geom100.strokeDashoffset, 0);

  const geom0 = computeRadialGaugeGeometry(-15, 30);
  assert.equal(geom0.clampedPct, 0);
  assert.equal(geom0.strokeDashoffset, geom0.circumference);
});

test('buildSubjectMilestoneStages marks 25%, 50%, 75%, and 100% checkpoints accurately', () => {
  const stages60 = buildSubjectMilestoneStages(60);
  assert.equal(stages60.length, 4);
  assert.equal(stages60[0].reached, true); // 25%
  assert.equal(stages60[1].reached, true); // 50%
  assert.equal(stages60[2].reached, false); // 75%
  assert.equal(stages60[3].reached, false); // 100%
});

test('computeMilestoneSummary aggregates all 7 NDA subjects and responds to bonus units', () => {
  const baseline = computeMilestoneSummary([], {});
  assert.equal(baseline.subjects.length, 7);
  assert.ok(baseline.overallCompletionPct >= 50 && baseline.overallCompletionPct <= 95);

  const mathBefore = baseline.subjects.find((s) => s.subject === 'Mathematics')!;
  const boosted = computeMilestoneSummary([], { Mathematics: 3 });
  const mathAfter = boosted.subjects.find((s) => s.subject === 'Mathematics')!;

  assert.ok(mathAfter.completedUnits > mathBefore.completedUnits);
  assert.ok(mathAfter.completionPct > mathBefore.completionPct);
  assert.ok(boosted.overallCompletionPct >= baseline.overallCompletionPct);
});

test('filterMilestoneSubjectsByPaper filters Paper I Math, GAT Science, and GAT Humanities', () => {
  const summary = computeMilestoneSummary([], {});
  assert.equal(filterMilestoneSubjectsByPaper(summary.subjects, 'all').length, 7);
  assert.equal(filterMilestoneSubjectsByPaper(summary.subjects, 'paper1_math').length, 1);
  assert.equal(filterMilestoneSubjectsByPaper(summary.subjects, 'gat_science').length, 3);
  assert.equal(filterMilestoneSubjectsByPaper(summary.subjects, 'gat_humanities').length, 3);
});
