import React, { useState } from 'react';
import { SubjectIllustration } from './SubjectIllustration';
import { sounds } from '../../data/initialData';
import { Play, ArrowRight, ChevronLeft, ChevronRight, CheckCircle2, Zap } from 'lucide-react';

interface ContinueLearningCardProps {
  title: string;
  subject: string;
  commercePrerequisite: string;
  accuracy: number;
  topicIndex?: number;
  totalTopics?: number;
  isMastered?: boolean;
  onContinue: () => void;
  onNextTopic?: () => void;
  onPrevTopic?: () => void;
  onBoostMastery?: () => void;
  className?: string;
}

function mapSubjectToIllustration(
  subject: string
): 'math' | 'physics' | 'chemistry' | 'biology' | 'english' | 'history' | 'geography' {
  const s = subject.toLowerCase();
  if (s.includes('phys')) return 'physics';
  if (s.includes('chem')) return 'chemistry';
  if (s.includes('bio')) return 'biology';
  if (s.includes('eng')) return 'english';
  if (s.includes('hist') || s.includes('pol')) return 'history';
  if (s.includes('geog') || s.includes('current')) return 'geography';
  return 'math';
}

export const ContinueLearningCard: React.FC<ContinueLearningCardProps> = ({
  title,
  subject,
  commercePrerequisite,
  accuracy,
  topicIndex = 0,
  totalTopics = 1,
  isMastered = false,
  onContinue,
  onNextTopic,
  onPrevTopic,
  onBoostMastery,
  className = '',
}) => {
  const [localAccuracyBoost, setLocalAccuracyBoost] = useState(0);
  const displayedAccuracy = Math.min(100, accuracy + localAccuracyBoost);

  const handleBoostClick = () => {
    sounds.playSuccess();
    setLocalAccuracyBoost((prev) => Math.min(100 - accuracy, prev + 10));
    if (onBoostMastery) {
      onBoostMastery();
    }
  };

  return (
    <div
      className={`h-full rounded-[28px] bg-[#FFFEFF] p-5 sm:p-6 border border-[#E5DDF9] shadow-[0_6px_24px_rgba(120,87,222,0.08)] flex flex-col justify-between relative overflow-hidden ${className}`}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5">
        {/* Visual Artwork Thumbnail (Dynamic per subject) */}
        <div className="relative w-full sm:w-[136px] h-[136px] rounded-[20px] overflow-hidden shrink-0 border border-[#F0EBFC]">
          <SubjectIllustration
            type={mapSubjectToIllustration(subject)}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
          <button
            onClick={() => {
              sounds.playSuccess();
              onContinue();
            }}
            className="absolute inset-0 m-auto w-11 h-11 rounded-full bg-white/95 text-[#211F28] hover:scale-105 active:scale-95 transition-transform flex items-center justify-center shadow-md cursor-pointer"
            title="Continue drill"
            aria-label="Continue drill"
          >
            <Play className="w-4 h-4 fill-current ml-0.5" />
          </button>
        </div>

        {/* Content & Topic Switcher */}
        <div className="flex-1 min-w-0 text-left w-full">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#7857DE] min-w-0">
              <span>Continue Mission</span>
              <span className="text-[#A29DB1]" aria-hidden="true">·</span>
              <span className="text-[#6E6A7C] normal-case tracking-normal font-medium truncate">
                {subject}
              </span>
            </div>

            {onNextTopic && totalTopics > 1 && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setLocalAccuracyBoost(0);
                    if (onPrevTopic) onPrevTopic();
                  }}
                  data-testid="continue-card-prev-topic"
                  aria-label="Previous syllabus topic"
                  className="w-6 h-6 rounded-lg bg-[#FAF8FF] hover:bg-[#F3EFFF] border border-[#DFD6F7] flex items-center justify-center text-[#6E6A7C] hover:text-[#211F28] transition cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-[10px] font-mono text-[#6E6A7C] tabular-nums px-0.5">
                  {topicIndex + 1}/{totalTopics}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setLocalAccuracyBoost(0);
                    onNextTopic();
                  }}
                  data-testid="continue-card-next-topic"
                  aria-label="Next syllabus topic"
                  className="w-6 h-6 rounded-lg bg-[#FAF8FF] hover:bg-[#F3EFFF] border border-[#DFD6F7] flex items-center justify-center text-[#6E6A7C] hover:text-[#211F28] transition cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <h3
            data-testid="continue-card-topic-title"
            className="font-serif font-bold text-lg sm:text-xl text-[#211F28] leading-snug line-clamp-2"
          >
            {title}
          </h3>

          <p className="text-xs text-[#6E6A7C] mt-1.5 line-clamp-2 leading-relaxed">
            <strong className="text-[#211F28] font-semibold">Commerce Anchor:</strong>{' '}
            {commercePrerequisite}
          </p>
        </div>
      </div>

      <div className="mt-5 pt-3.5 border-t border-[#F1ECFC] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex flex-col">
            <span className="text-[10px] font-medium uppercase tracking-wider text-[#6E6A7C]">
              Mastery Score
            </span>
            <span
              data-testid="continue-card-accuracy"
              className="font-mono text-sm font-bold text-[#047857] tabular-nums"
            >
              {displayedAccuracy}% {isMastered || displayedAccuracy >= 90 ? '· Mastered' : ''}
            </span>
          </div>
          <div className="hidden xs:block w-16 h-1.5 rounded-full bg-[#F1ECFC] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#10B981] transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(10, displayedAccuracy))}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleBoostClick}
            data-testid="continue-card-boost-mastery"
            className="px-3 py-2 rounded-xl bg-[#FAF8FF] hover:bg-[#E6FFFA] text-[#047857] border border-[#A7F3D0] text-xs font-semibold flex items-center gap-1 transition active:scale-95 whitespace-nowrap cursor-pointer"
            title="Log quick revision boost (+10% mastery & +20 XP)"
          >
            <Zap className="w-3.5 h-3.5 text-[#059669]" />
            <span>+10% Mastery</span>
          </button>

          <button
            onClick={() => {
              sounds.playClick();
              onContinue();
            }}
            className="px-4 py-2 rounded-xl bg-[#19171E] hover:bg-[#2D2A37] text-white text-xs font-semibold flex items-center gap-1.5 transition-transform active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Continue Drill</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

