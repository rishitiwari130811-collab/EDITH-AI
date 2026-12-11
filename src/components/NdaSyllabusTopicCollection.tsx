import React, { useState, useEffect, useMemo } from 'react';
import { useOfficer } from '../context/OfficerContext';
import { Subject } from '../types';
import { sounds } from '../data/initialData';
import {
  ExplanationLanguage,
  TeachingDepthMode,
  arrangeNotesIntoNdaSyllabusCollections,
  TopicWiseStudyUnit,
} from '../utils/knowledgeCoreEngine';
import { RichAcademicContent, RichInlineText } from './RichAcademicContent';
import { InteractiveSubjectVisualizer } from './InteractiveSubjectVisualizer';
import {
  BookOpen,
  Sparkles,
  FileText,
  Image as ImageIcon,
  Maximize2,
  X,
  Upload,
  Globe,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Compass,
} from 'lucide-react';

const TEACHING_DEPTH_OPTIONS: Array<{
  id: TeachingDepthMode;
  label: string;
  shortLabel: string;
}> = [
  { id: 'standard', label: 'Standard Lesson', shortLabel: 'Standard' },
  { id: 'basics_first', label: 'Basics First', shortLabel: 'Basics First' },
  { id: 'deep', label: 'Deep Explanation', shortLabel: 'Deep' },
  { id: 'exam_focus', label: 'Exam Focus', shortLabel: 'Exam Focus' },
  { id: 'quick_revision', label: 'Quick Revision', shortLabel: 'Quick Revision' },
  { id: 'interactive', label: 'Interactive Check', shortLabel: 'Interactive' },
];

export const NdaSyllabusTopicCollection: React.FC = () => {
  const {
    coachingKits,
    activeCoachingKitId,
    setActiveCoachingKitId,
    syllabus,
    setIsCoachingUploadOpen,
    openEdithOverlay,
  } = useOfficer();

  const activeKit = useMemo(
    () => coachingKits.find((k) => k.id === activeCoachingKitId) || coachingKits[0],
    [coachingKits, activeCoachingKitId]
  );

  // Build separate NDA Subject Syllabus Collections from all uploaded coaching kits
  const subjectCollections = useMemo(
    () => arrangeNotesIntoNdaSyllabusCollections(coachingKits, syllabus),
    [coachingKits, syllabus]
  );

  const [selectedSubject, setSelectedSubject] = useState<Subject>(
    activeKit?.classification.subject || 'Mathematics'
  );
  const [selectedChapterFilter, setSelectedChapterFilter] = useState<string>('ALL');
  const [activeLang, setActiveLang] = useState<ExplanationLanguage>('Hinglish');
  const [depthByUnitId, setDepthByUnitId] = useState<Record<string, TeachingDepthMode>>({});
  const [interactiveChoiceByUnitId, setInteractiveChoiceByUnitId] = useState<
    Record<string, number>
  >({});
  const [zoomedUnit, setZoomedUnit] = useState<TopicWiseStudyUnit | null>(null);

  // Automatically sync selected subject collection when a new note is uploaded/selected
  useEffect(() => {
    if (activeKit?.classification.subject) {
      setSelectedSubject(activeKit.classification.subject);
      setSelectedChapterFilter('ALL');
    }
  }, [activeKit?.id, activeKit?.classification.subject]);

  const currentSubjectCollection = useMemo(
    () =>
      subjectCollections.find((c) => c.subject === selectedSubject) ||
      subjectCollections[0],
    [subjectCollections, selectedSubject]
  );

  const filteredTopicGroups = useMemo(() => {
    if (!currentSubjectCollection) return [];
    if (selectedChapterFilter === 'ALL') return currentSubjectCollection.topicGroups;
    return currentSubjectCollection.topicGroups.filter(
      (g) => g.ndaSyllabusChapter === selectedChapterFilter
    );
  }, [currentSubjectCollection, selectedChapterFilter]);

  const uniqueUploadedChaptersInSubject = useMemo(() => {
    if (!currentSubjectCollection) return [];
    return Array.from(
      new Set(currentSubjectCollection.topicGroups.map((g) => g.ndaSyllabusChapter))
    );
  }, [currentSubjectCollection]);

  return (
    <div
      className="p-4 sm:p-7 rounded-[28px] bg-[#FFFEFF] border border-[#E2DAF8] shadow-[0_8px_30px_rgba(120,87,222,0.06)] space-y-6"
      data-testid="nda-syllabus-subject-collection"
    >
      {/* Editorial Header: Subject Identification & Language Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#EBE4FA]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-mono uppercase tracking-wider text-[#6E6A7C]">
            <span className="font-bold text-[#6246BD]">
              NDA SYLLABUS SUBJECT COLLECTION · DIGITAL TEXTBOOK
            </span>
            {activeKit && (
              <>
                <span className="text-[#C5BCE0]">·</span>
                <span
                  className="text-[#0A5C44] font-semibold"
                  data-testid="identified-subject-badge"
                >
                  Active Subject: {activeKit.classification.subject} ({activeKit.classification.confidenceLabel})
                </span>
              </>
            )}
          </div>
          <h2 className="font-serif font-bold text-xl sm:text-2xl text-[#181623] tracking-tight">
            Subject-Wise NDA Syllabus Lessons & Original Source Pages
          </h2>
          <p className="text-xs sm:text-[13px] text-[#5E596E] max-w-3xl leading-relaxed">
            Every uploaded coaching note is classified by NDA subject, taught step-by-step like a personal tutor in your chosen language and depth, and paired directly with your original PDF or notebook page photo.
          </p>
        </div>

        {/* Language Switcher + Upload CTA */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center rounded-xl bg-[#F7F4FF] border border-[#DFD6F7] p-1">
            <Globe className="w-3.5 h-3.5 text-[#6948D2] ml-2 mr-1.5" />
            {(['Hinglish', 'English', 'Hindi'] as ExplanationLanguage[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setActiveLang(lang);
                }}
                data-testid={`syllabus-lang-${lang.toLowerCase()}`}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                  activeLang === lang
                    ? 'bg-[#19171E] text-white shadow-xs'
                    : 'text-[#6E6A7C] hover:text-[#181623]'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              setIsCoachingUploadOpen(true);
            }}
            data-testid="collection-upload-notes-btn"
            className="px-3.5 py-2 rounded-xl bg-[#6948D2] hover:bg-[#5839BA] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition active:scale-95"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload PDF / Notes</span>
          </button>
        </div>
      </div>

      {/* 1. NDA Subject Selector Bar */}
      <div className="space-y-2">
        <div className="text-[11px] font-mono uppercase tracking-wider text-[#6E6A7C] font-semibold">
          1. Select NDA Subject Collection (Mathematics · Physics · Chemistry · Biology · English · History & Polity · Geography)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {subjectCollections.map((col) => {
            const isSelected = col.subject === selectedSubject;
            return (
              <button
                key={col.subject}
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setSelectedSubject(col.subject);
                  setSelectedChapterFilter('ALL');
                }}
                data-testid={`nda-subject-tab-${col.subject.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                className={`p-3 sm:p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between gap-1.5 ${
                  isSelected
                    ? 'bg-[#19171E] text-white border-[#19171E] shadow-sm'
                    : 'bg-[#FAF8FF] hover:bg-[#F3EFFF] text-[#181623] border-[#DFD6F7]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                        isSelected ? 'text-[#28C8E8]' : 'text-[#6948D2]'
                      }`}
                    >
                      {col.totalTopicsCount} {col.totalTopicsCount === 1 ? 'Topic' : 'Topics'}
                    </span>
                    <span
                      className={`text-[10px] font-mono ${
                        isSelected ? 'text-slate-300' : 'text-[#6E6A7C]'
                      }`}
                    >
                      {col.totalKitsCount} Kit{col.totalKitsCount === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="font-serif font-bold text-xs sm:text-sm mt-1 truncate">
                    {col.subject}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Chapter Filter Strip */}
      {currentSubjectCollection && (
        <div className="py-2.5 px-3.5 rounded-xl bg-[#FAF8FF] border border-[#E8E0FA] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="text-xs text-[#3A3548]">
            <span className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[#6948D2] mr-2">
              {currentSubjectCollection.ndaPaperLabel}
            </span>
            <span className="text-[#6E6A7C]">·</span>{' '}
            <span className="font-medium">
              {filteredTopicGroups.length} Topic Lesson{filteredTopicGroups.length === 1 ? '' : 's'} in{' '}
              <strong className="text-[#181623]">{currentSubjectCollection.subject}</strong>
            </span>
          </div>

          {uniqueUploadedChaptersInSubject.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedChapterFilter('ALL')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                  selectedChapterFilter === 'ALL'
                    ? 'bg-[#6948D2] text-white'
                    : 'bg-white text-[#6E6A7C] hover:text-[#181623] border border-[#DFD6F7]'
                }`}
              >
                All Chapters ({currentSubjectCollection.topicGroups.length})
              </button>
              {uniqueUploadedChaptersInSubject.map((chap) => (
                <button
                  key={chap}
                  type="button"
                  onClick={() => setSelectedChapterFilter(chap)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
                    selectedChapterFilter === chap
                      ? 'bg-[#6948D2] text-white'
                      : 'bg-white text-[#6E6A7C] hover:text-[#181623] border border-[#DFD6F7]'
                  }`}
                >
                  {chap}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2B. Interactive Subject Concept Visualizer Sandbox */}
      <InteractiveSubjectVisualizer subject={selectedSubject} />

      {/* 3. Digital Textbook Topic Lessons + Paired Original PDF Page Photos */}
      {filteredTopicGroups.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[#FAF8FF] border border-dashed border-[#C7B6F7] text-center space-y-3">
          <BookOpen className="w-8 h-8 text-[#6948D2] mx-auto" />
          <div className="space-y-1">
            <h3 className="font-serif font-bold text-base text-[#181623]">
              No Uploaded Notes Yet in {selectedSubject}
            </h3>
            <p className="text-xs text-[#6E6A7C] max-w-md mx-auto">
              Upload any {selectedSubject} PDF handout or notebook photo. EDITH will automatically identify {selectedSubject}, extract the original PDF page photos, and compose a structured digital-textbook lesson here.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {currentSubjectCollection?.syllabusChapters.map((chap) => (
              <span
                key={chap}
                className="px-2.5 py-1 rounded-lg bg-white border border-[#E5DDF9] text-[11px] text-[#6E6A7C]"
              >
                NDA Syllabus: {chap}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setIsCoachingUploadOpen(true)}
            className="mt-2 px-4 py-2 rounded-xl bg-[#19171E] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5 text-[#28C8E8]" />
            <span>Upload {selectedSubject} Notes Now</span>
          </button>
        </div>
      ) : (
        <div className="space-y-8" data-testid="topic-wise-units-list">
          {filteredTopicGroups.map((group, groupIdx) => {
            const unit = group.units[0];
            if (!unit) return null;

            const activeDepth: TeachingDepthMode = depthByUnitId[unit.id] || 'standard';
            const depthLessonText =
              unit.depthVariants?.[activeLang]?.[activeDepth] ||
              unit.edithSimplifiedNotes[activeLang] ||
              unit.edithSimplifiedNotes.English;

            const selectedInteractiveOption = interactiveChoiceByUnitId[unit.id];

            return (
              <article
                key={`${group.ndaSyllabusChapter}-${group.topicTitle}-${groupIdx}`}
                data-testid={`topic-wise-card-${groupIdx + 1}`}
                className="rounded-[24px] bg-[#FFFEFF] border border-[#DFD6F7] overflow-hidden shadow-[0_4px_20px_rgba(24,22,35,0.04)] hover:shadow-[0_10px_30px_rgba(105,72,210,0.09)] transition-shadow animate-fade-in"
              >
                {/* Unboxed Editorial Context Bar */}
                <div className="px-4 sm:px-6 py-3 bg-[#FAF8FF] border-b border-[#EBE4FA] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono text-[#5E596E]">
                    <span className="font-bold uppercase text-[#6948D2]">
                      TOPIC {groupIdx + 1} · {unit.subject}
                    </span>
                    <span className="text-[#C5BCE0]">·</span>
                    <span className="font-medium text-[#181623]">
                      {unit.ndaSyllabusChapter}
                    </span>
                    <span className="text-[#C5BCE0] hidden sm:inline">·</span>
                    <span className="hidden sm:inline text-[#6E6A7C]">
                      {unit.coachingInstitute} ({unit.lectureDate})
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setActiveCoachingKitId(unit.kitId);
                      openEdithOverlay(
                        `Teach me "${unit.topicTitle}" from my ${unit.subject} notes (${unit.ndaSyllabusChapter}) step-by-step in ${activeLang} with an NDA exam question.`,
                        { mode: 'chat', preserveCurrentSession: true }
                      );
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#F3EFFF] border border-[#DFD6F7] text-[11px] font-semibold text-[#6948D2] flex items-center gap-1 transition"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Ask EDITH Tutor</span>
                  </button>
                </div>

                {/* Main Digital-Textbook Grid: Left (7 Cols) = Structured Lesson | Right (5 Cols) = Original PDF Photo */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 sm:p-6 items-start">
                  {/* LEFT (7 Cols): Digital Textbook Lesson Flow */}
                  <div
                    className="lg:col-span-7 space-y-5"
                    data-testid={`edith-simplified-notes-${groupIdx + 1}`}
                  >
                    {/* 1. Topic Heading + Introductory Meaning Subtitle */}
                    <header className="space-y-2 pb-3 border-b border-[#EFEAFA]">
                      <div className="text-[11px] font-mono uppercase tracking-wider text-[#6948D2] font-semibold flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>
                          EDITH Personal Tutor Lesson · {activeLang} · Source Page {unit.pageNumber}
                        </span>
                      </div>

                      <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#181623] leading-snug">
                        {unit.topicTitle}
                      </h3>

                      <p className="text-xs sm:text-[13.5px] text-[#555066] leading-relaxed">
                        <RichInlineText text={unit.introSubtitle} />
                      </p>

                      {/* Interactive Teaching Depth Switcher */}
                      <div
                        className="pt-2 flex flex-wrap items-center gap-1.5"
                        role="group"
                        aria-label="Teaching depth controls"
                      >
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#6E6A7C] mr-1">
                          Depth:
                        </span>
                        {TEACHING_DEPTH_OPTIONS.map((mode) => {
                          const isActiveMode = activeDepth === mode.id;
                          return (
                            <button
                              key={mode.id}
                              type="button"
                              data-testid={`depth-mode-${mode.id}-${groupIdx + 1}`}
                              onClick={() => {
                                sounds.playClick();
                                setDepthByUnitId((prev) => ({
                                  ...prev,
                                  [unit.id]: mode.id,
                                }));
                              }}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
                                isActiveMode
                                  ? 'bg-[#19171E] text-white font-semibold shadow-2xs'
                                  : 'bg-[#F6F3FF] text-[#4E495E] hover:bg-[#EBE4FA] hover:text-[#181623]'
                              }`}
                            >
                              {mode.shortLabel}
                            </button>
                          );
                        })}
                      </div>
                    </header>

                    {/* 2. Core Step-by-Step Explanation (Zero raw Markdown syntax) */}
                    <div
                      className="space-y-3"
                      data-testid={`lesson-body-${groupIdx + 1}`}
                    >
                      <RichAcademicContent content={depthLessonText} />
                    </div>

                    {/* 3. Structured Comparison Table (if applicable to this topic) */}
                    {unit.comparisonTable && activeDepth !== 'quick_revision' && (
                      <section
                        className="space-y-2 pt-2"
                        data-testid={`comparison-table-${groupIdx + 1}`}
                      >
                        <div className="text-[11px] font-mono uppercase tracking-wider font-semibold text-[#4E495E]">
                          Comparison · {unit.comparisonTable.caption}
                        </div>
                        <div className="overflow-x-auto rounded-xl border border-[#DFD6F7] bg-white">
                          <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                            <thead>
                              <tr className="bg-[#F6F3FF] border-b border-[#DFD6F7]">
                                {unit.comparisonTable.headers.map((h, hIdx) => (
                                  <th
                                    key={hIdx}
                                    className="py-2.5 px-3 font-semibold text-[#181623] whitespace-nowrap"
                                  >
                                    <RichInlineText text={h} />
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EFEAFA]">
                              {unit.comparisonTable.rows.map((row, rIdx) => (
                                <tr key={rIdx} className="hover:bg-[#FAF8FF]">
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className={`py-2 px-3 align-top leading-relaxed ${
                                        cIdx === 0
                                          ? 'font-semibold text-[#181623]'
                                          : 'text-[#322E40]'
                                      }`}
                                    >
                                      <RichInlineText text={cell} />
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </section>
                    )}

                    {/* 4. Worked Classroom / Exam Example */}
                    {unit.workedExample && activeDepth !== 'quick_revision' && (
                      <section
                        className="p-4 rounded-2xl bg-[#FAF8FF] border border-[#E4DCF9] space-y-2.5"
                        data-testid={`worked-example-${groupIdx + 1}`}
                      >
                        <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#6948D2]">
                          Worked Example · {unit.workedExample.title}
                        </div>
                        <p className="text-xs sm:text-[13.5px] font-semibold text-[#181623] leading-relaxed">
                          <RichInlineText text={unit.workedExample.problem} />
                        </p>
                        <ol className="space-y-1.5 pl-4 list-decimal text-xs sm:text-[13.5px] text-[#2F2B3D] marker:font-mono marker:font-semibold marker:text-[#6948D2]">
                          {unit.workedExample.steps.map((step, sIdx) => (
                            <li key={sIdx} className="pl-1 leading-relaxed">
                              <RichInlineText text={step} />
                            </li>
                          ))}
                        </ol>
                        <div className="pt-1.5 border-t border-[#EBE4FA] text-xs text-[#0A5C44] font-medium">
                          <strong>Tutor Takeaway:</strong>{' '}
                          <RichInlineText text={unit.workedExample.takeaway} />
                        </div>
                      </section>
                    )}

                    {/* 5. Common Mistake / Exam Trap Warning */}
                    {unit.commonMistake && (
                      <section
                        className="p-3.5 rounded-2xl bg-[#FFFDF7] border border-[#F2DFB6] space-y-1.5 text-xs sm:text-[13px]"
                        data-testid={`common-mistake-${groupIdx + 1}`}
                      >
                        <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider font-bold text-[#9A5B13]">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>Common Exam Trap & Correction</span>
                        </div>
                        <p className="text-[#5C3B09] leading-relaxed">
                          <strong>Mistake to Avoid:</strong>{' '}
                          <RichInlineText text={unit.commonMistake.mistake} />
                        </p>
                        <p className="text-[#1E4631] leading-relaxed">
                          <strong>Correct Rule:</strong>{' '}
                          <RichInlineText text={unit.commonMistake.correction} />
                        </p>
                      </section>
                    )}

                    {/* 6. Interactive Check (shown when Interactive depth is active or toggled) */}
                    {unit.interactiveCheck && activeDepth === 'interactive' && (
                      <section
                        className="p-4 rounded-2xl bg-[#F4F0FF] border border-[#D4C6F7] space-y-3"
                        data-testid={`interactive-check-${groupIdx + 1}`}
                      >
                        <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider font-bold text-[#6948D2]">
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>Quick Understanding Check</span>
                        </div>
                        <p className="text-xs sm:text-sm font-semibold text-[#181623]">
                          <RichInlineText text={unit.interactiveCheck.question} />
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {unit.interactiveCheck.options.map((opt, oIdx) => {
                            const isPicked = selectedInteractiveOption === oIdx;
                            const isAnswered = selectedInteractiveOption !== undefined;
                            const isCorrect =
                              oIdx === unit.interactiveCheck!.correctIndex;

                            let optionClasses =
                              'bg-white border-[#DFD6F7] text-[#181623] hover:bg-[#FAF8FF]';
                            if (isAnswered) {
                              if (isCorrect) {
                                optionClasses =
                                  'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
                              } else if (isPicked) {
                                optionClasses =
                                  'bg-rose-50 border-rose-400 text-rose-900 font-semibold';
                              }
                            }

                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() => {
                                  sounds.playClick();
                                  setInteractiveChoiceByUnitId((prev) => ({
                                    ...prev,
                                    [unit.id]: oIdx,
                                  }));
                                }}
                                className={`p-2.5 rounded-xl border text-left text-xs transition ${optionClasses}`}
                              >
                                <span className="font-mono mr-1.5">
                                  {String.fromCharCode(65 + oIdx)}.
                                </span>
                                <RichInlineText text={opt} />
                              </button>
                            );
                          })}
                        </div>
                        {selectedInteractiveOption !== undefined && (
                          <div className="p-3 rounded-xl bg-white/90 border border-[#DFD6F7] text-xs text-[#272433] space-y-1">
                            <div className="font-semibold text-[#0A5C44] flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>
                                {selectedInteractiveOption ===
                                unit.interactiveCheck.correctIndex
                                  ? 'Correct! You nailed the core distinction.'
                                  : 'Not quite — review the rule below:'}
                              </span>
                            </div>
                            <p className="leading-relaxed">
                              <RichInlineText text={unit.interactiveCheck.explanation} />
                            </p>
                          </div>
                        )}
                      </section>
                    )}

                    {/* 7. Strictly Separated Related Constitutional / Syllabus Provisions (Prevents Topic Contamination) */}
                    {unit.relatedProvisions && unit.relatedProvisions.length > 0 && (
                      <section
                        className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5"
                        data-testid={`related-provisions-${groupIdx + 1}`}
                      >
                        <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider font-semibold text-[#475569]">
                          <Compass className="w-3.5 h-3.5 text-[#6948D2]" />
                          <span>
                            Related Syllabus Context (Kept Separate from {unit.topicTitle})
                          </span>
                        </div>
                        <ul className="space-y-1 text-xs text-[#334155] leading-relaxed list-disc pl-4">
                          {unit.relatedProvisions.map((rel, rIdx) => (
                            <li key={rIdx}>
                              <RichInlineText text={rel} />
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}

                    {/* 8. Non-Redundant Revision Summary & First-Principles Anchor */}
                    <footer className="pt-3 border-t border-[#EBE4FA] space-y-3">
                      {unit.conciseRevisionSummary.length > 0 && (
                        <div
                          className="space-y-1.5"
                          data-testid={`revision-summary-${groupIdx + 1}`}
                        >
                          <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#6948D2]">
                            Concise Revision Checkpoints
                          </div>
                          <ul className="space-y-1 text-xs sm:text-[13px] text-[#2F2B3D] list-disc pl-4 marker:text-[#6948D2]">
                            {unit.conciseRevisionSummary.map((item, i) => (
                              <li key={i} className="leading-relaxed">
                                <RichInlineText text={item} />
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="p-3 rounded-xl bg-[#F6F3FF] text-xs text-[#3A344D] leading-relaxed">
                        <span className="font-mono uppercase text-[10px] font-bold text-[#6948D2] mr-1.5">
                          First-Principles / Commerce Intuition:
                        </span>
                        <RichInlineText text={unit.commerceAnalogy} />
                      </div>
                    </footer>
                  </div>

                  {/* RIGHT (5 Cols): Original Photo from PDF / Notebook for this Topic */}
                  <div
                    className="lg:col-span-5 bg-[#19171E] text-white rounded-2xl p-4 space-y-3 border border-[#2D2A37]"
                    data-testid={`original-pdf-photo-${groupIdx + 1}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[#28C8E8]">
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>
                          Original Class Source · Page {unit.pageNumber}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sounds.playClick();
                          setZoomedUnit(unit);
                        }}
                        data-testid={`zoom-pdf-photo-btn-${groupIdx + 1}`}
                        className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-mono font-semibold text-white flex items-center gap-1 transition"
                      >
                        <Maximize2 className="w-3 h-3 text-[#28C8E8]" />
                        <span>Inspect Page</span>
                      </button>
                    </div>

                    {/* Visual Original Page Photo */}
                    <div
                      onClick={() => setZoomedUnit(unit)}
                      className="rounded-xl overflow-hidden border border-white/15 bg-white cursor-pointer group relative"
                    >
                      <img
                        src={unit.originalPhotoDataUrl}
                        alt={`Original PDF Page ${unit.pageNumber} for ${unit.topicTitle}`}
                        className="w-full max-h-[290px] object-contain mx-auto transition-transform duration-200 group-hover:scale-[1.02]"
                      />
                      <div className="px-3 py-1.5 bg-[#0F1322]/90 text-[10px] font-mono text-slate-300 flex items-center justify-between">
                        <span className="truncate">{unit.sourceFileName}</span>
                        <span className="text-emerald-300 shrink-0 ml-2">
                          ✓ Layer A Source Preserved
                        </span>
                      </div>
                    </div>

                    {/* Verbatim Source Extract under the photo */}
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span className="flex items-center gap-1">
                          <FileText className="w-3 h-3 text-amber-400" />
                          <span>Verbatim Text on Page {unit.pageNumber}</span>
                        </span>
                        <span className="text-slate-400">Unaltered</span>
                      </div>
                      <pre className="text-[11px] font-mono text-slate-200 whitespace-pre-wrap leading-relaxed max-h-32 overflow-y-auto">
                        {unit.originalVerbatimText}
                      </pre>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Full-Screen Lightbox Modal for Inspecting the Original PDF Page Photo */}
      {zoomedUnit && (
        <div
          className="fixed inset-0 z-[140] bg-[#070A12]/85 backdrop-blur-md flex items-center justify-center p-4"
          data-testid="pdf-photo-lightbox"
          onClick={() => setZoomedUnit(null)}
        >
          <div
            className="max-w-4xl w-full max-h-[90vh] bg-[#19171E] border border-white/20 rounded-[28px] overflow-hidden flex flex-col text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#28C8E8] font-bold">
                  {zoomedUnit.subject} · {zoomedUnit.ndaSyllabusChapter} · PAGE {zoomedUnit.pageNumber}
                </div>
                <h3 className="font-serif font-bold text-base text-white">
                  {zoomedUnit.topicTitle} — Original PDF / Notebook Page Photo
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setZoomedUnit(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-7 bg-white rounded-2xl p-2 overflow-hidden">
                <img
                  src={zoomedUnit.originalPhotoDataUrl}
                  alt={zoomedUnit.topicTitle}
                  className="w-full h-auto object-contain"
                />
              </div>
              <div className="lg:col-span-5 space-y-3">
                <div className="p-3.5 rounded-2xl bg-white rounded-xl text-[#181623] space-y-1.5">
                  <div className="text-[10px] font-mono uppercase text-[#6948D2] font-bold">
                    EDITH Tutor Notes ({activeLang})
                  </div>
                  <RichAcademicContent
                    content={
                      zoomedUnit.edithSimplifiedNotes[activeLang] ||
                      zoomedUnit.edithSimplifiedNotes.English
                    }
                    compact
                  />
                </div>
                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                  <div className="text-[10px] font-mono uppercase text-amber-300 font-bold">
                    Verbatim Extracted Text (Page {zoomedUnit.pageNumber})
                  </div>
                  <pre className="text-[11px] font-mono text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {zoomedUnit.originalVerbatimText}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
