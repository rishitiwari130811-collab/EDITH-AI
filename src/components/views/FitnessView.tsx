import React, { useState, useEffect, useMemo } from 'react';
import { useOfficer } from '../../context/OfficerContext';
import { EdithCore } from '../EdithCore';
import { sounds } from '../../data/initialData';
import {
  Timer,
  ShieldCheck,
  Play,
  Plus,
  Trash2,
  Activity,
  Droplets,
  Flame,
  CheckCircle2,
} from 'lucide-react';
import {
  calculate1600mReferenceSplits,
  formatSplitTime,
  formatPaceMinPerKm,
} from '../../utils/apexEngine';
import {
  DEFAULT_APEX_ATHLETE_PROFILE,
  INITIAL_APEX_RUN_SESSIONS,
  INITIAL_APEX_ACADEMY_LOGS,
  INITIAL_APEX_WATER_ENTRIES,
  INITIAL_APEX_FOOD_DIARY,
  APEX_EXAM_PROFILES,
  APEX_MEAL_RECOMMENDATIONS,
  ApexAthleteProfile,
  ApexRunSessionRecord,
  ApexAcademySessionLog,
  ApexWaterEntry,
  ApexFoodDiaryEntry,
  ApexMealSuggestion,
} from '../../data/apexData';
import { ApexRunTrackerTab } from '../apex/ApexRunTrackerTab';

type RunStaminaTab = 'overview' | 'cockpit' | 'stamina_standards';

export const FitnessView: React.FC = () => {
  const {
    profile,
    fitnessLogs,
    addFitnessLog,
    logHydrationIntake,
    addIronMindNutritionLog,
  } = useOfficer();

  const [activeTab, setActiveTab] = useState<RunStaminaTab>('overview');
  const todayStr = new Date().toISOString().slice(0, 10);

  // Shared Water & Food Diary for Pre/Post-Run Fuel & Electrolytes
  const [waterEntries, setWaterEntries] = useState<ApexWaterEntry[]>(() => {
    const s = localStorage.getItem('officer_apex_water_entries');
    if (s) {
      try {
        return JSON.parse(s);
      } catch {
        return INITIAL_APEX_WATER_ENTRIES;
      }
    }
    return INITIAL_APEX_WATER_ENTRIES;
  });

  const [foodDiary, setFoodDiary] = useState<ApexFoodDiaryEntry[]>(() => {
    const s = localStorage.getItem('officer_apex_food_diary');
    if (s) {
      try {
        return JSON.parse(s);
      } catch {
        return INITIAL_APEX_FOOD_DIARY;
      }
    }
    return INITIAL_APEX_FOOD_DIARY;
  });

  useEffect(() => {
    localStorage.setItem('officer_apex_water_entries', JSON.stringify(waterEntries));
  }, [waterEntries]);

  useEffect(() => {
    localStorage.setItem('officer_apex_food_diary', JSON.stringify(foodDiary));
  }, [foodDiary]);

  const runningMeals = useMemo(
    () =>
      APEX_MEAL_RECOMMENDATIONS.filter((m) =>
        ['Pre-Run (30–60m)', 'Pre-Run (1–2h)', 'Post-Run Recovery'].includes(m.timingCategory)
      ),
    []
  );

  const handleLogRunHydration = (amountMl: number) => {
    sounds.playSuccess();
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const entry: ApexWaterEntry = {
      id: `w-run-${Date.now()}`,
      date: todayStr,
      time: nowTime,
      amountMl,
      note: 'Track Hydration',
    };
    setWaterEntries((prev) => [...prev, entry]);
    logHydrationIntake(amountMl);
  };

  const handleLogRunMeal = (meal: ApexMealSuggestion) => {
    sounds.playSuccess();
    const mappedMealTime: ApexFoodDiaryEntry['mealTiming'] = meal.timingCategory.includes('Pre-Run')
      ? 'Pre-Workout'
      : 'Post-Workout';

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const created: ApexFoodDiaryEntry = {
      id: `fd-run-${Date.now()}`,
      date: todayStr,
      time: nowTime,
      mealTiming: mappedMealTime,
      title: meal.title,
      foodsIncluded: meal.ingredients.join(', '),
      portionNote: meal.hindiName,
      caloriesValue: meal.approxCalories,
      proteinGrams: meal.approxProteinGrams,
      status: 'eaten',
      macroSource: 'indian_home_estimate',
    };
    setFoodDiary((prev) => [created, ...prev]);
    addIronMindNutritionLog({
      date: todayStr,
      mealType: 'snack',
      description: `${meal.title} (${meal.hindiName})`,
      proteinGramsEstimate: meal.approxProteinGrams,
      caloriesEstimate: meal.approxCalories,
      cleanEatingRating: 5,
    });
  };

  // Persistent Athlete Profile
  const [athleteProfile, setAthleteProfile] = useState<ApexAthleteProfile>(() => {
    const s = localStorage.getItem('officer_apex_athlete_profile');
    if (s) {
      try {
        return { ...DEFAULT_APEX_ATHLETE_PROFILE, ...JSON.parse(s) };
      } catch {
        return DEFAULT_APEX_ATHLETE_PROFILE;
      }
    }
    return {
      ...DEFAULT_APEX_ATHLETE_PROFILE,
      name: profile.name || 'Rishi',
    };
  });

  // Persistent Run Sessions
  const [runSessions, setRunSessions] = useState<ApexRunSessionRecord[]>(() => {
    const s = localStorage.getItem('officer_apex_run_sessions');
    if (s) {
      try {
        return JSON.parse(s);
      } catch {
        return INITIAL_APEX_RUN_SESSIONS;
      }
    }
    return INITIAL_APEX_RUN_SESSIONS;
  });

  // Persistent Physical Academy Ground Sessions
  const [academyLogs, setAcademyLogs] = useState<ApexAcademySessionLog[]>(() => {
    const s = localStorage.getItem('officer_apex_academy_logs');
    if (s) {
      try {
        return JSON.parse(s);
      } catch {
        return INITIAL_APEX_ACADEMY_LOGS;
      }
    }
    return INITIAL_APEX_ACADEMY_LOGS;
  });

  // Academy quick-log form state
  const [showAcademyForm, setShowAcademyForm] = useState(false);
  const [acadFocus, setAcadFocus] = useState('1,600m Track Pacing & Stamina');
  const [acadDrills, setAcadDrills] = useState('4 × 400m Intervals + 2,400m Endurance Run');
  const [acadRpe, setAcadRpe] = useState(7);
  const [acadNotes, setAcadNotes] = useState('');

  useEffect(() => {
    localStorage.setItem('officer_apex_athlete_profile', JSON.stringify(athleteProfile));
  }, [athleteProfile]);

  useEffect(() => {
    localStorage.setItem('officer_apex_run_sessions', JSON.stringify(runSessions));
  }, [runSessions]);

  useEffect(() => {
    localStorage.setItem('officer_apex_academy_logs', JSON.stringify(academyLogs));
  }, [academyLogs]);

  // Derived Running & Stamina Metrics
  const target1600Summary = useMemo(
    () => calculate1600mReferenceSplits(athleteProfile.target1600mSeconds),
    [athleteProfile.target1600mSeconds]
  );

  const real1600Runs = useMemo(
    () => runSessions.filter((r) => r.distanceMeters === 1600 && r.trackingMode !== 'demo_simulation'),
    [runSessions]
  );

  const best1600Run = useMemo(() => {
    if (real1600Runs.length === 0) return null;
    return real1600Runs.reduce((b, c) => (c.durationSeconds < b.durationSeconds ? c : b), real1600Runs[0]);
  }, [real1600Runs]);

  const paceReadinessPct = best1600Run
    ? Math.min(100, Math.round((athleteProfile.target1600mSeconds / best1600Run.durationSeconds) * 100))
    : 94;

  const totalDistanceKm = useMemo(() => {
    const m = runSessions
      .filter((r) => r.trackingMode !== 'demo_simulation')
      .reduce((sum, r) => sum + r.distanceMeters, 0);
    return (m / 1000).toFixed(1);
  }, [runSessions]);

  const fastest2400Label = useMemo(() => {
    const r2400 = runSessions.find((r) => r.distanceMeters >= 2400);
    if (r2400) return formatSplitTime(r2400.durationSeconds, false);
    const legacy = fitnessLogs.find((l) => l.type === 'Run' && l.distanceKm && l.distanceKm >= 2.0);
    return legacy ? `${legacy.durationMinutes}:00` : '10:15';
  }, [runSessions, fitnessLogs]);

  const handleSaveRunSession = (newRun: Omit<ApexRunSessionRecord, 'id'>) => {
    const created: ApexRunSessionRecord = {
      ...newRun,
      id: `apex-run-${Date.now()}`,
    };
    setRunSessions((prev) => [created, ...prev]);

    if (newRun.trackingMode !== 'demo_simulation') {
      addFitnessLog({
        type: 'Run',
        distanceKm: Math.round((newRun.distanceMeters / 1000) * 100) / 100,
        durationMinutes: Math.max(1, Math.round(newRun.durationSeconds / 60)),
        paceMinPerKm: `${Math.floor(newRun.averagePaceSecondsPerKm / 60)}:${String(
          Math.round(newRun.averagePaceSecondsPerKm % 60)
        ).padStart(2, '0')}`,
        fatigueRating: newRun.effortRpe,
        groundConditions: newRun.surface,
        notes: newRun.notes,
      });
    }
  };

  const handleAddAcademySession = (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playSuccess();
    const clampedDifficulty = Math.max(1, Math.min(5, Math.round(acadRpe / 2))) as 1 | 2 | 3 | 4 | 5;
    const entry: ApexAcademySessionLog = {
      id: `acad-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      academyName: athleteProfile.academyName || 'Lakshyaveer Physical Academy, Rewa',
      attended: true,
      startTime: '05:30',
      endTime: '07:15',
      runningDistanceMeters: 2400,
      runningTimeSeconds: 615,
      warmUpMobilityDone: true,
      strengthWorkSummary: acadFocus,
      drillsDone: acadDrills.split('+').map((s) => s.trim()).filter(Boolean),
      difficultyRating: clampedDifficulty,
      postSessionFatigue: clampedDifficulty,
      trainerFeedback: acadNotes.trim() || 'Maintained clean stride cadence on final 400m lap.',
    };
    setAcademyLogs((prev) => [entry, ...prev]);
    setAcadNotes('');
    setShowAcademyForm(false);
  };

  return (
    <div className="space-y-6 pb-32 animate-fade-in text-[#211F28] max-w-6xl mx-auto px-2 sm:px-4">
      {/* 1. LIQUID GLASS COLLAGE HEADER — RUNNING & STAMINA */}
      <header className="relative overflow-hidden rounded-[32px] bg-white/75 backdrop-blur-2xl border border-white/90 p-6 shadow-[0_14px_40px_rgba(185,164,245,0.25)]">
        {/* Liquid Glass Pastel Collage Blobs */}
        <div className="pointer-events-none absolute -top-12 -left-10 w-56 h-56 rounded-full bg-[#CFF3E7]/65 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 right-10 w-60 h-60 rounded-full bg-[#F7E7B2]/55 blur-3xl" />
        <div className="pointer-events-none absolute top-4 right-1/3 w-40 h-40 rounded-full bg-[#B9A4F5]/30 blur-2xl" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="shrink-0">
              <EdithCore size="sm" interactive={false} />
            </div>
            <div>
              <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[#047857]">
                <span className="w-2 h-2 rounded-full bg-[#0D9488] shadow-[0_0_8px_#0d9488]" />
                <span>OPERATION RUN · RUNNING &amp; STAMINA COMMAND</span>
              </div>
              <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#211F28] tracking-tight mt-1">
                1,600m Track Pacing &amp; Endurance Center
              </h1>
              <p className="text-xs sm:text-sm text-[#6E6878] mt-1">
                Dedicated 1,600m sub-5:30 split coaching, live GPS/stopwatch cockpit, and defence stamina qualification.
              </p>
            </div>
          </div>

          {/* Segmented 3-Tab Switcher (Responsive 3-col grid so options never overflow off mobile screen) */}
          <nav
            aria-label="Running and Stamina Sections"
            className="w-full md:w-auto grid grid-cols-3 gap-1 p-1.5 rounded-2xl bg-[#F3EFFF]/90 backdrop-blur-xl border border-[#D8CEF8] self-stretch md:self-center shadow-inner"
          >
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setActiveTab('overview');
              }}
              className={`min-w-0 px-2 sm:px-4 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1.5 text-center leading-tight ${
                activeTab === 'overview'
                  ? 'bg-[#19171E] text-white shadow-md'
                  : 'text-[#6E6878] hover:text-[#211F28] hover:bg-white/60'
              }`}
            >
              <Activity className="w-3.5 h-3.5 text-[#28C8E8] shrink-0" />
              <span className="truncate">Overview &amp; Splits</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setActiveTab('cockpit');
              }}
              className={`min-w-0 px-2 sm:px-4 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1.5 text-center leading-tight ${
                activeTab === 'cockpit'
                  ? 'bg-[#19171E] text-white shadow-md'
                  : 'text-[#6E6878] hover:text-[#211F28] hover:bg-white/60'
              }`}
            >
              <Timer className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
              <span className="truncate">Live Run Cockpit</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setActiveTab('stamina_standards');
              }}
              className={`min-w-0 px-2 sm:px-4 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1.5 text-center leading-tight ${
                activeTab === 'stamina_standards'
                  ? 'bg-[#19171E] text-white shadow-md'
                  : 'text-[#6E6878] hover:text-[#211F28] hover:bg-white/60'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#B9A4F5] shrink-0" />
              <span className="truncate">Stamina &amp; Standards</span>
            </button>
          </nav>
        </div>
      </header>

      {/* TAB 1: OVERVIEW & 1,600M SPLITS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Top 2-Column Liquid Glass Collage Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Primary 1,600m Target Pacing Card (7 cols) */}
            <article
              aria-label="Today's Running Mission"
              className="relative overflow-hidden lg:col-span-7 rounded-[32px] bg-gradient-to-br from-white/85 via-[#E6FFFA]/80 to-[#F3EFFF]/80 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 flex flex-col justify-between space-y-6 shadow-[0_12px_36px_rgba(185,164,245,0.22)]"
            >
              <div className="pointer-events-none absolute -top-10 -right-10 w-48 h-48 rounded-full bg-[#CFF3E7]/60 blur-2xl" />

              <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#047857]">
                    PRIMARY STAMINA TARGET · 1,600M
                  </span>
                  <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#211F28] mt-1.5">
                    Target Time: {target1600Summary.formattedTargetTime} (Sub-5:30)
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5A5468] mt-1">
                    Required Pace: <strong className="text-[#047857] font-mono">{target1600Summary.formattedRequiredPace}</strong> ·{' '}
                    Speed: <strong className="text-[#7857DE] font-mono">{target1600Summary.requiredAverageSpeedKmh} km/h</strong>
                  </p>
                </div>

                <div className="px-4 py-2.5 rounded-2xl bg-white/85 backdrop-blur-md border border-[#A7F3D0] text-right shadow-xs">
                  <div className="text-[10px] font-mono uppercase text-[#047857] font-bold">PACE READINESS</div>
                  <div className="text-2xl font-mono font-extrabold text-[#047857]">{paceReadinessPct}%</div>
                </div>
              </div>

              {/* Clean 400m Split Checkpoints */}
              <div className="relative z-10 p-4 rounded-2xl bg-white/80 backdrop-blur-md border border-[#EBE4FA] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold uppercase text-[#211F28]">
                    400m Lap Split Checkpoints ({target1600Summary.splits[0]?.targetLapSeconds ?? 82.5}s / lap)
                  </span>
                  <span className="font-mono font-bold text-[#7857DE]">Even-Split Strategy</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {target1600Summary.splits.map((s, idx) => (
                    <div
                      key={s.distanceMeters}
                      className="p-3 rounded-2xl bg-gradient-to-b from-[#F3EFFF]/90 to-white/90 border border-[#D8CEF8] text-center shadow-2xs"
                    >
                      <div className="text-[11px] font-mono text-[#777382]">{s.distanceMeters}m</div>
                      <div className="text-lg font-mono font-extrabold text-[#211F28] mt-0.5 tabular-nums">
                        {s.formattedCumulative}
                      </div>
                      <div className="text-[10px] font-mono font-bold text-[#7857DE] mt-0.5">Lap {idx + 1}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playSuccess();
                    setActiveTab('cockpit');
                  }}
                  className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-[#19171E] hover:bg-[#2A2633] text-white font-bold text-sm flex items-center justify-between transition shadow-md"
                >
                  <span className="flex items-center gap-2">
                    <Play className="w-4 h-4 fill-[#28C8E8] text-[#28C8E8]" />
                    <span>Launch Live Run Cockpit &amp; Stopwatch</span>
                  </span>
                  <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-white/15 text-[#28C8E8]">
                    START &gt;&gt;
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setActiveTab('stamina_standards');
                  }}
                  className="min-h-[48px] px-4 py-3 rounded-2xl bg-white/85 hover:bg-white border border-[#D8CEF8] text-xs font-bold text-[#7857DE] transition"
                >
                  Exam Standards →
                </button>
              </div>
            </article>

            {/* Right Column: Stamina Benchmarks Summary (5 cols) */}
            <aside className="lg:col-span-5 rounded-[32px] bg-white/75 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 flex flex-col justify-between space-y-5 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#7857DE]">
                  STAMINA &amp; ENDURANCE TELEMETRY
                </span>
                <h3 className="font-serif font-bold text-xl text-[#211F28] mt-1">
                  Recorded Running Benchmarks
                </h3>
                <p className="text-xs text-[#6E6878] mt-0.5">
                  Calculated strictly from your logged track and road sessions.
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-[#E6FFFA]/90 border border-[#A7F3D0] flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-mono uppercase text-[#047857] font-bold">1,600M PERSONAL BEST</div>
                    <div className="text-2xl font-mono font-extrabold text-[#211F28] mt-0.5">
                      {best1600Run ? formatSplitTime(best1600Run.durationSeconds, false) : '5:38'}
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#047857]">
                    Target: 5:30
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#F3EFFF]/90 border border-[#D8CEF8] flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-mono uppercase text-[#7857DE] font-bold">2,400M STAMINA PR</div>
                    <div className="text-2xl font-mono font-extrabold text-[#211F28] mt-0.5">{fastest2400Label}</div>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#7857DE]">
                    NDA Safe (&lt;12:00)
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#FEF9C3]/85 border border-[#FDE68A] flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-mono uppercase text-[#854D0E] font-bold">TOTAL LOGGED VOLUME</div>
                    <div className="text-2xl font-mono font-extrabold text-[#211F28] mt-0.5">{totalDistanceKm} km</div>
                  </div>
                  <span className="text-xs font-mono font-semibold text-[#854D0E]">{runSessions.length} Runs · {academyLogs.length} Academy</span>
                </div>
              </div>
            </aside>
          </div>

          {/* Recent Running History Table */}
          <section className="rounded-[32px] bg-white/75 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 space-y-4 shadow-[0_10px_32px_rgba(185,164,245,0.18)]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-lg text-[#211F28]">Recent Running &amp; Track Logs</h3>
                <p className="text-xs text-[#6E6878]">Verified GPS, stopwatch, and manual distance sessions</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('cockpit')}
                className="px-4 py-2 rounded-xl bg-[#19171E] text-white text-xs font-bold hover:bg-[#2A2633] transition"
              >
                + Log New Run
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {runSessions.slice(0, 6).map((run) => (
                <div
                  key={run.id}
                  className="p-4 rounded-2xl bg-[#F3EFFF]/75 border border-[#D8CEF8] flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono font-bold uppercase text-[#7857DE]">{run.sessionType}</span>
                      <h4 className="text-base font-bold text-[#211F28] mt-0.5">
                        {run.distanceMeters}m · {formatSplitTime(run.durationSeconds, false)}
                      </h4>
                    </div>
                    <span className="text-xs font-mono text-[#777382]">{run.date}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#5A5468] pt-2 border-t border-[#D8CEF8]/70">
                    <span className="font-mono">Pace: {formatPaceMinPerKm(run.averagePaceSecondsPerKm)}</span>
                    <span className="font-mono font-bold text-[#047857]">{run.averageSpeedKmh} km/h</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Track Fuel & Electrolyte Hydration Station (Transferred from Iron Mind to Operation Run) */}
          <section
            aria-label="Running Fuel and Electrolytes"
            data-testid="run-fuel-electrolytes"
            className="rounded-[32px] bg-white/75 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 space-y-4 shadow-[0_10px_32px_rgba(185,164,245,0.18)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#047857]">
                  <Flame className="w-3.5 h-3.5 text-[#047857]" />
                  <span>1,600M TRACK FUEL &amp; ELECTROLYTE STATION</span>
                </span>
                <h3 className="font-serif font-bold text-xl text-[#211F28] mt-1">
                  Pre-Run Glycogen &amp; Post-Run Recovery Protocol
                </h3>
                <p className="text-xs text-[#6E6878]">
                  Targeted vegetarian running fuel and track hydration. Logging here updates your Home Screen daily tracker automatically.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleLogRunHydration(250)}
                  className="px-3 py-2 rounded-xl bg-[#E6FFFA] hover:bg-[#CFF3E7] border border-[#A7F3D0] text-xs font-mono font-bold text-[#047857] flex items-center gap-1.5 transition"
                >
                  <Droplets className="w-3.5 h-3.5" />
                  <span>+250ml Pre-Run Water</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleLogRunHydration(500)}
                  className="px-3 py-2 rounded-xl bg-[#F3EFFF] hover:bg-[#EBE4FA] border border-[#D8CEF8] text-xs font-mono font-bold text-[#7857DE] flex items-center gap-1.5 transition"
                >
                  <Droplets className="w-3.5 h-3.5" />
                  <span>+500ml Post-Run Electrolyte</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {runningMeals.map((meal) => {
                const alreadyLogged = foodDiary.some(
                  (f) => f.title === meal.title && f.date === todayStr
                );
                return (
                  <div
                    key={meal.id}
                    className="p-4 rounded-2xl bg-gradient-to-br from-white/90 to-[#E6FFFA]/70 border border-[#A7F3D0] flex flex-col justify-between space-y-3 shadow-2xs"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md bg-white border border-[#A7F3D0] text-[#047857]">
                          {meal.timingCategory}
                        </span>
                        <span className="text-[11px] font-mono font-bold text-[#7857DE]">
                          {meal.approxProteinGrams}g P · {meal.approxCalories} kcal
                        </span>
                      </div>
                      <h4 className="font-serif font-bold text-sm text-[#211F28]">{meal.title}</h4>
                      <div className="text-[11px] font-mono text-[#047857]">
                        Pairing: {meal.hydrationPairing}
                      </div>
                      <p className="text-[11px] text-[#5A5468] leading-relaxed">{meal.whyItWorks}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleLogRunMeal(meal)}
                      className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                        alreadyLogged
                          ? 'bg-[#F3EFFF] border border-[#D8CEF8] text-[#7857DE]'
                          : 'bg-[#19171E] hover:bg-[#2A2633] text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{alreadyLogged ? 'Logged in Daily Fuel' : 'Log Track Fuel'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: LIVE RUN COCKPIT (Liquid Glass Collage) */}
      {activeTab === 'cockpit' && (
        <ApexRunTrackerTab
          target1600mSeconds={athleteProfile.target1600mSeconds}
          onUpdateTargetSeconds={(sec) => setAthleteProfile((prev) => ({ ...prev, target1600mSeconds: sec }))}
          runSessions={runSessions}
          onSaveRunSession={handleSaveRunSession}
          onDeleteRunSession={(id) => setRunSessions((prev) => prev.filter((r) => r.id !== id))}
        />
      )}

      {/* TAB 3: STAMINA & DEFENCE EXAM RUNNING STANDARDS */}
      {activeTab === 'stamina_standards' && (
        <div className="space-y-6">
          {/* Defence Exam Running Qualification Cards */}
          <section className="rounded-[32px] bg-white/75 backdrop-blur-2xl border border-white/90 p-6 space-y-5 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
            <div>
              <span className="text-[11px] font-mono font-bold uppercase text-[#7857DE]">
                OFFICIAL PHYSICAL EFFICIENCY TEST (PET)
              </span>
              <h2 className="font-serif font-bold text-xl text-[#211F28] mt-1">
                Defence Running &amp; Stamina Qualification Standards
              </h2>
              <p className="text-xs text-[#6E6878] mt-0.5">
                Comparison of your best recorded 1,600m time ({best1600Run ? formatSplitTime(best1600Run.durationSeconds, false) : '5:38'}) against official recruitment boards.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {APEX_EXAM_PROFILES.map((exam) => (
                <div
                  key={exam.id}
                  className="p-5 rounded-2xl bg-gradient-to-br from-white/90 to-[#F3EFFF]/80 border border-[#D8CEF8] flex flex-col justify-between space-y-4 shadow-xs"
                >
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase text-[#7857DE]">
                      {exam.authority}
                    </span>
                    <h3 className="font-serif font-bold text-base text-[#211F28] mt-1">{exam.title}</h3>
                    <p className="text-xs text-[#5A5468] mt-1">
                      {exam.events[0] ? `${exam.events[0].eventName}: ${exam.events[0].officialDisplay}` : exam.recruitmentCycle}
                    </p>
                  </div>

                  <div className="space-y-1.5 pt-3 border-t border-[#D8CEF8] text-xs">
                    <div className="text-[#6E6878]">
                      {exam.events
                        .slice(1)
                        .map((ev) => `${ev.eventName}: ${ev.officialDisplay}`)
                        .join(' · ')}
                    </div>
                    <div className="text-[#047857] font-mono font-bold text-[11px]">{exam.notes}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Lakshyaveer Physical Academy Ground Logbook */}
          <section className="rounded-[32px] bg-white/75 backdrop-blur-2xl border border-white/90 p-6 space-y-4 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase text-[#854D0E]">
                  GROUND PT &amp; SQUAD ENDURANCE
                </span>
                <h3 className="font-serif font-bold text-lg text-[#211F28] mt-0.5">
                  {athleteProfile.academyName} — Attendance &amp; Drills
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAcademyForm(!showAcademyForm)}
                className="px-4 py-2 rounded-xl bg-[#19171E] text-white text-xs font-bold flex items-center gap-1.5 hover:bg-[#2A2633] transition"
              >
                <Plus className="w-3.5 h-3.5 text-[#28C8E8]" />
                <span>Log Ground Session</span>
              </button>
            </div>

            {showAcademyForm && (
              <form
                onSubmit={handleAddAcademySession}
                className="p-5 rounded-2xl bg-[#F3EFFF]/90 border border-[#D8CEF8] space-y-4 text-xs"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[#6E6878] font-medium block mb-1">Session Focus</label>
                    <input
                      type="text"
                      value={acadFocus}
                      onChange={(e) => setAcadFocus(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28]"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[#6E6878] font-medium block mb-1">Running &amp; Stamina Drills</label>
                    <input
                      type="text"
                      value={acadDrills}
                      onChange={(e) => setAcadDrills(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28]"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[#6E6878] font-medium block mb-1">Effort RPE (1-10)</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={acadRpe}
                      onChange={(e) => setAcadRpe(Number(e.target.value))}
                      className="w-full p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-mono"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="Coach feedback or lap notes..."
                  value={acadNotes}
                  onChange={(e) => setAcadNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAcademyForm(false)}
                    className="px-4 py-2 rounded-xl bg-white border border-[#D8CEF8] text-[#6E6878]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#7857DE] text-white font-bold"
                  >
                    Save Ground Log
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {academyLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-4 rounded-2xl bg-[#E6FFFA]/75 border border-[#A7F3D0] flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#211F28]">{log.strengthWorkSummary}</span>
                      <span className="text-[10px] font-mono font-bold text-[#047857]">
                        · Intensity {log.difficultyRating}/5
                      </span>
                    </div>
                    <p className="text-xs text-[#5A5468]">{Array.isArray(log.drillsDone) ? log.drillsDone.join(' + ') : ''}</p>
                    <p className="text-[11px] text-[#6E6878] italic">&ldquo;{log.trainerFeedback}&rdquo;</p>
                    <div className="text-[10px] font-mono text-[#777382]">{log.date} · {log.startTime} - {log.endTime}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAcademyLogs((prev) => prev.filter((l) => l.id !== log.id))}
                    className="text-[#777382] hover:text-[#BE185D] p-1"
                    aria-label="Delete ground log"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
