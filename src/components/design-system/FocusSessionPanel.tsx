import React, { useState } from 'react';
import { useOfficer } from '../../context/OfficerContext';
import { sounds } from '../../data/initialData';
import { Play, Pause, RotateCcw, Flame, CheckCircle2, RefreshCw } from 'lucide-react';

interface FocusSessionPanelProps {
  className?: string;
  onSprintLogged?: (minutes: number) => void;
}

export const FocusSessionPanel: React.FC<FocusSessionPanelProps> = ({
  className = '',
  onSprintLogged,
}) => {
  const {
    timerRunning,
    timerSecondsLeft,
    timerDuration,
    toggleTimer,
    resetTimer,
    setTimerPreset,
    totalFocusMinutesThisWeek,
    tasks,
    syllabus,
  } = useOfficer();

  const [objectiveIndex, setObjectiveIndex] = useState(0);
  const [loggedSprintBonusMin, setLoggedSprintBonusMin] = useState(0);
  const [justLoggedToast, setJustLoggedToast] = useState(false);

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progressPercent = Math.min(
    100,
    Math.round(((timerDuration - timerSecondsLeft) / timerDuration) * 100)
  );

  const pendingTasks = tasks.filter((t) => !t.completed);
  const objectives =
    pendingTasks.length > 0
      ? pendingTasks.map((t) => ({
          title: t.title,
          sub: `${t.subject} · ${t.durationMinutes}m scheduled`,
        }))
      : syllabus.map((s) => ({
          title: s.title,
          sub: s.commercePrerequisite,
        }));

  const currentObj = objectives[objectiveIndex % Math.max(1, objectives.length)] || {
    title: 'NDA Mathematics Foundations',
    sub: 'First-principles mastery with zero formula memorization.',
  };

  const handleLogSprint = () => {
    sounds.playSuccess();
    setLoggedSprintBonusMin((prev) => prev + 15);
    setJustLoggedToast(true);
    if (onSprintLogged) {
      onSprintLogged(15);
    }
    window.setTimeout(() => setJustLoggedToast(false), 2000);
  };

  return (
    <div
      className={`h-full rounded-[28px] bg-[#16151D] text-white p-5 sm:p-6 border border-white/10 shadow-[0_8px_28px_rgba(22,21,29,0.22)] flex flex-col justify-between relative overflow-hidden ${className}`}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between mb-3 relative z-10">
        <span className="text-[11px] font-mono font-semibold tracking-wider text-[#B9A4F5] uppercase">
          Focus Session Timer
        </span>

        <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums text-[#A29DB1]">
          <Flame className="w-3.5 h-3.5 text-[#F5B5DF]" />
          <span data-testid="focus-panel-weekly-minutes">
            {totalFocusMinutesThisWeek + loggedSprintBonusMin}m this week
          </span>
        </div>
      </div>

      {/* Main Focus Body: Active Topic & Clock */}
      <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-start xl:items-center justify-between gap-4 relative z-10">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[10px] text-[#A29DB1] uppercase tracking-wider font-semibold">
              Active Objective
            </span>
            {objectives.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setObjectiveIndex((prev) => (prev + 1) % objectives.length);
                }}
                data-testid="focus-panel-switch-objective"
                className="text-[10px] font-mono text-[#28C8E8] hover:underline flex items-center gap-0.5 cursor-pointer"
                title="Switch active focus objective"
              >
                <RefreshCw className="w-2.5 h-2.5" />
                <span>Switch</span>
              </button>
            )}
          </div>
          <h3
            data-testid="focus-panel-objective-title"
            className="font-serif font-bold text-base sm:text-lg text-white leading-snug line-clamp-1"
          >
            {currentObj.title}
          </h3>
          <p className="text-xs text-[#A29DB1] mt-0.5 line-clamp-1">
            {currentObj.sub}
          </p>
        </div>

        {/* Timer display & Circular Play/Pause button */}
        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
          <div>
            <div className="font-mono font-extrabold text-3xl text-white tracking-tight tabular-nums">
              {formatTimer(timerSecondsLeft)}
            </div>
            <div className="text-[10px] text-[#A29DB1] font-mono uppercase tracking-wider mt-0.5">
              {timerRunning ? 'Session Active' : `Pomodoro ${Math.round(timerDuration / 60)}m`}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                sounds.playClick();
                toggleTimer();
              }}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-transform active:scale-90 shadow-md cursor-pointer ${
                timerRunning
                  ? 'bg-[#F5B5DF] text-[#19171E] hover:bg-[#F3EFFF]'
                  : 'bg-[#B9A4F5] text-[#19171E] hover:bg-white'
              }`}
              title={timerRunning ? 'Pause timer' : 'Start timer'}
              aria-label={timerRunning ? 'Pause timer' : 'Start focus timer'}
            >
              {timerRunning ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <button
              onClick={() => {
                sounds.playClick();
                resetTimer();
              }}
              className="w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/[0.14] flex items-center justify-center text-[#A29DB1] hover:text-white transition-colors cursor-pointer"
              title="Reset timer"
              aria-label="Reset timer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Progress track, Quick Presets & Complete Sprint Action */}
      <div className="mt-4 pt-3 border-t border-white/10 relative z-10">
        <div className="flex items-center justify-between text-[11px] text-[#A29DB1] font-mono tabular-nums mb-1.5">
          <span>
            {justLoggedToast ? (
              <strong className="text-emerald-400">+15m Sprint &amp; +25 XP Logged!</strong>
            ) : (
              'Interval Progress'
            )}
          </span>
          <span className="text-[#F5B5DF] font-semibold">{progressPercent}%</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#B9A4F5] via-[#F5B5DF] to-[#28C8E8] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-1.5 mt-3">
          {[
            { label: '15m', min: 15 },
            { label: '25m', min: 25 },
            { label: '50m', min: 50 },
          ].map((preset) => (
            <button
              key={preset.min}
              onClick={() => {
                sounds.playClick();
                setTimerPreset(preset.min);
              }}
              className="py-1.5 px-2.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-[#C4BFD0] hover:text-white font-mono text-[10px] transition-colors whitespace-nowrap text-center cursor-pointer"
            >
              {preset.label}
            </button>
          ))}

          <button
            type="button"
            onClick={handleLogSprint}
            data-testid="focus-panel-complete-sprint"
            className="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-300 font-mono text-[10px] font-bold flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
            title="Log a completed 15m focus sprint (+25 XP)"
          >
            <CheckCircle2 className="w-3 h-3 shrink-0" />
            <span>Log +15m Sprint</span>
          </button>
        </div>
      </div>
    </div>
  );
};

