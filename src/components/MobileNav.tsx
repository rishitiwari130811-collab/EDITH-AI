import React, { useState } from 'react';
import { useOfficer } from '../context/OfficerContext';
import {
  LayoutDashboard,
  BookOpen,
  CalendarDays,
  MoreHorizontal,
  X,
  Sparkles,
  FileCheck2,
  Activity,
  BookmarkCheck,
  ShieldAlert,
  Film,
  Settings,
} from 'lucide-react';
import { sounds } from '../data/initialData';

export const MobileNav: React.FC = () => {
  const { activeTab, setActiveTab, mistakes, profile } = useOfficer();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isLight = profile.theme === 'light';

  return (
    <>
      {/* Floating Bottom Nav Dock for Mobile (Clean 5 destinations) */}
      <div className="md:hidden fixed bottom-3 left-3 right-3 z-40 pb-[env(safe-area-inset-bottom)] pointer-events-none">
        <nav
          className={`pointer-events-auto backdrop-blur-2xl rounded-full px-2 py-1.5 flex justify-between items-center select-none border transition-colors duration-300 ${
            isLight
              ? 'bg-white/95 border-slate-200/90 shadow-[0_12px_40px_rgba(0,0,0,0.1)] text-slate-700'
              : 'bg-[#090D18]/95 border-slate-700/60 shadow-[0_12px_40px_rgba(0,0,0,0.8),0_0_20px_rgba(56,189,248,0.15)] text-slate-300'
          }`}
        >
          {/* 1. Home */}
          <button
            onClick={() => {
              sounds.playClick();
              setActiveTab('mission_control');
            }}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
              activeTab === 'mission_control'
                ? isLight
                  ? 'text-indigo-600 font-bold scale-105'
                  : 'text-cyan-400 font-bold scale-105'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
            }`}
          >
            <LayoutDashboard className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] font-medium tracking-tight">Home</span>
          </button>

          {/* 2. Learn */}
          <button
            onClick={() => {
              sounds.playClick();
              setActiveTab('ai_academy');
            }}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
              activeTab === 'ai_academy'
                ? isLight
                  ? 'text-indigo-600 font-bold scale-105'
                  : 'text-cyan-400 font-bold scale-105'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] font-medium tracking-tight">Learn</span>
          </button>

          {/* 3. AI Tutor (Center prominent luminous blue entry point) */}
          <div className="flex-1 flex justify-center -mt-6">
            <button
              onClick={() => {
                sounds.playSuccess();
                setActiveTab('ai_academy');
              }}
              className="relative group p-0.5 rounded-full"
              aria-label="E.D.I.T.H. Intelligence Studio"
            >
              {/* Radial glow bloom below the button */}
              <div className="absolute -inset-2 rounded-full bg-cyan-400/50 blur-xl group-hover:bg-blue-400/70 transition" />
              <div className="relative w-13 h-13 rounded-full bg-gradient-to-tr from-blue-600 via-cyan-500 to-indigo-500 flex items-center justify-center shadow-[0_4px_20px_rgba(37,99,235,0.6)] border-2 border-white/30 text-white transition-transform active:scale-90 group-hover:scale-105">
                <Sparkles className="w-6 h-6 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
              </div>
            </button>
          </div>

          {/* 4. Planner */}
          <button
            onClick={() => {
              sounds.playClick();
              setActiveTab('study_planner');
            }}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
              activeTab === 'study_planner'
                ? isLight
                  ? 'text-indigo-600 font-bold scale-105'
                  : 'text-cyan-400 font-bold scale-105'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
            }`}
          >
            <CalendarDays className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] font-medium tracking-tight">Planner</span>
          </button>

          {/* 5. More */}
          <button
            onClick={() => {
              sounds.playClick();
              setDrawerOpen(true);
            }}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
              drawerOpen
                ? isLight
                  ? 'text-indigo-600 font-bold'
                  : 'text-cyan-400 font-bold'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
            }`}
          >
            <MoreHorizontal className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] font-medium tracking-tight">More</span>
          </button>
        </nav>
      </div>

      {/* Mobile Drawer Sheet */}
      {drawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex flex-col justify-end animate-in fade-in duration-200">
          <div
            className={`border-t p-5 rounded-t-3xl space-y-4 shadow-2xl max-h-[80vh] overflow-y-auto ${
              isLight
                ? 'bg-white border-slate-200 text-slate-800'
                : 'bg-[#0B1120] border-slate-700/80 text-white'
            }`}
          >
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></div>
                <span className="text-sm font-bold tracking-wide">
                  OFFICER OS DIRECTORY
                </span>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <button
                onClick={() => {
                  setActiveTab('practice_lab');
                  setDrawerOpen(false);
                }}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-xs transition border border-slate-200 dark:border-slate-800"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400">
                    <FileCheck2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold">Practice Lab & UPSC Mocks</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Timed diagnostic tests & PYQ drills</div>
                  </div>
                </div>
              </button>

              <button
                onClick={() => {
                  setActiveTab('fitness_tracker');
                  setDrawerOpen(false);
                }}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-xs transition border border-slate-200 dark:border-slate-800"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold">Defence Physical Training (PT)</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Rewa grounds running pace & calisthenics</div>
                  </div>
                </div>
              </button>

              <button
                onClick={() => {
                  setActiveTab('revision_vault');
                  setDrawerOpen(false);
                }}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-xs transition border border-slate-200 dark:border-slate-800"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    <BookmarkCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold">Mistake Vault & Spaced Recall</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Leitner system for zero recurring errors</div>
                  </div>
                </div>
                {mistakes.length > 0 && (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/40">
                    {mistakes.length} Due
                  </span>
                )}
              </button>

              <button
                onClick={() => {
                  setActiveTab('official_hq');
                  setDrawerOpen(false);
                }}
                className="w-full flex items-center space-x-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-xs transition border border-slate-200 dark:border-slate-800"
              >
                <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold">Official UPSC & GAT Notices</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Verified calendar, syllabus & cut-offs</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setActiveTab('creative_studio');
                  setDrawerOpen(false);
                }}
                className="w-full flex items-center space-x-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-xs transition border border-slate-200 dark:border-slate-800"
              >
                <div className="p-2 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400">
                  <Film className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold">Creative Reel Lab & LUT Storyboard</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Cinematography, grading & shot planning</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setActiveTab('settings');
                  setDrawerOpen(false);
                }}
                className="w-full flex items-center space-x-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-xs transition border border-slate-200 dark:border-slate-800"
              >
                <div className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  <Settings className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold">Settings & Offline Data Backup</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Theme customization, profile & schedules</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
