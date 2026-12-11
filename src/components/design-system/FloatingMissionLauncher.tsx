import React, { useState, useEffect, useRef } from 'react';
import { useOfficer } from '../../context/OfficerContext';
import { sounds } from '../../data/initialData';
import { Dumbbell, HeartPulse, X, Compass, Timer } from 'lucide-react';

export const FloatingMissionLauncher: React.FC = () => {
  const { activeTab, setActiveTab } = useOfficer();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  const handleSelect = (tab: 'operation_apex' | 'operation_iron_mind' | 'fitness_tracker') => {
    sounds.playSuccess();
    setActiveTab(tab);
    setIsOpen(false);
  };

  const isModuleActive =
    activeTab === 'operation_apex' ||
    activeTab === 'operation_iron_mind' ||
    activeTab === 'fitness_tracker';

  return (
    <div
      ref={containerRef}
      className="fixed bottom-20 sm:bottom-5 right-3.5 sm:right-5 z-[45] flex flex-col items-end pointer-events-none select-none"
      role="region"
      aria-label="Operations Quick Launcher"
    >
      {isOpen && (
        <div className="flex flex-col items-end gap-2.5 mb-3 pointer-events-auto animate-in fade-in slide-in-from-bottom-3 duration-200">
          <div
            className="fixed inset-0 bg-[#211F28]/25 backdrop-blur-[2px] z-[-1] pointer-events-auto"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />

          {/* Option 1: Operation Run (Running & Stamina) */}
          <button
            onClick={() => handleSelect('fitness_tracker')}
            className={`group flex items-center gap-3 pl-3.5 pr-4 py-2.5 rounded-full shadow-lg border transition-all duration-200 active:scale-95 backdrop-blur-xl ${
              activeTab === 'fitness_tracker'
                ? 'bg-[#E6FFFA]/95 text-[#047857] border-[#0D9488]'
                : 'bg-white/90 text-[#211F28] border-[#D8CEF8] hover:border-[#0D9488]'
            }`}
            aria-label="Open Operation Run: Running & Stamina"
          >
            <div className="w-8 h-8 rounded-full bg-[#CFF3E7] flex items-center justify-center text-[#047857]">
              <Timer className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-[10px] font-mono tracking-widest text-[#047857] uppercase font-bold leading-none">
                Op. Run
              </div>
              <div className="text-xs font-bold text-[#211F28] leading-tight">
                Running &amp; Stamina
              </div>
            </div>
          </button>

          {/* Option 2: Operation Apex (Skin & Body Only) */}
          <button
            onClick={() => handleSelect('operation_apex')}
            className={`group flex items-center gap-3 pl-3.5 pr-4 py-2.5 rounded-full shadow-lg border transition-all duration-200 active:scale-95 backdrop-blur-xl ${
              activeTab === 'operation_apex'
                ? 'bg-[#F3EFFF]/95 text-[#7857DE] border-[#7857DE]'
                : 'bg-white/90 text-[#211F28] border-[#D8CEF8] hover:border-[#7857DE]'
            }`}
            aria-label="Open Operation Apex: Skin & Body"
          >
            <div className="w-8 h-8 rounded-full bg-[#E9E2FF] flex items-center justify-center text-[#7857DE]">
              <Dumbbell className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-[10px] font-mono tracking-widest text-[#7857DE] uppercase font-bold leading-none">
                Op. Apex
              </div>
              <div className="text-xs font-bold text-[#211F28] leading-tight">
                Skin &amp; Body Aesthetics
              </div>
            </div>
          </button>

          {/* Option 3: Operation Iron Mind (Recovery, Sleep & Fuel) */}
          <button
            onClick={() => handleSelect('operation_iron_mind')}
            className={`group flex items-center gap-3 pl-3.5 pr-4 py-2.5 rounded-full shadow-lg border transition-all duration-200 active:scale-95 backdrop-blur-xl ${
              activeTab === 'operation_iron_mind'
                ? 'bg-[#FCE7F3]/95 text-[#9D174D] border-[#BE185D]'
                : 'bg-white/90 text-[#211F28] border-[#D8CEF8] hover:border-[#BE185D]'
            }`}
            aria-label="Open Operation Iron Mind: Recovery & Fuel"
          >
            <div className="w-8 h-8 rounded-full bg-[#F5B5DF]/50 flex items-center justify-center text-[#9D174D]">
              <HeartPulse className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-[10px] font-mono tracking-widest text-[#9D174D] uppercase font-bold leading-none">
                Op. Iron Mind
              </div>
              <div className="text-xs font-bold text-[#211F28] leading-tight">
                Recovery, Sleep &amp; Fuel
              </div>
            </div>
          </button>
        </div>
      )}

      {/* Main Trigger Button (Compact icon button on mobile so it never obscures card copy, labeled pill on sm+) */}
      <button
        onClick={() => {
          sounds.playClick();
          setIsOpen(!isOpen);
        }}
        aria-expanded={isOpen}
        aria-label="Toggle Mission Operations launcher"
        title="Operations Quick Launcher"
        className={`pointer-events-auto h-11 w-11 sm:w-auto sm:px-4 rounded-full flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(25,23,30,0.18)] transition-all duration-200 border active:scale-95 backdrop-blur-xl ${
          isOpen
            ? 'bg-[#19171E] text-white border-white/20'
            : isModuleActive
            ? 'bg-[#7857DE] text-white border-white/60 ring-2 ring-[#B9A4F5]/50'
            : 'bg-white/95 hover:bg-white text-[#211F28] border-[#D8CEF8]'
        }`}
      >
        <div className="relative flex items-center justify-center">
          {isOpen ? (
            <X className="w-4 h-4 text-[#F5B5DF] transition-transform duration-200" />
          ) : (
            <Compass
              className={`w-4 h-4 ${
                isModuleActive ? 'text-[#28C8E8]' : 'text-[#7857DE]'
              } transition-transform duration-200`}
            />
          )}
        </div>

        <span className="hidden sm:inline text-xs font-mono font-bold tracking-wider uppercase pr-0.5">
          {isOpen ? 'Close' : 'Missions'}
        </span>
      </button>
    </div>
  );
};
