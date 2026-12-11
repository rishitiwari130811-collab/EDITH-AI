export type FocusTrendMetricMode = 'focusScore' | 'focusMinutes' | 'combined';

export interface DailyFocusTrendPoint {
  dayKey: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  fullDateLabel: string;
  focusScore: number; // 0 - 100 focus quality & discipline index
  targetScore: number; // e.g., 85% officer benchmark
  focusMinutes: number; // e.g., 45 - 180 mins
  targetMinutes: number; // e.g., 120 mins
  distractionMinutes: number;
  sessionsCompleted: number;
  dominantSubject: string;
  isToday?: boolean;
}

export interface WeeklyFocusTrendSummary {
  points: DailyFocusTrendPoint[];
  avgFocusScore: number;
  peakFocusScore: number;
  peakDayLabel: string;
  totalWeeklyMinutes: number;
  totalSessions: number;
  weekOverWeekDeltaPct: number;
  consistencyDaysCount: number; // days >= targetScore (85%)
  trendDirection: 'ascending' | 'steady' | 'recovering';
}

export const DEFAULT_WEEKLY_FOCUS_DATA: DailyFocusTrendPoint[] = [
  {
    dayKey: 'Mon',
    fullDateLabel: 'Monday · Morning Library',
    focusScore: 76,
    targetScore: 85,
    focusMinutes: 95,
    targetMinutes: 120,
    distractionMinutes: 18,
    sessionsCompleted: 3,
    dominantSubject: 'Mathematics',
  },
  {
    dayKey: 'Tue',
    fullDateLabel: 'Tuesday · Concept Drill',
    focusScore: 82,
    targetScore: 85,
    focusMinutes: 115,
    targetMinutes: 120,
    distractionMinutes: 12,
    sessionsCompleted: 4,
    dominantSubject: 'Physics',
  },
  {
    dayKey: 'Wed',
    fullDateLabel: 'Wednesday · Mid-Week Dip',
    focusScore: 79,
    targetScore: 85,
    focusMinutes: 105,
    targetMinutes: 120,
    distractionMinutes: 15,
    sessionsCompleted: 3,
    dominantSubject: 'English',
  },
  {
    dayKey: 'Thu',
    fullDateLabel: 'Thursday · PYQ Sprint',
    focusScore: 88,
    targetScore: 85,
    focusMinutes: 135,
    targetMinutes: 120,
    distractionMinutes: 8,
    sessionsCompleted: 5,
    dominantSubject: 'Mathematics',
  },
  {
    dayKey: 'Fri',
    fullDateLabel: 'Friday · GAT Deep Block',
    focusScore: 91,
    targetScore: 85,
    focusMinutes: 150,
    targetMinutes: 120,
    distractionMinutes: 5,
    sessionsCompleted: 5,
    dominantSubject: 'History & Polity',
  },
  {
    dayKey: 'Sat',
    fullDateLabel: 'Saturday · Mock Endurance',
    focusScore: 94,
    targetScore: 85,
    focusMinutes: 165,
    targetMinutes: 120,
    distractionMinutes: 4,
    sessionsCompleted: 6,
    dominantSubject: 'Mathematics',
  },
  {
    dayKey: 'Sun',
    fullDateLabel: 'Today · Active Command',
    focusScore: 92,
    targetScore: 85,
    focusMinutes: 145,
    targetMinutes: 120,
    distractionMinutes: 5,
    sessionsCompleted: 5,
    dominantSubject: 'Trigonometry & Optics',
    isToday: true,
  },
];

export function computeWeeklyFocusSummary(
  rawPoints: DailyFocusTrendPoint[],
  extraTodayMinutes = 0,
  extraTodayDistractionMinutes = 0
): WeeklyFocusTrendSummary {
  const basePoints =
    Array.isArray(rawPoints) && rawPoints.length === 7
      ? rawPoints
      : DEFAULT_WEEKLY_FOCUS_DATA;

  const points: DailyFocusTrendPoint[] = basePoints.map((pt, index) => {
    const isLast = index === basePoints.length - 1;
    if (!isLast) {
      return {
        ...pt,
        focusScore: Math.min(100, Math.max(0, Math.round(pt.focusScore))),
        focusMinutes: Math.max(0, Math.round(pt.focusMinutes)),
      };
    }

    const updatedMinutes = Math.max(0, Math.round(pt.focusMinutes + extraTodayMinutes));
    const updatedDistractions = Math.max(
      0,
      Math.round(pt.distractionMinutes + extraTodayDistractionMinutes)
    );
    const minuteBoost = Math.floor(extraTodayMinutes / 10);
    const distractionPenalty = Math.floor(extraTodayDistractionMinutes / 8);
    const updatedScore = Math.min(
      100,
      Math.max(40, Math.round(pt.focusScore + minuteBoost - distractionPenalty))
    );
    const extraSessions = Math.floor(Math.max(0, extraTodayMinutes) / 25);

    return {
      ...pt,
      isToday: true,
      focusMinutes: updatedMinutes,
      distractionMinutes: updatedDistractions,
      focusScore: updatedScore,
      sessionsCompleted: Math.max(1, pt.sessionsCompleted + extraSessions),
    };
  });

  const totalScore = points.reduce((acc, p) => acc + p.focusScore, 0);
  const avgFocusScore = Math.round(totalScore / points.length);

  let peakPoint = points[0];
  for (const p of points) {
    if (p.focusScore >= peakPoint.focusScore) {
      peakPoint = p;
    }
  }

  const totalWeeklyMinutes = points.reduce((acc, p) => acc + p.focusMinutes, 0);
  const totalSessions = points.reduce((acc, p) => acc + p.sessionsCompleted, 0);
  const consistencyDaysCount = points.filter(
    (p) => p.focusScore >= p.targetScore
  ).length;

  // Compare second half of week vs first half of week
  const firstHalfAvg =
    (points[0].focusScore + points[1].focusScore + points[2].focusScore) / 3;
  const secondHalfAvg =
    (points[3].focusScore +
      points[4].focusScore +
      points[5].focusScore +
      points[6].focusScore) /
    4;
  const weekOverWeekDeltaPct = Math.round(secondHalfAvg - firstHalfAvg);

  const trendDirection: WeeklyFocusTrendSummary['trendDirection'] =
    weekOverWeekDeltaPct >= 4
      ? 'ascending'
      : weekOverWeekDeltaPct >= -2
      ? 'steady'
      : 'recovering';

  return {
    points,
    avgFocusScore,
    peakFocusScore: peakPoint.focusScore,
    peakDayLabel: peakPoint.dayKey,
    totalWeeklyMinutes,
    totalSessions,
    weekOverWeekDeltaPct,
    consistencyDaysCount,
    trendDirection,
  };
}

export function applyFocusSessionToTrendPoints(
  points: DailyFocusTrendPoint[],
  dayKey: DailyFocusTrendPoint['dayKey'],
  addedMinutes: number,
  subject?: string
): DailyFocusTrendPoint[] {
  const safeMinutes = Math.max(5, Math.round(addedMinutes));
  const scoreBoost = Math.max(2, Math.round(safeMinutes / 8));

  return points.map((pt) => {
    if (pt.dayKey !== dayKey) return pt;
    return {
      ...pt,
      focusMinutes: pt.focusMinutes + safeMinutes,
      focusScore: Math.min(100, pt.focusScore + scoreBoost),
      sessionsCompleted: pt.sessionsCompleted + 1,
      dominantSubject: subject || pt.dominantSubject,
    };
  });
}
