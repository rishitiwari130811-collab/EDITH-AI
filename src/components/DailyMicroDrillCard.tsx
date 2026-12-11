import React, { useState, useEffect } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Flame,
  Lightbulb,
  RefreshCw,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  DAILY_MICRO_DRILLS,
  MicroDrillQuestion,
  RankProgressSummary,
  getNextMicroDrill,
} from '../utils/retentionEngine';
import { sounds } from '../data/initialData';

interface DailyMicroDrillCardProps {
  rankSummary: RankProgressSummary;
  solvedIds: string[];
  onSolveMicroDrill: (drillId: string, xpEarned: number) => void;
  onOpenPracticeLab: () => void;
}

export const DailyMicroDrillCard: React.FC<DailyMicroDrillCardProps> = ({
  rankSummary,
  solvedIds,
  onSolveMicroDrill,
  onOpenPracticeLab,
}) => {
  const [currentDrill, setCurrentDrill] = useState<MicroDrillQuestion>(() => {
    const firstUnsolved = DAILY_MICRO_DRILLS.find((q) => !solvedIds.includes(q.id));
    return firstUnsolved || DAILY_MICRO_DRILLS[0];
  });

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [xpToast, setXpToast] = useState<number | null>(null);

  useEffect(() => {
    if (xpToast === null) return;
    const t = window.setTimeout(() => setXpToast(null), 2200);
    return () => window.clearTimeout(t);
  }, [xpToast]);

  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === currentDrill.correctIndex;
  const solvedCount = solvedIds.length;
  const totalDrills = DAILY_MICRO_DRILLS.length;

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    const correct = idx === currentDrill.correctIndex;
    if (correct) {
      sounds.playSuccess();
      const earned = solvedIds.includes(currentDrill.id)
        ? 10
        : currentDrill.xpReward;
      setXpToast(earned);
      onSolveMicroDrill(currentDrill.id, earned);
    } else {
      sounds.playClick();
      setXpToast(10);
      onSolveMicroDrill(currentDrill.id, 10);
    }
  };

  const handleNextQuestion = () => {
    sounds.playClick();
    const next = getNextMicroDrill(currentDrill.id, solvedIds);
    setCurrentDrill(next);
    setSelectedOption(null);
  };

  return (
    <section
      aria-label="Officer Rank Progression and 60-Second Rapid NDA Brain Spark"
      data-testid="daily-micro-drill-card"
      className="rounded-[24px] bg-[#FFFEFF] border border-[#E5DDF9] shadow-[0_4px_18px_rgba(120,87,222,0.06)] p-4 sm:p-5 space-y-3.5"
    >
      {/* Compact Top Strip: Officer Rank + XP Progress Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#F1ECFC]">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex flex-col items-center justify-center text-white shrink-0"
            style={{ backgroundColor: rankSummary.currentRank.badgeAccentHex }}
          >
            <Award className="w-4 h-4" />
            <span className="text-[8px] font-mono font-bold leading-none mt-0.5">
              {'★'.repeat(rankSummary.currentRank.insigniaStars)}
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap text-[10px] font-mono">
              <span className="font-bold uppercase tracking-wider text-[#7857DE]">
                {rankSummary.currentRank.shortRank}
              </span>
              <span className="text-[#A29DB1]" aria-hidden="true">·</span>
              <span className="font-semibold text-[#D97706] flex items-center gap-1 tabular-nums">
                <Flame className="w-3 h-3 text-[#F59E0B] fill-current" />
                <span>{rankSummary.streakDays}d Streak</span>
              </span>
            </div>

            <h2
              data-testid="officer-rank-title"
              className="font-serif font-bold text-base sm:text-lg text-[#211F28] tracking-tight truncate"
            >
              {rankSummary.currentRank.rankTitle}
            </h2>
          </div>
        </div>

        {/* Compact XP Progress Pill */}
        <div className="w-full sm:w-[260px] shrink-0 bg-[#FAF8FF] border border-[#E5DDF9] rounded-xl px-3 py-2 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
            <span className="font-bold text-[#211F28] flex items-center gap-1">
              <Zap className="w-3 h-3 text-[#7857DE]" />
              <span data-testid="officer-total-xp">{rankSummary.totalXp} XP</span>
            </span>
            {rankSummary.nextRank ? (
              <span className="text-[10px] text-[#6E6A7C]">
                {rankSummary.xpNeededForNextRank} XP to{' '}
                <strong className="text-[#7857DE]">{rankSummary.nextRank.shortRank}</strong>
              </span>
            ) : (
              <span className="text-[10px] font-bold text-[#059669]">Max Rank</span>
            )}
          </div>

          <div className="w-full h-1.5 rounded-full bg-[#E9E2FF] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#7857DE] to-[#0D9488] transition-all duration-500"
              style={{ width: `${rankSummary.progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Compact Rapid-Fire Question + Explanation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-8 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-[#7857DE] uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-[#7857DE]" />
              <span>60s Rapid Brain Spark · {currentDrill.subject}</span>
              <span className="text-[#A29DB1]" aria-hidden="true">·</span>
              <span className="text-[#6E6A7C] tabular-nums">{solvedCount}/{totalDrills} Solved</span>
            </div>

            {xpToast !== null && (
              <span
                data-testid="micro-drill-xp-toast"
                className="text-[11px] font-mono font-bold text-[#059669] tabular-nums"
              >
                +{xpToast} XP!
              </span>
            )}
          </div>

          <h3
            data-testid="micro-drill-question-text"
            className="font-serif font-bold text-sm sm:text-base text-[#211F28] leading-snug"
          >
            {currentDrill.question}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {currentDrill.options.map((opt, idx) => {
              const isThisSelected = selectedOption === idx;
              const isThisCorrect = idx === currentDrill.correctIndex;

              let btnStyle =
                'bg-[#FAF8FF] hover:bg-[#F3EFFF] text-[#211F28] border-[#DFD6F7]';
              if (isAnswered) {
                if (isThisCorrect) {
                  btnStyle = 'bg-[#E6FFFA] text-[#065F46] border-[#10B981] font-bold';
                } else if (isThisSelected && !isThisCorrect) {
                  btnStyle = 'bg-[#FCE7F3] text-[#9D174D] border-[#F43F5E]';
                } else {
                  btnStyle = 'bg-[#FAF8FF]/60 text-[#6E6A7C] border-[#EBE4FA] opacity-75';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  data-testid={`micro-drill-option-${idx}`}
                  className={`px-3 py-2 rounded-xl border text-left text-xs font-medium transition flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${btnStyle}`}
                >
                  <span className="truncate">
                    <strong className="font-mono mr-1.5">
                      {String.fromCharCode(65 + idx)}.
                    </strong>
                    {opt}
                  </span>
                  {isAnswered && isThisCorrect && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                  )}
                  {isAnswered && isThisSelected && !isThisCorrect && (
                    <XCircle className="w-3.5 h-3.5 text-[#E11D48] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 4 Cols: Compact Intuition & Next Button */}
        <div className="lg:col-span-4 rounded-xl bg-[#FAF8FF] border border-[#E5DDF9] p-3.5 flex flex-col justify-between gap-2.5">
          {!isAnswered ? (
            <div className="text-xs text-[#6E6A7C] leading-relaxed">
              <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-[#7857DE] uppercase mb-1">
                <Lightbulb className="w-3 h-3 text-[#D97706]" />
                <span>Commerce Intuition</span>
              </div>
              Select an answer to unlock the shortcut and earn <strong className="text-[#7857DE]">+{currentDrill.xpReward} XP</strong>.
            </div>
          ) : (
            <div data-testid="micro-drill-explanation" className="space-y-1">
              <div
                className={`text-[10px] font-mono font-bold uppercase ${
                  isCorrect ? 'text-[#059669]' : 'text-[#B45309]'
                }`}
              >
                {isCorrect ? 'Direct Hit! +30 XP' : 'Commerce Shortcut (+10 XP)'}
              </div>
              <p className="text-xs text-[#211F28] leading-snug">
                {currentDrill.commerceAnalogy}
              </p>
            </div>
          )}

          <div className="flex items-center gap-2 pt-2 border-t border-[#E5DDF9]/70">
            <button
              type="button"
              onClick={handleNextQuestion}
              data-testid="micro-drill-next-btn"
              className="flex-1 px-3 py-1.5 rounded-xl bg-[#19171E] hover:bg-[#2D2A37] text-white text-[11px] font-semibold flex items-center justify-center gap-1.5 transition active:scale-95 whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className="w-3 h-3 text-[#28C8E8]" />
              <span>Next Question</span>
            </button>

            <button
              type="button"
              onClick={onOpenPracticeLab}
              className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#F3EFFF] text-[#7857DE] border border-[#DFD6F7] text-[11px] font-semibold flex items-center gap-0.5 transition whitespace-nowrap cursor-pointer"
            >
              <span>Lab</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
