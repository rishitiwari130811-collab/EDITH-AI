import {
  SyllabusTopic,
  MistakeRecord,
  MasteryState,
  Subject,
} from '../types';
import { CoachingNoteKit } from './knowledgeCoreEngine';

export interface StructuredTeachingLesson {
  id: string;
  subject: Subject | string;
  chapterTitle: string;
  topicId?: string;
  coachingKitId?: string;
  studentMasteryLevel: MasteryState;
  studentAccuracyPercent: number;
  sourceMaterial: {
    originBadge: 'UPLOADED COACHING NOTES' | 'OFFICIAL NDA I 2027 SYLLABUS';
    sourceCitation: string;
    verbatimPoints: string[];
    coreFormulasOrFacts: string[];
  };
  aiAddedExplanation: {
    badge: 'EDITH AI-ADDED EXPLANATION & COMMERCE BRIDGE';
    zeroToOneConceptBridge: string;
    stepByStepBreakdown: string[];
    ndaExamShortcut: string;
  };
  diagramType:
    | 'unit_circle'
    | 'projectile_arc'
    | 'cell_biology'
    | 'logarithm_curve'
    | 'commerce_bridge';
  diagramCaption: string;
  workedExample: {
    problem: string;
    solutionSteps: string[];
  };
  diagnosticQuestions: Array<{
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    subject: Subject;
    topic: string;
    encouragingFeedback: string;
    correctiveExplanation: string;
    rootCauseIfWrong: MistakeRecord['rootCause'];
  }>;
}

export interface AnswerEvaluationResult {
  isCorrect: boolean;
  selectedOptionText: string;
  correctOptionText: string;
  spokenFeedback: string;
  detailedExplanation: string;
  updatedAccuracy: number;
  updatedMasteryState: MasteryState;
  mistakeRecordToLog: Omit<
    MistakeRecord,
    'id' | 'dateLogged' | 'nextReviewDate' | 'repetitions' | 'intervalDays'
  > | null;
  shouldScheduleRevision: boolean;
}

/**
 * Parses a natural-language teaching request such as:
 * - "EDITH, teach me logarithms."
 * - "Teach me projectile motion"
 * - "Teach me trigonometry"
 */
export function parseTeachingTopicIntent(rawText: string): {
  topicQuery: string;
} | null {
  const cleaned = rawText.trim();
  const match = cleaned.match(
    /(?:edith[, ]+)?(?:please\s+)?(?:teach\s+me(?:\s+about)?|explain\s+to\s+me)\s+([a-z0-9 &_-]+)/i
  );
  if (!match) return null;
  const topicQuery = match[1].replace(/[.?!]+$/, '').trim();
  if (!topicQuery) return null;
  return { topicQuery };
}

/**
 * Dedicated zero-to-one NDA I 2027 lesson for "Logarithms" (connecting to Section G requirement:
 * User: "EDITH, teach me logarithms.")
 */
export function buildLogarithmsLesson(
  matchingTopic?: SyllabusTopic | null
): StructuredTeachingLesson {
  const topicId = matchingTopic?.id || 'm-log-1';
  const studentMasteryLevel: MasteryState = matchingTopic?.status || 'learning';
  const studentAccuracyPercent: number = matchingTopic?.accuracy ?? 66;

  return {
    id: 'lesson-logarithms',
    subject: 'Mathematics',
    chapterTitle: 'Logarithms: Basics, Laws & NDA Shortcuts',
    topicId,
    studentMasteryLevel,
    studentAccuracyPercent,
    sourceMaterial: {
      originBadge: 'OFFICIAL NDA I 2027 SYLLABUS',
      sourceCitation:
        'UPSC NDA Paper I Mathematics · Algebra: Concept of Logarithms, Base Change & Identities',
      verbatimPoints: [
        'Definition: For base b > 0 (b ≠ 1) and x > 0, log_b(x) = y is equivalent to b^y = x.',
        'Fundamental Laws: log_b(M·N) = log_b(M) + log_b(N); log_b(M/N) = log_b(M) − log_b(N); log_b(M^k) = k·log_b(M).',
        'Base Change Theorem: log_b(a) = log_c(a) / log_c(b), which implies log_b(a) · log_a(b) = 1.',
      ],
      coreFormulasOrFacts: [
        'log_b(x) = y ⇔ b^y = x (x > 0, b > 0, b ≠ 1)',
        'log_b(M·N) = log_b(M) + log_b(N)',
        'log_b(a) = 1 / log_a(b) and a^(log_a(x)) = x',
      ],
    },
    aiAddedExplanation: {
      badge: 'EDITH AI-ADDED EXPLANATION & COMMERCE BRIDGE',
      zeroToOneConceptBridge:
        'Coming from Commerce, think of a Logarithm as the "Compound Growth Time Finder": if 2^3 = 8 asks "What do I get after 3 doublings?", then log_2(8) = 3 asks "How many doublings did it take to reach 8?"',
      stepByStepBreakdown: [
        '1. Always check the domain first: the number inside log_b(x) must be strictly positive (x > 0), and the base b must be positive and never 1.',
        '2. Multiplication inside a log turns into simple addition outside: log(A × B) = log A + log B.',
        '3. Powers drop down in front as multipliers: log_b(x^n) = n · log_b(x), and base powers invert: log_(b^k)(x) = (1/k) · log_b(x).',
      ],
      ndaExamShortcut:
        'NDA Shortcut: Whenever you see a chain product like log_2(3) · log_3(4) · log_4(8), intermediate bases cancel telescopically to give log_2(8) = 3 in 5 seconds!',
    },
    diagramType: 'logarithm_curve',
    diagramCaption:
      'Logarithmic growth curve y = log_2(x) passing through (1, 0), (2, 1), and (8, 3)',
    workedExample: {
      problem:
        'NDA PYQ: What is the value of log_3(2) · log_4(3) · log_5(4) · ... · log_81(80)?',
      solutionSteps: [
        '1. Apply Base Change Theorem: rewrite each term as (ln a / ln b).',
        '2. The product becomes (ln 2 / ln 3) × (ln 3 / ln 4) × ... × (ln 80 / ln 81).',
        '3. All middle terms cancel out, leaving ln 2 / ln 81 = log_81(2) = log_(3^4)(2) = (1/4)·log_3(2).',
      ],
    },
    diagnosticQuestions: [
      {
        id: 'diag-log-1',
        question:
          'Basic Check: If log_2(x) = 5, what is the value of x?',
        options: ['10', '25', '32'],
        correctIndex: 2,
        subject: 'Mathematics',
        topic: 'Logarithms: Basics, Laws & NDA Shortcuts',
        encouragingFeedback:
          'Spot on, Rishi! log_2(x) = 5 means 2 raised to the power 5, which is 2⁵ = 32.',
        correctiveExplanation:
          'Remember the core definition: log_b(x) = y means b^y = x. Here b = 2 and y = 5, so x = 2⁵ = 32 (not 2 × 5 or 5²). I have logged this to your Mistake Vault.',
        rootCauseIfWrong: 'Formula Forgotten',
      },
      {
        id: 'diag-log-2',
        question:
          'NDA Chain Rule Check: What is the exact value of log_2(5) · log_5(8)?',
        options: ['2', '3', '5'],
        correctIndex: 1,
        subject: 'Mathematics',
        topic: 'Logarithms: Basics, Laws & NDA Shortcuts',
        encouragingFeedback:
          'Brilliant! By Base Change, log_2(5) · log_5(8) collapses to log_2(8) = log_2(2³) = 3.',
        correctiveExplanation:
          'Using the telescopic Base Change property: log_2(5) · log_5(8) = log_2(8). Since 8 = 2³, log_2(2³) = 3. Logged to your Mistake Vault for spaced revision.',
        rootCauseIfWrong: 'Conceptual Error',
      },
    ],
  };
}

/**
 * Builds a complete, structured teaching lesson from either a requested topic query (e.g. "logarithms"),
 * an uploaded CoachingNoteKit, or an NDA I 2027 SyllabusTopic, strictly separating Original Source Material
 * from EDITH AI-Added Explanations.
 */
export function buildStructuredTeachingLesson(params: {
  topicQuery?: string | null;
  selectedKit?: CoachingNoteKit | null;
  selectedTopic?: SyllabusTopic | null;
  allKits: CoachingNoteKit[];
  allSyllabus: SyllabusTopic[];
}): StructuredTeachingLesson {
  const { topicQuery, selectedKit, selectedTopic, allKits, allSyllabus } = params;

  const queryLower = (topicQuery || selectedTopic?.title || '').trim().toLowerCase();

  // Direct match for "logarithm" / "logarithms" ("EDITH, teach me logarithms.")
  if (queryLower.includes('log')) {
    const matchingSyl =
      allSyllabus.find((t) => t.title.toLowerCase().includes('log')) ||
      allSyllabus.find((t) => t.subject === 'Mathematics') ||
      null;
    return buildLogarithmsLesson(matchingSyl);
  }

  // Match kit if one exists for the selected topic, or use the explicitly selected kit
  const kit =
    selectedKit ||
    (selectedTopic
      ? allKits.find(
          (k) =>
            k.classification.subject.toLowerCase() === selectedTopic.subject.toLowerCase() &&
            (k.classification.chapter
              .toLowerCase()
              .includes(selectedTopic.title.toLowerCase().slice(0, 8)) ||
              selectedTopic.title
                .toLowerCase()
                .includes(k.classification.chapter.toLowerCase().slice(0, 8)))
        )
      : null);

  const topic =
    selectedTopic ||
    (kit
      ? allSyllabus.find(
          (t) => t.subject.toLowerCase() === kit.classification.subject.toLowerCase()
        )
      : allSyllabus[0]) ||
    null;

  const studentMasteryLevel: MasteryState = topic?.status || 'learning';
  const studentAccuracyPercent: number = topic?.accuracy ?? 68;

  // Case 1: Grounded in an uploaded CoachingNoteKit
  if (kit && selectedKit) {
    const subj = (kit.classification.subject || 'General Science') as Subject;
    const chapter = kit.classification.chapter || kit.title;
    const lowerSubj = subj.toLowerCase();

    const verbatimPoints =
      kit.layerB.sections.length > 0
        ? kit.layerB.sections.slice(0, 3).map((s) => `${s.title}: ${s.content}`)
        : [kit.layerA.rawCombinedText.slice(0, 260)];

    const coreFormulasOrFacts =
      kit.layerB.teacherTerminologyPreserved?.length > 0
        ? kit.layerB.teacherTerminologyPreserved.slice(0, 3)
        : kit.classification.subtopics.slice(0, 3);

    const supp = kit.layerC.supplementaryItems[0];
    const zeroToOneConceptBridge =
      supp?.exampleOrAnalogy ||
      topic?.commercePrerequisite ||
      `Starting from zero: think of ${chapter} like an organized balance sheet where every input must account for an output.`;

    const stepByStepBreakdown =
      kit.layerC.supplementaryItems.length > 0
        ? kit.layerC.supplementaryItems.map((item) => `${item.title}: ${item.explanation}`)
        : [
            `1. Identify the core variable in ${chapter} before plugging numbers.`,
            `2. Use dimensional/unit elimination to rule out 2 distractors immediately.`,
            `3. Verify edge cases tested in UPSC NDA Past Year Questions.`,
          ];

    const diagramType: StructuredTeachingLesson['diagramType'] = lowerSubj.includes('physics')
      ? 'projectile_arc'
      : lowerSubj.includes('math')
      ? 'unit_circle'
      : 'cell_biology';

    const diagnosticQuestions =
      kit.practiceQuestions.length > 0
        ? kit.practiceQuestions.slice(0, 3).map((q, idx) => ({
            id: q.id || `diag-${kit.id}-${idx}`,
            question: q.text,
            options: q.options.slice(0, 4),
            correctIndex: q.correctIndex,
            subject: (q.subject || subj) as Subject,
            topic: q.topic || chapter,
            encouragingFeedback: `Excellent work, Rishi! You nailed this concept from your ${kit.coachingInstitute} coaching notes. ${q.explanation}`,
            correctiveExplanation: `Let's fix this right now so it never costs you negative marks in NDA: ${q.explanation}`,
            rootCauseIfWrong: 'Conceptual Error' as const,
          }))
        : [
            {
              id: `diag-fallback-${kit.id}`,
              question: `Based on your uploaded ${chapter} notes, which statement is most accurate for NDA exam elimination?`,
              options: [
                coreFormulasOrFacts[0] || 'Core law holds under standard conditions',
                'Variables are inversely proportional to time squared only',
                'Independent of initial conditions in all frames',
              ],
              correctIndex: 0,
              subject: subj,
              topic: chapter,
              encouragingFeedback: `Spot on, Rishi! Your recall of ${chapter} from ${kit.coachingInstitute} is solid.`,
              correctiveExplanation: `Review Layer B of your uploaded ${chapter} notes: "${coreFormulasOrFacts[0] || chapter}" is the exact principle tested by UPSC.`,
              rootCauseIfWrong: 'Conceptual Error' as const,
            },
          ];

    return {
      id: `lesson-kit-${kit.id}`,
      subject: subj,
      chapterTitle: chapter,
      topicId: topic?.id,
      coachingKitId: kit.id,
      studentMasteryLevel,
      studentAccuracyPercent,
      sourceMaterial: {
        originBadge: 'UPLOADED COACHING NOTES',
        sourceCitation: `${kit.coachingInstitute} · Lecture Date: ${kit.lectureDate} (${kit.layerA.files[0]?.name || 'Verified Upload'})`,
        verbatimPoints,
        coreFormulasOrFacts,
      },
      aiAddedExplanation: {
        badge: 'EDITH AI-ADDED EXPLANATION & COMMERCE BRIDGE',
        zeroToOneConceptBridge,
        stepByStepBreakdown,
        ndaExamShortcut:
          kit.layerC.gapsIdentified?.[0] ||
          `NDA Time-Saver: Check units and extreme boundary angles/values first—eliminates 2 options in under 15 seconds.`,
      },
      diagramType,
      diagramCaption: `${subj} · ${chapter} — Visual Concept Map`,
      workedExample: {
        problem:
          diagnosticQuestions[0]?.question ||
          `NDA PYQ Application on ${chapter}`,
        solutionSteps: [
          `Step 1 (From Coaching Notes): Apply ${coreFormulasOrFacts[0] || chapter}.`,
          `Step 2 (EDITH Verification): Eliminate options that violate conservation/identity rules.`,
        ],
      },
      diagnosticQuestions,
    };
  }

  // Case 2: Grounded in an NDA I 2027 SyllabusTopic
  const activeSyl = topic || {
    id: 'm-1',
    subject: 'Mathematics' as Subject,
    title: 'Trigonometry: Ratios & Identities',
    commercePrerequisite:
      'Think of Sine and Cosine as two portfolio weights whose squares always sum to 1 (sin²θ + cos²θ = 1).',
    status: 'learning' as MasteryState,
    accuracy: 64,
    timesPracticed: 3,
    lastReviewed: '2025-05-10',
    keyConcepts: ['sin²θ + cos²θ = 1', '1 + tan²θ = sec²θ', 'Complementary Angles'],
  };

  const isPhysics = activeSyl.subject.toLowerCase().includes('physics');

  return {
    id: `lesson-syl-${activeSyl.id}`,
    subject: activeSyl.subject,
    chapterTitle: activeSyl.title,
    topicId: activeSyl.id,
    studentMasteryLevel: activeSyl.status,
    studentAccuracyPercent: activeSyl.accuracy,
    sourceMaterial: {
      originBadge: 'OFFICIAL NDA I 2027 SYLLABUS',
      sourceCitation: `UPSC NDA Paper Syllabus · ${activeSyl.subject} (${activeSyl.title})`,
      verbatimPoints: [
        `Syllabus Scope: ${activeSyl.title} — Core concepts: ${activeSyl.keyConcepts.join(', ')}.`,
        `Current Recorded Mastery: ${activeSyl.status.toUpperCase()} (${activeSyl.accuracy}% accuracy across ${activeSyl.timesPracticed} sessions).`,
      ],
      coreFormulasOrFacts:
        activeSyl.keyConcepts.length > 0
          ? activeSyl.keyConcepts
          : ['sin²θ + cos²θ = 1', 'sec²θ − tan²θ = 1', 'R_max = u² / g at θ = 45°'],
    },
    aiAddedExplanation: {
      badge: 'EDITH AI-ADDED EXPLANATION & COMMERCE BRIDGE',
      zeroToOneConceptBridge:
        activeSyl.commercePrerequisite ||
        'Coming from Commerce, treat every equation like a double-entry ledger: whatever changes on the left side must balance on the right.',
      stepByStepBreakdown: isPhysics
        ? [
            '1. Split motion into independent Horizontal (constant velocity) and Vertical (gravity g = 9.8 m/s²) ledgers.',
            '2. Maximum horizontal range occurs at θ = 45° where sin(2θ) = 1 ⇒ R_max = u² / g.',
            '3. Complementary angles (θ and 90° − θ) always yield the exact same horizontal range.',
          ]
        : [
            '1. Anchor on the Pythagorean Unit Circle: sin²θ + cos²θ = 1.',
            '2. Divide by cos²θ to get 1 + tan²θ = sec²θ, or rearrange as (sec θ − tan θ)(sec θ + tan θ) = 1.',
            '3. Substitute θ = 45° or θ = 30° in algebraic NDA trigonometry questions to test options in 15 seconds.',
          ],
      ndaExamShortcut: isPhysics
        ? 'NDA Shortcut: If two launch angles add up to 90° (e.g. 30° and 60°), the ratio of their horizontal ranges is always 1:1.'
        : 'NDA Shortcut: If sec θ + tan θ = k, then sec θ − tan θ is immediately 1/k (no squaring needed!).',
    },
    diagramType: isPhysics ? 'projectile_arc' : 'unit_circle',
    diagramCaption: isPhysics
      ? 'Launch angle θ = 45° maximizes horizontal range R_max = u² / g'
      : 'Right-triangle projection inside the r = 1 unit circle',
    workedExample: isPhysics
      ? {
          problem:
            'NDA PYQ: A projectile is fired at 20 m/s at 45° (g = 10 m/s²). Find its maximum horizontal range.',
          solutionSteps: [
            '1. Use R_max = u² / g at θ = 45°.',
            '2. R_max = (20)² / 10 = 400 / 10 = 40 meters.',
          ],
        }
      : {
          problem:
            'NDA PYQ: If sec θ + tan θ = 4, what is the value of sec θ − tan θ?',
          solutionSteps: [
            '1. Recall the identity sec²θ − tan²θ = 1.',
            '2. Factor as (sec θ − tan θ)(sec θ + tan θ) = 1.',
            '3. Substitute sec θ + tan θ = 4 ⇒ sec θ − tan θ = 1/4 = 0.25.',
          ],
        },
    diagnosticQuestions: isPhysics
      ? [
          {
            id: `diag-phys-${activeSyl.id}-1`,
            question:
              'If a shell achieves the same horizontal range at 25° and angle α, what is α?',
            options: ['45°', '65°', '75°'],
            correctIndex: 1,
            subject: 'Physics' as Subject,
            topic: activeSyl.title,
            encouragingFeedback:
              'Spot on, Rishi! Complementary launch angles (90° − 25° = 65°) always produce equal horizontal range.',
            correctiveExplanation:
              'Remember: Horizontal range is identical for complementary angles θ and (90° − θ). Since 90° − 25° = 65°, the correct angle is 65°. I have logged this in your Mistake Vault for spaced revision.',
            rootCauseIfWrong: 'Formula Forgotten' as const,
          },
          {
            id: `diag-phys-${activeSyl.id}-2`,
            question:
              'At the highest point of a projectile trajectory (launched at angle θ), what is its vertical velocity component?',
            options: ['u · cos θ', 'Zero (0 m/s)', 'u · sin θ'],
            correctIndex: 1,
            subject: 'Physics' as Subject,
            topic: activeSyl.title,
            encouragingFeedback:
              'Exact! Vertical velocity momentarily becomes zero at the apex while horizontal velocity u·cosθ continues unchanged.',
            correctiveExplanation:
              'At the highest peak, the projectile stops rising before falling, so vertical velocity v_y = 0 m/s (only horizontal velocity u·cosθ remains). Logged to Mistake Vault.',
            rootCauseIfWrong: 'Conceptual Error' as const,
          },
        ]
      : [
          {
            id: `diag-math-${activeSyl.id}-1`,
            question:
              'Quick Check: If sec²θ − tan²θ = k for any acute angle θ, what is k?',
            options: ['0', '1', '2'],
            correctIndex: 1,
            subject: 'Mathematics' as Subject,
            topic: activeSyl.title,
            encouragingFeedback:
              'Bravo, Rishi! sec²θ − tan²θ = 1 is your fastest algebraic shortcut in NDA Maths.',
            correctiveExplanation:
              'Since 1 + tan²θ = sec²θ, subtracting tan²θ from both sides gives sec²θ − tan²θ = 1. I have saved this to your Mistake Vault and scheduled a quick revision.',
            rootCauseIfWrong: 'Formula Forgotten' as const,
          },
          {
            id: `diag-math-${activeSyl.id}-2`,
            question:
              'If sec θ + tan θ = 5, what is the value of (sec θ − tan θ)?',
            options: ['1/5', '5', '25'],
            correctIndex: 0,
            subject: 'Mathematics' as Subject,
            topic: activeSyl.title,
            encouragingFeedback:
              'Masterclass! Using (sec θ − tan θ)(sec θ + tan θ) = 1 gives 1/5 in 3 seconds.',
            correctiveExplanation:
              'Because (sec θ − tan θ)(sec θ + tan θ) = 1, when sec θ + tan θ = 5, its conjugate sec θ − tan θ is simply the reciprocal 1/5. Logged to your Mistake Vault.',
            rootCauseIfWrong: 'Formula Forgotten' as const,
          },
        ],
  };
}

/**
 * Evaluates a student's answer in Teaching Mode or Oral Viva Mode,
 * computes updated mastery & accuracy, and constructs a MistakeRecord if incorrect.
 */
export function evaluateTeachingAnswer(params: {
  lesson: StructuredTeachingLesson;
  questionIndex: number;
  selectedOptionIndex: number;
}): AnswerEvaluationResult {
  const { lesson, questionIndex, selectedOptionIndex } = params;
  const q = lesson.diagnosticQuestions[questionIndex] || lesson.diagnosticQuestions[0];

  const isCorrect = selectedOptionIndex === q.correctIndex;
  const selectedOptionText = q.options[selectedOptionIndex] || 'No Answer';
  const correctOptionText = q.options[q.correctIndex] || '';

  const currentAcc = lesson.studentAccuracyPercent || 65;
  const updatedAccuracy = isCorrect
    ? Math.min(100, Math.round(currentAcc + (100 - currentAcc) * 0.22))
    : Math.max(25, Math.round(currentAcc - 8));

  const updatedMasteryState: MasteryState =
    updatedAccuracy >= 85
      ? 'mastered'
      : updatedAccuracy >= 65
      ? 'practising'
      : 'needs_revision';

  if (isCorrect) {
    return {
      isCorrect: true,
      selectedOptionText,
      correctOptionText,
      spokenFeedback: q.encouragingFeedback,
      detailedExplanation: q.encouragingFeedback,
      updatedAccuracy,
      updatedMasteryState,
      mistakeRecordToLog: null,
      shouldScheduleRevision: false,
    };
  }

  return {
    isCorrect: false,
    selectedOptionText,
    correctOptionText,
    spokenFeedback: q.correctiveExplanation,
    detailedExplanation: q.correctiveExplanation,
    updatedAccuracy,
    updatedMasteryState,
    mistakeRecordToLog: {
      questionId: q.id,
      questionText: q.question,
      userAnswer: selectedOptionText,
      correctAnswer: correctOptionText,
      explanation: q.correctiveExplanation,
      rootCause: q.rootCauseIfWrong,
      subject: q.subject,
      topic: q.topic,
    },
    shouldScheduleRevision: true,
  };
}
