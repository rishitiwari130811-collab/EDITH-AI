/**
 * OPERATION APEX // HUMAN PERFORMANCE SYSTEM
 * Pure calculation, GPS filtering, split analysis, readiness scoring, and exam gap engine.
 */

export interface ReferenceSplit {
  distanceMeters: 400 | 800 | 1200 | 1600;
  label: string;
  targetCumulativeSeconds: number;
  targetLapSeconds: number;
  formattedCumulative: string;
  formattedLap: string;
}

export interface RunTargetSummary {
  targetDistanceMeters: number;
  targetTotalSeconds: number;
  formattedTargetTime: string;
  requiredPaceSecondsPerKm: number;
  formattedRequiredPace: string;
  requiredAverageSpeedKmh: number;
  splits: ReferenceSplit[];
}

export interface SplitComparisonResult {
  distanceMeters: number;
  targetSeconds: number;
  actualSeconds: number;
  deltaSeconds: number;
  status: 'ahead' | 'on_target' | 'behind';
  formattedDelta: string;
}

export interface GpsPointSample {
  lat: number;
  lng: number;
  accuracyMeters: number;
  timestampMs: number;
  speedMps?: number | null;
}

export interface ReadinessInput {
  sleepHours: number;
  sleepQuality: 1 | 2 | 3 | 4 | 5;
  energyLevel: 1 | 2 | 3 | 4 | 5;
  moodState: 'calm' | 'focused' | 'motivated' | 'fatigued' | 'stressed';
  muscleSoreness: 1 | 2 | 3 | 4 | 5; // 1 = none/fresh, 5 = severe
  soreAreas: string[];
  fatigueLevel: 1 | 2 | 3 | 4 | 5; // 1 = fresh, 5 = exhausted
  motivationLevel: 1 | 2 | 3 | 4 | 5;
  hydrationYesterdayResult: 'met' | 'partial' | 'low';
  painOrIllnessWarning: 'none' | 'mild_tightness' | 'joint_pain' | 'illness_dizziness';
  painNotes?: string;
  completedAcademyToday: boolean;
}

export interface ReadinessEvaluation {
  logged: boolean;
  score: number | null;
  statusLabel: 'Peak Readiness' | 'Moderate Readiness' | 'Elevated Fatigue' | 'Recovery Priority' | 'Safety Hold' | 'Not Logged';
  directive:
    | 'Train as planned'
    | 'Reduce intensity by 15–20%'
    | 'Substitute lighter mobility & technique session'
    | 'Prioritize recovery & hydration'
    | 'Stop high-intensity training — Safety & Medical Rest'
    | 'Complete daily check-in';
  reason: string;
  formulaBreakdown: {
    sleepDurationPts: number;
    sleepQualityPts: number;
    energyPts: number;
    sorenessPts: number;
    fatiguePts: number;
    academyLoadAdjustment: number;
  } | null;
}

export interface ExamEventRequirement {
  id: string;
  eventName: string;
  unit: 'seconds' | 'reps' | 'feet' | 'meters' | 'minutes' | 'boolean';
  officialStandardValue: number;
  officialExcellentValue?: number;
  officialDisplay: string;
  personalTargetValue: number;
  personalTargetDisplay: string;
  lowerIsBetter: boolean;
}

export interface ExamProfileConfig {
  id: 'army_agniveer_gd' | 'agniveer_vayu' | 'ssc_gd' | 'custom_exam';
  title: string;
  authority: string;
  recruitmentCycle: string;
  officialSourceUrl: string;
  lastVerifiedDate: string;
  verificationStatus: 'Official Notification Baseline' | 'User-Editable Custom Profile';
  notes: string;
  events: ExamEventRequirement[];
}

export interface ExamEventEvaluation {
  eventId: string;
  eventName: string;
  officialDisplay: string;
  personalTargetDisplay: string;
  bestValue: number | null;
  latestValue: number | null;
  bestFormatted: string;
  latestFormatted: string;
  meetsOfficial: boolean;
  meetsPersonalTarget: boolean;
  gapToOfficialFormatted: string;
  gapToPersonalTargetFormatted: string;
  readinessState: 'Ready' | 'Close to Standard' | 'Needs Improvement' | 'Not Tested Yet';
}

/**
 * Formats seconds into M:SS.d (with tenths when fractional) or M:SS.
 */
export function formatSplitTime(totalSeconds: number, includeTenths = false): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00';
  const rounded = includeTenths ? Math.round(totalSeconds * 10) / 10 : Math.round(totalSeconds);
  const mins = Math.floor(rounded / 60);
  const rem = rounded - mins * 60;
  if (includeTenths) {
    const wholeSecs = Math.floor(rem);
    const tenths = Math.round((rem - wholeSecs) * 10);
    const secStr = wholeSecs < 10 ? `0${wholeSecs}` : `${wholeSecs}`;
    return `${mins}:${secStr}.${tenths}`;
  }
  const secs = Math.round(rem);
  const secStr = secs < 10 ? `0${secs}` : `${secs}`;
  return `${mins}:${secStr}`;
}

/**
 * Formats duration in milliseconds into MM:SS.d for live drift-free stopwatch display.
 */
export function formatStopwatchMs(elapsedMs: number): { main: string; tenths: string } {
  const clamped = Math.max(0, elapsedMs);
  const totalSeconds = clamped / 1000;
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  const tenths = Math.floor((clamped % 1000) / 100);
  return {
    main: `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`,
    tenths: `.${tenths}`,
  };
}

/**
 * Formats pace in seconds per km to "M:SS /km".
 */
export function formatPaceMinPerKm(secondsPerKm: number): string {
  if (!Number.isFinite(secondsPerKm) || secondsPerKm <= 0) return '--:-- /km';
  return `${formatSplitTime(secondsPerKm, false)} /km`;
}

/**
 * Calculates speed in km/h from distance (meters) and time (seconds).
 */
export function calculateRunSpeedKmh(distanceMeters: number, durationSeconds: number): number {
  if (!Number.isFinite(distanceMeters) || !Number.isFinite(durationSeconds) || distanceMeters <= 0 || durationSeconds <= 0) {
    return 0;
  }
  const km = distanceMeters / 1000;
  const hours = durationSeconds / 3600;
  return Math.round((km / hours) * 100) / 100;
}

/**
 * Calculates pace in seconds per km from distance (meters) and time (seconds).
 */
export function calculatePaceSecondsPerKm(distanceMeters: number, durationSeconds: number): number {
  if (!Number.isFinite(distanceMeters) || !Number.isFinite(durationSeconds) || distanceMeters <= 0 || durationSeconds <= 0) {
    return 0;
  }
  return Math.round((durationSeconds / (distanceMeters / 1000)) * 100) / 100;
}

/**
 * Computes the 1,600m target breakdown and exact 400m, 800m, 1200m, 1600m reference splits.
 * Default target: 330 seconds (5:30.0) -> 400m = 82.5s (1:22.5), 800m = 165.0s (2:45.0),
 * 1200m = 247.5s (4:07.5), 1600m = 330.0s (5:30.0), avg speed = 17.45 km/h.
 */
export function calculate1600mReferenceSplits(targetTotalSeconds = 330): RunTargetSummary {
  const safeTarget = Math.max(180, Math.min(1200, Number(targetTotalSeconds) || 330));
  const lapSeconds = safeTarget / 4;
  const distances: Array<400 | 800 | 1200 | 1600> = [400, 800, 1200, 1600];

  const splits: ReferenceSplit[] = distances.map((dist, idx) => {
    const cumSeconds = Math.round(lapSeconds * (idx + 1) * 10) / 10;
    const singleLap = Math.round(lapSeconds * 10) / 10;
    return {
      distanceMeters: dist,
      label: `${dist} m`,
      targetCumulativeSeconds: cumSeconds,
      targetLapSeconds: singleLap,
      formattedCumulative: formatSplitTime(cumSeconds, true),
      formattedLap: formatSplitTime(singleLap, true),
    };
  });

  const paceSecPerKm = calculatePaceSecondsPerKm(1600, safeTarget);
  const avgSpeedKmh = calculateRunSpeedKmh(1600, safeTarget);

  return {
    targetDistanceMeters: 1600,
    targetTotalSeconds: safeTarget,
    formattedTargetTime: formatSplitTime(safeTarget, false),
    requiredPaceSecondsPerKm: paceSecPerKm,
    formattedRequiredPace: formatPaceMinPerKm(paceSecPerKm),
    requiredAverageSpeedKmh: avgSpeedKmh,
    splits,
  };
}

/**
 * Evaluates an actual split or run time against the target time for that distance.
 */
export function evaluateSplitPerformance(
  distanceMeters: number,
  actualSeconds: number,
  targetSeconds: number
): SplitComparisonResult {
  const delta = Math.round((actualSeconds - targetSeconds) * 10) / 10;
  let status: 'ahead' | 'on_target' | 'behind' = 'on_target';
  if (delta < -0.5) status = 'ahead';
  else if (delta > 0.5) status = 'behind';

  const absDelta = Math.abs(delta).toFixed(1);
  const formattedDelta =
    status === 'ahead'
      ? `-${absDelta}s Ahead`
      : status === 'behind'
      ? `+${absDelta}s Behind`
      : 'On Target';

  return {
    distanceMeters,
    targetSeconds,
    actualSeconds,
    deltaSeconds: delta,
    status,
    formattedDelta,
  };
}

/**
 * Haversine formula to compute distance in meters between two GPS coordinates.
 */
export function calculateHaversineDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000; // Earth radius in meters
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Filters incoming GPS points to reject inaccurate readings (> 35m error)
 * or implausible teleport jumps (> 12.5 m/s = 45 km/h).
 */
export function filterGpsSample(
  prev: GpsPointSample | null,
  next: GpsPointSample,
  maxAccuracyMeters = 35,
  maxPlausibleSpeedMps = 12.5
): { accepted: boolean; distanceDeltaMeters: number; speedKmh: number; reason?: string } {
  if (!Number.isFinite(next.accuracyMeters) || next.accuracyMeters > maxAccuracyMeters) {
    return { accepted: false, distanceDeltaMeters: 0, speedKmh: 0, reason: 'low_accuracy' };
  }
  if (!prev) {
    const initialSpeedKmh =
      typeof next.speedMps === 'number' && next.speedMps >= 0 && next.speedMps <= maxPlausibleSpeedMps
        ? Math.round(next.speedMps * 3.6 * 10) / 10
        : 0;
    return { accepted: true, distanceDeltaMeters: 0, speedKmh: initialSpeedKmh };
  }

  const dtSeconds = (next.timestampMs - prev.timestampMs) / 1000;
  if (dtSeconds <= 0) {
    return { accepted: false, distanceDeltaMeters: 0, speedKmh: 0, reason: 'non_positive_time_delta' };
  }

  const distMeters = calculateHaversineDistanceMeters(prev.lat, prev.lng, next.lat, next.lng);
  const impliedSpeedMps = distMeters / dtSeconds;

  if (impliedSpeedMps > maxPlausibleSpeedMps) {
    return { accepted: false, distanceDeltaMeters: 0, speedKmh: 0, reason: 'implausible_gps_jump' };
  }

  // Ignore tiny stationary jitter (< 1.2 meters)
  if (distMeters < 1.2) {
    return { accepted: true, distanceDeltaMeters: 0, speedKmh: 0 };
  }

  const effectiveSpeedMps =
    typeof next.speedMps === 'number' && next.speedMps >= 0 && next.speedMps <= maxPlausibleSpeedMps
      ? next.speedMps
      : impliedSpeedMps;

  return {
    accepted: true,
    distanceDeltaMeters: Math.round(distMeters * 10) / 10,
    speedKmh: Math.round(effectiveSpeedMps * 3.6 * 10) / 10,
  };
}

/**
 * Transparent Daily Readiness Calculator.
 * Never fabricates a score if input is null/undefined.
 */
export function calculateDailyReadiness(input: ReadinessInput | null | undefined): ReadinessEvaluation {
  if (!input) {
    return {
      logged: false,
      score: null,
      statusLabel: 'Not Logged',
      directive: 'Complete daily check-in',
      reason: 'Readiness score requires today’s sleep, energy, soreness, and fatigue check-in.',
      formulaBreakdown: null,
    };
  }

  // Immediate safety override for sharp joint pain, chest discomfort, or dizziness/illness
  if (input.painOrIllnessWarning === 'illness_dizziness' || input.painOrIllnessWarning === 'joint_pain') {
    return {
      logged: true,
      score: 25,
      statusLabel: 'Safety Hold',
      directive: 'Stop high-intensity training — Safety & Medical Rest',
      reason:
        input.painOrIllnessWarning === 'illness_dizziness'
          ? 'Illness, fever, or dizziness reported. High-intensity 1,600m intervals and heavy sets are paused today. Prioritize rest, oral hydration, and medical advice if symptoms persist.'
          : `Joint or sharp localized pain reported${input.painNotes ? ` (${input.painNotes})` : ''}. Avoid impact sprinting and high-stress tendons today; substitute gentle pain-free mobility.`,
      formulaBreakdown: {
        sleepDurationPts: 0,
        sleepQualityPts: 0,
        energyPts: 0,
        sorenessPts: 0,
        fatiguePts: 0,
        academyLoadAdjustment: 0,
      },
    };
  }

  // 1. Sleep duration: 0 to 30 pts (optimal 7.5h - 9h = 30 pts; 6h = 20 pts; <5h = 10 pts)
  const clampedSleep = Math.max(0, Math.min(10, input.sleepHours));
  const sleepDurationPts = Math.min(30, Math.round((clampedSleep / 8) * 30));

  // 2. Sleep quality (1..5): 4 to 20 pts
  const sleepQualityPts = input.sleepQuality * 4;

  // 3. Energy level (1..5): 4 to 20 pts
  const energyPts = input.energyLevel * 4;

  // 4. Muscle soreness inverse (1=fresh -> 15 pts, 5=severe -> 3 pts)
  const sorenessPts = (6 - input.muscleSoreness) * 3;

  // 5. Fatigue inverse (1=fresh -> 15 pts, 5=exhausted -> 3 pts)
  const fatiguePts = (6 - input.fatigueLevel) * 3;

  // 6. Academy completion adjustment: if morning academy was already intense, adjust remaining load
  const academyLoadAdjustment = input.completedAcademyToday ? -8 : 0;

  const rawScore =
    sleepDurationPts + sleepQualityPts + energyPts + sorenessPts + fatiguePts + academyLoadAdjustment;
  const score = Math.max(10, Math.min(100, rawScore));

  if (score >= 78) {
    return {
      logged: true,
      score,
      statusLabel: 'Peak Readiness',
      directive: 'Train as planned',
      reason: `Strong recovery baseline (${input.sleepHours}h sleep, low soreness). Ideal window for 1,600m pace intervals or progressive calisthenics overload.`,
      formulaBreakdown: {
        sleepDurationPts,
        sleepQualityPts,
        energyPts,
        sorenessPts,
        fatiguePts,
        academyLoadAdjustment,
      },
    };
  }

  if (score >= 60) {
    return {
      logged: true,
      score,
      statusLabel: 'Moderate Readiness',
      directive: 'Reduce intensity by 15–20%',
      reason: input.completedAcademyToday
        ? 'Lakshyaveer Academy morning session already logged today. Keep evening calisthenics focused on clean technique and stop 2 reps shy of failure.'
        : 'Moderate fatigue or sleep debt detected. Maintain workout frequency, but trim 1 set per exercise or lengthen rest intervals by 30 seconds.',
      formulaBreakdown: {
        sleepDurationPts,
        sleepQualityPts,
        energyPts,
        sorenessPts,
        fatiguePts,
        academyLoadAdjustment,
      },
    };
  }

  if (score >= 45) {
    return {
      logged: true,
      score,
      statusLabel: 'Elevated Fatigue',
      directive: 'Substitute lighter mobility & technique session',
      reason: `Elevated soreness (${input.muscleSoreness}/5) or low sleep (${input.sleepHours}h). Replace max-effort sprinting with 20-minute hip/ankle mobility, cadence drills, and core decompression.`,
      formulaBreakdown: {
        sleepDurationPts,
        sleepQualityPts,
        energyPts,
        sorenessPts,
        fatiguePts,
        academyLoadAdjustment,
      },
    };
  }

  return {
    logged: true,
    score,
    statusLabel: 'Recovery Priority',
    directive: 'Prioritize recovery & hydration',
    reason: 'High systemic fatigue detected. Take a dedicated active recovery day, complete hydration target, and aim for 8+ hours of sleep tonight.',
    formulaBreakdown: {
      sleepDurationPts,
      sleepQualityPts,
      energyPts,
      sorenessPts,
      fatiguePts,
      academyLoadAdjustment,
    },
  };
}

/**
 * Evaluates an exam profile's requirements against the user's actual recorded performance metrics.
 */
export function evaluateExamReadiness(
  exam: ExamProfileConfig,
  userMetrics: Record<string, { best: number | null; latest: number | null }>
): ExamEventEvaluation[] {
  return exam.events.map((ev) => {
    const record = userMetrics[ev.id] || { best: null, latest: null };
    const bestVal = record.best;
    const latestVal = record.latest;

    const formatVal = (val: number | null): string => {
      if (val === null || val === undefined || !Number.isFinite(val)) return 'Not tested yet';
      if (ev.unit === 'seconds') return formatSplitTime(val, false);
      if (ev.unit === 'reps') return `${val} reps`;
      if (ev.unit === 'feet') return `${val} ft`;
      if (ev.unit === 'meters') return `${val} m`;
      if (ev.unit === 'minutes') return `${val} min`;
      return String(val);
    };

    if (bestVal === null || latestVal === null) {
      return {
        eventId: ev.id,
        eventName: ev.eventName,
        officialDisplay: ev.officialDisplay,
        personalTargetDisplay: ev.personalTargetDisplay,
        bestValue: null,
        latestValue: null,
        bestFormatted: 'Not tested yet',
        latestFormatted: 'Not tested yet',
        meetsOfficial: false,
        meetsPersonalTarget: false,
        gapToOfficialFormatted: 'Log baseline test',
        gapToPersonalTargetFormatted: 'Log baseline test',
        readinessState: 'Not Tested Yet',
      };
    }

    const meetsOfficial = ev.lowerIsBetter
      ? latestVal <= ev.officialStandardValue
      : latestVal >= ev.officialStandardValue;

    const meetsPersonalTarget = ev.lowerIsBetter
      ? latestVal <= ev.personalTargetValue
      : latestVal >= ev.personalTargetValue;

    const formatGap = (actual: number, target: number): string => {
      if (ev.lowerIsBetter) {
        const diff = Math.round((actual - target) * 10) / 10;
        if (diff <= 0) return `${Math.abs(diff)}s faster than standard`;
        return `Need -${diff}s (${formatSplitTime(diff, false)})`;
      } else {
        const diff = Math.round((target - actual) * 10) / 10;
        if (diff <= 0) return `+${Math.abs(diff)} above standard`;
        return `Need +${diff} ${ev.unit}`;
      }
    };

    let readinessState: ExamEventEvaluation['readinessState'] = 'Needs Improvement';
    if (meetsPersonalTarget || meetsOfficial) {
      readinessState = 'Ready';
    } else {
      const ratio = ev.lowerIsBetter
        ? ev.officialStandardValue / latestVal
        : latestVal / ev.officialStandardValue;
      if (ratio >= 0.9) readinessState = 'Close to Standard';
    }

    return {
      eventId: ev.id,
      eventName: ev.eventName,
      officialDisplay: ev.officialDisplay,
      personalTargetDisplay: ev.personalTargetDisplay,
      bestValue: bestVal,
      latestValue: latestVal,
      bestFormatted: formatVal(bestVal),
      latestFormatted: formatVal(latestVal),
      meetsOfficial,
      meetsPersonalTarget,
      gapToOfficialFormatted: formatGap(latestVal, ev.officialStandardValue),
      gapToPersonalTargetFormatted: formatGap(latestVal, ev.personalTargetValue),
      readinessState,
    };
  });
}

/**
 * Recommends progressive overload action for an exercise based on logged reps vs target reps and RPE.
 */
export function recommendExerciseProgression(
  completedSets: number,
  targetSets: number,
  avgActualReps: number,
  targetReps: number,
  rpe: 1 | 2 | 3 | 4 | 5
): { badge: 'Advance Progression' | 'Add 1–2 Reps' | 'Hold Current Level' | 'Regress for Form'; explanation: string } {
  if (completedSets >= targetSets && avgActualReps >= targetReps && rpe <= 3) {
    return {
      badge: 'Advance Progression',
      explanation: 'Target sets and reps achieved with controlled effort (RPE ≤ 3). Ready to test the harder progression next session.',
    };
  }
  if (completedSets >= targetSets && avgActualReps >= targetReps) {
    return {
      badge: 'Add 1–2 Reps',
      explanation: 'Target volume hit cleanly. Add 1–2 reps per set or slow eccentric tempo to 3 seconds next session.',
    };
  }
  if (avgActualReps < targetReps * 0.6 || rpe === 5) {
    return {
      badge: 'Regress for Form',
      explanation: 'High strain or reps dropped below 60% of target. Use the easier regression for 1–2 sets to lock in scapular and core control.',
    };
  }
  return {
    badge: 'Hold Current Level',
    explanation: 'Building work capacity at this level. Keep rest intervals strict and aim to match target reps across all sets.',
  };
}
