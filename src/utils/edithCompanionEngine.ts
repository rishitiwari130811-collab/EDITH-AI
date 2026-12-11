import { ViewTab, SyllabusTopic, Task, WeakTopicRecord, RevisionScheduleItem } from '../types';

export type CompanionState =
  | 'IDLE'
  | 'DRAGGING'
  | 'OPENING'
  | 'EXPANDED'
  | 'LISTENING'
  | 'THINKING'
  | 'SPEAKING'
  | 'MINIMIZED'
  | 'HIDDEN'
  | 'ERROR';

export type CompanionInterfaceMode = 'companion' | 'conversation' | 'teaching';

export type EdithExpressionState =
  | 'idle_breathing'
  | 'friendly_smile'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'explaining'
  | 'encouraging'
  | 'concern'
  | 'greeting'
  | 'farewell';

export type EdithCharacterGesture =
  | 'calm'
  | 'wave'
  | 'point_explain'
  | 'chin_think'
  | 'listening_lean'
  | 'cheer';

export interface EdithExpressionDescriptor {
  expression: EdithExpressionState;
  label: string;
  subtitle: string;
  gesture: EdithCharacterGesture;
  accentColor: 'violet' | 'cyan' | 'emerald' | 'amber';
}

export interface TeachingLessonCard {
  id: string;
  subject: string;
  topicTitle: string;
  edithIntro: string;
  structuredNotes: string[];
  diagramType: 'unit_circle' | 'projectile_arc' | 'commerce_bridge';
  diagramCaption: string;
  workedExample: {
    problem: string;
    solutionSteps: string[];
  };
  checkQuestion: {
    question: string;
    options: string[];
    correctIndex: number;
    encouragingFeedback: string;
    correctiveExplanation: string;
  };
}

export type CompanionVisibilityPref = 'both' | 'in_app' | 'android_overlay' | 'hidden';
export type CompanionAnimationPref = 'smooth' | 'reduced';
export type CompanionNotificationPref = 'important_only' | 'all' | 'off';
export type AndroidOverlayPermissionState = 'not_requested' | 'granted' | 'denied' | 'revoked';

export interface CompanionPosition {
  x: number;
  y: number;
  dockEdge: 'left' | 'right';
}

export interface CompanionPreferences {
  visibility: CompanionVisibilityPref;
  animation: CompanionAnimationPref;
  notifications: CompanionNotificationPref;
  voiceEnabled: boolean;
  voiceMuted: boolean;
  androidPermission: AndroidOverlayPermissionState;
  androidOverlayActive: boolean;
}

export type CompanionAppEventType =
  | 'page_changed'
  | 'chapter_opened'
  | 'notes_uploaded'
  | 'quiz_completed'
  | 'revision_due'
  | 'workout_started'
  | 'running_completed'
  | 'daily_checkin_saved';

export interface CompanionAppEvent {
  type: CompanionAppEventType;
  timestamp: number;
  label: string;
  detail?: string;
  subject?: string;
  important: boolean;
}

export interface CompanionQuickAction {
  id: string;
  label: string;
  kind: 'prompt' | 'navigate' | 'timer' | 'upload_notes' | 'teach_topic';
  promptText?: string;
  targetTab?: ViewTab;
  badgeText?: string;
}

export interface CompanionApprovedContext {
  activeTab: ViewTab;
  sectionLabel: string;
  daysUntilExam: number;
  pendingTasksCount: number;
  nextTaskTitle?: string;
  dueRevisionsCount: number;
  topWeakTopic?: string;
  activeTopicTitle?: string;
  coachingKitsCount: number;
  timerRunning: boolean;
  lastEvent?: CompanionAppEvent | null;
}

export const APPROVED_EDITH_ASSETS = {
  characterStudioRender:
    '/assets/aistudio/file_0000000087148208b63f0662746c0398_ef26f17a.png',
  characterReferenceSheet:
    '/assets/aistudio/file_0000000055d48208942fa2dadea2dffe_af273d1e.png',
} as const;

export const DEFAULT_COMPANION_PREFERENCES: CompanionPreferences = {
  visibility: 'both',
  animation: 'smooth',
  notifications: 'important_only',
  voiceEnabled: true,
  voiceMuted: false,
  androidPermission: 'not_requested',
  androidOverlayActive: false,
};

export const SECTION_LABELS: Record<ViewTab, string> = {
  mission_control: 'Command Center',
  ai_academy: 'AI Academy',
  practice_lab: 'Practice Lab',
  study_planner: 'Study Planner',
  fitness_tracker: 'Operation Run',
  revision_vault: 'Mistake Vault',
  official_hq: 'Study Library',
  creative_studio: 'Creative Studio',
  settings: 'Settings',
  operation_apex: 'Operation Apex',
  operation_iron_mind: 'Operation Iron Mind',
};

export type CompanionTransitionAction =
  | { type: 'START_DRAG' }
  | { type: 'END_DRAG'; previousState?: CompanionState }
  | { type: 'OPEN_PANEL' }
  | { type: 'PANEL_OPENED' }
  | { type: 'CLOSE_PANEL' }
  | { type: 'START_LISTENING' }
  | { type: 'STOP_LISTENING' }
  | { type: 'START_THINKING' }
  | { type: 'START_SPEAKING' }
  | { type: 'FINISH_SPEAKING' }
  | { type: 'MINIMIZE' }
  | { type: 'HIDE' }
  | { type: 'RESTORE' }
  | { type: 'SET_ERROR' }
  | { type: 'CLEAR_ERROR' };

/**
 * Deterministic state machine for the EDITH Floating Companion
 */
export function transitionCompanionState(
  currentState: CompanionState,
  action: CompanionTransitionAction
): CompanionState {
  switch (action.type) {
    case 'START_DRAG':
      return 'DRAGGING';
    case 'END_DRAG':
      if (action.previousState && action.previousState !== 'DRAGGING') {
        return action.previousState;
      }
      return 'IDLE';
    case 'OPEN_PANEL':
      return 'EXPANDED';
    case 'PANEL_OPENED':
      return 'EXPANDED';
    case 'CLOSE_PANEL':
      return 'IDLE';
    case 'START_LISTENING':
      return 'LISTENING';
    case 'STOP_LISTENING':
      return 'EXPANDED';
    case 'START_THINKING':
      return 'THINKING';
    case 'START_SPEAKING':
      return 'SPEAKING';
    case 'FINISH_SPEAKING':
      return 'EXPANDED';
    case 'MINIMIZE':
      return 'MINIMIZED';
    case 'HIDE':
      return 'HIDDEN';
    case 'RESTORE':
      return 'IDLE';
    case 'SET_ERROR':
      return 'ERROR';
    case 'CLEAR_ERROR':
      return 'EXPANDED';
    default:
      return currentState;
  }
}

/**
 * Maps CompanionState to EdithCore's visual state so the secondary original orb animates in sync
 */
export function mapCompanionStateToOrbState(
  state: CompanionState
): 'idle' | 'thinking' | 'responding' | 'listening' | 'error' {
  switch (state) {
    case 'LISTENING':
      return 'listening';
    case 'THINKING':
      return 'thinking';
    case 'SPEAKING':
      return 'responding';
    case 'ERROR':
      return 'error';
    default:
      return 'idle';
  }
}

/**
 * Deterministically drives EDITH's facial expression and body gesture from actual interaction state
 * (Never random)
 */
export function deriveEdithExpression(params: {
  companionState: CompanionState;
  interfaceMode: CompanionInterfaceMode;
  lastUserMessage?: string;
   recentStruggle?: boolean;
  recentSuccess?: boolean;
  justOpened?: boolean;
}): EdithExpressionDescriptor {
  const {
    companionState,
    interfaceMode,
    lastUserMessage = '',
    recentStruggle = false,
    recentSuccess = false,
    justOpened = false,
  } = params;

  if (companionState === 'LISTENING') {
    return {
      expression: 'listening',
      label: 'Listening',
      subtitle: 'Go ahead, I am listening to your question...',
      gesture: 'listening_lean',
      accentColor: 'cyan',
    };
  }

  if (companionState === 'THINKING') {
    return {
      expression: 'thinking',
      label: 'Thinking',
      subtitle: 'Working through the steps for you...',
      gesture: 'chin_think',
      accentColor: 'violet',
    };
  }

  if (companionState === 'SPEAKING') {
    if (interfaceMode === 'teaching') {
      return {
        expression: 'explaining',
        label: 'Explaining',
        subtitle: 'Breaking the concept down clearly',
        gesture: 'point_explain',
        accentColor: 'cyan',
      };
    }
    return {
      expression: 'speaking',
      label: 'Speaking',
      subtitle: 'Sharing guidance with you',
      gesture: 'calm',
      accentColor: 'cyan',
    };
  }

  const lowerMsg = lastUserMessage.toLowerCase();
  const hasStruggleKeyword =
    recentStruggle ||
    companionState === 'ERROR' ||
    lowerMsg.includes('confused') ||
    lowerMsg.includes('hard') ||
    lowerMsg.includes('stuck') ||
    lowerMsg.includes('help') ||
    lowerMsg.includes('wrong');

  if (hasStruggleKeyword) {
    return {
      expression: 'concern',
      label: 'Here to Help',
      subtitle: "Don't worry—let's take this one step at a time.",
      gesture: 'calm',
      accentColor: 'amber',
    };
  }

  if (
    recentSuccess ||
    lowerMsg.includes('done') ||
    lowerMsg.includes('solved') ||
    lowerMsg.includes('understood')
  ) {
    return {
      expression: 'encouraging',
      label: 'Encouraging',
      subtitle: 'Great work! Your consistency is paying off.',
      gesture: 'cheer',
      accentColor: 'emerald',
    };
  }

  if (lowerMsg.includes('bye') || lowerMsg.includes('goodnight')) {
    return {
      expression: 'farewell',
      label: 'See You Soon',
      subtitle: 'Rest well, Rishi. I will be right here when you return.',
      gesture: 'wave',
      accentColor: 'violet',
    };
  }

  if (interfaceMode === 'teaching') {
    return {
      expression: 'explaining',
      label: 'Teaching Mode',
      subtitle: 'Step-by-step guided lesson',
      gesture: 'point_explain',
      accentColor: 'violet',
    };
  }

  if (justOpened) {
    return {
      expression: 'greeting',
      label: 'Online & Ready',
      subtitle: "Hello, Rishi. I'm here. What are we working on today?",
      gesture: 'wave',
      accentColor: 'violet',
    };
  }

  return {
    expression: 'friendly_smile',
    label: 'Ready to Assist',
    subtitle: "Hello, Rishi. I'm here. What are we working on today?",
    gesture: 'calm',
    accentColor: 'violet',
  };
}

/**
 * Generates a structured, focused Teaching Mode lesson card based on current study context
 */
export function getContextualTeachingLesson(
  activeTab: ViewTab,
  activeTopicTitle?: string,
  topWeakTopic?: string
): TeachingLessonCard {
  const focusTopic =
    activeTopicTitle || topWeakTopic || 'Trigonometry: Right Triangles & Unit Circle';

  if (activeTab === 'practice_lab' || focusTopic.toLowerCase().includes('projectile')) {
    return {
      id: 'lesson-projectile-motion',
      subject: 'GAT Physics · Mechanics',
      topicTitle: 'Projectile Motion & Maximum Range',
      edithIntro:
        "Think of projectile motion like splitting a company's budget into two independent accounts: Horizontal (constant speed) and Vertical (gravity acts like a steady tax).",
      structuredNotes: [
        'Horizontal velocity (u·cosθ) stays constant because air resistance is neglected in standard NDA problems.',
        'Maximum horizontal range R = (u² · sin2θ) / g reaches its peak when sin2θ = 1, which happens at θ = 45°.',
        'Complementary launch angles (like 30° and 60°) always land at the exact same horizontal distance!',
      ],
      diagramType: 'projectile_arc',
      diagramCaption: 'Launch angle θ = 45° maximizes horizontal range R_max = u² / g',
      workedExample: {
        problem:
          'NDA PYQ: A ball is thrown at 20 m/s at 45° to the ground (take g = 10 m/s²). What is its maximum horizontal range?',
        solutionSteps: [
          '1. Recall R_max = u² / g when θ = 45°.',
          '2. Substitute u = 20 m/s and g = 10 m/s² → R_max = 400 / 10 = 40 meters.',
        ],
      },
      checkQuestion: {
        question:
          'If a shell achieves the same range at 25° and angle α, what is α?',
        options: ['45°', '65°', '75°'],
        correctIndex: 1,
        encouragingFeedback:
          'Spot on, Rishi! Complementary angles (90° − 25° = 65°) always produce equal horizontal range.',
        correctiveExplanation:
          'Almost! Remember that range is identical for complementary angles θ and (90° − θ). Since 90° − 25° = 65°, the answer is 65°.',
      },
    };
  }

  return {
    id: 'lesson-trig-unit-circle',
    subject: 'NDA Paper I · Mathematics',
    topicTitle: focusTopic,
    edithIntro:
      "Coming from Commerce, think of the Unit Circle as a ₹1 portfolio split between two assets: Cosine is your horizontal base share, and Sine is your vertical growth share.",
    structuredNotes: [
      'Fundamental Identity: sin²θ + cos²θ = 1 (just like two portfolio weights whose squares always balance to 1).',
      'Standard NDA Shortcut: At θ = 30°, sin 30° = 1/2 and cos 30° = √3/2. At θ = 45°, both equal 1/√2.',
      'Whenever you see (1 + tan²θ) in an NDA paper, immediately replace it with sec²θ to save 30 seconds.',
    ],
    diagramType: 'unit_circle',
    diagramCaption: 'Right-triangle projection inside the r = 1 unit circle',
    workedExample: {
      problem:
        'NDA PYQ: If sin θ + cos θ = √2, what is the value of tan θ + cot θ?',
      solutionSteps: [
        '1. Square both sides: (sin θ + cos θ)² = 2 ⇒ sin²θ + cos²θ + 2·sin θ·cos θ = 2.',
        '2. Since sin²θ + cos²θ = 1, we get 2·sin θ·cos θ = 1 ⇒ sin θ·cos θ = 1/2.',
        '3. Now rewrite tan θ + cot θ = (sin²θ + cos²θ) / (sin θ·cos θ) = 1 / (1/2) = 2.',
      ],
    },
    checkQuestion: {
      question: 'Quick Check: If sec²θ − tan²θ = k for any acute angle θ, what is k?',
      options: ['0', '1', '2'],
      correctIndex: 1,
      encouragingFeedback:
        'Bravo, Rishi! sec²θ − tan²θ is always 1—one of the fastest option-elimination tools in NDA Maths.',
      correctiveExplanation:
        'Let’s look closely: since 1 + tan²θ = sec²θ, subtracting tan²θ from both sides gives sec²θ − tan²θ = 1.',
    },
  };
}

/**
 * Computes edge-snapped coordinates constrained within safe viewport boundaries
 * so the bubble never covers top headers or bottom navigation bars.
 */
export function computeSnappedCompanionPosition(
  rawX: number,
  rawY: number,
  viewportWidth: number,
  viewportHeight: number,
  bubbleSize = 64
): CompanionPosition {
  const safeWidth = Math.max(320, viewportWidth);
  const safeHeight = Math.max(480, viewportHeight);
  const edgeMargin = 14;
  const topSafeMargin = 76;
  const bottomSafeMargin = 112;

  const minY = topSafeMargin;
  const maxY = Math.max(minY, safeHeight - bubbleSize - bottomSafeMargin);
  const clampedY = Math.min(maxY, Math.max(minY, Math.round(rawY)));

  const centerPointX = rawX + bubbleSize / 2;
  const dockEdge: 'left' | 'right' = centerPointX < safeWidth / 2 ? 'left' : 'right';

  const snappedX =
    dockEdge === 'left'
      ? edgeMargin
      : Math.max(edgeMargin, safeWidth - bubbleSize - edgeMargin);

  return {
    x: snappedX,
    y: clampedY,
    dockEdge,
  };
}

/**
 * Builds approved, privacy-safe application context from Officer OS state
 */
export function buildApprovedCompanionContext(params: {
  activeTab: ViewTab;
  daysUntilExam: number;
  tasks: Task[];
  revisionItems: RevisionScheduleItem[];
  weakTopics: WeakTopicRecord[];
  syllabus: SyllabusTopic[];
  coachingKitsCount: number;
  timerRunning: boolean;
  lastEvent?: CompanionAppEvent | null;
}): CompanionApprovedContext {
  const pendingTasks = params.tasks.filter((t) => !t.completed);
  const dueRevisions = params.revisionItems.filter((r) => r.status !== 'completed');
  const learningTopic =
    params.syllabus.find((s) => s.status === 'learning') || params.syllabus[0];

  return {
    activeTab: params.activeTab,
    sectionLabel: SECTION_LABELS[params.activeTab] || 'Command Center',
    daysUntilExam: params.daysUntilExam,
    pendingTasksCount: pendingTasks.length,
    nextTaskTitle: pendingTasks[0]?.title,
    dueRevisionsCount: dueRevisions.length,
    topWeakTopic: params.weakTopics[0]?.title,
    activeTopicTitle: learningTopic?.title,
    coachingKitsCount: params.coachingKitsCount,
    timerRunning: params.timerRunning,
    lastEvent: params.lastEvent || null,
  };
}

/**
 * Generates concise, friendly contextual suggestions without technical clutter
 */
export function deriveContextualCompanionActions(
  ctx: CompanionApprovedContext
): CompanionQuickAction[] {
  const actions: CompanionQuickAction[] = [];

  actions.push({
    id: 'teach-current-topic',
    label: `Teach me ${ctx.activeTopicTitle ? ctx.activeTopicTitle.split(':')[0] : 'Trigonometry'}`,
    kind: 'teach_topic',
  });

  if (ctx.dueRevisionsCount > 0 || ctx.topWeakTopic) {
    actions.push({
      id: 'drill-weak-topic',
      label: `Practice ${ctx.topWeakTopic ? ctx.topWeakTopic.split('(')[0].trim() : 'Weak Topic'}`,
      kind: 'prompt',
      promptText: `Can you help me practice my weak topic "${ctx.topWeakTopic || 'Trigonometry'}" with one simple example and a quick question?`,
    });
  }

  if (ctx.nextTaskTitle) {
    actions.push({
      id: 'tactical-brief-next-task',
      label: `Plan: ${ctx.nextTaskTitle.slice(0, 22)}`,
      kind: 'prompt',
      promptText: `Help me get started on "${ctx.nextTaskTitle}" with a friendly 3-step study plan.`,
    });
  }

  actions.push({
    id: 'toggle-focus-sprint',
    label: ctx.timerRunning ? 'View Focus Timer' : 'Start 25m Focus',
    kind: 'timer',
  });

  return actions.slice(0, 3);
}

/**
 * Determines whether an incoming app event should surface a notification badge
 * based on the user's configured notification preference ('important_only' | 'all' | 'off')
 */
export function shouldSurfaceCompanionNotification(
  event: CompanionAppEvent,
  pref: CompanionNotificationPref
): boolean {
  if (pref === 'off') return false;
  if (pref === 'important_only') return Boolean(event.important);
  return true;
}

const EVENT_CHANNEL_NAME = 'officeros:edith-companion-event';

export function emitEdithCompanionEvent(
  event: Omit<CompanionAppEvent, 'timestamp'>
): CompanionAppEvent {
  const fullEvent: CompanionAppEvent = {
    ...event,
    timestamp: Date.now(),
  };
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<CompanionAppEvent>(EVENT_CHANNEL_NAME, { detail: fullEvent })
    );
  }
  return fullEvent;
}

export function subscribeToEdithCompanionEvents(
  handler: (event: CompanionAppEvent) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const listener = (e: Event) => {
    const custom = e as CustomEvent<CompanionAppEvent>;
    if (custom.detail) {
      handler(custom.detail);
    }
  };
  window.addEventListener(EVENT_CHANNEL_NAME, listener);
  return () => window.removeEventListener(EVENT_CHANNEL_NAME, listener);
}
