import {
  UserProfile,
  Task,
  SyllabusTopic,
  Question,
  MistakeRecord,
  FitnessLog,
  CreativeProject,
  PersonalMemory,
  ExamGoal,
  TargetExamRecord,
  WeakTopicRecord,
  RevisionScheduleItem,
  LearningMaterialDocument,
  HistoricalAssessmentResult,
  ConflictResolutionItem,
  Conversation,
  ConversationMessage,
  ApexSkinProfile,
  ApexRoutineStep,
  ApexSkinConcernRecord,
  ApexProductItem,
  ApexCalisthenicsLog,
  ApexSkillMilestone,
  ApexBodyMetric,
  IronMindSleepLog,
  IronMindHydrationLog,
  IronMindNutritionLog,
  IronMindEnergyCheckin,
  IronMindRecoveryLog,
  IronMindMoodLog,
  IronMindDailyHabit,
} from '../types';

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Rishi',
  callsign: 'Rishi',
  location: 'Rewa, Madhya Pradesh',
  targetExam: 'UPSC NDA & NA (I) 2027',
  examDate: '2027-04-11', // Official UPSC Annual Calendar date
  isOfficialDate: true,
  background: 'Commerce',
  language: 'Hinglish',
  morningPT: '05:00 - 08:00',
  libraryWindow: '09:00 - 14:00',
  familyWindow: '17:00 - 19:00',
  nightWindow: '20:30 - 23:00',
  theme: 'light',
  soundEnabled: true,
  hasCompletedOnboarding: true,
};

export const INITIAL_TASKS: Task[] = [
  {
    id: 't-1',
    title: 'Library: Trigonometric Ratios from Absolute First Principles',
    subject: 'Mathematics',
    durationMinutes: 75,
    priority: 'CRITICAL',
    completed: false,
    scheduledTime: '09:30 AM',
    date: new Date().toISOString().slice(0, 10),
  },
  {
    id: 't-2',
    title: 'GAT English: Spotting Errors (Subject-Verb & Prepositions)',
    subject: 'English',
    durationMinutes: 45,
    priority: 'HIGH',
    completed: false,
    scheduledTime: '11:45 AM',
    date: new Date().toISOString().slice(0, 10),
  },
  {
    id: 't-3',
    title: 'Night Desk: Modern History 1857-1947 Timeline + Mistake Review',
    subject: 'History & Polity',
    durationMinutes: 60,
    priority: 'HIGH',
    completed: false,
    scheduledTime: '08:45 PM',
    date: new Date().toISOString().slice(0, 10),
  },
];

export const INITIAL_SYLLABUS: SyllabusTopic[] = [
  // MATHEMATICS (Commerce Foundation First)
  {
    id: 'm-1',
    subject: 'Mathematics',
    title: 'Trigonometry: Right Triangles & Unit Circle Intuition',
    commercePrerequisite: 'Think of sin and cos as percentage shares of a financial triangle.',
    status: 'learning',
    accuracy: 72,
    timesPracticed: 3,
    keyConcepts: ['Sine/Cosine/Tangent ratios', 'Pythagorean Identity', 'Standard angles 0-90°'],
  },
  {
    id: 'm-2',
    subject: 'Mathematics',
    title: 'Quadratic Equations & Roots (Discriminant Method)',
    commercePrerequisite: 'Similar to finding the Break-Even Point where Total Revenue = Total Cost.',
    status: 'practising',
    accuracy: 85,
    timesPracticed: 5,
    keyConcepts: ['Discriminant D = b² - 4ac', 'Sum & Product of Roots', 'Nature of Roots'],
  },
  {
    id: 'm-3',
    subject: 'Mathematics',
    title: 'Matrices & Determinants (2x2 and 3x3)',
    commercePrerequisite: 'Identical to tabular ledgers and balance-sheet matrix arithmetic.',
    status: 'needs_revision',
    accuracy: 60,
    timesPracticed: 4,
    keyConcepts: ['Determinant evaluation', 'Adjoint & Inverse', "Cramer's Rule for equations"],
  },
  {
    id: 'm-4',
    subject: 'Mathematics',
    title: 'Sets, Relations and Venn Diagrams',
    commercePrerequisite: 'Market segmentation: overlapping customer segments (A ∩ B).',
    status: 'mastered',
    accuracy: 94,
    timesPracticed: 8,
    keyConcepts: ['Union & Intersection', 'Subsets', 'De Morgan laws'],
  },
  {
    id: 'm-5',
    subject: 'Mathematics',
    title: 'Differential Calculus: Limits, Continuity & First Derivatives',
    commercePrerequisite: 'Marginal Cost and Marginal Revenue: instantaneous rate of change in accounting.',
    status: 'learning',
    accuracy: 68,
    timesPracticed: 2,
    keyConcepts: ['Limits intuition', 'Standard derivatives', 'Maxima & Minima'],
  },
  {
    id: 'm-6',
    subject: 'Mathematics',
    title: 'Statistics & Probability: Mean, Variance & Independent Events',
    commercePrerequisite: 'Risk modeling, expected portfolio returns, and standard deviation in business statistics.',
    status: 'practising',
    accuracy: 88,
    timesPracticed: 6,
    keyConcepts: ['Standard Deviation', 'Conditional Probability', 'Bayes Theorem basics'],
  },

  // GAT (General Ability Test)
  {
    id: 'g-1',
    subject: 'English',
    title: 'Spotting Errors & Sentence Correction',
    commercePrerequisite: 'Audit mindset: checking every word against grammatical accounting rules.',
    status: 'practising',
    accuracy: 88,
    timesPracticed: 6,
    keyConcepts: ['Subject-Verb Agreement', 'Preposition Collocations', 'Tense Consistency'],
  },
  {
    id: 'g-2',
    subject: 'Physics',
    title: 'Newtonian Mechanics: Force, Momentum, Work & Gravitation',
    commercePrerequisite: 'Inertia = capital friction; Force = rate of momentum change; Work = productive capital deployment.',
    status: 'learning',
    accuracy: 76,
    timesPracticed: 4,
    keyConcepts: ['F = ma & Impulse', 'Conservation of Linear Momentum', 'Total Internal Reflection & Ohm Law'],
  },
  {
    id: 'g-2b',
    subject: 'Chemistry',
    title: 'Redox Reactions, Acids-Bases-Salts & Carbon Allotropes',
    commercePrerequisite: 'Redox = double-entry electron transfer; every electron lost (oxidation) is gained (reduction) by another.',
    status: 'learning',
    accuracy: 78,
    timesPracticed: 3,
    keyConcepts: ['OIL RIG (Oxidation-Reduction)', 'pH Scale & Industrial Salts', 'Diamond vs Graphite Hybridization'],
  },
  {
    id: 'g-2c',
    subject: 'Biology',
    title: 'Cell Biology: Organelles, Mitosis-Meiosis & Human/Plant Systems',
    commercePrerequisite: 'Cell = self-sustaining corporate enterprise (Nucleus = Boardroom, Mitochondria = Power Plant, Ribosomes = Factory Floor).',
    status: 'learning',
    accuracy: 84,
    timesPracticed: 4,
    keyConcepts: ['Mitochondria, Plastids & Lysosomes', 'Mitosis vs Meiosis Division', 'Xylem-Phloem & Essential Vitamins'],
  },
  {
    id: 'g-3',
    subject: 'History & Polity',
    title: 'Indian National Movement (1857 - 1947)',
    commercePrerequisite: 'Tracing sovereign independence like the restructuring of an enterprise.',
    status: 'practising',
    accuracy: 82,
    timesPracticed: 5,
    keyConcepts: ['1857 Revolt', 'INC Sessions & Moderates/Extremists', 'Gandhian Mass Movements'],
  },
  {
    id: 'g-4',
    subject: 'History & Polity',
    title: 'Constitution: Preamble, Fundamental Rights & Duties',
    commercePrerequisite: 'Articles of Association of the Indian Sovereign Republic.',
    status: 'mastered',
    accuracy: 92,
    timesPracticed: 7,
    keyConcepts: ['Articles 14-32', 'Writ Jurisdiction', 'Basic Structure Doctrine'],
  },
  {
    id: 'g-5',
    subject: 'Geography & Current Affairs',
    title: 'Physical Geography of India: Drainage Systems & Climate',
    commercePrerequisite: 'Resource supply chain mapping and river corridors.',
    status: 'learning',
    accuracy: 74,
    timesPracticed: 3,
    keyConcepts: ['Himalayan vs Peninsular Rivers', 'Monsoon Mechanism', 'Mountain Passes'],
  },
];

export const INITIAL_QUESTIONS: Question[] = [
  {
    id: 'q-101',
    subject: 'Mathematics',
    topic: 'Trigonometry',
    sourceBadge: 'Verified PYQ',
    text: 'If in a right-angled triangle ABC right angled at B, sin A = 3/5, what is the value of cos A + tan A?',
    options: ['31/20', '7/20', '16/15', '37/20'],
    correctIndex: 0,
    explanation: 'Since sin A = Perpendicular/Hypotenuse = 3/5, by Pythagoras: Base = √(5² - 3²) = 4. Hence cos A = Base/Hypotenuse = 4/5, tan A = Perpendicular/Base = 3/4. Sum = 4/5 + 3/4 = 16/20 + 15/20 = 31/20.',
    commerceAnalogy: 'Think of this as simple unit pricing: Hypotenuse is total capital (5 units), perpendicular asset is 3, residual base asset is 4.',
    difficulty: 'Foundation',
  },
  {
    id: 'q-102',
    subject: 'Mathematics',
    topic: 'Quadratic Equations',
    sourceBadge: 'Verified PYQ',
    text: 'If α and β are the roots of the equation x² - 7x + 12 = 0, find the value of (α² + β²).',
    options: ['25', '49', '37', '13'],
    correctIndex: 0,
    explanation: 'Sum of roots (α + β) = -(-7)/1 = 7. Product of roots (αβ) = 12/1 = 12. Using identity: α² + β² = (α + β)² - 2αβ = (7)² - 2(12) = 49 - 24 = 25.',
    commerceAnalogy: 'Like variance calculation: total variance is (sum squared) minus twice the interaction term.',
    difficulty: 'Moderate',
  },
  {
    id: 'q-103',
    subject: 'English',
    topic: 'Spotting Errors',
    sourceBadge: 'Verified PYQ',
    text: 'Identify the segment with error: "Neither the commanding officer (A) / nor his junior lieutenants (B) / was present on the parade ground (C) / No error (D)"',
    options: ['Part (A)', 'Part (B)', 'Part (C) - "was" should be "were"', 'Part (D) - No error'],
    correctIndex: 2,
    explanation: 'When subjects are connected by "Neither... nor", the verb agrees with the closer subject. The subject closest to the verb is plural ("his junior lieutenants"), so the verb must be plural "were", not "was".',
    commerceAnalogy: 'Proximity rule: the immediate creditor dictates the immediate currency obligation.',
    difficulty: 'Foundation',
  },
  {
    id: 'q-104',
    subject: 'History & Polity',
    topic: 'Indian Constitution',
    sourceBadge: 'Verified PYQ',
    text: 'Which Article of the Indian Constitution empowers the Supreme Court to issue writs for the enforcement of Fundamental Rights?',
    options: ['Article 32', 'Article 226', 'Article 14', 'Article 356'],
    correctIndex: 0,
    explanation: 'Article 32 is the Right to Constitutional Remedies, called the "Heart and Soul of the Constitution" by Dr. B.R. Ambedkar. (Note: Article 226 empowers High Courts).',
    commerceAnalogy: 'Article 32 is like the statutory right of appeal directly to the National Company Law Appellate Tribunal.',
    difficulty: 'Officer Standard',
  },
  {
    id: 'q-105',
    subject: 'Mathematics',
    topic: 'Matrices & Determinants',
    sourceBadge: 'Verified PYQ',
    text: 'If A is a square matrix of order 3 such that |A| = 4, what is the value of |adj A|?',
    options: ['16', '64', '12', '4'],
    correctIndex: 0,
    explanation: 'Formula: |adj A| = |A|ⁿ⁻¹. Here n = 3 and |A| = 4, so |adj A| = 4³⁻¹ = 4² = 16.',
    commerceAnalogy: 'Adjoint matrix scales as power (n-1) of baseline capital value.',
    difficulty: 'Officer Standard',
  },
  {
    id: 'q-106',
    subject: 'General Science',
    topic: 'Physics - Optics',
    sourceBadge: 'Verified PYQ',
    text: 'A person standing in front of a mirror finds his image erect and virtual, but of the same size. The mirror is:',
    options: ['Plane mirror', 'Concave mirror', 'Convex mirror', 'Cylindrical mirror'],
    correctIndex: 0,
    explanation: 'A plane mirror always produces a virtual, erect, and laterally inverted image of the same size as the object.',
    commerceAnalogy: 'Like a 1:1 parity exchange rate: face value equals exact redeemed value without discount or premium.',
    difficulty: 'Foundation',
  },
];

export const INITIAL_MISTAKES: MistakeRecord[] = [
  {
    id: 'mis-1',
    questionId: 'q-demo-1',
    questionText: 'Find the value of tan(45°) + cot(45°).',
    userAnswer: '1',
    correctAnswer: '2',
    explanation: 'tan(45°) = 1 and cot(45°) = 1. Therefore, tan(45°) + cot(45°) = 1 + 1 = 2.',
    rootCause: 'Calculation Slip',
    subject: 'Mathematics',
    topic: 'Trigonometry',
    dateLogged: '2026-10-16',
    nextReviewDate: new Date().toISOString().slice(0, 10),
    repetitions: 1,
    intervalDays: 1,
  },
];

export const INITIAL_FITNESS: FitnessLog[] = [
  {
    id: 'fit-1',
    date: '2026-10-17',
    type: 'Run',
    distanceKm: 3.5,
    durationMinutes: 18,
    paceMinPerKm: '5:08',
    fatigueRating: 2,
    groundConditions: 'Rewa Police Grounds (Firm clay track)',
    notes: 'Good rhythm. Leg turnover steady. Breathing through nose for first 2 km.',
  },
  {
    id: 'fit-2',
    date: '2026-10-18',
    type: 'Calisthenics',
    durationMinutes: 40,
    pushups: 42,
    pullups: 10,
    situps: 45,
    fatigueRating: 3,
    groundConditions: 'Home open terrace',
    notes: 'Max pushup set: 28 unbroken. Dead-hang pullups: 10 clean chest-to-bar.',
  },
];

export const INITIAL_PROJECTS: CreativeProject[] = [
  {
    id: 'cr-1',
    title: 'Rewa Fort Sunrise — Golden Hour Cine Reel',
    hook: 'Micro-lens close-up of dewdrop on fort sandstone; snap zoom out as morning light hits.',
    visualOutline: 'Shot 1: 50mm f/1.8 stone texture (0-2s) | Shot 2: 24mm low-angle tracking footsteps (2-5s) | Shot 3: Sunbeam flare across ramparts (5-8s)',
    focalLength: '35mm & 50mm prime look',
    cameraMovement: 'Slow push-in gimbal + speed ramp whip cut',
    colorGradeNotes: 'Kodak 2383 warm film print LUT, deep shadows (+12 cyan in shadows, warm golden amber highlights).',
    status: 'Storyboarding',
    createdAt: '2026-10-15',
  },
];

export const INITIAL_MEMORIES: PersonalMemory[] = [
  {
    id: 'mem_pref_direct',
    category: 'communication_style',
    title: 'Direct, Factual Communication',
    content: 'Direct, concise, factual communication. Challenge weak assumptions; no empty praise or superficial agreement.',
    source: 'officer_os_nda_migration_v1.json / Profile',
    createdAt: '2026-10-22T10:54:00Z',
    updatedAt: '2026-10-22T10:54:00Z',
    enabled: true,
  },
  {
    id: 'mem_pref_english',
    category: 'communication_style',
    title: 'English Coaching & Grammar Scoring',
    content: 'When user writes in English, show corrected sentence first, approximate accuracy %, and subtle coaching feedback card, then answer.',
    source: 'officer_os_nda_migration_v1.json / Profile',
    createdAt: '2026-10-22T10:54:00Z',
    updatedAt: '2026-10-22T10:54:00Z',
    enabled: true,
  },
  {
    id: 'mem_pref_commerce',
    category: 'study_preferences',
    title: 'Commerce Grounding for Higher Mathematics',
    content: 'MP Board Class 12 Commerce background. Always anchor calculus, algebra, and physics to intuitive business/balance sheet parallels before formulas.',
    source: 'officer_os_nda_migration_v1.json / Education',
    createdAt: '2026-10-22T10:54:00Z',
    updatedAt: '2026-10-22T10:54:00Z',
    enabled: true,
  },
  {
    id: 'mem_goal_nda_primary',
    category: 'long_term_goals',
    title: 'Primary Goal: UPSC NDA & NA (I) 2027',
    content: 'Qualify NDA 1 2027 (Air Force / Army) with a 450+ written score. Target exam date April 11, 2027 (Official UPSC Calendar).',
    source: 'officer_os_nda_migration_v1.json / Goals',
    createdAt: '2026-10-22T10:54:00Z',
    updatedAt: '2026-10-22T10:54:00Z',
    enabled: true,
  },
  {
    id: 'mem_academy_rewa',
    category: 'ongoing_projects',
    title: 'Lakshyaveer Defence Preparatory Academy',
    content: 'Joined physical and written prep at Lakshyaveer Academy, Rewa MP on 2026-10-13.',
    source: 'officer_os_nda_migration_v1.json / Academy',
    createdAt: '2026-10-22T10:54:00Z',
    updatedAt: '2026-10-22T10:54:00Z',
    enabled: true,
  },
  {
    id: 'mem_routine_timing',
    category: 'commitments_deadlines',
    title: 'Daily Ground Routine — Rewa MP',
    content: 'Morning PT: 05:00-08:00 | Library Session: 09:00-14:00 | Family Support: 17:00-19:00 | Night Desk: 20:30-23:00.',
    source: 'officer_os_nda_migration_v1.json / Study Plans',
    createdAt: '2026-10-22T10:54:00Z',
    updatedAt: '2026-10-22T10:54:00Z',
    enabled: true,
  },
  {
    id: 'mem_vayu_lesson',
    category: 'approved_facts',
    title: 'Historical Lesson: Agniveer Vayu Negative Marking',
    content: 'Agniveer Vayu mock resulted in 0.0 net score due to blind negative deductions (20 wrong English, 11 wrong RAGA). Accuracy discipline is mandatory.',
    source: 'officer_os_nda_migration_v1.json / Assessment Results',
    createdAt: '2026-10-22T10:54:00Z',
    updatedAt: '2026-10-22T10:54:00Z',
    enabled: true,
  },
];

export const INITIAL_GOALS: ExamGoal[] = [
  {
    id: 'goal_nda_i_2027',
    type: 'career_exam_goal',
    title: 'Qualify NDA I 2027',
    priority: 'primary',
    status: 'Active Priority',
    successCriteria: ['Qualify written exam (450+ marks target)', 'SSB preparation & Physical Readiness'],
  },
  {
    id: 'goal_secondary_exams',
    type: 'career_exam_goal',
    title: 'Secondary Defence Exams Readiness',
    priority: 'secondary',
    status: 'User-Reported',
    exams: ['SSC GD 2027', 'Agniveer Vayu intake 02/2027', 'Army Agniveer GD', 'Army Agniveer Clerk'],
  },
  {
    id: 'goal_english',
    type: 'learning_goal',
    title: 'Master NDA English & Vocabulary',
    priority: 'ongoing',
    status: 'Active Daily Drill',
  },
  {
    id: 'goal_physical',
    type: 'fitness_goal',
    title: 'Defence Physical Standards & 5km Run',
    priority: 'ongoing',
    status: 'Active Morning PT',
  },
];

export const INITIAL_TARGET_EXAMS: TargetExamRecord[] = [
  {
    id: 'exam_nda_i_2027',
    title: 'NDA & NA Examination (I) 2027',
    status: 'Active Target',
    date: '2027-04-11',
    dateStatus: 'Official UPSC Calendar Date',
    subjects: ['Mathematics (300 marks)', 'General Ability Test GAT (600 marks)'],
    verificationStatus: 'Verified Official Date',
  },
  {
    id: 'exam_vayu_022027',
    title: 'Agniveer Vayu intake 02/2027',
    status: 'Secondary Target',
    date: null,
    dateStatus: 'Pending Notification',
    subjects: ['English', 'RAGA (Reasoning & General Awareness)'],
    verificationStatus: 'User-Reported',
  },
  {
    id: 'exam_ssc_gd_2027',
    title: 'SSC Constable GD 2027',
    status: 'Secondary Target',
    date: null,
    dateStatus: 'Estimated late 2026 / early 2027',
    verificationStatus: 'User-Reported',
  },
];

export const INITIAL_WEAK_TOPICS: WeakTopicRecord[] = [
  {
    id: 'weak_maths',
    title: 'Mathematics Foundations (Class 11/12 Core)',
    subjectId: 'Mathematics',
    evidence: 'MP Board Commerce stream student. Core algebra and trigonometry need rigorous intuitive foundations.',
    severity: 'high',
    attemptsCompleted: 4,
    accuracy: 62,
    recurringMistakes: ['Sign slips in quadratics', 'Misidentifying domain/range'],
    recommendedNextRevision: 'Today',
  },
  {
    id: 'weak_logs',
    title: 'Logarithms & Base Transformations',
    subjectId: 'Mathematics',
    evidence: 'Academy class finished the chapter, but user needs basic intuitive practice.',
    severity: 'high',
    attemptsCompleted: 2,
    accuracy: 55,
    recurringMistakes: ['Base change theorem application', 'Log of negative arguments misconception'],
    recommendedNextRevision: 'Today',
  },
  {
    id: 'weak_sets',
    title: 'Sets, Subsets & Cartesian Products',
    subjectId: 'Mathematics',
    evidence: 'Academy class nearly finished topic; mastery unconfirmed by formal testing.',
    severity: 'high',
    attemptsCompleted: 3,
    accuracy: 68,
    recurringMistakes: ['Cartesian product element count', 'De Morgan law inversion'],
    recommendedNextRevision: 'Tomorrow',
  },
];

export const INITIAL_REVISION_ITEMS: RevisionScheduleItem[] = [
  {
    id: 'rev_logs_1',
    title: 'Relearn Logarithms from First Principles',
    topicId: 'weak_logs',
    status: 'needed',
    scheduledDate: new Date().toISOString().slice(0, 10),
    reason: 'Academy rushed topic; require fundamental base change proofs',
    intervalDays: 1,
  },
  {
    id: 'rev_sets_1',
    title: 'Verify Sets & Venn Diagrams with 10 PYQ Drills',
    topicId: 'weak_sets',
    status: 'needed',
    scheduledDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    reason: 'Do not infer mastery from attendance; check demonstrated accuracy',
    intervalDays: 2,
  },
];

export const INITIAL_LEARNING_MATERIALS: LearningMaterialDocument[] = [
  {
    id: 'mat_gat_150q',
    title: 'GAT Mock 150Q Answer Key',
    filename: 'GAT_Mock_150Q_Answer_Key (1).pdf',
    format: 'application/pdf',
    contentInExport: false,
    status: 'awaiting_upload',
    notes: 'Reference answer key for 150 GAT questions (English, Polity, Bio). Full PDF not in JSON.',
  },
  {
    id: 'mat_biomolecules',
    title: 'Biomolecules Reference Notes',
    filename: 'Biomolecules.pdf',
    format: 'application/pdf',
    contentInExport: false,
    status: 'awaiting_upload',
    notes: 'General Science / Biology revision module.',
  },
  {
    id: 'mat_cell_ch1',
    title: 'Biology Chapter 1: The Cell',
    filename: 'Biology_Ch1_The_Cell_261008_171015.pdf',
    format: 'application/pdf',
    contentInExport: false,
    status: 'awaiting_upload',
    notes: 'Cell organelles, plant vs animal cells, mitosis/meiosis.',
  },
  {
    id: 'mat_polity_part1',
    title: 'Polity Part 1: Constitutional Framework',
    filename: 'Polity Part 1.pdf',
    format: 'application/pdf',
    contentInExport: false,
    status: 'awaiting_upload',
    notes: 'Preamble, Fundamental Rights, Articles 12-35.',
  },
  {
    id: 'mat_bio_cdsnda',
    title: 'Biology for CDS / NDA Comprehensive',
    filename: 'Biology for CDSNDA_260812_124430.pdf',
    format: 'application/pdf',
    contentInExport: false,
    status: 'awaiting_upload',
    notes: 'Human physiology, plant biology, disease pathology.',
  },
  {
    id: 'mat_bio_ch2',
    title: 'Biology Chapter 2: Plant Physiology & Tissues',
    filename: 'Biology_Ch2_261008_170724.pdf',
    format: 'application/pdf',
    contentInExport: false,
    status: 'awaiting_upload',
    notes: 'Photosynthesis, xylem/phloem transport, plant hormones.',
  },
  {
    id: 'mat_chem_nda',
    title: 'Chemistry for NDA & NA Master Notes',
    filename: 'Chemistry for NDA NA_260812_123843.pdf',
    format: 'application/pdf',
    contentInExport: false,
    status: 'awaiting_upload',
    notes: 'Acids, bases, oxidation-reduction, physical vs chemical change.',
  },
  {
    id: 'mat_chem_ch1',
    title: 'Chemistry Chapter 1: Matter & Atomic Structure',
    filename: 'Chemistry_Ch1_261008_171413.pdf',
    format: 'application/pdf',
    contentInExport: false,
    status: 'awaiting_upload',
    notes: "Bohr's model, isotopes, Dalton's atomic theory, valency.",
  },
  {
    id: 'mat_sets_theory',
    title: 'NDA Mathematics: Sets Theory & Operations',
    filename: 'NDA_Maths_Sets_Theory.pdf',
    format: 'application/pdf',
    contentInExport: false,
    status: 'awaiting_upload',
    notes: 'Venn diagrams, power sets, Cartesian products, relation equivalence.',
  },
  {
    id: 'mat_logarithms_pyq',
    title: 'Logarithms 10-Year PYQ Compendium',
    filename: 'Logarithms_10Y_PYQ.pdf',
    format: 'application/pdf',
    contentInExport: false,
    status: 'awaiting_upload',
    notes: 'Previous year NDA questions from 2014-2024 with step-by-step proofs.',
  },
];

export const INITIAL_HISTORICAL_ASSESSMENTS: HistoricalAssessmentResult[] = [
  {
    id: 'assessment_vayu_reported',
    type: 'assessment_result',
    title: 'Agniveer Vayu Phase-I Reported Answer Key',
    date: '2026-09-21',
    verificationStatus: 'User-Reported (Unverified)',
    scores: {
      English: { total_questions: 20, correct: 0, wrong: 20 },
      RAGA: { total_questions: 30, correct: 0, wrong: 11, unattempted: 19 },
      overall: { total_questions: 50, correct: 0, wrong: 31, unattempted: 19, net_score: 0.0 },
    },
    notes: 'Catastrophic penalty from negative marking. Emphasizes strict accuracy over wild guesswork.',
  },
  {
    id: 'assessment_gat_key',
    type: 'assessment_material',
    title: 'GAT-MOCK-B 150Q Answer Key Scheme',
    date: null,
    verificationStatus: 'Reference Key (Not a Candidate Score)',
    notes: '150 questions: English (50), Polity (45), Biology (55). Scheme: +4 marks, -1.33 deduction.',
  },
];

export const INITIAL_CONFLICTS: ConflictResolutionItem[] = [
  {
    id: 'conflict_dob',
    title: 'Date of Birth Inconsistency (2008-08-08 vs 2008-08-07)',
    details: 'Profile states 2008-08-08 (Age 18), but an early note cited 2008-08-07. Used 2008-08-08 as current default.',
    resolved: false,
    resolutionChoice: '2008-08-08',
  },
  {
    id: 'conflict_nda_target',
    title: 'NDA Target Exam Date Formulation',
    details: 'Target noted as NDA 1 2027 (Official April 11, 2027) vs earlier colloquial 2026 attempt notes.',
    resolved: true,
    resolutionChoice: 'UPSC NDA & NA (I) 2027 (April 11, 2027)',
  },
  {
    id: 'conflict_stream',
    title: 'Education Status Confirmation',
    details: 'MP Board Class 12 Commerce stream. Need to confirm if board exams are completed or appearing in 2027.',
    resolved: false,
  },
  {
    id: 'conflict_missing_pdfs',
    title: '10 Missing Uploaded PDFs Content',
    details: 'Eight uploaded PDFs and two study modules have filenames recorded, but raw PDF contents were not exported.',
    resolved: false,
    resolutionChoice: 'Tracked as "Awaiting file upload" in Study Library',
  },
];

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv_session_1',
    title: 'Tactical Sync & NDA I 2027 Strategy',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    mode: 'free_time',
    messageCount: 1,
  },
];

export const INITIAL_CONVERSATION_MESSAGES: Record<string, ConversationMessage[]> = {
  conv_session_1: [
    {
      id: 'msg_welcome',
      conversationId: 'conv_session_1',
      role: 'assistant',
      content: `Hello, Rishi. EDITH here. Systems are online. What are we working on today?`,
      createdAt: new Date().toISOString(),
      status: 'received',
    },
  ],
};

// Web Audio synthesizer for tactile sound feedback (no external assets needed)
class SoundEngine {
  private ctx: AudioContext | null = null;
  private activeOscillators: Set<OscillatorNode> = new Set();
  public enabled: boolean = true;

  private init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setEnabled(val: boolean) {
    this.enabled = val;
    if (!val) {
      this.stopAll();
    }
  }

  stopAll() {
    try {
      this.activeOscillators.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {}
      });
      this.activeOscillators.clear();
    } catch {}
  }

  playClick() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const duration = 0.035;
      const stopTime = now + duration;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      this.activeOscillators.add(osc);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(650, now);
      osc.frequency.exponentialRampToValueAtTime(180, stopTime);

      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, stopTime - 0.005);
      gain.gain.linearRampToValueAtTime(0, stopTime);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.onended = () => {
        try {
          osc.disconnect();
          gain.disconnect();
          this.activeOscillators.delete(osc);
        } catch {}
      };

      osc.start(now);
      osc.stop(stopTime);
    } catch {
      // Audio autoplay policy handled silently
    }
  }

  playCompleteChime() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      const baseTime = this.ctx.currentTime;

      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        this.activeOscillators.add(osc);

        const startTime = baseTime + idx * 0.08;
        const noteDuration = 0.22;
        const endTime = startTime + noteDuration;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.06, startTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, endTime - 0.02);
        gain.gain.linearRampToValueAtTime(0, endTime);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);

        osc.onended = () => {
          try {
            osc.disconnect();
            gain.disconnect();
            this.activeOscillators.delete(osc);
          } catch {}
        };

        osc.start(startTime);
        osc.stop(endTime); // Explicit stop ensures oscillator ceases playing completely!
      });
    } catch {
      // Audio playback handled silently
    }
  }

  playSuccess() {
    this.playCompleteChime();
  }
}

export const sounds = new SoundEngine();

// ----------------------------------------------------------------------------
// INITIAL SEED DATA: OPERATION APEX (SKINCARE & CALISTHENICS)
// ----------------------------------------------------------------------------
export const INITIAL_APEX_SKIN_PROFILE: ApexSkinProfile = {
  skinType: 'combination',
  primaryConcerns: [
    'Outdoor UV radiation & sweat during 05:00-08:00 morning PT',
    'Dust/pollution barrier protection in Rewa',
    'Post-shave irritation & razor burn prevention',
  ],
  hydrationTargetMl: 3200,
  sunProtectionDaily: true,
  notes: 'Priority: Gentle pH-balanced cleansing post-run, broad spectrum SPF 50+, ceramide barrier recovery at night desk.',
};

export const INITIAL_APEX_ROUTINE_STEPS: ApexRoutineStep[] = [
  {
    id: 'step-am-1',
    title: 'Gentle pH-Balanced Cleanse',
    timeOfDay: 'morning',
    category: 'cleanse',
    purpose: 'Wash sweat, oil, and dust after 05:00-08:00 AM ground PT',
    completed: true,
  },
  {
    id: 'step-am-2',
    title: 'Hydrating Essence / Niacinamide',
    timeOfDay: 'morning',
    category: 'hydrate',
    purpose: 'Soothe redness, regulate sebum, protect skin barrier',
    completed: true,
  },
  {
    id: 'step-am-3',
    title: 'Lightweight Gel Moisturizer',
    timeOfDay: 'morning',
    category: 'moisturize',
    purpose: 'Lock in moisture without heavy occlusive feel in warm weather',
    completed: false,
  },
  {
    id: 'step-am-4',
    title: 'Broad-Spectrum Matte Sunscreen SPF 50+ PA++++',
    timeOfDay: 'morning',
    category: 'protect',
    purpose: 'Critical defence against UV damage before leaving for library',
    completed: false,
  },
  {
    id: 'step-pm-1',
    title: 'Thorough Evening Cleanser',
    timeOfDay: 'evening',
    category: 'cleanse',
    purpose: 'Remove daily sunscreen, library dust, and environmental grime',
    completed: false,
  },
  {
    id: 'step-pm-2',
    title: 'Targeted Barrier Recovery Serum / BHA 2% (2x/wk)',
    timeOfDay: 'evening',
    category: 'treat',
    purpose: 'Unclog pores and speed cellular turnover without stripping',
    completed: false,
  },
  {
    id: 'step-pm-3',
    title: 'Deep Ceramide Barrier Cream',
    timeOfDay: 'evening',
    category: 'moisturize',
    purpose: 'Overnight lipid repair and moisture seal while sleeping',
    completed: false,
  },
];

export const INITIAL_APEX_PRODUCTS: ApexProductItem[] = [
  {
    id: 'prod-1',
    name: 'Gentle Foaming Cleanser',
    brand: 'Minimalist',
    activeIngredient: 'Oat Extract + Amino Acids (pH 5.5)',
    purpose: 'Daily non-stripping facial wash post-workout',
    toleratedWell: true,
    notes: 'Zero stinging, leaves skin calm after heavy sweating.',
  },
  {
    id: 'prod-2',
    name: 'Matte Finish Sunscreen Fluid SPF 50',
    brand: 'Re\'equil',
    activeIngredient: 'Octinoxate, Titanium Dioxide, Zinc Oxide',
    purpose: 'Non-greasy UV barrier for library and ground commutes',
    toleratedWell: true,
    notes: 'No white cast, sweat resistant.',
  },
  {
    id: 'prod-3',
    name: 'Ceramides 0.3% + Bisabolol Cream',
    brand: 'Minimalist',
    activeIngredient: 'Ceramide NP, AP, EOP + Asiaticoside',
    purpose: 'Nighttime epidermal recovery',
    toleratedWell: true,
    notes: 'Calms redness and strengthens moisture barrier.',
  },
];

export const INITIAL_APEX_SKIN_CONCERNS: ApexSkinConcernRecord[] = [
  {
    id: 'con-1',
    date: '2026-10-22',
    concern: 'Forehead mild redness post-interval sprint',
    severity: 'mild',
    notes: 'Observed after intense sun exposure without cap. Rinsed with cool water; resolved in 40 minutes.',
    triggerObserved: 'Direct sun exposure at 07:30 AM without hat.',
  },
];

export const INITIAL_APEX_CALISTHENICS_LOGS: ApexCalisthenicsLog[] = [
  {
    id: 'cal-log-1',
    date: '2026-10-23',
    workoutType: 'push',
    title: 'Upper Body Calisthenics Volume A',
    durationMinutes: 45,
    perceivedExertion: 4,
    exercises: [
      { name: 'Standard Push-ups', sets: 4, reps: 25, restSeconds: 60, notes: 'Chest to deck, locked elbows' },
      { name: 'Parallel Bar Dips', sets: 4, reps: 12, restSeconds: 90, notes: 'Full 90-degree depth' },
      { name: 'Diamond Push-ups', sets: 3, reps: 15, restSeconds: 60, notes: 'Triceps burnout finish' },
      { name: 'Pike Push-ups', sets: 3, reps: 10, restSeconds: 75, notes: 'Elevated feet on bench' },
    ],
    recoveryNotes: 'Chest and shoulders felt energetic. Scheduled rest before heavy library block.',
  },
  {
    id: 'cal-log-2',
    date: '2026-10-21',
    workoutType: 'pull',
    title: 'Pull-up & Back Density Block',
    durationMinutes: 40,
    perceivedExertion: 4,
    exercises: [
      { name: 'Dead Hang Active Grip', sets: 3, reps: 60, restSeconds: 60, notes: 'Seconds held per set' },
      { name: 'Dead-Stop Pull-ups', sets: 5, reps: 7, restSeconds: 90, notes: 'No kipping, chin clearly over bar' },
      { name: 'Scapular Pulls', sets: 3, reps: 12, restSeconds: 60, notes: 'Controlled retraction' },
      { name: 'Hanging Leg Raises', sets: 3, reps: 12, restSeconds: 60, notes: 'Toes to parallel' },
    ],
    recoveryNotes: 'Forearm pump high. Lats engaged properly.',
  },
];

export const INITIAL_APEX_MILESTONES: ApexSkillMilestone[] = [
  {
    id: 'm-1',
    title: 'Military Push-ups in Single Set',
    category: 'push',
    currentLevel: 'Advanced Foundation',
    targetLevel: 'NDA Officer Standard',
    currentReps: 35,
    targetReps: 50,
    achieved: false,
  },
  {
    id: 'm-2',
    title: 'Strict Dead-Hang Pull-ups',
    category: 'pull',
    currentLevel: 'Intermediary',
    targetLevel: 'NDA Officer Standard',
    currentReps: 8,
    targetReps: 15,
    achieved: false,
  },
  {
    id: 'm-3',
    title: 'Parallel Bar Dips',
    category: 'push',
    currentLevel: 'Solid',
    targetLevel: 'Mastery',
    currentReps: 14,
    targetReps: 25,
    achieved: false,
  },
  {
    id: 'm-4',
    title: 'Hollow Body Hold',
    category: 'legs_core',
    currentLevel: '45 seconds',
    targetLevel: '90 seconds',
    currentReps: 45,
    targetReps: 90,
    achieved: false,
  },
  {
    id: 'm-5',
    title: 'Tuck L-Sit on Parallettes',
    category: 'skill',
    currentLevel: '12 seconds',
    targetLevel: '30 seconds',
    currentReps: 12,
    targetReps: 30,
    achieved: false,
  },
];

export const INITIAL_APEX_BODY_METRICS: ApexBodyMetric[] = [
  {
    id: 'bm-1',
    date: '2026-10-20',
    weightKg: 68.4,
    waistCm: 76.5,
    chestCm: 98.0,
    notes: 'Good muscle tone, morning fasting weigh-in.',
  },
];

// ----------------------------------------------------------------------------
// INITIAL SEED DATA: OPERATION IRON MIND (CALM HEALTH & RECOVERY)
// ----------------------------------------------------------------------------
export const INITIAL_IRON_MIND_SLEEP: IronMindSleepLog[] = [
  {
    id: 'slp-1',
    date: '2026-10-24',
    hoursSlept: 7.5,
    bedTime: '23:00',
    wakeTime: '06:30',
    qualityRating: 4,
    restfulness: 'well_rested',
    notes: 'Deep uninterrupted sleep. Woke up without grogginess before morning session.',
  },
  {
    id: 'slp-2',
    date: '2026-10-23',
    hoursSlept: 7.0,
    bedTime: '23:15',
    wakeTime: '06:15',
    qualityRating: 4,
    restfulness: 'well_rested',
    notes: 'Read for 20 minutes before sleeping. Zero screen in bed.',
  },
];

export const INITIAL_IRON_MIND_HYDRATION: IronMindHydrationLog = {
  id: 'hyd-today',
  date: new Date().toISOString().slice(0, 10),
  amountMl: 2250,
  targetMl: 3200,
  glassesCount: 9,
};

export const INITIAL_IRON_MIND_NUTRITION: IronMindNutritionLog[] = [
  {
    id: 'nut-1',
    date: '2026-10-24',
    mealType: 'breakfast',
    description: '4 boiled eggs, 2 rotis with dal, 1 banana, water with lemon',
    proteinGramsEstimate: 32,
    caloriesEstimate: 540,
    cleanEatingRating: 5,
  },
  {
    id: 'nut-2',
    date: '2026-10-24',
    mealType: 'lunch',
    description: 'Rice, curd (dahi), paneer bhurji, mixed cucumber-tomato salad',
    proteinGramsEstimate: 35,
    caloriesEstimate: 680,
    cleanEatingRating: 5,
  },
];

export const INITIAL_IRON_MIND_ENERGY: IronMindEnergyCheckin[] = [
  {
    id: 'nrg-1',
    timestamp: '2026-10-24T08:30:00Z',
    period: 'morning',
    energyLevel: 5,
    mentalClarity: 5,
    notes: 'Post-PT shower and breakfast left head clear for trigonometry.',
  },
  {
    id: 'nrg-2',
    timestamp: '2026-10-24T14:30:00Z',
    period: 'afternoon',
    energyLevel: 4,
    mentalClarity: 4,
    notes: 'Steady focus sustained throughout library study block.',
  },
];

export const INITIAL_IRON_MIND_RECOVERY: IronMindRecoveryLog[] = [
  {
    id: 'rec-1',
    date: '2026-10-24',
    overallScore: 4,
    soreMuscles: ['Deltoids (mild)', 'Calves (light)'],
    fatigueRating: 2,
    notes: 'Legs recovered after yesterday sprint drills. Foam rolled calves.',
  },
];

export const INITIAL_IRON_MIND_MOOD: IronMindMoodLog[] = [
  {
    id: 'mood-1',
    timestamp: '2026-10-24T09:15:00Z',
    moodState: 'focused',
    stressLevel: 2,
    journalText: 'Approaching NDA prep as daily craftsmanship. Controlled, disciplined rhythm.',
  },
];

export const INITIAL_IRON_MIND_HABITS: IronMindDailyHabit[] = [
  {
    id: 'hab-1',
    title: 'Natural Morning Sunlight Exposure (15 mins)',
    category: 'sunlight',
    time: '06:45 AM',
    completed: true,
  },
  {
    id: 'hab-2',
    title: '5-Minute Box Breathing / Pranayama Reset',
    category: 'breathwork',
    time: '08:45 AM',
    completed: true,
  },
  {
    id: 'hab-3',
    title: 'Post-Run Cold Water Face Rinse',
    category: 'cold_rinse',
    time: '08:00 AM',
    completed: true,
  },
  {
    id: 'hab-4',
    title: 'Hip Flexor & Shoulder Mobility Drill',
    category: 'mobility',
    time: '16:30 PM',
    completed: false,
  },
  {
    id: 'hab-5',
    title: 'Digital Sunset (No phone screen 30m before bed)',
    category: 'digital_sunset',
    time: '22:30 PM',
    completed: false,
  },
];
