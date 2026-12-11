import React, { useState, useEffect, useMemo } from 'react';
import { useOfficer } from '../../context/OfficerContext';
import { EdithCore } from '../EdithCore';
import { sounds } from '../../data/initialData';
import {
  HeartPulse,
  Moon,
  Smile,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  calculateDailyReadiness,
  ReadinessInput,
} from '../../utils/apexEngine';
import {
  INITIAL_APEX_DAILY_CHECKINS,
  ApexDailyCheckinRecord,
} from '../../data/apexData';

type IronMindSection = 'readiness' | 'sleep' | 'mindset';

export const OperationIronMindView: React.FC = () => {
  const {
    ironMindSleepLogs,
    addIronMindSleepLog,
    deleteIronMindSleepLog,
    addIronMindRecoveryLog,
    ironMindMoodLogs,
    addIronMindMoodLog,
    deleteIronMindMoodLog,
    ironMindHabits,
    toggleIronMindHabit,
  } = useOfficer();

  const [activeTabSection, setActiveTabSection] = useState<IronMindSection>('readiness');

  // Persistent Daily Readiness Check-Ins
  const [checkins, setCheckins] = useState<ApexDailyCheckinRecord[]>(() => {
    const s = localStorage.getItem('officer_apex_daily_checkins');
    if (s) {
      try {
        return JSON.parse(s);
      } catch {
        return INITIAL_APEX_DAILY_CHECKINS;
      }
    }
    return INITIAL_APEX_DAILY_CHECKINS;
  });

  useEffect(() => {
    localStorage.setItem('officer_apex_daily_checkins', JSON.stringify(checkins));
  }, [checkins]);

  const todayIso = new Date().toISOString().slice(0, 10);
  const todayCheckin = useMemo(
    () => checkins.find((c) => c.date === todayIso) || checkins[0] || null,
    [checkins, todayIso]
  );

  const todayEvaluation = useMemo(
    () => calculateDailyReadiness(todayCheckin),
    [todayCheckin]
  );

  // 45-second Quick Readiness Check-In state
  const [showCheckinForm, setShowCheckinForm] = useState(false);
  const [chkSleep, setChkSleep] = useState<number>(todayCheckin?.sleepHours ?? 7.5);
  const [chkQuality, setChkQuality] = useState<1 | 2 | 3 | 4 | 5>(todayCheckin?.sleepQuality ?? 4);
  const [chkSoreness, setChkSoreness] = useState<1 | 2 | 3 | 4 | 5>(todayCheckin?.muscleSoreness ?? 2);
  const [chkEnergy, setChkEnergy] = useState<1 | 2 | 3 | 4 | 5>(todayCheckin?.energyLevel ?? 4);
  const [chkAcademyDone, setChkAcademyDone] = useState<boolean>(todayCheckin?.completedAcademyToday ?? false);

  // Sleep entry form state
  const [showSleepForm, setShowSleepForm] = useState(false);
  const [sleepHours, setSleepHours] = useState<number>(7.5);
  const [bedTime, setBedTime] = useState<string>('22:45');
  const [wakeTime, setWakeTime] = useState<string>('06:15');
  const [sleepQuality, setSleepQuality] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [sleepNotes, setSleepNotes] = useState<string>('');

  // Mood/Energy entry form state
  const [showMoodForm, setShowMoodForm] = useState(false);
  const [moodState, setMoodState] = useState<'calm' | 'focused' | 'fatigued' | 'anxious' | 'motivated' | 'neutral'>('focused');
  const [stressLevel, setStressLevel] = useState<1 | 2 | 3 | 4 | 5>(2);
  const [moodJournal, setMoodJournal] = useState('');

  const avgSleepHours = ironMindSleepLogs.length > 0
    ? (ironMindSleepLogs.reduce((acc, s) => acc + s.hoursSlept, 0) / ironMindSleepLogs.length).toFixed(1)
    : '7.5';

  const completedHabits = ironMindHabits.filter((h) => h.completed).length;

  const handleSaveQuickCheckin = (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playSuccess();
    const input: ReadinessInput = {
      sleepHours: chkSleep,
      sleepQuality: chkQuality,
      muscleSoreness: chkSoreness,
      soreAreas: chkSoreness >= 3 ? ['Calves', 'Shoulders'] : [],
      fatigueLevel: Math.max(1, Math.min(5, 6 - chkEnergy)) as 1 | 2 | 3 | 4 | 5,
      energyLevel: chkEnergy,
      motivationLevel: chkEnergy,
      hydrationYesterdayResult: 'met',
      moodState: 'focused',
      painOrIllnessWarning: 'none',
      completedAcademyToday: chkAcademyDone,
    };
    const evalResult = calculateDailyReadiness(input);
    const record: ApexDailyCheckinRecord = {
      ...input,
      id: `chk-${Date.now()}`,
      date: todayIso,
      timestamp: new Date().toISOString(),
      readinessScore: evalResult.score ?? 80,
      directive: evalResult.directive,
    };
    setCheckins((prev) => [record, ...prev.filter((c) => c.date !== todayIso)]);
    addIronMindRecoveryLog({
      overallScore: Math.max(1, Math.min(5, Math.round((evalResult.score ?? 80) / 20))) as 1 | 2 | 3 | 4 | 5,
      soreMuscles: input.soreAreas,
      fatigueRating: input.fatigueLevel,
      notes: `${evalResult.directive} — ${evalResult.reason}`,
    });
    setShowCheckinForm(false);
  };

  const handleSaveSleep = (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playSuccess();
    addIronMindSleepLog({
      date: todayIso,
      hoursSlept: Number(sleepHours),
      bedTime,
      wakeTime,
      qualityRating: sleepQuality,
      restfulness: sleepQuality >= 4 ? 'well_rested' : 'somewhat_rested',
      notes: sleepNotes.trim() || undefined,
    });
    setSleepNotes('');
    setShowSleepForm(false);
  };

  const handleSaveMood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!moodJournal.trim()) return;
    sounds.playSuccess();
    addIronMindMoodLog({
      moodState,
      stressLevel,
      journalText: moodJournal.trim(),
    });
    setMoodJournal('');
    setShowMoodForm(false);
  };

  return (
    <div className="space-y-6 pb-32 animate-fade-in text-[#211F28] max-w-6xl mx-auto px-2 sm:px-4">
      {/* 1. LIQUID GLASS COLLAGE HEADER — IRON MIND */}
      <header className="relative overflow-hidden rounded-[32px] bg-white/75 backdrop-blur-2xl border border-white/90 p-6 shadow-[0_14px_40px_rgba(185,164,245,0.25)]">
        {/* Liquid Glass Pastel Collage Blobs */}
        <div className="pointer-events-none absolute -top-12 -left-10 w-56 h-56 rounded-full bg-[#CFF3E7]/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 right-12 w-64 h-64 rounded-full bg-[#B9A4F5]/40 blur-3xl" />
        <div className="pointer-events-none absolute top-4 right-1/3 w-40 h-40 rounded-full bg-[#F5B5DF]/35 blur-2xl" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="shrink-0">
              <EdithCore size="sm" interactive={false} />
            </div>
            <div>
              <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[#7857DE]">
                <span className="w-2 h-2 rounded-full bg-[#10B981] shadow-[0_0_8px_#10b981]" />
                <span>OPERATION IRON MIND · RECOVERY, SLEEP &amp; MINDSET</span>
              </div>
              <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#211F28] tracking-tight mt-1">
                Recovery, Sleep &amp; Composure Studio
              </h1>
              <p className="text-xs sm:text-sm text-[#6E6878] mt-1">
                Daily readiness scoring, sleep restoration, circadian discipline, and psychological composure.
              </p>
            </div>
          </div>

          {/* Clean 3-Tab Segmented Bar (Readiness, Sleep, Mindset) */}
          <nav
            aria-label="Operation Iron Mind Sections"
            className="w-full md:w-auto grid grid-cols-3 gap-1 p-1.5 rounded-2xl bg-[#F3EFFF]/90 backdrop-blur-xl border border-[#D8CEF8] self-stretch md:self-center shrink-0 shadow-inner"
          >
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setActiveTabSection('readiness');
              }}
              className={`min-w-0 px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                activeTabSection === 'readiness'
                  ? 'bg-[#19171E] text-white shadow-md'
                  : 'text-[#6E6878] hover:text-[#211F28] hover:bg-white/60'
              }`}
            >
              <HeartPulse className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
              <span className="truncate">Readiness</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setActiveTabSection('sleep');
              }}
              className={`min-w-0 px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                activeTabSection === 'sleep'
                  ? 'bg-[#19171E] text-white shadow-md'
                  : 'text-[#6E6878] hover:text-[#211F28] hover:bg-white/60'
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-[#B9A4F5] shrink-0" />
              <span className="truncate">Sleep</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setActiveTabSection('mindset');
              }}
              className={`min-w-0 px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                activeTabSection === 'mindset'
                  ? 'bg-[#19171E] text-white shadow-md'
                  : 'text-[#6E6878] hover:text-[#211F28] hover:bg-white/60'
              }`}
            >
              <Smile className="w-3.5 h-3.5 text-[#F5B5DF] shrink-0" />
              <span className="truncate">Mindset</span>
            </button>
          </nav>
        </div>
      </header>

      {/* TAB 1: DAILY READINESS & CIRCADIAN HABITS */}
      {activeTabSection === 'readiness' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left (6 cols): Daily Readiness Card */}
            <article className="relative overflow-hidden lg:col-span-6 rounded-[32px] bg-gradient-to-br from-white/85 via-[#E6FFFA]/80 to-[#F3EFFF]/80 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 flex flex-col justify-between space-y-5 shadow-[0_12px_36px_rgba(185,164,245,0.22)]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#047857]">
                    DAILY READINESS COMPOSITE
                  </span>
                  <h2 className="font-serif font-bold text-2xl text-[#211F28] mt-1.5">
                    Readiness Score: {todayEvaluation.score ?? 76}%
                  </h2>
                  <p className="text-xs text-[#5A5468] mt-1">
                    Directive: <strong className="text-[#047857]">{todayEvaluation.directive}</strong> ({todayEvaluation.statusLabel})
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowCheckinForm(!showCheckinForm)}
                  className="px-3.5 py-2 rounded-xl bg-[#19171E] text-white text-xs font-bold shrink-0 hover:bg-[#2A2633] transition"
                >
                  {showCheckinForm ? 'Close' : 'Update Check-In'}
                </button>
              </div>

              {showCheckinForm && (
                <form
                  onSubmit={handleSaveQuickCheckin}
                  className="p-4 rounded-2xl bg-white/90 border border-[#D8CEF8] space-y-3 text-xs"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[#6E6878] font-medium block mb-1">Sleep Hours</label>
                      <input
                        type="number"
                        step="0.5"
                        min={3}
                        max={12}
                        value={chkSleep}
                        onChange={(e) => setChkSleep(Number(e.target.value))}
                        className="w-full p-2 rounded-xl bg-[#F3EFFF] border border-[#D8CEF8] text-[#211F28] font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[#6E6878] font-medium block mb-1">Muscle Soreness (1-5)</label>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        value={chkSoreness}
                        onChange={(e) => setChkSoreness(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                        className="w-full p-2 rounded-xl bg-[#F3EFFF] border border-[#D8CEF8] text-[#211F28] font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[#6E6878] font-medium block mb-1">Sleep Quality (1-5)</label>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        value={chkQuality}
                        onChange={(e) => setChkQuality(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                        className="w-full p-2 rounded-xl bg-[#F3EFFF] border border-[#D8CEF8] text-[#211F28] font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[#6E6878] font-medium block mb-1">Energy Level (1-5)</label>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        value={chkEnergy}
                        onChange={(e) => setChkEnergy(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                        className="w-full p-2 rounded-xl bg-[#F3EFFF] border border-[#D8CEF8] text-[#211F28] font-mono"
                      />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-[#211F28] cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={chkAcademyDone}
                      onChange={(e) => setChkAcademyDone(e.target.checked)}
                    />
                    <span>Morning Ground PT / Physical Academy session completed today</span>
                  </label>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#7857DE] text-white font-bold"
                  >
                    Save Daily Readiness
                  </button>
                </form>
              )}

              {/* 4-Factor Pastel Liquid Glass Breakdown */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-[#F3EFFF]/90 border border-[#D8CEF8]">
                  <div className="text-[10px] font-mono uppercase text-[#7857DE] font-bold">SLEEP LOGGED</div>
                  <div className="text-lg font-mono font-extrabold text-[#211F28] mt-0.5">
                    {todayCheckin?.sleepHours ?? avgSleepHours} hrs · Q{todayCheckin?.sleepQuality ?? 4}/5
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#E6FFFA]/90 border border-[#A7F3D0]">
                  <div className="text-[10px] font-mono uppercase text-[#047857] font-bold">SORENESS LEVEL</div>
                  <div className="text-lg font-mono font-extrabold text-[#047857] mt-0.5">
                    {todayCheckin?.muscleSoreness ?? 2}/5
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/85 border border-[#D8CEF8]">
                  <div className="text-[10px] font-mono uppercase text-[#0284C7] font-bold">ENERGY LEVEL</div>
                  <div className="text-lg font-mono font-extrabold text-[#211F28] mt-0.5">
                    {todayCheckin?.energyLevel ?? 4}/5 · {todayEvaluation.statusLabel}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#FEF9C3]/85 border border-[#FDE68A]">
                  <div className="text-[10px] font-mono uppercase text-[#854D0E] font-bold">RECOVERY HABITS</div>
                  <div className="text-lg font-mono font-extrabold text-[#854D0E] mt-0.5">
                    {completedHabits}/{ironMindHabits.length} Completed
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTabSection('sleep')}
                  className="flex-1 py-2.5 rounded-xl bg-white/85 hover:bg-white border border-[#D8CEF8] text-xs font-mono font-bold text-[#211F28] transition"
                >
                  Log Sleep Restoration →
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTabSection('mindset')}
                  className="flex-1 py-2.5 rounded-xl bg-[#7857DE] hover:bg-[#6646C9] text-white text-xs font-bold transition"
                >
                  Mindset &amp; Composure →
                </button>
              </div>
            </article>

            {/* Right (6 cols): Circadian & Recovery Habits Checklist */}
            <article className="lg:col-span-6 rounded-[32px] bg-white/75 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 flex flex-col justify-between space-y-5 shadow-[0_12px_36px_rgba(185,164,245,0.22)]">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#7857DE]">
                    CIRCADIAN RHYTHM PROTOCOL
                  </span>
                  <h2 className="font-serif font-bold text-2xl text-[#211F28] mt-1.5">
                    Daily Recovery &amp; Sleep Habits
                  </h2>
                  <p className="text-xs text-[#6E6878] mt-0.5">
                    Consistent sleep-wake anchors and recovery discipline for peak study &amp; physical output.
                  </p>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-[#E6FFFA] border border-[#A7F3D0] text-xs font-mono font-bold text-[#047857]">
                  {completedHabits}/{ironMindHabits.length} Done
                </span>
              </div>

              <div className="space-y-2.5">
                {ironMindHabits.map((habit) => (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      toggleIronMindHabit(habit.id);
                    }}
                    className={`w-full p-3.5 rounded-2xl border transition flex items-center justify-between text-left ${
                      habit.completed
                        ? 'bg-[#E6FFFA]/80 border-[#A7F3D0] text-[#047857]'
                        : 'bg-[#F3EFFF]/65 border-[#D8CEF8] hover:bg-[#F3EFFF] text-[#211F28]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {habit.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-[#7857DE] shrink-0" />
                      )}
                      <span className={`text-xs font-semibold ${habit.completed ? 'line-through text-[#6E6878]' : 'text-[#211F28]'}`}>
                        {habit.title}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-[#777382]">{habit.time}</span>
                  </button>
                ))}
              </div>
            </article>
          </div>
        </div>
      )}

      {/* TAB 2: SLEEP RESTORATION LOGS */}
      {activeTabSection === 'sleep' && (
        <section className="rounded-[32px] bg-white/75 backdrop-blur-2xl border border-white/90 p-6 space-y-5 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-mono uppercase text-[#7857DE] font-bold">
                DEEP RECOVERY &amp; REM TRACKING
              </span>
              <h2 className="font-serif font-bold text-xl text-[#211F28] mt-0.5">
                Sleep Duration &amp; Quality Logs (7-Day Avg: {avgSleepHours}h)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowSleepForm(!showSleepForm)}
              className="px-4 py-2 rounded-xl bg-[#19171E] text-white text-xs font-bold flex items-center gap-1.5 hover:bg-[#2A2633] transition"
            >
              <Plus className="w-3.5 h-3.5 text-[#28C8E8]" />
              <span>Log Sleep</span>
            </button>
          </div>

          {showSleepForm && (
            <form
              onSubmit={handleSaveSleep}
              className="p-5 rounded-2xl bg-[#F3EFFF]/90 border border-[#D8CEF8] space-y-4 text-xs"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-[#6E6878] font-medium block mb-1">Hours Slept</label>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    max="16"
                    value={sleepHours}
                    onChange={(e) => setSleepHours(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-[#6E6878] font-medium block mb-1">Quality (1-5)</label>
                  <select
                    value={sleepQuality}
                    onChange={(e) => setSleepQuality(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                    className="w-full p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28]"
                  >
                    <option value={5}>5 - Deep &amp; Restorative</option>
                    <option value={4}>4 - Good Solid Rest</option>
                    <option value={3}>3 - Fair / Average</option>
                    <option value={2}>2 - Interrupted</option>
                    <option value={1}>1 - Poor</option>
                  </select>
                </div>
                <div>
                  <label className="text-[#6E6878] font-medium block mb-1">Bed Time</label>
                  <input
                    type="time"
                    value={bedTime}
                    onChange={(e) => setBedTime(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-mono"
                  />
                </div>
                <div>
                  <label className="text-[#6E6878] font-medium block mb-1">Wake Time</label>
                  <input
                    type="time"
                    value={wakeTime}
                    onChange={(e) => setWakeTime(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-mono"
                  />
                </div>
              </div>
              <input
                type="text"
                placeholder="Sleep notes (e.g., zero screens 30m before bed, woke up refreshed for 05:30 PT)"
                value={sleepNotes}
                onChange={(e) => setSleepNotes(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSleepForm(false)}
                  className="px-4 py-2 rounded-xl bg-white border border-[#D8CEF8] text-[#6E6878]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#7857DE] text-white font-bold"
                >
                  Save Sleep Record
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ironMindSleepLogs.map((log) => (
              <div
                key={log.id}
                className="p-4 rounded-2xl bg-[#F3EFFF]/80 border border-[#D8CEF8] flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="text-base font-mono font-extrabold text-[#211F28]">{log.hoursSlept} hrs</span>
                    <span className="text-xs font-mono text-[#7857DE] font-bold">
                      {log.bedTime} → {log.wakeTime}
                    </span>
                    <span className="text-xs font-mono font-bold text-[#854D0E]">★ {log.qualityRating}/5</span>
                  </div>
                  {log.notes && <p className="text-xs text-[#5A5468]">{log.notes}</p>}
                  <div className="text-[10px] font-mono text-[#777382]">{log.date}</div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteIronMindSleepLog(log.id)}
                  className="text-[#777382] hover:text-[#BE185D] p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: MINDSET & STRESS REFLECTION */}
      {activeTabSection === 'mindset' && (
        <section className="rounded-[32px] bg-white/75 backdrop-blur-2xl border border-white/90 p-6 space-y-5 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-mono uppercase text-[#BE185D] font-bold">
                PSYCHOLOGICAL COMPOSURE
              </span>
              <h2 className="font-serif font-bold text-xl text-[#211F28] mt-0.5">
                Mindset &amp; Stress Check-In Journal
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowMoodForm(!showMoodForm)}
              className="px-4 py-2 rounded-xl bg-[#19171E] text-white text-xs font-bold flex items-center gap-1.5 hover:bg-[#2A2633] transition"
            >
              <Plus className="w-3.5 h-3.5 text-[#28C8E8]" />
              <span>Log Reflection</span>
            </button>
          </div>

          {showMoodForm && (
            <form
              onSubmit={handleSaveMood}
              className="p-5 rounded-2xl bg-[#FCE7F3]/75 border border-[#FBCFE8] space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[#6E6878] font-medium block mb-1">Mental State</label>
                  <select
                    value={moodState}
                    onChange={(e) => setMoodState(e.target.value as typeof moodState)}
                    className="w-full p-2.5 rounded-xl bg-white border border-[#FBCFE8] text-[#211F28]"
                  >
                    <option value="focused">High Focus &amp; Flow</option>
                    <option value="calm">Calm &amp; Centered</option>
                    <option value="motivated">Energetic &amp; Motivated</option>
                    <option value="neutral">Steady / Neutral</option>
                    <option value="fatigued">Fatigued</option>
                    <option value="anxious">Elevated Pressure</option>
                  </select>
                </div>
                <div>
                  <label className="text-[#6E6878] font-medium block mb-1">Perceived Stress (1-5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={stressLevel}
                    onChange={(e) => setStressLevel(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                    className="w-full p-2.5 rounded-xl bg-white border border-[#FBCFE8] text-[#211F28] font-mono"
                  />
                </div>
              </div>
              <textarea
                rows={2}
                placeholder="Write a brief reflection on today's mental focus and composure..."
                value={moodJournal}
                onChange={(e) => setMoodJournal(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-white border border-[#FBCFE8] text-[#211F28]"
                required
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowMoodForm(false)}
                  className="px-4 py-2 rounded-xl bg-white border border-[#FBCFE8] text-[#6E6878]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#BE185D] text-white font-bold"
                >
                  Save Reflection
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ironMindMoodLogs.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-2xl bg-[#FCE7F3]/75 border border-[#FBCFE8] flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#211F28] capitalize">{m.moodState}</span>
                    <span className="text-[10px] font-mono font-bold text-[#9D174D]">
                      · Stress {m.stressLevel}/5
                    </span>
                  </div>
                  <p className="text-xs text-[#5A5468] italic">&ldquo;{m.journalText}&rdquo;</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteIronMindMoodLog(m.id)}
                  className="text-[#777382] hover:text-[#BE185D] p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
