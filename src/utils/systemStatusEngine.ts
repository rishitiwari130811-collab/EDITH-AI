export type ReadinessCheckInId =
  | 'combat_ready'
  | 'steady_focus'
  | 'fatigued_push'
  | 'recalibrating';

export type WeekdayShort = 'MO' | 'TU' | 'WE' | 'TH' | 'FR' | 'SA' | 'SU';

export const WEEKDAY_ORDER: WeekdayShort[] = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

export interface CheckInOption {
  id: ReadinessCheckInId;
  label: string;
  sublabel: string;
  scoreDelta: number;
  statusCode: string;
  accentHex: string;
  softBgHex: string;
}

export const CHECK_IN_OPTIONS: CheckInOption[] = [
  {
    id: 'combat_ready',
    label: 'Combat Ready',
    sublabel: 'Peak Alertness',
    scoreDelta: 6,
    statusCode: 'SYS-OPTIMAL // GREEN',
    accentHex: '#10B981',
    softBgHex: '#ECFDF5',
  },
  {
    id: 'steady_focus',
    label: 'Steady Focus',
    sublabel: 'Locked In',
    scoreDelta: 3,
    statusCode: 'SYS-STABLE // VIOLET',
    accentHex: '#7857DE',
    softBgHex: '#F3EFFF',
  },
  {
    id: 'recalibrating',
    label: 'Recalibrating',
    sublabel: 'Active Recovery',
    scoreDelta: 0,
    statusCode: 'SYS-SYNCING // CYAN',
    accentHex: '#0EA5E9',
    softBgHex: '#F0F9FF',
  },
  {
    id: 'fatigued_push',
    label: 'Endurance Push',
    sublabel: 'High Load',
    scoreDelta: -4,
    statusCode: 'SYS-LOAD // AMBER',
    accentHex: '#F59E0B',
    softBgHex: '#FFFBEB',
  },
];

export interface SystemReadinessPoint {
  slotLabel: string;
  readinessPct: number;
  focusMinutes: number;
}

export interface SvgChartCoordinate {
  x: number;
  y: number;
  readinessPct: number;
  focusMinutes: number;
  slotLabel: string;
}

export interface SvgLineChartGeometry {
  width: number;
  height: number;
  polylinePoints: string;
  smoothPathD: string;
  areaPathD: string;
  coordinates: SvgChartCoordinate[];
  minPct: number;
  maxPct: number;
  avgPct: number;
}

export interface SystemReadinessTelemetry {
  checkIn: CheckInOption;
  readinessPercent: number;
  readinessScore10: string; // e.g. "8.8"
  deltaVsYesterday: string;
  cognitiveSyncPct: number;
  staminaIndexPct: number;
  checkedDaysCount: number;
  series: SystemReadinessPoint[];
  chartGeometry: SvgLineChartGeometry;
}

export interface ComputeSystemReadinessInput {
  checkInId?: ReadinessCheckInId;
  checkedDays?: WeekdayShort[];
  livePulseOffset?: number; // -2 to +2 real-time telemetry micro-shift
  masteryPercent?: number;
  hydrationPercent?: number;
  chartWidth?: number;
  chartHeight?: number;
}

const BASE_INTRADAY_SLOTS: Array<{
  slotLabel: string;
  basePct: number;
  focusMinutes: number;
}> = [
  { slotLabel: '06:00', basePct: 74, focusMinutes: 25 },
  { slotLabel: '08:30', basePct: 82, focusMinutes: 45 },
  { slotLabel: '11:00', basePct: 79, focusMinutes: 40 },
  { slotLabel: '13:30', basePct: 86, focusMinutes: 50 },
  { slotLabel: '16:00', basePct: 84, focusMinutes: 35 },
  { slotLabel: '18:30', basePct: 90, focusMinutes: 55 },
  { slotLabel: 'LIVE', basePct: 88, focusMinutes: 60 },
];

/**
 * Builds deterministic SVG cubic-bezier path, area path, and node coordinates
 * for the small mission-readiness line chart.
 */
export function buildReadinessSvgGeometry(
  series: SystemReadinessPoint[],
  width: number = 240,
  height: number = 64
): SvgLineChartGeometry {
  const safeWidth = Math.max(120, width);
  const safeHeight = Math.max(36, height);
  const padX = 10;
  const padTop = 10;
  const padBottom = 10;
  const usableW = safeWidth - padX * 2;
  const usableH = safeHeight - padTop - padBottom;

  const pts = series.length > 0 ? series : [{ slotLabel: 'LIVE', readinessPct: 85, focusMinutes: 45 }];
  const values = pts.map((p) => p.readinessPct);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const minDomain = Math.max(40, Math.min(65, rawMin - 6));
  const maxDomain = Math.min(100, Math.max(96, rawMax + 4));
  const domainSpan = Math.max(10, maxDomain - minDomain);

  const coordinates: SvgChartCoordinate[] = pts.map((pt, idx) => {
    const ratioX = pts.length === 1 ? 0.5 : idx / (pts.length - 1);
    const x = Number((padX + ratioX * usableW).toFixed(1));
    const normY = (pt.readinessPct - minDomain) / domainSpan;
    const clampedY = Math.max(0, Math.min(1, normY));
    const y = Number((padTop + (1 - clampedY) * usableH).toFixed(1));
    return {
      x,
      y,
      readinessPct: pt.readinessPct,
      focusMinutes: pt.focusMinutes,
      slotLabel: pt.slotLabel,
    };
  });

  const polylinePoints = coordinates.map((c) => `${c.x},${c.y}`).join(' ');

  // Build smooth catmull/cubic bezier curve through coordinates
  let smoothPathD = '';
  if (coordinates.length === 1) {
    smoothPathD = `M ${coordinates[0].x} ${coordinates[0].y}`;
  } else {
    smoothPathD = `M ${coordinates[0].x} ${coordinates[0].y}`;
    for (let i = 0; i < coordinates.length - 1; i++) {
      const curr = coordinates[i];
      const next = coordinates[i + 1];
      const ctrlX1 = Number((curr.x + (next.x - curr.x) * 0.45).toFixed(1));
      const ctrlY1 = curr.y;
      const ctrlX2 = Number((curr.x + (next.x - curr.x) * 0.55).toFixed(1));
      const ctrlY2 = next.y;
      smoothPathD += ` C ${ctrlX1} ${ctrlY1}, ${ctrlX2} ${ctrlY2}, ${next.x} ${next.y}`;
    }
  }

  const firstCoord = coordinates[0];
  const lastCoord = coordinates[coordinates.length - 1];
  const baselineY = safeHeight - 2;
  const areaPathD = `${smoothPathD} L ${lastCoord.x} ${baselineY} L ${firstCoord.x} ${baselineY} Z`;

  const sum = values.reduce((acc, v) => acc + v, 0);
  const avgPct = Math.round(sum / values.length);

  return {
    width: safeWidth,
    height: safeHeight,
    polylinePoints,
    smoothPathD,
    areaPathD,
    coordinates,
    minPct: rawMin,
    maxPct: rawMax,
    avgPct,
  };
}

/**
 * Computes the complete real-time System Status & Daily Check-In telemetry
 * including the 7-point mission-readiness series and SVG line chart geometry.
 */
export function computeSystemReadinessTelemetry(
  input: ComputeSystemReadinessInput = {}
): SystemReadinessTelemetry {
  const {
    checkInId = 'steady_focus',
    checkedDays = ['MO', 'TU', 'WE', 'TH', 'FR'],
    livePulseOffset = 0,
    masteryPercent = 72,
    hydrationPercent = 68,
    chartWidth = 240,
    chartHeight = 64,
  } = input;

  const checkIn =
    CHECK_IN_OPTIONS.find((item) => item.id === checkInId) || CHECK_IN_OPTIONS[1];

  const uniqueDays = Array.from(new Set(checkedDays));
  const dayStreakBonus = Math.min(4, Math.floor(uniqueDays.length / 2));
  const clampedPulse = Math.max(-3, Math.min(3, Math.round(livePulseOffset || 0)));

  const series: SystemReadinessPoint[] = BASE_INTRADAY_SLOTS.map((slot, index) => {
    const waveMod =
      index === BASE_INTRADAY_SLOTS.length - 1
        ? clampedPulse
        : index % 2 === 0
        ? Math.round(clampedPulse * 0.5)
        : -Math.round(clampedPulse * 0.4);

    const checkInWave =
      checkIn.id === 'combat_ready'
        ? index * 0.8
        : checkIn.id === 'fatigued_push'
        ? -index * 0.6
        : 0;

    const rawPct = Math.round(
      slot.basePct + checkIn.scoreDelta + dayStreakBonus + waveMod + checkInWave
    );
    const readinessPct = Math.max(52, Math.min(99, rawPct));
    return {
      slotLabel: slot.slotLabel,
      readinessPct,
      focusMinutes: Math.max(15, slot.focusMinutes + checkIn.scoreDelta * 2),
    };
  });

  const livePoint = series[series.length - 1];
  const readinessPercent = livePoint ? livePoint.readinessPct : 88;
  const readinessScore10 = (readinessPercent / 10).toFixed(1);

  const deltaNum = checkIn.scoreDelta + dayStreakBonus + 5;
  const deltaVsYesterday = `${deltaNum >= 0 ? '+' : ''}${deltaNum}% vs yesterday`;

  const cognitiveSyncPct = Math.max(
    60,
    Math.min(99, Math.round(readinessPercent * 0.65 + masteryPercent * 0.35))
  );
  const staminaIndexPct = Math.max(
    58,
    Math.min(99, Math.round(readinessPercent * 0.6 + hydrationPercent * 0.4))
  );

  const chartGeometry = buildReadinessSvgGeometry(series, chartWidth, chartHeight);

  return {
    checkIn,
    readinessPercent,
    readinessScore10,
    deltaVsYesterday,
    cognitiveSyncPct,
    staminaIndexPct,
    checkedDaysCount: uniqueDays.length,
    series,
    chartGeometry,
  };
}

export type HolographicFocusTier =
  | 'OVERDRIVE'
  | 'DEEP_LOCK'
  | 'STEADY_SYNC'
  | 'RECOVERY_PULSE';

export interface HolographicFocusNode {
  id: 'focus_depth' | 'cognitive_sync' | 'stamina_index';
  label: string;
  shortCode: string;
  valuePct: number;
  radius: number;
  circumference: number;
  dashOffset: number;
  glowHex: string;
  glowRgba: string;
  pulseDurationSec: string;
  harmonicFreqHz: string;
  stateLabel: string;
}

export interface HolographicFocusAura {
  tier: HolographicFocusTier;
  tierLabel: string;
  tierSubtitle: string;
  focusLevelPct: number;
  auraIntensity: number; // 0.35 to 1.0
  primaryGlowHex: string;
  primaryGlowRgba: string;
  secondaryGlowHex: string;
  secondaryGlowRgba: string;
  coreRingRadius: number;
  coreRingCircumference: number;
  coreRingDashOffset: number;
  pulseDurationSec: string;
  orbitDurationSec: string;
  nodes: HolographicFocusNode[];
}

export interface ComputeHolographicFocusInput {
  readinessPercent: number;
  cognitiveSyncPct: number;
  staminaIndexPct: number;
  timerRunning?: boolean;
  focusMinutesThisWeek?: number;
  overrideTier?: HolographicFocusTier | 'AUTO';
}

const HOLO_TIER_META: Record<
  HolographicFocusTier,
  {
    tierLabel: string;
    tierSubtitle: string;
    primaryGlowHex: string;
    primaryGlowRgba: string;
    secondaryGlowHex: string;
    secondaryGlowRgba: string;
    pulseDurationSec: string;
    orbitDurationSec: string;
    scoreBoost: number;
  }
> = {
  OVERDRIVE: {
    tierLabel: 'HYPER-LOCK OVERDRIVE',
    tierSubtitle: 'Peak neural synchronization · Maximum tactical focus',
    primaryGlowHex: '#22D3EE',
    primaryGlowRgba: 'rgba(34, 211, 238, 0.52)',
    secondaryGlowHex: '#818CF8',
    secondaryGlowRgba: 'rgba(129, 140, 248, 0.44)',
    pulseDurationSec: '2.2s',
    orbitDurationSec: '9s',
    scoreBoost: 7,
  },
  DEEP_LOCK: {
    tierLabel: 'DEEP ORBITAL LOCK',
    tierSubtitle: 'Sustained cognitive immersion · Zero drift',
    primaryGlowHex: '#34D399',
    primaryGlowRgba: 'rgba(52, 211, 153, 0.48)',
    secondaryGlowHex: '#22D3EE',
    secondaryGlowRgba: 'rgba(34, 211, 238, 0.38)',
    pulseDurationSec: '3.0s',
    orbitDurationSec: '13s',
    scoreBoost: 3,
  },
  STEADY_SYNC: {
    tierLabel: 'STEADY HARMONIC SYNC',
    tierSubtitle: 'Balanced operational cadence · Nominal readiness',
    primaryGlowHex: '#A78BFA',
    primaryGlowRgba: 'rgba(167, 139, 250, 0.46)',
    secondaryGlowHex: '#38BDF8',
    secondaryGlowRgba: 'rgba(56, 189, 248, 0.36)',
    pulseDurationSec: '3.8s',
    orbitDurationSec: '17s',
    scoreBoost: 0,
  },
  RECOVERY_PULSE: {
    tierLabel: 'LOW-DRIFT RECOVERY PULSE',
    tierSubtitle: 'Restorative alpha-wave pacing · Conserving stamina',
    primaryGlowHex: '#FBBF24',
    primaryGlowRgba: 'rgba(251, 191, 36, 0.45)',
    secondaryGlowHex: '#F472B6',
    secondaryGlowRgba: 'rgba(244, 114, 182, 0.34)',
    pulseDurationSec: '4.8s',
    orbitDurationSec: '22s',
    scoreBoost: -5,
  },
};

/**
 * Computes holographic glassmorphic aura and radial glow-ring telemetry
 * to represent current focus levels instead of standard horizontal bars.
 */
export function computeHolographicFocusAura(
  input: ComputeHolographicFocusInput
): HolographicFocusAura {
  const {
    readinessPercent,
    cognitiveSyncPct,
    staminaIndexPct,
    timerRunning = false,
    focusMinutesThisWeek = 180,
    overrideTier = 'AUTO',
  } = input;

  const weeklyBonus = Math.min(8, Math.floor(Math.max(0, focusMinutesThisWeek) / 45));
  const timerBoost = timerRunning ? 6 : 0;

  const baseFocus = Math.round(
    readinessPercent * 0.45 +
      cognitiveSyncPct * 0.35 +
      staminaIndexPct * 0.2 +
      weeklyBonus +
      timerBoost
  );

  let resolvedTier: HolographicFocusTier;
  if (overrideTier && overrideTier !== 'AUTO') {
    resolvedTier = overrideTier;
  } else if (timerRunning || baseFocus >= 92) {
    resolvedTier = 'OVERDRIVE';
  } else if (baseFocus >= 84) {
    resolvedTier = 'DEEP_LOCK';
  } else if (baseFocus >= 74) {
    resolvedTier = 'STEADY_SYNC';
  } else {
    resolvedTier = 'RECOVERY_PULSE';
  }

  const meta = HOLO_TIER_META[resolvedTier];
  const focusLevelPct = Math.max(
    55,
    Math.min(99, baseFocus + meta.scoreBoost)
  );
  const auraIntensity = Number(
    Math.max(0.38, Math.min(1, focusLevelPct / 100)).toFixed(2)
  );

  const coreRingRadius = 46;
  const coreRingCircumference = Number((2 * Math.PI * coreRingRadius).toFixed(2));
  const coreRingDashOffset = Number(
    (coreRingCircumference * (1 - focusLevelPct / 100)).toFixed(2)
  );

  const buildNode = (
    id: HolographicFocusNode['id'],
    label: string,
    shortCode: string,
    rawVal: number,
    radius: number,
    glowHex: string,
    glowRgba: string,
    pulseDurationSec: string,
    harmonicFreqHz: string
  ): HolographicFocusNode => {
    const valuePct = Math.max(52, Math.min(99, Math.round(rawVal)));
    const circumference = Number((2 * Math.PI * radius).toFixed(2));
    const dashOffset = Number((circumference * (1 - valuePct / 100)).toFixed(2));
    const stateLabel =
      valuePct >= 90
        ? 'RESONANT'
        : valuePct >= 80
        ? 'LOCKED'
        : valuePct >= 70
        ? 'ALIGNED'
        : 'CALIBRATING';
    return {
      id,
      label,
      shortCode,
      valuePct,
      radius,
      circumference,
      dashOffset,
      glowHex,
      glowRgba,
      pulseDurationSec,
      harmonicFreqHz,
      stateLabel,
    };
  };

  const nodes: HolographicFocusNode[] = [
    buildNode(
      'focus_depth',
      'Focus Depth',
      'FCS-01',
      focusLevelPct,
      26,
      meta.primaryGlowHex,
      meta.primaryGlowRgba,
      meta.pulseDurationSec,
      timerRunning ? '40.0 Hz γ' : '18.4 Hz β'
    ),
    buildNode(
      'cognitive_sync',
      'Cognitive Sync',
      'SYN-02',
      cognitiveSyncPct + (resolvedTier === 'OVERDRIVE' ? 4 : 0),
      26,
      '#38BDF8',
      'rgba(56, 189, 248, 0.48)',
      '2.9s',
      '14.2 Hz SMR'
    ),
    buildNode(
      'stamina_index',
      'Stamina Aura',
      'STM-03',
      staminaIndexPct + (resolvedTier === 'RECOVERY_PULSE' ? -2 : 2),
      26,
      '#34D399',
      'rgba(52, 211, 153, 0.46)',
      '3.4s',
      '10.5 Hz α'
    ),
  ];

  return {
    tier: resolvedTier,
    tierLabel: meta.tierLabel,
    tierSubtitle: meta.tierSubtitle,
    focusLevelPct,
    auraIntensity,
    primaryGlowHex: meta.primaryGlowHex,
    primaryGlowRgba: meta.primaryGlowRgba,
    secondaryGlowHex: meta.secondaryGlowHex,
    secondaryGlowRgba: meta.secondaryGlowRgba,
    coreRingRadius,
    coreRingCircumference,
    coreRingDashOffset,
    pulseDurationSec: meta.pulseDurationSec,
    orbitDurationSec: meta.orbitDurationSec,
    nodes,
  };
}

