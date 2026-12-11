import React from 'react';
import { Upload, Sparkles } from 'lucide-react';
import { useOfficer } from '../../context/OfficerContext';
import { sounds } from '../../data/initialData';

export const FloatingUploadNotesButton: React.FC = () => {
  const {
    isCoachingUploadOpen,
    setIsCoachingUploadOpen,
    coachingKits,
  } = useOfficer();

  const handleOpenUploadModal = () => {
    sounds.playClick();
    setIsCoachingUploadOpen(true);
  };

  return (
    <div
      className="fixed bottom-20 sm:bottom-5 right-16 sm:right-36 z-40 flex flex-col items-end pointer-events-none select-none"
      role="region"
      aria-label="Quick Upload Daily Coaching Notes"
    >
      <button
        type="button"
        onClick={handleOpenUploadModal}
        data-testid="floating-upload-notes-btn"
        aria-label="Upload Daily Coaching Notes"
        title="Upload Daily Coaching Notes (Photos, PDFs, or Text)"
        className={`pointer-events-auto group h-10 sm:h-11 px-3 sm:px-4 rounded-full flex items-center justify-center gap-1.5 sm:gap-2 shadow-[0_10px_28px_rgba(120,87,222,0.34)] transition-all duration-200 border active:scale-95 backdrop-blur-xl cursor-pointer ${
          isCoachingUploadOpen
            ? 'bg-[#19171E] text-white border-white/25 ring-2 ring-[#28C8E8]/50'
            : 'bg-gradient-to-r from-[#7857DE] via-[#6B48D6] to-[#5835C4] hover:from-[#6946D2] hover:to-[#4B29B5] text-white border-white/35 hover:shadow-[0_12px_32px_rgba(120,87,222,0.48)]'
        }`}
      >
        <div className="relative flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white/18 border border-white/25 shrink-0">
          <Upload className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white group-hover:-translate-y-0.5 transition-transform duration-200" />
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#28C8E8] shadow-[0_0_6px_#28C8E8]"
          />
        </div>

        <span className="text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase whitespace-nowrap">
          Upload Notes
        </span>

        {coachingKits.length > 0 && (
          <span
            data-testid="floating-upload-notes-count"
            className="hidden md:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-white/15 border border-white/20 font-mono text-[10px] font-extrabold text-amber-200 tabular-nums"
          >
            <Sparkles className="w-2.5 h-2.5 text-amber-300" />
            <span>{coachingKits.length}</span>
          </span>
        )}
      </button>
    </div>
  );
};

