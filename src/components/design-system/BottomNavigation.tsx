import React, { useState } from 'react';
import { useOfficer } from '../../context/OfficerContext';
import { ViewTab } from '../../types';
import { sounds } from '../../data/initialData';
import {
  Home,
  BookOpen,
  Sparkles,
  Calendar,
  Grid,
  X,
  FileCheck2,
  BookmarkCheck,
  Activity,
  Film,
  SlidersHorizontal,
  FileJson,
  Brain,
  Dumbbell,
  HeartPulse,
} from 'lucide-react';

export const BottomNavigation: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    mistakes,
    setIsNdaImportModalOpen,
    setIsMemoryModalOpen,
    setIsLibraryModalOpen,
    openEdithOverlay,
  } = useOfficer();

  const [moreDrawerOpen, setMoreDrawerOpen] = useState(false);

  const handleNav = (tab: ViewTab) => {
    sounds.playClick();
    setActiveTab(tab);
    setMoreDrawerOpen(false);
  };

  return (
    <>
      {/* Mobile Bottom Dock (Floating rounded pill dock) */}
      <div className="fixed bottom-3 left-3 right-3 z-40 max-w-md mx-auto pb-[env(safe-area-inset-bottom)] pointer-events-none">
        <nav
          className="pointer-events-auto backdrop-blur-xl bg-[#FFFEFF]/95 rounded-full px-2 py-1.5 flex justify-between items-center border border-[#D8CEF8]/80 shadow-[0_12px_40px_rgba(185,164,245,0.35)] select-none"
        >
          {/* 1. Home */}
          <button
            onClick={() => handleNav('mission_control')}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
              activeTab === 'mission_control'
                ? 'text-[#7857DE] font-bold scale-105'
                : 'text-[#777382] hover:text-[#211F28]'
            }`}
          >
            <Home className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] font-medium tracking-tight">Home</span>
          </button>

          {/* 2. Learn */}
          <button
            onClick={() => handleNav('official_hq')}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
              activeTab === 'official_hq'
                ? 'text-[#7857DE] font-bold scale-105'
                : 'text-[#777382] hover:text-[#211F28]'
            }`}
          >
            <BookOpen className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] font-medium tracking-tight">Learn</span>
          </button>

          {/* 3. EDITH AI (Elevated center button — opens EDITH Overlay over current screen) */}
          <div className="flex-1 flex justify-center -mt-6">
            <button
              onClick={() => openEdithOverlay()}
              data-testid="bottom-nav-edith-btn"
              className="relative group p-0.5 rounded-full"
              aria-label="Open E.D.I.T.H. Core Overlay"
            >
              {/* Radial glow bloom below button */}
              <div className="absolute -inset-1.5 rounded-full bg-[#B9A4F5]/40 blur-lg group-hover:bg-[#28C8E8]/50 transition" />
              <div className="relative w-13 h-13 rounded-full bg-[#19171E] flex items-center justify-center shadow-lg border-2 border-white text-white transition-transform active:scale-90 group-hover:scale-105">
                <Sparkles className="w-6 h-6 text-[#28C8E8] drop-shadow-[0_0_8px_rgba(40,200,232,0.8)]" />
              </div>
            </button>
          </div>

          {/* 4. Planner */}
          <button
            onClick={() => handleNav('study_planner')}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
              activeTab === 'study_planner'
                ? 'text-[#7857DE] font-bold scale-105'
                : 'text-[#777382] hover:text-[#211F28]'
            }`}
          >
            <Calendar className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] font-medium tracking-tight">Planner</span>
          </button>

          {/* 5. More */}
          <button
            onClick={() => {
              sounds.playClick();
              setMoreDrawerOpen(!moreDrawerOpen);
            }}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
              moreDrawerOpen || ['practice_lab', 'revision_vault', 'fitness_tracker', 'creative_studio', 'settings', 'operation_apex', 'operation_iron_mind'].includes(activeTab)
                ? 'text-[#7857DE] font-bold scale-105'
                : 'text-[#777382] hover:text-[#211F28]'
            }`}
          >
            <Grid className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] font-medium tracking-tight">More</span>
          </button>
        </nav>
      </div>

      {/* Slide-Up "More" Menu Sheet */}
      {moreDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end bg-black/45 backdrop-blur-xs animate-fade-in"
          onClick={() => setMoreDrawerOpen(false)}
        >
          <div
            className="w-full max-w-md mx-auto bg-[#FFFEFF] rounded-t-[32px] px-6 pt-3 pb-6 shadow-2xl border-t border-[#D8CEF8] space-y-4 max-h-[82vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag Handle Affordance */}
            <div className="w-10 h-1.5 bg-[#D8CEF8] rounded-full mx-auto mb-2" />

            <div className="flex items-center justify-between pb-3 border-b border-[#F3EFFF]">
              <div className="flex items-center gap-2">
                <Grid className="w-4 h-4 text-[#7857DE]" />
                <h3 className="font-serif font-bold text-base text-[#211F28]">
                  Officer OS Modules
                </h3>
              </div>
              <button
                onClick={() => setMoreDrawerOpen(false)}
                aria-label="Close modules drawer"
                className="w-8 h-8 rounded-full bg-[#F3EFFF] flex items-center justify-center text-[#777382] hover:text-[#211F28]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Special Operation Cards (Liquid Glass Collage) */}
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleNav('fitness_tracker')}
                className="p-3 rounded-2xl bg-gradient-to-br from-[#E6FFFA] to-[#F3EFFF] text-left transition-all hover:scale-[1.02] flex flex-col justify-between border border-[#A7F3D0] shadow-xs group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-7 h-7 rounded-lg bg-white/80 flex items-center justify-center">
                    <Activity className="w-4 h-4 text-[#047857]" />
                  </div>
                  <span className="text-[8px] font-mono uppercase tracking-wider text-[#047857] font-bold">1,600m</span>
                </div>
                <div>
                  <div className="text-xs font-bold text-[#211F28] group-hover:text-[#047857] transition-colors">Operation Run</div>
                  <div className="text-[10px] text-[#6E6878]">Running &amp; Stamina</div>
                </div>
              </button>

              <button
                onClick={() => handleNav('operation_apex')}
                className="p-3 rounded-2xl bg-gradient-to-br from-[#F3EFFF] to-[#FCE7F3] text-left transition-all hover:scale-[1.02] flex flex-col justify-between border border-[#D8CEF8] shadow-xs group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-7 h-7 rounded-lg bg-white/80 flex items-center justify-center">
                    <Dumbbell className="w-4 h-4 text-[#7857DE]" />
                  </div>
                  <span className="text-[8px] font-mono uppercase tracking-wider text-[#7857DE] font-bold">Physique</span>
                </div>
                <div>
                  <div className="text-xs font-bold text-[#211F28] group-hover:text-[#7857DE] transition-colors">Operation Apex</div>
                  <div className="text-[10px] text-[#6E6878]">Skin &amp; Body Only</div>
                </div>
              </button>

              <button
                onClick={() => handleNav('operation_iron_mind')}
                className="p-3 rounded-2xl bg-gradient-to-br from-[#FCE7F3] to-[#FEF9C3] text-left transition-all hover:scale-[1.02] flex flex-col justify-between border border-[#FBCFE8] shadow-xs group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-7 h-7 rounded-lg bg-white/80 flex items-center justify-center">
                    <HeartPulse className="w-4 h-4 text-[#BE185D]" />
                  </div>
                  <span className="text-[8px] font-mono uppercase tracking-wider text-[#BE185D] font-bold">Recovery</span>
                </div>
                <div>
                  <div className="text-xs font-bold text-[#211F28] group-hover:text-[#BE185D] transition-colors">Iron Mind</div>
                  <div className="text-[10px] text-[#6E6878]">Sleep &amp; Veg Fuel</div>
                </div>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => handleNav('practice_lab')}
                className="p-3.5 rounded-2xl bg-[#F3EFFF] hover:bg-[#E9E2FF] text-left transition-colors flex flex-col justify-between"
              >
                <FileCheck2 className="w-5 h-5 text-[#BE185D] mb-2" />
                <div>
                  <div className="text-xs font-bold text-[#211F28]">Practice Lab</div>
                  <div className="text-[10px] text-[#777382]">NDA Mock Exams &amp; PYQ</div>
                </div>
              </button>

              <button
                onClick={() => handleNav('revision_vault')}
                className="p-3.5 rounded-2xl bg-[#F3EFFF] hover:bg-[#E9E2FF] text-left transition-colors flex flex-col justify-between"
              >
                <BookmarkCheck className="w-5 h-5 text-[#854D0E] mb-2" />
                <div>
                  <div className="text-xs font-bold text-[#211F28]">Mistake Vault</div>
                  <div className="text-[10px] text-[#777382]">{mistakes.length} error(s) logged</div>
                </div>
              </button>

              <button
                onClick={() => handleNav('fitness_tracker')}
                className="p-3.5 rounded-2xl bg-[#F3EFFF] hover:bg-[#E9E2FF] text-left transition-colors flex flex-col justify-between"
              >
                <Activity className="w-5 h-5 text-[#047857] mb-2" />
                <div>
                  <div className="text-xs font-bold text-[#211F28]">Running &amp; Stamina</div>
                  <div className="text-[10px] text-[#777382]">1,600m splits &amp; stopwatch</div>
                </div>
              </button>

              <button
                onClick={() => handleNav('creative_studio')}
                className="p-3.5 rounded-2xl bg-[#F3EFFF] hover:bg-[#E9E2FF] text-left transition-colors flex flex-col justify-between"
              >
                <Film className="w-5 h-5 text-[#7C3AED] mb-2" />
                <div>
                  <div className="text-xs font-bold text-[#211F28]">Creative Studio</div>
                  <div className="text-[10px] text-[#777382]">Cinematography & reels</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setMoreDrawerOpen(false);
                  setIsNdaImportModalOpen(true);
                }}
                className="p-3.5 rounded-2xl bg-[#FEF9C3] hover:bg-[#FEF08A] text-left transition-colors flex flex-col justify-between"
              >
                <FileJson className="w-5 h-5 text-[#854D0E] mb-2" />
                <div>
                  <div className="text-xs font-bold text-[#854D0E]">Migration Hub</div>
                  <div className="text-[10px] text-[#A16207]">Inspect & import data</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setMoreDrawerOpen(false);
                  setIsMemoryModalOpen(true);
                }}
                className="p-3.5 rounded-2xl bg-[#FCE7F3] hover:bg-[#FBCFE8] text-left transition-colors flex flex-col justify-between"
              >
                <Brain className="w-5 h-5 text-[#9D174D] mb-2" />
                <div>
                  <div className="text-xs font-bold text-[#9D174D]">Memory Vault</div>
                  <div className="text-[10px] text-[#BE185D]">Preferences & directives</div>
                </div>
              </button>
            </div>

            <button
              onClick={() => handleNav('settings')}
              className="w-full py-3 px-4 rounded-2xl bg-[#19171E] text-white text-xs font-medium flex items-center justify-center gap-2 hover:bg-[#322F3B] transition-colors shadow-sm"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Settings, Profile & Data Sovereignty</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};
