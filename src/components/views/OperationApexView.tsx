import React, { useState, useEffect, useMemo } from 'react';
import { useOfficer } from '../../context/OfficerContext';
import { EdithCore } from '../EdithCore';
import { sounds } from '../../data/initialData';
import {
  Dumbbell,
  Sun,
  CheckCircle2,
  Circle,
  ChevronRight,
  Activity,
  Sparkles,
  Utensils,
  Flame,
} from 'lucide-react';
import {
  INITIAL_APEX_DETAILED_METRICS,
  INITIAL_APEX_FOOD_DIARY,
  APEX_MEAL_RECOMMENDATIONS,
  ApexDetailedBodyMetric,
  ApexProgressPhotoRecord,
  ApexFoodDiaryEntry,
  ApexMealSuggestion,
} from '../../data/apexData';
import { ApexPhysiqueTab } from '../apex/ApexPhysiqueTab';
import { ApexTransformationTab } from '../apex/ApexTransformationTab';

export type ApexSkinBodyTab = 'overview' | 'body_calisthenics' | 'skin_grooming';

export const OperationApexView: React.FC = () => {
  const {
    profile,
    apexRoutineSteps,
    toggleApexRoutineStep,
    addApexRoutineStep,
    deleteApexRoutineStep,
    apexSkinConcerns,
    addApexSkinConcern,
    deleteApexSkinConcern,
    apexProducts,
    addApexProduct,
    deleteApexProduct,
    apexCalisthenicsLogs,
    addApexCalisthenicsLog,
    deleteApexCalisthenicsLog,
    apexMilestones,
    updateApexMilestone,
    addApexBodyMetric,
    addIronMindNutritionLog,
    setActiveTab,
  } = useOfficer();

  const [activeSubTab, setActiveSubTab] = useState<ApexSkinBodyTab>('overview');
  const todayStr = new Date().toISOString().slice(0, 10);

  // Shared Food Diary for Physique & Calisthenics Fuel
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
    localStorage.setItem('officer_apex_food_diary', JSON.stringify(foodDiary));
  }, [foodDiary]);

  // Filter strictly for Physique, Calisthenics & Evening Recovery meals
  const physiqueMeals = useMemo(
    () =>
      APEX_MEAL_RECOMMENDATIONS.filter((m) =>
        ['Pre-Calisthenics', 'Post-Calisthenics', 'Rest & Evening'].includes(m.timingCategory)
      ),
    []
  );

  const handleLogPhysiqueMeal = (meal: ApexMealSuggestion) => {
    sounds.playSuccess();
    const mappedMealTime: ApexFoodDiaryEntry['mealTiming'] = meal.timingCategory.includes('Pre')
      ? 'Pre-Workout'
      : meal.timingCategory.includes('Post')
      ? 'Post-Workout'
      : 'Dinner';

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const created: ApexFoodDiaryEntry = {
      id: `fd-${Date.now()}`,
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
      mealType: mappedMealTime === 'Dinner' ? 'dinner' : 'snack',
      description: `${meal.title} (${meal.hindiName})`,
      proteinGramsEstimate: meal.approxProteinGrams,
      caloriesEstimate: meal.approxCalories,
      cleanEatingRating: 5,
    });
  };

  // Persistent Detailed Body Measurements
  const [detailedMetrics, setDetailedMetrics] = useState<ApexDetailedBodyMetric[]>(() => {
    const s = localStorage.getItem('officer_apex_detailed_metrics');
    if (s) {
      try {
        return JSON.parse(s);
      } catch {
        return INITIAL_APEX_DETAILED_METRICS;
      }
    }
    return INITIAL_APEX_DETAILED_METRICS;
  });

  // Persistent Private Progress Photos (Local Vault)
  const [progressPhotos, setProgressPhotos] = useState<ApexProgressPhotoRecord[]>(() => {
    const s = localStorage.getItem('officer_apex_progress_photos');
    if (s) {
      try {
        return JSON.parse(s);
      } catch {
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('officer_apex_detailed_metrics', JSON.stringify(detailedMetrics));
  }, [detailedMetrics]);

  useEffect(() => {
    localStorage.setItem('officer_apex_progress_photos', JSON.stringify(progressPhotos));
  }, [progressPhotos]);

  const handleAddDetailedMetric = (metric: Omit<ApexDetailedBodyMetric, 'id'>) => {
    const created: ApexDetailedBodyMetric = {
      ...metric,
      id: `dbm-${Date.now()}`,
    };
    setDetailedMetrics((prev) => [...prev, created]);
    addApexBodyMetric({
      weightKg: metric.weightKg,
      waistCm: metric.waistCm,
      chestCm: metric.chestCm,
      notes: metric.notes,
    });
  };

  // Derived Skin & Body Metrics
  const skinStepsDone = apexRoutineSteps.filter((s) => s.completed).length;
  const totalSkinSteps = apexRoutineSteps.length;
  const skinCompletionPct =
    totalSkinSteps > 0 ? Math.round((skinStepsDone / totalSkinSteps) * 100) : 0;

  const latestMetric = detailedMetrics[detailedMetrics.length - 1] || INITIAL_APEX_DETAILED_METRICS[0];
  const startWeight = detailedMetrics[0]?.weightKg ?? 65.2;
  const currentWeight = latestMetric?.weightKg ?? 64.5;
  const currentWaist = latestMetric?.waistCm ?? 75.0;
  const currentChest = latestMetric?.chestCm ?? 96.5;
  const currentShoulders = latestMetric?.shouldersCm ?? 115.5;
  const vTaperRatio = currentWaist > 0 ? (currentShoulders / currentWaist).toFixed(2) : '1.54';

  const pullupMilestone = apexMilestones.find((m) => m.category === 'pull') || apexMilestones[1];
  const pushupMilestone = apexMilestones.find((m) => m.category === 'push') || apexMilestones[0];

  const morningRoutine = useMemo(
    () => apexRoutineSteps.filter((s) => s.timeOfDay === 'morning'),
    [apexRoutineSteps]
  );
  const eveningRoutine = useMemo(
    () => apexRoutineSteps.filter((s) => s.timeOfDay === 'evening'),
    [apexRoutineSteps]
  );

  return (
    <div className="space-y-6 pb-32 animate-fade-in text-[#211F28] max-w-6xl mx-auto px-2 sm:px-4">
      {/* 1. LIQUID GLASS COLLAGE HEADER — STRICTLY SKIN & BODY TRANSFORMATION */}
      <header
        aria-label="Personalized Welcome"
        className="relative overflow-hidden rounded-[32px] bg-white/75 backdrop-blur-2xl border border-white/90 p-6 shadow-[0_14px_40px_rgba(185,164,245,0.25)]"
      >
        {/* Liquid Glass Pastel Collage Blobs */}
        <div className="pointer-events-none absolute -top-12 -left-10 w-56 h-56 rounded-full bg-[#F5B5DF]/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 right-12 w-64 h-64 rounded-full bg-[#CFF3E7]/55 blur-3xl" />
        <div className="pointer-events-none absolute top-4 right-1/3 w-40 h-40 rounded-full bg-[#B9A4F5]/30 blur-2xl" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="shrink-0">
              <EdithCore size="sm" interactive={false} />
            </div>
            <div>
              <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[#7857DE]">
                <span className="w-2 h-2 rounded-full bg-[#28C8E8] shadow-[0_0_8px_#28c8e8]" />
                <span>OPERATION APEX · SKIN &amp; BODY TRANSFORMATION</span>
              </div>
              <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#211F28] tracking-tight mt-1">
                Welcome, {profile.name || 'Rishi'} — Physique &amp; Skin Studio
              </h1>
              <p className="text-xs sm:text-sm text-[#6E6878] mt-1">
                Focused exclusively on aesthetic calisthenics, V-taper body proportions, and daily AM/PM dermatology routines.
              </p>
            </div>
          </div>

          {/* Liquid Glass 3-Tab Segmented Bar (Responsive 3-col grid so options never overflow off mobile screen) */}
          <nav
            aria-label="Operation Apex Sections"
            className="w-full md:w-auto grid grid-cols-3 gap-1 p-1.5 rounded-2xl bg-[#F3EFFF]/90 backdrop-blur-xl border border-[#D8CEF8] self-stretch md:self-center shadow-inner"
          >
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setActiveSubTab('overview');
              }}
              className={`min-w-0 px-2 sm:px-4 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1.5 text-center leading-tight ${
                activeSubTab === 'overview'
                  ? 'bg-[#19171E] text-white shadow-md'
                  : 'text-[#6E6878] hover:text-[#211F28] hover:bg-white/60'
              }`}
            >
              <Activity className="w-3.5 h-3.5 text-[#28C8E8] shrink-0" />
              <span className="truncate">Overview</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setActiveSubTab('body_calisthenics');
              }}
              className={`min-w-0 px-2 sm:px-4 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1.5 text-center leading-tight ${
                activeSubTab === 'body_calisthenics'
                  ? 'bg-[#19171E] text-white shadow-md'
                  : 'text-[#6E6878] hover:text-[#211F28] hover:bg-white/60'
              }`}
            >
              <Dumbbell className="w-3.5 h-3.5 text-[#B9A4F5] shrink-0" />
              <span className="truncate">Body &amp; Calisthenics</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setActiveSubTab('skin_grooming');
              }}
              className={`min-w-0 px-2 sm:px-4 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1.5 text-center leading-tight ${
                activeSubTab === 'skin_grooming'
                  ? 'bg-[#19171E] text-white shadow-md'
                  : 'text-[#6E6878] hover:text-[#211F28] hover:bg-white/60'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
              <span className="truncate">Skin &amp; Grooming</span>
            </button>
          </nav>
        </div>
      </header>

      {/* TAB 1: CLEAN 50/50 DUAL OVERVIEW (BODY AESTHETICS + SKINCARE PROTOCOL) */}
      {activeSubTab === 'overview' && (
        <div className="space-y-6">
          {/* Primary 2-Column Liquid Glass Collage Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* LEFT (6 cols): Today's Body & Calisthenics Mission */}
            <article
              aria-label="Today's Mission"
              className="relative overflow-hidden lg:col-span-6 rounded-[32px] bg-gradient-to-br from-white/85 via-[#F3EFFF]/85 to-[#E6FFFA]/75 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 flex flex-col justify-between space-y-6 shadow-[0_12px_36px_rgba(185,164,245,0.22)]"
            >
              <div className="pointer-events-none absolute -top-10 -right-10 w-44 h-44 rounded-full bg-[#B9A4F5]/30 blur-2xl" />

              <div className="relative z-10 flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#7857DE]">
                    <Sparkles className="w-3.5 h-3.5 text-[#7857DE]" />
                    <span>PILLAR 1 · BODY &amp; CALISTHENICS</span>
                  </span>
                  <h2 className="font-serif font-bold text-2xl text-[#211F28] mt-1.5">
                    V-Taper Strength &amp; Aesthetic Physique
                  </h2>
                  <p className="text-xs text-[#6E6878] mt-1">
                    Dead-hang pull-ups, push progressions, hollow-body core, and waist-to-shoulder proportion tracking.
                  </p>
                </div>

                <div className="px-4 py-2.5 rounded-2xl bg-white/85 backdrop-blur-md border border-[#D8CEF8] text-right shrink-0 shadow-xs">
                  <div className="text-[10px] font-mono uppercase text-[#777382]">V-TAPER RATIO</div>
                  <div className="text-xl font-mono font-extrabold text-[#7857DE]">{vTaperRatio}</div>
                </div>
              </div>

              {/* 3 Pastel Collage Body Metrics */}
              <div className="relative z-10 grid grid-cols-3 gap-2.5 sm:gap-3">
                <div className="p-3 sm:p-3.5 rounded-2xl bg-[#F3EFFF]/90 border border-[#D8CEF8]">
                  <div className="text-[10px] font-mono uppercase text-[#7857DE] font-bold">PULL-UP PR</div>
                  <div className="text-base sm:text-lg font-mono font-extrabold text-[#211F28] mt-1">
                    {pullupMilestone?.currentReps ?? 8}{' '}
                    <span className="text-xs text-[#777382]">/ {pullupMilestone?.targetReps ?? 12}</span>
                  </div>
                </div>

                <div className="p-3 sm:p-3.5 rounded-2xl bg-[#E6FFFA]/90 border border-[#A7F3D0]">
                  <div className="text-[10px] font-mono uppercase text-[#047857] font-bold">PUSH-UP PR</div>
                  <div className="text-base sm:text-lg font-mono font-extrabold text-[#211F28] mt-1">
                    {pushupMilestone?.currentReps ?? 35}{' '}
                    <span className="text-xs text-[#047857]">/ {pushupMilestone?.targetReps ?? 50}</span>
                  </div>
                </div>

                <div className="p-3 sm:p-3.5 rounded-2xl bg-[#FCE7F3]/85 border border-[#FBCFE8]">
                  <div className="text-[10px] font-mono uppercase text-[#9D174D] font-bold">WEIGHT / WAIST</div>
                  <div className="text-base sm:text-lg font-mono font-extrabold text-[#211F28] mt-1">
                    {currentWeight}kg <span className="text-xs text-[#9D174D]">· {currentWaist}cm</span>
                  </div>
                </div>
              </div>

              {/* Recent Calisthenics Log Preview */}
              <div className="relative z-10 p-4 rounded-2xl bg-white/80 backdrop-blur-md border border-[#EBE4FA] flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-mono uppercase text-[#777382] font-bold">LATEST WORKOUT SESSION</div>
                  <div className="text-sm font-bold text-[#211F28] mt-0.5">
                    {apexCalisthenicsLogs[0]?.title || 'Upper Body Pull & V-Taper'} ·{' '}
                    <span className="text-[#7857DE] font-mono">
                      {apexCalisthenicsLogs[0]?.durationMinutes ?? 38} mins
                    </span>
                  </div>
                </div>
                <span className="text-xs font-mono text-[#777382]">{apexCalisthenicsLogs.length} logged</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  sounds.playSuccess();
                  setActiveSubTab('body_calisthenics');
                }}
                className="relative z-10 w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#19171E] hover:bg-[#2B2735] text-white font-bold text-sm flex items-center justify-between transition shadow-md"
              >
                <span>Start Guided Calisthenics &amp; Progression Suite</span>
                <ChevronRight className="w-4 h-4 text-[#28C8E8]" />
              </button>
            </article>

            {/* RIGHT (6 cols): Today's Skincare & Grooming Protocol */}
            <article
              aria-label="Daily Readiness"
              className="relative overflow-hidden lg:col-span-6 rounded-[32px] bg-gradient-to-br from-white/85 via-[#FCE7F3]/65 to-[#FEF9C3]/65 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 flex flex-col justify-between space-y-6 shadow-[0_12px_36px_rgba(185,164,245,0.22)]"
            >
              <div className="pointer-events-none absolute -bottom-10 -left-10 w-44 h-44 rounded-full bg-[#F5B5DF]/40 blur-2xl" />

              <div className="relative z-10 flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#BE185D]">
                    <Sun className="w-3.5 h-3.5 text-[#BE185D]" />
                    <span>PILLAR 2 · DERMATOLOGY &amp; GROOMING</span>
                  </span>
                  <h2 className="font-serif font-bold text-2xl text-[#211F28] mt-1.5">
                    AM / PM Skin Barrier &amp; Clear-Skin Cadence
                  </h2>
                  <p className="text-xs text-[#6E6878] mt-1">
                    Sweat-proof outdoor UV defense in the morning and active barrier repair at night.
                  </p>
                </div>

                <div className="px-4 py-2.5 rounded-2xl bg-white/85 backdrop-blur-md border border-[#FBCFE8] text-right shrink-0 shadow-xs">
                  <div className="text-[10px] font-mono uppercase text-[#9D174D]">TODAY&apos;S CADENCE</div>
                  <div className="text-xl font-mono font-extrabold text-[#BE185D]">
                    {skinStepsDone}/{totalSkinSteps} ({skinCompletionPct}%)
                  </div>
                </div>
              </div>

              {/* Interactive Quick-Checklist for AM / PM Skin Routine */}
              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Morning AM Steps */}
                <div className="p-3.5 rounded-2xl bg-white/85 backdrop-blur-md border border-[#FDE68A] space-y-2">
                  <div className="text-[11px] font-mono font-bold uppercase text-[#854D0E]">
                    MORNING (AM) PROTOCOL
                  </div>
                  <div className="space-y-1.5">
                    {morningRoutine.slice(0, 3).map((step) => (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => {
                          sounds.playClick();
                          toggleApexRoutineStep(step.id);
                        }}
                        className="w-full text-left flex items-center gap-2 py-1 text-xs hover:text-[#7857DE] transition"
                      >
                        {step.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-[#A29DB1] shrink-0" />
                        )}
                        <span className={step.completed ? 'line-through text-[#9A94A8] truncate' : 'text-[#211F28] font-medium truncate'}>
                          {step.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Evening PM Steps */}
                <div className="p-3.5 rounded-2xl bg-white/85 backdrop-blur-md border border-[#D8CEF8] space-y-2">
                  <div className="text-[11px] font-mono font-bold uppercase text-[#7857DE]">
                    EVENING (PM) REPAIR
                  </div>
                  <div className="space-y-1.5">
                    {eveningRoutine.slice(0, 3).map((step) => (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => {
                          sounds.playClick();
                          toggleApexRoutineStep(step.id);
                        }}
                        className="w-full text-left flex items-center gap-2 py-1 text-xs hover:text-[#7857DE] transition"
                      >
                        {step.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-[#7857DE] shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-[#A29DB1] shrink-0" />
                        )}
                        <span className={step.completed ? 'line-through text-[#9A94A8] truncate' : 'text-[#211F28] font-medium truncate'}>
                          {step.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Active Skin Concerns & Arsenal Summary */}
              <div className="relative z-10 p-4 rounded-2xl bg-white/80 backdrop-blur-md border border-[#FBCFE8] flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-mono uppercase text-[#9D174D] font-bold">ACTIVE SKIN TARGETS</div>
                  <div className="text-xs font-medium text-[#211F28] mt-0.5">
                    {apexSkinConcerns.map((c) => c.concern).join(' · ') || 'Post-Sweat Acne Prevention · Tan Removal'}
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-[#BE185D]">{apexProducts.length} Products</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setActiveSubTab('skin_grooming');
                }}
                className="relative z-10 w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#7857DE] hover:bg-[#6646C9] text-white font-bold text-sm flex items-center justify-between transition shadow-md"
              >
                <span>Open Full Skincare Routine, Body Metrics &amp; Photo Vault</span>
                <ChevronRight className="w-4 h-4 text-white" />
              </button>
            </article>
          </div>

          {/* Bottom Liquid Glass Collage 3-Card Snapshot */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-[28px] bg-white/75 backdrop-blur-xl border border-white/90 shadow-[0_8px_28px_rgba(185,164,245,0.16)] space-y-2">
              <div className="text-[10px] font-mono uppercase text-[#7857DE] font-bold">BODY PROPORTIONS</div>
              <div className="font-serif font-bold text-xl text-[#211F28]">
                Chest {currentChest}cm · Waist {currentWaist}cm
              </div>
              <p className="text-xs text-[#6E6878]">
                Start weight {startWeight}kg → Current {currentWeight}kg (Lean calisthenics recomposition)
              </p>
            </div>

            <div className="p-5 rounded-[28px] bg-white/75 backdrop-blur-xl border border-white/90 shadow-[0_8px_28px_rgba(185,164,245,0.16)] space-y-2">
              <div className="text-[10px] font-mono uppercase text-[#047857] font-bold">SKILL PROGRESSIONS</div>
              <div className="font-serif font-bold text-xl text-[#047857]">
                {apexMilestones.length} Active Calisthenics Skills
              </div>
              <p className="text-xs text-[#6E6878]">
                Push-up endurance, strict dead-hang pull-ups, L-sit hold, and handstand balance.
              </p>
            </div>

            <div className="p-5 rounded-[28px] bg-gradient-to-br from-[#E6FFFA]/85 to-[#F3EFFF]/85 backdrop-blur-xl border border-white/90 shadow-[0_8px_28px_rgba(185,164,245,0.16)] flex flex-col justify-between space-y-3">
              <div>
                <div className="text-[10px] font-mono uppercase text-[#0D9488] font-bold">DEDICATED RUNNING MODULE</div>
                <div className="font-serif font-bold text-base text-[#211F28] mt-0.5">
                  Looking for 1,600m Running &amp; Stamina?
                </div>
                <p className="text-xs text-[#6E6878] mt-0.5">
                  All running timers, 400m splits, and stamina standards live in Operation Run.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setActiveTab('fitness_tracker');
                }}
                className="self-start px-3.5 py-1.5 rounded-xl bg-[#19171E] text-xs font-bold text-white hover:bg-[#2D2938] transition"
              >
                Switch to Operation Run →
              </button>
            </div>
          </div>

          {/* Physique & Skin Vitality Fuel (Transferred from Iron Mind to Operation Apex) */}
          <section
            aria-label="Physique and Calisthenics Fuel"
            data-testid="apex-physique-fuel"
            className="rounded-[32px] bg-white/75 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 space-y-4 shadow-[0_10px_32px_rgba(185,164,245,0.18)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#7857DE]">
                  <Utensils className="w-3.5 h-3.5 text-[#7857DE]" />
                  <span>PHYSIQUE &amp; SKIN VITALITY NUTRITION</span>
                </span>
                <h3 className="font-serif font-bold text-xl text-[#211F28] mt-1">
                  Calisthenics Muscle Synthesis &amp; Clean-Skin Fuel
                </h3>
                <p className="text-xs text-[#6E6878]">
                  High-protein vegetarian Indian meals tailored for V-taper hypertrophy and low-glycemic clear skin. Synced with your Home Screen food diary.
                </p>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-[#F3EFFF] border border-[#D8CEF8] text-xs font-mono font-bold text-[#7857DE]">
                <Flame className="w-3.5 h-3.5 inline mr-1" />
                {foodDiary.filter((f) => f.status !== 'skipped').reduce((s, f) => s + (Number(f.proteinGrams) || 0), 0)}g Protein Today
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {physiqueMeals.map((meal) => {
                const alreadyLogged = foodDiary.some(
                  (f) => f.title === meal.title && f.date === todayStr
                );
                return (
                  <div
                    key={meal.id}
                    className="p-4 rounded-2xl bg-gradient-to-br from-white/90 to-[#F3EFFF]/75 border border-[#D8CEF8] flex flex-col justify-between space-y-3 shadow-2xs"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md bg-white border border-[#D8CEF8] text-[#7857DE]">
                          {meal.timingCategory}
                        </span>
                        <span className="text-[11px] font-mono font-bold text-[#047857]">
                          {meal.approxProteinGrams}g P · {meal.approxCalories} kcal
                        </span>
                      </div>
                      <h4 className="font-serif font-bold text-sm text-[#211F28]">{meal.title}</h4>
                      <div className="text-[11px] font-mono text-[#7857DE]">
                        Pairing: {meal.hydrationPairing}
                      </div>
                      <p className="text-[11px] text-[#5A5468] leading-relaxed">{meal.whyItWorks}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleLogPhysiqueMeal(meal)}
                      className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                        alreadyLogged
                          ? 'bg-[#E6FFFA] border border-[#A7F3D0] text-[#047857]'
                          : 'bg-[#19171E] hover:bg-[#2B2735] text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{alreadyLogged ? 'Logged in Daily Fuel' : 'Log as Eaten'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: BODY & CALISTHENICS (Liquid Glass Collage) */}
      {activeSubTab === 'body_calisthenics' && (
        <div className="space-y-6">
          <ApexPhysiqueTab
            calisthenicsLogs={apexCalisthenicsLogs}
            onAddCalisthenicsLog={addApexCalisthenicsLog}
            onDeleteCalisthenicsLog={deleteApexCalisthenicsLog}
            milestones={apexMilestones}
            onUpdateMilestone={updateApexMilestone}
            readinessDirective="Train as planned — Focus on clean scapular depression and full range of motion"
          />
        </div>
      )}

      {/* TAB 3: SKIN, GROOMING & BODY MEASUREMENTS VAULT (Liquid Glass Collage) */}
      {activeSubTab === 'skin_grooming' && (
        <ApexTransformationTab
          detailedMetrics={detailedMetrics}
          onAddDetailedMetric={handleAddDetailedMetric}
          onDeleteDetailedMetric={(id) => setDetailedMetrics((prev) => prev.filter((m) => m.id !== id))}
          progressPhotos={progressPhotos}
          onAddProgressPhoto={(photo) =>
            setProgressPhotos((prev) => [{ ...photo, id: `ph-${Date.now()}` }, ...prev])
          }
          onDeleteProgressPhoto={(id) => setProgressPhotos((prev) => prev.filter((p) => p.id !== id))}
          routineSteps={apexRoutineSteps}
          onToggleRoutineStep={toggleApexRoutineStep}
          onAddRoutineStep={addApexRoutineStep}
          onDeleteRoutineStep={deleteApexRoutineStep}
          skinConcerns={apexSkinConcerns}
          onAddSkinConcern={addApexSkinConcern}
          onDeleteSkinConcern={deleteApexSkinConcern}
          products={apexProducts}
          onAddProduct={addApexProduct}
          onDeleteProduct={deleteApexProduct}
        />
      )}
    </div>
  );
};
