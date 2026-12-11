import React, { useState } from 'react';
import { useOfficer } from '../../context/OfficerContext';
import { sounds } from '../../data/initialData';
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  AlertTriangle,
  Flame,
  CheckCircle,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { WeeklyFocusTrendChart } from '../WeeklyFocusTrendChart';

export const PlannerView: React.FC = () => {
  const {
    timerSecondsLeft,
    timerDuration,
    timerRunning,
    timerMode,
    toggleTimer,
    resetTimer,
    setTimerPreset,
    distractions,
    addDistraction,
    tasks,
    totalFocusMinutesThisWeek,
  } = useOfficer();

  const [distractionTrigger, setDistractionTrigger] = useState('');
  const [distractionMinutes, setDistractionMinutes] = useState(10);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleLogDistraction = () => {
    if (!distractionTrigger.trim()) return;
    addDistraction(distractionTrigger.trim(), Number(distractionMinutes) || 10);
    setDistractionTrigger('');
  };

  return (
    <div className="space-y-6 pb-28 animate-fade-in text-[#211F28] max-w-md md:max-w-2xl lg:max-w-4xl mx-auto">
      {/* Header */}
      <div className="pb-3 border-b border-[#D8CEF8]/60">
        <div className="flex items-center space-x-2 text-[11px] font-mono font-semibold text-[#7857DE]">
          <Clock className="w-3.5 h-3.5 text-[#7857DE]" />
          <span>DISCIPLINE ENGINE & BATTLE RHYTHM</span>
          <span className="text-[#777382]">·</span>
          <span className="text-[#777382]">UPSC NDA I 2027</span>
        </div>
        <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#211F28] tracking-tight mt-1">
          Strict Accountability & Focus Timer
        </h1>
        <p className="text-xs text-[#777382] mt-0.5">
          &ldquo;Do not confuse planning with studying. Complete the next question with total presence.&rdquo;
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column (2 Cols): Dark Editorial Focus Timer HUD */}
        <div className="lg:col-span-2 bg-[#19171E] rounded-[32px] p-6 sm:p-10 flex flex-col items-center justify-center text-center shadow-xl text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#B9A4F5]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="text-xs font-bold uppercase tracking-widest text-[#B9A4F5] mb-2 px-3.5 py-1 rounded-full bg-white/10">
            {timerMode === 'work' ? 'Active Deep Focus Block' : 'Tactical Recovery Break'}
          </div>

          {/* Instrument Digits */}
          <div className="font-mono font-black text-6xl sm:text-8xl text-white tracking-wider my-6 select-none drop-shadow-[0_0_25px_rgba(40,200,232,0.3)]">
            {formatTimer(timerSecondsLeft)}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-3 mb-6">
            <button
              type="button"
              onClick={toggleTimer}
              className={`px-8 py-3.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider transition flex items-center space-x-2 shadow-lg active:scale-95 ${
                timerRunning
                  ? 'bg-[#F7E7B2] text-[#211F28]'
                  : 'bg-[#28C8E8] hover:bg-[#20b4d1] text-[#19171E] shadow-[0_0_20px_rgba(40,200,232,0.4)]'
              }`}
            >
              {timerRunning ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause Timer</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Start Focus</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={resetTimer}
              className="p-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
              title="Reset Timer"
              aria-label="Reset timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Presets */}
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => setTimerPreset(25)}
              className={`px-4 py-2 text-xs font-semibold rounded-full transition ${
                timerDuration === 25 * 60
                  ? 'bg-white text-[#19171E] shadow-sm'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              25m Pomodoro
            </button>
            <button
              type="button"
              onClick={() => setTimerPreset(50)}
              className={`px-4 py-2 text-xs font-semibold rounded-full transition ${
                timerDuration === 50 * 60
                  ? 'bg-white text-[#19171E] shadow-sm'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              50m Library Block
            </button>
            <button
              type="button"
              onClick={() => setTimerPreset(5)}
              className="px-4 py-2 text-xs font-semibold rounded-full bg-[#F7E7B2]/20 text-[#F7E7B2] hover:bg-[#F7E7B2]/30"
            >
              5m Recovery
            </button>
          </div>

          {/* Coach Banner */}
          <div className="mt-8 p-4 rounded-[22px] bg-white/5 border border-white/10 text-xs text-white/80 italic max-w-lg leading-relaxed">
            &ldquo;Cadet Rishi, the competition is preparing while you consider postponing. Sit upright, solve the equation step-by-step. Zero excuses.&rdquo;
          </div>
        </div>

        {/* Right Column: Distraction Log & Operating Hours */}
        <div className="space-y-4">
          {/* Distraction Containment Log */}
          <div className="bg-[#FFFEFF] border border-[#EBE4FA] p-5 rounded-[28px] space-y-3 shadow-[0_4px_20px_rgba(185,164,245,0.12)]">
            <div className="flex items-center space-x-2 text-xs font-bold text-[#8C6D0F] uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4 text-[#8C6D0F]" />
              <span>Distraction Containment Log</span>
            </div>
            <p className="text-xs text-[#777382] leading-tight">
              Log interruptions honestly. Seeing where minutes bleed is the foundation of discipline.
            </p>

            <div className="space-y-2 pt-1">
              <input
                type="text"
                value={distractionTrigger}
                onChange={(e) => setDistractionTrigger(e.target.value)}
                placeholder="Trigger (e.g. Phone reel, mind wandering, friend call)"
                className="w-full bg-[#FAF8FF] border border-[#D8CEF8] rounded-[16px] p-2.5 text-xs text-[#211F28] placeholder-[#777382] focus:outline-none focus:border-[#7857DE]"
              />
              <div className="flex space-x-2">
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={distractionMinutes}
                  onChange={(e) => setDistractionMinutes(Number(e.target.value))}
                  className="w-20 bg-[#FAF8FF] border border-[#D8CEF8] rounded-[16px] p-2 text-xs text-[#211F28] font-mono text-center"
                />
                <button
                  type="button"
                  onClick={handleLogDistraction}
                  className="flex-1 py-2 bg-[#19171E] hover:bg-black text-white text-xs font-semibold rounded-[16px] transition"
                >
                  Log Lost Minutes
                </button>
              </div>
            </div>

            {/* List */}
            <div className="pt-2 border-t border-[#F3EFFF] max-h-36 overflow-y-auto space-y-1.5 text-xs">
              {distractions.length === 0 ? (
                <div className="text-[11px] text-[#777382] italic">
                  Zero distractions logged today. Maintain focus.
                </div>
              ) : (
                distractions.map((d) => (
                  <div
                    key={d.id}
                    className="flex justify-between items-center text-[#211F28] p-2.5 rounded-[14px] bg-[#FAF8FF] text-xs border border-[#EBE4FA]"
                  >
                    <span className="truncate pr-2">{d.trigger}</span>
                    <span className="text-rose-600 font-mono text-[11px] font-semibold shrink-0">
                      -{d.durationMinutes}m ({d.timestamp})
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Rewa Routine Blueprint */}
          <div className="bg-[#FFFEFF] border border-[#EBE4FA] p-5 rounded-[28px] text-xs space-y-3 shadow-[0_4px_20px_rgba(185,164,245,0.12)]">
            <div className="text-xs font-bold text-[#211F28] uppercase tracking-wider flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-[#7857DE]" />
              <span>Rewa Operating Timetable</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-[16px] bg-[#CFF3E7]/50 border border-[#9DE6D0]/60 flex justify-between items-center">
                <span className="text-[#0A4D3C] font-mono font-medium">05:00 - 08:00 AM</span>
                <span className="text-[#0A4D3C] font-semibold">Morning Ground PT & Run</span>
              </div>
              <div className="p-3 rounded-[16px] bg-[#F3EFFF] border border-[#D8CEF8]/60 flex justify-between items-center">
                <span className="text-[#7857DE] font-mono font-medium">09:00 - 14:00 PM</span>
                <span className="text-[#7857DE] font-semibold">Library Deep Study Block</span>
              </div>
              <div className="p-3 rounded-[16px] bg-[#F7E7B2]/40 border border-[#F0DFA2]/60 flex justify-between items-center">
                <span className="text-[#634E0A] font-mono font-medium">17:00 - 19:00 PM</span>
                <span className="text-[#634E0A] font-semibold">Mother / Family Support</span>
              </div>
              <div className="p-3 rounded-[16px] bg-[#F5B5DF]/30 border border-[#F5B5DF]/60 flex justify-between items-center">
                <span className="text-[#701A75] font-mono font-medium">20:30 - 23:00 PM</span>
                <span className="text-[#701A75] font-semibold">Night Desk & Mistake Review</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Historical 7-Day Focus Trend Visualization (Recharts) */}
      <WeeklyFocusTrendChart
        extraTodayMinutes={Math.max(0, totalFocusMinutesThisWeek - 420)}
        extraTodayDistractionMinutes={distractions.reduce(
          (sum, d) => sum + (Number(d.durationMinutes) || 0),
          0
        )}
        compact={true}
      />
    </div>
  );
};
