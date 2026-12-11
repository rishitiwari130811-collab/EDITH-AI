import React, { useState, useMemo } from 'react';
import { useOfficer } from '../context/OfficerContext';
import { Subject } from '../types';
import { sounds } from '../data/initialData';
import {
  ExplanationLanguage,
  updateCoachingKitSection,
  resolveUncertainPassageInKit,
  getLocalizedSectionContent,
} from '../utils/knowledgeCoreEngine';
import { NdaSyllabusTopicCollection } from './NdaSyllabusTopicCollection';
import { RichAcademicContent, RichInlineText } from './RichAcademicContent';
import {
  Upload,
  FileText,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Pin,
  Bookmark,
  Edit3,
  Globe,
  Youtube,
  ExternalLink,
  HelpCircle,
  Download,
  Search,
  Check,
  Columns,
  MessageSquare,
  FolderGit2,
  RefreshCw,
} from 'lucide-react';

type TrustLayerTab = 'layerB' | 'layerC' | 'layerA' | 'compare' | 'videos_quiz';

const ALL_SUBJECTS: Subject[] = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'History & Polity',
  'Geography & Current Affairs',
];

export const KnowledgeCoreWorkspace: React.FC<{
  onAskEdithAboutKit?: (promptText: string) => void;
}> = ({ onAskEdithAboutKit }) => {
  const {
    coachingKits,
    activeCoachingKitId,
    setActiveCoachingKitId,
    setIsCoachingUploadOpen,
    updateCoachingKit,
    logCoachingQuizAnswer,
  } = useOfficer();

  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<Subject | 'ALL'>('ALL');
  const [activeLayerTab, setActiveLayerTab] = useState<TrustLayerTab>('layerB');

  // Section editing state
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editTitleDraft, setEditTitleDraft] = useState('');
  const [editContentDraft, setEditContentDraft] = useState('');
  const [rewritingSectionId, setRewritingSectionId] = useState<string | null>(null);

  // Classification edit state
  const [isEditingClassification, setIsEditingClassification] = useState(false);
  const [classSubjDraft, setClassSubjDraft] = useState<Subject>('Mathematics');
  const [classChapterDraft, setClassChapterDraft] = useState('');

  // Uncertain OCR passage correction drafts
  const [passageCorrectionDrafts, setPassageCorrectionDrafts] = useState<
    Record<string, string>
  >({});

  // Quiz answer state per question ID
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<
    Record<string, number>
  >({});

  const filteredKits = useMemo(() => {
    return coachingKits.filter((kit) => {
      const matchesSubject =
        subjectFilter === 'ALL' || kit.classification.subject === subjectFilter;
      if (!matchesSubject) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        kit.title.toLowerCase().includes(q) ||
        kit.classification.chapter.toLowerCase().includes(q) ||
        kit.layerA.rawCombinedText.toLowerCase().includes(q) ||
        kit.layerB.sections.some((s) => s.content.toLowerCase().includes(q))
      );
    });
  }, [coachingKits, subjectFilter, searchQuery]);

  const activeKit = useMemo(() => {
    return (
      coachingKits.find((k) => k.id === activeCoachingKitId) ||
      filteredKits[0] ||
      coachingKits[0]
    );
  }, [coachingKits, activeCoachingKitId, filteredKits]);

  if (!activeKit) {
    return (
      <div className="p-8 rounded-[28px] bg-[#FFFEFF] border border-[#E5DDF9] text-center space-y-3">
        <p className="text-sm text-[#6E6A7C]">
          No coaching note kits uploaded yet. Upload today&apos;s class material to generate a 3-layer learning resource.
        </p>
        <button
          type="button"
          onClick={() => setIsCoachingUploadOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-[#19171E] text-white text-xs font-semibold inline-flex items-center gap-2"
        >
          <Upload className="w-4 h-4 text-[#28C8E8]" />
          <span>Upload Class Notes</span>
        </button>
      </div>
    );
  }

  const activeLang = activeKit.preferredExplanationLanguage || 'Hinglish';
  const unresolvedUncertainCount = activeKit.layerA.uncertainPassages.filter(
    (u) => !u.resolved
  ).length;

  const handleLanguageSwitch = (lang: ExplanationLanguage) => {
    sounds.playClick();
    updateCoachingKit(activeKit.id, (k) => ({
      ...k,
      preferredExplanationLanguage: lang,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleConfirmOrSaveClassification = () => {
    sounds.playSuccess();
    updateCoachingKit(activeKit.id, (k) => ({
      ...k,
      classification: {
        ...k.classification,
        subject: isEditingClassification ? classSubjDraft : k.classification.subject,
        chapter:
          isEditingClassification && classChapterDraft.trim()
            ? classChapterDraft.trim()
            : k.classification.chapter,
        confirmedByUser: true,
        confidenceLabel: 'User Specified',
      },
      updatedAt: new Date().toISOString(),
    }));
    setIsEditingClassification(false);
  };

  const handleStartEditSection = (
    secId: string,
    title: string,
    localizedText: string
  ) => {
    sounds.playClick();
    setEditingSectionId(secId);
    setEditTitleDraft(title);
    setEditContentDraft(localizedText);
  };

  const handleSaveSectionEdit = (secId: string) => {
    sounds.playSuccess();
    updateCoachingKit(activeKit.id, (k) => {
      const updates: Record<string, any> = {
        title: editTitleDraft.trim() || 'Section',
      };
      if (activeLang === 'Hinglish') {
        updates.contentHinglish = editContentDraft;
      } else if (activeLang === 'Hindi') {
        updates.contentHindi = editContentDraft;
      } else {
        updates.content = editContentDraft;
      }
      return updateCoachingKitSection(k, secId, updates);
    });
    setEditingSectionId(null);
  };

  const handleAiRewriteSection = async (
    secId: string,
    secTitle: string,
    currentText: string,
    actionType: 'simplify' | 'add_example' | 'commerce_analogy' | 'deepen' | 'exam_focus'
  ) => {
    sounds.playClick();
    setRewritingSectionId(secId);
    try {
      const res = await fetch('/api/knowledge-core/rewrite-section', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectionTitle: secTitle,
          sectionContent: currentText,
          targetLanguage: activeLang,
          actionType,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.text) {
          updateCoachingKit(activeKit.id, (k) => {
            const updates: Record<string, any> = {};
            if (activeLang === 'Hinglish') updates.contentHinglish = data.text;
            else if (activeLang === 'Hindi') updates.contentHindi = data.text;
            else updates.content = data.text;
            return updateCoachingKitSection(k, secId, updates);
          });
        }
      }
    } finally {
      setRewritingSectionId(null);
    }
  };

  const handleExportKitMarkdown = () => {
    sounds.playSuccess();
    const mdLines = [
      `# ${activeKit.title}`,
      `- **Coaching Source**: ${activeKit.coachingInstitute} · ${activeKit.lectureDate}`,
      `- **Academic Location**: ${activeKit.classification.subject} → ${activeKit.classification.chapter}`,
      `- **Connected Exams**: ${activeKit.classification.examProfiles.join(', ')}`,
      '',
      '## Layer B — Organized Classroom Notes',
      ...activeKit.layerB.sections.map(
        (s) => `### ${s.title} (${s.sourcePageRef})\n${getLocalizedSectionContent(s, activeLang)}\n`
      ),
      '## Layer C — EDITH Supplementary Learning Bridges',
      ...activeKit.layerC.supplementaryItems.map(
        (item) =>
          `### [${item.trustBadge}] ${item.title}\n- **Why Relevant**: ${item.whyRelevant}\n- **Explanation**: ${item.explanation}\n`
      ),
      '## Layer A — Original Classroom Source (Preserved)',
      '```',
      activeKit.layerA.rawCombinedText,
      '```',
    ];
    const blob = new Blob([mdLines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeKit.classification.chapter.replace(/[^a-zA-Z0-9]+/g, '_')}_Notes.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      className="space-y-5"
      data-testid="knowledge-core-workspace"
    >
      {/* 1. NDA SYLLABUS SUBJECT COLLECTION: TOPIC-WISE EDITH SIMPLIFIED NOTES + ORIGINAL PDF PHOTOS */}
      <NdaSyllabusTopicCollection />

      {/* 2. Top Bar: Search, Subject Filter & Upload Class Notes CTA */}
      <div className="p-4 sm:p-5 rounded-[28px] bg-[#FFFEFF] border border-[#E5DDF9] shadow-[0_8px_28px_rgba(120,87,222,0.06)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[11px] font-mono tracking-wider uppercase text-[#7857DE] font-semibold">
            MISSION OFFICER · KNOWLEDGE CORE · 3-LAYER CONTENT TRUST
          </div>
          <h2 className="font-serif font-bold text-xl sm:text-2xl text-[#211F28]">
            Daily Coaching Notes & Structured Study Kits
          </h2>
          <p className="text-xs text-[#6E6A7C]">
            Every coaching lecture is preserved verbatim (Layer A), structured for clarity (Layer B), and supplemented with verified gap bridges, YouTube lessons, and practice drills (Layer C).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              setIsCoachingUploadOpen(true);
            }}
            data-testid="open-coaching-upload-btn"
            className="px-4 py-2.5 rounded-xl bg-[#19171E] hover:bg-[#2D2A37] text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition active:scale-95"
          >
            <Upload className="w-4 h-4 text-[#28C8E8]" />
            <span>Upload Class Notes</span>
          </button>

          <button
            type="button"
            onClick={handleExportKitMarkdown}
            className="px-3.5 py-2.5 rounded-xl bg-[#FAF8FF] hover:bg-[#F3EFFF] border border-[#DFD6F7] text-[#211F28] text-xs font-medium flex items-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5 text-[#7857DE]" />
            <span>Export Kit</span>
          </button>
        </div>
      </div>

      {/* Main 12-Column Knowledge Core Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Sidebar (4 Cols): Saved Coaching Sessions & Subject/Chapter Hierarchy */}
        <div className="lg:col-span-4 bg-[#FFFEFF] rounded-[28px] border border-[#E5DDF9] p-4 space-y-3.5 shadow-[0_4px_20px_rgba(120,87,222,0.05)]">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#777382] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes, formulas, articles..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FAF8FF] border border-[#DFD6F7] text-xs text-[#211F28] placeholder-[#8E899E] focus:outline-none focus:border-[#7857DE]"
            />
          </div>

          {/* Subject Filter Row */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSubjectFilter('ALL')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition ${
                subjectFilter === 'ALL'
                  ? 'bg-[#19171E] text-white'
                  : 'bg-[#FAF8FF] text-[#6E6A7C] hover:text-[#211F28] border border-[#EBE4FA]'
              }`}
            >
              All ({coachingKits.length})
            </button>
            {ALL_SUBJECTS.map((subj) => {
              const count = coachingKits.filter(
                (k) => k.classification.subject === subj
              ).length;
              return (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setSubjectFilter(subj)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition tabular-nums ${
                    subjectFilter === subj
                      ? 'bg-[#7857DE] text-white'
                      : 'bg-[#FAF8FF] text-[#6E6A7C] hover:text-[#211F28] border border-[#EBE4FA]'
                  }`}
                >
                  {subj.split(' ')[0]} ({count})
                </button>
              );
            })}
          </div>

          {/* Coaching Sessions List */}
          <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
            {filteredKits.map((kit) => {
              const isSelected = kit.id === activeKit.id;
              const uncertainCount = kit.layerA.uncertainPassages.filter(
                (u) => !u.resolved
              ).length;

              return (
                <button
                  key={kit.id}
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setActiveCoachingKitId(kit.id);
                  }}
                  data-testid={`coaching-kit-card-${kit.id}`}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all ${
                    isSelected
                      ? 'bg-[#F3EFFF] border-[#B9A4F5] shadow-xs'
                      : 'bg-[#FFFEFF] border-[#EBE4FA] hover:bg-[#FAF8FF]'
                  }`}
                >
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#7857DE] font-semibold flex items-center justify-between gap-2">
                    <span className="truncate">{kit.classification.subject}</span>
                    <span className="text-[#6E6A7C] tabular-nums shrink-0">
                      {kit.lectureDate}
                    </span>
                  </div>
                  <h3 className="font-serif font-bold text-xs sm:text-sm text-[#211F28] mt-1 line-clamp-2">
                    {kit.title}
                  </h3>
                  <p className="text-[11px] text-[#6E6A7C] mt-1 truncate">
                    {kit.coachingInstitute}
                  </p>
                  <div className="mt-2 pt-2 border-t border-[#EBE4FA]/80 flex items-center justify-between text-[10px] text-[#6E6A7C] tabular-nums">
                    <span>
                      {kit.layerB.sections.length} sections · {kit.layerC.supplementaryItems.length} bridges
                    </span>
                    {uncertainCount > 0 ? (
                      <span className="text-amber-700 font-semibold">
                        {uncertainCount} OCR review
                      </span>
                    ) : (
                      <span className="text-[#0A4D3C] font-semibold">Verified</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Main Detail Area (8 Cols): Active Coaching Kit & 3-Layer Trust System */}
        <div className="lg:col-span-8 bg-[#FFFEFF] rounded-[28px] border border-[#E5DDF9] p-5 sm:p-6 space-y-5 shadow-[0_8px_30px_rgba(120,87,222,0.07)]">
          {/* Kit Header & Classification Bar */}
          <div className="space-y-3 pb-4 border-b border-[#EBE4FA]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#7857DE] font-semibold flex items-center gap-1.5 flex-wrap">
                <FolderGit2 className="w-3.5 h-3.5" />
                <span>{activeKit.classification.subject}</span>
                <span className="text-[#A29DB1]">→</span>
                <span className="text-[#211F28]">{activeKit.classification.chapter}</span>
                <span className="text-[#A29DB1]">·</span>
                <span className="text-[#6E6A7C]">
                  {activeKit.classification.examProfiles.join(' · ')}
                </span>
              </div>

              {/* Preferred Explanation Language Switcher */}
              <div className="flex items-center gap-1 bg-[#FAF8FF] p-1 rounded-xl border border-[#DFD6F7]">
                <Globe className="w-3.5 h-3.5 text-[#7857DE] ml-1.5 mr-0.5" />
                {(['Hinglish', 'English', 'Hindi'] as ExplanationLanguage[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    data-testid={`kit-lang-btn-${lang}`}
                    onClick={() => handleLanguageSwitch(lang)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                      activeLang === lang
                        ? 'bg-[#19171E] text-white'
                        : 'text-[#6E6A7C] hover:text-[#211F28]'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3
                  className="font-serif font-bold text-xl sm:text-2xl text-[#211F28]"
                  data-testid="active-kit-title"
                >
                  {activeKit.title}
                </h3>
                <p className="text-xs text-[#6E6A7C] mt-0.5">
                  Source: <strong className="text-[#211F28]">{activeKit.coachingInstitute}</strong> · Class Date: <span className="tabular-nums">{activeKit.lectureDate}</span>
                </p>
              </div>

              {onAskEdithAboutKit && (
                <button
                  type="button"
                  onClick={() =>
                    onAskEdithAboutKit(
                      `Using my uploaded coaching notes for "${activeKit.title}" (${activeKit.classification.chapter}), quiz me or explain the most important exam concept in ${activeLang}.`
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#F3EFFF] hover:bg-[#E5DDF9] text-[#7857DE] text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto shrink-0 transition"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Ask EDITH on This Kit</span>
                </button>
              )}
            </div>

            {/* Classification Rationale & Edit/Confirm Box */}
            <div className="p-3 rounded-2xl bg-[#FAF8FF] border border-[#E5DDF9] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="font-semibold text-[#211F28] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0A4D3C]" />
                  <span>
                    Classification ({activeKit.classification.confidenceLabel}):
                  </span>
                </div>
                <p className="text-[11px] text-[#6E6A7C]">{activeKit.classification.rationale}</p>
              </div>

              {!isEditingClassification ? (
                <button
                  type="button"
                  onClick={() => {
                    setClassSubjDraft(activeKit.classification.subject);
                    setClassChapterDraft(activeKit.classification.chapter);
                    setIsEditingClassification(true);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-[#DFD6F7] bg-[#FFFEFF] hover:bg-[#F3EFFF] text-[11px] font-semibold text-[#211F28] shrink-0 self-start sm:self-auto"
                >
                  Change Subject / Chapter
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={classSubjDraft}
                    onChange={(e) => setClassSubjDraft(e.target.value as Subject)}
                    className="rounded-lg border border-[#DFD6F7] bg-white px-2.5 py-1 text-xs"
                  >
                    {ALL_SUBJECTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={classChapterDraft}
                    onChange={(e) => setClassChapterDraft(e.target.value)}
                    className="rounded-lg border border-[#DFD6F7] bg-white px-2.5 py-1 text-xs w-44"
                  />
                  <button
                    type="button"
                    onClick={handleConfirmOrSaveClassification}
                    className="px-3 py-1 rounded-lg bg-[#19171E] text-white text-xs font-semibold"
                  >
                    Save
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 3-Layer Content Trust Switcher Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[#EBE4FA] pb-3">
            <button
              type="button"
              data-testid="tab-layer-b"
              onClick={() => setActiveLayerTab('layerB')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${
                activeLayerTab === 'layerB'
                  ? 'bg-[#19171E] text-white shadow-xs'
                  : 'bg-[#FAF8FF] text-[#6E6A7C] hover:text-[#211F28] border border-[#EBE4FA]'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-[#28C8E8]" />
              <span>Layer B: Organized Class Notes ({activeKit.layerB.sections.length})</span>
            </button>

            <button
              type="button"
              data-testid="tab-layer-c"
              onClick={() => setActiveLayerTab('layerC')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${
                activeLayerTab === 'layerC'
                  ? 'bg-[#7857DE] text-white shadow-xs'
                  : 'bg-[#FAF8FF] text-[#6E6A7C] hover:text-[#211F28] border border-[#EBE4FA]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Layer C: EDITH Supplementary ({activeKit.layerC.supplementaryItems.length})</span>
            </button>

            <button
              type="button"
              data-testid="tab-layer-a"
              onClick={() => setActiveLayerTab('layerA')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${
                activeLayerTab === 'layerA'
                  ? 'bg-[#19171E] text-white shadow-xs'
                  : 'bg-[#FAF8FF] text-[#6E6A7C] hover:text-[#211F28] border border-[#EBE4FA]'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-amber-400" />
              <span>
                Layer A: Original Source
                {unresolvedUncertainCount > 0 ? ` (${unresolvedUncertainCount} Flagged)` : ''}
              </span>
            </button>

            <button
              type="button"
              data-testid="tab-layer-compare"
              onClick={() => setActiveLayerTab('compare')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${
                activeLayerTab === 'compare'
                  ? 'bg-[#19171E] text-white shadow-xs'
                  : 'bg-[#FAF8FF] text-[#6E6A7C] hover:text-[#211F28] border border-[#EBE4FA]'
              }`}
            >
              <Columns className="w-3.5 h-3.5 text-[#B9A4F5]" />
              <span>Compare Source vs Notes</span>
            </button>

            <button
              type="button"
              data-testid="tab-videos-quiz"
              onClick={() => setActiveLayerTab('videos_quiz')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${
                activeLayerTab === 'videos_quiz'
                  ? 'bg-[#19171E] text-white shadow-xs'
                  : 'bg-[#FAF8FF] text-[#6E6A7C] hover:text-[#211F28] border border-[#EBE4FA]'
              }`}
            >
              <Youtube className="w-3.5 h-3.5 text-rose-500" />
              <span>
                YouTube ({activeKit.youtubeLessons.length}) & Quiz ({activeKit.practiceQuestions.length})
              </span>
            </button>
          </div>

          {/* TAB 1: LAYER B — ORGANIZED CLASS NOTES */}
          {activeLayerTab === 'layerB' && (
            <div className="space-y-4" data-testid="layer-b-content">
              {/* Preserved Teacher Terminology Bar */}
              <div className="p-3 rounded-2xl bg-[#FAF8FF] border border-[#EBE4FA] text-xs">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#7857DE] font-semibold block mb-1">
                  Preserved Teacher Terminology & Classroom Framing ({activeLang} View Active)
                </span>
                <div className="text-[#4A4656] leading-relaxed">
                  {activeKit.layerB.teacherTerminologyPreserved.join(' · ')}
                </div>
              </div>

              {/* Adaptive Sections */}
              {activeKit.layerB.sections.map((sec) => {
                const localizedText = getLocalizedSectionContent(sec, activeLang);
                const isEditing = editingSectionId === sec.id;
                const isRewriting = rewritingSectionId === sec.id;

                return (
                  <div
                    key={sec.id}
                    className={`p-4 sm:p-5 rounded-2xl border transition ${
                      sec.pinned
                        ? 'bg-[#FAF8FF] border-[#C7B6F7]'
                        : 'bg-[#FFFEFF] border-[#EBE4FA]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#F3EFFF]">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#7857DE] font-semibold">
                          {sec.sourcePageRef}
                          {sec.bookmarkedFormula ? ' · Formula Bookmarked' : ''}
                          {sec.reviewed ? ' · Reviewed' : ''}
                        </span>
                        <h4 className="font-serif font-bold text-base text-[#211F28] mt-0.5">
                          {sec.title}
                        </h4>
                      </div>

                      {/* Section Action Controls */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateCoachingKit(activeKit.id, (k) =>
                              updateCoachingKitSection(k, sec.id, { pinned: !sec.pinned })
                            )
                          }
                          title="Pin section"
                          className={`p-1.5 rounded-lg border text-xs transition ${
                            sec.pinned
                              ? 'bg-[#7857DE] text-white border-[#7857DE]'
                              : 'bg-[#FAF8FF] text-[#6E6A7C] border-[#DFD6F7]'
                          }`}
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            updateCoachingKit(activeKit.id, (k) =>
                              updateCoachingKitSection(k, sec.id, {
                                bookmarkedFormula: !sec.bookmarkedFormula,
                              })
                            )
                          }
                          title="Bookmark formula"
                          className={`p-1.5 rounded-lg border text-xs transition ${
                            sec.bookmarkedFormula
                              ? 'bg-amber-500 text-white border-amber-500'
                              : 'bg-[#FAF8FF] text-[#6E6A7C] border-[#DFD6F7]'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            updateCoachingKit(activeKit.id, (k) =>
                              updateCoachingKitSection(k, sec.id, { reviewed: !sec.reviewed })
                            )
                          }
                          title="Mark section reviewed"
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1 transition ${
                            sec.reviewed
                              ? 'bg-[#CFF3E7] text-[#0A4D3C] border-[#9DE6D0]'
                              : 'bg-[#FAF8FF] text-[#6E6A7C] border-[#DFD6F7]'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                          <span>{sec.reviewed ? 'Reviewed' : 'Mark Read'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            isEditing
                              ? setEditingSectionId(null)
                              : handleStartEditSection(sec.id, sec.title, localizedText)
                          }
                          className="px-2.5 py-1 rounded-lg border border-[#DFD6F7] bg-[#FAF8FF] hover:bg-[#F3EFFF] text-[11px] font-semibold text-[#211F28] flex items-center gap-1"
                        >
                          <Edit3 className="w-3 h-3 text-[#7857DE]" />
                          <span>{isEditing ? 'Cancel' : 'Edit'}</span>
                        </button>
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="mt-3 space-y-2.5">
                        <input
                          type="text"
                          value={editTitleDraft}
                          onChange={(e) => setEditTitleDraft(e.target.value)}
                          className="w-full rounded-xl border border-[#DFD6F7] bg-white px-3 py-1.5 text-xs font-semibold"
                        />
                        <textarea
                          rows={5}
                          value={editContentDraft}
                          onChange={(e) => setEditContentDraft(e.target.value)}
                          className="w-full rounded-xl border border-[#DFD6F7] bg-white p-3 text-xs leading-relaxed"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveSectionEdit(sec.id)}
                            className="px-4 py-1.5 rounded-xl bg-[#19171E] text-white text-xs font-semibold"
                          >
                            Save Section Changes (Preserves Layer A Source)
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {sec.introSubtitle && (
                          <p className="mt-2 text-xs text-[#555066] italic leading-relaxed">
                            <RichInlineText text={sec.introSubtitle} />
                          </p>
                        )}
                        <div className="mt-3">
                          <RichAcademicContent content={localizedText} />
                        </div>

                        {/* Section-Level AI Actions */}
                        <div className="mt-4 pt-3 border-t border-[#F3EFFF] flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-mono uppercase text-[#6E6A7C]">
                            Tutor Rewrite:
                          </span>
                          <button
                            type="button"
                            disabled={isRewriting}
                            onClick={() =>
                              handleAiRewriteSection(
                                sec.id,
                                sec.title,
                                localizedText,
                                'simplify'
                              )
                            }
                            className="px-2.5 py-1 rounded-lg bg-[#FAF8FF] hover:bg-[#F3EFFF] border border-[#DFD6F7] text-[11px] text-[#211F28] font-medium flex items-center gap-1 disabled:opacity-50"
                          >
                            <RefreshCw
                              className={`w-3 h-3 ${isRewriting ? 'animate-spin' : ''}`}
                            />
                            <span>Simplify</span>
                          </button>
                          <button
                            type="button"
                            disabled={isRewriting}
                            onClick={() =>
                              handleAiRewriteSection(
                                sec.id,
                                sec.title,
                                localizedText,
                                'deepen'
                              )
                            }
                            className="px-2.5 py-1 rounded-lg bg-[#FAF8FF] hover:bg-[#F3EFFF] border border-[#DFD6F7] text-[11px] text-[#211F28] font-medium flex items-center gap-1 disabled:opacity-50"
                          >
                            <span>Deepen Concept</span>
                          </button>
                          <button
                            type="button"
                            disabled={isRewriting}
                            onClick={() =>
                              handleAiRewriteSection(
                                sec.id,
                                sec.title,
                                localizedText,
                                'commerce_analogy'
                              )
                            }
                            className="px-2.5 py-1 rounded-lg bg-[#FAF8FF] hover:bg-[#F3EFFF] border border-[#DFD6F7] text-[11px] text-[#7857DE] font-medium flex items-center gap-1 disabled:opacity-50"
                          >
                            <span>+ Commerce Analogy</span>
                          </button>
                          <button
                            type="button"
                            disabled={isRewriting}
                            onClick={() =>
                              handleAiRewriteSection(
                                sec.id,
                                sec.title,
                                localizedText,
                                'add_example'
                              )
                            }
                            className="px-2.5 py-1 rounded-lg bg-[#FAF8FF] hover:bg-[#F3EFFF] border border-[#DFD6F7] text-[11px] text-[#211F28] font-medium flex items-center gap-1 disabled:opacity-50"
                          >
                            <span>+ Worked Example</span>
                          </button>
                          <button
                            type="button"
                            disabled={isRewriting}
                            onClick={() =>
                              handleAiRewriteSection(
                                sec.id,
                                sec.title,
                                localizedText,
                                'exam_focus'
                              )
                            }
                            className="px-2.5 py-1 rounded-lg bg-[#FAF8FF] hover:bg-[#F3EFFF] border border-[#DFD6F7] text-[11px] text-[#0A5C44] font-medium flex items-center gap-1 disabled:opacity-50"
                          >
                            <span>+ NDA Exam Trap</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 2: LAYER C — EDITH SUPPLEMENTARY LEARNING & GAP ANALYSIS */}
          {activeLayerTab === 'layerC' && (
            <div className="space-y-4" data-testid="layer-c-content">
              <div className="p-4 rounded-2xl bg-[#F3EFFF]/70 border border-[#C7B6F7] space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#7857DE] font-semibold">
                  LAYER C · CLEARLY SEPARATED SUPPLEMENTARY LEARNING
                </div>
                <p className="text-xs text-[#4A4656]">
                  These explanations were added by EDITH after gap analysis of your class notes. They are strictly separated from Layer B so you always know what your teacher taught vs. what EDITH added to bridge prerequisites.
                </p>
                <div className="pt-1 space-y-1">
                  {activeKit.layerC.gapsIdentified.map((gap, idx) => (
                    <div
                      key={idx}
                      className="text-xs font-medium text-[#211F28] flex items-center gap-2"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#7857DE] shrink-0" />
                      <span>Gap Identified: {gap}</span>
                    </div>
                  ))}
                </div>
              </div>

              {activeKit.layerC.supplementaryItems.map((supp) => {
                const localizedSupp =
                  activeLang === 'Hinglish' && supp.explanationHinglish
                    ? supp.explanationHinglish
                    : activeLang === 'Hindi' && supp.explanationHindi
                    ? supp.explanationHindi
                    : supp.explanation;

                return (
                  <div
                    key={supp.id}
                    className="p-4 sm:p-5 rounded-2xl bg-[#FFFEFF] border border-[#DFD6F7] space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider font-semibold text-[#7857DE]">
                        {supp.trustBadge} · Prompted by {supp.promptedBySection}
                      </span>
                    </div>
                    <h4 className="font-serif font-bold text-base text-[#211F28]">
                      {supp.title}
                    </h4>
                    <p className="text-xs text-[#6E6A7C]">
                      <strong>Why this matters:</strong> <RichInlineText text={supp.whyRelevant} />
                    </p>
                    <div className="p-3.5 rounded-xl bg-[#FAF8FF] border border-[#EBE4FA]">
                      <RichAcademicContent content={localizedSupp} />
                    </div>
                    {supp.exampleOrAnalogy && (
                      <div className="p-3 rounded-xl bg-[#F7E7B2]/45 border border-[#F0DFA2] text-xs text-[#634E0A]">
                        <strong>Intuition Example:</strong>{' '}
                        <RichInlineText text={supp.exampleOrAnalogy} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: LAYER A — ORIGINAL COACHING MATERIAL & OCR UNCERTAINTY REVIEW */}
          {activeLayerTab === 'layerA' && (
            <div className="space-y-4" data-testid="layer-a-content">
              {/* Uncertain / Illegible Passages Flagged for Student Verification */}
              {activeKit.layerA.uncertainPassages.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-300 space-y-3">
                  <div className="flex items-center gap-2 text-amber-900 font-semibold text-xs">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      Handwriting / OCR Uncertainty Flags ({unresolvedUncertainCount} Unresolved) — EDITH Never Silently Guesses Unclear Symbols
                    </span>
                  </div>

                  {activeKit.layerA.uncertainPassages.map((p) => (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-xl bg-white border border-amber-200 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between text-[11px] text-amber-800 font-mono">
                        <span>
                          {p.fileName} · Page {p.pageNumber}
                        </span>
                        <span>{p.resolved ? '✓ Verified by You' : 'Needs Inspection'}</span>
                      </div>
                      <div className="font-mono text-xs bg-amber-50/70 p-2 rounded border border-amber-200 text-[#211F28]">
                        {p.resolved ? p.userCorrectedText : p.extractedSnippet}
                      </div>
                      <p className="text-[11px] text-[#6E6A7C]">{p.issueReason}</p>

                      {!p.resolved && (
                        <div className="flex flex-col sm:flex-row gap-2 pt-1">
                          <input
                            type="text"
                            value={
                              passageCorrectionDrafts[p.id] ?? p.extractedSnippet
                            }
                            onChange={(e) =>
                              setPassageCorrectionDrafts((prev) => ({
                                ...prev,
                                [p.id]: e.target.value,
                              }))
                            }
                            className="flex-1 rounded-lg border border-amber-300 px-3 py-1.5 text-xs"
                            placeholder="Correct the unclear formula or symbol..."
                          />
                          <button
                            type="button"
                            onClick={() => {
                              sounds.playSuccess();
                              const corrected =
                                passageCorrectionDrafts[p.id] || p.extractedSnippet;
                              updateCoachingKit(activeKit.id, (k) =>
                                resolveUncertainPassageInKit(k, p.id, corrected)
                              );
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-[#19171E] text-white text-xs font-semibold shrink-0"
                          >
                            Confirm Correction
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Preserved Original Upload Files */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-[#211F28]">
                  Uploaded Source Files ({activeKit.layerA.files.length})
                </h4>
                {activeKit.layerA.files.map((file) => (
                  <div
                    key={file.id}
                    className="p-3.5 rounded-xl bg-[#FAF8FF] border border-[#E5DDF9] space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#211F28]">{file.name}</span>
                      <span className="text-[#6E6A7C] font-mono tabular-nums">
                        {(file.sizeBytes / 1024).toFixed(1)} KB · {file.kind.toUpperCase()}
                      </span>
                    </div>
                    {file.dataUrl && file.kind === 'image' && (
                      <img
                        src={file.dataUrl}
                        alt={file.name}
                        className="max-h-64 rounded-lg border border-[#DFD6F7] object-contain"
                      />
                    )}
                  </div>
                ))}
              </div>

              {/* Verbatim Extracted Source Text */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-semibold text-[#211F28]">
                  Verbatim Extracted Classroom Source (Read-Only Audit Copy)
                </h4>
                <pre className="p-4 rounded-2xl bg-[#19171E] text-[#F4F1FC] font-mono text-xs whitespace-pre-wrap leading-relaxed overflow-x-auto">
                  {activeKit.layerA.rawCombinedText}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 4: SIDE-BY-SIDE COMPARISON (LAYER A VS LAYER B) */}
          {activeLayerTab === 'compare' && (
            <div
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
              data-testid="layer-compare-content"
            >
              <div className="p-4 rounded-2xl bg-[#19171E] text-[#F4F1FC] space-y-2">
                <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-semibold">
                  LAYER A · ORIGINAL UPLOADED CLASSROOM MATERIAL
                </div>
                <pre className="font-mono text-xs whitespace-pre-wrap leading-relaxed">
                  {activeKit.layerA.rawCombinedText}
                </pre>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF8FF] border border-[#C7B6F7] space-y-3">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#7857DE] font-semibold">
                  LAYER B · ORGANIZED CLASS NOTES ({activeLang})
                </div>
                {activeKit.layerB.sections.map((s) => (
                  <div key={s.id} className="space-y-1.5 pb-3 border-b border-[#EBE4FA] last:border-none">
                    <div className="font-serif font-bold text-xs text-[#211F28]">
                      {s.title}
                    </div>
                    <RichAcademicContent
                      content={getLocalizedSectionContent(s, activeLang)}
                      compact
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: CONNECTED YOUTUBE LESSONS & GROUNDED PRACTICE QUIZ */}
          {activeLayerTab === 'videos_quiz' && (
            <div className="space-y-6" data-testid="videos-quiz-content">
              {/* Connected YouTube Lessons */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-rose-600 font-semibold">
                      SYLLABUS-MATCHED VIDEO LESSONS
                    </span>
                    <h4 className="font-serif font-bold text-base text-[#211F28]">
                      Targeted YouTube Lectures for {activeKit.classification.chapter}
                    </h4>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activeKit.youtubeLessons.map((vid) => (
                    <a
                      key={vid.id}
                      href={vid.watchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-4 rounded-2xl bg-[#FAF8FF] hover:bg-[#F3EFFF] border border-[#DFD6F7] transition flex flex-col justify-between gap-2 group"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-mono text-[#7857DE]">
                          <span>{vid.channelHint}</span>
                          <span>{vid.durationHint}</span>
                        </div>
                        <div className="font-serif font-bold text-xs sm:text-sm text-[#211F28] group-hover:text-[#7857DE] transition flex items-start justify-between gap-2">
                          <span>{vid.title}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#7857DE]" />
                        </div>
                        <p className="text-[11px] text-[#6E6A7C]">{vid.whyRecommended}</p>
                      </div>
                      <div className="text-[10px] font-mono text-[#0A4D3C] font-semibold">
                        Topic Match: {vid.topicMatched} ({vid.language})
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              {/* Grounded Class Quiz */}
              <div className="space-y-3 pt-3 border-t border-[#EBE4FA]">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#7857DE] font-semibold">
                      GROUNDED PRACTICE CHECK · AUTO-LOGS ERRORS TO MISTAKE VAULT
                    </span>
                    <h4 className="font-serif font-bold text-base text-[#211F28]">
                      Practice Questions from Today&apos;s Class Notes
                    </h4>
                  </div>
                  <div className="text-xs font-mono text-[#6E6A7C] tabular-nums">
                    Score: {activeKit.quizAttempts.correctCount} / {activeKit.quizAttempts.attemptedCount}
                  </div>
                </div>

                <div className="space-y-4">
                  {activeKit.practiceQuestions.map((q, qIdx) => {
                    const chosenIdx = selectedQuizAnswers[q.id];
                    const isAnswered = chosenIdx !== undefined;
                    const isCorrect = chosenIdx === q.correctIndex;

                    return (
                      <div
                        key={q.id}
                        className="p-4 rounded-2xl bg-[#FAF8FF] border border-[#DFD6F7] space-y-3"
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono text-[#7857DE]">
                          <span>
                            Question {qIdx + 1} · {q.sourceBadge}
                          </span>
                          <span>{q.difficulty}</span>
                        </div>
                        <p className="text-xs sm:text-sm font-semibold text-[#211F28]">
                          {q.text}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, oIdx) => {
                            let btnStyle =
                              'bg-white border-[#DFD6F7] text-[#211F28] hover:bg-[#F3EFFF]';
                            if (isAnswered) {
                              if (oIdx === q.correctIndex) {
                                btnStyle =
                                  'bg-[#CFF3E7] border-[#0A4D3C] text-[#0A4D3C] font-semibold';
                              } else if (oIdx === chosenIdx) {
                                btnStyle =
                                  'bg-rose-100 border-rose-500 text-rose-900 font-semibold';
                              }
                            }

                            return (
                              <button
                                key={oIdx}
                                type="button"
                                disabled={isAnswered}
                                onClick={() => {
                                  setSelectedQuizAnswers((prev) => ({
                                    ...prev,
                                    [q.id]: oIdx,
                                  }));
                                  logCoachingQuizAnswer(activeKit.id, q, oIdx);
                                }}
                                className={`p-2.5 rounded-xl border text-left text-xs transition ${btnStyle}`}
                              >
                                <span className="font-mono mr-1.5">
                                  {String.fromCharCode(65 + oIdx)}.
                                </span>
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {isAnswered && (
                          <div
                            className={`p-3 rounded-xl text-xs space-y-1 ${
                              isCorrect
                                ? 'bg-[#CFF3E7]/60 text-[#0A4D3C]'
                                : 'bg-rose-50 text-rose-900 border border-rose-200'
                            }`}
                          >
                            <div className="font-semibold">
                              {isCorrect
                                ? '✓ Correct! Mastered from class notes.'
                                : '✗ Logged to Mistake Vault for spaced revision.'}
                            </div>
                            <p>{q.explanation}</p>
                            {q.commerceAnalogy && (
                              <p className="italic opacity-90">
                                Commerce Analogy: {q.commerceAnalogy}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
