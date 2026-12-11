export interface MilitaryRankTier {
  id: string;
  rankTitle: string;
  shortRank: string;
  insigniaStars: number;
  minXp: number;
  nextRankXp: number | null;
  badgeAccentHex: string;
  perkSummary: string;
}

export const MILITARY_RANK_TIERS: MilitaryRankTier[] = [
  {
    id: 'cadet',
    rankTitle: 'NDA Gentleman Cadet',
    shortRank: 'GC Cadet',
    insigniaStars: 1,
    minXp: 0,
    nextRankXp: 400,
    badgeAccentHex: '#7857DE',
    perkSummary: 'Foundation Command & Daily Discipline Unlocked',
  },
  {
    id: ' corporal_cadet',
    rankTitle: 'Squadron Corporal Cadet',
    shortRank: 'Cpl. Cadet',
    insigniaStars: 2,
    minXp: 400,
    nextRankXp: 850,
    badgeAccentHex: '#0D9488',
    perkSummary: 'Tactical Drill Multiplier 1.25x Active',
  },
  {
    id: 'flight_cadet',
    rankTitle: 'Flight Cadet · Senior Term',
    shortRank: 'Flt. Cadet',
    insigniaStars: 3,
    minXp: 850,
    nextRankXp: 1400,
    badgeAccentHex: '#0284C7',
    perkSummary: 'SSB Officer Like Qualities (OLQ) Telemetry Active',
  },
  {
    id: 'academy_under_officer',
    rankTitle: 'Academy Cadet Captain (ACC)',
    shortRank: 'Capt. Cadet',
    insigniaStars: 4,
    minXp: 1400,
    nextRankXp: 2200,
    badgeAccentHex: '#D97706',
    perkSummary: 'President’s Gold Medal Trajectory Unlocked',
  },
  {
    id: 'commissioned_officer',
    rankTitle: 'Commissioned Lieutenant / Flying Officer',
    shortRank: 'Lt. Officer',
    insigniaStars: 5,
    minXp: 2200,
    nextRankXp: null,
    badgeAccentHex: '#059669',
    perkSummary: 'Supreme Command Readiness · Khadakwasla Elite',
  },
];

export interface XpCalculationInput {
  completedTasksCount: number;
  masteredTopicsCount: number;
  learningTopicsCount: number;
  focusMinutesThisWeek: number;
  waterIntakeMl: number;
  microDrillsSolvedCount: number;
  bonusXp: number;
}

export interface RankProgressSummary {
  totalXp: number;
  currentRank: MilitaryRankTier;
  nextRank: MilitaryRankTier | null;
  xpIntoCurrentRank: number;
  xpNeededForNextRank: number;
  progressPercent: number;
  streakDays: number;
}

export function calculateOfficerTotalXp(input: XpCalculationInput): number {
  const taskXp = Math.max(0, input.completedTasksCount) * 45;
  const masteredXp = Math.max(0, input.masteredTopicsCount) * 110;
  const learningXp = Math.max(0, input.learningTopicsCount) * 35;
  const focusXp = Math.round(Math.max(0, input.focusMinutesThisWeek) * 1.2);
  const hydrationXp = Math.min(120, Math.round(Math.max(0, input.waterIntakeMl) / 30));
  const microDrillXp = Math.max(0, input.microDrillsSolvedCount) * 30;
  const bonus = Math.max(0, input.bonusXp);

  return (
    180 + // Base induction XP
    taskXp +
    masteredXp +
    learningXp +
    focusXp +
    hydrationXp +
    microDrillXp +
    bonus
  );
}

export function computeRankProgress(
  totalXp: number,
  streakDays = 6
): RankProgressSummary {
  const safeXp = Math.max(0, Math.round(totalXp));
  let currentIdx = 0;

  for (let i = 0; i < MILITARY_RANK_TIERS.length; i++) {
    if (safeXp >= MILITARY_RANK_TIERS[i].minXp) {
      currentIdx = i;
    } else {
      break;
    }
  }

  const currentRank = MILITARY_RANK_TIERS[currentIdx];
  const nextRank =
    currentIdx + 1 < MILITARY_RANK_TIERS.length
      ? MILITARY_RANK_TIERS[currentIdx + 1]
      : null;

  if (!nextRank || currentRank.nextRankXp === null) {
    return {
      totalXp: safeXp,
      currentRank,
      nextRank: null,
      xpIntoCurrentRank: safeXp - currentRank.minXp,
      xpNeededForNextRank: 0,
      progressPercent: 100,
      streakDays: Math.max(1, streakDays),
    };
  }

  const span = Math.max(1, nextRank.minXp - currentRank.minXp);
  const into = Math.max(0, safeXp - currentRank.minXp);
  const needed = Math.max(0, nextRank.minXp - safeXp);
  const progressPercent = Math.min(100, Math.max(0, Math.round((into / span) * 100)));

  return {
    totalXp: safeXp,
    currentRank,
    nextRank,
    xpIntoCurrentRank: into,
    xpNeededForNextRank: needed,
    progressPercent,
    streakDays: Math.max(1, streakDays),
  };
}

export interface MicroDrillQuestion {
  id: string;
  subject: 'Mathematics' | 'Physics' | 'English' | 'History & Polity' | 'Geography & Current Affairs';
  tag: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  commerceAnalogy: string;
  xpReward: number;
}

export const DAILY_MICRO_DRILLS: MicroDrillQuestion[] = [
  {
    id: 'md-trig-01',
    subject: 'Mathematics',
    tag: 'NDA Paper I · High-Yield',
    question: 'If sin θ + cos θ = √2, what is the exact value of tan θ + cot θ?',
    options: ['1', '2', '√2', '4'],
    correctIndex: 1,
    commerceAnalogy:
      'Square both sides like compounding returns: (sin θ + cos θ)² = 2 ⇒ 1 + 2 sin θ cos θ = 2 ⇒ sin θ cos θ = 1/2. Then tan θ + cot θ = 1/(sin θ cos θ) = 2.',
    xpReward: 30,
  },
  {
    id: 'md-phys-02',
    subject: 'Physics',
    tag: 'GAT Science · Optics',
    question: 'Why does a diamond sparkle intensely compared to ordinary glass of the same cut?',
    options: [
      'High electrical conductivity',
      'Very small critical angle (~24.4°) causing Total Internal Reflection',
      'Absorption of ultraviolet rays',
      'Low refractive index (~1.1)',
    ],
    correctIndex: 1,
    commerceAnalogy:
      'Think of Total Internal Reflection like a high-retention vault: light enters easily, but because the critical exit threshold is tiny (24.4°), light bounces inside and exits through the top facets.',
    xpReward: 30,
  },
  {
    id: 'md-pol-03',
    subject: 'History & Polity',
    tag: 'GAT Polity · Constitutional Core',
    question: 'Which Fundamental Right cannot be suspended even during a National Emergency (Article 352)?',
    options: [
      'Article 19 (Freedom of Speech)',
      'Articles 20 & 21 (Protection of Life & Personal Liberty)',
      'Article 14 (Right to Equality)',
      'Article 32 (Constitutional Remedies)',
    ],
    correctIndex: 1,
    commerceAnalogy:
      '44th Amendment locked Articles 20 & 21 as sovereign reserve capital—no emergency decree can liquidate a citizen’s right to life and fair conviction.',
    xpReward: 30,
  },
  {
    id: 'md-math-04',
    subject: 'Mathematics',
    tag: 'NDA Paper I · Complex Numbers',
    question: 'What is the value of i¹ + i² + i³ + i⁴ where i = √(-1)?',
    options: ['1', '-1', '0', '2i'],
    correctIndex: 2,
    commerceAnalogy:
      'Four consecutive quarters of a cyclical asset (i, -1, -i, +1) cancel out to a net zero balance every 4-step cycle!',
    xpReward: 30,
  },
  {
    id: 'md-eng-05',
    subject: 'English',
    tag: 'GAT English · Antonym Trap',
    question: 'Choose the most accurate ANTONYM of the word "EQUANIMITY" (an Officer Like Quality):',
    options: ['Composure', 'Agitation', 'Serenity', 'Fortitude'],
    correctIndex: 1,
    commerceAnalogy:
      'Equanimity means calm mental balance under market or battlefield shock; its exact opposite is Agitation (panic).',
    xpReward: 30,
  },
];

export function getNextMicroDrill(
  currentId: string,
  solvedIds: string[] = []
): MicroDrillQuestion {
  const unsolved = DAILY_MICRO_DRILLS.filter(
    (q) => q.id !== currentId && !solvedIds.includes(q.id)
  );
  if (unsolved.length > 0) {
    return unsolved[0];
  }
  const currentIndex = DAILY_MICRO_DRILLS.findIndex((q) => q.id === currentId);
  const nextIndex = (currentIndex + 1) % DAILY_MICRO_DRILLS.length;
  return DAILY_MICRO_DRILLS[nextIndex];
}
