import React, { useState } from 'react';
import { useOfficer } from '../context/OfficerContext';
import { sounds } from '../data/initialData';
import { Sparkles, X, Check, Clock, AlertTriangle, Layers, BookOpen } from 'lucide-react';
import { Question } from '../types';

export const GenerateMockModal: React.FC = () => {
  const { generateMockModalOpen, setGenerateMockModalOpen, startExam } = useOfficer();

  const [paperType, setPaperType] = useState<'Mathematics' | 'GAT' | 'Combined'>('Mathematics');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [durationMinutes, setDurationMinutes] = useState<number>(30);
  const [includePYQ, setIncludePYQ] = useState<boolean>(true);
  const [difficulty, setDifficulty] = useState<'Foundation' | 'Moderate' | 'Officer Standard'>('Foundation');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!generateMockModalOpen) return null;

  const handleGenerate = async () => {
    sounds.playClick();
    setIsGenerating(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/generate-mock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paperType,
          questionCount,
          durationMinutes,
          includePYQ,
          difficulty,
        }),
      });

      if (!res.ok) {
        throw new Error(`Generation failed with status ${res.status}`);
      }

      const data = await res.json();
      const generatedQuestions: Question[] = data.questions || [];

      if (!generatedQuestions.length) {
        throw new Error('No questions received from exam generator');
      }

      sounds.playCompleteChime();
      setGenerateMockModalOpen(false);

      const title = `${paperType} Mock Drill (${generatedQuestions.length} Questions • ${durationMinutes} Mins)`;
      startExam(generatedQuestions, durationMinutes, title);
    } catch (err: any) {
      console.error('Failed to generate mock exam:', err);
      setErrorMessage(
        err?.message || 'Failed to reach exam generation service. Please check connection.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3.5 sm:p-5 overflow-y-auto">
      <div className="bg-[#0B1120] border border-slate-700 max-w-xl w-full p-6 sm:p-8 rounded-3xl shadow-2xl relative space-y-5 my-8 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              <span className="text-xs text-cyan-400 font-bold uppercase tracking-wider">
                Gemini AI Mock Examination Architect
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
              Configure NDA I 2027 Mock Paper
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Adheres strictly to official UPSC syllabus weighting, Commerce foundational math, and negative marking.
            </p>
          </div>
          <button
            onClick={() => {
              sounds.playClick();
              setGenerateMockModalOpen(false);
            }}
            className="text-slate-400 hover:text-white p-1 rounded-full bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-rose-950/60 border border-rose-800 text-rose-200 text-xs flex items-center space-x-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Paper Selection */}
        <div className="space-y-2">
          <label className="text-xs text-slate-300 font-semibold block uppercase tracking-wider">
            1. Target Paper & Subject Weighting
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setPaperType('Mathematics');
              }}
              className={`p-3.5 rounded-2xl border text-left transition text-xs ${
                paperType === 'Mathematics'
                  ? 'bg-gradient-to-br from-blue-900/50 to-cyan-900/40 border-cyan-400 text-white shadow-sm'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="font-bold text-white text-sm">Paper I: Mathematics</div>
              <div className="text-[11px] text-cyan-300 mt-1 font-semibold">
                +2.5 / -0.833 Marks
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                Calculus, Trig, Algebra, Matrices
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setPaperType('GAT');
              }}
              className={`p-3.5 rounded-2xl border text-left transition text-xs ${
                paperType === 'GAT'
                  ? 'bg-gradient-to-br from-blue-900/50 to-cyan-900/40 border-cyan-400 text-white shadow-sm'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="font-bold text-white text-sm">Paper II: GAT</div>
              <div className="text-[11px] text-cyan-300 mt-1 font-semibold">
                +4.0 / -1.333 Marks
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                English, Science, History, Polity
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setPaperType('Combined');
              }}
              className={`p-3.5 rounded-2xl border text-left transition text-xs ${
                paperType === 'Combined'
                  ? 'bg-gradient-to-br from-blue-900/50 to-cyan-900/40 border-cyan-400 text-white shadow-sm'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="font-bold text-white text-sm">Full NDA Mock</div>
              <div className="text-[11px] text-amber-300 mt-1 font-semibold">
                Dual Marking Scheme
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                Balanced Full Simulation
              </div>
            </button>
          </div>
        </div>

        {/* Question Count & Duration */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs text-slate-300 font-semibold block uppercase tracking-wider">
              2. Question Count
            </label>
            <div className="grid grid-cols-4 gap-2 text-xs">
              {[6, 10, 25, 50].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setQuestionCount(num);
                  }}
                  className={`py-2 rounded-xl border transition font-bold ${
                    questionCount === num
                      ? 'bg-cyan-500 border-cyan-500 text-black'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {num} Qs
                </button>
              ))}
            </div>
            <div className="text-[11px] text-slate-500">
              Mini-drills recommended for high-retention practice.
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-300 font-semibold block uppercase tracking-wider">
              3. Examination Duration
            </label>
            <div className="grid grid-cols-4 gap-2 text-xs">
              {[15, 30, 60, 150].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setDurationMinutes(mins);
                  }}
                  className={`py-2 rounded-xl border transition font-bold ${
                    durationMinutes === mins
                      ? 'bg-amber-400 border-amber-400 text-black'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {mins === 150 ? '2.5h' : `${mins}m`}
                </button>
              ))}
            </div>
            <div className="text-[11px] text-slate-500">
              {durationMinutes === 150 ? 'Full official UPSC duration' : 'Custom practice timer'}
            </div>
          </div>
        </div>

        {/* Question Sourcing & Difficulty */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Include Verified PYQ Toggle */}
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">
                Include Verified PYQs
              </span>
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setIncludePYQ(!includePYQ);
                }}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center ${
                  includePYQ ? 'bg-cyan-500 justify-end' : 'bg-slate-700 justify-start'
                }`}
              >
                <div className="w-5 h-5 rounded-full bg-white shadow-md"></div>
              </button>
            </div>
            <p className="text-[11px] text-slate-400 leading-tight">
              Blends authentic past UPSC questions with fresh Gemini AI variations. Every question is clearly badged.
            </p>
          </div>

          {/* Difficulty Level */}
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
            <label className="text-xs font-bold text-white block">
              Pedagogical Difficulty
            </label>
            <div className="flex rounded-xl border border-slate-700 overflow-hidden text-xs">
              {(['Foundation', 'Moderate', 'Officer Standard'] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setDifficulty(diff);
                  }}
                  className={`flex-1 py-1.5 transition text-[11px] font-semibold ${
                    difficulty === diff
                      ? 'bg-cyan-500 text-black'
                      : 'bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  {diff.split(' ')[0]}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-400 leading-tight">
              {difficulty === 'Foundation'
                ? 'Commerce-friendly intuition and step-by-step numbers.'
                : difficulty === 'Moderate'
                ? 'Standard NDA paper distribution.'
                : 'UPSC top percentile level.'}
            </p>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            type="button"
            disabled={isGenerating}
            onClick={handleGenerate}
            className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs sm:text-sm font-bold uppercase tracking-wider rounded-2xl shadow-[0_0_25px_rgba(56,189,248,0.3)] flex items-center justify-center space-x-2 transition active:scale-95 disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                <span>Generating Examination from Syllabus...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-cyan-200" />
                <span>Generate & Launch Examination</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
