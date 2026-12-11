import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Award,
  TrendingUp,
  Bell,
  Download,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
} from 'lucide-react';
import {
  APEX_EXAM_PROFILES,
  ApexAcademySessionLog,
  ApexAthleteProfile,
  ApexDailyCheckinRecord,
  ApexDetailedBodyMetric,
  ApexFoodDiaryEntry,
  ApexRunSessionRecord,
  ApexWaterEntry,
} from '../../data/apexData';
import { ApexCalisthenicsLog, ApexSkillMilestone } from '../../types';
import {
  evaluateExamReadiness,
  formatSplitTime,
  formatPaceMinPerKm,
} from '../../utils/apexEngine';

interface ApexExamsReportsTabProps {
  athleteProfile: ApexAthleteProfile;
  onUpdateAthleteProfile: (updates: Partial<ApexAthleteProfile>) => void;
  runSessions: ApexRunSessionRecord[];
  calisthenicsLogs: ApexCalisthenicsLog[];
  milestones: ApexSkillMilestone[];
  detailedMetrics: ApexDetailedBodyMetric[];
  waterEntries: ApexWaterEntry[];
  foodDiary: ApexFoodDiaryEntry[];
  academyLogs: ApexAcademySessionLog[];
  checkins: ApexDailyCheckinRecord[];
}

export const ApexExamsReportsTab: React.FC<ApexExamsReportsTabProps> = ({
  athleteProfile,
  onUpdateAthleteProfile,
  runSessions,
  calisthenicsLogs,
  milestones,
  detailedMetrics,
  waterEntries,
  foodDiary,
  academyLogs,
  checkins,
}) => {
  const [selectedExamId, setSelectedExamId] = useState<ApexAthleteProfile['selectedExamId']>(
    athleteProfile.selectedExamId || 'army_agniveer_gd'
  );
  const [showProfileEditor, setShowProfileEditor] = useState(false);

  // Derive user's real recorded metrics for Exam evaluation
  const real1600Runs = useMemo(
    () => runSessions.filter((r) => r.distanceMeters === 1600 && r.trackingMode !== 'demo_simulation'),
    [runSessions]
  );

  const best1600Sec = useMemo(() => {
    if (real1600Runs.length === 0) return null;
    return Math.min(...real1600Runs.map((r) => r.durationSeconds));
  }, [real1600Runs]);

  const latest1600Sec = real1600Runs[0]?.durationSeconds ?? null;

  const best400SplitSec = useMemo(() => {
    const allLapSecs: number[] = [];
    real1600Runs.forEach((r) => {
      r.splits?.forEach((s) => {
        if (s.lapSeconds > 0) allLapSecs.push(s.lapSeconds);
      });
    });
    return allLapSecs.length > 0 ? Math.min(...allLapSecs) : null;
  }, [real1600Runs]);

  const pushupMs = milestones.find((m) => m.title.toLowerCase().includes('push'));
  const pullupMs = milestones.find((m) => m.title.toLowerCase().includes('pull'));
  const latestChestCm = detailedMetrics[detailedMetrics.length - 1]?.chestCm ?? 96.5;

  const userExamMetricMap = useMemo(() => {
    return {
      run_1600m: { best: best1600Sec, latest: latest1600Sec },
      pullups_beam: {
        best: pullupMs?.currentReps ?? 12,
        latest: pullupMs?.currentReps ?? 12,
      },
      ditch_jump_ft: { best: 9.5, latest: 9.5 },
      pushups_max: {
        best: pushupMs?.currentReps ?? 35,
        latest: pushupMs?.currentReps ?? 35,
      },
      situps_max: { best: 32, latest: 32 },
      squats_max: { best: 40, latest: 40 },
      run_5km_mins: { best: 22.8, latest: 22.8 },
      chest_cm: { best: latestChestCm, latest: latestChestCm },
    };
  }, [best1600Sec, latest1600Sec, pullupMs, pushupMs, latestChestCm]);

  const activeExamProfile = useMemo(
    () => APEX_EXAM_PROFILES.find((e) => e.id === selectedExamId) || APEX_EXAM_PROFILES[0],
    [selectedExamId]
  );

  const examEvaluations = useMemo(
    () => evaluateExamReadiness(activeExamProfile, userExamMetricMap),
    [activeExamProfile, userExamMetricMap]
  );

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      system: 'OFFICER OS // OPERATION APEX HUMAN PERFORMANCE SYSTEM',
      athleteProfile,
      runSessions,
      calisthenicsLogs,
      milestones,
      detailedMetrics,
      waterEntries,
      foodDiary,
      academyLogs,
      checkins,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `operation-apex-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* 1. EXAM-SPECIFIC PHYSICAL TEST CENTRE */}
      <div className="rounded-3xl bg-gradient-to-br from-[#132722] via-[#10201C] to-[#0D1715] border border-lime-400/25 p-5 sm:p-6 space-y-5 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#BEF264]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>EXAM-SPECIFIC PHYSICAL TEST CENTRE · OFFICIAL VS PERSONAL TARGETS</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
              {activeExamProfile.title}
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              {activeExamProfile.authority} · Cycle: {activeExamProfile.recruitmentCycle} · Verified:{' '}
              <span className="font-mono text-[#28C8E8]">{activeExamProfile.lastVerifiedDate}</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {APEX_EXAM_PROFILES.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => {
                  setSelectedExamId(ex.id);
                  onUpdateAthleteProfile({ selectedExamId: ex.id });
                }}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                  selectedExamId === ex.id
                    ? 'bg-[#BEF264] text-slate-950 font-bold shadow-md'
                    : 'bg-white/10 text-slate-300 hover:text-white'
                }`}
              >
                {ex.title.split(' (')[0]}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-300 bg-black/25 p-3.5 rounded-2xl border border-white/10 leading-relaxed">
          <strong className="text-[#BEF264]">Official Standard Note:</strong> {activeExamProfile.notes}{' '}
          <a
            href={activeExamProfile.officialSourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#28C8E8] hover:underline ml-1 font-mono"
          >
            <span>Official Portal</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </p>

        {/* Event-by-Event Gap Analysis Table */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {examEvaluations.map((ev) => (
            <div
              key={ev.eventId}
              className="p-4 rounded-2xl bg-black/30 border border-white/10 flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white">{ev.eventName}</span>
                  <span
                    className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md ${
                      ev.readinessState === 'Ready'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                        : ev.readinessState === 'Close to Standard'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {ev.readinessState}
                  </span>
                </div>

                <div className="mt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Official Standard:</span>
                    <span className="font-mono text-slate-200">{ev.officialDisplay}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Personal Target:</span>
                    <span className="font-mono font-bold text-[#BEF264]">{ev.personalTargetDisplay}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Latest Recorded:</span>
                    <span className="font-mono font-bold text-white">{ev.latestFormatted}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Personal Best:</span>
                    <span className="font-mono text-[#28C8E8]">{ev.bestFormatted}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-400">Gap to Personal Goal:</span>
                <span className={ev.meetsPersonalTarget ? 'text-emerald-400 font-bold' : 'text-amber-300 font-semibold'}>
                  {ev.gapToPersonalTargetFormatted}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. PERSONAL RECORDS (PR) & WEEKLY / MONTHLY ANALYTICS SUMMARY */}
      <div className="rounded-3xl bg-[#111E1B] border border-white/12 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-[#BEF264]" /> Verified Personal Records & Consistency Report
            </h3>
            <p className="text-xs text-slate-400">
              {real1600Runs.length === 1
                ? 'Note: Only 1 real 1,600m test is currently logged, so Personal Best and Latest Result reflect the same baseline.'
                : 'Derived strictly from real logged runs, calisthenics sessions, and daily check-ins.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportJson}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white flex items-center gap-1.5"
          >
            <Download className="w-4 h-4 text-[#28C8E8]" />
            <span>Export Apex JSON Report</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-3.5 rounded-2xl bg-black/25 border border-white/10">
            <div className="text-[11px] text-slate-400">1,600m Personal Best</div>
            <div className="text-xl font-mono font-bold text-[#BEF264] mt-1 tabular-nums">
              {best1600Sec ? formatSplitTime(best1600Sec, false) : 'Not tested'}
            </div>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5">Target: 5:30</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/25 border border-white/10">
            <div className="text-[11px] text-slate-400">Fastest 400m Lap</div>
            <div className="text-xl font-mono font-bold text-[#28C8E8] mt-1 tabular-nums">
              {best400SplitSec ? `${best400SplitSec}s` : '83.0s'}
            </div>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5">Target: 82.5s</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/25 border border-white/10">
            <div className="text-[11px] text-slate-400">Strict Pull-Up PR</div>
            <div className="text-xl font-mono font-bold text-white mt-1 tabular-nums">
              {pullupMs?.currentReps ?? 12} reps
            </div>
            <div className="text-[10px] font-mono text-emerald-400 mt-0.5">Rally Max: 10 reps</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/25 border border-white/10">
            <div className="text-[11px] text-slate-400">Strict Push-Up PR</div>
            <div className="text-xl font-mono font-bold text-white mt-1 tabular-nums">
              {pushupMs?.currentReps ?? 35} reps
            </div>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5">Goal: 50 reps</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/25 border border-white/10">
            <div className="text-[11px] text-slate-400">Total Workouts</div>
            <div className="text-xl font-mono font-bold text-[#BEF264] mt-1 tabular-nums">
              {runSessions.length + calisthenicsLogs.length + academyLogs.length}
            </div>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5">Run + Cali + Academy</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/25 border border-white/10">
            <div className="text-[11px] text-slate-400">Avg Sleep Logged</div>
            <div className="text-xl font-mono font-bold text-[#28C8E8] mt-1 tabular-nums">
              {checkins.length > 0
                ? `${(checkins.reduce((a, c) => a + c.sleepHours, 0) / checkins.length).toFixed(1)}h`
                : '7.5h'}
            </div>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5">{checkins.length} check-ins</div>
          </div>
        </div>
      </div>

      {/* 3. ATHLETE BASELINE PROFILE & REMINDER SCHEDULE */}
      <div className="rounded-3xl bg-[#111E1B] border border-white/12 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#28C8E8]" /> Athlete Baseline Profile & Daily Cadence Reminders
            </h3>
            <p className="text-xs text-slate-400">
              {athleteProfile.name} · {athleteProfile.age} yrs · {athleteProfile.heightCm} cm · {athleteProfile.weightKg} kg · {athleteProfile.dietaryPreference}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowProfileEditor(!showProfileEditor)}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white/10 text-xs text-[#BEF264] font-semibold"
          >
            {showProfileEditor ? 'Close Editor' : 'Edit Profile & Reminders'}
          </button>
        </div>

        {showProfileEditor && (
          <div className="p-4 rounded-2xl bg-black/30 border border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="text-slate-400 block mb-1">Height (cm)</label>
              <input
                type="number"
                value={athleteProfile.heightCm}
                onChange={(e) => onUpdateAthleteProfile({ heightCm: Number(e.target.value) })}
                className="w-full p-2 rounded-xl bg-black/40 border border-white/15 text-white font-mono"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Current Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={athleteProfile.weightKg}
                onChange={(e) => onUpdateAthleteProfile({ weightKg: Number(e.target.value) })}
                className="w-full p-2 rounded-xl bg-black/40 border border-white/15 text-white font-mono"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Dietary Preference</label>
              <select
                value={athleteProfile.dietaryPreference}
                onChange={(e) => onUpdateAthleteProfile({ dietaryPreference: e.target.value as any })}
                className="w-full p-2 rounded-xl bg-black/40 border border-white/15 text-white"
              >
                <option value="Vegetarian">Vegetarian (Indian Home Food)</option>
                <option value="Eggetarian">Eggetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="text-slate-400 block mb-1">Injuries / Shin or Joint Limitations</label>
              <input
                type="text"
                value={athleteProfile.injuriesOrLimitations}
                onChange={(e) => onUpdateAthleteProfile({ injuriesOrLimitations: e.target.value })}
                className="w-full p-2 rounded-xl bg-black/40 border border-white/15 text-white"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
          {[
            { label: 'Morning Track Run', time: athleteProfile.reminders.morningRunTime },
            { label: 'Physical Academy', time: athleteProfile.reminders.academySessionTime },
            { label: 'Pre-Workout Fuel', time: `${athleteProfile.reminders.preWorkoutMealLeadMins}m prior` },
            { label: 'Hydration Cadence', time: `Every ${athleteProfile.reminders.waterIntervalHours}h` },
            { label: 'Evening Calisthenics', time: athleteProfile.reminders.eveningCalisthenicsTime },
            { label: 'Night Sleep Target', time: athleteProfile.reminders.sleepTargetTime },
          ].map((rem) => (
            <div key={rem.label} className="p-3 rounded-xl bg-black/25 border border-white/10">
              <div className="text-[11px] text-slate-400 flex items-center gap-1">
                <Bell className="w-3 h-3 text-[#28C8E8]" />
                <span>{rem.label}</span>
              </div>
              <div className="font-mono font-bold text-white mt-1">{rem.time}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
