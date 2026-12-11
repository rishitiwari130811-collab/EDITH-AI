import React, { useState } from 'react';
import { useOfficer } from '../../context/OfficerContext';
import { sounds } from '../../data/initialData';
import {
  Film,
  Sparkles,
  Camera,
  Layers,
  Palette,
  ShieldAlert,
  Plus,
  Clock,
} from 'lucide-react';
import { CreativeProject } from '../../types';

export const CreativeStudioView: React.FC = () => {
  const { projects, addProject, isStudyWindowActive } = useOfficer();

  const [overrideStudyLock, setOverrideStudyLock] = useState(false);
  const [title, setTitle] = useState('');
  const [hook, setHook] = useState('');
  const [visualOutline, setVisualOutline] = useState('');
  const [focalLength, setFocalLength] = useState('35mm & 50mm Prime Look');
  const [colorGradeNotes, setColorGradeNotes] = useState('Kodak 2383 film LUT emulation, deep teal shadows, warm amber highlights');

  const handleSaveProject = () => {
    if (!title.trim()) return;
    sounds.playClick();

    addProject({
      title: title.trim(),
      hook: hook.trim() || 'Dynamic visual opener with natural sound design',
      visualOutline: visualOutline.trim() || 'Shot 1: Wide establishing | Shot 2: Medium tracking | Shot 3: Macro close-up',
      focalLength,
      cameraMovement: 'Slow push-in gimbal + speed ramp whip cut',
      colorGradeNotes,
      status: 'Storyboarding',
    });

    setTitle('');
    setHook('');
    setVisualOutline('');
  };

  // Study Hour Focus Guard
  if (isStudyWindowActive && !overrideStudyLock) {
    return (
      <div className="p-8 max-w-lg mx-auto text-center bg-slate-900/80 border border-slate-800 rounded-3xl space-y-4 shadow-2xl my-10 backdrop-blur-xl">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-cyan-950/60 border border-cyan-800/50 flex items-center justify-center text-2xl">
          ⚔️
        </div>
        <h3 className="text-base font-bold text-amber-300 uppercase tracking-wider">
          Study Block Active (Library / Night Desk Window)
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed">
          Cadet Rishi, your core preparation hours are sacred. The Creative Reel Studio is intentionally guarded during scheduled study blocks to preserve cognitive energy for NDA Mathematics.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              setOverrideStudyLock(true);
            }}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold rounded-2xl border border-slate-700 transition"
          >
            Bypass For 2-Minute Quick Concept Note
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="pb-3 border-b border-[#D8CEF8]/70 dark:border-slate-800/80">
        <div className="flex items-center space-x-2 text-xs font-mono font-semibold text-[#7857DE] dark:text-purple-400">
          <Film className="w-4 h-4" />
          <span>CREATIVE PRODUCTION LAB (SECONDARY TO DEFENCE PREPARATION)</span>
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#211F28] dark:text-white tracking-tight mt-1">
          Cinematic Reel &amp; Visual Storyboard Architect
        </h1>
        <p className="text-xs sm:text-sm text-[#6E6A7C] dark:text-slate-400 mt-0.5">
          Plan camera movements, focal lengths, visual hooks, and Kodak 2383 LUT notes without distraction.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Concept Form (1 Col) */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm backdrop-blur-xl">
          <div className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center space-x-2">
            <Plus className="w-4 h-4 text-amber-400" />
            <span>New Visual Reel Concept</span>
          </div>

          <div>
            <label className="text-slate-400 text-xs block mb-1">Project Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Rewa Fort Sunrise — 60fps Cine Reel"
              className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="text-slate-400 text-xs block mb-1">Hook / Opener (First 2 Seconds)</label>
            <input
              type="text"
              value={hook}
              onChange={(e) => setHook(e.target.value)}
              placeholder="e.g. Macro lens on fort sandstone dewdrop; quick whip-zoom out"
              className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="text-slate-400 text-xs block mb-1">Focal Length & Lens Texture</label>
            <input
              type="text"
              value={focalLength}
              onChange={(e) => setFocalLength(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="text-slate-400 text-xs block mb-1">3-Act Shot Breakdown</label>
            <textarea
              rows={3}
              value={visualOutline}
              onChange={(e) => setVisualOutline(e.target.value)}
              placeholder="Shot 1: 50mm f/1.8 detail (0-2s) | Shot 2: 24mm tracking steps (2-5s) | Shot 3: Sunrise flare"
              className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            ></textarea>
          </div>

          <div>
            <label className="text-slate-400 text-xs block mb-1">Color Grading (LUT / Curve Notes)</label>
            <input
              type="text"
              value={colorGradeNotes}
              onChange={(e) => setColorGradeNotes(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <button
            type="button"
            onClick={handleSaveProject}
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-xs rounded-2xl transition shadow-md active:scale-95"
          >
            Save Production Plan
          </button>
        </div>

        {/* Saved Projects (2 Cols) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="text-xs font-bold text-white uppercase tracking-wider">
            Cinematic Projects In Pipeline ({projects.length})
          </div>

          <div className="space-y-3.5">
            {projects.map((p) => (
              <div
                key={p.id}
                className="p-5 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-3 text-xs shadow-sm hover:border-slate-700 transition backdrop-blur-xl"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-base text-white">{p.title}</span>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-purple-950/70 text-purple-300 border border-purple-800/40 font-semibold">
                    {p.status}
                  </span>
                </div>

                <div className="text-slate-300">
                  <strong className="text-white">Visual Hook: </strong>
                  {p.hook}
                </div>

                <div className="text-slate-300 text-xs bg-slate-950/70 p-3 rounded-2xl border border-slate-800">
                  {p.visualOutline}
                </div>

                <div className="flex justify-between items-center text-[11px] text-slate-400 pt-1">
                  <span>🎨 {p.colorGradeNotes}</span>
                  <span>{p.createdAt}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
