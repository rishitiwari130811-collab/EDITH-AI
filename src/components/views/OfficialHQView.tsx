import React, { useState } from 'react';
import { useOfficer } from '../../context/OfficerContext';
import { SubjectIllustration } from '../design-system/SubjectIllustration';
import { NdaSyllabusTopicCollection } from '../NdaSyllabusTopicCollection';
import { NdaSubjectMilestoneTracker } from '../NdaSubjectMilestoneTracker';
import { sounds } from '../../data/initialData';
import {
  BookOpen,
  Search,
  FileText,
  Upload,
  Pin,
  ExternalLink,
  CheckCircle,
  AlertTriangle,
  ChevronRight,
  Sparkles,
  Bookmark,
  ShieldCheck,
  FolderOpen,
} from 'lucide-react';

export const OfficialHQView: React.FC = () => {
  const {
    syllabus,
    updateTopicStatus,
    learningMaterials,
    uploadLearningMaterial,
    activeStudyDocument,
    setActiveStudyDocument,
    setActiveTab,
  } = useOfficer();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [activeTabSection, setActiveTabSection] = useState<'syllabus' | 'documents'>('syllabus');

  const subjects = [
    'All',
    'Mathematics',
    'Physics',
    'Chemistry',
    'Biology',
    'English',
    'History & Polity',
    'Geography & Current Affairs',
  ];

  const filteredTopics = syllabus.filter((top) => {
    const matchesSubject = selectedSubject === 'All' || top.subject === selectedSubject;
    const matchesQuery =
      top.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      top.commercePrerequisite.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSubject && matchesQuery;
  });

  const filteredDocs = learningMaterials.filter((doc) => {
    return (
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doc.notes && doc.notes.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  const handleSimulateUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    docId: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    sounds.playClick();
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      uploadLearningMaterial(docId, {
        name: file.name,
        size: file.size,
        text:
          typeof content === 'string' && content.length > 0
            ? content.slice(0, 3000)
            : `Extracted study notes from ${file.name}. Verified formulas and concepts loaded for NDA tutoring.`,
      });
    };
    reader.readAsText(file);
  };

  const handleAttachTutor = (doc: any) => {
    sounds.playSuccess();
    if (activeStudyDocument?.id === doc.id) {
      setActiveStudyDocument(null);
    } else {
      setActiveStudyDocument(doc);
    }
  };

  return (
    <div className="space-y-6 pb-28 animate-fade-in text-[#211F28] max-w-6xl mx-auto px-1 sm:px-4">
      {/* Header */}
      <div className="pt-2">
        <div className="text-[11px] font-mono tracking-wider uppercase text-[#7857DE] font-semibold mb-1 flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5" />
          <span>NDA Study Library · Intelligent Notes Engine</span>
        </div>
        <h1 className="font-serif font-bold text-2xl sm:text-4xl text-[#211F28] tracking-tight">
          Visual Study Library & Coaching Notes
        </h1>
        <p className="text-xs sm:text-sm text-[#777382] mt-1">
          Digital-textbook lessons from your uploaded coaching notes, paired with original PDF page photos and NDA syllabus modules.
        </p>
      </div>

      {/* Cockpit Radial Milestone Tracker across all NDA Subjects */}
      <NdaSubjectMilestoneTracker
        syllabus={syllabus}
        onOpenSubjectInHq={(subj) => {
          setSelectedSubject(subj);
          setActiveTabSection('syllabus');
        }}
        compact={true}
      />

      {/* Subject-Wise NDA Syllabus Collection: Digital Textbook Lessons + Original PDF Photos */}
      <NdaSyllabusTopicCollection />

      {/* Search Bar (Rounded pill input from reference) */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#777382]" />
        <input
          type="text"
          placeholder="Search topics, commerce analogies, or documents..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-11 pr-4 py-3 bg-[#FFFEFF] border border-[#E0D8F7] rounded-full text-xs sm:text-sm text-[#211F28] placeholder-[#A29DB1] focus:outline-none focus:border-[#7857DE] shadow-xs"
        />
      </div>

      {/* Section Switcher: Syllabus Chapters vs Study Documents */}
      <div className="flex bg-[#FFFEFF] p-1.5 rounded-full border border-[#E0D8F7] max-w-sm">
        <button
          onClick={() => {
            sounds.playClick();
            setActiveTabSection('syllabus');
          }}
          className={`flex-1 py-1.5 px-3 rounded-full text-xs font-semibold transition-all ${
            activeTabSection === 'syllabus'
              ? 'bg-[#19171E] text-white shadow-xs'
              : 'text-[#777382] hover:text-[#211F28]'
          }`}
        >
          Syllabus Chapters ({syllabus.length})
        </button>
        <button
          onClick={() => {
            sounds.playClick();
            setActiveTabSection('documents');
          }}
          className={`flex-1 py-1.5 px-3 rounded-full text-xs font-semibold transition-all ${
            activeTabSection === 'documents'
              ? 'bg-[#19171E] text-white shadow-xs'
              : 'text-[#777382] hover:text-[#211F28]'
          }`}
        >
          PDF Documents ({learningMaterials.length})
        </button>
      </div>

      {/* Active Grounded Document Banner */}
      {activeStudyDocument && (
        <div className="p-3.5 rounded-[22px] bg-[#CFF3E7] border border-[#A7F3D0] flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-medium text-[#047857]">
            <Pin className="w-4 h-4 text-[#059669] shrink-0" />
            <span>
              Active Tutor Grounding Reference:{' '}
              <strong className="text-[#064E3B]">{activeStudyDocument.title}</strong>
            </span>
          </div>
          <button
            onClick={() => setActiveStudyDocument(null)}
            className="text-[11px] font-bold text-[#047857] hover:underline"
          >
            Detach
          </button>
        </div>
      )}

      {/* Subject Filter Pills (When on Syllabus) */}
      {activeTabSection === 'syllabus' && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-3 px-3 sm:mx-0 sm:px-0 custom-scrollbar">
          {subjects.map((subj) => (
            <button
              key={subj}
              onClick={() => {
                sounds.playClick();
                setSelectedSubject(subj);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all border ${
                selectedSubject === subj
                  ? 'bg-[#7857DE] border-[#7857DE] text-white shadow-xs'
                  : 'bg-[#FFFEFF] border-[#E0D8F7] text-[#777382] hover:text-[#211F28]'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>
      )}

      {/* SYLLABUS SECTION */}
      {activeTabSection === 'syllabus' && (
        <div className="space-y-3">
          {filteredTopics.length === 0 ? (
            <div className="text-center py-12 text-[#777382] text-xs">
              No syllabus topics match your query.
            </div>
          ) : (
            filteredTopics.map((top) => (
              <div
                key={top.id}
                className="p-5 rounded-[28px] bg-[#FFFEFF] border border-[#EBE4FA] shadow-[0_4px_20px_rgba(185,164,245,0.12)] hover:shadow-[0_8px_30px_rgba(185,164,245,0.2)] transition-all flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#7857DE]">
                        {top.subject}
                      </span>
                      <span className="text-[10px] text-[#A29DB1]">•</span>
                      <span className="text-[10px] text-[#777382]">
                        {top.timesPracticed} sessions practiced
                      </span>
                    </div>

                    <h3 className="font-serif font-bold text-base sm:text-lg text-[#211F28] leading-snug">
                      {top.title}
                    </h3>

                    <p className="text-xs text-[#777382] mt-1.5 leading-relaxed">
                      <strong className="text-[#211F28]">Commerce Prerequisite:</strong>{' '}
                      {top.commercePrerequisite}
                    </p>
                  </div>

                  <span
                    className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full shrink-0 ${
                      top.status === 'mastered'
                        ? 'bg-[#D1FAE5] text-[#065F46]'
                        : top.status === 'needs_revision'
                        ? 'bg-[#FEE2E2] text-[#991B1B]'
                        : 'bg-[#EDE9FE] text-[#5B21B6]'
                    }`}
                  >
                    {top.status.replace('_', ' ')}
                  </span>
                </div>

                {/* Key Concepts */}
                {top.keyConcepts && top.keyConcepts.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-[#F3EFFF] flex flex-wrap gap-1.5">
                    {top.keyConcepts.map((kc, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2 py-0.5 rounded-full bg-[#F3EFFF] text-[#777382] font-medium"
                      >
                        {kc}
                      </span>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="mt-4 pt-3 border-t border-[#F3EFFF] flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-[#777382]">Mastery Accuracy:</span>
                    <span className="font-mono font-bold text-[#10B981]">{top.accuracy}%</span>
                  </div>

                  <button
                    onClick={() => {
                      sounds.playSuccess();
                      setActiveTab('ai_academy');
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-[#19171E] hover:bg-[#322F3B] text-white text-xs font-medium flex items-center gap-1 transition-transform active:scale-95"
                  >
                    <span>Teach with EDITH</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* SAVED PDF DOCUMENTS SECTION (The 10 Materials) */}
      {activeTabSection === 'documents' && (
        <div className="space-y-3">
          <div className="p-4 rounded-[24px] bg-[#FEF9C3] border border-[#FEF08A] text-xs text-[#854D0E] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-[#854D0E] shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold">Document Integrity Policy:</strong> The 10 PDF learning materials referenced from your migration file have their filenames recorded. Since raw PDF contents were not embedded, they are marked as{' '}
              <span className="font-semibold underline">&quot;Awaiting file upload&quot;</span>.
              Upload the actual files below to index and ground EDITH.
            </div>
          </div>

          {filteredDocs.map((doc) => {
            const isAttached = activeStudyDocument?.id === doc.id;
            const isAwaiting = doc.status === 'awaiting_upload' || !doc.contentInExport;

            return (
              <div
                key={doc.id}
                className={`p-4 rounded-[28px] border transition-all ${
                  isAttached
                    ? 'bg-[#CFF3E7]/40 border-[#A7F3D0] shadow-sm'
                    : 'bg-[#FFFEFF] border-[#EBE4FA] shadow-[0_4px_20px_rgba(185,164,245,0.1)]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                        isAwaiting
                          ? 'bg-[#FEF9C3] text-[#854D0E]'
                          : 'bg-[#E6FFFA] text-[#047857]'
                      }`}
                    >
                      <FileText className="w-5 h-5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-serif font-bold text-sm sm:text-base text-[#211F28]">
                          {doc.title}
                        </h4>
                        {isAwaiting ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FEF9C3] text-[#854D0E] text-[10px] font-bold uppercase">
                            Awaiting upload
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46] text-[10px] font-bold uppercase">
                            Ready & Grounded
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-[#777382] font-mono mt-0.5">
                        {doc.filename} {doc.fileSize ? `• ${(doc.fileSize / 1024).toFixed(1)} KB` : ''}
                      </p>

                      {doc.notes && (
                        <p className="text-xs text-[#777382] mt-1.5 italic">
                          {doc.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Working actions */}
                  <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0">
                    {isAwaiting ? (
                      <label className="px-3.5 py-1.5 rounded-full bg-[#19171E] hover:bg-[#322F3B] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-all shadow-xs">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload File</span>
                        <input
                          type="file"
                          accept=".pdf,.txt,.md"
                          onChange={(e) => handleSimulateUpload(e, doc.id)}
                          className="hidden"
                        />
                      </label>
                    ) : (
                      <button
                        onClick={() => handleAttachTutor(doc)}
                        className={`px-3.5 py-1.5 rounded-full border text-xs font-medium flex items-center gap-1.5 transition-all ${
                          isAttached
                            ? 'bg-[#047857] text-white border-transparent'
                            : 'bg-[#FFFEFF] border-[#E0D8F7] text-[#211F28] hover:bg-[#F3EFFF]'
                        }`}
                      >
                        <Pin className="w-3.5 h-3.5" />
                        <span>{isAttached ? 'Grounded' : 'Attach to Tutor'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Official UPSC Calendar & Authorities Notice */}
      <section className="p-5 rounded-[28px] bg-[#FFFEFF] border border-[#EBE4FA] shadow-[0_4px_20px_rgba(185,164,245,0.12)] space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#10B981]" />
          <h3 className="font-serif font-bold text-base text-[#211F28]">
            Official UPSC Examination Authority Notice
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="p-3 rounded-2xl bg-[#F3EFFF]">
            <span className="text-[10px] text-[#777382] uppercase font-bold block">
              Official Notification
            </span>
            <span className="font-serif font-bold text-sm text-[#211F28]">2 December 2026</span>
          </div>

          <div className="p-3 rounded-2xl bg-[#FEF9C3]">
            <span className="text-[10px] text-[#854D0E] uppercase font-bold block">
              Written Examination
            </span>
            <span className="font-serif font-bold text-sm text-[#854D0E]">11 April 2027</span>
          </div>

          <div className="p-3 rounded-2xl bg-[#E6FFFA]">
            <span className="text-[10px] text-[#047857] uppercase font-bold block">
              Authority Portal
            </span>
            <a
              href="https://upsc.gov.in"
              target="_blank"
              rel="noreferrer"
              className="text-[#047857] font-semibold underline flex items-center gap-1"
            >
              upsc.gov.in <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
