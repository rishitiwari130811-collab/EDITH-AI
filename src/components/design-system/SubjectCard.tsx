import React from 'react';
import { SubjectIllustration } from './SubjectIllustration';
import { SUBJECT_THEMES } from './tokens';
import { sounds } from '../../data/initialData';
import { Bookmark } from 'lucide-react';

interface SubjectCardProps {
  subject: string;
  topicCount: number;
  masteredCount: number;
  accuracy: number;
  onClick: () => void;
  className?: string;
}

export const SubjectCard: React.FC<SubjectCardProps> = ({
  subject,
  topicCount,
  masteredCount,
  accuracy,
  onClick,
  className = '',
}) => {
  const theme = SUBJECT_THEMES[subject] || {
    bg: '#FCE7F3',
    badgeBg: '#FCE7F3',
    badgeText: '#9D174D',
    accent: '#BE185D',
    illustration: 'math',
  };

  const getIllustrationType = (subj: string) => {
    switch (subj) {
      case 'Mathematics':
        return 'math';
      case 'Physics':
        return 'physics';
      case 'Chemistry':
        return 'chemistry';
      case 'Biology':
        return 'biology';
      case 'English':
        return 'english';
      case 'General Science':
        return 'science';
      case 'History & Polity':
        return 'history';
      case 'Geography & Current Affairs':
        return 'geography';
      default:
        return 'math';
    }
  };

  return (
    <button
      type="button"
      onClick={() => {
        sounds.playClick();
        onClick();
      }}
      className={`group w-[210px] sm:w-[240px] shrink-0 text-left bg-[#FFFEFF] rounded-[28px] p-3 border border-[#EBE4FA] shadow-[0_4px_20px_rgba(185,164,245,0.16)] hover:shadow-[0_10px_32px_rgba(120,87,222,0.22)] hover:border-[#B9A4F5] hover:-translate-y-1 active:scale-98 transition-all duration-200 cursor-pointer flex flex-col justify-between ${className}`}
    >
      {/* Visual Artwork Cover */}
      <div className="relative w-full h-[140px] sm:h-[155px] rounded-[22px] overflow-hidden mb-3">
        <div className="w-full h-full transition-transform duration-300 group-hover:scale-105">
          <SubjectIllustration
            type={getIllustrationType(subject) as any}
            className="w-full h-full object-cover"
          />
        </div>
        {/* Floating Bookmark */}
        <div className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-[#211F28] shadow-xs">
          <Bookmark className="w-3.5 h-3.5 fill-[#211F28]/10" />
        </div>
      </div>

      {/* Card Info */}
      <div className="px-1 pb-1 w-full">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#777382] uppercase tracking-wider mb-1">
          <span>{topicCount} Topics</span>
          <span>·</span>
          <span className="text-[#10B981]">{masteredCount} Mastered</span>
        </div>

        <h4 className="font-serif font-bold text-sm sm:text-base text-[#211F28] leading-tight group-hover:text-[#7857DE] transition-colors line-clamp-1">
          {subject}
        </h4>

        {/* Animated Progress bar */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex-1 h-1.5 rounded-full bg-[#F3EFFF] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${Math.max(12, accuracy)}%`,
                backgroundColor: theme.accent,
              }}
            />
          </div>
          <span className="font-mono text-[10px] font-bold text-[#211F28] tabular-nums">
            {accuracy}%
          </span>
        </div>
      </div>
    </button>
  );
};
