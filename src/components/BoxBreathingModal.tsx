import React, { useState, useEffect } from 'react';
import { useOfficer } from '../context/OfficerContext';
import { sounds } from '../data/initialData';
import { Wind, X } from 'lucide-react';

export const BoxBreathingModal: React.FC = () => {
  const { boxBreathingOpen, setBoxBreathingOpen } = useOfficer();
  const [phaseIndex, setPhaseIndex] = useState(0);

  const phases = [
    { label: 'INHALE', duration: 4, instruction: 'Breathe in slowly through the nose into the abdomen.' },
    { label: 'HOLD', duration: 4, instruction: 'Retain the breath with lungs comfortably full. Keep posture upright.' },
    { label: 'EXHALE', duration: 4, instruction: 'Release smoothly through the mouth. Drop shoulders.' },
    { label: 'HOLD', duration: 4, instruction: 'Remain still with empty lungs. Calm the nervous system.' },
  ];

  useEffect(() => {
    if (!boxBreathingOpen) return;
    const interval = setInterval(() => {
      setPhaseIndex((prev) => (prev + 1) % phases.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [boxBreathingOpen, phases.length]);

  if (!boxBreathingOpen) return null;

  const current = phases[phaseIndex];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0B1120] border border-slate-700/80 max-w-sm w-full p-6 sm:p-7 rounded-3xl text-center shadow-2xl relative space-y-4 animate-in zoom-in-95 duration-200">
        <button
          onClick={() => {
            sounds.playClick();
            setBoxBreathingOpen(false);
          }}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-full bg-slate-800"
          aria-label="Close Box Breathing"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center justify-center space-x-2 text-cyan-400 text-xs font-bold uppercase tracking-widest">
          <Wind className="w-4 h-4 text-emerald-400" />
          <span>Tactical Focus Reset</span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          4-4-4-4 Box Breathing utilized by elite pilots and defence officers to lower cortisol and regain immediate mental presence.
        </p>

        {/* Dynamic Expanding/Contracting Circle */}
        <div className="py-5">
          <div
            className={`w-40 h-40 mx-auto rounded-full border-2 border-cyan-400/50 flex flex-col items-center justify-center bg-gradient-to-tr from-blue-950/80 to-slate-900/90 shadow-[0_0_30px_rgba(56,189,248,0.25)] transition-all duration-1000 ${
              phaseIndex === 0 ? 'scale-110 border-cyan-300' : phaseIndex === 2 ? 'scale-90 border-blue-500/40' : 'scale-100'
            }`}
          >
            <span className="font-extrabold text-2xl text-white tracking-wider">
              {current.label}
            </span>
            <span className="text-xs text-cyan-300 font-semibold mt-1">4 Seconds</span>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-200 h-10 flex items-center justify-center font-medium">
          {current.instruction}
        </p>

        <div className="text-[11px] text-slate-400 italic">
          "A distracted mind is a casualty before the mission begins."
        </div>

        <button
          onClick={() => {
            sounds.playClick();
            setBoxBreathingOpen(false);
          }}
          className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-bold uppercase tracking-wider rounded-2xl transition shadow-md active:scale-95"
        >
          Resume Active Mission
        </button>
      </div>
    </div>
  );
};
