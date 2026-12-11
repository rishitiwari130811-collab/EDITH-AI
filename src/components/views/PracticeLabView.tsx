import React, { useState } from 'react';
import { useOfficer } from '../../context/OfficerContext';
import { sounds } from '../../data/initialData';
import {
  FileCheck2,
  Sparkles,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  BookmarkPlus,
  Play,
  RotateCcw,
  Award,
  Layers,
} from 'lucide-react';
import { Question } from '../../types';

export const PracticeLabView: React.FC = () => {
  const {
    questions,
    activeExam,
    startExam,
    selectExamAnswer,
    toggleExamReview,
    nextExamQuestion,
    prevExamQuestion,
    jumpToExamQuestion,
    submitExam,
    exitExam,
    setGenerateMockModalOpen,
  } = useOfficer();

  const [confirmSubmitModal, setConfirmSubmitModal] = useState(false);

  // If exam is NOT active and NOT submitted, show the Examination Launchpad
  if (!activeExam.isActive && !activeExam.isSubmitted) {
    return (
      <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
        {/* Practice Lab Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#D8CEF8]/70 dark:border-slate-800/80">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono font-semibold text-[#7857DE] dark:text-cyan-400">
              <FileCheck2 className="w-4 h-4" />
              <span>OFFICIAL UPSC NDA PATTERN LAB</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#211F28] dark:text-white tracking-tight mt-1">
              Practice Arena &amp; Mock Engine
            </h1>
            <p className="text-xs sm:text-sm text-[#6E6A7C] dark:text-slate-400 mt-0.5">
              Official UPSC NDA marking: Maths (+2.5, -0.833) · GAT (+4.0, -1.333) with step-by-step Commerce derivations.
            </p>
          </div>

          <button
            onClick={() => {
              sounds.playClick();
              setGenerateMockModalOpen(true);
            }}
            className="px-5 py-2.5 bg-[#19171E] hover:bg-[#2D2A37] text-white text-xs sm:text-sm font-semibold rounded-2xl shadow-sm flex items-center space-x-2 transition active:scale-95 cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4 text-[#28C8E8]" />
            <span>Generate Full Mock (Gemini)</span>
          </button>
        </div>

        {/* Quick Launch Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <div className="p-5 rounded-3xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 backdrop-blur-xl space-y-3.5 transition shadow-sm">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-amber-400 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20">
                QUICK DRILL
              </span>
              <span className="text-slate-400 font-mono text-[11px]">6 Qs • 15 Mins</span>
            </div>
            <h3 className="font-bold text-base text-white">
              Verified PYQ Diagnostic
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Hand-verified authentic previous year questions from Trigonometry, Quadratics, Grammar, and Constitution.
            </p>
            <button
              onClick={() => startExam(questions, 15, 'Verified PYQ Diagnostic Drill')}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 font-semibold text-xs rounded-xl border border-slate-700 transition flex items-center justify-center space-x-2"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Start 6-Question Drill</span>
            </button>
          </div>

          <div className="p-5 rounded-3xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 backdrop-blur-xl space-y-3.5 transition shadow-sm">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-cyan-400 px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20">
                PAPER I
              </span>
              <span className="text-slate-400 font-mono text-[11px]">Maths Focus • 30 Mins</span>
            </div>
            <h3 className="font-bold text-base text-white">
              Commerce Mathematics Sectional
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Strict +2.5 / -0.833 scoring with zero-assumed derivations and commerce analogies for every question.
            </p>
            <button
              onClick={() => {
                const mathQs = questions.filter((q) => q.subject === 'Mathematics');
                startExam(mathQs.length ? mathQs : questions, 30, 'Mathematics Foundation Drill');
              }}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 font-semibold text-xs rounded-xl border border-slate-700 transition flex items-center justify-center space-x-2"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Start Math Paper</span>
            </button>
          </div>

          <div className="p-5 rounded-3xl bg-slate-900/70 border border-slate-800 hover:border-cyan-500/40 backdrop-blur-xl space-y-3.5 transition shadow-sm">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-blue-400 px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20">
                AI CUSTOM
              </span>
              <span className="text-slate-400 font-mono text-[11px]">Flexible Duration</span>
            </div>
            <h3 className="font-bold text-base text-white">
              Gemini Examination Generator
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Configure any custom question count, duration, and mix of verified PYQs with AI standard variations.
            </p>
            <button
              onClick={() => setGenerateMockModalOpen(true)}
              className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-semibold text-xs rounded-xl transition flex items-center justify-center space-x-2 active:scale-95 shadow-md"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-200" />
              <span>Open Mock Architect</span>
            </button>
          </div>
        </div>

        {/* Question Bank Preview */}
        <div className="p-5 rounded-3xl bg-slate-900/70 border border-slate-800 backdrop-blur-xl space-y-3 shadow-sm">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-white uppercase tracking-wider">
              Stored Question Bank ({questions.length} Items)
            </span>
            <span className="text-slate-400">
              Verified PYQs & AI Standard Questions
            </span>
          </div>

          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {questions.map((q) => (
              <div
                key={q.id}
                className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 flex items-center justify-between text-xs transition"
              >
                <div className="space-y-1 max-w-[85%]">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-800/50">
                      {q.sourceBadge}
                    </span>
                    <span className="text-slate-400 text-[11px]">{q.subject}</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-slate-300 text-[11px] font-medium">{q.topic}</span>
                  </div>
                  <div className="text-slate-200 font-medium truncate">{q.text}</div>
                </div>
                <span className="text-[10px] text-cyan-300 px-2 py-0.5 rounded-full bg-slate-800">
                  {q.difficulty}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ACTIVE EXAM ENVIRONMENT
  const currentQ = activeExam.questions[activeExam.currentIndex];
  const isMath = currentQ?.subject === 'Mathematics';
  const posMarks = isMath ? 2.5 : 4.0;
  const negMarks = isMath ? 0.833 : 1.333;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Active Examination Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div>
          <span className="text-sm sm:text-base font-bold text-white">
            {activeExam.paperTitle}
          </span>
          <div className="text-xs text-slate-400 mt-0.5">
            Marking Scheme: +{posMarks} correct | -{negMarks.toFixed(3)} incorrect
          </div>
        </div>

        {/* Countdown Timer */}
        <div className="flex items-center space-x-3">
          <div className="text-sm font-bold text-amber-300 flex items-center space-x-1.5 bg-amber-950/40 px-3 py-1.5 rounded-2xl border border-amber-800/50">
            <Clock className="w-4 h-4 text-amber-400" />
            <span className="font-mono">
              {Math.floor(activeExam.timeLeft / 60)}:
              {(activeExam.timeLeft % 60).toString().padStart(2, '0')}
            </span>
          </div>

          <button
            onClick={() => setConfirmSubmitModal(true)}
            className="px-4 py-1.5 text-xs font-semibold rounded-2xl bg-rose-600 hover:bg-rose-500 text-white transition active:scale-95"
          >
            Finish Exam
          </button>
        </div>
      </div>

      {/* Main Examination Viewport */}
      {!activeExam.isSubmitted ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Display (3 Cols) */}
          <div className="lg:col-span-3 bg-slate-900/70 border border-slate-800 rounded-3xl p-5 sm:p-7 flex flex-col justify-between shadow-xl backdrop-blur-xl">
            <div>
              {/* Question Meta Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-5">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-cyan-400">
                    Question {activeExam.currentIndex + 1} of {activeExam.questions.length}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950/70 text-cyan-300 border border-cyan-800/50">
                    {currentQ?.sourceBadge}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                    {currentQ?.subject}
                  </span>
                </div>
                <span className="text-xs text-slate-400">
                  {currentQ?.difficulty}
                </span>
              </div>

              {/* Question Text */}
              <div className="text-base sm:text-lg text-white font-medium leading-relaxed mb-6">
                {currentQ?.text}
              </div>

              {/* Options */}
              <div className="space-y-3">
                {currentQ?.options.map((opt, optIdx) => {
                  const isSelected = activeExam.userAnswers[activeExam.currentIndex] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => selectExamAnswer(optIdx)}
                      className={`w-full text-left p-4 rounded-2xl border text-xs sm:text-sm transition flex items-center space-x-3.5 ${
                        isSelected
                          ? 'bg-gradient-to-r from-blue-900/50 to-cyan-900/50 border-cyan-400 text-white font-medium shadow-md'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-full border flex items-center justify-center font-bold text-xs ${
                          isSelected
                            ? 'border-cyan-400 bg-cyan-400 text-black'
                            : 'border-slate-700 text-slate-400'
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </div>
                      <span className="leading-snug">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Question Controls */}
            <div className="pt-6 mt-6 border-t border-slate-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() => toggleExamReview(activeExam.currentIndex)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center space-x-1.5 transition ${
                  activeExam.markedForReview[activeExam.currentIndex]
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-slate-800/60 text-slate-400 border-slate-700 hover:text-white'
                }`}
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>
                  {activeExam.markedForReview[activeExam.currentIndex]
                    ? 'Marked for Review'
                    : 'Mark for Review'}
                </span>
              </button>

              <div className="flex space-x-2">
                <button
                  type="button"
                  disabled={activeExam.currentIndex === 0}
                  onClick={prevExamQuestion}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 text-xs font-semibold flex items-center space-x-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={activeExam.currentIndex === activeExam.questions.length - 1}
                  onClick={nextExamQuestion}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white disabled:opacity-30 text-xs font-semibold flex items-center space-x-1"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Question Palette Sidebar (1 Col) */}
          <div className="lg:col-span-1 bg-slate-900/70 border border-slate-800 rounded-3xl p-5 space-y-4 backdrop-blur-xl">
            <div className="text-xs font-bold text-white uppercase tracking-wider">
              Question Palette
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
              {activeExam.questions.map((_, qIdx) => {
                const isAnswered = activeExam.userAnswers[qIdx] !== undefined;
                const isReview = activeExam.markedForReview[qIdx];
                const isCurrent = activeExam.currentIndex === qIdx;

                let badgeClass = 'bg-slate-800/80 border-slate-700 text-slate-400';
                if (isReview) {
                  badgeClass = 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold';
                } else if (isAnswered) {
                  badgeClass = 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold';
                }

                return (
                  <button
                    key={qIdx}
                    type="button"
                    onClick={() => jumpToExamQuestion(qIdx)}
                    className={`h-9 rounded-xl border text-xs font-medium flex items-center justify-center transition-all ${badgeClass} ${
                      isCurrent ? 'ring-2 ring-cyan-400 scale-105' : ''
                    }`}
                  >
                    {qIdx + 1}
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5 text-xs text-slate-400 pt-3 border-t border-slate-800">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
                <span>Answered</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                <span>Marked for Review</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-700"></span>
                <span>Unattempted</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setConfirmSubmitModal(true)}
              className="w-full mt-4 py-3 bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-semibold rounded-2xl transition"
            >
              Submit & Score Paper
            </button>
          </div>
        </div>
      ) : (
        /* AUDIT & PERFORMANCE BREAKDOWN (POST-SUBMISSION) */
        <div className="space-y-6 sm:space-y-8">
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-5 shadow-2xl backdrop-blur-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                  Honest Performance Audit
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
                  Examination Result Breakdown
                </h2>
              </div>
              <button
                type="button"
                onClick={exitExam}
                className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-semibold rounded-2xl transition"
              >
                Return to Lab Hub
              </button>
            </div>

            {/* Score Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-center">
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
                <div className="text-2xl sm:text-3xl font-extrabold text-white">
                  {activeExam.result?.netScore}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  NET MARKS (AFTER NEGATIVES)
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
                <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400">
                  {activeExam.result?.correct}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  CORRECT ANSWERS
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
                <div className="text-2xl sm:text-3xl font-extrabold text-rose-400">
                  {activeExam.result?.incorrect}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  INCORRECT (-{activeExam.result?.negativeDeduction} MARKS)
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
                <div className="text-2xl sm:text-3xl font-extrabold text-cyan-300">
                  {activeExam.result?.accuracy}%
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  ACCURACY RATE
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-300 italic pt-2 border-t border-slate-800">
              *Every missed question has been automatically saved to your{' '}
              <strong className="text-cyan-300">Mistake Vault</strong> with Leitner spaced repetition review intervals.
            </p>
          </div>

          {/* Question-by-Question Audit */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Step-by-Step Question Audit & Commerce Derivations
            </h3>

            {activeExam.questions.map((q, idx) => {
              const userChoice = activeExam.userAnswers[idx];
              const isCorrect = userChoice === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className={`p-5 rounded-3xl border text-xs sm:text-sm space-y-3 transition ${
                    isCorrect
                      ? 'bg-slate-900/60 border-emerald-500/30'
                      : 'bg-slate-900/60 border-rose-500/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-200">
                      Question {idx + 1} • {q.subject} ({q.topic})
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        isCorrect
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : userChoice === undefined
                          ? 'bg-slate-800 text-slate-400'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      }`}
                    >
                      {isCorrect ? 'CORRECT' : userChoice === undefined ? 'UNATTEMPTED' : 'INCORRECT'}
                    </span>
                  </div>

                  <div className="text-white font-medium leading-relaxed">{q.text}</div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-2xl bg-slate-950/70 text-xs">
                    <div className="text-rose-400">
                      <span className="text-slate-400">Your Response: </span>
                      {userChoice !== undefined ? q.options[userChoice] : 'Not Attempted'}
                    </div>
                    <div className="text-emerald-400">
                      <span className="text-slate-400">Correct Key: </span>
                      {q.options[q.correctIndex]}
                    </div>
                  </div>

                  <div className="text-slate-300 leading-relaxed pt-2 border-t border-slate-800">
                    <strong>Derivation & Reason:</strong> {q.explanation}
                  </div>

                  <div className="text-cyan-300 text-xs">
                    <strong>Commerce Concept Link:</strong> {q.commerceAnalogy}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Confirmation Before Submission Modal */}
      {confirmSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0B1120] border border-slate-700 max-w-sm w-full p-6 rounded-3xl space-y-4 text-center shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-base font-bold text-white">
              Submit Examination Paper?
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              You have answered {Object.keys(activeExam.userAnswers).length} of{' '}
              {activeExam.questions.length} questions. UPSC negative marking applies to all incorrect choices.
            </p>
            <div className="flex space-x-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmSubmitModal(false)}
                className="flex-1 py-2.5 rounded-2xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Continue Exam
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmSubmitModal(false);
                  submitExam();
                }}
                className="flex-1 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
              >
                Yes, Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
