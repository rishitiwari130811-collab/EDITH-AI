import React, { useState, useEffect } from 'react';
import {
  Navigation,
  Dumbbell,
  Droplets,
  Heart,
  ShieldCheck,
  Award,
  Flame,
  Sun,
  Play,
  CheckCircle2,
  Circle,
  ChevronRight,
  Activity,
  Timer,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  RunTargetSummary,
  ReadinessEvaluation,
  evaluateSplitPerformance,
  formatSplitTime,
} from '../../utils/apexEngine';
import {
  ApexAthleteProfile,
  ApexRunSessionRecord,
  ApexAcademySessionLog,
  ApexDailyCheckinRecord,
  ApexDetailedBodyMetric,
} from '../../data/apexData';
import { ApexRoutineStep, ApexSkillMilestone } from '../../types';
import { sounds } from '../../data/initialData';

export type ApexDashboardSubTab =
  | 'home'
  | 'running'
  | 'workouts'
  | 'transformation'
  | 'fuel_water'
  | 'recovery_academy'
  | 'exams_reports';

interface MissionChecklistItem {
  id: string;
  label: string;
  sublabel: string;
  category: 'Run' | 'Physique' | 'Fuel' | 'Recovery';
  completed: boolean;
}

const DEFAULT_MISSION_OBJECTIVES: MissionChecklistItem[] = [
  {
    id: 'obj-prerun-fuel',
    label: 'Pre-Run Ignition Fuel (30–45m prior)',
    sublabel: '1 Ripe Banana + 6 Soaked Almonds + 250ml Warm Water',
    category: 'Fuel',
    completed: true,
  },
  {
    id: 'obj-run-1600',
    label: '1,600m Target-Pace Track Session (Sub-5:30 Focus)',
    sublabel: '4 × 400m @ 1:22.5/lap · Hold cadence on Lap 3',
    category: 'Run',
    completed: false,
  },
  {
    id: 'obj-post-sattu',
    label: 'Post-PT Chana Sattu & Moong Sprouts Recovery',
    sublabel: '24g plant protein + 500ml Nimbu Pani electrolytes',
    category: 'Fuel',
    completed: true,
  },
  {
    id: 'obj-cali-vtaper',
    label: 'Evening V-Taper Pull & Rally Beam Calisthenics',
    sublabel: 'Dead-Hang Pull-Ups (4×10), Inverted Rows & L-Sit Compression',
    category: 'Physique',
    completed: false,
  },
  {
    id: 'obj-skin-sleep',
    label: 'Evening Barrier Repair & 22:30 Sleep Target',
    sublabel: 'Post-sweat cleanse, moisturizer & 8h recovery window',
    category: 'Recovery',
    completed: false,
  },
];

/**
 * Anatomical Anterior & Posterior Muscle Workload SVG in Dark Graphite & Electric Lime
 */
const AnatomicalMuscleSvg: React.FC<{
  view: 'anterior' | 'posterior';
  highlightGroup: 'shoulders_chest' | 'back_lats_legs';
}> = ({ view, highlightGroup }) => {
  return (
    <svg viewBox="0 0 120 180" className="w-24 h-36 mx-auto">
      <circle cx="60" cy="20" r="11" fill="none" stroke="rgba(148,163,184,0.45)" strokeWidth="1.5" />
      <line x1="56" y1="31" x2="56" y2="37" stroke="rgba(148,163,184,0.45)" strokeWidth="1.5" />
      <line x1="64" y1="31" x2="64" y2="37" stroke="rgba(148,163,184,0.45)" strokeWidth="1.5" />
      <path
        d="M 38 40 Q 60 36 82 40 L 76 92 Q 60 96 44 92 Z"
        fill="rgba(255,255,255,0.03)"
        stroke="rgba(148,163,184,0.4)"
        strokeWidth="1.5"
      />
      <path
        d="M 38 40 L 24 78 L 20 105 M 82 40 L 96 78 L 100 105"
        fill="none"
        stroke="rgba(148,163,184,0.4)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M 47 93 L 44 135 L 43 168 M 73 93 L 76 135 L 77 168"
        fill="none"
        stroke="rgba(148,163,184,0.4)"
        strokeWidth="7"
        strokeLinecap="round"
      />

      {view === 'anterior' && highlightGroup === 'shoulders_chest' && (
        <g>
          <circle cx="36" cy="45" r="7" fill="#D4FF59" fillOpacity="0.9" />
          <circle cx="84" cy="45" r="7" fill="#D4FF59" fillOpacity="0.9" />
          <path d="M 43 44 Q 59 44 59 57 L 44 56 Z" fill="#A3E635" fillOpacity="0.85" />
          <path d="M 77 44 Q 61 44 61 57 L 76 56 Z" fill="#A3E635" fillOpacity="0.85" />
          <rect x="52" y="60" width="16" height="24" rx="4" fill="#D4FF59" fillOpacity="0.75" />
          <ellipse cx="46" cy="114" rx="5" ry="14" fill="#28C8E8" fillOpacity="0.7" />
          <ellipse cx="74" cy="114" rx="5" ry="14" fill="#28C8E8" fillOpacity="0.7" />
        </g>
      )}

      {view === 'posterior' && highlightGroup === 'back_lats_legs' && (
        <g>
          <polygon points="44,40 76,40 60,54" fill="#A3E635" fillOpacity="0.85" />
          <polygon points="41,48 58,56 56,78 44,72" fill="#D4FF59" fillOpacity="0.9" />
          <polygon points="79,48 62,56 64,78 76,72" fill="#D4FF59" fillOpacity="0.9" />
          <ellipse cx="44" cy="146" rx="4.5" ry="11" fill="#D4FF59" fillOpacity="0.9" />
          <ellipse cx="76" cy="146" rx="4.5" ry="11" fill="#D4FF59" fillOpacity="0.9" />
        </g>
      )}
    </svg>
  );
};

interface ApexMainDashboardProps {
  athleteProfile: ApexAthleteProfile;
  target1600Summary: RunTargetSummary;
  best1600Run: ApexRunSessionRecord | null;
  todayCheckin: ApexDailyCheckinRecord | null;
  todayEvaluation: ReadinessEvaluation;
  todayWaterTotalMl: number;
  waterProgressPct: number;
  onAddWater: (amountMl: number, note?: string) => void;
  skinStepsDone: number;
  routineSteps: ApexRoutineStep[];
  skinCompletionPct: number;
  milestones: ApexSkillMilestone[];
  detailedMetrics: ApexDetailedBodyMetric[];
  academyLogs: ApexAcademySessionLog[];
  onNavigateTab: (tab: ApexDashboardSubTab) => void;
}

export const ApexMainDashboard: React.FC<ApexMainDashboardProps> = ({
  athleteProfile,
  target1600Summary,
  best1600Run,
  todayCheckin,
  todayEvaluation,
  todayWaterTotalMl,
  waterProgressPct,
  onAddWater,
  skinStepsDone,
  routineSteps,
  skinCompletionPct,
  milestones,
  detailedMetrics,
  academyLogs,
  onNavigateTab,
}) => {
  const [missionObjectives, setMissionObjectives] = useState<MissionChecklistItem[]>(() => {
    const s = localStorage.getItem('officer_apex_mission_objectives');
    if (s) {
      try {
        return JSON.parse(s);
      } catch {
        return DEFAULT_MISSION_OBJECTIVES;
      }
    }
    return DEFAULT_MISSION_OBJECTIVES;
  });

  useEffect(() => {
    localStorage.setItem('officer_apex_mission_objectives', JSON.stringify(missionObjectives));
  }, [missionObjectives]);

  const toggleObjective = (id: string) => {
    sounds.playClick();
    setMissionObjectives((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
  };

  const completedObjectivesCount = missionObjectives.filter((m) => m.completed).length;
  const missionCompletionPct = Math.round((completedObjectivesCount / missionObjectives.length) * 100);

  const runReadinessPct = best1600Run
    ? Math.min(100, Math.round((athleteProfile.target1600mSeconds / best1600Run.durationSeconds) * 100))
    : 94;

  const startWeight = detailedMetrics[0]?.weightKg ?? 65.2;
  const currentWeight = detailedMetrics[detailedMetrics.length - 1]?.weightKg ?? 64.5;
  const targetWeight = 63.5;

  return (
    <div className="space-y-6">
      {/* PRIMARY HERO GRID: TODAY'S MISSION CTA CARD (7 COLS) + DAILY READINESS SUMMARY CARD (5 COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* 1. PRIMARY CALL-TO-ACTION CARD: "TODAY'S MISSION" (Electric Lime + Deep Graphite) */}
        <article
          aria-label="Today's Mission"
          className="lg:col-span-7 relative overflow-hidden rounded-[32px] bg-[#141A18] border-2 border-[#D4FF59]/45 p-6 flex flex-col justify-between shadow-[0_18px_45px_rgba(0,0,0,0.65)]"
        >
          {/* Ambient Electric Lime Glow & Topographic Rings */}
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#D4FF59]/12 rounded-full blur-3xl pointer-events-none" />
          <svg
            viewBox="0 0 300 300"
            className="absolute -right-12 -top-12 w-64 h-64 opacity-15 pointer-events-none"
          >
            <circle cx="150" cy="150" r="45" fill="none" stroke="#D4FF59" strokeWidth="1.5" />
            <circle cx="150" cy="150" r="75" fill="none" stroke="#D4FF59" strokeWidth="1.5" />
            <circle cx="150" cy="150" r="105" fill="none" stroke="#D4FF59" strokeWidth="1.5" />
            <circle cx="150" cy="150" r="135" fill="none" stroke="#D4FF59" strokeWidth="1.5" />
          </svg>

          <div className="relative z-10 space-y-4">
            {/* Top Status Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#D4FF59] text-[#0F1412] text-[11px] font-mono font-extrabold uppercase tracking-wider">
                  TODAY&apos;S MISSION · PRIMARY CTA
                </span>
                <span className="text-xs font-mono text-slate-400">
                  {completedObjectivesCount}/{missionObjectives.length} Completed ({missionCompletionPct}%)
                </span>
              </div>

              <div className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs font-mono font-bold text-[#D4FF59]">
                Target 1,600m: {target1600Summary.formattedTargetTime}
              </div>
            </div>

            {/* Hero Mission Title & Subtitle */}
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Today&apos;s Mission: 1,600m Sub-5:30 Pace &amp; V-Taper Pull
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Required Pace: <strong className="text-[#D4FF59] font-mono">{target1600Summary.formattedRequiredPace}</strong> ({target1600Summary.requiredAverageSpeedKmh} km/h) · Personal Best:{' '}
                <strong className="text-white font-mono">
                  {best1600Run ? formatSplitTime(best1600Run.durationSeconds, false) : '5:38'}
                </strong>{' '}
                (
                {best1600Run
                  ? evaluateSplitPerformance(1600, best1600Run.durationSeconds, athleteProfile.target1600mSeconds)
                      .formattedDelta
                  : '+8.0s Behind'}
                )
              </p>
            </div>

            {/* High-Contrast Electric Lime 400m Reference Split Strip */}
            <div className="p-4 rounded-[24px] bg-[#D4FF59] text-[#0F1412] shadow-lg">
              <div className="flex items-center justify-between text-[11px] font-mono font-extrabold uppercase tracking-wider mb-2">
                <span>1,600M TARGET SPLIT CHECKPOINTS (82.5S / LAP)</span>
                <span>{runReadinessPct}% PACE READINESS</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {target1600Summary.splits.map((s) => (
                  <div
                    key={s.distanceMeters}
                    className="p-2.5 rounded-2xl bg-[#0F1412]/12 text-center"
                  >
                    <div className="text-[10px] font-mono font-bold text-[#0F1412]/75">
                      {s.distanceMeters}m
                    </div>
                    <div className="text-sm sm:text-base font-mono font-extrabold text-[#0F1412] tabular-nums">
                      {s.formattedCumulative}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Today's Mission Checklist */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono uppercase tracking-wider text-slate-400">
                  Interactive Daily Mission Protocol
                </span>
                <span className="font-mono text-[#D4FF59]">{missionCompletionPct}% Done</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {missionObjectives.slice(0, 4).map((obj) => (
                  <button
                    key={obj.id}
                    type="button"
                    onClick={() => toggleObjective(obj.id)}
                    className={`min-h-[48px] p-3 rounded-2xl border text-left transition flex items-start gap-2.5 ${
                      obj.completed
                        ? 'bg-[#D4FF59]/12 border-[#D4FF59]/40 text-white'
                        : 'bg-black/30 border-white/10 text-slate-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    {obj.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-[#D4FF59] shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div className={`text-xs font-bold truncate ${obj.completed ? 'text-[#D4FF59]' : 'text-white'}`}>
                        {obj.label}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">{obj.sublabel}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Primary & Secondary Mission CTA Buttons */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onNavigateTab('running');
              }}
              className="min-h-[52px] pl-5 pr-2.5 rounded-full bg-[#D4FF59] hover:bg-[#c8f94e] text-[#0F1412] font-extrabold text-sm flex items-center justify-between shadow-[0_8px_24px_rgba(212,255,89,0.3)] transition group"
            >
              <span className="flex items-center gap-2">
                <Play className="w-4 h-4 fill-current" />
                <span>Start Today&apos;s Run Mission</span>
              </span>
              <span className="h-9 px-3.5 rounded-full bg-[#0F1412] text-[#D4FF59] font-mono text-xs flex items-center group-hover:translate-x-0.5 transition-transform">
                &gt;&gt;&gt;
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onNavigateTab('workouts');
              }}
              className="min-h-[52px] px-5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-sm flex items-center justify-between transition"
            >
              <span className="flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-[#D4FF59]" />
                <span>Start Calisthenics (38m)</span>
              </span>
              <ChevronRight className="w-4 h-4 text-[#D4FF59]" />
            </button>
          </div>
        </article>

        {/* 2. "DAILY READINESS" SUMMARY CARD (Dark Graphite + Electric Lime Gauge) */}
        <article
          aria-label="Daily Readiness"
          className="lg:col-span-5 rounded-[32px] bg-[#141A18] border border-white/12 p-6 flex flex-col justify-between shadow-[0_18px_45px_rgba(0,0,0,0.65)]"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-[#D4FF59]" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#D4FF59]">
                  DAILY READINESS SUMMARY
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#D4FF59]/15 border border-[#D4FF59]/30 text-[11px] font-mono font-bold text-[#D4FF59]">
                {todayEvaluation.statusLabel}
              </span>
            </div>

            <h3 className="text-xl font-extrabold text-white">
              Daily Readiness &amp; Recovery Status
            </h3>
            <p className="text-xs text-slate-400">
              Calculated transparently from today&apos;s sleep, soreness, energy, and academy workload.
            </p>
          </div>

          {/* Semicircular Electric-Lime Readiness Arc Gauge */}
          <div className="my-4 flex flex-col items-center justify-center p-4 rounded-3xl bg-[#0F1412] border border-white/10">
            <svg viewBox="0 0 180 105" className="w-48 h-26 overflow-visible">
              <path
                d="M 20 90 A 70 70 0 0 1 160 90"
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <path
                d="M 20 90 A 70 70 0 0 1 160 90"
                fill="none"
                stroke="#D4FF59"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray="219.9"
                strokeDashoffset={219.9 - (219.9 * (todayEvaluation.score ?? 76)) / 100}
                className="transition-all duration-500"
              />
            </svg>
            <div className="-mt-8 text-center">
              <div className="text-3xl sm:text-4xl font-mono font-extrabold text-white tabular-nums">
                {todayEvaluation.score !== null ? `${todayEvaluation.score}%` : 'Not Logged'}
              </div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#D4FF59] mt-0.5">
                {todayEvaluation.directive}
              </div>
            </div>
          </div>

          {/* 4-Factor Readiness Telemetry Grid */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="p-3 rounded-2xl bg-black/35 border border-white/10">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">SLEEP RESTORATION</span>
              <span className="text-sm font-mono font-bold text-white">
                {todayCheckin?.sleepHours ?? 7.5} hrs · Q{todayCheckin?.sleepQuality ?? 4}/5
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-black/35 border border-white/10">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">MUSCLE SORENESS</span>
              <span className="text-sm font-mono font-bold text-[#D4FF59]">
                {todayCheckin?.muscleSoreness ?? 2}/5 ({todayCheckin?.soreAreas?.[0] || 'Fresh'})
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-black/35 border border-white/10">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">ENERGY &amp; MOOD</span>
              <span className="text-sm font-mono font-bold text-white capitalize">
                {todayCheckin?.energyLevel ?? 4}/5 · {todayCheckin?.moodState ?? 'Focused'}
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-black/35 border border-white/10">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">ACADEMY PT LOAD</span>
              <span className="text-sm font-mono font-bold text-cyan-300">
                {todayCheckin?.completedAcademyToday ? 'Completed (-8 pts)' : 'Fresh (0 adj)'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              onNavigateTab('recovery_academy');
            }}
            className="mt-4 w-full min-h-[48px] px-4 py-3 rounded-full bg-white/10 hover:bg-[#D4FF59] hover:text-[#0F1412] border border-white/15 text-xs font-extrabold text-white transition flex items-center justify-center gap-2"
          >
            <span>Log 45-Second Daily Readiness Check-In</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </article>
      </div>

      {/* SECOND ROW: DARK GRAPHITE & ELECTRIC LIME BENTO CARDS FOR FUEL/WATER, ACADEMY & TRANSFORMATION */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card A: Operation Physique & Calisthenics Ladder */}
        <div className="rounded-[32px] bg-[#141A18] border border-white/12 p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="px-2.5 py-1 rounded-full bg-[#D4FF59]/15 text-[#D4FF59] text-[10px] font-mono font-bold uppercase">
                Operation Physique
              </span>
              <h3 className="text-lg font-extrabold text-white mt-2">
                Calisthenics &amp; Beam Standards
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Pull-up PR: <strong className="text-[#D4FF59] font-mono">{milestones[1]?.currentReps ?? 8}/10</strong> · Push-up PR:{' '}
                <strong className="text-white font-mono">{milestones[0]?.currentReps ?? 35}/50</strong>
              </p>
            </div>
            <div className="w-13 h-13 rounded-full bg-[#D4FF59] text-[#0F1412] flex flex-col items-center justify-center font-mono shrink-0">
              <span className="text-sm font-extrabold leading-none">38</span>
              <span className="text-[9px] font-bold">MINS</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] font-mono text-slate-300">
              <span>Beam Pull-Up Rally Progression</span>
              <span className="text-[#D4FF59]">{Math.min(100, ((milestones[1]?.currentReps ?? 8) / 10) * 100)}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#D4FF59]"
                style={{ width: `${Math.min(100, ((milestones[1]?.currentReps ?? 8) / 10) * 100)}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('workouts')}
            className="w-full min-h-[44px] rounded-full bg-white/8 hover:bg-[#D4FF59] hover:text-[#0F1412] border border-white/12 text-xs font-bold text-white transition"
          >
            Open Exercise Library &amp; Guided Mode →
          </button>
        </div>

        {/* Card B: Operation Fuel & Water Hydration Ring */}
        <div className="rounded-[32px] bg-[#141A18] border border-white/12 p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="px-2.5 py-1 rounded-full bg-[#28C8E8]/15 text-[#28C8E8] text-[10px] font-mono font-bold uppercase">
                Operation Fuel &amp; Water
              </span>
              <h3 className="text-lg font-extrabold text-white mt-2 font-mono tabular-nums">
                {todayWaterTotalMl} <span className="text-xs font-sans font-normal text-slate-400">/ {athleteProfile.dailyWaterGoalMl} ml</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Vegetarian Fuel: Banana + Almonds · Chana Sattu
              </p>
            </div>
            <div className="w-13 h-13 rounded-full border-2 border-[#D4FF59] bg-[#D4FF59]/10 text-[#D4FF59] flex items-center justify-center font-mono font-extrabold text-xs shrink-0">
              {waterProgressPct}%
            </div>
          </div>

          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#28C8E8] to-[#D4FF59] transition-all duration-300"
              style={{ width: `${waterProgressPct}%` }}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onAddWater(250, 'Quick +250ml glass')}
              className="flex-1 min-h-[42px] rounded-full bg-[#D4FF59] text-[#0F1412] text-xs font-mono font-extrabold"
            >
              +250 ml
            </button>
            <button
              type="button"
              onClick={() => onAddWater(500, 'Quick +500ml bottle')}
              className="flex-1 min-h-[42px] rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-mono font-bold"
            >
              +500 ml
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('fuel_water')}
              className="min-h-[42px] px-3.5 rounded-full bg-white/10 text-slate-200 text-xs font-semibold"
            >
              Meals
            </button>
          </div>
        </div>

        {/* Card C: Body Transformation & Skin Barrier Cadence */}
        <div
          onClick={() => onNavigateTab('transformation')}
          className="rounded-[32px] bg-[#141A18] border border-white/12 hover:border-[#D4FF59]/40 p-6 flex flex-col justify-between cursor-pointer transition space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-full bg-[#D4FF59]/15 text-[#D4FF59] text-[10px] font-mono font-bold uppercase">
              Body &amp; Skin Cadence
            </span>
            <span className="text-xs font-mono text-[#D4FF59]">V-Taper 1.54</span>
          </div>

          {/* Smooth Lime Area Chart */}
          <div className="my-1">
            <svg viewBox="0 0 200 70" className="w-full h-16 overflow-visible">
              <defs>
                <linearGradient id="apexLimeTrend" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D4FF59" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#D4FF59" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d="M 10 20 Q 50 15, 90 32 T 150 42 L 190 50 L 190 68 L 10 68 Z"
                fill="url(#apexLimeTrend)"
              />
              <path
                d="M 10 20 Q 50 15, 90 32 T 150 42 L 190 50"
                fill="none"
                stroke="#D4FF59"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="190" cy="50" r="4" fill="#D4FF59" />
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-1 text-center pt-2 border-t border-white/10">
            <div>
              <div className="text-[10px] text-slate-400">Start</div>
              <div className="text-xs font-mono font-bold text-slate-200">{startWeight} kg</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">Current</div>
              <div className="text-xs font-mono font-extrabold text-[#D4FF59]">{currentWeight} kg</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">Skin Today</div>
              <div className="text-xs font-mono font-bold text-white">
                {skinStepsDone}/{routineSteps.length} ({skinCompletionPct}%)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* THIRD ROW: ANATOMICAL MUSCLES WORKLOAD MAP + DEFENCE EXAM PFT & ACADEMY STATUS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-[32px] bg-[#141A18] border border-white/12 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-white">Muscles Workload &amp; Propulsion Map</h3>
              <p className="text-xs text-slate-400">
                Active muscle groups engaged across 1,600m track intervals and calisthenics progressions
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('workouts')}
              className="text-xs font-mono text-[#D4FF59] hover:underline"
            >
              Form Guides →
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-3xl bg-[#0F1412] border border-white/10 text-center space-y-2">
              <AnatomicalMuscleSvg view="anterior" highlightGroup="shoulders_chest" />
              <div className="text-xs font-bold text-white">Anterior: Delts, Chest &amp; Core</div>
              <div className="text-[11px] font-mono text-[#D4FF59]">Push &amp; L-Sit Compression</div>
            </div>
            <div className="p-4 rounded-3xl bg-[#0F1412] border border-white/10 text-center space-y-2">
              <AnatomicalMuscleSvg view="posterior" highlightGroup="back_lats_legs" />
              <div className="text-xs font-bold text-white">Posterior: V-Taper Lats &amp; Calves</div>
              <div className="text-[11px] font-mono text-[#D4FF59]">Beam Pull-Ups &amp; 1,600m Drive</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-[32px] bg-[#141A18] border border-white/12 p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-white">Defence Exam PFT &amp; Academy Logbook</h3>
              <p className="text-xs text-slate-400">
                Army Agniveer GD · Agniveer Vayu · SSC GD · {athleteProfile.academyName}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('exams_reports')}
              className="min-h-[38px] px-4 py-1.5 rounded-full bg-[#D4FF59] text-[#0F1412] text-xs font-extrabold"
            >
              Exam Reports
            </button>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-3.5 rounded-2xl bg-[#0F1412] border border-white/10 flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-[#D4FF59] text-[#0F1412] font-mono font-extrabold">
                1,600m Rally Standard
              </span>
              <span className="text-slate-200 font-mono">
                Group I: ≤ 5:30 (60m) · PB: {best1600Run ? formatSplitTime(best1600Run.durationSeconds, false) : '5:38'}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#0F1412] border border-white/10 flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-white/10 text-[#D4FF59] font-mono font-bold">
                Lakshyaveer Academy PT
              </span>
              <span className="text-slate-200 font-mono">
                {academyLogs.length} Sessions Logged · 05:30 AM Squad
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#0F1412] border border-white/10 flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-white/10 text-cyan-300 font-mono font-bold">
                IAF Vayu &amp; SSC GD
              </span>
              <span className="text-slate-200 font-mono">
                Vayu 1.6km ≤ 7:00 · SSC GD 5km ≤ 24:00
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => onNavigateTab('recovery_academy')}
              className="min-h-[42px] rounded-2xl bg-white/8 hover:bg-white/12 text-xs font-bold text-white"
            >
              Open Academy Logbook →
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('exams_reports')}
              className="min-h-[42px] rounded-2xl bg-[#D4FF59]/15 hover:bg-[#D4FF59]/25 border border-[#D4FF59]/30 text-xs font-bold text-[#D4FF59]"
            >
              Full Gap Analysis →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
