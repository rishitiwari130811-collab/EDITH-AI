import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculate1600mReferenceSplits,
  evaluateSplitPerformance,
  filterGpsSample,
  calculateDailyReadiness,
  evaluateExamReadiness,
  recommendExerciseProgression,
  formatSplitTime,
  calculateRunSpeedKmh,
  ExamProfileConfig,
} from './apexEngine';

describe('Operation Apex Pure Engine (apexEngine.ts)', () => {
  it('calculates exact 1,600m reference splits for 5:30 (330 seconds)', () => {
    const summary = calculate1600mReferenceSplits(330);
    assert.equal(summary.targetDistanceMeters, 1600);
    assert.equal(summary.targetTotalSeconds, 330);
    assert.equal(summary.formattedTargetTime, '5:30');
    assert.equal(summary.requiredAverageSpeedKmh, 17.45);
    assert.equal(summary.splits.length, 4);

    assert.equal(summary.splits[0].distanceMeters, 400);
    assert.equal(summary.splits[0].targetCumulativeSeconds, 82.5);
    assert.equal(summary.splits[0].formattedCumulative, '1:22.5');

    assert.equal(summary.splits[1].distanceMeters, 800);
    assert.equal(summary.splits[1].targetCumulativeSeconds, 165.0);
    assert.equal(summary.splits[1].formattedCumulative, '2:45.0');

    assert.equal(summary.splits[2].distanceMeters, 1200);
    assert.equal(summary.splits[2].targetCumulativeSeconds, 247.5);
    assert.equal(summary.splits[2].formattedCumulative, '4:07.5');

    assert.equal(summary.splits[3].distanceMeters, 1600);
    assert.equal(summary.splits[3].targetCumulativeSeconds, 330.0);
    assert.equal(summary.splits[3].formattedCumulative, '5:30.0');
  });

  it('evaluates split performance ahead, on_target, and behind accurately', () => {
    const ahead = evaluateSplitPerformance(400, 80.0, 82.5);
    assert.equal(ahead.status, 'ahead');
    assert.equal(ahead.deltaSeconds, -2.5);
    assert.equal(ahead.formattedDelta, '-2.5s Ahead');

    const behind = evaluateSplitPerformance(1600, 352.0, 330.0);
    assert.equal(behind.status, 'behind');
    assert.equal(behind.deltaSeconds, 22.0);
    assert.equal(behind.formattedDelta, '+22.0s Behind');

    const onTarget = evaluateSplitPerformance(800, 165.2, 165.0);
    assert.equal(onTarget.status, 'on_target');
  });

  it('rejects low-accuracy GPS readings and implausible teleport jumps', () => {
    const p1 = { lat: 24.5362, lng: 81.3037, accuracyMeters: 8, timestampMs: 1000 };
    const lowAcc = { lat: 24.5365, lng: 81.3040, accuracyMeters: 65, timestampMs: 5000 };
    const resLowAcc = filterGpsSample(p1, lowAcc);
    assert.equal(resLowAcc.accepted, false);
    assert.equal(resLowAcc.reason, 'low_accuracy');

    // Jump of ~3.3 km in 2 seconds -> implausible human running speed
    const teleport = { lat: 24.5662, lng: 81.3037, accuracyMeters: 10, timestampMs: 3000 };
    const resTeleport = filterGpsSample(p1, teleport);
    assert.equal(resTeleport.accepted, false);
    assert.equal(resTeleport.reason, 'implausible_gps_jump');

    // Realistic 15 meters in 3 seconds (~5 m/s = 18 km/h)
    const validNext = { lat: 24.536335, lng: 81.3037, accuracyMeters: 6, timestampMs: 4000 };
    const resValid = filterGpsSample(p1, validNext);
    assert.equal(resValid.accepted, true);
    assert.ok(resValid.distanceDeltaMeters > 12 && resValid.distanceDeltaMeters < 18);
    assert.ok(resValid.speedKmh > 14 && resValid.speedKmh < 22);
  });

  it('never fabricates a readiness score when daily check-in is missing, and triggers safety hold on pain/illness', () => {
    const unlogged = calculateDailyReadiness(null);
    assert.equal(unlogged.logged, false);
    assert.equal(unlogged.score, null);
    assert.equal(unlogged.statusLabel, 'Not Logged');

    const safetyHold = calculateDailyReadiness({
      sleepHours: 7.5,
      sleepQuality: 4,
      energyLevel: 4,
      moodState: 'focused',
      muscleSoreness: 2,
      soreAreas: ['Shins'],
      fatigueLevel: 2,
      motivationLevel: 5,
      hydrationYesterdayResult: 'met',
      painOrIllnessWarning: 'joint_pain',
      painNotes: 'Sharp medial shin pain on impact',
      completedAcademyToday: false,
    });
    assert.equal(safetyHold.statusLabel, 'Safety Hold');
    assert.equal(safetyHold.directive, 'Stop high-intensity training — Safety & Medical Rest');

    const peak = calculateDailyReadiness({
      sleepHours: 8,
      sleepQuality: 5,
      energyLevel: 4,
      moodState: 'motivated',
      muscleSoreness: 1,
      soreAreas: [],
      fatigueLevel: 1,
      motivationLevel: 5,
      hydrationYesterdayResult: 'met',
      painOrIllnessWarning: 'none',
      completedAcademyToday: false,
    });
    assert.equal(peak.logged, true);
    assert.ok((peak.score ?? 0) >= 85);
    assert.equal(peak.directive, 'Train as planned');
  });

  it('evaluates exam readiness while keeping official requirements separate from personal targets', () => {
    const mockArmyExam: ExamProfileConfig = {
      id: 'army_agniveer_gd',
      title: 'Army Agniveer GD',
      authority: 'Indian Army',
      recruitmentCycle: '2026–2027 CEE & Rally',
      officialSourceUrl: 'https://joinindianarmy.nic.in',
      lastVerifiedDate: '2026-10-01',
      verificationStatus: 'Official Notification Baseline',
      notes: 'Group I: 5:30 (60 marks), Group II: 5:31–5:45 (48 marks)',
      events: [
        {
          id: 'run_1600m',
          eventName: '1,600m Run',
          unit: 'seconds',
          officialStandardValue: 345, // 5:45 Group II cutoff
          officialExcellentValue: 330, // 5:30 Group I
          officialDisplay: '5:30 (Group I) / 5:45 (Group II)',
          personalTargetValue: 330, // 5:30 personal target
          personalTargetDisplay: '5:30',
          lowerIsBetter: true,
        },
      ],
    };

    // Latest run is 5:40 (340s): meets official Group II (<=345s) but 10s behind personal target (330s)
    const evals = evaluateExamReadiness(mockArmyExam, {
      run_1600m: { best: 338, latest: 340 },
    });
    assert.equal(evals[0].meetsOfficial, true);
    assert.equal(evals[0].meetsPersonalTarget, false);
    assert.equal(evals[0].readinessState, 'Ready');
    assert.equal(evals[0].gapToPersonalTargetFormatted, 'Need -10s (0:10)');
  });

  it('recommends progressive overload accurately based on sets, reps, and RPE', () => {
    const adv = recommendExerciseProgression(4, 4, 15, 15, 3);
    assert.equal(adv.badge, 'Advance Progression');

    const regress = recommendExerciseProgression(3, 4, 5, 15, 5);
    assert.equal(regress.badge, 'Regress for Form');
  });

  it('formats split time and calculates speed cleanly', () => {
    assert.equal(formatSplitTime(82.5, true), '1:22.5');
    assert.equal(calculateRunSpeedKmh(1600, 330), 17.45);
  });
});
