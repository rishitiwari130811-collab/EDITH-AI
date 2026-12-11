import React from 'react';
import { Sparkles, X } from 'lucide-react';
import { APPROVED_EDITH_ASSETS } from '../utils/edithCompanionEngine';
import { EdithCore } from './EdithCore';

interface EdithPortraitProps {
  onDismiss?: () => void;
  compact?: boolean;
  className?: string;
}

export const EdithPortrait: React.FC<EdithPortraitProps> = ({
  onDismiss,
  compact = false,
  className = '',
}) => {
  return (
    <div
      className={`relative group rounded-3xl overflow-hidden transition-all duration-300 animate-in fade-in zoom-in-95 ${className} ${
        compact ? 'max-w-xs' : 'max-w-sm sm:max-w-md'
      }`}
    >
      {/* Pastel Lavender & Deep Navy Glassmorphism Frame */}
      <div className="relative rounded-3xl p-3.5 sm:p-4 bg-gradient-to-b from-[#F5F2FF] via-[#EAE3FF] to-[#18152B] border border-violet-300/60 dark:border-violet-500/30 backdrop-blur-2xl shadow-[0_14px_40px_rgba(109,40,217,0.16)]">
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-violet-300/50 text-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-violet-600" />
            <span className="font-semibold text-[#211F28]">
              EDITH · Your Study Partner & Coach
            </span>
          </div>

          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="text-slate-600 hover:text-slate-900 p-1 rounded-lg hover:bg-violet-200/50 transition"
              title="Minimize portrait"
              aria-label="Minimize portrait"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Approved EDITH 3D Anime Character Render */}
        <div className="relative rounded-2xl overflow-hidden aspect-[4/3] sm:aspect-square bg-gradient-to-b from-[#EDE7FF] via-[#DDD2FF] to-[#1D1934] border border-violet-200/80 shadow-inner flex items-end justify-center">
          <img
            src={APPROVED_EDITH_ASSETS.characterStudioRender}
            alt="EDITH — Friendly Anime 3D AI Companion"
            referrerPolicy="no-referrer"
            className="h-[115%] w-auto object-contain object-top translate-y-[10%] transition-transform duration-700 group-hover:scale-[1.03]"
            loading="eager"
          />

          {/* Secondary Original EDITH Orb */}
          <div className="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-[#111526]/90 border border-cyan-400/50 flex items-center justify-center shadow-md">
            <div className="scale-[0.6]">
              <EdithCore size="sm" state="idle" interactive={false} />
            </div>
          </div>

          {/* Warm Companion Caption */}
          <div className="absolute bottom-3 left-3 right-16 px-3 py-1.5 rounded-xl bg-[#131629]/85 backdrop-blur-md border border-white/15 text-[11px] text-violet-100">
            “Hi, I’m EDITH. Your study partner, coach and mission companion.”
          </div>
        </div>
      </div>
    </div>
  );
};
