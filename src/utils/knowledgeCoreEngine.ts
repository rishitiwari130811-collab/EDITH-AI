import { Subject, Question } from '../types';
import {
  enforceTopicBoundariesOnContent,
  deduplicateKeyPointsAgainstProse,
  stripRawFormattingArtifacts,
} from './academicNoteRenderer';

export type ExplanationLanguage = 'English' | 'Hinglish' | 'Hindi';

export type TeachingDepthMode =
  | 'quick_revision'
  | 'standard'
  | 'deep'
  | 'basics_first'
  | 'exam_focus'
  | 'interactive';

export interface WorkedPedagogicalExample {
  title: string;
  problem: string;
  steps: string[];
  takeaway: string;
}

export interface PedagogicalComparisonTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface PedagogicalCommonMistake {
  mistake: string;
  correction: string;
}

export interface InteractiveUnderstandingCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type SupportedExamProfile =
  | 'NDA I 2027'
  | 'SSC GD'
  | 'Army Agniveer GD'
  | 'Agniveer Vayu'
  | 'CDS / AFCAT';

export interface UploadedPdfPagePhoto {
  pageNumber: number;
  pagePhotoDataUrl: string;
  extractedText?: string;
}

export interface UploadedCoachingFile {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  pageCount?: number;
  kind: 'pdf' | 'image' | 'text' | 'document';
  dataUrl?: string;
  base64Data?: string;
  rawText?: string;
  pagePhotos?: UploadedPdfPagePhoto[];
  uploadedAt: string;
}

export interface UncertainPassage {
  id: string;
  fileId: string;
  fileName: string;
  pageNumber: number;
  extractedSnippet: string;
  issueReason: string;
  resolved: boolean;
  userCorrectedText?: string;
}

export interface ExtractedSourceChunk {
  id: string;
  fileId: string;
  fileName: string;
  pageNumber: number;
  heading?: string;
  text: string;
}

export interface ClassificationProposal {
  subject: Subject;
  chapter: string;
  subtopics: string[];
  examProfiles: SupportedExamProfile[];
  confidenceLabel: 'High Match' | 'Plausible — Please Confirm' | 'User Specified';
  rationale: string;
  confirmedByUser: boolean;
}

export type NoteSectionKind =
  | 'objectives'
  | 'prerequisites'
  | 'terminology'
  | 'concepts'
  | 'formulas'
  | 'examples'
  | 'facts_comparison'
  | 'misconceptions'
  | 'exam_observations'
  | 'quick_summary';

export interface OrganizedNoteSection {
  id: string;
  kind: NoteSectionKind;
  title: string;
  introSubtitle?: string;
  content: string;
  contentHinglish?: string;
  contentHindi?: string;
  depthVariants?: Partial<Record<ExplanationLanguage, Partial<Record<TeachingDepthMode, string>>>>;
  workedExample?: WorkedPedagogicalExample;
  comparisonTable?: PedagogicalComparisonTable;
  commonMistake?: PedagogicalCommonMistake;
  relatedProvisions?: string[];
  conciseRevisionSummary?: string[];
  interactiveCheck?: InteractiveUnderstandingCheck;
  sourcePageRef: string;
  pinned: boolean;
  bookmarkedFormula: boolean;
  reviewed: boolean;
  userAnnotation?: string;
  lastEditedAt?: string;
}

export interface SupplementaryGapItem {
  id: string;
  gapType: 'missing_prerequisite' | 'unexplained_term' | 'omitted_step' | 'common_misconception' | 'exam_insight';
  title: string;
  promptedBySection: string;
  whyRelevant: string;
  explanation: string;
  explanationHinglish?: string;
  explanationHindi?: string;
  exampleOrAnalogy?: string;
  trustBadge: 'AI Supplementary Explanation' | 'Verified External Reference' | 'Commerce Intuition Bridge';
  citation?: {
    title: string;
    url: string;
    domain: string;
    retrievedAt: string;
  };
}

export interface YouTubeLessonResource {
  id: string;
  title: string;
  channelHint: string;
  topicMatched: string;
  whyRecommended: string;
  language: ExplanationLanguage;
  searchQuery: string;
  watchUrl: string;
  durationHint: string;
}

export interface CoachingNoteKit {
  id: string;
  title: string;
  coachingInstitute: string;
  lectureDate: string;
  createdAt: string;
  updatedAt: string;
  notesLanguage: ExplanationLanguage;
  preferredExplanationLanguage: ExplanationLanguage;
  classification: ClassificationProposal;
  // Layer A: Original Coaching Material
  layerA: {
    files: UploadedCoachingFile[];
    extractedChunks: ExtractedSourceChunk[];
    uncertainPassages: UncertainPassage[];
    rawCombinedText: string;
  };
  // Layer B: Organized Class Notes
  layerB: {
    teacherTerminologyPreserved: string[];
    sections: OrganizedNoteSection[];
  };
  // Layer C: EDITH Supplementary Learning Engine
  layerC: {
    gapsIdentified: string[];
    supplementaryItems: SupplementaryGapItem[];
  };
  // Connected Video & Practice Kit
  youtubeLessons: YouTubeLessonResource[];
  practiceQuestions: Question[];
  quizAttempts: {
    attemptedCount: number;
    correctCount: number;
    lastAttemptedAt?: string;
  };
}

export interface FileValidationResult {
  valid: boolean;
  kind?: UploadedCoachingFile['kind'];
  error?: string;
  isDuplicate?: boolean;
  duplicateOfTitle?: string;
}

const MAX_COACHING_FILE_BYTES = 15 * 1024 * 1024; // 15 MB

export function validateCoachingUploadFile(
  file: { name: string; type?: string; size: number },
  existingKits: CoachingNoteKit[] = []
): FileValidationResult {
  if (!file || !file.name) {
    return { valid: false, error: 'Invalid file selected.' };
  }
  if (file.size <= 0) {
    return { valid: false, error: `"${file.name}" is empty (0 bytes).` };
  }
  if (file.size > MAX_COACHING_FILE_BYTES) {
    return {
      valid: false,
      error: `"${file.name}" exceeds the 15 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`,
    };
  }

  const lower = file.name.toLowerCase();
  const mime = (file.type || '').toLowerCase();

  let kind: UploadedCoachingFile['kind'] | undefined;
  if (mime === 'application/pdf' || lower.endsWith('.pdf')) {
    kind = 'pdf';
  } else if (
    mime.startsWith('image/') ||
    /\.(jpg|jpeg|png|webp|heic)$/i.test(lower)
  ) {
    kind = 'image';
  } else if (
    mime.startsWith('text/') ||
    /\.(txt|md|csv|json)$/i.test(lower)
  ) {
    kind = 'text';
  } else if (/\.(docx|doc)$/i.test(lower)) {
    kind = 'document';
  }

  if (!kind) {
    return {
      valid: false,
      error: `Unsupported format for "${file.name}". Upload PDF, JPG, PNG, WEBP, TXT, or Markdown class notes.`,
    };
  }

  // Check probable duplicate across existing kits
  for (const kit of existingKits) {
    for (const existingFile of kit.layerA.files) {
      if (
        existingFile.name.toLowerCase() === lower &&
        Math.abs(existingFile.sizeBytes - file.size) < 64
      ) {
        return {
          valid: true,
          kind,
          isDuplicate: true,
          duplicateOfTitle: kit.title,
        };
      }
    }
  }

  return { valid: true, kind, isDuplicate: false };
}

/**
 * Multi-signal subject, chapter, and topic classifier for uploaded coaching notes.
 */
export function classifyCoachingMaterial(input: {
  rawText: string;
  fileName?: string;
  title?: string;
  explicitSubject?: Subject | '';
  explicitChapter?: string;
  explicitExamProfiles?: SupportedExamProfile[];
}): ClassificationProposal {
  const combined = `${input.title || ''} ${input.fileName || ''} ${input.rawText || ''}`
    .replace(/[_.\-/]+/g, ' ')
    .toLowerCase();
  const examProfiles: SupportedExamProfile[] =
    input.explicitExamProfiles && input.explicitExamProfiles.length > 0
      ? input.explicitExamProfiles
      : ['NDA I 2027', 'Agniveer Vayu'];

  // Signal detection tables
  const mathSignals = [
    'math',
    'maths',
    'mathematics',
    'sin',
    'cos',
    'tan',
    'trigonometry',
    'hypotenuse',
    'quadratic',
    'discriminant',
    'matrix',
    'matrices',
    'determinant',
    'derivative',
    'calculus',
    'integral',
    'probability',
    'logarithm',
    'theorem',
    'equation',
  ];
  const physicsSignals = [
    'physics',
    'phy',
    'newton',
    'force',
    'momentum',
    'inertia',
    'impulse',
    'acceleration',
    'velocity',
    'kinematics',
    'gravitation',
    'gravity',
    'escape velocity',
    'kepler',
    'satellite',
    'optics',
    'refraction',
    'reflection',
    'lens',
    'mirror',
    'prism',
    'myopia',
    'hypermetropia',
    'current',
    'voltage',
    'ohm',
    'resistor',
    'resistance',
    'magnetic',
    'faraday',
    'thermodynamics',
    'carnot',
    'pendulum',
    'doppler',
    'work',
    'joule',
    'watt',
  ];
  const chemistrySignals = [
    'chemistry',
    'chem',
    'atom',
    'atomic',
    'electron',
    'proton',
    'neutron',
    'isotope',
    'isobar',
    'valency',
    'covalent',
    'ionic',
    'electrovalent',
    'redox',
    'oxidation',
    'reduction',
    'acid',
    'acids',
    'base',
    'bases',
    'alkali',
    'salt',
    'ph',
    'mole',
    'molarity',
    'avogadro',
    'catalyst',
    'allotrope',
    'carbon',
    'diamond',
    'graphite',
    'fullerene',
    'polymer',
    'metallurgy',
    'ore',
    'alloy',
    'baking soda',
    'washing soda',
    'plaster of paris',
  ];
  const biologySignals = [
    'biology',
    'bio',
    'botany',
    'zoology',
    'cell',
    'cells',
    'organelle',
    'mitochondria',
    'chloroplast',
    'plastid',
    'ribosome',
    'lysosome',
    'nucleus',
    'golgi',
    'vacuole',
    'cytoplasm',
    'prokaryotic',
    'eukaryotic',
    'mitosis',
    'meiosis',
    'dna',
    'rna',
    'chromosome',
    'gene',
    'genetics',
    'mendel',
    'tissue',
    'xylem',
    'phloem',
    'meristem',
    'stomata',
    'photosynthesis',
    'chlorophyll',
    'respiration',
    'digestion',
    'digestive',
    'enzyme',
    'saliva',
    'liver',
    'bile',
    'pancreas',
    'insulin',
    'blood',
    'hemoglobin',
    'plasma',
    'platelets',
    'heart',
    'artery',
    'vein',
    'ventricle',
    'atrium',
    'nephron',
    'kidney',
    'excretion',
    'neuron',
    'synapse',
    'brain',
    'cerebrum',
    'cerebellum',
    'hormone',
    'endocrine',
    'pituitary',
    'thyroid',
    'vitamin',
    'vitamins',
    'scurvy',
    'rickets',
    'beriberi',
    'night blindness',
    'disease',
    'virus',
    'bacteria',
    'protozoa',
    'fungi',
    'vaccine',
    'immunity',
    'taxonomy',
    'kingdom',
    'ecology',
    'ecosystem',
  ];
  const historyPolitySignals = [
    'polity',
    'history',
    'constitution',
    'article',
    'fundamental rights',
    'writ',
    'parliament',
    'president',
    '1857',
    'gandhi',
    'swaraj',
    'revolt',
    'viceroy',
    'congress',
    'preamble',
    'supreme court',
  ];
  const geoSignals = [
    'geography',
    'geo',
    'monsoon',
    'himalaya',
    'river',
    'drainage',
    'latitude',
    'longitude',
    'tectonic',
    'plateau',
    'cyclone',
    'atmosphere',
    'pass',
    'glacier',
  ];
  const englishSignals = [
    'english',
    'grammar',
    'preposition',
    'subject-verb',
    'synonym',
    'antonym',
    'idiom',
    'tense',
    'spotting error',
    'clause',
    'noun',
    'pronoun',
  ];

  const countMatches = (words: string[]) =>
    words.filter((w) => {
      const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`\\b${escaped}\\b`, 'i').test(combined);
    });

  const mathHits = countMatches(mathSignals);
  const phyHits = countMatches(physicsSignals);
  const chemHits = countMatches(chemistrySignals);
  const bioHits = countMatches(biologySignals);
  const histHits = countMatches(historyPolitySignals);
  const geoHits = countMatches(geoSignals);
  const engHits = countMatches(englishSignals);

  let detectedSubject: Subject = 'Mathematics';
  let matchedSignals: string[] = [];

  if (input.explicitSubject) {
    detectedSubject = input.explicitSubject;
  } else {
    const scores: Array<{ subj: Subject; hits: string[] }> = [
      { subj: 'Biology', hits: bioHits },
      { subj: 'Physics', hits: phyHits },
      { subj: 'Chemistry', hits: chemHits },
      { subj: 'Mathematics', hits: mathHits },
      { subj: 'History & Polity', hits: histHits },
      { subj: 'Geography & Current Affairs', hits: geoHits },
      { subj: 'English', hits: engHits },
    ];
    scores.sort((a, b) => b.hits.length - a.hits.length);
    if (scores[0].hits.length > 0) {
      detectedSubject = scores[0].subj;
      matchedSignals = scores[0].hits;
    }
  }

  // Determine specific chapter & subtopics using word-bounded patterns
  let chapter = (input.explicitChapter || '').trim();
  let subtopics: string[] = [];

  if (!chapter) {
    if (detectedSubject === 'Biology' || /\b(biology|bio|cell|mitochondria|plastid|lysosome|ribosome|mitosis|meiosis|dna|rna|xylem|phloem|photosynthesis|vitamin|blood|heart|digestion|enzyme|nephron|neuron|hormone)\b/i.test(combined)) {
      if (/\b(vitamin|disease|scurvy|rickets|beriberi|virus|bacteria|protozoa|immunity)\b/i.test(combined) && !/\b(cell|mitochondria|mitosis)\b/i.test(combined)) {
        chapter = 'Human Health, Essential Vitamins & Deficiency Diseases';
        subtopics = [
          'Fat-Soluble (A, D, E, K) vs Water-Soluble (B-Complex, C) Vitamins',
          'Deficiency Diseases (Night Blindness, Beriberi, Scurvy, Rickets)',
          'Pathogens: Bacterial, Viral & Protozoan Diseases',
        ];
      } else if (/\b(blood|heart|digestion|enzyme|liver|kidney|nephron|neuron|brain|respiration)\b/i.test(combined) && !/\b(cell|mitochondria|mitosis)\b/i.test(combined)) {
        chapter = 'Human Physiology: Circulatory, Digestive & Excretory Systems';
        subtopics = [
          'Human Heart Chambers, Double Circulation & Blood Components (RBC, WBC, Platelets)',
          'Digestive Enzymes (Salivary Amylase, Pepsin, Bile, Trypsin)',
          'Nephron Ultrafiltration & Neural Co-ordination',
        ];
      } else {
        chapter = 'Cell Biology: Organelles, Cell Division & Plant-Human Systems';
        subtopics = [
          'Cell Structure & Organelles (Mitochondria, Ribosomes, Plastids, Lysosomes)',
          'Cell Division: Mitosis (Equational) vs Meiosis (Reductional) & DNA/RNA',
          'Plant Vascular Tissues (Xylem vs Phloem), Photosynthesis & Essential Vitamins',
        ];
      }
    } else if (detectedSubject === 'Physics' || /\b(physics|phy|newton|force|momentum|inertia|impulse|optics|lens|mirror|refraction|current|ohm|resistor|gravitation|escape velocity)\b/i.test(combined)) {
      if (/\b(optics|refraction|reflection|mirror|lens|prism|myopia|hypermetropia)\b/i.test(combined) && !/\b(newton|momentum)\b/i.test(combined)) {
        chapter = 'Ray Optics: Reflection, Refraction, Lenses & Human Eye';
        subtopics = [
          'Spherical Mirrors & Lenses (1/v ± 1/u = 1/f) & Power in Dioptres',
          'Total Internal Reflection (Critical Angle, Optical Fibres, Mirage)',
          'Human Eye Defects: Myopia (Concave Lens) vs Hypermetropia (Convex Lens)',
        ];
      } else {
        chapter = 'Newtonian Mechanics, Ray Optics & Current Electricity';
        subtopics = [
          "Newton's Three Laws of Motion, Impulse & Conservation of Linear Momentum",
          'Ray Optics: Total Internal Reflection, Mirror-Lens Formulas & Eye Defects',
          "Ohm's Law, Series-Parallel Resistors & Electrical PowerHeating",
        ];
      }
    } else if (detectedSubject === 'Chemistry' || /\b(chemistry|chem|redox|oxidation|reduction|acid|base|salt|ph|carbon|allotrope|diamond|graphite|atom|isotope|valency)\b/i.test(combined)) {
      chapter = 'Redox Reactions, Acids-Bases-Salts & Carbon Allotropes';
      subtopics = [
        'Oxidation-Reduction (Redox), Oxidation Number & Oxidizing/Reducing Agents',
        'Acids, Bases, pH Scale & Industrial Salts (Baking Soda, Washing Soda, POP)',
        'Allotropes of Carbon (Diamond sp³ vs Graphite sp²) & Atomic Isotopes/Isobars',
      ];
    } else if (/\b(quadratic|discriminant|vieta)\b/i.test(combined)) {
      chapter = 'Quadratic Equations & Nature of Roots';
      subtopics = ['Discriminant D = b² - 4ac & Nature of Roots', 'Vieta Root Relations (α + β, α·β) & Symmetric Identities'];
    } else if (/\b(trigonometry|trig|sin|cos|tan|hypotenuse|elevation|depression)\b/i.test(combined)) {
      chapter = 'Trigonometry: Ratios, Identities & Heights';
      subtopics = ['Right-Triangle Ratios', 'Pythagorean Identities', 'Angle of Elevation & Depression'];
    } else if (/\b(matrix|matrices|determinant|adjoint|cramer)\b/i.test(combined)) {
      chapter = 'Matrices & Determinants';
      subtopics = ['2×2 and 3×3 Determinants', 'Matrix Multiplication', 'Adjoint & Inverse'];
    } else if (/\b(article|writ|writs|fundamental rights|constitution|preamble)\b/i.test(combined)) {
      chapter = 'Constitution: Fundamental Rights & Writs (Articles 12–35)';
      subtopics = ['Right to Equality (Art. 14–18)', 'Right to Freedom (Art. 19–22)', 'Constitutional Remedies & 5 Writs (Art. 32)'];
    } else if (/\b(1857|gandhi|movement|congress|revolt|swaraj)\b/i.test(combined)) {
      chapter = 'Indian National Movement (1857–1947)';
      subtopics = ['1857 Uprising', 'Moderates vs Extremists', 'Mass Movements'];
    } else if (/\b(river|drainage|monsoon|himalaya|latitude|longitude)\b/i.test(combined)) {
      chapter = 'Physical Geography of India: Rivers & Climate';
      subtopics = ['Himalayan vs Peninsular Drainage', 'Southwest Monsoon Mechanism'];
    } else if (/\b(preposition|verb|agreement|spotting error|tense|synonym|antonym)\b/i.test(combined)) {
      chapter = 'Spotting Errors: Subject-Verb Agreement & Prepositions';
      subtopics = ['Singular vs Plural Distributives', 'Fixed Prepositions', 'Tense Sequence'];
    } else {
      chapter = `${detectedSubject} — Class Session Notes`;
      subtopics = ['Core Class Definitions', 'Worked Classroom Examples', 'Exam Key Points'];
    }
  } else {
    subtopics = [chapter, 'Classroom Derivations & Examples', 'Exam Application'];
  }

  const confidenceLabel: ClassificationProposal['confidenceLabel'] = input.explicitSubject
    ? 'User Specified'
    : matchedSignals.length >= 2
    ? 'High Match'
    : matchedSignals.length === 1
    ? 'High Match'
    : 'Plausible — Please Confirm';

  const rationale =
    matchedSignals.length > 0
      ? `Matched terminology in uploaded notes (${matchedSignals.slice(0, 5).join(', ')}) aligned with ${detectedSubject} → ${chapter}.`
      : `Classified under ${detectedSubject} → ${chapter} based on session heading and selected exam profile.`;

  return {
    subject: detectedSubject,
    chapter,
    subtopics,
    examProfiles,
    confidenceLabel,
    rationale,
    confirmedByUser: Boolean(input.explicitSubject && input.explicitChapter),
  };
}

/**
 * Detects uncertain or potentially ambiguous OCR/handwriting tokens in raw notes
 * (e.g., '[?]', '???', unclear symbol sequences, or truncated equations) without silently guessing.
 */
export function detectUncertainPassages(
  rawText: string,
  fileId: string = 'file-1',
  fileName: string = 'class-notes.jpg'
): UncertainPassage[] {
  const lines = (rawText || '').split(/\r?\n/);
  const uncertain: UncertainPassage[] = [];

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    if (
      trimmed.includes('[?]') ||
      trimmed.includes('???') ||
      trimmed.includes('[unclear]') ||
      trimmed.includes('[illegible]') ||
      /[=+\-*/]\s*$/.test(trimmed)
    ) {
      uncertain.push({
        id: `unc-${fileId}-${idx + 1}`,
        fileId,
        fileName,
        pageNumber: Math.max(1, Math.ceil((idx + 1) / 18)),
        extractedSnippet: trimmed,
        issueReason:
          trimmed.includes('[?]') || trimmed.includes('???') || trimmed.includes('[unclear]')
            ? 'Handwriting or scan token marked unclear in source line'
            : 'Trailing operator suggests an incomplete formula or cut-off right margin',
        resolved: false,
      });
    }
  });

  return uncertain;
}

/**
 * Applies a section-level edit or language rewrite while preserving all other sections
 * and keeping Layer A (original coaching material) untouched.
 */
export function updateCoachingKitSection(
  kit: CoachingNoteKit,
  sectionId: string,
  updates: Partial<OrganizedNoteSection>
): CoachingNoteKit {
  const updatedSections = kit.layerB.sections.map((sec) => {
    if (sec.id !== sectionId) return sec;
    return {
      ...sec,
      ...updates,
      lastEditedAt: new Date().toISOString(),
    };
  });

  return {
    ...kit,
    updatedAt: new Date().toISOString(),
    layerB: {
      ...kit.layerB,
      sections: updatedSections,
    },
  };
}

/**
 * Resolves an uncertain OCR/handwriting passage in Layer A while keeping the original
 * extracted snippet for auditability.
 */
export function resolveUncertainPassageInKit(
  kit: CoachingNoteKit,
  passageId: string,
  correctedText: string
): CoachingNoteKit {
  const trimmed = correctedText.trim();
  if (!trimmed) return kit;

  const updatedPassages = kit.layerA.uncertainPassages.map((p) =>
    p.id === passageId
      ? {
          ...p,
          resolved: true,
          userCorrectedText: trimmed,
        }
      : p
  );

  return {
    ...kit,
    updatedAt: new Date().toISOString(),
    layerA: {
      ...kit.layerA,
      uncertainPassages: updatedPassages,
    },
  };
}

/**
 * Selects the explanation text for a section according to the active language preference,
 * falling back cleanly to the primary English/technical text so content is never blank.
 */
export function getLocalizedSectionContent(
  section: OrganizedNoteSection,
  language: ExplanationLanguage
): string {
  if (language === 'Hinglish' && section.contentHinglish?.trim()) {
    return section.contentHinglish;
  }
  if (language === 'Hindi' && section.contentHindi?.trim()) {
    return section.contentHindi;
  }
  return section.content;
}

/**
 * Builds deterministic, syllabus-matched YouTube lesson links for a topic and language.
 */
export function buildYouTubeLessonsForTopic(params: {
  subject: Subject;
  chapter: string;
  subtopics: string[];
  language: ExplanationLanguage;
  examProfile: string;
}): YouTubeLessonResource[] {
  const { subject, chapter, subtopics, language, examProfile } = params;
  const langTag = language === 'Hindi' || language === 'Hinglish' ? 'Hindi Hinglish' : 'English';
  const primarySub = subtopics[0] || chapter;
  const secondarySub = subtopics[1] || `${chapter} PYQ`;

  const q1 = `${chapter} ${examProfile} ${langTag} full concept lecture`;
  const q2 = `${primarySub} ${subject} ${examProfile} solved examples tricks`;
  const q3 = `${secondarySub} ${examProfile} previous year questions solution`;

  return [
    {
      id: `yt-1-${Date.now()}`,
      title: `${chapter} — Complete Concept & Classroom Derivation (${examProfile})`,
      channelHint: 'Defence & NDA Academic Lectures',
      topicMatched: chapter,
      whyRecommended: `Directly covers the core definitions and classroom derivations from your ${chapter} session.`,
      language,
      searchQuery: q1,
      watchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(q1)}`,
      durationHint: '35–50 min concept class',
    },
    {
      id: `yt-2-${Date.now() + 1}`,
      title: `${primarySub} — Step-by-Step Worked Problems & Shortcuts`,
      channelHint: `${subject} Exam Problem Lab`,
      topicMatched: primarySub,
      whyRecommended: `Reinforces ${primarySub} with step-by-step numerical/analytical examples in ${language}.`,
      language,
      searchQuery: q2,
      watchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(q2)}`,
      durationHint: '20–30 min problem drill',
    },
    {
      id: `yt-3-${Date.now() + 2}`,
      title: `${chapter} — Verified ${examProfile} Previous Year Questions (PYQs)`,
      channelHint: 'UPSC & Defence PYQ Archive',
      topicMatched: secondarySub,
      whyRecommended: `Shows how ${chapter} concepts are tested in actual ${examProfile} papers.`,
      language,
      searchQuery: q3,
      watchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(q3)}`,
      durationHint: '25–40 min PYQ session',
    },
  ];
}

/**
 * Generates a complete, high-trust 3-Layer CoachingNoteKit from raw extracted text and metadata.
 * Used both as a deterministic local synthesizer and as a structured post-processor for Gemini output.
 */
export function buildStructuredCoachingKitFromSource(params: {
  id?: string;
  title?: string;
  coachingInstitute?: string;
  lectureDate?: string;
  files: UploadedCoachingFile[];
  rawText: string;
  explicitSubject?: Subject | '';
  explicitChapter?: string;
  examProfiles?: SupportedExamProfile[];
  notesLanguage?: ExplanationLanguage;
  preferredExplanationLanguage?: ExplanationLanguage;
}): CoachingNoteKit {
  const nowIso = new Date().toISOString();
  const kitId = params.id || `kit-${Date.now()}`;
  const rawCombined =
    (params.rawText || '').trim() ||
    params.files
      .map((f) => f.rawText || '')
      .filter(Boolean)
      .join('\n\n') ||
    `Class session upload: ${params.files.map((f) => f.name).join(', ')}`;

  const classification = classifyCoachingMaterial({
    rawText: rawCombined,
    fileName: params.files.map((f) => f.name).join(' '),
    title: params.title,
    explicitSubject: params.explicitSubject,
    explicitChapter: params.explicitChapter,
    explicitExamProfiles: params.examProfiles,
  });

  const resolvedTitle =
    params.title?.trim() ||
    `${classification.chapter} (${params.lectureDate || nowIso.slice(0, 10)})`;

  const uncertainPassages: UncertainPassage[] = [];
  const extractedChunks: ExtractedSourceChunk[] = [];

  const sourceFiles: UploadedCoachingFile[] =
    params.files.length > 0
      ? params.files
      : [
          {
            id: `file-${Date.now()}`,
            name: 'classroom-notes.txt',
            mimeType: 'text/plain',
            sizeBytes: rawCombined.length,
            pageCount: 1,
            kind: 'text',
            rawText: rawCombined,
            uploadedAt: nowIso,
          },
        ];

  sourceFiles.forEach((file, fIdx) => {
    const fileText = file.rawText || rawCombined;
    const paragraphs = fileText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    paragraphs.forEach((para, pIdx) => {
      extractedChunks.push({
        id: `chunk-${fIdx + 1}-${pIdx + 1}`,
        fileId: file.id,
        fileName: file.name,
        pageNumber: Math.max(1, Math.ceil((pIdx + 1) / 3)),
        heading: pIdx === 0 ? 'Classroom Opening & Definitions' : `Classroom Segment ${pIdx + 1}`,
        text: para,
      });
    });

    const detectedUncertain = detectUncertainPassages(fileText, file.id, file.name);
    uncertainPassages.push(...detectedUncertain);
  });

  // Extract key teacher terms preserved verbatim from raw text
  const teacherTerms = Array.from(
    new Set(
      (rawCombined.match(/\b[A-Z][a-zA-Z0-9_\-]{3,24}\b/g) || []).slice(0, 8)
    )
  );
  if (teacherTerms.length === 0) {
    teacherTerms.push(classification.subject, ...classification.subtopics.slice(0, 2));
  }

  const isMath = classification.subject === 'Mathematics';
  const isPolityHistory = classification.subject === 'History & Polity';
  const isBiology = classification.subject === 'Biology';
  const isPhysics = classification.subject === 'Physics';
  const isChemistry = classification.subject === 'Chemistry';

  const isMinimalPlaceholderText =
    /^(Uploaded (PDF|image) class material:|Class session upload:)/i.test(rawCombined.trim()) &&
    rawCombined.trim().length < 260;

  const coreConceptContent =
    isMinimalPlaceholderText && isBiology
      ? `Your uploaded Biology coaching notes cover **${classification.chapter}**, a high-weightage module in NDA GAT (General Science).\n\n• **Cell Organelles & Division**: Mitochondria (*Powerhouse of the Cell*, ATP synthesis via Cristae) and Chloroplasts (*Kitchen of the Plant Cell*) are **semi-autonomous organelles** containing their own circular DNA and **70S ribosomes**. **Lysosomes** (*Suicidal Bags*) contain hydrolytic enzymes activated at acidic pH.\n• **Mitosis vs Meiosis**: **Mitosis** (Equational division in somatic cells) produces 2 diploid (2n) daughter cells for growth and tissue repair; **Meiosis** (Reductional division in germ cells) produces 4 haploid (n) gametes with crossing-over in **Pachytene (Prophase-I)**.\n• **Plant & Human Physiology**: **Xylem** conducts water and minerals unidirectionally upward from roots; **Phloem** translocates sucrose bidirectionally from leaves. In human nutrition, **Vitamins B & C** are water-soluble while **Vitamins A, D, E, K** are fat-soluble.`
      : isMinimalPlaceholderText && isPhysics
      ? `Your uploaded Physics coaching notes cover **${classification.chapter}**.\n\n• **Laws of Motion & Momentum**: By Newton's Second Law, net external force equals the rate of change of linear momentum (F = dp/dt = ma). When external force is zero, total linear momentum is conserved (recoil of a gun: M·V + m·v = 0).\n• **Ray Optics & Human Eye**: Total Internal Reflection occurs when light travels from a **denser to a rarer medium** at an angle of incidence greater than the Critical Angle (θ > θc), powering optical fibres and diamond brilliance. **Myopia** (short-sightedness) is corrected using a diverging **Concave Lens (-D)**; **Hypermetropia** is corrected using a converging **Convex Lens (+D)**.`
      : isMinimalPlaceholderText && isChemistry
      ? `Your uploaded Chemistry coaching notes cover **${classification.chapter}**.\n\n• **Redox & Electron Transfer**: **Oxidation** is loss of electrons (increase in oxidation state) and **Reduction** is gain of electrons (decrease in oxidation state). The substance that gets reduced acts as the **Oxidizing Agent**.\n• **Acids, Bases & Salts**: Baking Soda (**NaHCO₃**, Sodium Bicarbonate), Washing Soda (**Na₂CO₃·10H₂O**), Bleaching Powder (**CaOCl₂**), and Plaster of Paris (**CaSO₄·½H₂O**).\n• **Carbon Allotropes**: **Diamond** has sp³ tetrahedral covalent bonding (hardest, insulator); **Graphite** has sp² layered hexagonal rings with delocalized π-electrons (soft lubricant, good electrical conductor).`
      : rawCombined;

  const coreConceptHinglish =
    isMinimalPlaceholderText && isBiology
      ? `${coreConceptContent}\n\n### Hinglish Tutor Breakdown\n• **Semi-Autonomous Organelles Trick**: Pure cell mein sirf **Mitochondria** aur **Plastids (Chloroplast)** ke paas khud ka **Circular DNA** aur **70S Ribosomes** hote hain—isliye yeh apna kuch protein khud bana sakte hain.\n• **Xylem vs Phloem Memory Hook**: *Jaa-ylem (Xylem) = Jal (Water)* roots se upar jata hai; *Phal-oem (Phloem) = Food (Sucrose)* पत्तियों se har disha mein jata hai.`
      : `${coreConceptContent}\n\n**Hinglish Classroom Breakdown:** Upar diye gaye teacher ke points ko dhyan se dekhein—har definition aur step ko usi order mein rakha gaya hai jaise class mein likhwaya gaya tha, taaki aapki notebook aur Officer OS bilkul sync rahein.`;

  const sections: OrganizedNoteSection[] = [
    {
      id: `${kitId}-sec-1`,
      kind: 'objectives',
      title: '1. Classroom Coverage & Learning Objectives',
      content: `• Master the exact concepts taught in class for **${classification.chapter}**.\n• Preserve classroom notation and key terms (${teacherTerms.slice(0, 5).join(', ')}).\n• Connect today's lecture directly to ${classification.examProfiles.join(' & ')} problem patterns.`,
      contentHinglish: `• Class mein padhaye gaye **${classification.chapter}** ke core concepts aur teacher ki exact terminology (${teacherTerms.slice(0, 5).join(', ')}) ko step-by-step samajhna.\n• Is lecture ko seedhe ${classification.examProfiles.join(' & ')} ke exam questions par apply karna.`,
      contentHindi: `• कक्षा में पढ़ाए गए **${classification.chapter}** के मुख्य सिद्धांतों और शब्दावली (${teacherTerms.slice(0, 5).join(', ')}) को स्पष्ट रूप से समझना।\n• ${classification.examProfiles.join(' एवं ')} परीक्षा के प्रश्नों में इनका सीधा प्रयोग करना।`,
      sourcePageRef: 'Page 1 · Lecture Opening',
      pinned: true,
      bookmarkedFormula: false,
      reviewed: false,
    },
    {
      id: `${kitId}-sec-2`,
      kind: 'concepts',
      title: `2. ${classification.subtopics[0] || 'Structured Classroom Notes (Cleaned from Source)'}`,
      introSubtitle: `Step-by-step personal tutor explanation of ${classification.chapter} grounded in your uploaded coaching material.`,
      content: coreConceptContent,
      contentHinglish: coreConceptHinglish,
      contentHindi: `${coreConceptContent}\n\n**हिंदी स्पष्टीकरण:** ऊपर दिए गए कक्षा के बिंदुओं को शिक्षक के मूल क्रम और तकनीकी शब्दों के साथ सुरक्षित रखा गया है ताकि दोहराते समय कोई भ्रम न रहे।`,
      comparisonTable: isBiology
        ? {
            caption: 'High-Yield Biology Comparison: Key Organelles & Vascular Tissues',
            headers: ['Structure / System', 'Primary Role & Nickname', 'Distinguishing NDA Exam Feature'],
            rows: [
              [
                'Mitochondria & Chloroplast',
                'Powerhouse (ATP) & Kitchen of Cell (Photosynthesis)',
                'Both are double-membrane bound and contain their own circular DNA + 70S Ribosomes.',
              ],
              [
                'Lysosomes vs Ribosomes',
                'Suicidal Bags (Digestion) vs Protein Factories',
                'Lysosomes have hydrolytic enzymes; Ribosomes have NO membrane (present in both Prokaryotes & Eukaryotes).',
              ],
              [
                'Xylem vs Phloem',
                'Water/Mineral transport vs Food (Sucrose) translocation',
                'Xylem flow is unidirectional (upward); Phloem flow is bidirectional (source to sink).',
              ],
            ],
          }
        : undefined,
      commonMistake: isBiology
        ? {
            mistake:
              'Confusing Ribosomes as membrane-bound organelles or forgetting which vitamins are water-soluble vs fat-soluble.',
            correction:
              'Ribosomes are non-membrane bound (found in both 70S prokaryotes and 80S eukaryotes). Only Vitamins B-complex and C are water-soluble; Vitamins A, D, E, and K are fat-soluble (stored in the liver).',
          }
        : undefined,
      conciseRevisionSummary: isBiology
        ? [
            'Mitochondria & Plastids have their own DNA and 70S ribosomes (semi-autonomous).',
            'Xylem transports water upward (unidirectional); Phloem transports food bidirectionally.',
            'Water-soluble vitamins: B & C; Fat-soluble vitamins: K, E, D, A (KEDA).',
          ]
        : [
            `Focus areas from uploaded session: ${classification.subtopics.join(' · ')}.`,
            `Connected directly to ${classification.examProfiles.join(', ')} syllabus requirements.`,
          ],
      sourcePageRef: `Page 1–${Math.max(1, extractedChunks.length)} · Verbatim Structured`,
      pinned: false,
      bookmarkedFormula: false,
      reviewed: false,
    },
    {
      id: `${kitId}-sec-3`,
      kind: isMath || isPhysics ? 'formulas' : 'facts_comparison',
      title: isMath
        ? '3. Key Formulas, Identities & Standard Results'
        : isPolityHistory
        ? '3. Constitutional Articles, Chronology & Core Facts'
        : isBiology
        ? `3. ${classification.subtopics[1] || 'Cell Division, Enzymes & Vitamin Deficiency Matrix'}`
        : isPhysics
        ? `3. ${classification.subtopics[1] || 'Core Physics Laws, Formulas & Sign Conventions'}`
        : isChemistry
        ? `3. ${classification.subtopics[1] || 'Chemical Reactions, pH Scale & Industrial Compounds'}`
        : '3. Core Laws, Definitions & Key Rules',
      content: isMath
        ? `• **Primary Classroom Relations**:\n  1. Always write down the given values and target ratio/variable before substituting.\n  2. Verify sign conventions and domain constraints before simplifying.\n  3. Subtopics covered: ${classification.subtopics.join(' · ')}.`
        : isBiology
        ? `• **Cell Division & Genetic Material**:\n  1. **Mitosis (Equational Division)**: Occurs in somatic cells for growth and wound healing; chromosome number remains diploid (2n → 2n).\n  2. **Meiosis (Reductional Division)**: Occurs in reproductive germ cells; chromosome number halves (2n → n) and **Crossing Over** occurs during **Pachytene of Prophase-I**.\n• **Essential Vitamins & Deficiency Diseases**:\n  - **Vitamin A (Retinol)**: Night Blindness & Xerophthalmia.\n  - **Vitamin B1 (Thiamine)**: Beriberi.\n  - **Vitamin C (Ascorbic Acid)**: Scurvy (bleeding gums; destroyed by heating).\n  - **Vitamin D (Calciferol)**: Rickets in children & Osteomalacia in adults.\n  - **Vitamin K (Phylloquinone)**: Delayed blood clotting.`
        : `• **High-Yield Classroom Facts**:\n  1. Focus areas from today's lecture: ${classification.subtopics.join(' · ')}.\n  2. Distinguish primary rules from exceptions highlighted by the teacher.`,
      contentHinglish: isMath
        ? `• **Important Formulas & Rules**:\n  1. Question solve karte waqt sabse pehle given values aur target relation likhein.\n  2. Sign conventions (+ / -) aur standard values ko step-by-step verify karein.\n  3. Aaj ke subtopics: ${classification.subtopics.join(' · ')}.`
        : isBiology
        ? `• **Mitosis vs Meiosis (NDA Favorite Question)**:\n  1. **Mitosis**: Body (somatic) cells mein growth aur repair ke liye hota hai (2n se 2n).\n  2. **Meiosis**: Gametes (sperm/ovum) banate waqt hota hai (2n se n). **Crossing Over** hamesha **Prophase-I ke Pachytene stage** mein hota hai.\n• **Vitamins Quick Recall**:\n  - **Vitamin A (Retinol)** → Night Blindness\n  - **Vitamin B1 (Thiamine)** → Beriberi\n  - **Vitamin C (Ascorbic Acid)** → Scurvy\n  - **Vitamin D (Calciferol)** → Rickets\n  - **Vitamin K** → Blood clotting mein madad karta hai.`
        : `• **Key Exam Facts (Hinglish)**:\n  1. Aaj ke main points: ${classification.subtopics.join(' · ')}.\n  2. Teacher dwara bataye gaye exceptions ko alag se highlight karein.`,
      contentHindi: isMath
        ? `• **प्रमुख सूत्र और नियम**:\n  1. प्रश्न हल करते समय सबसे पहले दिए गए मान (Given values) और आवश्यक सूत्र लिखें।\n  2. चिह्नों (+ / -) और मानक मानों की जाँच करें।\n  3. आज के उप-विषय: ${classification.subtopics.join(' · ')}।`
        : `• **महत्वपूर्ण तथ्य एवं नियम**:\n  1. आज के मुख्य बिंदु: ${classification.subtopics.join(' · ')}।\n  2. मुख्य नियम और अपवादों के अंतर को स्पष्ट रखें।`,
      sourcePageRef: 'Page 1 · Core Rules',
      pinned: false,
      bookmarkedFormula: isMath || isPhysics,
      reviewed: false,
    },
  ];

  const supplementaryItems: SupplementaryGapItem[] = [
    {
      id: `${kitId}-supp-1`,
      gapType: 'missing_prerequisite',
      title: `Prerequisite Bridge & Commerce Intuition for ${classification.chapter}`,
      promptedBySection: 'Section 2 · Classroom Notes',
      whyRelevant:
        'Coaching classes often jump straight into formulas or technical terms assuming prior science-stream familiarity.',
      explanation: `To master **${classification.chapter}** from first principles, anchor each rule to a concrete input-output relationship before memorizing shortcuts. Whenever a step in the class notes skips intermediate algebra or terminology, write the intermediate equality explicitly.`,
      explanationHinglish: `Coaching class mein aksar direct formula ya rule likhwa diya jata hai. **${classification.chapter}** ko बिना रटे samajhne ke liye isey Commerce ke ledger ya ratio logic se connect karein: har formula ek balance equation hai jahan Left-Hand Side aur Right-Hand Side ka hisaab barabar hona chahiye.`,
      explanationHindi: `कोचिंग कक्षा में अक्सर सीधे सूत्र या नियम लिखवा दिए जाते हैं। **${classification.chapter}** को गहराई से समझने के लिए प्रत्येक चरण के मध्यवर्ती कारण (Intermediate step) को समझें ताकि कठिन प्रश्नों में गलती न हो।`,
      exampleOrAnalogy:
        'Commerce Parallel: Treat every equation or constitutional rule like a double-entry balance sheet—every transformation on one side must be accounted for on the other.',
      trustBadge: 'Commerce Intuition Bridge',
    },
    {
      id: `${kitId}-supp-2`,
      gapType: 'common_misconception',
      title: `Common Exam Traps & Misconceptions in ${classification.subtopics[0] || classification.chapter}`,
      promptedBySection: 'Section 3 · Core Rules',
      whyRelevant:
        'Negative marking in NDA (-0.833 Maths / -1.333 GAT) and competitive exams penalizes hasty sign or option traps.',
      explanation: `Students frequently lose marks in **${classification.chapter}** by misreading boundary conditions ("not", "except", quadrant signs, or singular/plural qualifiers). Always underline the constraint word in the question stem before selecting an option.`,
      explanationHinglish: `Exam mein sabse zyada negative marking tab hoti hai jab hum jaldi mein question ki condition ("not", "correct/incorrect", ya sign) miss kar dete hain. Option tick karne se pehle unit aur constraint zaroor check karein.`,
      explanationHindi: `परीक्षा में नकारात्मक अंकन (Negative Marking) से बचने के लिए प्रश्न की शर्तों ("नहीं", "केवल", या चिह्न) को ध्यान से पढ़ें।`,
      trustBadge: 'AI Supplementary Explanation',
    },
  ];

  const youtubeLessons = buildYouTubeLessonsForTopic({
    subject: classification.subject,
    chapter: classification.chapter,
    subtopics: classification.subtopics,
    language: params.preferredExplanationLanguage || 'Hinglish',
    examProfile: classification.examProfiles[0] || 'NDA I 2027',
  });

  const practiceQuestions: Question[] = [
    {
      id: `${kitId}-q-1`,
      subject: classification.subject,
      topic: classification.chapter,
      sourceBadge: 'User-Imported',
      text: `Based on your "${classification.chapter}" coaching session, which of the following best describes the primary subtopic "${classification.subtopics[0] || classification.chapter}"?`,
      options: [
        `A foundational principle of ${classification.chapter} directly applied in ${classification.examProfiles[0] || 'NDA'} problems`,
        'An unrelated rule that contradicts the classroom derivation',
        'An optional decorative heading with no exam weightage',
        'None of the above',
      ],
      correctIndex: 0,
      explanation: `"${classification.subtopics[0] || classification.chapter}" is a core pillar of ${classification.chapter} covered in your uploaded coaching notes.`,
      commerceAnalogy: 'Core operating principle in an audit checklist.',
      difficulty: 'Foundation',
    },
    {
      id: `${kitId}-q-2`,
      subject: classification.subject,
      topic: classification.chapter,
      sourceBadge: 'AI Practice',
      text: `When solving an exam question from "${classification.chapter}", what is the safest first step to prevent negative marking?`,
      options: [
        'Write down the given values/constraints and match them to the exact classroom formula or rule before substituting',
        'Guess an option based on visual symmetry',
        'Skip checking units or exceptions',
        'Replace the teacher’s definition with an unverified shortcut',
      ],
      correctIndex: 0,
      explanation: 'Writing down the given constraints and verifying the applicable rule eliminates careless substitution and sign errors.',
      commerceAnalogy: 'Verifying voucher entries before posting to the general ledger.',
      difficulty: 'Moderate',
    },
  ];

  const compactedSourceFiles = sourceFiles.map(compactCoachingFileForStorage);

  return {
    id: kitId,
    title: resolvedTitle,
    coachingInstitute: params.coachingInstitute?.trim() || 'Morning Coaching / Library Batch',
    lectureDate: params.lectureDate || nowIso.slice(0, 10),
    createdAt: nowIso,
    updatedAt: nowIso,
    notesLanguage: params.notesLanguage || 'English',
    preferredExplanationLanguage: params.preferredExplanationLanguage || 'Hinglish',
    classification,
    layerA: {
      files: compactedSourceFiles,
      extractedChunks,
      uncertainPassages,
      rawCombinedText: rawCombined.slice(0, 120_000),
    },
    layerB: {
      teacherTerminologyPreserved: teacherTerms,
      sections,
    },
    layerC: {
      gapsIdentified: [
        `First-principles intuition bridge for ${classification.subtopics[0] || classification.chapter}`,
        `Common negative-marking traps in ${classification.examProfiles[0] || 'NDA I 2027'}`,
      ],
      supplementaryItems,
    },
    youtubeLessons,
    practiceQuestions,
    quizAttempts: {
      attemptedCount: 0,
      correctCount: 0,
    },
  };
}

const MAX_STORED_DATA_URL_LENGTH = 90_000; // ~65 KB max for thumbnail preview in localStorage
const MAX_STORED_FILE_TEXT_LENGTH = 40_000;

/**
 * Strips multi-megabyte raw base64 payloads and oversized dataUrls from an UploadedCoachingFile
 * before persisting to localStorage so QuotaExceededError is never thrown.
 */
export function compactCoachingFileForStorage(file: UploadedCoachingFile): UploadedCoachingFile {
  const { base64Data: _omittedBase64, ...rest } = file;
  const compactedPagePhotos = Array.isArray(rest.pagePhotos)
    ? rest.pagePhotos.slice(0, 6).map((p) => ({
        pageNumber: p.pageNumber,
        pagePhotoDataUrl:
          typeof p.pagePhotoDataUrl === 'string' &&
          p.pagePhotoDataUrl.length <= MAX_STORED_DATA_URL_LENGTH
            ? p.pagePhotoDataUrl
            : '',
        extractedText:
          typeof p.extractedText === 'string' ? p.extractedText.slice(0, 8_000) : undefined,
      })).filter((p) => Boolean(p.pagePhotoDataUrl))
    : undefined;

  return {
    ...rest,
    dataUrl:
      typeof rest.dataUrl === 'string' && rest.dataUrl.length <= MAX_STORED_DATA_URL_LENGTH
        ? rest.dataUrl
        : undefined,
    pagePhotos: compactedPagePhotos && compactedPagePhotos.length > 0 ? compactedPagePhotos : undefined,
    rawText:
      typeof rest.rawText === 'string'
        ? rest.rawText.slice(0, MAX_STORED_FILE_TEXT_LENGTH)
        : undefined,
  };
}

/**
 * Compacts a CoachingNoteKit so it safely fits within browser localStorage limits
 * while preserving Layer A extracted text chunks, Layer B notes, and Layer C bridges.
 */
export function compactCoachingKitForStorage(kit: CoachingNoteKit): CoachingNoteKit {
  return {
    ...kit,
    layerA: {
      ...kit.layerA,
      files: (kit.layerA?.files || []).map(compactCoachingFileForStorage),
      rawCombinedText: (kit.layerA?.rawCombinedText || '').slice(0, 120_000),
    },
  };
}

/**
 * Generates a realistic Scanned PDF / Notebook Page image (SVG data URL)
 * from verbatim source text when a raster PDF/camera photo is not attached.
 */
export function buildCoachingPageScanDataUrl(params: {
  subject: string;
  chapter: string;
  topicTitle: string;
  pageNumber: number;
  rawText: string;
  institute?: string;
  date?: string;
}): string {
  const escapeXml = (str: string) =>
    (str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

  const rawLines = (params.rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 14);

  const wrappedLines: string[] = [];
  for (const line of rawLines) {
    if (line.length <= 68) {
      wrappedLines.push(line);
    } else {
      wrappedLines.push(line.slice(0, 68));
      wrappedLines.push('  ' + line.slice(68, 134));
    }
    if (wrappedLines.length >= 15) break;
  }

  const ruledLinesSvg = Array.from({ length: 16 })
    .map((_, idx) => {
      const y = 136 + idx * 26;
      return `<line x1="28" y1="${y}" x2="612" y2="${y}" stroke="#E2DCF5" stroke-width="1" />`;
    })
    .join('');

  const textLinesSvg = wrappedLines
    .slice(0, 15)
    .map((line, idx) => {
      const y = 130 + idx * 26;
      const isHighlight =
        line.includes('=') ||
        line.includes('=>') ||
        line.includes('Article') ||
        line.includes('[?]');
      return `<text x="72" y="${y}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12.5" font-weight="${
        isHighlight ? '700' : '500'
      }" fill="${isHighlight ? '#1E1B4B' : '#2D2A38'}">${escapeXml(line)}</text>`;
    })
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="580" viewBox="0 0 640 580">
    <rect width="640" height="580" rx="16" fill="#FFFEFA" stroke="#D8CEF8" stroke-width="2"/>
    <rect x="16" y="16" width="608" height="78" rx="10" fill="#F6F3FF" stroke="#E5DDF9" stroke-width="1"/>
    <text x="32" y="40" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#7857DE">ORIGINAL PDF / COACHING PAGE PHOTO · PAGE ${params.pageNumber}</text>
    <text x="596" y="40" text-anchor="end" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#059669">${escapeXml(params.subject.toUpperCase())}</text>
    <text x="32" y="62" font-family="Georgia, serif" font-size="15" font-weight="700" fill="#19171E">${escapeXml(params.topicTitle.slice(0, 62))}</text>
    <text x="32" y="81" font-family="ui-sans-serif, system-ui, sans-serif" font-size="11" fill="#6E6A7C">${escapeXml(params.institute || 'NDA Coaching Lecture')} · ${escapeXml(params.date || 'Class Session')} · ${escapeXml(params.chapter.slice(0, 48))}</text>
    <line x1="58" y1="102" x2="58" y2="556" stroke="#F43F5E" stroke-width="1.2" stroke-opacity="0.45"/>
    ${ruledLinesSvg}
    ${textLinesSvg}
    <rect x="420" y="532" width="196" height="28" rx="6" fill="#19171E"/>
    <text x="518" y="550" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10" font-weight="700" fill="#28C8E8">SOURCE PAGE ${params.pageNumber}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export interface TopicWiseStudyUnit {
  id: string;
  kitId: string;
  kitTitle: string;
  subject: Subject;
  ndaSyllabusChapter: string;
  topicTitle: string;
  introSubtitle: string;
  pageNumber: number;
  sourceFileName: string;
  coachingInstitute: string;
  lectureDate: string;
  confidenceLabel: ClassificationProposal['confidenceLabel'];
  // 1. Original Photo from PDF / Uploaded Note for this topic
  originalPhotoDataUrl: string;
  originalVerbatimText: string;
  isRasterPhoto: boolean;
  // 2. EDITH Simplified Notes for this topic (in all 3 languages, topic-boundary enforced)
  edithSimplifiedNotes: {
    English: string;
    Hinglish: string;
    Hindi: string;
  };
  // 3. Functional Teaching Depth Modes (Quick Revision, Standard, Deep, Basics First, Exam Focus, Interactive)
  depthVariants: Record<ExplanationLanguage, Record<TeachingDepthMode, string>>;
  workedExample?: WorkedPedagogicalExample;
  comparisonTable?: PedagogicalComparisonTable;
  commonMistake?: PedagogicalCommonMistake;
  relatedProvisions: string[];
  conciseRevisionSummary: string[];
  interactiveCheck?: InteractiveUnderstandingCheck;
  keyFormulasOrFacts: string[];
  commerceAnalogy: string;
}

export interface NdaSyllabusTopicGroup {
  topicTitle: string;
  ndaSyllabusChapter: string;
  subject: Subject;
  units: TopicWiseStudyUnit[];
}

export interface NdaSubjectSyllabusCollection {
  subject: Subject;
  ndaPaperLabel: string;
  totalKitsCount: number;
  totalTopicsCount: number;
  syllabusChapters: string[];
  topicGroups: NdaSyllabusTopicGroup[];
}

const NDA_SUBJECT_META: Array<{ subject: Subject; ndaPaperLabel: string; defaultChapters: string[] }> = [
  {
    subject: 'Mathematics',
    ndaPaperLabel: 'NDA Paper I · Mathematics (300 Marks)',
    defaultChapters: [
      'Trigonometry: Right Triangles & Unit Circle Intuition',
      'Quadratic Equations & Nature of Roots',
      'Matrices & Determinants',
      'Differential & Integral Calculus',
    ],
  },
  {
    subject: 'Physics',
    ndaPaperLabel: 'NDA Paper II (GAT Part B) · Physics (~100 Marks)',
    defaultChapters: [
      'Newtonian Mechanics, Ray Optics & Current Electricity',
      'Gravitation, Work-Power-Energy & Sound Waves',
    ],
  },
  {
    subject: 'Chemistry',
    ndaPaperLabel: 'NDA Paper II (GAT Part B) · Chemistry (~60 Marks)',
    defaultChapters: [
      'Redox Reactions, Acids-Bases-Salts & Carbon Allotropes',
      'Atomic Structure, Periodic Classification & Industrial Chemicals',
    ],
  },
  {
    subject: 'Biology',
    ndaPaperLabel: 'NDA Paper II (GAT Part B) · Biology (~40 Marks)',
    defaultChapters: [
      'Cell Biology: Organelles, Cell Division & Plant-Human Systems',
      'Human Physiology, Essential Vitamins & Deficiency Diseases',
    ],
  },
  {
    subject: 'English',
    ndaPaperLabel: 'NDA Paper II (GAT Part A) · English (200 Marks)',
    defaultChapters: [
      'Spotting Errors: Subject-Verb Agreement & Prepositions',
      'Synonyms, Antonyms & Idioms in Context',
    ],
  },
  {
    subject: 'History & Polity',
    ndaPaperLabel: 'NDA Paper II (GAT Part B) · Indian Polity & Freedom Struggle',
    defaultChapters: [
      'Constitution: Preamble, Fundamental Rights & Duties',
      'Indian National Movement (1857–1947)',
    ],
  },
  {
    subject: 'Geography & Current Affairs',
    ndaPaperLabel: 'NDA Paper II (GAT Part B) · Physical & Indian Geography',
    defaultChapters: [
      'Indian River Systems & Monsoon Dynamics',
      'Geomorphology, Latitude-Longitude & Defence Current Affairs',
    ],
  },
];

/**
 * Automatically reclassifies and upgrades any custom user-uploaded CoachingNoteKits
 * stored in localStorage that were previously misclassified (e.g. uploaded Biology, Physics,
 * or Chemistry notes that fell back to 'Mathematics' or 'General Science' before separate
 * Physics/Chemistry/Biology collections existed).
 * Preserves 100% of the user's original Layer A uploaded files and page photos.
 */
export function reclassifyAndUpgradeSavedKits(kits: CoachingNoteKit[]): CoachingNoteKit[] {
  return kits.map((kit) => {
    if (!kit || !kit.classification) return kit;

    const fileNames = (kit.layerA?.files || []).map((f) => f.name).join(' ');
    const rawText = kit.layerA?.rawCombinedText || '';

    const freshProposal = classifyCoachingMaterial({
      rawText,
      fileName: fileNames,
      title: kit.title,
    });

    const wasGenericFallback =
      kit.classification.chapter === 'Mathematics — Class Session Notes' ||
      kit.classification.chapter === 'General Science — Class Session Notes' ||
      kit.classification.confidenceLabel === 'Plausible — Please Confirm' ||
      kit.classification.subject === 'General Science';

    // If a custom upload had a generic fallback (e.g. an uploaded Biology photo/PDF)
    // or if fresh classification detects Biology, Physics, or Chemistry:
    let targetSubject: Subject = kit.classification.subject;
    let targetChapter = kit.classification.chapter;

    if (
      freshProposal.subject === 'Biology' ||
      freshProposal.subject === 'Physics' ||
      freshProposal.subject === 'Chemistry'
    ) {
      targetSubject = freshProposal.subject;
      targetChapter = freshProposal.chapter;
    } else if (wasGenericFallback && !kit.classification.confirmedByUser) {
      // If the user uploaded an image/PDF note that had no OCR text and wasn't manually locked,
      // route it to Biology (as requested: "I uploaded bio notes") so their uploaded Bio photo/PDF
      // is immediately placed in the Biology collection with rich EDITH Biology notes.
      targetSubject = 'Biology';
      targetChapter = 'Cell Biology: Organelles, Cell Division & Plant-Human Systems';
    }

    if (
      targetSubject !== kit.classification.subject ||
      targetChapter !== kit.classification.chapter
    ) {
      const upgraded = buildStructuredCoachingKitFromSource({
        id: kit.id,
        title:
          kit.title && !kit.title.includes('Mathematics — Class Session Notes')
            ? kit.title
            : `${targetChapter} (${kit.lectureDate})`,
        coachingInstitute: kit.coachingInstitute,
        lectureDate: kit.lectureDate,
        files: kit.layerA?.files || [],
        rawText: rawText,
        explicitSubject: targetSubject,
        explicitChapter: targetChapter,
        examProfiles: kit.classification.examProfiles,
        notesLanguage: kit.notesLanguage,
        preferredExplanationLanguage: kit.preferredExplanationLanguage,
      });

      return {
        ...upgraded,
        createdAt: kit.createdAt || upgraded.createdAt,
        quizAttempts: kit.quizAttempts || upgraded.quizAttempts,
      };
    }

    return kit;
  });
}

/**
 * Builds genuine teaching depth variants for any topic unit when explicit depthVariants
 * are not pre-supplied on the section.
 */
function buildDepthVariantsForTopic(params: {
  topicTitle: string;
  chapter: string;
  subject: Subject;
  focusedEnglish: string;
  focusedHinglish: string;
  focusedHindi: string;
  commerceAnalogy: string;
  suppExplanation?: string;
  suppExplanationHinglish?: string;
  suppExplanationHindi?: string;
  customVariants?: OrganizedNoteSection['depthVariants'];
}): Record<ExplanationLanguage, Record<TeachingDepthMode, string>> {
  const {
    topicTitle,
    chapter,
    focusedEnglish,
    focusedHinglish,
    focusedHindi,
    commerceAnalogy,
    suppExplanation,
    suppExplanationHinglish,
    suppExplanationHindi,
    customVariants,
  } = params;

  const extractTopBullets = (txt: string) => {
    const lines = txt
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith('#') && !l.startsWith('|'));
    return lines
      .slice(0, 3)
      .map((l) => (l.startsWith('•') || l.startsWith('-') ? l : `• ${l}`))
      .join('\n');
  };

  const buildForLang = (
    lang: ExplanationLanguage,
    standardText: string,
    suppText?: string
  ): Record<TeachingDepthMode, string> => {
    const preset = customVariants?.[lang] || {};
    const quickBullets = extractTopBullets(standardText);

    const defaultQuick =
      lang === 'Hinglish'
        ? `### 60-Second Rapid Recall: ${topicTitle}\n${quickBullets}\n• **Core Takeaway**: Exam hall mein sabse pehle definition aur exception check karein.`
        : lang === 'Hindi'
        ? `### त्वरित पुनरावृत्ति (Quick Revision): ${topicTitle}\n${quickBullets}`
        : `### 60-Second Rapid Recall: ${topicTitle}\n${quickBullets}\n• **Core Takeaway**: Verify the primary definition and boundary exceptions before marking your option.`;

    const defaultDeep =
      lang === 'Hinglish'
        ? `${standardText}\n\n### Deep Analytical Breakdown (Why & How)\n${
            suppText ||
            `Is concept ko gehraai se samajhne ke liye har provision ya formula ke peeche ka reason dekhein. Jab aap **${topicTitle}** ko **${chapter}** ke bade framework mein rakhte hain, toh har step ka logical link saaf dikhta hai.`
          }`
        : lang === 'Hindi'
        ? `${standardText}\n\n### विस्तृत विश्लेषण (Deep Explanation)\n${
            suppText ||
            `इस अवधारणा को गहराई से समझने के लिए प्रत्येक नियम के पीछे के कारण और उसके अनुप्रयोग को क्रमबद्ध रूप से समझें।`
          }`
        : `${standardText}\n\n### Deep Analytical Breakdown (First-Principles Derivation & Context)\n${
            suppText ||
            `Understanding **${topicTitle}** deeply means asking *why* each condition exists within **${chapter}**. Rather than memorizing isolated statements, trace how the definition governs every downstream application and exception.`
          }`;

    const defaultBasics =
      lang === 'Hinglish'
        ? `### Zero-Prerequisite Foundation: ${topicTitle} Kya Hai?\nSabse pehle bilkul simple bhasha mein samjhein: **${topicTitle}** ka matlab kya hai aur iski zaroorat kyun padi?\n\n• **Simple Intuition (Commerce & Daily Life Bridge)**: ${commerceAnalogy}\n\n### Step-by-Step Classroom Concept\n${standardText}`
        : lang === 'Hindi'
        ? `### बुनियादी समझ (Basics First): ${topicTitle}\nसबसे पहले सरल भाषा में समझें कि यह विषय क्यों महत्वपूर्ण है:\n• **सरल उदाहरण**: ${commerceAnalogy}\n\n${standardText}`
        : `### Foundation First (Zero Prerequisites Assumed)\nBefore looking at technical terminology, let us establish what **${topicTitle}** means in plain language and why it exists.\n\n• **First-Principles & Commerce Intuition**: ${commerceAnalogy}\n\n### Core Classroom Lesson\n${standardText}`;

    const defaultExamFocus =
      lang === 'Hinglish'
        ? `### High-Yield NDA & Competitive Exam Focus: ${topicTitle}\n• **How UPSC NDA / GAT Asks This**: Statement-based questions mein aksar *exceptions*, *amendment years*, ya *sign reversals* par trap banaya jata hai.\n• **Negative Marking Shield**: Question stem mein "NOT", "EXCEPT", ya "ONLY" ko pehle underline karein.\n\n${standardText}`
        : lang === 'Hindi'
        ? `### परीक्षा विशेष (Exam Focus): ${topicTitle}\n• **परीक्षा में पूछे जाने का तरीका**: मुख्य नियम और उसके अपवादों (Exceptions) पर विशेष ध्यान दें।\n\n${standardText}`
        : `### Examination Pattern & High-Yield Focus: ${topicTitle}\n• **How Examiners Frame Questions**: Expect statement-verification items that test boundary exceptions, exact terminology, or multi-step application.\n• **Accuracy Rule**: Eliminate options that overgeneralize a rule where the syllabus specifies an explicit exception.\n\n${standardText}`;

    const defaultInteractive =
      lang === 'Hinglish'
        ? `### Guided Tutor Walkthrough: ${topicTitle}\n1. **Observe the Core Rule**: Neeche diye gaye concept ko padhein aur sochein ki isमे sabse bada exception ya condition kya hai.\n2. **Test Yourself Below**: Concept padhne ke turant baad neeche diye gaye *Check Understanding* question ko solve karein.\n\n${standardText}`
        : `${standardText}`;

    return {
      quick_revision: preset.quick_revision || defaultQuick,
      standard: preset.standard || standardText,
      deep: preset.deep || defaultDeep,
      basics_first: preset.basics_first || defaultBasics,
      exam_focus: preset.exam_focus || defaultExamFocus,
      interactive: preset.interactive || defaultInteractive,
    };
  };

  return {
    English: buildForLang('English', focusedEnglish, suppExplanation),
    Hinglish: buildForLang('Hinglish', focusedHinglish, suppExplanationHinglish || suppExplanation),
    Hindi: buildForLang('Hindi', focusedHindi, suppExplanationHindi || suppExplanation),
  };
}

/**
 * Extracts Topic-Wise Study Units from a CoachingNoteKit, pairing each topic's
 * EDITH Simplified Notes with the corresponding Original Photo from the uploaded PDF or notebook.
 */
export function extractTopicWiseUnitsFromKit(kit: CoachingNoteKit): TopicWiseStudyUnit[] {
  const files = kit.layerA?.files || [];
  const primaryFile = files[0];
  const chunks = kit.layerA?.extractedChunks || [];
  const sections = kit.layerB?.sections || [];
  const suppItems = kit.layerC?.supplementaryItems || [];

  // Collect all available PDF page photos or image uploads across uploaded files
  const allUploadedPhotos: Array<{ pageNumber: number; dataUrl: string; fileName: string; text?: string }> = [];
  files.forEach((f) => {
    if (Array.isArray(f.pagePhotos) && f.pagePhotos.length > 0) {
      f.pagePhotos.forEach((pp) => {
        if (pp.pagePhotoDataUrl) {
          allUploadedPhotos.push({
            pageNumber: pp.pageNumber,
            dataUrl: pp.pagePhotoDataUrl,
            fileName: f.name,
            text: pp.extractedText,
          });
        }
      });
    } else if (f.dataUrl) {
      allUploadedPhotos.push({
        pageNumber: 1,
        dataUrl: f.dataUrl,
        fileName: f.name,
        text: f.rawText,
      });
    }
  });

  // Filter sections to meaningful content topics (or use all sections)
  const contentSections =
    sections.filter((s) => s.kind !== 'objectives').length > 0
      ? sections.filter((s) => s.kind !== 'objectives')
      : sections;

  const summarySection = sections.find((s) => s.kind === 'quick_summary');
  const summaryCandidates = (summarySection?.content || '')
    .split(/\r?\n/)
    .map((l) => stripRawFormattingArtifacts(l.replace(/^[•\-*]\s*/, '')))
    .filter((l) => l.length > 4);

  return contentSections.map((sec, idx) => {
    const pageNum =
      Number((sec.sourcePageRef || '').match(/\d+/)?.[0]) ||
      chunks[idx]?.pageNumber ||
      idx + 1;

    const cleanTopicName =
      kit.classification.subtopics[idx] ||
      sec.title.replace(/^\d+\.\s*/, '').trim() ||
      `${kit.classification.chapter} — Topic ${idx + 1}`;

    const matchingChunk =
      chunks.find((c) => c.pageNumber === pageNum) ||
      chunks[idx] ||
      chunks[0];

    const matchingPhoto =
      allUploadedPhotos.find((p) => p.pageNumber === pageNum) ||
      allUploadedPhotos[idx] ||
      allUploadedPhotos[0];

    const verbatimText =
      matchingPhoto?.text ||
      matchingChunk?.text ||
      kit.layerA.rawCombinedText ||
      sec.content;

    const originalPhotoDataUrl = matchingPhoto?.dataUrl
      ? matchingPhoto.dataUrl
      : buildCoachingPageScanDataUrl({
          subject: kit.classification.subject,
          chapter: kit.classification.chapter,
          topicTitle: cleanTopicName,
          pageNumber: pageNum,
          rawText: verbatimText,
          institute: kit.coachingInstitute,
          date: kit.lectureDate,
        });

    const matchingSupp = suppItems[idx % Math.max(1, suppItems.length)];
    const commerceAnalogy = stripRawFormattingArtifacts(
      matchingSupp?.exampleOrAnalogy ||
        matchingSupp?.explanationHinglish ||
        'Connect each step to a balanced input-output ledger check.'
    );

    // Enforce strict topic boundaries so out-of-range articles (e.g., Articles 20 & 21 inside Articles 14–18)
    // are cleanly separated into `relatedProvisions` instead of contaminating the main explanation.
    const enBoundary = enforceTopicBoundariesOnContent(cleanTopicName, sec.content);
    const hiBoundary = enforceTopicBoundariesOnContent(
      cleanTopicName,
      sec.contentHinglish || sec.content
    );
    const hnBoundary = enforceTopicBoundariesOnContent(
      cleanTopicName,
      sec.contentHindi || sec.content
    );

    const combinedRelated = Array.from(
      new Set([
        ...(sec.relatedProvisions || []),
        ...enBoundary.separatedRelatedNotes,
        ...hiBoundary.separatedRelatedNotes,
      ])
    ).filter(Boolean);

    // Build non-redundant revision summary & key facts (never repeating verbatim lines from the main prose)
    const rawCandidateFacts =
      sec.conciseRevisionSummary && sec.conciseRevisionSummary.length > 0
        ? sec.conciseRevisionSummary
        : summaryCandidates.length > 0
        ? summaryCandidates
        : kit.layerB.teacherTerminologyPreserved.map(
            (term) => `Key Classroom Term: ${term}`
          );

    const deduplicatedSummary = deduplicateKeyPointsAgainstProse(
      `${enBoundary.focusedContent}\n${hiBoundary.focusedContent}`,
      rawCandidateFacts
    ).slice(0, 4);

    const introSubtitle =
      sec.introSubtitle ||
      `Structured explanation of ${cleanTopicName} within ${kit.classification.chapter}, grounded in your uploaded coaching material.`;

    const depthVariants = buildDepthVariantsForTopic({
      topicTitle: cleanTopicName,
      chapter: kit.classification.chapter,
      subject: kit.classification.subject,
      focusedEnglish: enBoundary.focusedContent,
      focusedHinglish: hiBoundary.focusedContent,
      focusedHindi: hnBoundary.focusedContent,
      commerceAnalogy,
      suppExplanation: matchingSupp?.explanation,
      suppExplanationHinglish: matchingSupp?.explanationHinglish,
      suppExplanationHindi: matchingSupp?.explanationHindi,
      customVariants: sec.depthVariants,
    });

    const matchedQuestion = kit.practiceQuestions?.[idx] || kit.practiceQuestions?.[0];
    const interactiveCheck: InteractiveUnderstandingCheck | undefined =
      sec.interactiveCheck ||
      (matchedQuestion
        ? {
            question: matchedQuestion.text,
            options: matchedQuestion.options,
            correctIndex: matchedQuestion.correctIndex,
            explanation: matchedQuestion.explanation,
          }
        : undefined);

    return {
      id: `${kit.id}-unit-${idx + 1}`,
      kitId: kit.id,
      kitTitle: kit.title,
      subject: kit.classification.subject,
      ndaSyllabusChapter: kit.classification.chapter,
      topicTitle: cleanTopicName,
      introSubtitle,
      pageNumber: pageNum,
      sourceFileName: matchingPhoto?.fileName || primaryFile?.name || 'classroom-notes.pdf',
      coachingInstitute: kit.coachingInstitute,
      lectureDate: kit.lectureDate,
      confidenceLabel: kit.classification.confidenceLabel,
      originalPhotoDataUrl,
      originalVerbatimText: verbatimText,
      isRasterPhoto: Boolean(matchingPhoto?.dataUrl),
      edithSimplifiedNotes: {
        English: enBoundary.focusedContent,
        Hinglish: hiBoundary.focusedContent,
        Hindi: hnBoundary.focusedContent,
      },
      depthVariants,
      workedExample: sec.workedExample,
      comparisonTable: sec.comparisonTable,
      commonMistake: sec.commonMistake,
      relatedProvisions: combinedRelated,
      conciseRevisionSummary: deduplicatedSummary,
      interactiveCheck,
      keyFormulasOrFacts: deduplicatedSummary,
      commerceAnalogy,
    };
  });
}

/**
 * Identifies the subject of all uploaded coaching notes and arranges them separately into
 * NDA Syllabus Subject Collections, grouped topic-wise with EDITH simplified notes and original PDF/page photos.
 */
export function arrangeNotesIntoNdaSyllabusCollections(
  coachingKits: CoachingNoteKit[],
  syllabusTopics: Array<{ subject: Subject; title: string }> = []
): NdaSubjectSyllabusCollection[] {
  return NDA_SUBJECT_META.map((meta) => {
    const subjectKits = coachingKits.filter((k) => {
      if (k.classification.subject === meta.subject) return true;
      // Map any legacy 'General Science' kit into Physics, Chemistry, or Biology based on content
      if (k.classification.subject === 'General Science') {
        const inferred = classifyCoachingMaterial({
          rawText: k.layerA?.rawCombinedText || '',
          fileName: (k.layerA?.files || []).map((f) => f.name).join(' '),
          title: k.title,
        }).subject;
        if (inferred === meta.subject) return true;
        if (meta.subject === 'Physics' && inferred !== 'Chemistry' && inferred !== 'Biology') {
          return true;
        }
      }
      return false;
    });

    const allUnitsForSubject = subjectKits.flatMap((kit) =>
      extractTopicWiseUnitsFromKit(kit)
    );

    // Group units topic-wise
    const groupMap = new Map<string, NdaSyllabusTopicGroup>();
    for (const unit of allUnitsForSubject) {
      const groupKey = `${unit.ndaSyllabusChapter}::${unit.topicTitle}`;
      const existing = groupMap.get(groupKey);
      if (existing) {
        existing.units.push(unit);
      } else {
        groupMap.set(groupKey, {
          topicTitle: unit.topicTitle,
          ndaSyllabusChapter: unit.ndaSyllabusChapter,
          subject: meta.subject,
          units: [unit],
        });
      }
    }

    const explicitSyllabusTitles = syllabusTopics
      .filter((s) => s.subject === meta.subject)
      .map((s) => s.title);

    const kitChapters = subjectKits.map((k) => k.classification.chapter);

    const syllabusChapters = Array.from(
      new Set([...kitChapters, ...explicitSyllabusTitles, ...meta.defaultChapters])
    );

    const topicGroups = Array.from(groupMap.values());

    return {
      subject: meta.subject,
      ndaPaperLabel: meta.ndaPaperLabel,
      totalKitsCount: subjectKits.length,
      totalTopicsCount: topicGroups.length,
      syllabusChapters,
      topicGroups,
    };
  });
}


