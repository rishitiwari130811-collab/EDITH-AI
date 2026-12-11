import { Subject, SyllabusTopic } from '../types';

export type NdaPaperCategory = 'all' | 'paper1_math' | 'gat_science' | 'gat_humanities';

export interface SubjectMilestoneStage {
  thresholdPct: 25 | 50 | 75 | 100;
  code: string;
  label: string;
  reached: boolean;
}

export interface SubjectMilestoneTelemetry {
  subject: Subject;
  shortCode: string;
  paperCategory: Exclude<NdaPaperCategory, 'all'>;
  paperLabel: string;
  weightageMarks: number;
  totalUnits: number;
  completedUnits: number;
  completionPct: number;
  accuracyPct: number;
  accentColor: string;
  glowColor: string;
  trackColor: string;
  currentMilestoneLabel: string;
  nextMilestoneLabel: string;
  nextMilestoneTargetPct: number;
  stages: SubjectMilestoneStage[];
}

export interface RadialGaugeGeometry {
  radius: number;
  circumference: number;
  strokeDashoffset: number;
  clampedPct: number;
}

export interface OverallMilestoneSummary {
  subjects: SubjectMilestoneTelemetry[];
  overallCompletionPct: number;
  paper1CompletionPct: number;
  paper2CompletionPct: number;
  totalCompletedUnits: number;
  totalUnits: number;
  milestonesUnlockedCount: number;
  totalMilestonesCount: number;
  readinessDesignation: 'PHASE I · FOUNDATION' | 'PHASE II · TACTICAL DRILL' | 'PHASE III · COMBAT READY' | 'PHASE IV · NDA OFFICER STANDARD';
}

export interface SubjectBaseConfig {
  subject: Subject;
  shortCode: string;
  paperCategory: Exclude<NdaPaperCategory, 'all'>;
  paperLabel: string;
  weightageMarks: number;
  defaultTotalUnits: number;
  defaultCompletedUnits: number;
  defaultAccuracyPct: number;
  accentColor: string;
  glowColor: string;
  trackColor: string;
}

export const NDA_SUBJECT_CONFIGS: SubjectBaseConfig[] = [
  {
    subject: 'Mathematics',
    shortCode: 'MTH-01',
    paperCategory: 'paper1_math',
    paperLabel: 'Paper I · Mathematics (300 Marks)',
    weightageMarks: 300,
    defaultTotalUnits: 12,
    defaultCompletedUnits: 8,
    defaultAccuracyPct: 78,
    accentColor: '#28C8E8',
    glowColor: 'rgba(40, 200, 232, 0.35)',
    trackColor: 'rgba(40, 200, 232, 0.14)',
  },
  {
    subject: 'Physics',
    shortCode: 'PHY-02',
    paperCategory: 'gat_science',
    paperLabel: 'Paper II · GAT Science (100 Marks)',
    weightageMarks: 100,
    defaultTotalUnits: 10,
    defaultCompletedUnits: 7,
    defaultAccuracyPct: 81,
    accentColor: '#A78BFA',
    glowColor: 'rgba(167, 139, 250, 0.35)',
    trackColor: 'rgba(167, 139, 250, 0.14)',
  },
  {
    subject: 'English',
    shortCode: 'ENG-03',
    paperCategory: 'gat_humanities',
    paperLabel: 'Paper II · GAT English (200 Marks)',
    weightageMarks: 200,
    defaultTotalUnits: 10,
    defaultCompletedUnits: 8,
    defaultAccuracyPct: 86,
    accentColor: '#34D399',
    glowColor: 'rgba(52, 211, 153, 0.35)',
    trackColor: 'rgba(52, 211, 153, 0.14)',
  },
  {
    subject: 'Chemistry',
    shortCode: 'CHM-04',
    paperCategory: 'gat_science',
    paperLabel: 'Paper II · GAT Science (60 Marks)',
    weightageMarks: 60,
    defaultTotalUnits: 8,
    defaultCompletedUnits: 5,
    defaultAccuracyPct: 74,
    accentColor: '#FBBF24',
    glowColor: 'rgba(251, 191, 36, 0.35)',
    trackColor: 'rgba(251, 191, 36, 0.14)',
  },
  {
    subject: 'Biology',
    shortCode: 'BIO-05',
    paperCategory: 'gat_science',
    paperLabel: 'Paper II · GAT Science (40 Marks)',
    weightageMarks: 40,
    defaultTotalUnits: 8,
    defaultCompletedUnits: 6,
    defaultAccuracyPct: 79,
    accentColor: '#2DD4BF',
    glowColor: 'rgba(45, 212, 191, 0.35)',
    trackColor: 'rgba(45, 212, 191, 0.14)',
  },
  {
    subject: 'History & Polity',
    shortCode: 'HIS-06',
    paperCategory: 'gat_humanities',
    paperLabel: 'Paper II · GAT Humanities (160 Marks)',
    weightageMarks: 160,
    defaultTotalUnits: 10,
    defaultCompletedUnits: 7,
    defaultAccuracyPct: 82,
    accentColor: '#F472B6',
    glowColor: 'rgba(244, 114, 182, 0.35)',
    trackColor: 'rgba(244, 114, 182, 0.14)',
  },
  {
    subject: 'Geography & Current Affairs',
    shortCode: 'GEO-07',
    paperCategory: 'gat_humanities',
    paperLabel: 'Paper II · GAT Humanities (140 Marks)',
    weightageMarks: 140,
    defaultTotalUnits: 10,
    defaultCompletedUnits: 6,
    defaultAccuracyPct: 76,
    accentColor: '#60A5FA',
    glowColor: 'rgba(96, 165, 250, 0.35)',
    trackColor: 'rgba(96, 165, 250, 0.14)',
  },
];

const MILESTONE_THRESHOLDS: Array<{
  thresholdPct: 25 | 50 | 75 | 100;
  code: string;
  label: string;
}> = [
  { thresholdPct: 25, code: 'M1', label: 'Commerce Bridge & Core Concepts' },
  { thresholdPct: 50, code: 'M2', label: 'Formula Drill & NCERT Base' },
  { thresholdPct: 75, code: 'M3', label: '10-Year UPSC PYQ Mastery' },
  { thresholdPct: 100, code: 'M4', label: 'NDA I 2027 Officer Cutoff Ready' },
];

export function computeRadialGaugeGeometry(
  percentage: number,
  radius: number
): RadialGaugeGeometry {
  const safeRadius = Math.max(8, radius);
  const clampedPct = Math.min(100, Math.max(0, Math.round(percentage)));
  const circumference = Number((2 * Math.PI * safeRadius).toFixed(2));
  const strokeDashoffset = Number(
    (circumference * (1 - clampedPct / 100)).toFixed(2)
  );

  return {
    radius: safeRadius,
    circumference,
    strokeDashoffset,
    clampedPct,
  };
}

export function buildSubjectMilestoneStages(
  completionPct: number
): SubjectMilestoneStage[] {
  const clamped = Math.min(100, Math.max(0, Math.round(completionPct)));
  return MILESTONE_THRESHOLDS.map((item) => ({
    thresholdPct: item.thresholdPct,
    code: item.code,
    label: item.label,
    reached: clamped >= item.thresholdPct,
  }));
}

export function computeMilestoneSummary(
  syllabus: SyllabusTopic[],
  manualBonusUnitsBySubject: Partial<Record<Subject, number>> = {}
): OverallMilestoneSummary {
  const subjects: SubjectMilestoneTelemetry[] = NDA_SUBJECT_CONFIGS.map((cfg) => {
    const matchingTopics = syllabus.filter((t) => t.subject === cfg.subject);
    const masteredCount = matchingTopics.filter((t) => t.status === 'mastered').length;
    const learningCount = matchingTopics.filter(
      (t) => t.status === 'learning' || t.status === 'practising'
    ).length;

    const syllabusContribution = masteredCount + Math.floor(learningCount * 0.5);
    const bonusUnits = Math.max(0, Number(manualBonusUnitsBySubject[cfg.subject]) || 0);

    const totalUnits = Math.max(cfg.defaultTotalUnits, matchingTopics.length + 6);
    const rawCompleted = Math.max(
      cfg.defaultCompletedUnits,
      Math.min(totalUnits, cfg.defaultCompletedUnits - 2 + syllabusContribution)
    );
    const completedUnits = Math.min(totalUnits, rawCompleted + bonusUnits);
    const completionPct = Math.min(
      100,
      Math.max(10, Math.round((completedUnits / totalUnits) * 100))
    );

    const avgAccuracy =
      matchingTopics.length > 0
        ? Math.round(
            matchingTopics.reduce((sum, t) => sum + (t.accuracy || cfg.defaultAccuracyPct), 0) /
              matchingTopics.length
          )
        : cfg.defaultAccuracyPct;
    const accuracyPct = Math.min(100, avgAccuracy + Math.min(12, bonusUnits * 2));

    const stages = buildSubjectMilestoneStages(completionPct);
    const reachedStages = stages.filter((s) => s.reached);
    const nextUnreached = stages.find((s) => !s.reached);

    const currentMilestoneLabel =
      reachedStages.length > 0
        ? `${reachedStages[reachedStages.length - 1].code}: ${
            reachedStages[reachedStages.length - 1].label
          }`
        : 'Phase 0: Initial Calibration';

    const nextMilestoneLabel = nextUnreached
      ? `${nextUnreached.code} (${nextUnreached.thresholdPct}%): ${nextUnreached.label}`
      : 'All Subject Milestones Unlocked (100%)';

    const nextMilestoneTargetPct = nextUnreached ? nextUnreached.thresholdPct : 100;

    return {
      subject: cfg.subject,
      shortCode: cfg.shortCode,
      paperCategory: cfg.paperCategory,
      paperLabel: cfg.paperLabel,
      weightageMarks: cfg.weightageMarks,
      totalUnits,
      completedUnits,
      completionPct,
      accuracyPct,
      accentColor: cfg.accentColor,
      glowColor: cfg.glowColor,
      trackColor: cfg.trackColor,
      currentMilestoneLabel,
      nextMilestoneLabel,
      nextMilestoneTargetPct,
      stages,
    };
  });

  const totalUnits = subjects.reduce((sum, s) => sum + s.totalUnits, 0);
  const totalCompletedUnits = subjects.reduce((sum, s) => sum + s.completedUnits, 0);
  const overallCompletionPct = Math.min(
    100,
    Math.round((totalCompletedUnits / Math.max(1, totalUnits)) * 100)
  );

  const paper1Subjects = subjects.filter((s) => s.paperCategory === 'paper1_math');
  const paper2Subjects = subjects.filter((s) => s.paperCategory !== 'paper1_math');

  const paper1CompletionPct =
    paper1Subjects.length > 0 ? paper1Subjects[0].completionPct : 0;

  const paper2CompletionPct =
    paper2Subjects.length > 0
      ? Math.round(
          paper2Subjects.reduce((sum, s) => sum + s.completionPct, 0) /
            paper2Subjects.length
        )
      : 0;

  const milestonesUnlockedCount = subjects.reduce(
    (sum, s) => sum + s.stages.filter((st) => st.reached).length,
    0
  );
  const totalMilestonesCount = subjects.length * 4;

  const readinessDesignation: OverallMilestoneSummary['readinessDesignation'] =
    overallCompletionPct >= 88
      ? 'PHASE IV · NDA OFFICER STANDARD'
      : overallCompletionPct >= 72
      ? 'PHASE III · COMBAT READY'
      : overallCompletionPct >= 50
      ? 'PHASE II · TACTICAL DRILL'
      : 'PHASE I · FOUNDATION';

  return {
    subjects,
    overallCompletionPct,
    paper1CompletionPct,
    paper2CompletionPct,
    totalCompletedUnits,
    totalUnits,
    milestonesUnlockedCount,
    totalMilestonesCount,
    readinessDesignation,
  };
}

export function filterMilestoneSubjectsByPaper(
  subjects: SubjectMilestoneTelemetry[],
  category: NdaPaperCategory
): SubjectMilestoneTelemetry[] {
  if (category === 'all') return subjects;
  return subjects.filter((s) => s.paperCategory === category);
}
