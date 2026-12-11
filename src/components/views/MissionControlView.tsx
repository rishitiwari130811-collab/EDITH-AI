import React, { useState, useEffect, useMemo } from 'react';
import { useOfficer } from '../../context/OfficerContext';
import { Subject } from '../../types';
import { sounds } from '../../data/initialData';
import {
  INITIAL_APEX_WATER_ENTRIES,
  INITIAL_APEX_FOOD_DIARY,
  ApexWaterEntry,
  ApexFoodDiaryEntry,
} from '../../data/apexData';
import { SubjectCard } from '../design-system/SubjectCard';
import { ContinueLearningCard } from '../design-system/ContinueLearningCard';
import { FocusSessionPanel } from '../design-system/FocusSessionPanel';
import { EdithPortrait } from '../EdithPortrait';
import { EdithCore } from '../EdithCore';
import { EdithParticleOrbCanvas } from '../edith/EdithParticleOrbCanvas';
import { ConversationDrawer } from '../ConversationDrawer';
import { InteractiveSubjectVisualizer } from '../InteractiveSubjectVisualizer';
import { DailyAffirmationWidget } from '../DailyAffirmationWidget';
import { SystemStatusBar } from '../SystemStatusBar';
import { DailyMicroDrillCard } from '../DailyMicroDrillCard';
import { WeeklyFocusTrendChart } from '../WeeklyFocusTrendChart';
import { NdaSubjectMilestoneTracker } from '../NdaSubjectMilestoneTracker';
import {
  calculateOfficerTotalXp,
  computeRankProgress,
} from '../../utils/retentionEngine';
import {
  Sparkles,
  Target,
  CheckCircle2,
  ChevronRight,
  Eye,
  Award,
  Droplets,
  Utensils,
  Plus,
  RotateCcw,
  Trash2,
  MessageSquare,
  Mic,
  Clock,
  PhoneOff,
  Upload,
  BookOpen,
} from 'lucide-react';

const RETENTION_STORAGE_KEY = 'officer_retention_state_v1';

interface StoredRetentionState {
  solvedMicroDrillIds: string[];
  bonusXp: number;
  streakDays: number;
}

export const MissionControlView: React.FC = () => {
  const {
    profile,
    tasks,
    toggleTask,
    addTask,
    syllabus,
    updateTopicStatus,
    daysUntilExam,
    setActiveTab,
    weakTopics,
    revisionItems,
    timerRunning,
    totalFocusMinutesThisWeek,
    setIsNdaImportModalOpen,
    setIsLibraryModalOpen,
    openEdithOverlay,
    startNewChatSession,
    conversations,
    ironMindHydration,
    logHydrationIntake,
    setHydrationTarget,
    addIronMindNutritionLog,
    coachingKits,
    setActiveCoachingKitId,
    setIsCoachingUploadOpen,
  } = useOfficer();

  const [showPortrait, setShowPortrait] = useState<boolean>(false);
  const [isOrbVoiceActive, setIsOrbVoiceActive] = useState<boolean>(false);
  const [isHomeHistoryOpen, setIsHomeHistoryOpen] = useState<boolean>(false);
  const [homeVisualizerSubject, setHomeVisualizerSubject] = useState<Subject>('Biology');
  const [activeTopicIndex, setActiveTopicIndex] = useState<number>(0);
  const [quickMissionTitle, setQuickMissionTitle] = useState<string>('');
  const [quickMissionSubject, setQuickMissionSubject] = useState<Subject>('Mathematics');

  const [retentionState, setRetentionState] = useState<StoredRetentionState>(() => {
    try {
      const raw = localStorage.getItem(RETENTION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredRetentionState>;
        if (parsed && Array.isArray(parsed.solvedMicroDrillIds)) {
          return {
            solvedMicroDrillIds: parsed.solvedMicroDrillIds,
            bonusXp: Number(parsed.bonusXp) || 0,
            streakDays: Number(parsed.streakDays) || 6,
          };
        }
      }
    } catch {
      // ignore storage errors
    }
    return {
      solvedMicroDrillIds: [],
      bonusXp: 0,
      streakDays: 6,
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(RETENTION_STORAGE_KEY, JSON.stringify(retentionState));
    } catch {
      // ignore storage errors
    }
  }, [retentionState]);

  const handleActivateOrbVoice = () => {
    sounds.playSuccess();
    startNewChatSession();
    setIsOrbVoiceActive(true);
    if (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      profile.soundEnabled !== false
    ) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(
          `Hello, ${profile.name || 'Rishi'}. EDITH voice assistant is active. Tap Speak or Chat with EDITH.`
        );
        utter.rate = 1.02;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore if speech synthesis is blocked
      }
    }
  };

  const handleDeactivateOrbVoice = () => {
    sounds.playClick();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    setIsOrbVoiceActive(false);
  };

  const handleOpenChatFromHome = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    openEdithOverlay(undefined, { mode: 'chat' });
  };

  // Daily Hydration & Food Diary state synced with Operation Apex & Operation Run
  const todayStr = new Date().toISOString().slice(0, 10);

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

  const [waterGoalMl, setWaterGoalMl] = useState<number>(ironMindHydration.targetMl || 3500);
  const [customWaterMl, setCustomWaterMl] = useState<string>('');
  const [editingWaterGoal, setEditingWaterGoal] = useState<boolean>(false);

  const [showAddFoodForm, setShowAddFoodForm] = useState<boolean>(false);
  const [mealTimeSlot, setMealTimeSlot] = useState<ApexFoodDiaryEntry['mealTiming']>('Breakfast');
  const [foodTitle, setFoodTitle] = useState<string>('');
  const [foodPortion, setFoodPortion] = useState<string>('1 Bowl / Plate');
  const [foodCalories, setFoodCalories] = useState<number>(380);
  const [foodProtein, setFoodProtein] = useState<number>(18);

  useEffect(() => {
    localStorage.setItem('officer_apex_water_entries', JSON.stringify(waterEntries));
  }, [waterEntries]);

  useEffect(() => {
    localStorage.setItem('officer_apex_food_diary', JSON.stringify(foodDiary));
  }, [foodDiary]);

  const todayWaterEntries = useMemo(() => {
    const exact = waterEntries.filter((w) => w.date === todayStr);
    return exact.length > 0 ? exact : waterEntries;
  }, [waterEntries, todayStr]);

  const totalWaterTodayMl = useMemo(
    () => todayWaterEntries.reduce((sum, w) => sum + (Number(w.amountMl) || 0), 0),
    [todayWaterEntries]
  );

  const waterProgressPct = Math.min(100, Math.round((totalWaterTodayMl / Math.max(1000, waterGoalMl)) * 100));

  const todayFoodEntries = useMemo(() => {
    const exact = foodDiary.filter((f) => f.date === todayStr);
    return exact.length > 0 ? exact : foodDiary;
  }, [foodDiary, todayStr]);

  const totalCaloriesToday = useMemo(
    () =>
      todayFoodEntries
        .filter((f) => f.status !== 'skipped')
        .reduce((sum, f) => sum + (Number(f.caloriesValue) || 0), 0),
    [todayFoodEntries]
  );

  const totalProteinToday = useMemo(
    () =>
      todayFoodEntries
        .filter((f) => f.status !== 'skipped')
        .reduce((sum, f) => sum + (Number(f.proteinGrams) || 0), 0),
    [todayFoodEntries]
  );

  const handleQuickAddWater = (amountMl: number) => {
    if (amountMl <= 0) return;
    sounds.playSuccess();
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const entry: ApexWaterEntry = {
      id: `w-${Date.now()}`,
      date: todayStr,
      time: nowTime,
      amountMl,
    };
    setWaterEntries((prev) => [...prev, entry]);
    logHydrationIntake(amountMl);
  };

  const handleUndoLastWater = () => {
    if (waterEntries.length === 0) return;
    sounds.playClick();
    const last = waterEntries[waterEntries.length - 1];
    setWaterEntries((prev) => prev.slice(0, -1));
    logHydrationIntake(-last.amountMl);
  };

  const handleSaveGoal = (newGoal: number) => {
    const clamped = Math.max(1500, Math.min(6000, newGoal));
    setWaterGoalMl(clamped);
    setHydrationTarget(clamped);
    setEditingWaterGoal(false);
  };

  const handleSubmitCustomFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodTitle.trim()) return;
    sounds.playSuccess();
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const created: ApexFoodDiaryEntry = {
      id: `fd-${Date.now()}`,
      date: todayStr,
      time: nowTime,
      mealTiming: mealTimeSlot,
      title: foodTitle.trim(),
      foodsIncluded: foodTitle.trim(),
      portionNote: foodPortion.trim() || '1 Serving',
      caloriesValue: Number(foodCalories) || 300,
      proteinGrams: Number(foodProtein) || 12,
      status: 'eaten',
      macroSource: 'user_entered',
    };
    setFoodDiary((prev) => [created, ...prev]);
    addIronMindNutritionLog({
      date: todayStr,
      mealType:
        mealTimeSlot === 'Breakfast'
          ? 'breakfast'
          : mealTimeSlot === 'Lunch'
          ? 'lunch'
          : mealTimeSlot === 'Dinner'
          ? 'dinner'
          : 'snack',
      description: `${created.title} (${created.portionNote})`,
      proteinGramsEstimate: created.proteinGrams,
      caloriesEstimate: created.caloriesValue,
      cleanEatingRating: 5,
    });
    setFoodTitle('');
    setShowAddFoodForm(false);
  };

  const handleUpdateFoodStatus = (id: string, status: ApexFoodDiaryEntry['status']) => {
    sounds.playClick();
    setFoodDiary((prev) => prev.map((f) => (f.id === id ? { ...f, status } : f)));
  };

  const handleDeleteFood = (id: string) => {
    sounds.playClick();
    setFoodDiary((prev) => prev.filter((f) => f.id !== id));
  };

  // Dynamic Natural Editorial Greeting based on real time
  const greeting = useMemo(() => {
    const hr = new Date().getHours();
    const name = profile.name || 'Rishi';
    if (hr >= 4 && hr < 12) return { main: `Good morning, ${name}.`, sub: "Time to seize the morning library window." };
    if (hr >= 12 && hr < 17) return { main: `Good afternoon, ${name}.`, sub: "Keep the momentum steady through afternoon drills." };
    if (hr >= 17 && hr < 21) return { main: `Good evening, ${name}.`, sub: "Review weak topics and prepare the night desk." };
    return { main: `Hey, ${name}.`, sub: "Night desk is primed. Rest and retention matter." };
  }, [profile.name]);

  // Current featured topic (cyclable across all syllabus topics so user never sees a static card)
  const currentTopic = useMemo(() => {
    if (syllabus.length === 0) {
      return {
        id: 't-default',
        title: 'Trigonometry: Right Triangles & Unit Circle Intuition',
        subject: 'Mathematics' as Subject,
        commercePrerequisite: 'Think of sin and cos as percentage shares of a financial triangle.',
        status: 'learning' as const,
        accuracy: 72,
        lastPracticed: 'Today',
      };
    }
    return syllabus[activeTopicIndex % syllabus.length];
  }, [syllabus, activeTopicIndex]);

  // All tasks and completion metrics
  const completedTasksCount = useMemo(
    () => tasks.filter((t) => t.completed).length,
    [tasks]
  );
  const displayedTasks = useMemo(() => {
    const pending = tasks.filter((t) => !t.completed);
    const done = tasks.filter((t) => t.completed);
    return [...pending, ...done].slice(0, 6);
  }, [tasks]);

  // Group syllabus by subject to calculate real progress per card (including Physics, Chemistry, Biology)
  const subjectsData = useMemo(() => {
    const subjects = [
      'Mathematics',
      'Physics',
      'Chemistry',
      'Biology',
      'English',
      'History & Polity',
      'Geography & Current Affairs',
    ];

    return subjects.map((subj) => {
      const topicList = syllabus.filter((s) => s.subject === subj);
      const kitList = coachingKits.filter((k) => k.classification.subject === subj);
      const mastered = topicList.filter((s) => s.status === 'mastered').length;
      const totalAccuracy = topicList.reduce((acc, t) => acc + (t.accuracy || 70), 0);
      const avgAccuracy = topicList.length > 0 ? Math.round(totalAccuracy / topicList.length) : 0;

      return {
        name: subj,
        count: Math.max(topicList.length, kitList.reduce((sum, k) => sum + k.layerB.sections.length, 0), 3),
        mastered,
        accuracy: avgAccuracy || 68,
        primaryKitId: kitList[0]?.id,
      };
    });
  }, [syllabus, coachingKits]);

  // Global Mastery & Officer Rank/XP Progression Metrics
  const totalTopics = syllabus.length;
  const totalMastered = syllabus.filter((s) => s.status === 'mastered').length;
  const learningTopicsCount = syllabus.filter((s) => s.status === 'learning').length;
  const overallMasteryPercent = totalTopics > 0 ? Math.round((totalMastered / totalTopics) * 100) : 0;

  const totalOfficerXp = useMemo(
    () =>
      calculateOfficerTotalXp({
        completedTasksCount,
        masteredTopicsCount: totalMastered,
        learningTopicsCount,
        focusMinutesThisWeek: totalFocusMinutesThisWeek,
        waterIntakeMl: totalWaterTodayMl,
        microDrillsSolvedCount: retentionState.solvedMicroDrillIds.length,
        bonusXp: retentionState.bonusXp,
      }),
    [
      completedTasksCount,
      totalMastered,
      learningTopicsCount,
      totalFocusMinutesThisWeek,
      totalWaterTodayMl,
      retentionState.solvedMicroDrillIds.length,
      retentionState.bonusXp,
    ]
  );

  const rankSummary = useMemo(
    () => computeRankProgress(totalOfficerXp, retentionState.streakDays),
    [totalOfficerXp, retentionState.streakDays]
  );

  const handleSolveMicroDrill = (drillId: string, xpEarned: number) => {
    setRetentionState((prev) => ({
      ...prev,
      solvedMicroDrillIds: prev.solvedMicroDrillIds.includes(drillId)
        ? prev.solvedMicroDrillIds
        : [...prev.solvedMicroDrillIds, drillId],
      bonusXp: prev.bonusXp + xpEarned,
    }));
  };

  const handleBoostTopicMastery = () => {
    const nextAcc = Math.min(100, (currentTopic.accuracy || 70) + 10);
    const nextStatus = nextAcc >= 85 ? 'mastered' : 'learning';
    updateTopicStatus(currentTopic.id, nextStatus, nextAcc);
    setRetentionState((prev) => ({
      ...prev,
      bonusXp: prev.bonusXp + 20,
    }));
  };

  const handleSprintLogged = () => {
    setRetentionState((prev) => ({
      ...prev,
      bonusXp: prev.bonusXp + 25,
    }));
  };

  const handleAddQuickMission = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickMissionTitle.trim();
    if (!trimmed) return;
    sounds.playSuccess();
    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    addTask({
      title: trimmed,
      subject: quickMissionSubject,
      scheduledTime: nowTime || '18:00',
      durationMinutes: 30,
      completed: false,
      priority: 'HIGH',
    });
    setQuickMissionTitle('');
    setRetentionState((prev) => ({
      ...prev,
      bonusXp: prev.bonusXp + 15,
    }));
  };

  return (
    <div className="space-y-6 pb-28 animate-fade-in text-[#211F28] w-full">
      {/* 1. EDITORIAL GREETING & STATUS BAR WITH INTEGRATED EDITH AI ORB */}
      <section className="pt-1">
        <div className="p-5 sm:p-6 lg:p-7 rounded-[28px] bg-[#FFFEFF] border border-[#E5DDF9] shadow-[0_8px_30px_rgba(120,87,222,0.08)] flex flex-col lg:flex-row items-center justify-between gap-6 relative overflow-hidden">
          {/* Subtle ambient internal glow behind orb */}
          <div className="absolute top-0 right-0 w-56 h-56 bg-[#B9A4F5]/10 rounded-full blur-3xl pointer-events-none" />

          {/* Left: Natural Greeting & Command Controls */}
          <div className="flex-1 min-w-0 z-10 text-center lg:text-left w-full">
            <div className="text-[11px] font-mono tracking-wider uppercase text-[#7857DE] font-semibold mb-1.5 flex items-center justify-center lg:justify-start gap-1.5 flex-wrap">
              <span>E.D.I.T.H. Holographic Core</span>
              <span className="text-[#A29DB1]" aria-hidden="true">·</span>
              <span className="text-[#6E6A7C]">NDA I 2027</span>
              <span className="text-[#A29DB1]" aria-hidden="true">·</span>
              <span className="text-[#6E6A7C] tabular-nums">{daysUntilExam}d Left</span>
            </div>

            <h1 className="font-serif font-bold text-2xl sm:text-3xl lg:text-[34px] text-[#211F28] tracking-tight leading-tight [text-wrap:balance]">
              {greeting.main}
            </h1>
            <p className="text-xs sm:text-sm text-[#6E6A7C] mt-1.5 max-w-lg mx-auto lg:mx-0 leading-relaxed">
              {greeting.sub}
            </p>

            {/* Single-row non-wrapping action buttons on mobile & desktop */}
            <div className="flex items-center justify-center lg:justify-start gap-1.5 sm:gap-2.5 mt-4 flex-nowrap">
              <button
                onClick={handleOpenChatFromHome}
                data-testid="consult-edith-btn"
                className="px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#19171E] hover:bg-[#2D2A37] text-white text-[11px] sm:text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 shadow-xs whitespace-nowrap shrink-0"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#28C8E8] shrink-0" />
                <span>Chat with E.D.I.T.H.</span>
              </button>

              <button
                onClick={() => {
                  sounds.playClick();
                  setIsHomeHistoryOpen(true);
                }}
                data-testid="home-history-btn"
                className="px-2.5 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-medium flex items-center gap-1.5 transition border bg-[#FAF8FF] hover:bg-[#F3EFFF] text-[#211F28] border-[#DFD6F7] whitespace-nowrap shrink-0 tabular-nums"
                title="Saved EDITH Chat History"
              >
                <Clock className="w-3.5 h-3.5 text-[#7857DE] shrink-0" />
                <span>History ({conversations.length})</span>
              </button>

              <button
                onClick={() => {
                  sounds.playClick();
                  setShowPortrait(!showPortrait);
                }}
                className={`px-2.5 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-medium flex items-center gap-1.5 transition border whitespace-nowrap shrink-0 ${
                  showPortrait
                    ? 'bg-[#F3EFFF] border-[#B9A4F5] text-[#7857DE]'
                    : 'bg-[#FAF8FF] hover:bg-[#F3EFFF] text-[#6E6A7C] hover:text-[#211F28] border-[#DFD6F7]'
                }`}
                title="E.D.I.T.H. Photographic Portrait"
              >
                <Eye className="w-3.5 h-3.5 text-[#7857DE] shrink-0" />
                <span>{showPortrait ? 'Hide' : 'Portrait'}</span>
              </button>
            </div>
          </div>

          {/* Right: Touching the Orb replaces it with the Particle Animation while Voice Assistant is active (Chat does NOT open first) */}
          <div
            className="shrink-0 flex flex-col items-center justify-center relative z-10 w-full lg:w-auto"
            data-testid="main-dashboard-edith-orb"
          >
            {!isOrbVoiceActive ? (
              <div
                className="flex flex-col items-center justify-center py-1"
                data-testid="edith-static-blue-orb"
              >
                <EdithCore
                  size="md"
                  state={timerRunning ? 'thinking' : 'idle'}
                  onClick={handleActivateOrbVoice}
                  className="transition-transform active:scale-95 hover:scale-105"
                />
                <span className="text-[10px] font-mono text-[#7857DE] mt-2 font-semibold tracking-wider uppercase">
                  {timerRunning ? 'Focus Drill Active' : 'Tap Orb for Voice'}
                </span>
              </div>
            ) : (
              <div
                className="w-full sm:w-[320px] p-4 rounded-[24px] bg-[#0B0F1A] border border-sky-400/35 shadow-[0_12px_36px_rgba(14,165,233,0.22)] flex flex-col items-center text-white animate-fade-in"
                data-testid="home-replaced-voice-animation"
              >
                <div className="flex items-center justify-between w-full px-1 mb-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-sky-300 font-semibold">
                    Voice Assistant Active
                  </span>
                  <button
                    type="button"
                    onClick={handleDeactivateOrbVoice}
                    data-testid="home-end-voice-btn"
                    title="End Voice & Restore Orb"
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-rose-500/30 border border-white/15 text-[10px] font-mono text-slate-200 flex items-center gap-1 transition-colors"
                  >
                    <PhoneOff className="w-2.5 h-2.5 text-rose-300" />
                    <span>End</span>
                  </button>
                </div>

                {/* Particle Animation replacing the static blue orb */}
                <EdithParticleOrbCanvas
                  state="LISTENING"
                  voiceState="LISTENING"
                  compact={true}
                  audioEnergy={0.42}
                  statusSubtext="TAP TO OPEN FULL VOICE STAGE"
                  onClick={() =>
                    openEdithOverlay(undefined, {
                      mode: 'voice',
                      preserveCurrentSession: true,
                    })
                  }
                />

                {/* Voice + Chat with EDITH Options (Single-line controls) */}
                <div className="mt-2.5 grid grid-cols-2 gap-2 w-full">
                  <button
                    type="button"
                    onClick={() =>
                      openEdithOverlay(undefined, {
                        mode: 'voice',
                        preserveCurrentSession: true,
                      })
                    }
                    data-testid="home-speak-to-edith-btn"
                    className="px-3 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95 whitespace-nowrap"
                  >
                    <Mic className="w-3.5 h-3.5 shrink-0" />
                    <span>Speak Now</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenChatFromHome}
                    data-testid="chat-with-edith-btn"
                    className="px-3 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-cyan-300 hover:from-sky-300 hover:to-cyan-200 text-slate-950 font-mono text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95 shadow-[0_0_16px_rgba(56,189,248,0.3)] whitespace-nowrap"
                  >
                    <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                    <span>Chat with EDITH</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* E.D.I.T.H. Portrait (shown strictly on explicit request or greeting trigger) */}
        {showPortrait && (
          <div className="mt-4 p-4 rounded-[24px] bg-[#FFFEFF] border border-[#E5DDF9] shadow-[0_6px_24px_rgba(120,87,222,0.12)] flex flex-col items-center text-center animate-fade-in relative">
            <button
              onClick={() => setShowPortrait(false)}
              className="absolute top-3 right-3 text-[11px] text-[#6E6A7C] hover:text-[#211F28] font-medium"
            >
              Close
            </button>
            <EdithPortrait compact={true} onDismiss={() => setShowPortrait(false)} />
            <p className="font-serif text-sm text-[#211F28] mt-2 italic">
              &ldquo;Observant and composed, Rishi. Your trajectory is on course.&rdquo;
            </p>
          </div>
        )}
      </section>

      {/* 1B. DAILY AFFIRMATION WIDGET & 3D SWIPEABLE CARD DECK OVERLAY */}
      <DailyAffirmationWidget />

      {/* 1C. COMPACT DAILY READINESS & CHECK-IN BAR (ZERO NEON GLOW) */}
      <SystemStatusBar
        masteryPercent={overallMasteryPercent || 72}
        hydrationPercent={waterProgressPct || 68}
      />

      {/* 2. PRIMARY ACTION ROW: CONTINUE LEARNING (7 COLS) + FOCUS SESSION TIMER (5 COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section aria-label="Continue Learning" className="lg:col-span-7 flex flex-col">
          <ContinueLearningCard
            title={currentTopic.title}
            subject={currentTopic.subject}
            commercePrerequisite={currentTopic.commercePrerequisite}
            accuracy={currentTopic.accuracy}
            topicIndex={activeTopicIndex % Math.max(1, syllabus.length)}
            totalTopics={syllabus.length}
            isMastered={currentTopic.status === 'mastered'}
            onContinue={() => setActiveTab('ai_academy')}
            onNextTopic={() =>
              setActiveTopicIndex((prev) => (prev + 1) % Math.max(1, syllabus.length))
            }
            onPrevTopic={() =>
              setActiveTopicIndex(
                (prev) => (prev - 1 + Math.max(1, syllabus.length)) % Math.max(1, syllabus.length)
              )
            }
            onBoostMastery={handleBoostTopicMastery}
          />
        </section>

        <section aria-label="Focus Drill" className="lg:col-span-5 flex flex-col">
          <FocusSessionPanel onSprintLogged={handleSprintLogged} />
        </section>
      </div>

      {/* 3. BALANCED 2-COLUMN BENTO ROW: WEEKLY FOCUS TREND (6 COLS) + TODAY'S MISSIONS (6 COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-6 flex flex-col">
          <WeeklyFocusTrendChart
            extraTodayMinutes={Math.max(0, totalFocusMinutesThisWeek - 420)}
            onSessionLogged={() => handleSprintLogged()}
          />
        </div>

        {/* Today's Missions in matching 6-Column Card */}
        <section
          aria-label="Today's Mission"
          className="lg:col-span-6 p-4 sm:p-5 rounded-[24px] bg-[#FFFEFF] border border-[#E5DDF9] shadow-[0_4px_18px_rgba(120,87,222,0.06)] flex flex-col justify-between gap-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider font-bold text-[#7857DE]">
                <Target className="w-3.5 h-3.5 text-[#7857DE]" />
                <span>DAILY EXECUTION CHECKLIST</span>
                <span className="text-[#A29DB1]" aria-hidden="true">·</span>
                <span
                  data-testid="missions-completion-counter"
                  className="text-[#047857] tabular-nums"
                >
                  {completedTasksCount}/{tasks.length} Completed (+45 XP)
                </span>
              </div>
              <h2 className="font-serif font-bold text-lg text-[#211F28] tracking-tight">
                Today&apos;s Missions
              </h2>
            </div>

            <button
              onClick={() => setActiveTab('study_planner')}
              className="text-xs font-semibold text-[#7857DE] hover:text-[#211F28] flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>Timetable</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Compact Inline Quick-Add Mission Bar */}
          <form
            onSubmit={handleAddQuickMission}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
          >
            <input
              type="text"
              value={quickMissionTitle}
              onChange={(e) => setQuickMissionTitle(e.target.value)}
              placeholder="Add study mission (e.g., Solve 15 Optics PYQs)..."
              aria-label="New mission title"
              data-testid="quick-add-mission-input"
              className="flex-1 px-3 py-1.5 rounded-xl bg-[#FAF8FF] border border-[#DFD6F7] text-xs text-[#211F28] placeholder-[#777382] focus:outline-none focus:border-[#7857DE]"
            />
            <div className="flex items-center gap-1.5 shrink-0">
              <select
                value={quickMissionSubject}
                onChange={(e) => setQuickMissionSubject(e.target.value as Subject)}
                aria-label="Mission subject"
                className="px-2 py-1.5 rounded-xl bg-[#FAF8FF] border border-[#DFD6F7] text-xs font-medium text-[#211F28]"
              >
                <option value="Mathematics">Math</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Biology">Biology</option>
                <option value="English">English</option>
                <option value="History & Polity">History</option>
                <option value="Geography & Current Affairs">Geography</option>
              </select>
              <button
                type="submit"
                data-testid="quick-add-mission-submit"
                className="px-3 py-1.5 rounded-xl bg-[#19171E] hover:bg-[#2D2A37] text-white text-xs font-semibold flex items-center gap-1 transition active:scale-95 whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#28C8E8]" />
                <span>Add</span>
              </button>
            </div>
          </form>

          {/* Compact 2-Column Mission List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {displayedTasks.slice(0, 4).map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => {
                  sounds.playSuccess();
                  toggleTask(task.id);
                }}
                data-testid={`mission-task-card-${task.id}`}
                className={`group text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                  task.completed
                    ? 'bg-[#FAF8FF] border-[#A7F3D0]'
                    : 'bg-[#FAF8FF]/60 hover:bg-[#FAF8FF] border-[#E5DDF9] hover:border-[#7857DE]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      task.completed
                        ? 'bg-[#10B981] border-[#10B981] text-white'
                        : 'border-[#D8CEF8] group-hover:border-[#7857DE] bg-white'
                    }`}
                  >
                    {task.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>

                  <div className="min-w-0">
                    <h4
                      className={`text-xs font-semibold truncate ${
                        task.completed ? 'line-through text-[#6E6A7C]' : 'text-[#211F28]'
                      }`}
                    >
                      {task.title}
                    </h4>
                    <div className="text-[10px] text-[#6E6A7C] flex items-center gap-1 font-medium tabular-nums">
                      <span>{task.scheduledTime}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#7857DE] truncate">{task.subject}</span>
                    </div>
                  </div>
                </div>

                <span
                  className={`text-[9px] font-mono font-bold uppercase shrink-0 ${
                    task.completed
                      ? 'text-[#059669]'
                      : task.priority === 'CRITICAL'
                      ? 'text-[#BE185D]'
                      : 'text-[#B45309]'
                  }`}
                >
                  {task.completed ? '+45XP' : task.priority}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* 3B. OFFICER RANK & 60-SECOND RAPID-FIRE BRAIN SPARK (COMPACT) */}
      <DailyMicroDrillCard
        rankSummary={rankSummary}
        solvedIds={retentionState.solvedMicroDrillIds}
        onSolveMicroDrill={handleSolveMicroDrill}
        onOpenPracticeLab={() => setActiveTab('practice_lab')}
      />

      {/* 4. DAILY COACHING NOTES · KNOWLEDGE CORE (COMPACT 3-CARD SINGLE ROW) */}
      <section
        aria-label="Daily Coaching Notes Knowledge Core"
        data-testid="home-knowledge-core-section"
        className="p-4 sm:p-5 rounded-[24px] bg-[#FFFEFF] border border-[#E5DDF9] shadow-[0_4px_18px_rgba(120,87,222,0.06)] space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#7857DE] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#7857DE]" />
              <span>KNOWLEDGE CORE · 3-LAYER STUDY KITS</span>
            </div>
            <h2 className="font-serif font-bold text-lg text-[#211F28] tracking-tight">
              Daily Coaching Notes
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              setIsCoachingUploadOpen(true);
            }}
            data-testid="home-upload-notes-btn"
            className="px-3.5 py-2 rounded-xl bg-[#7857DE] hover:bg-[#6646C8] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs transition active:scale-95 shrink-0 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Class Notes</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {coachingKits.slice(0, 3).map((kit) => (
            <button
              key={kit.id}
              type="button"
              onClick={() => {
                sounds.playClick();
                setActiveCoachingKitId(kit.id);
                setActiveTab('official_hq');
              }}
              data-testid={`home-coaching-kit-${kit.id}`}
              className="text-left p-3.5 rounded-2xl bg-[#FAF8FF] hover:bg-[#F3EFFF] border border-[#E5DDF9] hover:border-[#7857DE] transition flex flex-col justify-between gap-2 group cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono font-bold text-[#7857DE]">
                  <span className="truncate">{kit.classification.subject} · {kit.classification.chapter}</span>
                  <span className="text-[#059669] shrink-0">{kit.classification.confidenceLabel}</span>
                </div>
                <h3 className="text-xs font-bold text-[#211F28] group-hover:text-[#7857DE] transition-colors mt-1 line-clamp-1">
                  {kit.title}
                </h3>
              </div>
              <div className="flex items-center justify-between text-[10px] text-[#6E6A7C] pt-1.5 border-t border-[#EDE8FA]">
                <span>{kit.layerB.sections.length} sections · {kit.practiceQuestions.length} MCQs</span>
                <span className="font-semibold text-[#7857DE] flex items-center gap-0.5">
                  Open <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4B. DAILY HYDRATION & NUTRITION DIARY (Transferred from Iron Mind to Home Screen) */}
      <section
        aria-label="Daily Hydration and Nutrition"
        data-testid="home-daily-hydration-fuel"
        className="space-y-3"
      >
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Droplets className="w-4 h-4 text-[#0D9488]" />
            <h2 className="font-serif font-bold text-xl text-[#211F28] tracking-tight">
              Daily Hydration &amp; Fuel
            </h2>
          </div>
          <span className="text-[11px] font-mono font-semibold text-[#047857]">
            {totalWaterTodayMl} / {waterGoalMl} ml · {totalCaloriesToday} kcal
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Daily Hydration Tracker (5 cols) */}
          <div className="lg:col-span-5 p-5 rounded-[28px] bg-gradient-to-br from-[#FFFEFF] via-[#E6FFFA]/65 to-[#F3EFFF]/65 border border-[#EBE4FA] shadow-[0_6px_24px_rgba(185,164,245,0.14)] flex flex-col justify-between space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#047857]">
                  DAILY WATER INTAKE
                </span>
                <div className="text-xl font-mono font-extrabold text-[#211F28] mt-0.5">
                  {totalWaterTodayMl}{' '}
                  <span className="text-xs font-normal text-[#777382]">/ {waterGoalMl} ml</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingWaterGoal(!editingWaterGoal)}
                className="px-2.5 py-1 rounded-lg bg-white/90 border border-[#A7F3D0] text-[10px] font-mono font-bold text-[#047857] hover:bg-[#E6FFFA] transition"
              >
                Goal: {(waterGoalMl / 1000).toFixed(1)}L
              </button>
            </div>

            {editingWaterGoal && (
              <div className="p-2.5 rounded-xl bg-white/90 border border-[#A7F3D0] flex items-center gap-2">
                <input
                  type="number"
                  value={waterGoalMl}
                  onChange={(e) => setWaterGoalMl(Number(e.target.value))}
                  className="w-24 p-1.5 rounded-lg bg-[#FAF8FF] border border-[#D8CEF8] text-xs font-mono text-[#211F28]"
                />
                <button
                  type="button"
                  onClick={() => handleSaveGoal(waterGoalMl)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#19171E] text-white text-[11px] font-bold"
                >
                  Save
                </button>
              </div>
            )}

            {/* Progress Bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] font-mono text-[#6E6878]">
                <span>Hydration Target</span>
                <span className="font-bold text-[#047857]">{waterProgressPct}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-white/90 border border-[#A7F3D0] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-[#28C8E8] transition-all duration-300"
                  style={{ width: `${waterProgressPct}%` }}
                />
              </div>
            </div>

            {/* Quick Add Buttons */}
            <div className="grid grid-cols-4 gap-1.5">
              {[150, 250, 500].map((ml) => (
                <button
                  key={ml}
                  type="button"
                  onClick={() => handleQuickAddWater(ml)}
                  className="py-2 rounded-xl bg-white/90 hover:bg-[#E6FFFA] border border-[#A7F3D0] text-[#047857] font-mono font-bold text-xs transition shadow-2xs"
                >
                  +{ml}ml
                </button>
              ))}
              <button
                type="button"
                onClick={handleUndoLastWater}
                className="py-2 rounded-xl bg-white/90 hover:bg-[#F3EFFF] border border-[#D8CEF8] text-[#6E6878] text-[11px] font-medium flex items-center justify-center gap-1 transition"
                title="Undo last water entry"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Undo</span>
              </button>
            </div>

            {/* Custom ml input */}
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                placeholder="Custom ml (e.g. 350)"
                value={customWaterMl}
                onChange={(e) => setCustomWaterMl(e.target.value)}
                className="flex-1 px-3 py-1.5 rounded-xl bg-white/90 border border-[#D8CEF8] text-xs font-mono text-[#211F28]"
              />
              <button
                type="button"
                onClick={() => {
                  const v = Number(customWaterMl);
                  if (v > 0) {
                    handleQuickAddWater(v);
                    setCustomWaterMl('');
                  }
                }}
                className="px-3 py-1.5 rounded-xl bg-[#19171E] text-white text-xs font-bold hover:bg-black transition"
              >
                Add
              </button>
            </div>
          </div>

          {/* Right: Daily Meals & Macro Diary (7 cols) */}
          <div className="lg:col-span-7 p-5 rounded-[28px] bg-[#FFFEFF] border border-[#EBE4FA] shadow-[0_6px_24px_rgba(185,164,245,0.14)] flex flex-col justify-between space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#7857DE] flex items-center gap-1">
                  <Utensils className="w-3 h-3 text-[#7857DE]" />
                  <span>TODAY&apos;S MEALS &amp; MACROS</span>
                </span>
                <div className="text-xs text-[#6E6878] mt-0.5 font-mono">
                  <strong className="text-[#211F28]">{totalCaloriesToday} kcal</strong> ·{' '}
                  <strong className="text-[#047857]">{totalProteinToday}g Protein</strong> logged today
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddFoodForm(!showAddFoodForm)}
                className="px-3 py-1.5 rounded-xl bg-[#19171E] hover:bg-black text-white text-xs font-bold flex items-center gap-1 transition"
              >
                <Plus className="w-3.5 h-3.5 text-[#28C8E8]" />
                <span>Log Meal</span>
              </button>
            </div>

            {showAddFoodForm && (
              <form
                onSubmit={handleSubmitCustomFood}
                className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#D8CEF8] space-y-2.5 text-xs"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={mealTimeSlot}
                    onChange={(e) => setMealTimeSlot(e.target.value as ApexFoodDiaryEntry['mealTiming'])}
                    className="p-2 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-medium"
                  >
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Evening Snack">Evening Snack</option>
                    <option value="Dinner">Dinner</option>
                    <option value="Pre-Workout">Pre-Workout</option>
                    <option value="Post-Workout">Post-Workout</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Meal (e.g. Dal, Roti & Paneer)"
                    value={foodTitle}
                    onChange={(e) => setFoodTitle(e.target.value)}
                    className="p-2 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28]"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Portion (e.g. 1 Thali)"
                    value={foodPortion}
                    onChange={(e) => setFoodPortion(e.target.value)}
                    className="p-2 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Calories (kcal)"
                    value={foodCalories}
                    onChange={(e) => setFoodCalories(Number(e.target.value))}
                    className="p-1.5 rounded-lg bg-white border border-[#D8CEF8] font-mono text-[#211F28]"
                  />
                  <input
                    type="number"
                    placeholder="Protein (g)"
                    value={foodProtein}
                    onChange={(e) => setFoodProtein(Number(e.target.value))}
                    className="p-1.5 rounded-lg bg-white border border-[#D8CEF8] font-mono text-[#211F28]"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddFoodForm(false)}
                    className="px-3 py-1 rounded-lg bg-white border border-[#D8CEF8] text-[#6E6878]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 rounded-lg bg-[#7857DE] text-white font-bold"
                  >
                    Save Meal
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2 max-h-52 overflow-y-auto pr-1 custom-scrollbar">
              {todayFoodEntries.slice(0, 5).map((entry) => (
                <div
                  key={entry.id}
                  className="p-2.5 rounded-2xl bg-[#FAF8FF] border border-[#EBE4FA] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-[#F3EFFF] text-[#7857DE]">
                        {entry.mealTiming}
                      </span>
                      <span className="text-xs font-bold text-[#211F28] truncate">
                        {entry.title}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-[#6E6878] mt-0.5">
                      {entry.portionNote} · {entry.caloriesValue ?? 300} kcal ·{' '}
                      <strong className="text-[#047857]">{entry.proteinGrams ?? 12}g P</strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <select
                      value={entry.status}
                      onChange={(e) =>
                        handleUpdateFoodStatus(
                          entry.id,
                          e.target.value as ApexFoodDiaryEntry['status']
                        )
                      }
                      aria-label={`Status for ${entry.title}`}
                      className="px-2 py-1 rounded-lg bg-white border border-[#D8CEF8] text-[10px] font-mono text-[#211F28]"
                    >
                      <option value="eaten">Eaten</option>
                      <option value="substituted">Substituted</option>
                      <option value="skipped">Skipped</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDeleteFood(entry.id)}
                      className="p-1 text-[#777382] hover:text-[#BE185D]"
                      aria-label={`Delete ${entry.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5A. NDA SUBJECT MILESTONE TRACKER (RADIAL COCKPIT PROGRESS GAUGES) */}
      <NdaSubjectMilestoneTracker
        syllabus={syllabus}
        onOpenSubjectInHq={() => setActiveTab('official_hq')}
        onMilestoneLogged={() =>
          setRetentionState((prev) => ({
            ...prev,
            bonusXp: prev.bonusXp + 30,
          }))
        }
      />

      {/* 5. NDA SUBJECT CARDS (Horizontal Scrollable Collection like "My Books") */}
      <section aria-label="Syllabus Subjects" className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div>
            <h2 className="font-serif font-bold text-xl text-[#211F28] tracking-tight">
              NDA Syllabus Collections
            </h2>
            <p className="text-xs text-[#777382]">
              Illustrated modules tailored for Commerce background
            </p>
          </div>
          <button
            onClick={() => setActiveTab('official_hq')}
            className="text-xs font-semibold text-[#7857DE] hover:text-[#211F28] flex items-center gap-1 transition-colors"
          >
            <span>Library</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Horizontally scrollable row with hidden scrollbars */}
        <div className="flex items-stretch gap-3 overflow-x-auto pb-2 pt-1 -mx-3 px-3 sm:mx-0 sm:px-0 custom-scrollbar">
          {subjectsData.map((subj) => (
            <SubjectCard
              key={subj.name}
              subject={subj.name}
              topicCount={subj.count}
              masteredCount={subj.mastered}
              accuracy={subj.accuracy}
              onClick={() => {
                if (subj.primaryKitId) {
                  setActiveCoachingKitId(subj.primaryKitId);
                }
                setActiveTab('official_hq');
              }}
            />
          ))}
        </div>

        {/* Interactive Concept Simulation Switcher right on Home */}
        <div className="pt-2 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#6E6A7C] font-semibold">
              Interactive Concept Simulation Preview · Switch Subject:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                ['Biology', 'Physics', 'Chemistry', 'Mathematics', 'History & Polity'] as Subject[]
              ).map((subj) => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setHomeVisualizerSubject(subj);
                  }}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
                    homeVisualizerSubject === subj
                      ? 'bg-[#19171E] text-white shadow-xs'
                      : 'bg-[#FFFEFF] text-[#6E6A7C] hover:text-[#211F28] border border-[#DFD6F7]'
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>
          </div>
          <InteractiveSubjectVisualizer subject={homeVisualizerSubject} />
        </div>
      </section>

      {/* 6. GENUINE PROGRESS SUMMARY & INTERACTIVE MISSION TARGET LAUNCHERS */}
      <section aria-label="Progress Summary">
        <div className="p-5 rounded-[28px] bg-[#FFFEFF] border border-[#EBE4FA] shadow-[0_6px_24px_rgba(185,164,245,0.14)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#F3EFFF]">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#7857DE]" />
              <h3 className="font-serif font-bold text-base text-[#211F28]">
                Target Trajectory: NDA I 2027
              </h3>
            </div>
            <span className="text-[11px] font-mono text-[#777382] tabular-nums">
              {daysUntilExam} Days to Written Exam
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setActiveTab('practice_lab');
              }}
              data-testid="trajectory-card-target-score"
              className="p-3.5 rounded-2xl bg-[#F3EFFF] hover:bg-[#E9E2FF] border border-transparent hover:border-[#7857DE] transition text-left flex items-center justify-between gap-2 cursor-pointer"
            >
              <div>
                <span className="text-[10px] text-[#777382] uppercase font-bold tracking-wider block">
                  Target Score
                </span>
                <span className="font-serif font-bold text-xl text-[#211F28] tabular-nums">450+</span>
                <span className="text-[10px] text-[#7857DE] font-semibold block mt-0.5">
                  Take Mock Drill →
                </span>
              </div>
              <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0 -rotate-90">
                <circle cx="22" cy="22" r="17" fill="none" stroke="#DFD6F7" strokeWidth="4" />
                <circle
                  cx="22"
                  cy="22"
                  r="17"
                  fill="none"
                  stroke="#7857DE"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={106.8}
                  strokeDashoffset={106.8 * (1 - 0.76)}
                  className="transition-all duration-700"
                />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setActiveTab('official_hq');
              }}
              data-testid="trajectory-card-mastered"
              className="p-3.5 rounded-2xl bg-[#E6FFFA] hover:bg-[#CFF3E7] border border-transparent hover:border-[#059669] transition text-left flex items-center justify-between gap-2 cursor-pointer"
            >
              <div>
                <span className="text-[10px] text-[#047857] uppercase font-bold tracking-wider block">
                  Mastered Topics
                </span>
                <span className="font-serif font-bold text-xl text-[#047857] tabular-nums">
                  {totalMastered}/{totalTopics}
                </span>
                <span className="text-[10px] text-[#047857] font-semibold block mt-0.5 tabular-nums">
                  {overallMasteryPercent}% · Open HQ →
                </span>
              </div>
              <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0 -rotate-90">
                <circle cx="22" cy="22" r="17" fill="none" stroke="#A7F3D0" strokeWidth="4" />
                <circle
                  cx="22"
                  cy="22"
                  r="17"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={106.8}
                  strokeDashoffset={106.8 * (1 - Math.max(0.15, overallMasteryPercent / 100))}
                  className="transition-all duration-700"
                />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setActiveTab('ai_academy');
              }}
              data-testid="trajectory-card-weak-topics"
              className="p-3.5 rounded-2xl bg-[#FEF9C3] hover:bg-[#FEF08A] border border-transparent hover:border-[#D97706] transition text-left cursor-pointer"
            >
              <span className="text-[10px] text-[#854D0E] uppercase font-bold tracking-wider block">
                Weak Topics
              </span>
              <span className="font-serif font-bold text-xl text-[#854D0E] tabular-nums">
                {weakTopics.length}
              </span>
              <span className="text-[10px] text-[#854D0E] font-semibold block mt-0.5">
                Fix in Academy →
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setActiveTab('revision_vault');
              }}
              data-testid="trajectory-card-revision-due"
              className="p-3.5 rounded-2xl bg-[#FCE7F3] hover:bg-[#FBCFE8] border border-transparent hover:border-[#BE185D] transition text-left cursor-pointer"
            >
              <span className="text-[10px] text-[#9D174D] uppercase font-bold tracking-wider block">
                Revision Due
              </span>
              <span className="font-serif font-bold text-xl text-[#9D174D] tabular-nums">
                {revisionItems.filter((r) => r.status !== 'completed').length}
              </span>
              <span className="text-[10px] text-[#9D174D] font-semibold block mt-0.5">
                Open Mistake Vault →
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 7. QUICK INTEGRATION & MIGRATION HUB BANNER */}
      <section className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-[24px] bg-[#19171E] text-white">
        <div>
          <h4 className="font-serif font-bold text-sm text-white">
            NDA Knowledge Migration Engine
          </h4>
          <p className="text-[11px] text-[#A29DB1] mt-0.5">
            10 Study PDFs tracked as &quot;Awaiting file upload&quot; • Stable ID synchronization
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              sounds.playClick();
              setIsLibraryModalOpen(true);
            }}
            className="px-3 py-1.5 rounded-full bg-[#25232C] hover:bg-[#322F3B] text-xs text-[#28C8E8] transition-colors"
          >
            Study Library
          </button>
          <button
            onClick={() => {
              sounds.playClick();
              setIsNdaImportModalOpen(true);
            }}
            className="px-3 py-1.5 rounded-full bg-[#B9A4F5] hover:bg-white text-xs text-[#19171E] font-medium transition-colors"
          >
            Inspect Migration
          </button>
        </div>
      </section>

      <ConversationDrawer
        isOpen={isHomeHistoryOpen}
        onClose={() => setIsHomeHistoryOpen(false)}
      />
    </div>
  );
};
