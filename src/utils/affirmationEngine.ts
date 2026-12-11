export type AffirmationPillar =
  | 'Courage & Resolve'
  | 'Daily Consistency'
  | 'Sense of Duty'
  | 'Composure Under Fire';

export interface MilitaryAffirmation {
  id: string;
  quote: string;
  attribution: string;
  unitOrContext: string;
  pillar: AffirmationPillar;
  olqCode: string;
  tacticalDirective: string;
  serialCode: string;
}

export const AFFIRMATION_PILLARS: AffirmationPillar[] = [
  'Courage & Resolve',
  'Daily Consistency',
  'Sense of Duty',
  'Composure Under Fire',
];

export const MILITARY_AFFIRMATIONS: MilitaryAffirmation[] = [
  {
    id: 'aff-manekshaw-01',
    quote:
      'If a man says he is not afraid of dying, he is either lying or is a Gurkha. True mental discipline is feeling the weight of the challenge and advancing anyway.',
    attribution: 'Field Marshal Sam Manekshaw, MC',
    unitOrContext: '8th Gorkha Rifles · Chief of the Army Staff (1971)',
    pillar: 'Courage & Resolve',
    olqCode: 'OLQ-11 · Determination & Courage',
    tacticalDirective:
      'Start your hardest syllabus chapter first today before touching comfortable topics.',
    serialCode: 'NDA-CREED-01',
  },
  {
    id: 'aff-chetwode-02',
    quote:
      'The safety, honour and welfare of your country come first, always and every time. The honour, welfare and comfort of the men you command come next. Your own ease, comfort and safety come last, always and every time.',
    attribution: 'Field Marshal Philip Chetwode',
    unitOrContext: 'The Chetwode Credo · Indian Military Academy, Dehradun',
    pillar: 'Sense of Duty',
    olqCode: 'OLQ-08 · Sense of Responsibility',
    tacticalDirective:
      'Place your study block above personal comfort—complete your target drill before taking leisure.',
    serialCode: 'NDA-CREED-02',
  },
  {
    id: 'aff-batra-03',
    quote:
      'Either I will come back after hoisting the Tricolour, or I will come back wrapped in it, but I will be back for sure.',
    attribution: 'Capt. Vikram Batra, PVC',
    unitOrContext: '13 JAK Rifles · Point 4875, Kargil (1999)',
    pillar: 'Courage & Resolve',
    olqCode: 'OLQ-13 · Stamina & Total Commitment',
    tacticalDirective:
      'Leave zero half-finished mock tests today; finish every problem set you open.',
    serialCode: 'NDA-CREED-03',
  },
  {
    id: 'aff-sharma-04',
    quote:
      'I shall not withdraw an inch but will fight to the last man and the last round.',
    attribution: 'Major Somnath Sharma, PVC',
    unitOrContext: '4 Kumaon · Battle of Badgam (1947)',
    pillar: 'Composure Under Fire',
    olqCode: 'OLQ-12 · Initiative & Tenacity',
    tacticalDirective:
      'When stuck on a tough Mathematics or Physics derivation, hold position for 15 focused minutes before checking the solution.',
    serialCode: 'NDA-CREED-04',
  },
  {
    id: 'aff-khetarpal-05',
    quote:
      'No, Sir, I will not abandon my tank. My main gun is still working and I will get these bastards.',
    attribution: '2Lt. Arun Khetarpal, PVC',
    unitOrContext: '17 Poona Horse · Battle of Basantar (1971)',
    pillar: 'Composure Under Fire',
    olqCode: 'OLQ-06 · Emotional Stability Under Stress',
    tacticalDirective:
      'Even on a low-energy day, keep your core revision gun firing—complete at least 25 active recall questions.',
    serialCode: 'NDA-CREED-05',
  },
  {
    id: 'aff-unnikrishnan-06',
    quote:
      'Do not come up, I will handle them. Discipline is taking ownership of the hardest sector without waiting for backup.',
    attribution: 'Major Sandeep Unnikrishnan, AC',
    unitOrContext: '7 Bihar / 51 SAG (NSG) · Operation Black Tornado',
    pillar: 'Sense of Duty',
    olqCode: 'OLQ-09 · Initiative & Self-Reliance',
    tacticalDirective:
      'Own your weak topics personally today—convert one red-flagged syllabus gap into a clean revision note.',
    serialCode: 'NDA-CREED-06',
  },
  {
    id: 'aff-nda-prayer-07',
    quote:
      'Endow us with courage that never falters, discipline that never bends, and an intellect sharpened by relentless daily preparation.',
    attribution: 'Cadet Mental Discipline Protocol',
    unitOrContext: 'National Defence Academy · Khadakwasla Standard',
    pillar: 'Daily Consistency',
    olqCode: 'OLQ-04 · Power of Expression & Reasoning',
    tacticalDirective:
      'Maintain strict posture, zero phone distractions, and a clean desk for your next 45-minute study sortie.',
    serialCode: 'NDA-CREED-07',
  },
  {
    id: 'aff-cariappa-08',
    quote:
      'An officer does not wait for motivation to strike; routine, punctuality, and quiet preparation forge the leader before the uniform is worn.',
    attribution: 'Field Marshal K. M. Cariappa, OBE',
    unitOrContext: 'First Commander-in-Chief, Indian Army',
    pillar: 'Daily Consistency',
    olqCode: 'OLQ-03 · Organising Ability',
    tacticalDirective:
      'Execute your scheduled planner tasks on the exact minute—treat your study timetable like parade timings.',
    serialCode: 'NDA-CREED-08',
  },
  {
    id: 'aff-bane-singh-09',
    quote:
      'At 21,000 feet where oxygen is thin, the mind quits ten times before the body does. Train your mind to overrule fatigue.',
    attribution: 'Subedar Major & Hon. Capt. Bana Singh, PVC',
    unitOrContext: '8 JAK LI · Quaid Post, Siachen Glacier (1987)',
    pillar: 'Daily Consistency',
    olqCode: 'OLQ-13 · Mental & Physical Stamina',
    tacticalDirective:
      'Push through the final 10 minutes of your study block with the same intensity as the first 10 minutes.',
    serialCode: 'NDA-CREED-09',
  },
  {
    id: 'aff-arjan-singh-10',
    quote:
      'Precision in the cockpit begins with precision on the ground. Every checklist item mastered in peace saves the mission in war.',
    attribution: 'Marshal of the Indian Air Force Arjan Singh, DFC',
    unitOrContext: 'No. 1 Squadron IAF · Chief of the Air Staff (1965)',
    pillar: 'Composure Under Fire',
    olqCode: 'OLQ-05 · Speed of Decision',
    tacticalDirective:
      'Review your formula and article checklists with zero carelessness—eliminate silly calculation errors.',
    serialCode: 'NDA-CREED-10',
  },
  {
    id: 'aff-manoj-pandey-11',
    quote:
      'If death strikes before I prove my blood, I swear I will kill death. Fear dissolves the moment your purpose becomes larger than yourself.',
    attribution: 'Capt. Manoj Kumar Pandey, PVC',
    unitOrContext: '1/11 Gorkha Rifles · Khalubar, Kargil (1999)',
    pillar: 'Courage & Resolve',
    olqCode: 'OLQ-10 · Ability to Influence the Group',
    tacticalDirective:
      'Attack your mock-test error log head-on today without hesitation or self-doubt.',
    serialCode: 'NDA-CREED-11',
  },
  {
    id: 'aff-shaitan-singh-12',
    quote:
      'Stand firm at your post regardless of the odds. One disciplined mind anchored in duty holds the entire ridge.',
    attribution: 'Major Shaitan Singh, PVC',
    unitOrContext: '13 Kumaon · Rezang La, Chushul Sector (1962)',
    pillar: 'Sense of Duty',
    olqCode: 'OLQ-14 · Liveliness & Steadfastness',
    tacticalDirective:
      'Protect your daily revision streak at all costs—never break the chain two days in a row.',
    serialCode: 'NDA-CREED-12',
  },
];

export interface RandomAffirmationOptions {
  excludeId?: string;
  pillar?: AffirmationPillar | 'All';
  rng?: () => number;
}

/**
 * Returns affirmations filtered by the requested mental discipline pillar.
 */
export function getAffirmationsByPillar(
  pillar: AffirmationPillar | 'All' = 'All'
): MilitaryAffirmation[] {
  if (!pillar || pillar === 'All') {
    return [...MILITARY_AFFIRMATIONS];
  }
  const filtered = MILITARY_AFFIRMATIONS.filter((item) => item.pillar === pillar);
  return filtered.length > 0 ? filtered : [...MILITARY_AFFIRMATIONS];
}

/**
 * Selects a randomized affirmation from the pool while guaranteeing it does not
 * repeat `excludeId` when more than one candidate exists.
 */
export function getRandomAffirmation(
  options: RandomAffirmationOptions = {}
): MilitaryAffirmation {
  const { excludeId, pillar = 'All', rng = Math.random } = options;
  const pool = getAffirmationsByPillar(pillar);

  const candidates =
    excludeId && pool.length > 1
      ? pool.filter((item) => item.id !== excludeId)
      : pool;

  const rawRandom = rng();
  const clamped = Number.isFinite(rawRandom)
    ? Math.max(0, Math.min(0.999999, rawRandom))
    : 0;
  const index = Math.floor(clamped * candidates.length);
  return candidates[index] || pool[0];
}

/**
 * Creates a Fisher-Yates shuffled deck of affirmations for the 3D swipeable card overlay.
 */
export function createRandomizedAffirmationDeck(
  pillar: AffirmationPillar | 'All' = 'All',
  rng: () => number = Math.random
): MilitaryAffirmation[] {
  const deck = getAffirmationsByPillar(pillar);
  for (let i = deck.length - 1; i > 0; i--) {
    const raw = rng();
    const clamped = Number.isFinite(raw) ? Math.max(0, Math.min(0.999999, raw)) : 0;
    const j = Math.floor(clamped * (i + 1));
    const temp = deck[i];
    deck[i] = deck[j];
    deck[j] = temp;
  }
  return deck;
}

export type SwipeDecision = 'left' | 'right' | 'none';

export type AffirmationEnergyType =
  | 'inferno-assault'
  | 'sovereign-gold'
  | 'glacier-endurance'
  | 'tactical-emerald'
  | 'royal-plasma';

export interface AffirmationEnergyProfile {
  energyType: AffirmationEnergyType;
  energyName: string;
  energyTagline: string;
  intensityScore: number;
  cardBackground: string;
  backCardBackground: string;
  borderColor: string;
  glowShadow: string;
  spotlightOverlay: string;
  foilSheen: string;
  primaryAccentHex: string;
  secondaryAccentHex: string;
  badgeBg: string;
  badgeBorder: string;
  badgeTextHex: string;
  directiveBg: string;
  directiveBorder: string;
}

const ENERGY_PROFILES: Record<
  AffirmationEnergyType,
  Omit<AffirmationEnergyProfile, 'intensityScore'>
> = {
  'inferno-assault': {
    energyType: 'inferno-assault',
    energyName: 'Blazing Valor',
    energyTagline: 'FIERCE COMBAT DEFIANCE',
    cardBackground:
      'linear-gradient(138deg, #2D0812 0%, #4C0E21 45%, #240710 78%, #16040A 100%)',
    backCardBackground:
      'linear-gradient(138deg, #3A0B18 0%, #22060E 100%)',
    borderColor: 'rgba(251, 113, 133, 0.78)',
    glowShadow:
      '0 30px 75px -12px rgba(225, 29, 72, 0.55), 0 0 32px rgba(251, 146, 60, 0.28)',
    spotlightOverlay:
      'radial-gradient(circle at 82% 18%, rgba(251, 113, 133, 0.34) 0%, rgba(249, 115, 22, 0.16) 38%, transparent 70%)',
    foilSheen:
      'linear-gradient(115deg, transparent 20%, rgba(253, 164, 175, 0.12) 46%, rgba(251, 191, 36, 0.16) 52%, transparent 76%)',
    primaryAccentHex: '#FDA4AF',
    secondaryAccentHex: '#FBBF24',
    badgeBg: 'rgba(244, 63, 94, 0.22)',
    badgeBorder: 'rgba(253, 164, 175, 0.48)',
    badgeTextHex: '#FFE4E6',
    directiveBg: 'rgba(136, 19, 55, 0.36)',
    directiveBorder: 'rgba(251, 113, 133, 0.35)',
  },
  'sovereign-gold': {
    energyType: 'sovereign-gold',
    energyName: 'Sovereign Honour',
    energyTagline: 'COMMAND & SACRED DUTY',
    cardBackground:
      'linear-gradient(138deg, #281B05 0%, #46300A 45%, #231704 78%, #140D02 100%)',
    backCardBackground:
      'linear-gradient(138deg, #362408 0%, #1C1304 100%)',
    borderColor: 'rgba(251, 191, 36, 0.82)',
    glowShadow:
      '0 30px 75px -12px rgba(217, 119, 6, 0.52), 0 0 32px rgba(251, 191, 36, 0.28)',
    spotlightOverlay:
      'radial-gradient(circle at 82% 18%, rgba(251, 191, 36, 0.34) 0%, rgba(245, 158, 11, 0.14) 38%, transparent 70%)',
    foilSheen:
      'linear-gradient(115deg, transparent 20%, rgba(253, 230, 138, 0.14) 46%, rgba(245, 158, 11, 0.16) 52%, transparent 76%)',
    primaryAccentHex: '#FDE68A',
    secondaryAccentHex: '#F59E0B',
    badgeBg: 'rgba(217, 119, 6, 0.24)',
    badgeBorder: 'rgba(253, 230, 138, 0.5)',
    badgeTextHex: '#FEF3C7',
    directiveBg: 'rgba(120, 53, 15, 0.38)',
    directiveBorder: 'rgba(251, 191, 36, 0.38)',
  },
  'glacier-endurance': {
    energyType: 'glacier-endurance',
    energyName: 'Siachen Grit',
    energyTagline: 'UNYIELDING HIGH-ALTITUDE STAND',
    cardBackground:
      'linear-gradient(138deg, #061D31 0%, #0B3558 45%, #072038 78%, #031120 100%)',
    backCardBackground:
      'linear-gradient(138deg, #092B48 0%, #051628 100%)',
    borderColor: 'rgba(56, 189, 248, 0.82)',
    glowShadow:
      '0 30px 75px -12px rgba(2, 132, 199, 0.55), 0 0 32px rgba(34, 211, 238, 0.28)',
    spotlightOverlay:
      'radial-gradient(circle at 82% 18%, rgba(56, 189, 248, 0.34) 0%, rgba(14, 165, 233, 0.15) 38%, transparent 70%)',
    foilSheen:
      'linear-gradient(115deg, transparent 20%, rgba(186, 230, 253, 0.13) 46%, rgba(34, 211, 238, 0.15) 52%, transparent 76%)',
    primaryAccentHex: '#7DD3FC',
    secondaryAccentHex: '#22D3EE',
    badgeBg: 'rgba(2, 132, 199, 0.25)',
    badgeBorder: 'rgba(125, 211, 252, 0.5)',
    badgeTextHex: '#E0F2FE',
    directiveBg: 'rgba(12, 74, 110, 0.4)',
    directiveBorder: 'rgba(56, 189, 248, 0.38)',
  },
  'tactical-emerald': {
    energyType: 'tactical-emerald',
    energyName: 'Tactical Precision',
    energyTagline: 'ZERO-ERROR MISSION COMPOSURE',
    cardBackground:
      'linear-gradient(138deg, #04241C 0%, #093E31 45%, #05261E 78%, #021410 100%)',
    backCardBackground:
      'linear-gradient(138deg, #08352A 0%, #031B15 100%)',
    borderColor: 'rgba(52, 211, 153, 0.8)',
    glowShadow:
      '0 30px 75px -12px rgba(5, 150, 105, 0.54), 0 0 32px rgba(45, 212, 191, 0.26)',
    spotlightOverlay:
      'radial-gradient(circle at 82% 18%, rgba(52, 211, 153, 0.32) 0%, rgba(20, 184, 166, 0.15) 38%, transparent 70%)',
    foilSheen:
      'linear-gradient(115deg, transparent 20%, rgba(167, 243, 208, 0.12) 46%, rgba(45, 212, 191, 0.15) 52%, transparent 76%)',
    primaryAccentHex: '#6EE7B7',
    secondaryAccentHex: '#2DD4BF',
    badgeBg: 'rgba(5, 150, 105, 0.24)',
    badgeBorder: 'rgba(110, 231, 183, 0.48)',
    badgeTextHex: '#D1FAE5',
    directiveBg: 'rgba(6, 78, 59, 0.42)',
    directiveBorder: 'rgba(52, 211, 153, 0.36)',
  },
  'royal-plasma': {
    energyType: 'royal-plasma',
    energyName: 'Iron Resolve',
    energyTagline: 'UNBREAKABLE MENTAL DISCIPLINE',
    cardBackground:
      'linear-gradient(138deg, #1B1035 0%, #2E1A5C 45%, #1A0F33 78%, #0E081C 100%)',
    backCardBackground:
      'linear-gradient(138deg, #27164E 0%, #140B29 100%)',
    borderColor: 'rgba(167, 139, 250, 0.82)',
    glowShadow:
      '0 30px 75px -12px rgba(124, 58, 237, 0.55), 0 0 32px rgba(192, 132, 252, 0.28)',
    spotlightOverlay:
      'radial-gradient(circle at 82% 18%, rgba(167, 139, 250, 0.35) 0%, rgba(129, 140, 248, 0.15) 38%, transparent 70%)',
    foilSheen:
      'linear-gradient(115deg, transparent 20%, rgba(221, 214, 254, 0.13) 46%, rgba(167, 139, 250, 0.16) 52%, transparent 76%)',
    primaryAccentHex: '#C4B5FD',
    secondaryAccentHex: '#FBBF24',
    badgeBg: 'rgba(124, 58, 237, 0.25)',
    badgeBorder: 'rgba(196, 181, 253, 0.5)',
    badgeTextHex: '#EDE9FE',
    directiveBg: 'rgba(76, 29, 149, 0.38)',
    directiveBorder: 'rgba(167, 139, 250, 0.36)',
  },
};

/**
 * Analyzes the energy of the lines written in an affirmation card and returns
 * a dynamic color and atmospheric profile matching its emotional/tactical tone.
 */
export function getAffirmationEnergyProfile(
  affirmation: MilitaryAffirmation
): AffirmationEnergyProfile {
  const text = affirmation.quote.toLowerCase();

  let energyType: AffirmationEnergyType = 'royal-plasma';

  if (
    /\b(blood|kill death|tricolour|wrapped|main gun|abandon my tank|fight to the last)\b/.test(
      text
    )
  ) {
    energyType = 'inferno-assault';
  } else if (
    /\b(21,000 feet|oxygen|glacier|ridge|stand firm at your post|overrule fatigue)\b/.test(
      text
    )
  ) {
    energyType = 'glacier-endurance';
  } else if (
    /\b(cockpit|checklist|precision|handle them|taking ownership|hardest sector)\b/.test(
      text
    )
  ) {
    energyType = 'tactical-emerald';
  } else if (
    /\b(honour|welfare of your country|men you command|forge the leader|uniform|routine, punctuality)\b/.test(
      text
    )
  ) {
    energyType = 'sovereign-gold';
  } else {
    energyType = 'royal-plasma';
  }

  // Compute deterministic intensity score (90–99%) from quote energy markers
  const highIntensityMatches =
    text.match(
      /\b(never|always|every|last|kill|death|blood|fight|firm|relentless|courage|precision|honour|duty|gun|tricolour)\b/g
    ) || [];
  const intensityScore = Math.min(99, 91 + highIntensityMatches.length * 2);

  return {
    ...ENERGY_PROFILES[energyType],
    intensityScore,
  };
}

export const MIN_CARD_ROTATION_MS = 20 * 60 * 1000; // 20 minutes
export const MAX_CARD_ROTATION_MS = 30 * 60 * 1000; // 30 minutes

/**
 * Generates a card auto-rotation interval between 20 and 30 minutes (in milliseconds).
 */
export function getCardRotationDurationMs(rng: () => number = Math.random): number {
  const raw = rng();
  const clamped = Number.isFinite(raw) ? Math.max(0, Math.min(1, raw)) : 0.5;
  return Math.round(
    MIN_CARD_ROTATION_MS + clamped * (MAX_CARD_ROTATION_MS - MIN_CARD_ROTATION_MS)
  );
}

/**
 * Checks whether the active card should automatically change after the 20–30 minute duration.
 */
export function shouldRotateCardByDuration(
  lastRotatedAtMs: number,
  nowMs: number,
  durationMs: number = 25 * 60 * 1000
): boolean {
  if (!Number.isFinite(lastRotatedAtMs) || !Number.isFinite(nowMs)) return true;
  const effectiveDuration = Math.max(
    MIN_CARD_ROTATION_MS,
    Math.min(MAX_CARD_ROTATION_MS, durationMs)
  );
  return nowMs - lastRotatedAtMs >= effectiveDuration;
}

export interface CreedCycleVisibilityInput {
  rotatedAtMs: number;
  durationMs: number;
  shownInCurrentCycle?: boolean;
}

/**
 * Determines whether the 3D NDA Creed Card overlay should automatically appear.
 * - Shows once when a cycle starts (`shownInCurrentCycle` is false or missing).
 * - Does NOT re-appear during the same 20–30 minute cycle once shown/dismissed.
 * - Automatically appears again once the 20–30 minute refresh duration expires.
 */
export function shouldAutoShowCreedOverlay(
  state: CreedCycleVisibilityInput | null | undefined,
  nowMs: number
): boolean {
  if (!state) return true;
  if (shouldRotateCardByDuration(state.rotatedAtMs, nowMs, state.durationMs)) {
    return true;
  }
  return !state.shownInCurrentCycle;
}

/**
 * Determines whether a horizontal drag or flick gesture crosses the left or right swipe threshold.
 * - Supports both distance threshold (`deltaX >= threshold`) and momentum flicks (`velocityX >= 0.38` with `deltaX >= 22`).
 * - Swiping RIGHT chooses/locks in the affirmation.
 * - Swiping LEFT skips to the next affirmation card in the 3D deck.
 */
export function resolveSwipeAction(
  deltaX: number,
  threshold: number = 55,
  velocityX: number = 0
): SwipeDecision {
  if (!Number.isFinite(deltaX)) return 'none';
  const safeVel = Number.isFinite(velocityX) ? velocityX : 0;

  if (deltaX >= threshold || (deltaX >= 22 && safeVel >= 0.38)) {
    return 'right';
  }
  if (deltaX <= -threshold || (deltaX <= -22 && safeVel <= -0.38)) {
    return 'left';
  }
  return 'none';
}

export interface Card3DTransform {
  translateX: number;
  translateY: number;
  rotateZ: number;
  rotateY: number;
  rotateX: number;
  scale: number;
  swipeProgress: number; // -1 (full left) to +1 (full right)
}

export const RESTING_CARD_TILT = {
  rotateZ: -2.8,
  rotateY: -7,
  rotateX: 5,
} as const;

/**
 * Computes 3D perspective transform values for the interactive swipeable affirmation card,
 * including a natural 3D resting tilt so the card floats dynamically in 3D space.
 */
export function computeCard3DTransform(
  dragX: number,
  dragY: number,
  exitDirection: 'left' | 'right' | null = null
): Card3DTransform {
  if (exitDirection === 'left') {
    return {
      translateX: -460,
      translateY: 24,
      rotateZ: -18,
      rotateY: -28,
      rotateX: 4,
      scale: 0.92,
      swipeProgress: -1,
    };
  }
  if (exitDirection === 'right') {
    return {
      translateX: 460,
      translateY: -16,
      rotateZ: 18,
      rotateY: 28,
      rotateX: -4,
      scale: 1.04,
      swipeProgress: 1,
    };
  }

  const clampedX = Math.max(-260, Math.min(260, dragX || 0));
  const clampedY = Math.max(-140, Math.min(140, dragY || 0));
  const progress = Math.max(-1, Math.min(1, clampedX / 110));

  return {
    translateX: clampedX,
    translateY: clampedY * 0.35,
    rotateZ: Number((RESTING_CARD_TILT.rotateZ + clampedX * 0.055).toFixed(2)),
    rotateY: Number((RESTING_CARD_TILT.rotateY + clampedX * 0.09).toFixed(2)),
    rotateX: Number((RESTING_CARD_TILT.rotateX - clampedY * 0.06).toFixed(2)),
    scale: 1 + Math.abs(progress) * 0.02,
    swipeProgress: Number(progress.toFixed(3)),
  };
}

/**
 * Toggles a saved/bookmarked affirmation ID in a list of IDs cleanly.
 */
export function toggleSavedAffirmationId(savedIds: string[], id: string): string[] {
  if (!id) return savedIds;
  if (savedIds.includes(id)) {
    return savedIds.filter((existing) => existing !== id);
  }
  return [...savedIds, id];
}

export type CockpitTransitionMode = 'glitch-sweep' | 'radar-sweep' | 'hud-lock';

export type CockpitTransitionTrigger = 'swipe-next' | 'auto-rotate' | 'lock-in' | 'manual-cycle';

export interface CockpitTransitionProfile {
  mode: CockpitTransitionMode;
  durationMs: number;
  telemetryCode: string;
  hudStatusLabel: string;
  sweepBeamGradient: string;
  scanlineColor: string;
  chromaticOffsetPx: number;
}

export const COCKPIT_TRANSITION_DURATION_MS = 520;

const ENERGY_SWEEP_CONFIG: Record<
  AffirmationEnergyType,
  { freq: string; beamGradient: string; scanlineColor: string }
> = {
  'inferno-assault': {
    freq: '99.4 MHz // INFERNO-HUD',
    beamGradient:
      'linear-gradient(90deg, transparent 0%, rgba(251, 113, 133, 0.12) 25%, rgba(251, 146, 60, 0.72) 50%, rgba(255, 228, 230, 0.95) 54%, transparent 100%)',
    scanlineColor: 'rgba(251, 113, 133, 0.24)',
  },
  'sovereign-gold': {
    freq: '96.8 MHz // SOVEREIGN-HUD',
    beamGradient:
      'linear-gradient(90deg, transparent 0%, rgba(251, 191, 36, 0.12) 25%, rgba(245, 158, 11, 0.72) 50%, rgba(254, 243, 199, 0.95) 54%, transparent 100%)',
    scanlineColor: 'rgba(251, 191, 36, 0.24)',
  },
  'glacier-endurance': {
    freq: '94.2 MHz // SIACHEN-HUD',
    beamGradient:
      'linear-gradient(90deg, transparent 0%, rgba(56, 189, 248, 0.12) 25%, rgba(34, 211, 238, 0.75) 50%, rgba(224, 242, 254, 0.95) 54%, transparent 100%)',
    scanlineColor: 'rgba(56, 189, 248, 0.24)',
  },
  'tactical-emerald': {
    freq: '97.6 MHz // TACTICAL-HUD',
    beamGradient:
      'linear-gradient(90deg, transparent 0%, rgba(52, 211, 153, 0.12) 25%, rgba(16, 185, 129, 0.75) 50%, rgba(209, 250, 229, 0.95) 54%, transparent 100%)',
    scanlineColor: 'rgba(52, 211, 153, 0.24)',
  },
  'royal-plasma': {
    freq: '98.1 MHz // PLASMA-HUD',
    beamGradient:
      'linear-gradient(90deg, transparent 0%, rgba(167, 139, 250, 0.12) 25%, rgba(139, 92, 246, 0.75) 50%, rgba(237, 233, 254, 0.95) 54%, transparent 100%)',
    scanlineColor: 'rgba(167, 139, 250, 0.24)',
  },
};

/**
 * Computes the cockpit HUD glitch/radar-sweep transition profile when the tactical
 * directive / affirmation card updates.
 */
export function getCockpitTransitionProfile(
  energyType: AffirmationEnergyType,
  trigger: CockpitTransitionTrigger = 'swipe-next'
): CockpitTransitionProfile {
  const cfg = ENERGY_SWEEP_CONFIG[energyType] || ENERGY_SWEEP_CONFIG['royal-plasma'];

  const mode: CockpitTransitionMode =
    trigger === 'lock-in'
      ? 'hud-lock'
      : trigger === 'auto-rotate'
      ? 'radar-sweep'
      : 'glitch-sweep';

  const hudStatusLabel =
    trigger === 'lock-in'
      ? 'DIRECTIVE LOCKED // COCKPIT SYNC'
      : trigger === 'auto-rotate'
      ? 'AUTO-CYCLE SWEEP // TELEMETRY UPDATED'
      : 'HUD SWEEP // DIRECTIVE RE-INDEXED';

  return {
    mode,
    durationMs: COCKPIT_TRANSITION_DURATION_MS,
    telemetryCode: cfg.freq,
    hudStatusLabel,
    sweepBeamGradient: cfg.beamGradient,
    scanlineColor: cfg.scanlineColor,
    chromaticOffsetPx: mode === 'glitch-sweep' ? 3 : 2,
  };
}

