import React, { useState } from 'react';
import { useOfficer } from '../context/OfficerContext';
import { Subject } from '../types';
import { sounds } from '../data/initialData';
import {
  ExplanationLanguage,
  SupportedExamProfile,
  UploadedCoachingFile,
  validateCoachingUploadFile,
  classifyCoachingMaterial,
  buildStructuredCoachingKitFromSource,
  buildYouTubeLessonsForTopic,
  detectUncertainPassages,
  compactCoachingKitForStorage,
  buildCoachingPageScanDataUrl,
} from '../utils/knowledgeCoreEngine';
import { extractPdfPagesToPhotosAndText } from '../utils/pdfPageRenderer';
import {
  Upload,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  X,
  Trash2,
  Loader2,
  Layers,
  BookOpen,
} from 'lucide-react';

const EXAM_PROFILE_OPTIONS: SupportedExamProfile[] = [
  'NDA I 2027',
  'Agniveer Vayu',
  'Army Agniveer GD',
  'SSC GD',
  'CDS / AFCAT',
];

async function createThumbnailFromImageDataUrl(
  srcDataUrl: string,
  maxDim = 480,
  quality = 0.62
): Promise<string | undefined> {
  if (!srcDataUrl || typeof document === 'undefined') return undefined;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(srcDataUrl.length <= 80_000 ? srcDataUrl : undefined);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const thumb = canvas.toDataURL('image/jpeg', quality);
        resolve(thumb.length <= 85_000 ? thumb : undefined);
      } catch {
        resolve(srcDataUrl.length <= 80_000 ? srcDataUrl : undefined);
      }
    };
    img.onerror = () => resolve(srcDataUrl.length <= 80_000 ? srcDataUrl : undefined);
    img.src = srcDataUrl;
  });
}

const SUBJECT_OPTIONS: Array<Subject | ''> = [
  '',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'History & Polity',
  'Geography & Current Affairs',
];

export const CoachingNotesUploadModal: React.FC = () => {
  const {
    isCoachingUploadOpen,
    setIsCoachingUploadOpen,
    coachingKits,
    addCoachingKit,
    profile,
    setActiveTab,
  } = useOfficer();

  const [sessionTitle, setSessionTitle] = useState('');
  const [coachingInstitute, setCoachingInstitute] = useState(
    'Rewa Defence Academy — Morning Batch'
  );
  const [lectureDate, setLectureDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [selectedSubject, setSelectedSubject] = useState<Subject | ''>('');
  const [chapterInput, setChapterInput] = useState('');
  const [selectedExams, setSelectedExams] = useState<SupportedExamProfile[]>([
    'NDA I 2027',
    'Agniveer Vayu',
  ]);
  const [notesLanguage, setNotesLanguage] = useState<ExplanationLanguage>('English');
  const [explanationLanguage, setExplanationLanguage] = useState<ExplanationLanguage>(
    profile.language === 'Hinglish' ? 'Hinglish' : 'English'
  );

  const [uploadedFiles, setUploadedFiles] = useState<UploadedCoachingFile[]>([]);
  const [pastedClassNotes, setPastedClassNotes] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [processingStage, setProcessingStage] = useState<string | null>(null);

  if (!isCoachingUploadOpen) return null;

  const handleToggleExam = (exam: SupportedExamProfile) => {
    sounds.playClick();
    setSelectedExams((prev) =>
      prev.includes(exam)
        ? prev.length > 1
          ? prev.filter((e) => e !== exam)
          : prev
        : [...prev, exam]
    );
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setValidationError(null);
    setDuplicateWarning(null);
    sounds.playClick();

    const added: UploadedCoachingFile[] = [];

    for (let i = 0; i < fileList.length; i++) {
      const f = fileList[i];
      const check = validateCoachingUploadFile(
        { name: f.name, type: f.type, size: f.size },
        coachingKits
      );
      if (!check.valid || !check.kind) {
        setValidationError(check.error || 'Unsupported file.');
        continue;
      }
      if (check.isDuplicate && check.duplicateOfTitle) {
        setDuplicateWarning(
          `"${f.name}" looks similar to a file already in "${check.duplicateOfTitle}". You can still proceed if this is a new page or revision.`
        );
      }

      const fileObj = await new Promise<UploadedCoachingFile>((resolve) => {
        const reader = new FileReader();
        if (check.kind === 'text' || check.kind === 'document') {
          reader.onload = (ev) => {
            const txt = typeof ev.target?.result === 'string' ? ev.target.result : '';
            resolve({
              id: `f-${Date.now()}-${i}`,
              name: f.name,
              mimeType: f.type || 'text/plain',
              sizeBytes: f.size,
              pageCount: Math.max(1, Math.ceil(txt.length / 1800)),
              kind: check.kind!,
              rawText: txt,
              uploadedAt: new Date().toISOString(),
            });
          };
          reader.readAsText(f);
        } else if (check.kind === 'pdf') {
          reader.onload = async (ev) => {
            const dataUrl = typeof ev.target?.result === 'string' ? ev.target.result : '';
            const base64Data = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';

            let pageCount = 1;
            let extractedPdfText = '';
            let pagePhotos: UploadedCoachingFile['pagePhotos'] = undefined;

            try {
              const pdfExtracted = await extractPdfPagesToPhotosAndText(f, 6);
              pageCount = pdfExtracted.pageCount;
              extractedPdfText = pdfExtracted.combinedText;
              pagePhotos = pdfExtracted.pages.map((p) => ({
                pageNumber: p.pageNumber,
                pagePhotoDataUrl: p.pagePhotoDataUrl,
                extractedText: p.extractedText,
              }));
            } catch {
              // Fallback if PDF contains only raw scan bytes
            }

            resolve({
              id: `f-${Date.now()}-${i}`,
              name: f.name,
              mimeType: f.type || 'application/pdf',
              sizeBytes: f.size,
              pageCount,
              kind: 'pdf',
              dataUrl: pagePhotos?.[0]?.pagePhotoDataUrl,
              pagePhotos,
              base64Data,
              rawText:
                extractedPdfText && extractedPdfText.trim().length > 10
                  ? extractedPdfText
                  : `Uploaded PDF class material: ${f.name} (${(f.size / 1024).toFixed(1)} KB, ${pageCount} pages).`,
              uploadedAt: new Date().toISOString(),
            });
          };
          reader.readAsDataURL(f);
        } else {
          reader.onload = async (ev) => {
            const dataUrl = typeof ev.target?.result === 'string' ? ev.target.result : '';
            const base64Data = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
            const compactPreviewUrl =
              check.kind === 'image'
                ? await createThumbnailFromImageDataUrl(dataUrl)
                : undefined;
            resolve({
              id: `f-${Date.now()}-${i}`,
              name: f.name,
              mimeType: f.type || 'image/jpeg',
              sizeBytes: f.size,
              pageCount: 1,
              kind: check.kind || 'image',
              dataUrl: compactPreviewUrl,
              pagePhotos: compactPreviewUrl
                ? [
                    {
                      pageNumber: 1,
                      pagePhotoDataUrl: compactPreviewUrl,
                    },
                  ]
                : undefined,
              base64Data,
              rawText: `Uploaded ${(check.kind || 'image').toUpperCase()} class material: ${f.name} (${(
                f.size / 1024
              ).toFixed(1)} KB).`,
              uploadedAt: new Date().toISOString(),
            });
          };
          reader.readAsDataURL(f);
        }
      });

      added.push(fileObj);
    }

    if (added.length > 0) {
      setUploadedFiles((prev) => [...prev, ...added]);
    }
    e.target.value = '';
  };

  const handleLoadSampleCoachingNotes = () => {
    sounds.playSuccess();
    setValidationError(null);
    setSessionTitle('Quadratic Equations: Discriminant, Nature of Roots & α-β Symmetric Relations');
    // Leave selectedSubject on '' (Auto-Detect) so EDITH automatically identifies the Subject & NDA Syllabus Topic!
    setSelectedSubject('');
    setChapterInput('');
    const page1Text = `Coaching Lecture 07 — Quadratic Equations (Teacher: Sharma Sir)\nPage 1: Discriminant & Nature of Roots\nStandard Form: ax² + bx + c = 0 (where a ≠ 0)\n1. Discriminant (D) = b² - 4ac\n   - Case I: D > 0 => Two distinct real roots\n   - Case II: D = 0 => Equal real roots (x = -b / 2a)\n   - Case III: D < 0 => Imaginary conjugate roots (p ± iq)`;
    const page2Text = `Page 2: Vieta's Root Relations & Symmetric Identities\n2. Vieta's Root Relations (for roots α and β):\n   - Sum of roots: α + β = -b / a\n   - Product of roots: α · β = c / a\n   - Difference of roots: |α - β| = √D / |a|\nSymmetric Identities for NDA Fast Calculation:\n- α² + β² = (α + β)² - 2αβ\n- α³ + β³ = (α + β)³ - 3αβ(α + β)\n- Classroom Problem 3 (Handwritten): Find k if roots of 2x² - 6x + k = 0 are real and equal => D = (-6)² - 4(2)([?]) = 0 => k = 9/2.`;

    setPastedClassNotes(`${page1Text}\n\n${page2Text}`);
    setUploadedFiles([
      {
        id: `sample-pdf-${Date.now()}`,
        name: 'NDA_Maths_Quadratic_Lecture_07.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 184_320,
        pageCount: 2,
        kind: 'pdf',
        rawText: `${page1Text}\n\n${page2Text}`,
        pagePhotos: [
          {
            pageNumber: 1,
            pagePhotoDataUrl: buildCoachingPageScanDataUrl({
              subject: 'Mathematics',
              chapter: 'Quadratic Equations & Nature of Roots',
              topicTitle: 'Topic 1: Discriminant (D = b² - 4ac) & Nature of Roots',
              pageNumber: 1,
              rawText: page1Text,
              institute: coachingInstitute,
              date: lectureDate,
            }),
            extractedText: page1Text,
          },
          {
            pageNumber: 2,
            pagePhotoDataUrl: buildCoachingPageScanDataUrl({
              subject: 'Mathematics',
              chapter: 'Quadratic Equations & Nature of Roots',
              topicTitle: 'Topic 2: Vieta Root Relations & Symmetric Identities',
              pageNumber: 2,
              rawText: page2Text,
              institute: coachingInstitute,
              date: lectureDate,
            }),
            extractedText: page2Text,
          },
        ],
        uploadedAt: new Date().toISOString(),
      },
    ]);
  };

  const liveClassificationPreview =
    uploadedFiles.length > 0 || pastedClassNotes.trim().length > 10 || sessionTitle.trim().length > 2
      ? classifyCoachingMaterial({
          rawText: [
            pastedClassNotes.trim(),
            ...uploadedFiles.map((f) => f.rawText || ''),
          ].join('\n'),
          fileName: uploadedFiles.map((f) => f.name).join(' '),
          title: sessionTitle,
          explicitSubject: selectedSubject,
          explicitChapter: chapterInput,
          explicitExamProfiles: selectedExams,
        })
      : null;

  const handleProcessAndCreateKit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadedFiles.length === 0 && !pastedClassNotes.trim()) {
      setValidationError(
        'Please upload at least one class note file (PDF, photo, text) or paste/load your class notes below.'
      );
      return;
    }

    setValidationError(null);
    sounds.playClick();

    setProcessingStage('Stage 1/3 · Extracting source & checking handwriting/OCR certainty (Layer A)...');

    const combinedRawText = [
      pastedClassNotes.trim(),
      ...uploadedFiles.map((f) => f.rawText || ''),
    ]
      .filter(Boolean)
      .join('\n\n');

    // First build deterministic baseline kit so all 3 layers are guaranteed
    let kit = buildStructuredCoachingKitFromSource({
      title: sessionTitle,
      coachingInstitute,
      lectureDate,
      files: uploadedFiles,
      rawText: combinedRawText,
      explicitSubject: selectedSubject,
      explicitChapter: chapterInput,
      examProfiles: selectedExams,
      notesLanguage,
      preferredExplanationLanguage: explanationLanguage,
    });

    try {
      setProcessingStage(
        'Stage 2/3 · Classifying Subject & Chapter + Preserving Teacher Terminology (Layer B)...'
      );

      const res = await fetch('/api/knowledge-core/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: sessionTitle,
          coachingInstitute,
          lectureDate,
          files: uploadedFiles,
          rawText: combinedRawText,
          explicitSubject: selectedSubject,
          explicitChapter: chapterInput,
          examProfiles: selectedExams,
          preferredExplanationLanguage: explanationLanguage,
          userBackground: profile.background || 'Commerce',
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const aiData = data?.aiData;
        if (aiData && aiData.chapter) {
          setProcessingStage(
            'Stage 3/3 · Synthesizing Gap Analysis (Layer C), YouTube Lessons & Grounded Quiz...'
          );

          const validSubjects: Subject[] = [
            'Mathematics',
            'Physics',
            'Chemistry',
            'Biology',
            'English',
            'General Science',
            'History & Polity',
            'Geography & Current Affairs',
          ];
          const aiSubj: Subject = validSubjects.includes(aiData.subject)
            ? aiData.subject
            : kit.classification.subject;

          const mergedUncertain = [
            ...kit.layerA.uncertainPassages,
            ...(Array.isArray(aiData.uncertainPassages)
              ? aiData.uncertainPassages.map((u: any, idx: number) => ({
                  id: `unc-ai-${Date.now()}-${idx}`,
                  fileId: kit.layerA.files[0]?.id || 'file-1',
                  fileName: kit.layerA.files[0]?.name || 'class-notes',
                  pageNumber: Number(u.pageNumber) || 1,
                  extractedSnippet: String(u.extractedSnippet || ''),
                  issueReason: String(u.issueReason || 'Unclear handwriting/symbol flagged'),
                  resolved: false,
                }))
              : []),
          ];

          // Deduplicate uncertain snippets
          const seenSnippets = new Set<string>();
          const uniqueUncertain = mergedUncertain.filter((u) => {
            const key = u.extractedSnippet.trim();
            if (!key || seenSnippets.has(key)) return false;
            seenSnippets.add(key);
            return true;
          });

          const rawExtracted =
            aiData.extractedRawText && String(aiData.extractedRawText).trim().length > 20
              ? String(aiData.extractedRawText).trim()
              : kit.layerA.rawCombinedText;

          kit = {
            ...kit,
            title:
              sessionTitle.trim() ||
              `${aiData.chapter} (${lectureDate})`,
            classification: {
              subject: selectedSubject || aiSubj,
              chapter: chapterInput.trim() || aiData.chapter,
              subtopics:
                Array.isArray(aiData.subtopics) && aiData.subtopics.length > 0
                  ? aiData.subtopics
                  : kit.classification.subtopics,
              examProfiles: selectedExams,
              confidenceLabel: selectedSubject ? 'User Specified' : 'High Match',
              rationale: aiData.rationale || kit.classification.rationale,
              confirmedByUser: Boolean(selectedSubject && chapterInput.trim()),
            },
            layerA: {
              ...kit.layerA,
              rawCombinedText: rawExtracted,
              uncertainPassages:
                uniqueUncertain.length > 0
                  ? uniqueUncertain
                  : detectUncertainPassages(rawExtracted),
            },
            layerB: {
              teacherTerminologyPreserved:
                Array.isArray(aiData.teacherTerminologyPreserved) &&
                aiData.teacherTerminologyPreserved.length > 0
                  ? aiData.teacherTerminologyPreserved
                  : kit.layerB.teacherTerminologyPreserved,
              sections:
                Array.isArray(aiData.sections) && aiData.sections.length > 0
                  ? aiData.sections.map((s: any, idx: number) => ({
                      id: `${kit.id}-sec-${idx + 1}`,
                      kind: (s.kind as any) || 'concepts',
                      title: s.title || `Section ${idx + 1}`,
                      content: s.content || '',
                      contentHinglish: s.contentHinglish || s.content || '',
                      contentHindi: s.contentHindi || s.content || '',
                      sourcePageRef: s.sourcePageRef || `Page ${Math.min(2, idx + 1)}`,
                      pinned: idx === 0,
                      bookmarkedFormula: s.kind === 'formulas',
                      reviewed: false,
                    }))
                  : kit.layerB.sections,
            },
            layerC: {
              gapsIdentified:
                Array.isArray(aiData.gapsIdentified) && aiData.gapsIdentified.length > 0
                  ? aiData.gapsIdentified
                  : kit.layerC.gapsIdentified,
              supplementaryItems:
                Array.isArray(aiData.supplementaryItems) &&
                aiData.supplementaryItems.length > 0
                  ? aiData.supplementaryItems.map((item: any, idx: number) => ({
                      id: `${kit.id}-supp-${idx + 1}`,
                      gapType: (item.gapType as any) || 'missing_prerequisite',
                      title: item.title || 'Supplementary Concept Bridge',
                      promptedBySection: item.promptedBySection || 'Classroom Notes',
                      whyRelevant: item.whyRelevant || 'Clarifies underlying principles.',
                      explanation: item.explanation || '',
                      explanationHinglish: item.explanationHinglish || item.explanation || '',
                      explanationHindi: item.explanationHindi || item.explanation || '',
                      exampleOrAnalogy: item.exampleOrAnalogy,
                      trustBadge:
                        idx === 0
                          ? 'Commerce Intuition Bridge'
                          : 'AI Supplementary Explanation',
                    }))
                  : kit.layerC.supplementaryItems,
            },
            youtubeLessons: buildYouTubeLessonsForTopic({
              subject: selectedSubject || aiSubj,
              chapter: chapterInput.trim() || aiData.chapter,
              subtopics:
                Array.isArray(aiData.subtopics) && aiData.subtopics.length > 0
                  ? aiData.subtopics
                  : kit.classification.subtopics,
              language: explanationLanguage,
              examProfile: selectedExams[0] || 'NDA I 2027',
            }),
            practiceQuestions:
              Array.isArray(aiData.practiceQuestions) &&
              aiData.practiceQuestions.length > 0
                ? aiData.practiceQuestions.map((q: any, idx: number) => ({
                    id: `${kit.id}-q-${idx + 1}`,
                    subject: selectedSubject || aiSubj,
                    topic: chapterInput.trim() || aiData.chapter,
                    sourceBadge: 'User-Imported' as const,
                    text: q.text || 'Question from class notes',
                    options:
                      Array.isArray(q.options) && q.options.length >= 4
                        ? ([q.options[0], q.options[1], q.options[2], q.options[3]] as [
                            string,
                            string,
                            string,
                            string,
                          ])
                        : kit.practiceQuestions[0].options,
                    correctIndex:
                      typeof q.correctIndex === 'number' &&
                      q.correctIndex >= 0 &&
                      q.correctIndex <= 3
                        ? q.correctIndex
                        : 0,
                    explanation: q.explanation || 'Derived from class notes.',
                    commerceAnalogy: q.commerceAnalogy || 'Audited step-by-step check.',
                    difficulty: 'Moderate' as const,
                  }))
                : kit.practiceQuestions,
          };
        }
      }
    } catch {
      // Deterministic local kit is already built and ready
    }

    addCoachingKit(compactCoachingKitForStorage(kit));
    setProcessingStage(null);
    setUploadedFiles([]);
    setPastedClassNotes('');
    setSessionTitle('');
    setIsCoachingUploadOpen(false);
    setActiveTab('ai_academy');
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 bg-[#070A12]/80 backdrop-blur-xl animate-fade-in"
      data-testid="coaching-upload-modal"
    >
      <div className="w-full max-w-3xl max-h-[92vh] bg-[#FFFEFF] border border-[#DFD6F7] rounded-[28px] shadow-[0_24px_60px_rgba(25,23,30,0.35)] flex flex-col overflow-hidden text-[#211F28]">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-[#FAF8FF] border-b border-[#EBE4FA] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#19171E] text-white flex items-center justify-center shadow-xs">
              <Upload className="w-5 h-5 text-[#28C8E8]" />
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#7857DE] font-semibold">
                KNOWLEDGE CORE · THREE-LAYER TRUST PIPELINE
              </div>
              <h2 className="font-serif font-bold text-lg sm:text-xl text-[#211F28]">
                Upload Daily Coaching Notes
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCoachingUploadOpen(false)}
            aria-label="Close Upload Modal"
            className="w-9 h-9 rounded-full bg-[#F3EFFF] hover:bg-[#E5DDF9] flex items-center justify-center text-[#211F28] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleProcessAndCreateKit}
          className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5"
        >
          {/* Trust System Explainer Banner */}
          <div className="p-3.5 rounded-2xl bg-[#F3EFFF]/70 border border-[#DFD6F7] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-start sm:items-center gap-2.5">
              <Layers className="w-4 h-4 text-[#7857DE] shrink-0 mt-0.5 sm:mt-0" />
              <span className="text-[#4A4656]">
                <strong className="text-[#211F28]">Source-First Guarantee:</strong> EDITH preserves your original upload (Layer A), structures teacher notes (Layer B), and separates AI supplementary bridges (Layer C).
              </span>
            </div>
            <button
              type="button"
              onClick={handleLoadSampleCoachingNotes}
              data-testid="load-sample-coaching-btn"
              className="px-3 py-1.5 rounded-xl bg-[#19171E] hover:bg-[#2D2A37] text-white text-[11px] font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Sparkles className="w-3 h-3 text-[#28C8E8]" />
              <span>Load Sample Class Notes</span>
            </button>
          </div>

          {/* Stage 1: File Dropzone & Multi-file Upload */}
          <div>
            <label className="block text-xs font-semibold text-[#211F28] mb-2">
              1. Attach Class Photographs, PDFs, or Text Handouts
            </label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#C7B6F7] hover:border-[#7857DE] rounded-2xl p-5 bg-[#FAF8FF] hover:bg-[#F3EFFF]/50 cursor-pointer transition text-center">
              <div className="w-10 h-10 rounded-full bg-[#EDE7TC] bg-[#EBE4FA] flex items-center justify-center mb-2">
                <Upload className="w-5 h-5 text-[#7857DE]" />
              </div>
              <span className="text-xs sm:text-sm font-semibold text-[#211F28]">
                Tap to select PDF, JPG/PNG notebook photos, or TXT/MD files
              </span>
              <span className="text-[11px] text-[#6E6A7C] mt-0.5">
                Multiple pages supported · Max 15 MB per file · Preserves original for side-by-side comparison
              </span>
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,.md,.doc,.docx"
                onChange={handleFileSelect}
                className="hidden"
                data-testid="coaching-file-input"
              />
            </label>

            {/* Uploaded Files List */}
            {uploadedFiles.length > 0 && (
              <div className="mt-3 space-y-2">
                {uploadedFiles.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#FAF8FF] border border-[#E5DDF9] text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {file.kind === 'image' ? (
                        <ImageIcon className="w-4 h-4 text-[#7857DE] shrink-0" />
                      ) : (
                        <FileText className="w-4 h-4 text-[#7857DE] shrink-0" />
                      )}
                      <div className="truncate">
                        <span className="font-semibold text-[#211F28]">{file.name}</span>
                        <span className="text-[#6E6A7C] ml-2 tabular-nums">
                          {(file.sizeBytes / 1024).toFixed(1)} KB · {file.kind.toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setUploadedFiles((prev) => prev.filter((item) => item.id !== file.id))
                      }
                      className="p-1 text-[#6E6A7C] hover:text-rose-600 transition"
                      aria-label={`Remove ${file.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Direct Notebook Transcription / Paste Box */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="coaching-raw-notes-textarea"
                className="text-xs font-semibold text-[#211F28]"
              >
                Or Paste / Type Today&apos;s Classroom Notes & Formulas (Use [?] for any unclear handwriting)
              </label>
              <span className="text-[11px] text-[#6E6A7C] tabular-nums">
                {pastedClassNotes.length} chars
              </span>
            </div>
            <textarea
              id="coaching-raw-notes-textarea"
              data-testid="coaching-raw-notes-textarea"
              rows={5}
              value={pastedClassNotes}
              onChange={(e) => setPastedClassNotes(e.target.value)}
              placeholder="Paste or type what the teacher wrote on the board today (formulas, definitions, examples, or use [?] where your notebook handwriting is unclear)..."
              className="w-full rounded-2xl border border-[#DFD6F7] bg-[#FAF8FF] p-3.5 text-xs sm:text-sm text-[#211F28] placeholder-[#8E899E] focus:outline-none focus:border-[#7857DE]"
            />
          </div>

          {/* Live Auto-Identified NDA Subject & Syllabus Topic-Wise Arrangement Preview */}
          {liveClassificationPreview && (
            <div
              className="p-4 rounded-2xl bg-gradient-to-r from-[#FAF8FF] via-[#F3EFFF] to-[#ECFEFF]/50 border border-[#C7B6F7] space-y-2.5"
              data-testid="auto-identified-subject-banner"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-[#7857DE] text-white text-[10px] font-mono font-bold uppercase tracking-wider">
                    Auto-Identified Subject: {liveClassificationPreview.subject}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-mono font-semibold">
                    {liveClassificationPreview.confidenceLabel}
                  </span>
                </div>
                <span className="text-[11px] font-mono font-semibold text-[#4A4656]">
                  NDA Syllabus Collection → {liveClassificationPreview.chapter}
                </span>
              </div>

              <div className="text-xs text-[#4A4656]">
                <span className="font-semibold text-[#211F28]">Topic-Wise Arrangement: </span>
                {liveClassificationPreview.subtopics.join(' · ')}
              </div>

              {uploadedFiles.some((f) => Array.isArray(f.pagePhotos) && f.pagePhotos.length > 0) && (
                <div className="pt-1.5 border-t border-[#E5DDF9] flex items-center gap-2.5 overflow-x-auto">
                  <span className="text-[10px] font-mono font-bold uppercase text-[#7857DE] shrink-0">
                    Original PDF Page Photos:
                  </span>
                  {uploadedFiles.flatMap((f) => f.pagePhotos || []).map((pp, idx) => (
                    <div
                      key={`${pp.pageNumber}-${idx}`}
                      className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-[#DFD6F7] shrink-0"
                    >
                      <img
                        src={pp.pagePhotoDataUrl}
                        alt={`Original PDF Page ${pp.pageNumber}`}
                        className="w-8 h-8 object-cover rounded border border-[#E5DDF9]"
                      />
                      <span className="text-[10px] font-mono font-semibold text-[#211F28]">
                        Page {pp.pageNumber}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Optional Session Metadata & Classification Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            <div>
              <label className="block text-[11px] font-semibold text-[#4A4656] mb-1">
                Lecture Title (Optional — EDITH auto-generates if blank)
              </label>
              <input
                type="text"
                data-testid="coaching-title-input"
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                placeholder="e.g., Quadratic Equations — Nature of Roots"
                className="w-full rounded-xl border border-[#DFD6F7] bg-[#FAF8FF] px-3 py-2 text-xs text-[#211F28] focus:outline-none focus:border-[#7857DE]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#4A4656] mb-1">
                Coaching Class / Source & Date
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={coachingInstitute}
                  onChange={(e) => setCoachingInstitute(e.target.value)}
                  className="flex-1 min-w-0 rounded-xl border border-[#DFD6F7] bg-[#FAF8FF] px-3 py-2 text-xs text-[#211F28] focus:outline-none focus:border-[#7857DE]"
                />
                <input
                  type="date"
                  value={lectureDate}
                  onChange={(e) => setLectureDate(e.target.value)}
                  className="w-34 rounded-xl border border-[#DFD6F7] bg-[#FAF8FF] px-2.5 py-2 text-xs text-[#211F28] focus:outline-none focus:border-[#7857DE]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#4A4656] mb-1">
                Subject (Leave on Auto-Detect for EDITH Classification)
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value as Subject | '')}
                data-testid="coaching-subject-select"
                className="w-full rounded-xl border border-[#DFD6F7] bg-[#FAF8FF] px-3 py-2 text-xs text-[#211F28] focus:outline-none focus:border-[#7857DE]"
              >
                <option value="">✨ Auto-Detect Subject from Content</option>
                {SUBJECT_OPTIONS.filter(Boolean).map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#4A4656] mb-1">
                Preferred Explanation Language (Preserves Technical Terms)
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['Hinglish', 'English', 'Hindi'] as ExplanationLanguage[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setExplanationLanguage(lang)}
                    className={`py-2 rounded-xl text-xs font-semibold border transition ${
                      explanationLanguage === lang
                        ? 'bg-[#7857DE] text-white border-[#7857DE]'
                        : 'bg-[#FAF8FF] text-[#4A4656] border-[#DFD6F7] hover:bg-[#F3EFFF]'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Connected Examination Profiles */}
          <div>
            <label className="block text-[11px] font-semibold text-[#4A4656] mb-1.5">
              Connect to Target Exam Profiles (Shared Chapter Reference — No Duplicate Clutter)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {EXAM_PROFILE_OPTIONS.map((exam) => {
                const active = selectedExams.includes(exam);
                return (
                  <button
                    key={exam}
                    type="button"
                    onClick={() => handleToggleExam(exam)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                      active
                        ? 'bg-[#19171E] text-white border-[#19171E]'
                        : 'bg-[#FAF8FF] text-[#6E6A7C] border-[#DFD6F7] hover:text-[#211F28]'
                    }`}
                  >
                    {exam}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Duplicate or Validation Feedback */}
          {duplicateWarning && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{duplicateWarning}</span>
            </div>
          )}

          {validationError && (
            <div
              className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs flex items-start gap-2"
              data-testid="coaching-upload-error"
            >
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{validationError}</span>
            </div>
          )}

          {processingStage && (
            <div className="p-3.5 rounded-2xl bg-[#F3EFFF] border border-[#B9A4F5] text-xs text-[#211F28] flex items-center gap-3">
              <Loader2 className="w-4 h-4 text-[#7857DE] animate-spin shrink-0" />
              <span className="font-medium">{processingStage}</span>
            </div>
          )}

          {/* Submit Footer */}
          <div className="pt-2 border-t border-[#EBE4FA] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsCoachingUploadOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-[#DFD6F7] bg-[#FAF8FF] hover:bg-[#F3EFFF] text-xs font-semibold text-[#4A4656]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={Boolean(processingStage)}
              data-testid="submit-coaching-notes-btn"
              className="px-5 py-2.5 rounded-xl bg-[#19171E] hover:bg-[#2D2A37] text-white text-xs font-semibold flex items-center gap-2 shadow-sm disabled:opacity-50 transition"
            >
              <BookOpen className="w-4 h-4 text-[#28C8E8]" />
              <span>Build 3-Layer Learning Kit</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
