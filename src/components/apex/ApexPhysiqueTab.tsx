import React, { useState, useEffect } from 'react';
import {
  Dumbbell,
  Play,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Award,
} from 'lucide-react';
import {
  APEX_EXERCISE_LIBRARY,
  APEX_WORKOUT_TEMPLATES,
  ApexWorkoutTemplate,
  ExerciseCategory,
} from '../../data/apexData';
import { ApexCalisthenicsLog, ApexSkillMilestone } from '../../types';
import { recommendExerciseProgression } from '../../utils/apexEngine';
import { sounds } from '../../data/initialData';
import { GymModel3D } from './GymModel3D';

interface ApexPhysiqueTabProps {
  calisthenicsLogs: ApexCalisthenicsLog[];
  onAddCalisthenicsLog: (log: Omit<ApexCalisthenicsLog, 'id' | 'date'>) => void;
  onDeleteCalisthenicsLog: (id: string) => void;
  milestones: ApexSkillMilestone[];
  onUpdateMilestone: (id: string, updates: Partial<ApexSkillMilestone>) => void;
  readinessDirective?: string;
}

export const ApexPhysiqueTab: React.FC<ApexPhysiqueTabProps> = ({
  calisthenicsLogs,
  onAddCalisthenicsLog,
  onDeleteCalisthenicsLog,
  milestones,
  onUpdateMilestone,
  readinessDirective,
}) => {
  // Category filter for Exercise Library
  const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory | 'All'>('All');
  const [expandedExerciseId, setExpandedExerciseId] = useState<string | null>('ex-strict-pullup');

  // Active Guided Workout Session state
  const [activeTemplate, setActiveTemplate] = useState<ApexWorkoutTemplate | null>(null);
  const [currentExIdx, setCurrentExIdx] = useState(0);
  const [currentSetNum, setCurrentSetNum] = useState(1);
  const [actualRepsInput, setActualRepsInput] = useState(10);
  const [sessionRpe, setSessionRpe] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [loggedSetsByEx, setLoggedSetsByEx] = useState<Record<number, number[]>>({});
  const [restSecondsLeft, setRestSecondsLeft] = useState(0);
  const [restTimerRunning, setRestTimerRunning] = useState(false);
  const [workoutStartedAtMs, setWorkoutStartedAtMs] = useState<number | null>(null);
  const [confirmAbandon, setConfirmAbandon] = useState(false);

  // Custom Workout Builder modal state
  const [showCustomBuilder, setShowCustomBuilder] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customCategory, setCustomCategory] = useState<ApexCalisthenicsLog['workoutType']>('push');
  const [customExercises, setCustomExercises] = useState<
    Array<{ exerciseId: string; name: string; sets: number; targetReps: number; restSeconds: number }>
  >([
    { exerciseId: 'ex-pushup-standard', name: 'Strict Military Push-Up', sets: 4, targetReps: 25, restSeconds: 60 },
    { exerciseId: 'ex-strict-pullup', name: 'Dead-Hang Overhand Pull-Up (Beam Standard)', sets: 4, targetReps: 10, restSeconds: 90 },
  ]);

  // Rest countdown timer effect
  useEffect(() => {
    if (!restTimerRunning || restSecondsLeft <= 0) {
      if (restTimerRunning && restSecondsLeft <= 0) {
        sounds.playCompleteChime();
        setRestTimerRunning(false);
      }
      return;
    }
    const timer = setInterval(() => {
      setRestSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [restTimerRunning, restSecondsLeft]);

  const startGuidedWorkout = (tpl: ApexWorkoutTemplate) => {
    sounds.playClick();
    setActiveTemplate(tpl);
    setCurrentExIdx(0);
    setCurrentSetNum(1);
    setActualRepsInput(tpl.exercises[0]?.targetReps || 10);
    setLoggedSetsByEx({});
    setRestSecondsLeft(0);
    setRestTimerRunning(false);
    setWorkoutStartedAtMs(Date.now());
    setConfirmAbandon(false);
  };

  const handleLogCurrentSet = () => {
    if (!activeTemplate) return;
    sounds.playSuccess();
    const curEx = activeTemplate.exercises[currentExIdx];
    const existing = loggedSetsByEx[currentExIdx] || [];
    const updatedForEx = [...existing, actualRepsInput];
    setLoggedSetsByEx((prev) => ({
      ...prev,
      [currentExIdx]: updatedForEx,
    }));

    if (currentSetNum < curEx.sets) {
      setCurrentSetNum((prev) => prev + 1);
      setRestSecondsLeft(curEx.restSeconds);
      setRestTimerRunning(true);
    } else if (currentExIdx < activeTemplate.exercises.length - 1) {
      const nextIdx = currentExIdx + 1;
      setCurrentExIdx(nextIdx);
      setCurrentSetNum(1);
      setActualRepsInput(activeTemplate.exercises[nextIdx].targetReps);
      setRestSecondsLeft(curEx.restSeconds);
      setRestTimerRunning(true);
    } else {
      // Final set of final exercise completed
      setRestSecondsLeft(0);
      setRestTimerRunning(false);
    }
  };

  const handleFinishAndSaveActiveWorkout = () => {
    if (!activeTemplate) return;
    sounds.playCompleteChime();
    const elapsedMins = workoutStartedAtMs
      ? Math.max(10, Math.round((Date.now() - workoutStartedAtMs) / 60000))
      : activeTemplate.estimatedMinutes;

    const exercisesSummary = activeTemplate.exercises.map((ex, idx) => {
      const loggedReps = loggedSetsByEx[idx] || [ex.targetReps];
      const avgReps = Math.round(loggedReps.reduce((a, b) => a + b, 0) / loggedReps.length);
      return {
        name: ex.name,
        sets: loggedReps.length,
        reps: avgReps,
        restSeconds: ex.restSeconds,
        notes: `Logged sets: [${loggedReps.join(', ')}]`,
      };
    });

    const mappedType: ApexCalisthenicsLog['workoutType'] =
      activeTemplate.category === 'Pull'
        ? 'pull'
        : activeTemplate.category === 'Legs' || activeTemplate.category === 'Core'
        ? 'legs_core'
        : activeTemplate.category === 'Skill Progressions'
        ? 'skills'
        : 'push';

    onAddCalisthenicsLog({
      workoutType: mappedType,
      title: activeTemplate.title,
      exercises: exercisesSummary,
      perceivedExertion: sessionRpe,
      durationMinutes: elapsedMins,
      recoveryNotes: `Completed via Active Guided Workout Mode (RPE ${sessionRpe}/5).`,
    });

    setActiveTemplate(null);
  };

  const filteredExercises = APEX_EXERCISE_LIBRARY.filter(
    (ex) => selectedCategory === 'All' || ex.category === selectedCategory
  );

  return (
    <div className="space-y-6">
      {/* 1. ACTIVE GUIDED WORKOUT PLAYER (IF ACTIVE) OR WORKOUT LAUNCHER */}
      {activeTemplate ? (
        <div className="rounded-[30px] bg-gradient-to-br from-[#F3EFFF]/95 via-white/90 to-[#E6FFFA]/90 backdrop-blur-2xl border-2 border-[#C4B5FD] p-5 sm:p-6 space-y-5 shadow-[0_16px_44px_rgba(140,120,230,0.25)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0F0] pb-4">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#7857DE]">
                ACTIVE WORKOUT SESSION · EXERCISE {currentExIdx + 1} OF {activeTemplate.exercises.length}
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#211F28] mt-0.5">{activeTemplate.title}</h2>
            </div>

            <div className="flex items-center gap-2">
              {!confirmAbandon ? (
                <button
                  type="button"
                  onClick={() => setConfirmAbandon(true)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-100 border border-rose-300 text-rose-700 text-xs font-bold"
                >
                  Abandon Session
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTemplate(null);
                    setConfirmAbandon(false);
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
                >
                  Confirm Abandon?
                </button>
              )}
              <button
                type="button"
                onClick={handleFinishAndSaveActiveWorkout}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#047857] hover:bg-[#065f46] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Complete & Save Workout</span>
              </button>
            </div>
          </div>

          {/* Current Exercise Focus Card & Rest Countdown */}
          {(() => {
            const currentEx = activeTemplate.exercises[currentExIdx];
            const guide = APEX_EXERCISE_LIBRARY.find((g) => g.id === currentEx.exerciseId);
            const loggedForCurrent = loggedSetsByEx[currentExIdx] || [];
            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                <div className="lg:col-span-7 p-5 rounded-2xl bg-white/85 border border-[#D8CEF8] space-y-4 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-mono font-bold text-[#7857DE]">
                        SET {currentSetNum} OF {currentEx.sets} · TARGET {currentEx.targetReps} REPS
                      </span>
                      <h3 className="text-lg sm:text-xl font-extrabold text-[#211F28] mt-1">{currentEx.name}</h3>
                      {guide && (
                        <p className="text-xs text-[#6E6878] mt-1">{guide.startingPosition}</p>
                      )}
                    </div>
                    {guide && <GymModel3D pose={guide.poseSilhouette} />}
                  </div>

                  {/* Actual Reps Input + Log Set Action */}
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <div className="flex items-center gap-2 bg-[#F3EFFF] p-2 rounded-xl border border-[#D8CEF8]">
                      <span className="text-xs font-bold text-[#211F28] pl-2">Actual Reps:</span>
                      <button
                        type="button"
                        onClick={() => setActualRepsInput((r) => Math.max(1, r - 1))}
                        className="w-9 h-9 rounded-lg bg-white text-[#211F28] border border-[#D8CEF8] font-bold shadow-xs"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min={0}
                        max={200}
                        value={actualRepsInput}
                        onChange={(e) => setActualRepsInput(Number(e.target.value))}
                        className="w-14 text-center font-mono font-extrabold text-lg text-[#7857DE] bg-transparent focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setActualRepsInput((r) => r + 1)}
                        className="w-9 h-9 rounded-lg bg-white text-[#211F28] border border-[#D8CEF8] font-bold shadow-xs"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleLogCurrentSet}
                      className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-[#19171E] hover:bg-[#2E2A38] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#A7F3D0]" />
                      <span>Log Set {currentSetNum} & Start {currentEx.restSeconds}s Rest</span>
                    </button>
                  </div>

                  {loggedForCurrent.length > 0 && (
                    <div className="text-xs font-mono font-bold text-[#047857]">
                      Completed sets for this exercise: {loggedForCurrent.map((r, i) => `Set ${i + 1}: ${r} reps`).join(' · ')}
                    </div>
                  )}
                </div>

                {/* Clean White Contrast Workout Timer Sheet */}
                <div className="lg:col-span-5 p-5 rounded-[28px] bg-white/95 border border-white text-[#14121D] flex flex-col justify-between space-y-4 shadow-[0_12px_32px_rgba(140,120,230,0.18)]">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#6E6878]">
                      INTER-SET RECOVERY HUD
                    </span>
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#C8B6FF]/40">
                      {Array.from({ length: currentEx.sets }).map((_, sIdx) => (
                        <span
                          key={sIdx}
                          className={`w-2.5 h-2.5 rounded-full ${
                            sIdx < loggedForCurrent.length
                              ? 'bg-[#6D28D9]'
                              : sIdx === loggedForCurrent.length
                              ? 'bg-[#14121D] animate-pulse'
                              : 'bg-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 items-center text-center py-2">
                    <div>
                      <div className="text-[11px] text-[#6E6878] font-semibold">Target</div>
                      <div className="text-base font-mono font-extrabold text-[#14121D]">
                        {currentEx.targetReps} reps
                      </div>
                    </div>
                    <div>
                      <div className="text-3xl sm:text-4xl font-mono font-extrabold text-[#14121D] tabular-nums">
                        {String(Math.floor(restSecondsLeft / 60)).padStart(2, '0')}:
                        {String(restSecondsLeft % 60).padStart(2, '0')}
                      </div>
                      <div className="text-[10px] font-mono uppercase text-[#6E6878]">Rest Timer</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#6E6878] font-semibold">Set</div>
                      <div className="text-base font-mono font-extrabold text-[#14121D]">
                        {currentSetNum}/{currentEx.sets}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRestTimerRunning(!restTimerRunning)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#14121D] text-white text-xs font-bold"
                    >
                      {restTimerRunning ? 'Pause' : 'Start Rest'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRestSecondsLeft((s) => s + 15);
                        setRestTimerRunning(true);
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#C8B6FF] text-[#14121D] text-xs font-mono font-extrabold"
                    >
                      +15s
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRestSecondsLeft(0);
                        setRestTimerRunning(false);
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-slate-200 text-slate-700 text-xs font-semibold"
                    >
                      Skip
                    </button>
                  </div>

                  <div className="w-full pt-2.5 border-t border-slate-200 flex items-center justify-between text-xs font-bold">
                    <button
                      type="button"
                      disabled={currentExIdx === 0}
                      onClick={() => {
                        const prev = Math.max(0, currentExIdx - 1);
                        setCurrentExIdx(prev);
                        setCurrentSetNum(1);
                        setActualRepsInput(activeTemplate.exercises[prev].targetReps);
                      }}
                      className="text-slate-500 hover:text-[#14121D] disabled:opacity-40"
                    >
                      ← Prev Exercise
                    </button>
                    <button
                      type="button"
                      disabled={currentExIdx >= activeTemplate.exercises.length - 1}
                      onClick={() => {
                        const next = Math.min(activeTemplate.exercises.length - 1, currentExIdx + 1);
                        setCurrentExIdx(next);
                        setCurrentSetNum(1);
                        setActualRepsInput(activeTemplate.exercises[next].targetReps);
                      }}
                      className="text-[#6D28D9] hover:underline disabled:opacity-40"
                    >
                      Next Exercise →
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      ) : (
        /* WORKOUT TEMPLATES & CUSTOM BUILDER LAUNCHER */
        <div className="rounded-[30px] bg-white/80 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 space-y-4 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#7857DE]">
                <Dumbbell className="w-3.5 h-3.5" />
                <span>OPERATION PHYSIQUE · GUIDED CALISTHENICS SYSTEM</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#211F28] mt-1">
                Start Guided Workout or Build Custom Session
              </h2>
              {readinessDirective && (
                <p className="text-xs text-[#047857] mt-1 font-medium">
                  Today’s Readiness Directive: <strong>{readinessDirective}</strong>
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowCustomBuilder(!showCustomBuilder)}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#F3EFFF] hover:bg-[#E8DFFF] border border-[#D8CEF8] text-xs font-bold text-[#211F28] flex items-center gap-1.5 self-start sm:self-center shadow-xs"
            >
              <Plus className="w-4 h-4 text-[#7857DE]" />
              <span>Custom Workout Builder</span>
            </button>
          </div>

          {showCustomBuilder && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!customTitle.trim()) return;
                startGuidedWorkout({
                  id: `custom-${Date.now()}`,
                  title: customTitle.trim(),
                  category: 'Custom',
                  subtitle: 'User-configured custom calisthenics routine',
                  estimatedMinutes: customExercises.length * 10,
                  difficulty: 'Intermediate',
                  exercises: customExercises,
                });
                setShowCustomBuilder(false);
              }}
              className="p-4 rounded-2xl bg-[#F3EFFF]/90 border border-[#D8CEF8] space-y-3 text-xs"
            >
              <div className="font-bold text-[#211F28] text-sm">Build Custom Guided Workout</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Workout title (e.g. Evening Pull & Core Focus)"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] placeholder:text-[#6E6878]"
                  required
                />
                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value as any)}
                  className="p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28]"
                >
                  <option value="push">Push (Chest / Shoulders / Triceps)</option>
                  <option value="pull">Pull (Lats / Beam Pull-ups / Grip)</option>
                  <option value="legs_core">Legs & Core Compression</option>
                  <option value="skills">Calisthenics Skills</option>
                </select>
              </div>
              <div className="space-y-2">
                {customExercises.map((ex, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <select
                      value={ex.exerciseId}
                      onChange={(e) => {
                        const found = APEX_EXERCISE_LIBRARY.find((g) => g.id === e.target.value);
                        if (!found) return;
                        setCustomExercises((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? {
                                  exerciseId: found.id,
                                  name: found.name,
                                  sets: found.recommendedSets,
                                  targetReps: found.defaultTargetReps,
                                  restSeconds: found.recommendedRestSeconds,
                                }
                              : item
                          )
                        );
                      }}
                      className="col-span-6 p-2 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28]"
                    >
                      {APEX_EXERCISE_LIBRARY.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={ex.sets}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setCustomExercises((prev) => prev.map((item, i) => (i === idx ? { ...item, sets: val } : item)));
                      }}
                      className="col-span-2 p-2 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] text-center font-mono"
                      title="Sets"
                    />
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={ex.targetReps}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setCustomExercises((prev) => prev.map((item, i) => (i === idx ? { ...item, targetReps: val } : item)));
                      }}
                      className="col-span-2 p-2 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] text-center font-mono"
                      title="Target Reps"
                    />
                    <button
                      type="button"
                      onClick={() => setCustomExercises((prev) => prev.filter((_, i) => i !== idx))}
                      className="col-span-2 text-[#6E6878] hover:text-rose-600 flex justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setCustomExercises((prev) => [
                      ...prev,
                      {
                        exerciseId: 'ex-australian-row',
                        name: 'Australian Inverted Row (Horizontal Pull)',
                        sets: 4,
                        targetReps: 15,
                        restSeconds: 60,
                      },
                    ])
                  }
                  className="text-[#7857DE] font-bold hover:underline"
                >
                  + Add Exercise Row
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[#19171E] text-white font-bold shadow-sm"
                >
                  Launch Custom Guided Workout
                </button>
              </div>
            </form>
          )}

          {/* Pre-Built Aesthetic & Rally Templates */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {APEX_WORKOUT_TEMPLATES.map((tpl, idx) => {
              const cardTints = [
                'bg-gradient-to-br from-[#F3EFFF]/90 to-white/95 border-[#D8CEF8]',
                'bg-gradient-to-br from-[#E6FFFA]/90 to-white/95 border-[#A7F3D0]',
                'bg-gradient-to-br from-[#FEF9C3]/80 to-white/95 border-[#FDE047]',
              ];
              return (
                <div
                  key={tpl.id}
                  className={`p-4 rounded-2xl border flex flex-col justify-between space-y-4 shadow-xs ${cardTints[idx % cardTints.length]}`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-mono font-bold text-[#7857DE]">
                      <span>{tpl.category.toUpperCase()}</span>
                      <span>~{tpl.estimatedMinutes} MIN</span>
                    </div>
                    <h3 className="text-base font-extrabold text-[#211F28] mt-1">{tpl.title}</h3>
                    <p className="text-xs text-[#6E6878] mt-1">{tpl.subtitle}</p>
                    <ul className="mt-3 space-y-1 text-xs text-[#3F3B4B]">
                      {tpl.exercises.map((e) => (
                        <li key={e.exerciseId} className="flex items-center justify-between font-mono text-[11px]">
                          <span className="truncate pr-2">• {e.name}</span>
                          <span className="text-[#047857] font-bold shrink-0">{e.sets}×{e.targetReps}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => startGuidedWorkout(tpl)}
                    className="w-full min-h-[44px] py-2.5 rounded-xl bg-[#19171E] hover:bg-[#2E2A38] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition"
                  >
                    <Play className="w-4 h-4 fill-current text-[#A7F3D0]" />
                    <span>Start Active Workout</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. INTERACTIVE CALISTHENICS MILESTONES & PROGRESSIONS */}
      <div className="rounded-[30px] bg-white/80 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 space-y-4 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#211F28] flex items-center gap-2">
              <Award className="w-4 h-4 text-[#7857DE]" /> Calisthenics Strength & Skill Progression Ladder
            </h3>
            <p className="text-xs text-[#6E6878]">
              Adjust your verified max reps or hold seconds as you hit new personal records.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-[#047857] bg-[#E6FFFA] px-2.5 py-1 rounded-full border border-[#A7F3D0]">
            {milestones.filter((m) => m.currentReps >= m.targetReps).length}/{milestones.length} Target Hit
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {milestones.map((ms) => {
            const pct = Math.min(100, Math.round((ms.currentReps / Math.max(1, ms.targetReps)) * 100));
            return (
              <div key={ms.id} className="p-4 rounded-2xl bg-[#F3EFFF]/75 border border-[#D8CEF8] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-[#211F28]">{ms.title}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateMilestone(ms.id, {
                          currentReps: Math.max(0, ms.currentReps - 1),
                          achieved: ms.currentReps - 1 >= ms.targetReps,
                        })
                      }
                      className="w-7 h-7 rounded-lg bg-white border border-[#D8CEF8] text-[#211F28] font-mono font-bold text-xs shadow-2xs"
                    >
                      -
                    </button>
                    <span className="font-mono font-extrabold text-sm text-[#7857DE] px-1 tabular-nums">
                      {ms.currentReps} / {ms.targetReps}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateMilestone(ms.id, {
                          currentReps: ms.currentReps + 1,
                          achieved: ms.currentReps + 1 >= ms.targetReps,
                        })
                      }
                      className="w-7 h-7 rounded-lg bg-white border border-[#D8CEF8] text-[#211F28] font-mono font-bold text-xs shadow-2xs"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="flex justify-between text-[11px] text-[#6E6878]">
                  <span>Current: {ms.currentLevel}</span>
                  <span>Goal: {ms.targetLevel}</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white overflow-hidden border border-[#D8CEF8]">
                  <div
                    className="h-full bg-gradient-to-r from-[#7857DE] to-[#10B981] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. STRUCTURED EXERCISE LIBRARY & 3D ANATOMICAL FORM INSTRUCTION CARDS */}
      <div className="rounded-[30px] bg-white/80 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 space-y-4 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#211F28]">
              Exercise Form Library & Regression/Progression Guide
            </h3>
            <p className="text-xs text-[#6E6878]">
              Step-by-step execution, breathing cadence, common rally disqualifications, and joint safety.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Push', 'Pull', 'Legs', 'Core', 'Mobility / Flexibility'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  selectedCategory === cat
                    ? 'bg-[#19171E] text-white shadow-sm'
                    : 'bg-[#F3EFFF] text-[#6E6878] hover:text-[#211F28] border border-[#D8CEF8]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredExercises.map((ex) => {
            const isOpen = expandedExerciseId === ex.id;
            return (
              <div
                key={ex.id}
                className="rounded-2xl bg-gradient-to-r from-[#F3EFFF]/65 via-white/90 to-[#E6FFFA]/60 border border-[#D8CEF8] overflow-hidden transition shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setExpandedExerciseId(isOpen ? null : ex.id)}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-white/60 transition"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <GymModel3D pose={ex.poseSilhouette} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm sm:text-base font-extrabold text-[#211F28]">{ex.name}</span>
                        <span className="text-[11px] font-mono font-bold text-[#7857DE] bg-[#F3EFFF] px-2 py-0.5 rounded-full border border-[#D8CEF8]">
                          {ex.category} · {ex.difficulty}
                        </span>
                      </div>
                      <div className="text-xs text-[#6E6878] mt-1">
                        Primary: {ex.primaryMuscles.join(', ')} · {ex.recommendedSets} sets × {ex.recommendedRepsOrHold}
                      </div>
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-[#6E6878] shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#6E6878] shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-4 pb-5 pt-2 border-t border-[#E5E0F0] space-y-3 text-xs text-[#3F3B4B] bg-white/70">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-xl bg-[#F3EFFF]/60 border border-[#D8CEF8] space-y-1.5">
                        <div className="font-extrabold text-[#211F28]">Starting Position</div>
                        <p>{ex.startingPosition}</p>
                        <div className="font-extrabold text-[#211F28] pt-1">Movement Execution Steps</div>
                        <ol className="list-decimal list-inside space-y-1 text-[#3F3B4B]">
                          {ex.movementSteps.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ol>
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#E6FFFA]/60 border border-[#A7F3D0] space-y-2">
                        <div>
                          <span className="font-extrabold text-[#7857DE]">Breathing Cadence: </span>
                          <span>{ex.breathingPattern}</span>
                        </div>
                        <div>
                          <span className="font-extrabold text-[#047857]">Easier Regression: </span>
                          <span>{ex.regression}</span>
                        </div>
                        <div>
                          <span className="font-extrabold text-[#4F46E5]">Harder Progression: </span>
                          <span>{ex.progression}</span>
                        </div>
                        <div>
                          <span className="font-extrabold text-amber-800">Common Form Errors to Avoid: </span>
                          <ul className="list-disc list-inside text-[#3F3B4B] mt-0.5">
                            {ex.commonFormErrors.map((err, i) => (
                              <li key={i}>{err}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#FEF9C3]/85 border border-[#FDE047] text-[#713F12] text-[11px]">
                          <strong>Safety & Rally Note:</strong> {ex.safetyNote}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. COMPLETED WORKOUT LOGS & OVERLOAD EVALUATION */}
      <div className="rounded-[30px] bg-white/80 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 space-y-3 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-[#211F28]">Logged Calisthenics Sessions & Progressive Overload</h3>
          <span className="text-xs font-mono font-bold text-[#6E6878]">{calisthenicsLogs.length} Sessions</span>
        </div>

        <div className="space-y-2.5">
          {calisthenicsLogs.map((log) => {
            const firstEx = log.exercises[0];
            const overload = firstEx
              ? recommendExerciseProgression(firstEx.sets, 4, firstEx.reps, 12, log.perceivedExertion)
              : null;
            return (
              <div
                key={log.id}
                className="p-4 rounded-2xl bg-[#F3EFFF]/65 border border-[#D8CEF8] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-extrabold text-[#211F28]">{log.title}</span>
                    <span className="font-mono text-[#6E6878]">· {log.date} · {log.durationMinutes}m</span>
                    {overload && (
                      <span className="font-mono font-bold text-[11px] text-[#047857] bg-[#E6FFFA] border border-[#A7F3D0] px-2 py-0.5 rounded-md">
                        {overload.badge}
                      </span>
                    )}
                  </div>
                  <div className="text-[#3F3B4B] flex flex-wrap gap-3">
                    {log.exercises.map((ex, i) => (
                      <span key={i} className="font-mono text-[11px]">
                        {ex.name}: <strong>{ex.sets}×{ex.reps}</strong>
                      </span>
                    ))}
                  </div>
                  {overload && <p className="text-[11px] text-[#6E6878]">{overload.explanation}</p>}
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteCalisthenicsLog(log.id)}
                  className="self-end sm:self-center min-h-[40px] min-w-[40px] flex items-center justify-center text-[#6E6878] hover:text-rose-600"
                  title="Delete workout log"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
