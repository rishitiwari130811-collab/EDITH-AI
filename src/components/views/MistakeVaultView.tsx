import React, { useState, useMemo } from 'react';
import { useOfficer } from '../../context/OfficerContext';
import { sounds } from '../../data/initialData';
import { isReviewDue } from '../../utils/repetition';
import {
  BookmarkCheck,
  Search,
  Filter,
  CheckCircle2,
  Trash2,
  Sparkles,
  Layers,
  BookOpen,
} from 'lucide-react';
import { MistakeRecord } from '../../types';

export const MistakeVaultView: React.FC = () => {
  const { mistakes, resolveMistake, syllabus } = useOfficer();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterSubject, setFilterSubject] = useState('ALL');
  const [filterRootCause, setFilterRootCause] = useState('ALL');
  const [activeDrillModal, setActiveDrillModal] = useState(false);
  const [formulaTabActive, setFormulaTabActive] = useState(false);

  const dueTodayCount = useMemo(() => {
    return mistakes.filter((m) => isReviewDue(m.nextReviewDate)).length;
  }, [mistakes]);

  const filteredMistakes = useMemo(() => {
    return mistakes.filter((m) => {
      const matchSub = filterSubject === 'ALL' || m.subject === filterSubject;
      const matchCause = filterRootCause === 'ALL' || m.rootCause === filterRootCause;
      const matchQuery =
        m.questionText.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.topic.toLowerCase().includes(searchQuery.toLowerCase());
      return matchSub && matchCause && matchQuery;
    });
  }, [mistakes, filterSubject, filterRootCause, searchQuery]);

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#D8CEF8]/70 dark:border-slate-800/80">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono font-semibold text-[#7857DE] dark:text-amber-400">
            <BookmarkCheck className="w-4 h-4" />
            <span>ACTIVE RECALL &amp; ERROR SANITIZATION</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#211F28] dark:text-white tracking-tight mt-1">
            Mistake Book &amp; Spaced Vault
          </h1>
          <p className="text-xs sm:text-sm text-[#6E6A7C] dark:text-slate-400 mt-0.5">
            &ldquo;An unreviewed error is a scheduled point deduction in the real exam.&rdquo;
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              setFormulaTabActive(!formulaTabActive);
            }}
            className={`px-4 py-2 text-xs font-semibold rounded-2xl border transition cursor-pointer ${
              formulaTabActive
                ? 'bg-[#7857DE] border-[#7857DE] text-white'
                : 'bg-[#FFFEFF] border-[#D8CEF8] text-[#211F28] hover:bg-[#F3EFFF]'
            }`}
          >
            {formulaTabActive ? 'Show Error Ledger' : 'Formula Bank'}
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              setActiveDrillModal(true);
            }}
            className="px-4 py-2 bg-[#19171E] hover:bg-[#2D2A37] text-white text-xs font-bold rounded-2xl shadow-sm transition flex items-center space-x-1.5 active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#28C8E8]" />
            <span>Revise Due Today ({dueTodayCount})</span>
          </button>
        </div>
      </div>

      {formulaTabActive ? (
        /* FORMULA BANK TAB */
        <div className="space-y-4">
          <div className="p-6 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4 backdrop-blur-xl">
            <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-wider">
              Core NDA Formula & Commerce Analogy Vault
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
                <div className="font-bold text-white text-sm">Pythagorean Trigonometric Identity</div>
                <div className="font-mono text-cyan-400 text-base">sin²θ + cos²θ = 1</div>
                <p className="text-slate-400 leading-relaxed text-xs">
                  Commerce Intuition: Sum of perpendicular square share and base square share equals total hypotenuse capital.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
                <div className="font-bold text-white text-sm">Matrix Adjoint Determinant Rule</div>
                <div className="font-mono text-cyan-400 text-base">|adj A| = |A|ⁿ⁻¹</div>
                <p className="text-slate-400 leading-relaxed text-xs">
                  Commerce Intuition: Scaling across n dimensions removes 1 rotational degree of freedom in the cofactor matrix.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
                <div className="font-bold text-white text-sm">Quadratic Equation Sum & Product</div>
                <div className="font-mono text-cyan-400 text-base">Sum = -b/a, Product = c/a</div>
                <p className="text-slate-400 leading-relaxed text-xs">
                  Commerce Intuition: Two break-even production points centered about the axis of symmetry.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
                <div className="font-bold text-white text-sm">Subject-Verb Agreement: Neither/Nor</div>
                <div className="font-mono text-cyan-400 text-base">Verb agrees with the closer subject</div>
                <p className="text-slate-400 leading-relaxed text-xs">
                  Commerce Intuition: Immediate creditor dictates immediate liquidity obligations.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* MISTAKE BOOK LEDGER */
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search error questions or topics..."
                className="w-full bg-slate-900/80 border border-slate-700/80 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="bg-slate-900/80 border border-slate-700/80 rounded-2xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="ALL">All Subjects</option>
              <option value="Mathematics">Mathematics</option>
              <option value="English">English</option>
              <option value="General Science">General Science</option>
              <option value="History & Polity">History & Polity</option>
            </select>

            <select
              value={filterRootCause}
              onChange={(e) => setFilterRootCause(e.target.value)}
              className="bg-slate-900/80 border border-slate-700/80 rounded-2xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="ALL">All Error Root Causes</option>
              <option value="Conceptual Error">Conceptual Error</option>
              <option value="Calculation Slip">Calculation Slip</option>
              <option value="Misread Question">Misread Question</option>
              <option value="Formula Forgotten">Formula Forgotten</option>
              <option value="Time Panic">Time Panic</option>
            </select>
          </div>

          {/* Records List */}
          <div className="space-y-3.5">
            {filteredMistakes.length === 0 ? (
              <div className="p-8 text-center bg-slate-900/70 border border-slate-800 rounded-3xl space-y-2 backdrop-blur-xl">
                <BookmarkCheck className="w-10 h-10 text-cyan-400 mx-auto" />
                <div className="text-base font-bold text-white">Vault Clear</div>
                <p className="text-xs text-slate-400">
                  No errors match your filter. Every mistake reviewed makes you stronger on exam day.
                </p>
              </div>
            ) : (
              filteredMistakes.map((m) => (
                <div
                  key={m.id}
                  className="p-5 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-3 text-xs hover:border-slate-700 transition shadow-sm backdrop-blur-xl"
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center space-x-2 text-[11px]">
                      <span className="px-2.5 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-800/50">
                        {m.subject}
                      </span>
                      <span className="text-slate-300 font-semibold">{m.topic}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        {m.rootCause}
                      </span>
                    </div>

                    <div className="flex items-center space-x-3">
                      <span className="text-[11px] text-slate-400">
                        Next Due: {m.nextReviewDate}
                      </span>
                      <button
                        type="button"
                        onClick={() => resolveMistake(m.id)}
                        className="text-xs text-cyan-400 hover:text-cyan-300 underline font-semibold"
                      >
                        ✓ Mark Mastered
                      </button>
                    </div>
                  </div>

                  <div className="text-white text-sm font-medium leading-relaxed">{m.questionText}</div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-2xl bg-slate-950/70 text-xs">
                    <div className="text-rose-400">
                      <span className="text-slate-400">Your Recorded Slip: </span>
                      {m.userAnswer}
                    </div>
                    <div className="text-emerald-400">
                      <span className="text-slate-400">Correct Solution: </span>
                      {m.correctAnswer}
                    </div>
                  </div>

                  <div className="text-slate-300 pt-1 leading-relaxed">
                    <strong>Solution & Takeaway: </strong>
                    {m.explanation}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Due Today Rapid Review Modal */}
      {activeDrillModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0B1120] border border-slate-700 max-w-lg w-full p-6 rounded-3xl space-y-4 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-base font-bold text-white">
              Rapid Mistake Recall Session
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Reviewing past mistakes physically rewires neural connections so you do not repeat the exact same trap under UPSC clock pressure.
            </p>

            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3 text-xs">
              {mistakes[0] ? (
                <>
                  <div className="text-[11px] font-semibold text-cyan-400">
                    {mistakes[0].subject} • {mistakes[0].topic}
                  </div>
                  <div className="text-white font-medium text-sm">
                    {mistakes[0].questionText}
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 text-emerald-400 text-xs">
                    <strong>Correct Solution: </strong>
                    {mistakes[0].correctAnswer}
                  </div>
                  <div className="text-slate-300">
                    <strong>Why it happened: </strong>
                    {mistakes[0].explanation}
                  </div>
                </>
              ) : (
                <div className="text-slate-400 text-center py-4">
                  All due items have been reviewed!
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActiveDrillModal(false)}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-semibold text-xs rounded-2xl transition"
            >
              Close Recall Session
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
