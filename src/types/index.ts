export type ViewTab = 
  | 'mission_control' 
  | 'ai_academy' 
  | 'practice_lab' 
  | 'study_planner' 
  | 'fitness_tracker' 
  | 'revision_vault' 
  | 'official_hq' 
  | 'creative_studio' 
  | 'settings'
  | 'operation_apex'
  | 'operation_iron_mind';

export type Subject =
  | 'Mathematics'
  | 'Physics'
  | 'Chemistry'
  | 'Biology'
  | 'English'
  | 'General Science'
  | 'History & Polity'
  | 'Geography & Current Affairs';

export type MasteryState = 'not_started' | 'learning' | 'practising' | 'needs_revision' | 'mastered';

export type EdithMode = 'free_time' | 'study_mode' | 'urgent';

export interface EdithChatMessage {
  id: string;
  sender: 'edith' | 'rishi';
  text: string;
  timestamp: string;
  mode?: EdithMode;
  showPortrait?: boolean;
}

export interface Task {
  id: string;
  title: string;
  subject: Subject;
  durationMinutes: number;
  priority: 'CRITICAL' | 'HIGH' | 'ROUTINE';
  completed: boolean;
  scheduledTime: string;
  date: string;
}

export interface SyllabusTopic {
  id: string;
  subject: Subject;
  title: string;
  commercePrerequisite: string; // Tailored specifically for Commerce background
  status: MasteryState;
  accuracy: number;
  timesPracticed: number;
  lastReviewed?: string;
  keyConcepts: string[];
}

export interface Question {
  id: string;
  subject: Subject;
  topic: string;
  sourceBadge: 'Verified PYQ' | 'User-Imported' | 'AI Practice';
  text: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  commerceAnalogy: string;
  difficulty: 'Foundation' | 'Moderate' | 'Officer Standard';
}

export interface MistakeRecord {
  id: string;
  questionId: string;
  questionText: string;
  userAnswer: string;
  correctAnswer: string;
  explanation: string;
  rootCause: 'Conceptual Error' | 'Calculation Slip' | 'Misread Question' | 'Formula Forgotten' | 'Time Panic';
  subject: Subject;
  topic: string;
  dateLogged: string;
  nextReviewDate: string;
  repetitions: number;
  intervalDays: number;
}

export interface FitnessLog {
  id: string;
  date: string;
  type: 'Run' | 'Calisthenics' | 'Cross-Training' | 'Active Recovery';
  distanceKm?: number;
  durationMinutes: number;
  paceMinPerKm?: string;
  pushups?: number;
  pullups?: number;
  situps?: number;
  fatigueRating: 1 | 2 | 3 | 4 | 5; // 1 = Fresh, 5 = Exhausted
  groundConditions: string;
  notes: string;
}

export interface CreativeProject {
  id: string;
  title: string;
  hook: string;
  visualOutline: string;
  focalLength: string;
  cameraMovement: string;
  colorGradeNotes: string;
  status: 'Idea' | 'Storyboarding' | 'Shot' | 'Color Graded' | 'Exported';
  createdAt: string;
}

export interface DistractionLog {
  id: string;
  trigger: string;
  durationMinutes: number;
  timestamp: string;
}

export interface UserProfile {
  name: string;
  callsign: string;
  location: string;
  targetExam: string;
  examDate: string; // YYYY-MM-DD
  isOfficialDate: boolean;
  background: 'Commerce' | 'Science' | 'Arts';
  language: 'English' | 'Hinglish';
  morningPT: string;
  libraryWindow: string;
  familyWindow: string;
  nightWindow: string;
  theme: 'dark' | 'light' | 'cockpit_red';
  soundEnabled?: boolean;
  hasCompletedOnboarding: boolean;
}

export interface ExamResult {
  correct: number;
  incorrect: number;
  unattempted: number;
  netScore: number;
  maxScore: number;
  accuracy: number;
  negativeDeduction: number;
}

// ----------------------------------------------------------------------------
// PHASE 2: PERSISTENT CONVERSATION HISTORY & MESSAGES
// ----------------------------------------------------------------------------
export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  mode: EdithMode;
  messageCount: number;
}

export interface ConversationMessage {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  status: 'sent' | 'received' | 'streaming' | 'cancelled' | 'error';
  attachmentReferences?: string[];
  attachments?: Array<{
    id: string;
    name: string;
    mimeType: string;
    sizeBytes: number;
    kind: 'image' | 'text' | 'pdf' | 'code';
    previewSnippet?: string;
    dataUrl?: string;
  }>;
  citations?: Array<{
    title: string;
    uri: string;
    domain: string;
    snippet?: string;
  }>;
  telemetry?: {
    firstTokenMs?: number;
    totalMs?: number;
    model?: string;
    toolsUsed: string[];
    source: 'gemini' | 'fallback';
  };
  errorInfo?: {
    category: string;
    title: string;
    message: string;
    retryable: boolean;
  };
  englishCorrection?: {
    original: string;
    corrected: string;
    accuracyPercent: number;
    explanation?: string;
  };
}

// ----------------------------------------------------------------------------
// PHASE 2: EDITABLE PERSONAL MEMORY
// ----------------------------------------------------------------------------
export type MemoryCategory =
  | 'user_preferences'
  | 'communication_style'
  | 'long_term_goals'
  | 'ongoing_projects'
  | 'study_preferences'
  | 'commitments_deadlines'
  | 'approved_facts';

export interface PersonalMemory {
  id: string;
  category: MemoryCategory;
  title: string;
  content: string;
  source: string;
  createdAt: string;
  updatedAt: string;
  enabled: boolean;
}

// ----------------------------------------------------------------------------
// PHASE 2: MISSION CENTER & EXAMS
// ----------------------------------------------------------------------------
export interface ExamGoal {
  id: string;
  type: string;
  title: string;
  priority: 'primary' | 'secondary' | 'ongoing';
  status: string;
  exams?: string[];
  successCriteria?: string[];
}

export interface TargetExamRecord {
  id: string;
  title: string;
  status: string;
  date: string | null;
  dateStatus?: string;
  subjects?: string[];
  verificationStatus: string;
  reportedResult?: any;
}

// ----------------------------------------------------------------------------
// PHASE 2: WEAK TOPICS & REVISION SCHEDULER
// ----------------------------------------------------------------------------
export interface WeakTopicRecord {
  id: string;
  title: string;
  subjectId: string;
  evidence: string;
  severity: 'high' | 'medium' | 'low';
  attemptsCompleted: number;
  accuracy: number;
  recurringMistakes: string[];
  lastTestedDate?: string;
  recommendedNextRevision?: string;
}

export interface RevisionScheduleItem {
  id: string;
  title: string;
  topicId: string;
  status: 'needed' | 'scheduled' | 'completed';
  scheduledDate: string | null;
  reason?: string;
  intervalDays?: number;
}

// ----------------------------------------------------------------------------
// PHASE 2: FILE-BASED STUDY LIBRARY & TUTORING
// ----------------------------------------------------------------------------
export interface LearningMaterialDocument {
  id: string;
  title: string;
  filename: string;
  format: string;
  fileSize?: number;
  contentInExport: boolean;
  status: 'awaiting_upload' | 'uploaded' | 'ready' | 'processing';
  uploadedAt?: string;
  extractedText?: string;
  sourceReference?: string;
  notes?: string;
}

// ----------------------------------------------------------------------------
// PHASE 2: HISTORICAL ASSESSMENTS & CONFLICTS
// ----------------------------------------------------------------------------
export interface HistoricalAssessmentResult {
  id: string;
  title: string;
  date: string | null;
  scores?: {
    English?: { total_questions: number; correct: number; wrong: number; unattempted?: number };
    RAGA?: { total_questions: number; correct: number; wrong: number; unattempted?: number };
    overall?: { total_questions: number; correct: number; wrong: number; unattempted?: number; net_score: number };
  };
  verificationStatus: string;
  notes?: string;
  type: 'assessment_result' | 'assessment_material';
}

export interface ConflictResolutionItem {
  id: string;
  title: string;
  details: string;
  resolved: boolean;
  resolutionChoice?: string;
}

// ----------------------------------------------------------------------------
// OPERATION APEX: EQUAL PRIORITY SKINCARE & CALISTHENICS
// ----------------------------------------------------------------------------
export interface ApexSkinProfile {
  skinType: 'oily' | 'combination' | 'dry' | 'normal' | 'sensitive';
  primaryConcerns: string[];
  hydrationTargetMl: number;
  sunProtectionDaily: boolean;
  notes: string;
}

export interface ApexRoutineStep {
  id: string;
  title: string;
  timeOfDay: 'morning' | 'evening';
  category: 'cleanse' | 'hydrate' | 'treat' | 'moisturize' | 'protect';
  purpose: string;
  completed: boolean;
}

export interface ApexSkinConcernRecord {
  id: string;
  date: string;
  concern: string;
  severity: 'mild' | 'moderate' | 'severe';
  notes: string;
  triggerObserved?: string;
}

export interface ApexProductItem {
  id: string;
  name: string;
  brand: string;
  activeIngredient: string;
  purpose: string;
  toleratedWell: boolean;
  notes?: string;
}

export interface ApexExerciseEntry {
  name: string;
  sets: number;
  reps: number;
  weightKg?: number;
  restSeconds?: number;
  notes?: string;
}

export interface ApexCalisthenicsLog {
  id: string;
  date: string;
  workoutType: 'push' | 'pull' | 'legs_core' | 'skills' | 'recovery';
  title: string;
  exercises: ApexExerciseEntry[];
  perceivedExertion: 1 | 2 | 3 | 4 | 5;
  durationMinutes: number;
  recoveryNotes?: string;
}

export interface ApexSkillMilestone {
  id: string;
  title: string;
  category: 'push' | 'pull' | 'legs_core' | 'skill';
  currentLevel: string;
  targetLevel: string;
  currentReps: number;
  targetReps: number;
  achieved: boolean;
}

export interface ApexBodyMetric {
  id: string;
  date: string;
  weightKg?: number;
  waistCm?: number;
  chestCm?: number;
  notes?: string;
}

// ----------------------------------------------------------------------------
// OPERATION IRON MIND: CALM MANUAL HEALTH & RECOVERY TRACKING
// ----------------------------------------------------------------------------
export interface IronMindSleepLog {
  id: string;
  date: string;
  hoursSlept: number;
  bedTime: string;
  wakeTime: string;
  qualityRating: 1 | 2 | 3 | 4 | 5;
  restfulness: 'very_tired' | 'somewhat_rested' | 'well_rested' | 'optimal';
  notes?: string;
}

export interface IronMindHydrationLog {
  id: string;
  date: string;
  amountMl: number;
  targetMl: number;
  glassesCount: number;
}

export interface IronMindNutritionLog {
  id: string;
  date: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  description: string;
  proteinGramsEstimate?: number;
  caloriesEstimate?: number;
  cleanEatingRating?: 1 | 2 | 3 | 4 | 5;
}

export interface IronMindEnergyCheckin {
  id: string;
  timestamp: string;
  period: 'morning' | 'afternoon' | 'evening';
  energyLevel: 1 | 2 | 3 | 4 | 5;
  mentalClarity: 1 | 2 | 3 | 4 | 5;
  notes?: string;
}

export interface IronMindRecoveryLog {
  id: string;
  date: string;
  overallScore: 1 | 2 | 3 | 4 | 5;
  soreMuscles: string[];
  fatigueRating: 1 | 2 | 3 | 4 | 5;
  notes?: string;
}

export interface IronMindMoodLog {
  id: string;
  timestamp: string;
  moodState: 'calm' | 'focused' | 'fatigued' | 'anxious' | 'motivated' | 'neutral';
  stressLevel: 1 | 2 | 3 | 4 | 5;
  journalText: string;
}

export interface IronMindDailyHabit {
  id: string;
  title: string;
  category: 'sunlight' | 'breathwork' | 'cold_rinse' | 'mobility' | 'digital_sunset';
  time: string;
  completed: boolean;
}

