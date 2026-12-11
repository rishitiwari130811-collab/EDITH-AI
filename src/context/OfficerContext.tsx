import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  ViewTab,
  UserProfile,
  Task,
  SyllabusTopic,
  Question,
  MistakeRecord,
  FitnessLog,
  CreativeProject,
  DistractionLog,
  MasteryState,
  Conversation,
  ConversationMessage,
  PersonalMemory,
  ExamGoal,
  TargetExamRecord,
  WeakTopicRecord,
  RevisionScheduleItem,
  LearningMaterialDocument,
  HistoricalAssessmentResult,
  ConflictResolutionItem,
  EdithMode,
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
import {
  DEFAULT_PROFILE,
  INITIAL_TASKS,
  INITIAL_SYLLABUS,
  INITIAL_QUESTIONS,
  INITIAL_MISTAKES,
  INITIAL_FITNESS,
  INITIAL_PROJECTS,
  INITIAL_MEMORIES,
  INITIAL_GOALS,
  INITIAL_TARGET_EXAMS,
  INITIAL_WEAK_TOPICS,
  INITIAL_REVISION_ITEMS,
  INITIAL_LEARNING_MATERIALS,
  INITIAL_HISTORICAL_ASSESSMENTS,
  INITIAL_CONFLICTS,
  INITIAL_CONVERSATIONS,
  INITIAL_CONVERSATION_MESSAGES,
  INITIAL_APEX_SKIN_PROFILE,
  INITIAL_APEX_ROUTINE_STEPS,
  INITIAL_APEX_PRODUCTS,
  INITIAL_APEX_SKIN_CONCERNS,
  INITIAL_APEX_CALISTHENICS_LOGS,
  INITIAL_APEX_MILESTONES,
  INITIAL_APEX_BODY_METRICS,
  INITIAL_IRON_MIND_SLEEP,
  INITIAL_IRON_MIND_HYDRATION,
  INITIAL_IRON_MIND_NUTRITION,
  INITIAL_IRON_MIND_ENERGY,
  INITIAL_IRON_MIND_RECOVERY,
  INITIAL_IRON_MIND_MOOD,
  INITIAL_IRON_MIND_HABITS,
  sounds,
} from '../data/initialData';
import { calculateDaysRemaining } from '../utils/countdown';
import { calculateNDAScore, ScoringResult } from '../utils/scoring';
import { calculateNextReview } from '../utils/repetition';
import { processMigrationImport } from '../utils/ndaMigration';
import {
  EdithOverlayViewMode,
  archiveAndStartNewConversation,
  deriveConversationTitleFromMessage,
} from '../utils/edithEngine';
import {
  CoachingNoteKit,
  compactCoachingKitForStorage,
  reclassifyAndUpgradeSavedKits,
} from '../utils/knowledgeCoreEngine';
import { INITIAL_COACHING_KITS } from '../data/initialCoachingKits';
import { onAuthStateChanged } from 'firebase/auth';
import {
  auth,
  signInWithGoogle,
  signOutFromCloud,
  verifyAuthTokenOrFallback,
  getSavedCloudUser,
  CloudUserIdentity,
} from '../firebase';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  cloudSyncManager,
  SyncStatus,
  enqueueOfflineMutation,
  loadOfflineQueue,
  getLastSyncedAt,
  setLastSyncedAt,
} from '../services/syncEngine';
import { SyncCollectionName } from '../utils/syncValidation';

interface ActiveExamState {
  isActive: boolean;
  paperTitle: string;
  questions: Question[];
  currentIndex: number;
  userAnswers: Record<number, number>;
  markedForReview: Record<number, boolean>;
  timeLeft: number;
  totalDurationSeconds: number;
  isSubmitted: boolean;
  result: ScoringResult | null;
}

/**
 * Safely writes to localStorage without ever throwing an uncaught QuotaExceededError.
 * If quota is tight, automatically strips raw multi-MB base64 payloads from stored coaching kits
 * and conversation attachments before retrying.
 */
function safeSetLocalStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    try {
      const existingKitsRaw = localStorage.getItem('officer_coaching_kits_v1');
      if (existingKitsRaw) {
        const parsedKits = JSON.parse(existingKitsRaw);
        if (Array.isArray(parsedKits)) {
          const compacted = parsedKits
            .slice(0, 25)
            .map((k: CoachingNoteKit) => compactCoachingKitForStorage(k));
          localStorage.setItem('officer_coaching_kits_v1', JSON.stringify(compacted));
        }
      }
    } catch {
      try {
        localStorage.removeItem('officer_coaching_kits_v1');
      } catch {
        // Ignore
      }
    }

    try {
      localStorage.setItem(key, value);
    } catch {
      // Storage remains full; keep state in memory without crashing React
    }
  }
}

interface OfficerContextType {
  activeTab: ViewTab;
  setActiveTab: (tab: ViewTab) => void;
  profile: UserProfile;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  updateProfile: (updates: Partial<UserProfile>) => void;
  tasks: Task[];
  toggleTask: (id: string) => void;
  addTask: (task: Omit<Task, 'id' | 'date'>) => void;
  rePlanTasks: (strategy: 'night' | 'tomorrow') => void;
  syllabus: SyllabusTopic[];
  updateTopicStatus: (id: string, status: MasteryState, accuracy?: number) => void;
  questions: Question[];
  setQuestions: React.Dispatch<React.SetStateAction<Question[]>>;
  mistakes: MistakeRecord[];
  addMistake: (
    mistake: Omit<
      MistakeRecord,
      'id' | 'dateLogged' | 'nextReviewDate' | 'repetitions' | 'intervalDays'
    >
  ) => MistakeRecord;
  resolveMistake: (id: string) => void;
  fitnessLogs: FitnessLog[];
  addFitnessLog: (log: Omit<FitnessLog, 'id' | 'date'>) => void;
  projects: CreativeProject[];
  addProject: (proj: Omit<CreativeProject, 'id' | 'createdAt'>) => void;
  distractions: DistractionLog[];
  addDistraction: (trigger: string, durationMinutes: number) => void;
  
  // Timer State & Actions
  timerSecondsLeft: number;
  timerDuration: number;
  timerRunning: boolean;
  timerMode: 'work' | 'break';
  totalFocusMinutesThisWeek: number;
  toggleTimer: () => void;
  resetTimer: () => void;
  setTimerPreset: (minutes: number) => void;

  // Box Breathing & Modals
  boxBreathingOpen: boolean;
  setBoxBreathingOpen: (open: boolean) => void;
  generateMockModalOpen: boolean;
  setGenerateMockModalOpen: (open: boolean) => void;

  // Active Mock Examination Engine
  activeExam: ActiveExamState;
  startExam: (questions: Question[], durationMinutes: number, title?: string) => void;
  selectExamAnswer: (optionIdx: number) => void;
  toggleExamReview: (idx: number) => void;
  nextExamQuestion: () => void;
  prevExamQuestion: () => void;
  jumpToExamQuestion: (idx: number) => void;
  submitExam: () => void;
  exitExam: () => void;

  // Telemetry & Utility
  daysUntilExam: number;
  isStudyWindowActive: boolean;
  greeting: string;

  // --------------------------------------------------------------------------
  // PHASE 2: PERSISTENT CONVERSATION HISTORY
  // --------------------------------------------------------------------------
  conversations: Conversation[];
  allMessages: Record<string, ConversationMessage[]>;
  currentConversationId: string;
  messages: ConversationMessage[];
  createConversation: (title?: string, mode?: EdithMode) => string;
  startNewChatSession: (title?: string, mode?: EdithMode) => string;
  switchConversation: (id: string) => void;
  renameConversation: (id: string, newTitle: string) => void;
  deleteConversation: (id: string) => void;
  addMessageToCurrentConversation: (
    msg: Omit<ConversationMessage, 'id' | 'conversationId' | 'createdAt'>
  ) => ConversationMessage;
  updateConversationMessage: (
    msgId: string,
    updates: Partial<ConversationMessage>
  ) => void;
  clearCurrentConversationMessages: () => void;
  updateMessageCorrection: (
    msgId: string,
    correction: ConversationMessage['englishCorrection']
  ) => void;

  // EDITH Overlay Control
  isEdithOverlayOpen: boolean;
  setIsEdithOverlayOpen: (open: boolean) => void;
  edithOverlayMode: EdithOverlayViewMode;
  setEdithOverlayMode: (mode: EdithOverlayViewMode) => void;
  openEdithOverlay: (
    initialPrompt?: string,
    options?: { mode?: EdithOverlayViewMode; preserveCurrentSession?: boolean }
  ) => void;
  initialEdithPrompt: string | null;
  clearInitialEdithPrompt: () => void;

  // --------------------------------------------------------------------------
  // PHASE 2: EDITABLE PERSONAL MEMORIES
  // --------------------------------------------------------------------------
  memories: PersonalMemory[];
  addMemory: (memory: Omit<PersonalMemory, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateMemory: (id: string, updates: Partial<PersonalMemory>) => void;
  deleteMemory: (id: string) => void;
  toggleMemoryEnabled: (id: string) => void;
  clearAllMemories: () => void;

  // --------------------------------------------------------------------------
  // PHASE 2: MISSION CENTER & NDA KNOWLEDGE
  // --------------------------------------------------------------------------
  goals: ExamGoal[];
  targetExams: TargetExamRecord[];
  weakTopics: WeakTopicRecord[];
  updateWeakTopic: (id: string, updates: Partial<WeakTopicRecord>) => void;
  revisionItems: RevisionScheduleItem[];
  scheduleRevisionForTopic: (topicId: string, daysLater?: number) => void;
  completeRevisionItem: (id: string) => void;
  learningMaterials: LearningMaterialDocument[];
  uploadLearningMaterial: (id: string, fileData: { name: string; size: number; text?: string }) => void;
  deleteLearningMaterial: (id: string) => void;
  activeStudyDocument: LearningMaterialDocument | null;
  setActiveStudyDocument: (doc: LearningMaterialDocument | null) => void;
  assessmentResults: HistoricalAssessmentResult[];
  conflicts: ConflictResolutionItem[];
  resolveConflict: (id: string, choice: string) => void;

  // Modal Open States
  isNdaImportModalOpen: boolean;
  setIsNdaImportModalOpen: (open: boolean) => void;
  isMemoryModalOpen: boolean;
  setIsMemoryModalOpen: (open: boolean) => void;
  isLibraryModalOpen: boolean;
  setIsLibraryModalOpen: (open: boolean) => void;

  // KNOWLEDGE CORE: Daily Coaching Notes System
  coachingKits: CoachingNoteKit[];
  activeCoachingKitId: string;
  setActiveCoachingKitId: (id: string) => void;
  isCoachingUploadOpen: boolean;
  setIsCoachingUploadOpen: (open: boolean) => void;
  addCoachingKit: (kit: CoachingNoteKit) => void;
  updateCoachingKit: (id: string, updater: (kit: CoachingNoteKit) => CoachingNoteKit) => void;
  deleteCoachingKit: (id: string) => void;
  logCoachingQuizAnswer: (kitId: string, question: Question, selectedIndex: number) => void;

  // Migration Execution
  importMigrationData: (payload: any) => {
    success: boolean;
    importedCounts: Record<string, number>;
    totalImported: number;
    skippedDuplicates: number;
    conflictsPreserved: number;
    message: string;
  };

  // --------------------------------------------------------------------------
  // OPERATION APEX (Equal Priority: Skincare & Calisthenics)
  // --------------------------------------------------------------------------
  apexSkinProfile: ApexSkinProfile;
  updateApexSkinProfile: (updates: Partial<ApexSkinProfile>) => void;
  apexRoutineSteps: ApexRoutineStep[];
  toggleApexRoutineStep: (id: string) => void;
  addApexRoutineStep: (step: Omit<ApexRoutineStep, 'id' | 'completed'>) => void;
  deleteApexRoutineStep: (id: string) => void;
  apexSkinConcerns: ApexSkinConcernRecord[];
  addApexSkinConcern: (item: Omit<ApexSkinConcernRecord, 'id' | 'date'>) => void;
  deleteApexSkinConcern: (id: string) => void;
  apexProducts: ApexProductItem[];
  addApexProduct: (item: Omit<ApexProductItem, 'id'>) => void;
  deleteApexProduct: (id: string) => void;
  apexCalisthenicsLogs: ApexCalisthenicsLog[];
  addApexCalisthenicsLog: (log: Omit<ApexCalisthenicsLog, 'id' | 'date'>) => void;
  deleteApexCalisthenicsLog: (id: string) => void;
  apexMilestones: ApexSkillMilestone[];
  updateApexMilestone: (id: string, updates: Partial<ApexSkillMilestone>) => void;
  apexBodyMetrics: ApexBodyMetric[];
  addApexBodyMetric: (metric: Omit<ApexBodyMetric, 'id' | 'date'>) => void;

  // --------------------------------------------------------------------------
  // OPERATION IRON MIND (Calm Manual Health & Recovery)
  // --------------------------------------------------------------------------
  ironMindSleepLogs: IronMindSleepLog[];
  addIronMindSleepLog: (log: Omit<IronMindSleepLog, 'id'>) => void;
  deleteIronMindSleepLog: (id: string) => void;
  ironMindHydration: IronMindHydrationLog;
  logHydrationIntake: (amountMl: number) => void;
  setHydrationTarget: (targetMl: number) => void;
  ironMindNutritionLogs: IronMindNutritionLog[];
  addIronMindNutritionLog: (log: Omit<IronMindNutritionLog, 'id'>) => void;
  deleteIronMindNutritionLog: (id: string) => void;
  ironMindEnergyCheckins: IronMindEnergyCheckin[];
  addIronMindEnergyCheckin: (checkin: Omit<IronMindEnergyCheckin, 'id' | 'timestamp'>) => void;
  ironMindRecoveryLogs: IronMindRecoveryLog[];
  addIronMindRecoveryLog: (log: Omit<IronMindRecoveryLog, 'id' | 'date'>) => void;
  ironMindMoodLogs: IronMindMoodLog[];
  addIronMindMoodLog: (log: Omit<IronMindMoodLog, 'id' | 'timestamp'>) => void;
  deleteIronMindMoodLog: (id: string) => void;
  ironMindHabits: IronMindDailyHabit[];
  toggleIronMindHabit: (id: string) => void;

  // --------------------------------------------------------------------------
  // PHASE 3: REAL-TIME CLOUD SYNC & OFFLINE DATA SUPPORT
  // --------------------------------------------------------------------------
  isOnline: boolean;
  authReady: boolean;
  authUser: {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
  } | null;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  pendingOfflineCount: number;
  cloudRecordCount: number;
  loginWithGoogle: () => Promise<void>;
  logoutFromCloud: () => Promise<void>;
  forceCloudSync: () => Promise<void>;
}

const OfficerContext = createContext<OfficerContextType | undefined>(undefined);

export const OfficerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTabState] = useState<ViewTab>('mission_control');

  const setActiveTab = (tab: ViewTab) => {
    sounds.playClick();
    setActiveTabState(tab);
  };

  // --------------------------------------------------------------------------
  // PERSISTENT STATES
  // --------------------------------------------------------------------------
  const [profile, setProfile] = useState<UserProfile>(() => {
    const s = localStorage.getItem('officer_profile');
    if (s) {
      try {
        const parsed = JSON.parse(s);
        if (parsed.name === 'Cadet Aspirant' || !parsed.name) parsed.name = 'Rishi';
        if (parsed.theme === 'dark' && !localStorage.getItem('theme_explicitly_set')) {
          parsed.theme = 'light';
        }
        return { ...DEFAULT_PROFILE, ...parsed };
      } catch {
        return DEFAULT_PROFILE;
      }
    }
    return DEFAULT_PROFILE;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const s = localStorage.getItem('officer_tasks');
    return s ? JSON.parse(s) : INITIAL_TASKS;
  });

  const [syllabus, setSyllabus] = useState<SyllabusTopic[]>(() => {
    const s = localStorage.getItem('officer_syllabus');
    if (s) {
      try {
        const parsed = JSON.parse(s);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const existingIds = new Set(parsed.map((t: SyllabusTopic) => t.id));
          const missingDefaults = INITIAL_SYLLABUS.filter((t) => !existingIds.has(t.id));
          return [
            ...parsed.map((t: SyllabusTopic) =>
              t.id === 'g-2' && t.subject === 'General Science'
                ? { ...t, subject: 'Physics' as const }
                : t
            ),
            ...missingDefaults,
          ];
        }
      } catch {
        return INITIAL_SYLLABUS;
      }
    }
    return INITIAL_SYLLABUS;
  });

  const [questions, setQuestions] = useState<Question[]>(() => {
    const s = localStorage.getItem('officer_questions');
    return s ? JSON.parse(s) : INITIAL_QUESTIONS;
  });

  const [mistakes, setMistakes] = useState<MistakeRecord[]>(() => {
    const s = localStorage.getItem('officer_mistakes');
    return s ? JSON.parse(s) : INITIAL_MISTAKES;
  });

  const [fitnessLogs, setFitnessLogs] = useState<FitnessLog[]>(() => {
    const s = localStorage.getItem('officer_fitness');
    return s ? JSON.parse(s) : INITIAL_FITNESS;
  });

  const [projects, setProjects] = useState<CreativeProject[]>(() => {
    const s = localStorage.getItem('officer_projects');
    return s ? JSON.parse(s) : INITIAL_PROJECTS;
  });

  const [distractions, setDistractions] = useState<DistractionLog[]>(() => {
    const s = localStorage.getItem('officer_distractions');
    return s ? JSON.parse(s) : [];
  });

  const [totalFocusMinutesThisWeek, setTotalFocusMinutesThisWeek] = useState<number>(() => {
    const s = localStorage.getItem('officer_focus_minutes');
    return s ? JSON.parse(s) : 345;
  });

  // --------------------------------------------------------------------------
  // PHASE 2 PERSISTENCE
  // --------------------------------------------------------------------------
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const s = localStorage.getItem('officer_conversations');
    return s ? JSON.parse(s) : INITIAL_CONVERSATIONS;
  });

  const [currentConversationId, setCurrentConversationId] = useState<string>(() => {
    const s = localStorage.getItem('officer_current_conv_id');
    return s || (INITIAL_CONVERSATIONS[0]?.id ?? 'conv_session_1');
  });

  const [allMessages, setAllMessages] = useState<Record<string, ConversationMessage[]>>(() => {
    const s = localStorage.getItem('officer_conv_messages');
    if (s) {
      try {
        const parsed = JSON.parse(s);
        if (parsed && typeof parsed === 'object') {
          Object.keys(parsed).forEach((cid) => {
            if (Array.isArray(parsed[cid])) {
              parsed[cid] = parsed[cid].map((m: ConversationMessage) => {
                if (typeof m?.content === 'string' && m.content.includes('There you are, Dear')) {
                  return {
                    ...m,
                    content: 'Hello, Rishi. EDITH here. Systems are online. What are we working on today?',
                  };
                }
                return m;
              });
            }
          });
          return parsed;
        }
      } catch {
        return INITIAL_CONVERSATION_MESSAGES;
      }
    }
    return INITIAL_CONVERSATION_MESSAGES;
  });

  const [memories, setMemories] = useState<PersonalMemory[]>(() => {
    const s = localStorage.getItem('officer_memories');
    return s ? JSON.parse(s) : INITIAL_MEMORIES;
  });

  const [goals, setGoals] = useState<ExamGoal[]>(() => {
    const s = localStorage.getItem('officer_goals');
    return s ? JSON.parse(s) : INITIAL_GOALS;
  });

  const [targetExams, setTargetExams] = useState<TargetExamRecord[]>(() => {
    const s = localStorage.getItem('officer_target_exams');
    return s ? JSON.parse(s) : INITIAL_TARGET_EXAMS;
  });

  const [weakTopics, setWeakTopics] = useState<WeakTopicRecord[]>(() => {
    const s = localStorage.getItem('officer_weak_topics');
    return s ? JSON.parse(s) : INITIAL_WEAK_TOPICS;
  });

  const [revisionItems, setRevisionItems] = useState<RevisionScheduleItem[]>(() => {
    const s = localStorage.getItem('officer_revision_items');
    return s ? JSON.parse(s) : INITIAL_REVISION_ITEMS;
  });

  const [learningMaterials, setLearningMaterials] = useState<LearningMaterialDocument[]>(() => {
    const s = localStorage.getItem('officer_learning_materials');
    return s ? JSON.parse(s) : INITIAL_LEARNING_MATERIALS;
  });

  const [activeStudyDocument, setActiveStudyDocument] = useState<LearningMaterialDocument | null>(() => {
    const s = localStorage.getItem('officer_active_study_doc');
    return s ? JSON.parse(s) : null;
  });

  const [assessmentResults, setAssessmentResults] = useState<HistoricalAssessmentResult[]>(() => {
    const s = localStorage.getItem('officer_assessment_results');
    return s ? JSON.parse(s) : INITIAL_HISTORICAL_ASSESSMENTS;
  });

  const [conflicts, setConflicts] = useState<ConflictResolutionItem[]>(() => {
    const s = localStorage.getItem('officer_conflicts');
    return s ? JSON.parse(s) : INITIAL_CONFLICTS;
  });

  // Modal Open States
  const [isNdaImportModalOpen, setIsNdaImportModalOpen] = useState(false);
  const [isMemoryModalOpen, setIsMemoryModalOpen] = useState(false);
  const [isLibraryModalOpen, setIsLibraryModalOpen] = useState(false);
  const [isCoachingUploadOpen, setIsCoachingUploadOpen] = useState(false);
  const [isEdithOverlayOpen, setIsEdithOverlayOpen] = useState(false);
  const [edithOverlayMode, setEdithOverlayMode] = useState<EdithOverlayViewMode>('voice');
  const [initialEdithPrompt, setInitialEdithPrompt] = useState<string | null>(null);

  // Knowledge Core Coaching Note Kits (auto-upgrades built-in seed kits and reclassifies any uploaded Biology/Physics/Chemistry notes)
  const [coachingKits, setCoachingKits] = useState<CoachingNoteKit[]>(() => {
    const s = localStorage.getItem('officer_coaching_kits_v1');
    if (s) {
      try {
        const parsed = JSON.parse(s);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const seedMap = new Map(INITIAL_COACHING_KITS.map((k) => [k.id, k]));
          const customKits = reclassifyAndUpgradeSavedKits(
            parsed.filter((k: CoachingNoteKit) => k && !seedMap.has(k.id))
          ).map((k: CoachingNoteKit) => compactCoachingKitForStorage(k));
          return [...customKits, ...INITIAL_COACHING_KITS];
        }
      } catch {
        // Fallback to INITIAL_COACHING_KITS
      }
    }
    return INITIAL_COACHING_KITS;
  });

  const [activeCoachingKitId, setActiveCoachingKitId] = useState<string>(() => {
    const bioOrCustomKit = coachingKits.find(
      (k) => k.classification?.subject === 'Biology'
    );
    if (bioOrCustomKit) return bioOrCustomKit.id;
    const s = localStorage.getItem('officer_active_coaching_kit_id');
    return s || (INITIAL_COACHING_KITS[0]?.id ?? 'kit-bio-01');
  });

  const clearInitialEdithPrompt = () => {
    setInitialEdithPrompt(null);
  };

  // Focus Timer state
  const [timerMode, setTimerMode] = useState<'work' | 'break'>('work');
  const [timerDuration, setTimerDuration] = useState<number>(25 * 60);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(25 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  // Modals
  const [boxBreathingOpen, setBoxBreathingOpen] = useState(false);
  const [generateMockModalOpen, setGenerateMockModalOpen] = useState(false);

  // Active Mock Exam State
  const [activeExam, setActiveExam] = useState<ActiveExamState>({
    isActive: false,
    paperTitle: 'NDA Mock Examination',
    questions: [],
    currentIndex: 0,
    userAnswers: {},
    markedForReview: {},
    timeLeft: 30 * 60,
    totalDurationSeconds: 30 * 60,
    isSubmitted: false,
    result: null,
  });

  // --------------------------------------------------------------------------
  // SYNC STATE TO LOCALSTORAGE (Protected via safeSetLocalStorage)
  // --------------------------------------------------------------------------
  useEffect(() => {
    safeSetLocalStorage('officer_profile', JSON.stringify(profile));
    sounds.setEnabled(profile.soundEnabled !== false);
  }, [profile]);
  useEffect(() => { safeSetLocalStorage('officer_tasks', JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { safeSetLocalStorage('officer_syllabus', JSON.stringify(syllabus)); }, [syllabus]);
  useEffect(() => { safeSetLocalStorage('officer_questions', JSON.stringify(questions)); }, [questions]);
  useEffect(() => { safeSetLocalStorage('officer_mistakes', JSON.stringify(mistakes)); }, [mistakes]);
  useEffect(() => { safeSetLocalStorage('officer_fitness', JSON.stringify(fitnessLogs)); }, [fitnessLogs]);
  useEffect(() => { safeSetLocalStorage('officer_projects', JSON.stringify(projects)); }, [projects]);
  useEffect(() => { safeSetLocalStorage('officer_distractions', JSON.stringify(distractions)); }, [distractions]);
  useEffect(() => { safeSetLocalStorage('officer_focus_minutes', JSON.stringify(totalFocusMinutesThisWeek)); }, [totalFocusMinutesThisWeek]);

  // Phase 2 syncs
  useEffect(() => { safeSetLocalStorage('officer_conversations', JSON.stringify(conversations)); }, [conversations]);
  useEffect(() => { safeSetLocalStorage('officer_current_conv_id', currentConversationId); }, [currentConversationId]);
  useEffect(() => { safeSetLocalStorage('officer_conv_messages', JSON.stringify(allMessages)); }, [allMessages]);
  useEffect(() => { safeSetLocalStorage('officer_memories', JSON.stringify(memories)); }, [memories]);
  useEffect(() => { safeSetLocalStorage('officer_goals', JSON.stringify(goals)); }, [goals]);
  useEffect(() => { safeSetLocalStorage('officer_target_exams', JSON.stringify(targetExams)); }, [targetExams]);
  useEffect(() => { safeSetLocalStorage('officer_weak_topics', JSON.stringify(weakTopics)); }, [weakTopics]);
  useEffect(() => { safeSetLocalStorage('officer_revision_items', JSON.stringify(revisionItems)); }, [revisionItems]);
  useEffect(() => { safeSetLocalStorage('officer_learning_materials', JSON.stringify(learningMaterials)); }, [learningMaterials]);
  useEffect(() => { safeSetLocalStorage('officer_active_study_doc', JSON.stringify(activeStudyDocument)); }, [activeStudyDocument]);
  useEffect(() => { safeSetLocalStorage('officer_assessment_results', JSON.stringify(assessmentResults)); }, [assessmentResults]);
  useEffect(() => { safeSetLocalStorage('officer_conflicts', JSON.stringify(conflicts)); }, [conflicts]);
  useEffect(() => {
    const compactedKits = coachingKits.map((k) => compactCoachingKitForStorage(k));
    safeSetLocalStorage('officer_coaching_kits_v1', JSON.stringify(compactedKits));
  }, [coachingKits]);
  useEffect(() => { safeSetLocalStorage('officer_active_coaching_kit_id', activeCoachingKitId); }, [activeCoachingKitId]);

  // --------------------------------------------------------------------------
  // OPERATION APEX STATE (Equal Priority: Skincare & Calisthenics)
  // --------------------------------------------------------------------------
  const [apexSkinProfile, setApexSkinProfile] = useState<ApexSkinProfile>(() => {
    const s = localStorage.getItem('officer_apex_skin_profile');
    return s ? JSON.parse(s) : INITIAL_APEX_SKIN_PROFILE;
  });

  const [apexRoutineSteps, setApexRoutineSteps] = useState<ApexRoutineStep[]>(() => {
    const s = localStorage.getItem('officer_apex_routine_steps');
    return s ? JSON.parse(s) : INITIAL_APEX_ROUTINE_STEPS;
  });

  const [apexSkinConcerns, setApexSkinConcerns] = useState<ApexSkinConcernRecord[]>(() => {
    const s = localStorage.getItem('officer_apex_skin_concerns');
    return s ? JSON.parse(s) : INITIAL_APEX_SKIN_CONCERNS;
  });

  const [apexProducts, setApexProducts] = useState<ApexProductItem[]>(() => {
    const s = localStorage.getItem('officer_apex_products');
    return s ? JSON.parse(s) : INITIAL_APEX_PRODUCTS;
  });

  const [apexCalisthenicsLogs, setApexCalisthenicsLogs] = useState<ApexCalisthenicsLog[]>(() => {
    const s = localStorage.getItem('officer_apex_calisthenics_logs');
    return s ? JSON.parse(s) : INITIAL_APEX_CALISTHENICS_LOGS;
  });

  const [apexMilestones, setApexMilestones] = useState<ApexSkillMilestone[]>(() => {
    const s = localStorage.getItem('officer_apex_milestones');
    return s ? JSON.parse(s) : INITIAL_APEX_MILESTONES;
  });

  const [apexBodyMetrics, setApexBodyMetrics] = useState<ApexBodyMetric[]>(() => {
    const s = localStorage.getItem('officer_apex_body_metrics');
    return s ? JSON.parse(s) : INITIAL_APEX_BODY_METRICS;
  });

  // --------------------------------------------------------------------------
  // OPERATION IRON MIND STATE (Calm Manual Health & Recovery)
  // --------------------------------------------------------------------------
  const [ironMindSleepLogs, setIronMindSleepLogs] = useState<IronMindSleepLog[]>(() => {
    const s = localStorage.getItem('officer_iron_mind_sleep');
    return s ? JSON.parse(s) : INITIAL_IRON_MIND_SLEEP;
  });

  const [ironMindHydration, setIronMindHydration] = useState<IronMindHydrationLog>(() => {
    const s = localStorage.getItem('officer_iron_mind_hydration');
    return s ? JSON.parse(s) : INITIAL_IRON_MIND_HYDRATION;
  });

  const [ironMindNutritionLogs, setIronMindNutritionLogs] = useState<IronMindNutritionLog[]>(() => {
    const s = localStorage.getItem('officer_iron_mind_nutrition');
    return s ? JSON.parse(s) : INITIAL_IRON_MIND_NUTRITION;
  });

  const [ironMindEnergyCheckins, setIronMindEnergyCheckins] = useState<IronMindEnergyCheckin[]>(() => {
    const s = localStorage.getItem('officer_iron_mind_energy');
    return s ? JSON.parse(s) : INITIAL_IRON_MIND_ENERGY;
  });

  const [ironMindRecoveryLogs, setIronMindRecoveryLogs] = useState<IronMindRecoveryLog[]>(() => {
    const s = localStorage.getItem('officer_iron_mind_recovery');
    return s ? JSON.parse(s) : INITIAL_IRON_MIND_RECOVERY;
  });

  const [ironMindMoodLogs, setIronMindMoodLogs] = useState<IronMindMoodLog[]>(() => {
    const s = localStorage.getItem('officer_iron_mind_mood');
    return s ? JSON.parse(s) : INITIAL_IRON_MIND_MOOD;
  });

  const [ironMindHabits, setIronMindHabits] = useState<IronMindDailyHabit[]>(() => {
    const s = localStorage.getItem('officer_iron_mind_habits');
    return s ? JSON.parse(s) : INITIAL_IRON_MIND_HABITS;
  });

  // Operation Apex & Iron Mind persistence syncs
  useEffect(() => { safeSetLocalStorage('officer_apex_skin_profile', JSON.stringify(apexSkinProfile)); }, [apexSkinProfile]);
  useEffect(() => { safeSetLocalStorage('officer_apex_routine_steps', JSON.stringify(apexRoutineSteps)); }, [apexRoutineSteps]);
  useEffect(() => { safeSetLocalStorage('officer_apex_skin_concerns', JSON.stringify(apexSkinConcerns)); }, [apexSkinConcerns]);
  useEffect(() => { safeSetLocalStorage('officer_apex_products', JSON.stringify(apexProducts)); }, [apexProducts]);
  useEffect(() => { safeSetLocalStorage('officer_apex_calisthenics_logs', JSON.stringify(apexCalisthenicsLogs)); }, [apexCalisthenicsLogs]);
  useEffect(() => { safeSetLocalStorage('officer_apex_milestones', JSON.stringify(apexMilestones)); }, [apexMilestones]);
  useEffect(() => { safeSetLocalStorage('officer_apex_body_metrics', JSON.stringify(apexBodyMetrics)); }, [apexBodyMetrics]);

  useEffect(() => { safeSetLocalStorage('officer_iron_mind_sleep', JSON.stringify(ironMindSleepLogs)); }, [ironMindSleepLogs]);
  useEffect(() => { safeSetLocalStorage('officer_iron_mind_hydration', JSON.stringify(ironMindHydration)); }, [ironMindHydration]);
  useEffect(() => { safeSetLocalStorage('officer_iron_mind_nutrition', JSON.stringify(ironMindNutritionLogs)); }, [ironMindNutritionLogs]);
  useEffect(() => { safeSetLocalStorage('officer_iron_mind_energy', JSON.stringify(ironMindEnergyCheckins)); }, [ironMindEnergyCheckins]);
  useEffect(() => { safeSetLocalStorage('officer_iron_mind_recovery', JSON.stringify(ironMindRecoveryLogs)); }, [ironMindRecoveryLogs]);
  useEffect(() => { safeSetLocalStorage('officer_iron_mind_mood', JSON.stringify(ironMindMoodLogs)); }, [ironMindMoodLogs]);
  useEffect(() => { safeSetLocalStorage('officer_iron_mind_habits', JSON.stringify(ironMindHabits)); }, [ironMindHabits]);

  // --------------------------------------------------------------------------
  // PHASE 3: REAL-TIME CLOUD SYNC & OFFLINE PERSISTENCE ENGINE
  // --------------------------------------------------------------------------
  const isOnline = useOnlineStatus();
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authUser, setAuthUser] = useState<CloudUserIdentity | null>(() => getSavedCloudUser());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local_only');
  const [lastSyncedAt, setLastSyncedAtState] = useState<string | null>(() => getLastSyncedAt());
  const [pendingOfflineCount, setPendingOfflineCount] = useState<number>(
    () => Object.keys(loadOfflineQueue()).length
  );
  const [cloudRecordCount, setCloudRecordCount] = useState<number>(0);

  // Flatten messages for cloud sync & reconstruct map on snapshot
  const flattenedMessages = useMemo(() => {
    const list: ConversationMessage[] = [];
    Object.values(allMessages).forEach((arr) => {
      if (Array.isArray(arr)) list.push(...arr);
    });
    return list;
  }, [allMessages]);

  const buildAllCollectionsSnapshot = (): Record<SyncCollectionName, any[]> => ({
    tasks,
    syllabus,
    questions,
    mistakes,
    fitnessLogs,
    projects,
    distractions,
    conversations,
    messages: flattenedMessages,
    memories,
    goals,
    targetExams,
    weakTopics,
    revisionItems,
    learningMaterials,
    assessmentResults,
    conflicts,
    apexSkinProfile: [{ id: 'skin_profile_singleton', ...apexSkinProfile }],
    apexRoutineSteps,
    apexSkinConcerns,
    apexProducts,
    apexCalisthenicsLogs,
    apexMilestones,
    apexBodyMetrics,
    ironMindSleepLogs,
    ironMindHydration: [ironMindHydration],
    ironMindNutritionLogs,
    ironMindEnergyCheckins,
    ironMindRecoveryLogs,
    ironMindMoodLogs,
    ironMindHabits,
  });

  // Cross-tab real-time synchronization via BroadcastChannel & storage events
  useEffect(() => {
    const handleStorageEvent = (e: StorageEvent) => {
      if (!e.key || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue);
        switch (e.key) {
          case 'officer_profile':
            setProfile((prev) => ({ ...prev, ...parsed }));
            break;
          case 'officer_tasks':
            setTasks(parsed);
            break;
          case 'officer_syllabus':
            setSyllabus(parsed);
            break;
          case 'officer_mistakes':
            setMistakes(parsed);
            break;
          case 'officer_fitness':
            setFitnessLogs(parsed);
            break;
          case 'officer_memories':
            setMemories(parsed);
            break;
          case 'officer_apex_routine_steps':
            setApexRoutineSteps(parsed);
            break;
          case 'officer_iron_mind_habits':
            setIronMindHabits(parsed);
            break;
          case 'officer_iron_mind_hydration':
            setIronMindHydration(parsed);
            break;
        }
      } catch {
        // Ignore malformed storage events
      }
    };
    window.addEventListener('storage', handleStorageEvent);
    return () => window.removeEventListener('storage', handleStorageEvent);
  }, []);

  const attachRealtimeSyncForIdentity = (identity: CloudUserIdentity) => {
    cloudSyncManager.startRealtimeSync(
      identity.uid,
      identity.firestoreTokenValid !== false,
      {
        onProfileUpdate: (profileUpdates, focusMins, convId) => {
          setProfile((prev) => ({ ...prev, ...profileUpdates }));
          if (typeof focusMins === 'number') setTotalFocusMinutesThisWeek(focusMins);
          if (convId) setCurrentConversationId(convId);
        },
        onRecordsSnapshot: (grouped, totalCloudDocs) => {
          if (totalCloudDocs > 0) setCloudRecordCount(totalCloudDocs);
          if (grouped.tasks?.length) setTasks(grouped.tasks);
          if (grouped.syllabus?.length) setSyllabus(grouped.syllabus);
          if (grouped.questions?.length) setQuestions(grouped.questions);
          if (grouped.mistakes) setMistakes(grouped.mistakes);
          if (grouped.fitnessLogs?.length) setFitnessLogs(grouped.fitnessLogs);
          if (grouped.projects?.length) setProjects(grouped.projects);
          if (grouped.distractions) setDistractions(grouped.distractions);
          if (grouped.conversations?.length) setConversations(grouped.conversations);
          if (grouped.messages?.length) {
            const msgMap: Record<string, ConversationMessage[]> = {};
            grouped.messages.forEach((rawMsg: ConversationMessage) => {
              if (!rawMsg.conversationId) return;
              const m =
                typeof rawMsg.content === 'string' && rawMsg.content.includes('There you are, Dear')
                  ? {
                      ...rawMsg,
                      content:
                        'Hello, Rishi. EDITH here. Systems are online. What are we working on today?',
                    }
                  : rawMsg;
              if (!msgMap[m.conversationId]) msgMap[m.conversationId] = [];
              msgMap[m.conversationId].push(m);
            });
            Object.keys(msgMap).forEach((cid) => {
              msgMap[cid].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
            });
            setAllMessages((prev) => {
              const merged = { ...prev };
              Object.keys(msgMap).forEach((cid) => {
                const localList = prev[cid] || [];
                const isStreamingLocally = localList.some((m) => m.status === 'streaming');
                if (isStreamingLocally || localList.length > msgMap[cid].length) {
                  return;
                }
                merged[cid] = msgMap[cid];
              });
              return merged;
            });
          }
          if (grouped.memories?.length) setMemories(grouped.memories);
          if (grouped.goals?.length) setGoals(grouped.goals);
          if (grouped.targetExams?.length) setTargetExams(grouped.targetExams);
          if (grouped.weakTopics?.length) setWeakTopics(grouped.weakTopics);
          if (grouped.revisionItems?.length) setRevisionItems(grouped.revisionItems);
          if (grouped.learningMaterials?.length) setLearningMaterials(grouped.learningMaterials);
          if (grouped.assessmentResults?.length) setAssessmentResults(grouped.assessmentResults);
          if (grouped.conflicts?.length) setConflicts(grouped.conflicts);
          if (grouped.apexSkinProfile?.[0]) {
            const { id: _id, ...skinRest } = grouped.apexSkinProfile[0];
            setApexSkinProfile((prev) => ({ ...prev, ...skinRest }));
          }
          if (grouped.apexRoutineSteps?.length) setApexRoutineSteps(grouped.apexRoutineSteps);
          if (grouped.apexSkinConcerns) setApexSkinConcerns(grouped.apexSkinConcerns);
          if (grouped.apexProducts?.length) setApexProducts(grouped.apexProducts);
          if (grouped.apexCalisthenicsLogs?.length) setApexCalisthenicsLogs(grouped.apexCalisthenicsLogs);
          if (grouped.apexMilestones?.length) setApexMilestones(grouped.apexMilestones);
          if (grouped.apexBodyMetrics?.length) setApexBodyMetrics(grouped.apexBodyMetrics);
          if (grouped.ironMindSleepLogs?.length) setIronMindSleepLogs(grouped.ironMindSleepLogs);
          if (grouped.ironMindHydration?.[0]) setIronMindHydration(grouped.ironMindHydration[0]);
          if (grouped.ironMindNutritionLogs?.length) setIronMindNutritionLogs(grouped.ironMindNutritionLogs);
          if (grouped.ironMindEnergyCheckins?.length) setIronMindEnergyCheckins(grouped.ironMindEnergyCheckins);
          if (grouped.ironMindRecoveryLogs?.length) setIronMindRecoveryLogs(grouped.ironMindRecoveryLogs);
          if (grouped.ironMindMoodLogs?.length) setIronMindMoodLogs(grouped.ironMindMoodLogs);
          if (grouped.ironMindHabits?.length) setIronMindHabits(grouped.ironMindHabits);
          setPendingOfflineCount(Object.keys(loadOfflineQueue()).length);
        },
        onStatusChange: (status, syncedIso) => {
          setSyncStatus(status);
          if (syncedIso) setLastSyncedAtState(syncedIso);
          setPendingOfflineCount(Object.keys(loadOfflineQueue()).length);
        },
        getInitialLocalState: () => ({
          profile,
          totalFocusMinutesThisWeek,
          currentConversationId,
          collections: buildAllCollectionsSnapshot(),
        }),
      }
    );
  };

  // Track Firebase Auth state and initialize real-time listeners
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthReady(true);
      if (user) {
        const verifiedIdentity = await verifyAuthTokenOrFallback(user);
        setAuthUser(verifiedIdentity);
        attachRealtimeSyncForIdentity(verifiedIdentity);
      } else {
        const cachedIdentity = getSavedCloudUser();
        if (cachedIdentity) {
          setAuthUser(cachedIdentity);
          attachRealtimeSyncForIdentity(cachedIdentity);
        } else {
          setAuthUser(null);
          cloudSyncManager.stopListeners();
          setSyncStatus(isOnline ? 'local_only' : 'offline_cached');
        }
      }
    });
    return () => {
      unsubscribe();
      cloudSyncManager.stopListeners();
    };
  }, []);

  // Push local state mutations to Cloud Sync Server & Firestore (or queue offline when disconnected)
  const forceCloudSync = async () => {
    if (!authUser) {
      const count = enqueueOfflineMutation('user_profile', 'singleton');
      setPendingOfflineCount(count);
      setSyncStatus(isOnline ? 'local_only' : 'offline_cached');
      return;
    }
    if (!isOnline) {
      const count = enqueueOfflineMutation('user_profile', 'singleton');
      setPendingOfflineCount(count);
      setSyncStatus('offline_cached');
      return;
    }

    setSyncStatus('syncing');
    try {
      const allCols = buildAllCollectionsSnapshot();
      const totalSynced = await cloudSyncManager.pushToBackendSyncServer(
        authUser.uid,
        profile,
        totalFocusMinutesThisWeek,
        currentConversationId,
        allCols
      );
      setCloudRecordCount(totalSynced);

      if (authUser.firestoreTokenValid !== false && auth.currentUser?.uid === authUser.uid) {
        await cloudSyncManager.ensureUserProfileDoc(
          authUser.uid,
          profile,
          totalFocusMinutesThisWeek,
          currentConversationId
        );
        const colNames = Object.keys(allCols) as SyncCollectionName[];
        for (const colName of colNames) {
          await cloudSyncManager.syncCollectionRecords(authUser.uid, colName, allCols[colName]);
        }
      }

      const nowIso = new Date().toISOString();
      setLastSyncedAt(nowIso);
      setLastSyncedAtState(nowIso);
      setPendingOfflineCount(Object.keys(loadOfflineQueue()).length);
      setSyncStatus('synced');
    } catch {
      setSyncStatus('offline_cached');
    }
  };

  // Debounced auto-sync whenever key state changes or when device comes back online
  useEffect(() => {
    if (cloudSyncManager.getIsApplyingRemote()) return;
    if (!isOnline) {
      const qCount = enqueueOfflineMutation('tasks', tasks[0]?.id || 't-1');
      setPendingOfflineCount(qCount);
      setSyncStatus('offline_cached');
      return;
    }
    if (!authUser) {
      setSyncStatus('local_only');
      return;
    }

    const timer = setTimeout(() => {
      forceCloudSync();
    }, 900);

    return () => clearTimeout(timer);
  }, [
    isOnline,
    authUser,
    profile,
    tasks,
    syllabus,
    mistakes,
    fitnessLogs,
    projects,
    distractions,
    totalFocusMinutesThisWeek,
    conversations,
    currentConversationId,
    allMessages,
    memories,
    goals,
    weakTopics,
    revisionItems,
    learningMaterials,
    conflicts,
    apexSkinProfile,
    apexRoutineSteps,
    apexSkinConcerns,
    apexProducts,
    apexCalisthenicsLogs,
    apexMilestones,
    apexBodyMetrics,
    ironMindSleepLogs,
    ironMindHydration,
    ironMindNutritionLogs,
    ironMindEnergyCheckins,
    ironMindRecoveryLogs,
    ironMindMoodLogs,
    ironMindHabits,
  ]);

  const loginWithGoogle = async () => {
    sounds.playClick();
    const identity = await signInWithGoogle();
    setAuthUser(identity);
    attachRealtimeSyncForIdentity(identity);
  };

  const logoutFromCloud = async () => {
    sounds.playClick();
    await signOutFromCloud();
    setAuthUser(null);
    cloudSyncManager.stopListeners();
    setSyncStatus(isOnline ? 'local_only' : 'offline_cached');
  };

  // Focus Timer interval
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerRunning && timerSecondsLeft > 0) {
      interval = setInterval(() => {
        setTimerSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (timerRunning && timerSecondsLeft === 0) {
      sounds.playCompleteChime();
      setTimerRunning(false);
      if (timerMode === 'work') {
        const added = Math.round(timerDuration / 60);
        setTotalFocusMinutesThisWeek((prev) => prev + added);
      }
    }
    return () => clearInterval(interval);
  }, [timerRunning, timerSecondsLeft, timerDuration, timerMode]);

  // Exam Timer interval
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (activeExam.isActive && !activeExam.isSubmitted && activeExam.timeLeft > 0) {
      interval = setInterval(() => {
        setActiveExam((prev) => ({ ...prev, timeLeft: prev.timeLeft - 1 }));
      }, 1000);
    } else if (activeExam.isActive && !activeExam.isSubmitted && activeExam.timeLeft === 0) {
      submitExam();
    }
    return () => clearInterval(interval);
  }, [activeExam.isActive, activeExam.isSubmitted, activeExam.timeLeft]);

  // Dynamic Greeting
  const greeting = useMemo(() => {
    const hr = new Date().getHours();
    const name = profile.name || 'Rishi';
    if (hr >= 4 && hr < 12) return `Good morning, ${name}`;
    if (hr >= 12 && hr < 17) return `Good afternoon, ${name}`;
    if (hr >= 17 && hr < 21) return `Good evening, ${name}`;
    return `Good night, ${name}`;
  }, [profile.name]);

  const daysUntilExam = useMemo(() => {
    return calculateDaysRemaining(profile.examDate);
  }, [profile.examDate]);

  const isStudyWindowActive = useMemo(() => {
    const hr = new Date().getHours();
    return (hr >= 9 && hr < 14) || (hr >= 20 && hr < 23);
  }, []);

  // --------------------------------------------------------------------------
  // CONVERSATION HISTORY ACTIONS
  // --------------------------------------------------------------------------
  const messages = useMemo(() => {
    return allMessages[currentConversationId] || [];
  }, [allMessages, currentConversationId]);

  const startNewChatSession = (title?: string, mode: EdithMode = 'free_time'): string => {
    sounds.playClick();
    const transitioned = archiveAndStartNewConversation({
      conversations,
      allMessages,
      currentConversationId,
      userName: profile.name,
      mode,
      customTitle: title,
      nowMs: Date.now(),
    });

    setConversations(transitioned.conversations as Conversation[]);
    setAllMessages(transitioned.allMessages as Record<string, ConversationMessage[]>);
    setCurrentConversationId(transitioned.currentConversationId);
    return transitioned.currentConversationId;
  };

  const createConversation = (title?: string, mode: EdithMode = 'free_time'): string => {
    return startNewChatSession(title, mode);
  };

  const openEdithOverlay = (
    initialPrompt?: string,
    options?: { mode?: EdithOverlayViewMode; preserveCurrentSession?: boolean }
  ) => {
    sounds.playSuccess();
    if (!options?.preserveCurrentSession) {
      startNewChatSession();
    }
    if (initialPrompt && initialPrompt.trim()) {
      setInitialEdithPrompt(initialPrompt.trim());
      setEdithOverlayMode('chat');
    } else if (options?.mode) {
      setEdithOverlayMode(options.mode);
    } else {
      // Touching the orb opens the Voice Assistant Animation Stage first (not the chat)
      setEdithOverlayMode('voice');
    }
    setIsEdithOverlayOpen(true);
  };

  const switchConversation = (id: string) => {
    sounds.playClick();
    if (conversations.some((c) => c.id === id)) {
      setCurrentConversationId(id);
    }
  };

  const renameConversation = (id: string, newTitle: string) => {
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    sounds.playClick();
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: trimmed, updatedAt: new Date().toISOString() } : c))
    );
  };

  const deleteConversation = (id: string) => {
    sounds.playClick();
    if (conversations.length <= 1) {
      // Keep at least one conversation
      const freshId = `conv_${Date.now()}`;
      setConversations([
        {
          id: freshId,
          title: 'New Chat',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          mode: 'free_time',
          messageCount: 1,
        },
      ]);
      setAllMessages({
        [freshId]: [
          {
            id: `msg_${Date.now()}`,
            conversationId: freshId,
            role: 'assistant',
            content: `Hello, Rishi. EDITH here. Systems are online. What are we working on today?`,
            createdAt: new Date().toISOString(),
            status: 'received',
          },
        ],
      });
      setCurrentConversationId(freshId);
      return;
    }

    const updatedConvs = conversations.filter((c) => c.id !== id);
    setConversations(updatedConvs);
    setAllMessages((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });

    if (currentConversationId === id) {
      setCurrentConversationId(updatedConvs[0].id);
    }
  };

  const lastMsgTimestampRef = React.useRef<number>(0);

  const addMessageToCurrentConversation = (
    msg: Omit<ConversationMessage, 'id' | 'conversationId' | 'createdAt'>
  ): ConversationMessage => {
    const nowMs = Math.max(Date.now(), lastMsgTimestampRef.current + 1);
    lastMsgTimestampRef.current = nowMs;
    const createdMsg: ConversationMessage = {
      ...msg,
      id: `msg_${nowMs}_${Math.random().toString(36).substring(2, 8)}`,
      conversationId: currentConversationId,
      createdAt: new Date(nowMs).toISOString(),
    };

    const existingList = allMessages[currentConversationId] || [];
    const existingUserMsgCount = existingList.filter((m) => m.role === 'user').length;

    setAllMessages((prev) => {
      const currentList = prev[currentConversationId] || [];
      return {
        ...prev,
        [currentConversationId]: [...currentList, createdMsg],
      };
    });

    setConversations((prev) =>
      prev.map((c) =>
        c.id === currentConversationId
          ? {
              ...c,
              updatedAt: new Date(nowMs).toISOString(),
              messageCount: existingList.length + 1,
              title:
                msg.role === 'user'
                  ? deriveConversationTitleFromMessage(c.title, msg.content, existingUserMsgCount)
                  : c.title,
            }
          : c
      )
    );

    return createdMsg;
  };

  const updateConversationMessage = (
    msgId: string,
    updates: Partial<ConversationMessage>
  ) => {
    setAllMessages((prev) => {
      const list = prev[currentConversationId] || [];
      return {
        ...prev,
        [currentConversationId]: list.map((m) =>
          m.id === msgId ? { ...m, ...updates } : m
        ),
      };
    });
  };

  const clearCurrentConversationMessages = () => {
    sounds.playClick();
    const nameClean = (profile.name || '').trim();
    const greetingText =
      nameClean && nameClean.toLowerCase() !== 'cadet'
        ? `Hello, ${nameClean}. EDITH here. Systems are online. What are we working on today?`
        : `Hello. EDITH here. Systems are online. What are we working on today?`;
    const freshMsg: ConversationMessage = {
      id: `msg_${Date.now()}`,
      conversationId: currentConversationId,
      role: 'assistant',
      content: greetingText,
      createdAt: new Date().toISOString(),
      status: 'received',
    };
    setAllMessages((prev) => ({
      ...prev,
      [currentConversationId]: [freshMsg],
    }));
    setConversations((prev) =>
      prev.map((c) =>
        c.id === currentConversationId
          ? { ...c, messageCount: 1, updatedAt: new Date().toISOString() }
          : c
      )
    );
  };

  const updateMessageCorrection = (
    msgId: string,
    correction: ConversationMessage['englishCorrection']
  ) => {
    setAllMessages((prev) => {
      const list = prev[currentConversationId] || [];
      return {
        ...prev,
        [currentConversationId]: list.map((m) => (m.id === msgId ? { ...m, englishCorrection: correction } : m)),
      };
    });
  };

  // --------------------------------------------------------------------------
  // PERSONAL MEMORY ACTIONS
  // --------------------------------------------------------------------------
  const addMemory = (mem: Omit<PersonalMemory, 'id' | 'createdAt' | 'updatedAt'>) => {
    sounds.playSuccess();
    const newMem: PersonalMemory = {
      ...mem,
      id: `mem_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setMemories((prev) => [newMem, ...prev]);
  };

  const updateMemory = (id: string, updates: Partial<PersonalMemory>) => {
    sounds.playClick();
    setMemories((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...updates, updatedAt: new Date().toISOString() } : m))
    );
  };

  const deleteMemory = (id: string) => {
    sounds.playClick();
    setMemories((prev) => prev.filter((m) => m.id !== id));
  };

  const toggleMemoryEnabled = (id: string) => {
    sounds.playClick();
    setMemories((prev) =>
      prev.map((m) => (m.id === id ? { ...m, enabled: !m.enabled, updatedAt: new Date().toISOString() } : m))
    );
  };

  const clearAllMemories = () => {
    sounds.playClick();
    setMemories([]);
  };

  // --------------------------------------------------------------------------
  // MISSION CENTER & REVISION ACTIONS
  // --------------------------------------------------------------------------
  const updateWeakTopic = (id: string, updates: Partial<WeakTopicRecord>) => {
    setWeakTopics((prev) => prev.map((w) => (w.id === id ? { ...w, ...updates } : w)));
  };

  const scheduleRevisionForTopic = (topicId: string, daysLater = 1) => {
    sounds.playSuccess();
    const foundWeak = weakTopics.find((w) => w.id === topicId);
    const targetDate = new Date(Date.now() + daysLater * 86400000).toISOString().slice(0, 10);
    const newItem: RevisionScheduleItem = {
      id: `rev_${Date.now()}`,
      title: foundWeak ? `Targeted Drill: ${foundWeak.title}` : `Topic Revision`,
      topicId,
      status: 'scheduled',
      scheduledDate: targetDate,
      intervalDays: daysLater,
    };
    setRevisionItems((prev) => [newItem, ...prev]);
  };

  const completeRevisionItem = (id: string) => {
    sounds.playCompleteChime();
    setRevisionItems((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'completed' as const } : r))
    );
  };

  const uploadLearningMaterial = (
    id: string,
    fileData: { name: string; size: number; text?: string }
  ) => {
    sounds.playSuccess();
    setLearningMaterials((prev) =>
      prev.map((mat) =>
        mat.id === id
          ? {
              ...mat,
              filename: fileData.name,
              fileSize: fileData.size,
              status: 'ready' as const,
              contentInExport: true,
              uploadedAt: new Date().toISOString(),
              extractedText:
                fileData.text ||
                `Extracted verified study material from ${fileData.name}. Grounded key principles for NDA syllabus reference.`,
            }
          : mat
      )
    );
  };

  const deleteLearningMaterial = (id: string) => {
    sounds.playClick();
    setLearningMaterials((prev) => prev.filter((m) => m.id !== id));
    if (activeStudyDocument?.id === id) {
      setActiveStudyDocument(null);
    }
  };

  const resolveConflict = (id: string, choice: string) => {
    sounds.playSuccess();
    setConflicts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, resolved: true, resolutionChoice: choice } : c))
    );
  };

  // --------------------------------------------------------------------------
  // KNOWLEDGE CORE: DAILY COACHING NOTES ACTIONS
  // --------------------------------------------------------------------------
  const addCoachingKit = (rawKit: CoachingNoteKit) => {
    const kit = compactCoachingKitForStorage(rawKit);
    sounds.playCompleteChime();
    setCoachingKits((prev) => [kit, ...prev]);
    setActiveCoachingKitId(kit.id);

    // 1. Register in Study Library (learningMaterials) so EDITH Chat & Cloud Sync have it
    const newDoc: LearningMaterialDocument = {
      id: `doc-${kit.id}`,
      title: kit.title,
      filename: kit.layerA.files[0]?.name || `${kit.classification.chapter}.txt`,
      format: kit.layerA.files[0]?.kind || 'text',
      fileSize: kit.layerA.files.reduce((acc, f) => acc + (f.sizeBytes || 0), 0),
      contentInExport: true,
      status: 'ready',
      uploadedAt: kit.createdAt,
      extractedText: `${kit.layerA.rawCombinedText}\n\n[ORGANIZED NOTES]\n${kit.layerB.sections
        .map((s) => `${s.title}:\n${s.content}`)
        .join('\n\n')}`,
      sourceReference: `${kit.coachingInstitute} · ${kit.lectureDate}`,
      notes: `${kit.classification.subject} → ${kit.classification.chapter}`,
    };
    setLearningMaterials((prev) => [newDoc, ...prev]);
    setActiveStudyDocument(newDoc);

    // 2. Link or create matching SyllabusTopic so Subject & Chapter tracker stays in sync
    setSyllabus((prev) => {
      const existingIdx = prev.findIndex(
        (s) =>
          s.subject === kit.classification.subject &&
          (s.title.toLowerCase().includes(kit.classification.chapter.toLowerCase().slice(0, 12)) ||
            kit.classification.chapter.toLowerCase().includes(s.title.toLowerCase().slice(0, 12)))
      );
      if (existingIdx >= 0) {
        return prev.map((item, idx) =>
          idx === existingIdx
            ? {
                ...item,
                status: item.status === 'not_started' ? 'learning' : item.status,
                lastReviewed: kit.lectureDate,
                keyConcepts: Array.from(
                  new Set([...item.keyConcepts, ...kit.classification.subtopics])
                ).slice(0, 6),
              }
            : item
        );
      }
      const createdTopic: SyllabusTopic = {
        id: `syl-${Date.now()}`,
        subject: kit.classification.subject,
        title: kit.classification.chapter,
        commercePrerequisite:
          kit.layerC.supplementaryItems[0]?.exampleOrAnalogy ||
          `Grounded from ${kit.coachingInstitute} class notes (${kit.lectureDate}).`,
        status: 'learning',
        accuracy: 75,
        timesPracticed: 1,
        lastReviewed: kit.lectureDate,
        keyConcepts: kit.classification.subtopics.slice(0, 5),
      };
      return [createdTopic, ...prev];
    });

    // 3. Add generated practice questions into the global Question bank
    if (kit.practiceQuestions.length > 0) {
      setQuestions((prev) => [...kit.practiceQuestions, ...prev]);
    }
  };

  const updateCoachingKit = (
    id: string,
    updater: (kit: CoachingNoteKit) => CoachingNoteKit
  ) => {
    setCoachingKits((prev) => prev.map((k) => (k.id === id ? updater(k) : k)));
  };

  const deleteCoachingKit = (id: string) => {
    sounds.playClick();
    setCoachingKits((prev) => {
      const remaining = prev.filter((k) => k.id !== id);
      if (activeCoachingKitId === id && remaining.length > 0) {
        setActiveCoachingKitId(remaining[0].id);
      }
      return remaining;
    });
  };

  const logCoachingQuizAnswer = (
    kitId: string,
    question: Question,
    selectedIndex: number
  ) => {
    const isCorrect = selectedIndex === question.correctIndex;
    if (isCorrect) {
      sounds.playSuccess();
    } else {
      sounds.playClick();
    }

    setCoachingKits((prev) =>
      prev.map((k) => {
        if (k.id !== kitId) return k;
        return {
          ...k,
          quizAttempts: {
            attemptedCount: k.quizAttempts.attemptedCount + 1,
            correctCount: k.quizAttempts.correctCount + (isCorrect ? 1 : 0),
            lastAttemptedAt: new Date().toISOString(),
          },
        };
      })
    );

    if (!isCorrect) {
      const alreadyLogged = mistakes.some((m) => m.questionId === question.id);
      if (!alreadyLogged) {
        const { nextReviewDate, intervalDays, repetitions } = calculateNextReview(false, 0);
        const newMistake: MistakeRecord = {
          id: `mistake-kit-${Date.now()}`,
          questionId: question.id,
          questionText: question.text,
          userAnswer: question.options[selectedIndex] || 'Incorrect Choice',
          correctAnswer: question.options[question.correctIndex],
          explanation: question.explanation,
          rootCause: 'Conceptual Error',
          subject: question.subject,
          topic: question.topic,
          dateLogged: new Date().toISOString().slice(0, 10),
          nextReviewDate,
          repetitions,
          intervalDays,
        };
        setMistakes((prev) => [newMistake, ...prev]);
      }
    }
  };

  // --------------------------------------------------------------------------
  // MIGRATION IMPORT ENGINE
  // --------------------------------------------------------------------------
  const importMigrationData = (payload: any) => {
    const res = processMigrationImport(payload, {
      memories,
      goals,
      exams: targetExams,
      weakTopics,
      revisionItems,
      learningMaterials,
      assessments: assessmentResults,
      conflicts,
      syllabus,
      tasks,
      profile,
    });

    setMemories(res.updatedState.memories);
    setGoals(res.updatedState.goals);
    setTargetExams(res.updatedState.exams);
    setWeakTopics(res.updatedState.weakTopics);
    setRevisionItems(res.updatedState.revisionItems);
    setLearningMaterials(res.updatedState.learningMaterials);
    setAssessmentResults(res.updatedState.assessments);
    setConflicts(res.updatedState.conflicts);
    setProfile(res.updatedState.profile);

    sounds.playSuccess();
    return {
      success: true,
      importedCounts: res.result.importedCounts,
      totalImported: res.result.totalImported,
      skippedDuplicates: res.result.skippedDuplicates,
      conflictsPreserved: res.result.conflictsPreserved,
      message: res.result.message,
    };
  };

  // --------------------------------------------------------------------------
  // PHASE 1 DISPATCHERS (Preserved)
  // --------------------------------------------------------------------------
  const updateProfile = (updates: Partial<UserProfile>) => {
    sounds.playClick();
    if (updates.theme) {
      localStorage.setItem('theme_explicitly_set', 'true');
    }
    setProfile((prev) => ({ ...prev, ...updates }));
  };

  const toggleTask = (id: string) => {
    sounds.playClick();
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const addTask = (task: Omit<Task, 'id' | 'date'>) => {
    sounds.playClick();
    const newTask: Task = {
      ...task,
      id: `task-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const rePlanTasks = (strategy: 'night' | 'tomorrow') => {
    sounds.playClick();
    if (strategy === 'night') {
      setTasks((prev) =>
        prev.map((t) =>
          !t.completed ? { ...t, scheduledTime: '08:45 PM', durationMinutes: Math.min(t.durationMinutes, 40) } : t
        )
      );
    } else {
      setTasks((prev) =>
        prev.map((t) =>
          !t.completed && t.priority === 'CRITICAL'
            ? { ...t, scheduledTime: 'Tomorrow 09:15 AM' }
            : t
        )
      );
    }
  };

  const updateTopicStatus = (id: string, status: MasteryState, accuracy?: number) => {
    setSyllabus((prev) =>
      prev.map((top) =>
        top.id === id
          ? {
              ...top,
              status,
              accuracy: accuracy !== undefined ? accuracy : top.accuracy,
              timesPracticed: top.timesPracticed + 1,
              lastReviewed: new Date().toISOString().slice(0, 10),
            }
          : top
      )
    );
  };

  const addMistake = (
    mistake: Omit<
      MistakeRecord,
      'id' | 'dateLogged' | 'nextReviewDate' | 'repetitions' | 'intervalDays'
    >
  ): MistakeRecord => {
    const { nextReviewDate, intervalDays, repetitions } = calculateNextReview(false, 0);
    const created: MistakeRecord = {
      ...mistake,
      id: `mistake-${Date.now()}`,
      dateLogged: new Date().toISOString().slice(0, 10),
      nextReviewDate,
      repetitions,
      intervalDays,
    };
    setMistakes((prev) => [created, ...prev]);
    return created;
  };

  const resolveMistake = (id: string) => {
    sounds.playSuccess();
    setMistakes((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const { nextReviewDate, intervalDays, repetitions } = calculateNextReview(true, m.repetitions);
          return {
            ...m,
            nextReviewDate,
            intervalDays,
            repetitions,
          };
        }
        return m;
      })
    );
  };

  const addFitnessLog = (log: Omit<FitnessLog, 'id' | 'date'>) => {
    sounds.playSuccess();
    const newLog: FitnessLog = {
      ...log,
      id: `fit-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
    };
    setFitnessLogs((prev) => [newLog, ...prev]);
  };

  const addProject = (proj: Omit<CreativeProject, 'id' | 'createdAt'>) => {
    sounds.playSuccess();
    const newProj: CreativeProject = {
      ...proj,
      id: `proj-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setProjects((prev) => [newProj, ...prev]);
  };

  const addDistraction = (trigger: string, durationMinutes: number) => {
    sounds.playClick();
    const newLog: DistractionLog = {
      id: `dist-${Date.now()}`,
      trigger,
      durationMinutes,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setDistractions((prev) => [newLog, ...prev]);
  };

  const toggleTimer = () => {
    sounds.playClick();
    setTimerRunning((prev) => !prev);
  };

  const resetTimer = () => {
    sounds.playClick();
    setTimerRunning(false);
    setTimerSecondsLeft(timerDuration);
  };

  const setTimerPreset = (minutes: number) => {
    sounds.playClick();
    const secs = minutes * 60;
    setTimerDuration(secs);
    setTimerSecondsLeft(secs);
    setTimerRunning(false);
  };

  const startExam = (examQuestions: Question[], durationMinutes: number, title?: string) => {
    sounds.playClick();
    setActiveExam({
      isActive: true,
      paperTitle: title || 'NDA Mock Examination',
      questions: examQuestions,
      currentIndex: 0,
      userAnswers: {},
      markedForReview: {},
      timeLeft: durationMinutes * 60,
      totalDurationSeconds: durationMinutes * 60,
      isSubmitted: false,
      result: null,
    });
  };

  const selectExamAnswer = (optionIdx: number) => {
    sounds.playClick();
    setActiveExam((prev) => ({
      ...prev,
      userAnswers: {
        ...prev.userAnswers,
        [prev.currentIndex]: optionIdx,
      },
    }));
  };

  const toggleExamReview = (idx: number) => {
    sounds.playClick();
    setActiveExam((prev) => ({
      ...prev,
      markedForReview: {
        ...prev.markedForReview,
        [idx]: !prev.markedForReview[idx],
      },
    }));
  };

  const nextExamQuestion = () => {
    sounds.playClick();
    setActiveExam((prev) => ({
      ...prev,
      currentIndex: Math.min(prev.currentIndex + 1, prev.questions.length - 1),
    }));
  };

  const prevExamQuestion = () => {
    sounds.playClick();
    setActiveExam((prev) => ({
      ...prev,
      currentIndex: Math.max(prev.currentIndex - 1, 0),
    }));
  };

  const jumpToExamQuestion = (idx: number) => {
    sounds.playClick();
    setActiveExam((prev) => ({
      ...prev,
      currentIndex: idx,
    }));
  };

  const submitExam = () => {
    sounds.playCompleteChime();
    setActiveExam((prev) => {
      const scoring = calculateNDAScore(prev.userAnswers, prev.questions);

      prev.questions.forEach((q, idx) => {
        const userAns = prev.userAnswers[idx];
        if (userAns !== undefined && userAns !== -1 && userAns !== q.correctIndex) {
          const already = mistakes.some((ex) => ex.questionId === q.id);
          if (!already) {
            const { nextReviewDate, intervalDays, repetitions } = calculateNextReview(false, 0);
            const newMistake: MistakeRecord = {
              id: `mistake-${Date.now()}-${q.id}`,
              questionId: q.id,
              questionText: q.text,
              userAnswer: q.options[userAns] || 'Unselected',
              correctAnswer: q.options[q.correctIndex],
              explanation: q.explanation,
              rootCause: 'Conceptual Error',
              subject: q.subject,
              topic: q.topic,
              dateLogged: new Date().toISOString().slice(0, 10),
              nextReviewDate,
              repetitions,
              intervalDays,
            };
            setMistakes((ex) => [newMistake, ...ex]);
          }
        }
      });

      return {
        ...prev,
        isSubmitted: true,
        result: scoring,
      };
    });
  };

  const exitExam = () => {
    sounds.playClick();
    setActiveExam((prev) => ({
      ...prev,
      isActive: false,
      isSubmitted: false,
      result: null,
    }));
  };

  // --------------------------------------------------------------------------
  // OPERATION APEX DISPATCHERS (Skincare & Calisthenics)
  // --------------------------------------------------------------------------
  const updateApexSkinProfile = (updates: Partial<ApexSkinProfile>) => {
    sounds.playClick();
    setApexSkinProfile((prev) => ({ ...prev, ...updates }));
  };

  const toggleApexRoutineStep = (id: string) => {
    sounds.playClick();
    setApexRoutineSteps((prev) =>
      prev.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s))
    );
  };

  const addApexRoutineStep = (step: Omit<ApexRoutineStep, 'id' | 'completed'>) => {
    sounds.playSuccess();
    const newStep: ApexRoutineStep = {
      ...step,
      id: `step-${Date.now()}`,
      completed: false,
    };
    setApexRoutineSteps((prev) => [...prev, newStep]);
  };

  const deleteApexRoutineStep = (id: string) => {
    sounds.playClick();
    setApexRoutineSteps((prev) => prev.filter((s) => s.id !== id));
  };

  const addApexSkinConcern = (item: Omit<ApexSkinConcernRecord, 'id' | 'date'>) => {
    sounds.playSuccess();
    const newRecord: ApexSkinConcernRecord = {
      ...item,
      id: `con-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
    };
    setApexSkinConcerns((prev) => [newRecord, ...prev]);
  };

  const deleteApexSkinConcern = (id: string) => {
    sounds.playClick();
    setApexSkinConcerns((prev) => prev.filter((c) => c.id !== id));
  };

  const addApexProduct = (item: Omit<ApexProductItem, 'id'>) => {
    sounds.playSuccess();
    const newProduct: ApexProductItem = {
      ...item,
      id: `prod-${Date.now()}`,
    };
    setApexProducts((prev) => [newProduct, ...prev]);
  };

  const deleteApexProduct = (id: string) => {
    sounds.playClick();
    setApexProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const addApexCalisthenicsLog = (log: Omit<ApexCalisthenicsLog, 'id' | 'date'>) => {
    sounds.playSuccess();
    const newLog: ApexCalisthenicsLog = {
      ...log,
      id: `cal-log-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
    };
    setApexCalisthenicsLogs((prev) => [newLog, ...prev]);
  };

  const deleteApexCalisthenicsLog = (id: string) => {
    sounds.playClick();
    setApexCalisthenicsLogs((prev) => prev.filter((l) => l.id !== id));
  };

  const updateApexMilestone = (id: string, updates: Partial<ApexSkillMilestone>) => {
    sounds.playSuccess();
    setApexMilestones((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...updates } : m))
    );
  };

  const addApexBodyMetric = (metric: Omit<ApexBodyMetric, 'id' | 'date'>) => {
    sounds.playSuccess();
    const newMetric: ApexBodyMetric = {
      ...metric,
      id: `bm-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
    };
    setApexBodyMetrics((prev) => [newMetric, ...prev]);
  };

  // --------------------------------------------------------------------------
  // OPERATION IRON MIND DISPATCHERS (Calm Health & Recovery)
  // --------------------------------------------------------------------------
  const addIronMindSleepLog = (log: Omit<IronMindSleepLog, 'id'>) => {
    sounds.playSuccess();
    const newLog: IronMindSleepLog = {
      ...log,
      id: `slp-${Date.now()}`,
    };
    setIronMindSleepLogs((prev) => [newLog, ...prev]);
  };

  const deleteIronMindSleepLog = (id: string) => {
    sounds.playClick();
    setIronMindSleepLogs((prev) => prev.filter((l) => l.id !== id));
  };

  const logHydrationIntake = (amountMl: number) => {
    sounds.playClick();
    setIronMindHydration((prev) => {
      const newAmount = Math.max(0, prev.amountMl + amountMl);
      return {
        ...prev,
        amountMl: newAmount,
        glassesCount: Math.round(newAmount / 250),
      };
    });
  };

  const setHydrationTarget = (targetMl: number) => {
    sounds.playClick();
    setIronMindHydration((prev) => ({ ...prev, targetMl }));
  };

  const addIronMindNutritionLog = (log: Omit<IronMindNutritionLog, 'id'>) => {
    sounds.playSuccess();
    const newLog: IronMindNutritionLog = {
      ...log,
      id: `nut-${Date.now()}`,
    };
    setIronMindNutritionLogs((prev) => [newLog, ...prev]);
  };

  const deleteIronMindNutritionLog = (id: string) => {
    sounds.playClick();
    setIronMindNutritionLogs((prev) => prev.filter((l) => l.id !== id));
  };

  const addIronMindEnergyCheckin = (checkin: Omit<IronMindEnergyCheckin, 'id' | 'timestamp'>) => {
    sounds.playSuccess();
    const newCheckin: IronMindEnergyCheckin = {
      ...checkin,
      id: `nrg-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    setIronMindEnergyCheckins((prev) => [newCheckin, ...prev]);
  };

  const addIronMindRecoveryLog = (log: Omit<IronMindRecoveryLog, 'id' | 'date'>) => {
    sounds.playSuccess();
    const newLog: IronMindRecoveryLog = {
      ...log,
      id: `rec-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
    };
    setIronMindRecoveryLogs((prev) => [newLog, ...prev]);
  };

  const addIronMindMoodLog = (log: Omit<IronMindMoodLog, 'id' | 'timestamp'>) => {
    sounds.playSuccess();
    const newLog: IronMindMoodLog = {
      ...log,
      id: `mood-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    setIronMindMoodLogs((prev) => [newLog, ...prev]);
  };

  const deleteIronMindMoodLog = (id: string) => {
    sounds.playClick();
    setIronMindMoodLogs((prev) => prev.filter((m) => m.id !== id));
  };

  const toggleIronMindHabit = (id: string) => {
    sounds.playClick();
    setIronMindHabits((prev) =>
      prev.map((h) => (h.id === id ? { ...h, completed: !h.completed } : h))
    );
  };

  return (
    <OfficerContext.Provider
      value={{
        activeTab,
        setActiveTab,
        profile,
        setProfile,
        updateProfile,
        tasks,
        toggleTask,
        addTask,
        rePlanTasks,
        syllabus,
        updateTopicStatus,
        questions,
        setQuestions,
        mistakes,
        addMistake,
        resolveMistake,
        fitnessLogs,
        addFitnessLog,
        projects,
        addProject,
        distractions,
        addDistraction,
        timerSecondsLeft,
        timerDuration,
        timerRunning,
        timerMode,
        totalFocusMinutesThisWeek,
        toggleTimer,
        resetTimer,
        setTimerPreset,
        boxBreathingOpen,
        setBoxBreathingOpen,
        generateMockModalOpen,
        setGenerateMockModalOpen,
        activeExam,
        startExam,
        selectExamAnswer,
        toggleExamReview,
        nextExamQuestion,
        prevExamQuestion,
        jumpToExamQuestion,
        submitExam,
        exitExam,
        daysUntilExam,
        isStudyWindowActive,
        greeting,

        // Phase 2
        conversations,
        allMessages,
        currentConversationId,
        messages,
        createConversation,
        startNewChatSession,
        switchConversation,
        renameConversation,
        deleteConversation,
        addMessageToCurrentConversation,
        updateConversationMessage,
        clearCurrentConversationMessages,
        updateMessageCorrection,
        isEdithOverlayOpen,
        setIsEdithOverlayOpen,
        edithOverlayMode,
        setEdithOverlayMode,
        openEdithOverlay,
        initialEdithPrompt,
        clearInitialEdithPrompt,
        memories,
        addMemory,
        updateMemory,
        deleteMemory,
        toggleMemoryEnabled,
        clearAllMemories,
        goals,
        targetExams,
        weakTopics,
        updateWeakTopic,
        revisionItems,
        scheduleRevisionForTopic,
        completeRevisionItem,
        learningMaterials,
        uploadLearningMaterial,
        deleteLearningMaterial,
        activeStudyDocument,
        setActiveStudyDocument,
        assessmentResults,
        conflicts,
        resolveConflict,
        isNdaImportModalOpen,
        setIsNdaImportModalOpen,
        isMemoryModalOpen,
        setIsMemoryModalOpen,
        isLibraryModalOpen,
        setIsLibraryModalOpen,
        coachingKits,
        activeCoachingKitId,
        setActiveCoachingKitId,
        isCoachingUploadOpen,
        setIsCoachingUploadOpen,
        addCoachingKit,
        updateCoachingKit,
        deleteCoachingKit,
        logCoachingQuizAnswer,
        importMigrationData,

        // Operation Apex
        apexSkinProfile,
        updateApexSkinProfile,
        apexRoutineSteps,
        toggleApexRoutineStep,
        addApexRoutineStep,
        deleteApexRoutineStep,
        apexSkinConcerns,
        addApexSkinConcern,
        deleteApexSkinConcern,
        apexProducts,
        addApexProduct,
        deleteApexProduct,
        apexCalisthenicsLogs,
        addApexCalisthenicsLog,
        deleteApexCalisthenicsLog,
        apexMilestones,
        updateApexMilestone,
        apexBodyMetrics,
        addApexBodyMetric,

        // Operation Iron Mind
        ironMindSleepLogs,
        addIronMindSleepLog,
        deleteIronMindSleepLog,
        ironMindHydration,
        logHydrationIntake,
        setHydrationTarget,
        ironMindNutritionLogs,
        addIronMindNutritionLog,
        deleteIronMindNutritionLog,
        ironMindEnergyCheckins,
        addIronMindEnergyCheckin,
        ironMindRecoveryLogs,
        addIronMindRecoveryLog,
        ironMindMoodLogs,
        addIronMindMoodLog,
        deleteIronMindMoodLog,
        ironMindHabits,
        toggleIronMindHabit,

        // Phase 3: Real-Time Cloud Sync & Offline Data Support
        isOnline,
        authReady,
        authUser,
        syncStatus,
        lastSyncedAt,
        pendingOfflineCount,
        cloudRecordCount,
        loginWithGoogle,
        logoutFromCloud,
        forceCloudSync,
      }}
    >
      {children}
    </OfficerContext.Provider>
  );
};

export const useOfficer = () => {
  const context = useContext(OfficerContext);
  if (!context) {
    throw new Error('useOfficer must be used within an OfficerProvider');
  }
  return context;
};
