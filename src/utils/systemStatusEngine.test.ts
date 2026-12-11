import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHECK_IN_OPTIONS,
  WEEKDAY_ORDER,
  buildReadinessSvgGeometry,
  computeHolographicFocusAura,
  computeSystemReadinessTelemetry,
} from './systemStatusEngine';

test('computeSystemReadinessTelemetry produces valid mission-readiness metrics and 10-point score', () => {
  const telemetry = computeSystemReadinessTelemetry({
    checkInId: 'combat_ready',
    checkedDays: ['MO', 'TU', 'WE', 'TH', 'FR', 'SA'],
    livePulseOffset: 1,
    masteryPercent: 78,
    hydrationPercent: 80,
  });

  assert.equal(telemetry.checkIn.id, 'combat_ready');
  assert.ok(telemetry.readinessPercent >= 80 && telemetry.readinessPercent <= 99);
  assert.ok(Number(telemetry.readinessScore10) >= 8.0);
  assert.equal(telemetry.checkedDaysCount, 6);
  assert.equal(telemetry.series.length, 7);
  assert.equal(telemetry.series[telemetry.series.length - 1].slotLabel, 'LIVE');
});

test('computeSystemReadinessTelemetry responds dynamically to daily check-in changes', () => {
  const combat = computeSystemReadinessTelemetry({ checkInId: 'combat_ready' });
  const fatigued = computeSystemReadinessTelemetry({ checkInId: 'fatigued_push' });

  assert.ok(
    combat.readinessPercent > fatigued.readinessPercent,
    `Expected combat_ready (${combat.readinessPercent}) > fatigued_push (${fatigued.readinessPercent})`
  );
  assert.notEqual(combat.chartGeometry.smoothPathD, fatigued.chartGeometry.smoothPathD);
});

test('buildReadinessSvgGeometry generates valid SVG path commands and bounded coordinates', () => {
  const sampleSeries = [
    { slotLabel: '06:00', readinessPct: 72, focusMinutes: 25 },
    { slotLabel: '12:00', readinessPct: 86, focusMinutes: 45 },
    { slotLabel: 'LIVE', readinessPct: 91, focusMinutes: 55 },
  ];
  const geo = buildReadinessSvgGeometry(sampleSeries, 240, 64);

  assert.equal(geo.width, 240);
  assert.equal(geo.height, 64);
  assert.equal(geo.coordinates.length, 3);
  assert.ok(geo.smoothPathD.startsWith('M '));
  assert.ok(geo.smoothPathD.includes(' C '));
  assert.ok(geo.areaPathD.endsWith(' Z'));
  assert.equal(geo.minPct, 72);
  assert.equal(geo.maxPct, 91);

  for (const coord of geo.coordinates) {
    assert.ok(coord.x >= 10 && coord.x <= 230);
    assert.ok(coord.y >= 10 && coord.y <= 54);
  }
});

test('CHECK_IN_OPTIONS and WEEKDAY_ORDER cover all daily check-in states and 7 weekdays', () => {
  assert.equal(CHECK_IN_OPTIONS.length, 4);
  assert.equal(WEEKDAY_ORDER.length, 7);
});

test('computeHolographicFocusAura computes concentric glow rings and tier states for focus levels', () => {
  const overdrive = computeHolographicFocusAura({
    readinessPercent: 94,
    cognitiveSyncPct: 88,
    staminaIndexPct: 85,
    timerRunning: true,
    focusMinutesThisWeek: 240,
  });

  assert.equal(overdrive.tier, 'OVERDRIVE');
  assert.ok(overdrive.focusLevelPct >= 90 && overdrive.focusLevelPct <= 99);
  assert.equal(overdrive.nodes.length, 3);
  assert.ok(overdrive.coreRingDashOffset < overdrive.coreRingCircumference * 0.15);

  const recovery = computeHolographicFocusAura({
    readinessPercent: 66,
    cognitiveSyncPct: 64,
    staminaIndexPct: 62,
    timerRunning: false,
    focusMinutesThisWeek: 30,
    overrideTier: 'RECOVERY_PULSE',
  });

  assert.equal(recovery.tier, 'RECOVERY_PULSE');
  assert.ok(recovery.focusLevelPct < overdrive.focusLevelPct);
  assert.ok(recovery.coreRingDashOffset > overdrive.coreRingDashOffset);
});

