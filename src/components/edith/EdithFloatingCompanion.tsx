import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  ShieldCheck,
  Power,
  ExternalLink,
  X,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  GraduationCap,
  Sparkles,
  Wrench,
  Monitor,
  StopCircle,
  BookOpen,
  Code2,
  Timer,
  Search,
  BellPlus,
  Settings,
  Eye,
  Play,
} from 'lucide-react';
import { useOfficer } from '../../context/OfficerContext';
import { EdithCreatureOrb } from './EdithCreatureOrb';
import { EdithViseme } from './Edith3DCharacterCanvas';
import {
  streamEdithResponse,
  synthesizeEdithSpeech,
  transcribeEdithAudio,
} from '../../services/edithProvider';
import {
  CompanionState,
  CompanionInterfaceMode,
  CompanionPosition,
  CompanionPreferences,
  CompanionAppEvent,
  DEFAULT_COMPANION_PREFERENCES,
  transitionCompanionState,
  computeSnappedCompanionPosition,
  buildApprovedCompanionContext,
  shouldSurfaceCompanionNotification,
  emitEdithCompanionEvent,
  subscribeToEdithCompanionEvents,
} from '../../utils/edithCompanionEngine';
import {
  EdithPermissionKey,
  EdithPermissionStateMap,
  DEFAULT_PERMISSION_STATE_MAP,
  EDITH_PERMISSION_DEFINITIONS,
  EDITH_TOOL_REGISTRY,
  EdithToolName,
  EdithPendingConfirmation,
  EdithToolExecutionResult,
  INITIAL_APPROVED_NOTIFICATIONS,
  M1_ARCHITECTURE_AUDIT_REPORT,
  ANDROID_NATIVE_HOST_SPECS,
  NotificationCategory,
  parseNaturalLanguageToolIntent,
} from '../../utils/edithAgentRegistry';
import {
  buildStructuredTeachingLesson,
  evaluateTeachingAnswer,
  parseTeachingTopicIntent,
  AnswerEvaluationResult,
} from '../../utils/edithTeachingEngine';
import {
  UPLOADED_ORB_IMAGE_REF,
  UPLOADED_ORB_VIDEO_REF,
  searchUserNotesAndSyllabus,
  EDITH_TOUCH_ACTION_REGISTRY,
  TouchActionId,
  TouchActionExecutionResult,
} from '../../utils/edithCreatureOrbEngine';
import { useEdithAnimation } from '../../hooks/useEdithAnimation';
import { OrbGlowLevel } from './EdithCreatureOrb';

const POS_STORAGE_KEY = 'officer_edith_companion_pos_v1';
const PREFS_STORAGE_KEY = 'officer_edith_companion_prefs_v1';
const PERMS_STORAGE_KEY = 'officer_edith_permissions_v1';
const ORB_SETTINGS_STORAGE_KEY = 'officer_edith_orb_creature_settings_v2';

export type OrbSizePreset = 'compact' | 'medium' | 'large' | 'xl';

export interface OrbPhoneAccessSettings {
  hapticsEnabled: boolean;
  wakeLockEnabled: boolean;
  clipboardEnabled: boolean;
  motionTiltEnabled: boolean;
  autoSyncSurroundings: boolean;
}

interface OrbCreatureSettings {
  playfulMovementEnabled: boolean;
  pauseParticles: boolean;
  isDockedToEdge: boolean;
  orbSizePreset: OrbSizePreset;
  orbScale: number;
  glowLevel: OrbGlowLevel;
  orbOnlyMinimalMode: boolean;
  phoneAccess: OrbPhoneAccessSettings;
}

const DEFAULT_ORB_CREATURE_SETTINGS: OrbCreatureSettings = {
  playfulMovementEnabled: true,
  pauseParticles: true,
  isDockedToEdge: false,
  orbSizePreset: 'medium',
  orbScale: 1.0,
  glowLevel: 'subtle',
  orbOnlyMinimalMode: false,
  phoneAccess: {
    hapticsEnabled: true,
    wakeLockEnabled: true,
    clipboardEnabled: true,
    motionTiltEnabled: true,
    autoSyncSurroundings: true,
  },
};

declare global {
  interface Window {
    EdithAndroidOverlayBridge?: {
      hasOverlayPermission?: () => boolean;
      requestOverlayPermission?: () => void;
      startOverlayService?: (payloadJson: string) => void;
      stopOverlayService?: () => void;
      syncCompanionState?: (payloadJson: string) => void;
      launchAppPackage?: (packageName: string, intentUri: string) => void;
    };
  }
}

export const EdithFloatingCompanion: React.FC = () => {
  const {
    profile,
    activeTab,
    setActiveTab,
    daysUntilExam,
    tasks,
    addTask,
    revisionItems,
    scheduleRevisionForTopic,
    weakTopics,
    syllabus,
    updateTopicStatus,
    mistakes,
    addMistake,
    coachingKits,
    activeCoachingKitId,
    setActiveCoachingKitId,
    timerRunning,
    toggleTimer,
    setTimerPreset,
    setIsCoachingUploadOpen,
    messages,
    addMessageToCurrentConversation,
    updateConversationMessage,
    isEdithOverlayOpen,
    memories,
    goals,
    activeStudyDocument,
  } = useOfficer();

  // Preferences persisted to localStorage
  const [prefs, setPrefs] = useState<CompanionPreferences>(() => {
    try {
      const saved = localStorage.getItem(PREFS_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_COMPANION_PREFERENCES, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_COMPANION_PREFERENCES;
  });

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore
    }
  }, [prefs]);

  // Orb creature settings (size, glow, playful movement, phone access, edge dock)
  const [orbSettings, setOrbSettings] = useState<OrbCreatureSettings>(() => {
    try {
      const saved = localStorage.getItem(ORB_SETTINGS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_ORB_CREATURE_SETTINGS,
          ...parsed,
          phoneAccess: {
            ...DEFAULT_ORB_CREATURE_SETTINGS.phoneAccess,
            ...(parsed.phoneAccess || {}),
          },
        };
      }
    } catch {
      // ignore
    }
    return DEFAULT_ORB_CREATURE_SETTINGS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(ORB_SETTINGS_STORAGE_KEY, JSON.stringify(orbSettings));
    } catch {
      // ignore
    }
  }, [orbSettings]);

  // Explicit Permission Registry state persisted to localStorage
  const [permissions, setPermissions] = useState<EdithPermissionStateMap>(() => {
    try {
      const saved = localStorage.getItem(PERMS_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_PERMISSION_STATE_MAP, ...JSON.parse(saved) };
      }
    } catch {
      // ignore
    }
    return DEFAULT_PERMISSION_STATE_MAP;
  });

  useEffect(() => {
    try {
      localStorage.setItem(PERMS_STORAGE_KEY, JSON.stringify(permissions));
    } catch {
      // ignore
    }
  }, [permissions]);

  // Companion state machine
  const [companionState, setCompanionState] = useState<CompanionState>(() =>
    prefs.visibility === 'hidden' ? 'HIDDEN' : 'IDLE'
  );

  // Interface modes: 'companion' (Touch-to-Action Command Center) | 'conversation' | 'teaching'
  const [interfaceMode, setInterfaceMode] = useState<CompanionInterfaceMode>('companion');
  const [isFullScreenMode, setIsFullScreenMode] = useState(false);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState(false);
  const [showArchitectureModal, setShowArchitectureModal] = useState(false);
  const [showReferenceComparisonModal, setShowReferenceComparisonModal] = useState(false);

  // Strict sensor & audio activity flags so we NEVER pretend EDITH is listening or speaking when inactive
  const [isMicrophoneActive, setIsMicrophoneActive] = useState(false);
  const [isAudioSpeaking, setIsAudioSpeaking] = useState(false);
  const [speechAmplitude, setSpeechAmplitude] = useState(0);
  const [, setActiveViseme] = useState<EdithViseme>('rest');

  // Creature Orb long-press drag flag
  const [isLongPressDragActive, setIsLongPressDragActive] = useState(false);

  // Touch-to-Action Command Center & Notes Search state
  const [showNotesSearchDrawer, setShowNotesSearchDrawer] = useState(false);
  const [notesSearchQuery, setNotesSearchQuery] = useState('');
  const [lastTouchActionResult, setLastTouchActionResult] =
    useState<TouchActionExecutionResult | null>(null);

  // Personal Teaching Engine state (supports "Logarithms", Syllabus Topics, and Uploaded Coaching Notes)
  const [selectedSourceType, setSelectedSourceType] = useState<
    'logarithms' | 'syllabus' | 'kit'
  >('logarithms');
  const [teachingTopicQuery, setTeachingTopicQuery] = useState<string | null>(
    'logarithms'
  );
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    () => syllabus[0]?.id || 'm-1'
  );
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [lastEvaluation, setLastEvaluation] = useState<AnswerEvaluationResult | null>(null);
  const [vivaTimerSeconds, setVivaTimerSeconds] = useState<number | null>(null);

  // Agent Tool Execution & Confirmation state
  const [pendingConfirmation, setPendingConfirmation] =
    useState<EdithPendingConfirmation | null>(null);
  const [lastToolResult, setLastToolResult] = useState<EdithToolExecutionResult | null>(
    null
  );
  const [notificationsQueue] = useState(INITIAL_APPROVED_NOTIFICATIONS);

  // User-initiated Screen Awareness stream state
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [screenAwarenessActive, setScreenAwarenessActive] = useState(false);

  const dispatchState = useCallback(
    (action: Parameters<typeof transitionCompanionState>[1]) => {
      setCompanionState((prev) => transitionCompanionState(prev, action));
    },
    []
  );

  // Position state with edge snapping & safe area margins
  const [position, setPosition] = useState<CompanionPosition>(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    try {
      const saved = localStorage.getItem(POS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CompanionPosition;
        return computeSnappedCompanionPosition(parsed.x, parsed.y, vw, vh);
      }
    } catch {
      // ignore
    }
    return computeSnappedCompanionPosition(vw - 82, 152, vw, vh);
  });

  useEffect(() => {
    try {
      localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(position));
    } catch {
      // ignore
    }
  }, [position]);

  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  useEffect(() => {
    const handleResize = () => {
      setViewportWidth(window.innerWidth);
      setPosition((prev) =>
        computeSnappedCompanionPosition(
          prev.dockEdge === 'left' ? 14 : window.innerWidth - 82,
          prev.y,
          window.innerWidth,
          window.innerHeight
        )
      );
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [inputText, setInputText] = useState('');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [lastEvent, setLastEvent] = useState<CompanionAppEvent | null>(null);
  const [unreadBadgeEvent, setUnreadBadgeEvent] = useState<CompanionAppEvent | null>(null);
  const [simulatingExternalOverlay, setSimulatingExternalOverlay] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const speechRecRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const visemeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastTapTimeRef = useRef<number>(0);
  const singleTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Dragging refs
  const dragInfoRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    initialX: number;
    initialY: number;
    moved: boolean;
    stateBeforeDrag: CompanionState;
  } | null>(null);

  // Timed Viva countdown
  useEffect(() => {
    if (vivaTimerSeconds === null || vivaTimerSeconds <= 0) return;
    const t = setInterval(() => {
      setVivaTimerSeconds((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [vivaTimerSeconds]);

  // Subscribe to explicit application events
  useEffect(() => {
    return subscribeToEdithCompanionEvents((event) => {
      setLastEvent(event);
      if (
        companionState !== 'EXPANDED' &&
        shouldSurfaceCompanionNotification(event, prefs.notifications)
      ) {
        setUnreadBadgeEvent(event);
      }
    });
  }, [companionState, prefs.notifications]);

  // Emit explicit events on page change
  const prevTabRef = useRef(activeTab);
  useEffect(() => {
    if (prevTabRef.current !== activeTab) {
      prevTabRef.current = activeTab;
      emitEdithCompanionEvent({
        type: 'page_changed',
        label: `Switched to ${activeTab.replace(/_/g, ' ')}`,
        important: false,
      });
    }
  }, [activeTab]);

  // Approved context
  const approvedContext = useMemo(
    () =>
      buildApprovedCompanionContext({
        activeTab,
        daysUntilExam,
        tasks,
        revisionItems,
        weakTopics,
        syllabus,
        coachingKitsCount: coachingKits.length,
        timerRunning,
        lastEvent,
      }),
    [
      activeTab,
      daysUntilExam,
      tasks,
      revisionItems,
      weakTopics,
      syllabus,
      coachingKits.length,
      timerRunning,
      lastEvent,
    ]
  );

  // Structured Teaching Lesson (supports Logarithms, Uploaded CoachingNoteKit, or NDA SyllabusTopic)
  const structuredLesson = useMemo(() => {
    if (selectedSourceType === 'logarithms') {
      return buildStructuredTeachingLesson({
        topicQuery: teachingTopicQuery || 'logarithms',
        allKits: coachingKits,
        allSyllabus: syllabus,
      });
    }
    const activeKit =
      selectedSourceType === 'kit'
        ? coachingKits.find((k) => k.id === activeCoachingKitId) || coachingKits[0]
        : null;
    const activeTopic =
      selectedSourceType === 'syllabus'
        ? syllabus.find((t) => t.id === selectedTopicId) || syllabus[0]
        : null;

    return buildStructuredTeachingLesson({
      selectedKit: activeKit,
      selectedTopic: activeTopic,
      allKits: coachingKits,
      allSyllabus: syllabus,
    });
  }, [
    selectedSourceType,
    teachingTopicQuery,
    activeCoachingKitId,
    selectedTopicId,
    coachingKits,
    syllabus,
  ]);

  const activeDiagnosticQuestion =
    structuredLesson.diagnosticQuestions[activeQuestionIdx] ||
    structuredLesson.diagnosticQuestions[0];

  // Live notes search matches
  const notesSearchMatches = useMemo(
    () =>
      searchUserNotesAndSyllabus({
        query: notesSearchQuery,
        coachingKits,
        syllabus,
      }),
    [notesSearchQuery, coachingKits, syllabus]
  );

  // Manage the Creature Orb's 11-state expression, automatic surrounding sync & 3D CSS style variables
  const {
    orbState: creatureOrbState,
    orbSpec: currentOrbSpec,
    surroundingContextLabel,
    setOrbState: setManualPreviewState,
    gazeOffset,
    updateGazeTowardPoint,
    triggerPlayfulBounce,
    getOrbStyle,
  } = useEdithAnimation({
    companionState,
    isMicrophoneActive,
    isAudioSpeaking,
    interfaceMode,
    recentQuizOutcome:
      lastEvaluation === null
        ? null
        : lastEvaluation.isCorrect
        ? 'correct'
        : 'wrong',
    isCuriousActivity: showNotesSearchDrawer || inputText.trim().length > 0,
    playfulMovementEnabled: orbSettings.playfulMovementEnabled,
    reducedMotion: prefs.animation === 'reduced',
    speechAmplitude,
    isLongPressDragActive,
    activeTab,
    timerRunning,
  });

  // Global pointer tap & move listeners so the 3D orb smoothly tilts and looks toward user activity
  useEffect(() => {
    let lastMoveUpdate = 0;
    const handleGlobalPointerDown = (e: PointerEvent) => {
      updateGazeTowardPoint(position.x + 37, position.y + 37, e.clientX, e.clientY);
      triggerPlayfulBounce();
    };

    const handleGlobalPointerMove = (e: PointerEvent) => {
      const now = Date.now();
      if (now - lastMoveUpdate < 75) return;
      lastMoveUpdate = now;
      updateGazeTowardPoint(position.x + 37, position.y + 37, e.clientX, e.clientY);
    };

    window.addEventListener('pointerdown', handleGlobalPointerDown, { passive: true });
    window.addEventListener('pointermove', handleGlobalPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleGlobalPointerDown);
      window.removeEventListener('pointermove', handleGlobalPointerMove);
    };
  }, [position.x, position.y, updateGazeTowardPoint, triggerPlayfulBounce]);

  // Sync with Native Android WebView bridge when available
  useEffect(() => {
    const bridge = window.EdithAndroidOverlayBridge;
    if (!bridge?.syncCompanionState) return;
    try {
      bridge.syncCompanionState(
        JSON.stringify({
          state: companionState,
          orbState: creatureOrbState,
          mode: interfaceMode,
          section: approvedContext.sectionLabel,
          daysUntilExam: approvedContext.daysUntilExam,
          overlayActive:
            permissions.overlayServiceActive &&
            permissions.application_overlay === 'granted',
        })
      );
    } catch {
      // ignore
    }
  }, [
    companionState,
    creatureOrbState,
    interfaceMode,
    approvedContext,
    permissions.overlayServiceActive,
    permissions.application_overlay,
  ]);

  // Auto-scroll messages in Conversation Mode
  useEffect(() => {
    if (
      interfaceMode === 'conversation' &&
      (companionState === 'EXPANDED' ||
        companionState === 'THINKING' ||
        companionState === 'SPEAKING')
    ) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, companionState, interfaceMode]);

  // Stop any active audio playback & reset speaking state
  const stopSpeaking = useCallback(() => {
    if (visemeTimerRef.current) {
      clearInterval(visemeTimerRef.current);
      visemeTimerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsAudioSpeaking(false);
    setSpeechAmplitude(0);
    setActiveViseme('rest');
    setCompanionState((prev) => (prev === 'SPEAKING' ? 'EXPANDED' : prev));
  }, []);

  // Drive audio-synchronized amplitude while EDITH speaks
  const startAudioPulseFromText = useCallback((text: string) => {
    if (visemeTimerRef.current) {
      clearInterval(visemeTimerRef.current);
    }
    const chars = text.toUpperCase().replace(/[^A-Z]/g, '');
    let pos = 0;
    visemeTimerRef.current = setInterval(() => {
      const ch = chars[pos % Math.max(1, chars.length)] || 'A';
      pos += 1;
      let nextV: EdithViseme = 'A';
      if ('AE'.includes(ch)) nextV = 'A';
      else if ('EIY'.includes(ch)) nextV = 'E';
      else if ('IJL'.includes(ch)) nextV = 'I';
      else if ('OQR'.includes(ch)) nextV = 'O';
      else if ('UVW'.includes(ch)) nextV = 'U';
      else nextV = pos % 3 === 0 ? 'rest' : 'E';

      setActiveViseme(nextV);
      setSpeechAmplitude(nextV === 'rest' ? 0.22 : 0.58 + (pos % 4) * 0.11);
    }, 105);
  }, []);

  // Speak response aloud if voice is enabled and unmuted
  const speakResponse = useCallback(
    async (text: string) => {
      if (!prefs.voiceEnabled || prefs.voiceMuted || !text.trim()) {
        setIsAudioSpeaking(false);
        dispatchState({ type: 'FINISH_SPEAKING' });
        return;
      }

      stopSpeaking();
      setIsAudioSpeaking(true);
      dispatchState({ type: 'START_SPEAKING' });

      const cleanText = text
        .replace(/[*#_`~>-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 420);

      startAudioPulseFromText(cleanText);

      try {
        const ttsResult = await synthesizeEdithSpeech({ text: cleanText });
        if (ttsResult?.audioBase64) {
          const audio = new Audio(
            `data:${ttsResult.mimeType || 'audio/wav'};base64,${ttsResult.audioBase64}`
          );
          audioRef.current = audio;
          audio.onended = () => {
            audioRef.current = null;
            stopSpeaking();
            dispatchState({ type: 'FINISH_SPEAKING' });
          };
          audio.onerror = () => {
            audioRef.current = null;
            stopSpeaking();
            dispatchState({ type: 'FINISH_SPEAKING' });
          };
          await audio.play();
          return;
        }
      } catch {
        // Fallback to browser SpeechSynthesis below
      }

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.rate = 1.03;
        utterance.onend = () => {
          stopSpeaking();
          dispatchState({ type: 'FINISH_SPEAKING' });
        };
        utterance.onerror = () => {
          stopSpeaking();
          dispatchState({ type: 'FINISH_SPEAKING' });
        };
        window.speechSynthesis.speak(utterance);
      } else {
        setTimeout(() => {
          stopSpeaking();
          dispatchState({ type: 'FINISH_SPEAKING' });
        }, Math.min(3200, Math.max(1200, cleanText.length * 35)));
      }
    },
    [prefs.voiceEnabled, prefs.voiceMuted, stopSpeaking, dispatchState, startAudioPulseFromText]
  );

  // Stop user-initiated screen awareness immediately
  const handleStopScreenAwareness = useCallback(() => {
    if (screenStream) {
      screenStream.getTracks().forEach((t) => t.stop());
      setScreenStream(null);
    }
    setScreenAwarenessActive(false);
    setPermissions((prev) => ({ ...prev, screenCaptureActive: false }));
  }, [screenStream]);

  // Start user-initiated screen awareness
  const handleStartScreenAwareness = useCallback(async (): Promise<{
    captured: boolean;
    summary?: string;
  }> => {
    if (navigator.mediaDevices?.getDisplayMedia) {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: false,
        });
        stream.getVideoTracks()[0]?.addEventListener('ended', () => {
          setScreenAwarenessActive(false);
          setScreenStream(null);
        });
        setScreenStream(stream);
        setScreenAwarenessActive(true);
        setPermissions((prev) => ({ ...prev, screenCaptureActive: true }));
        return {
          captured: true,
          summary: `Live Screen Capture started for ${approvedContext.sectionLabel}. Active sharing indicator is visible above—tap "Stop Sharing" anytime.`,
        };
      } catch {
        // Fallback to in-app viewport awareness
      }
    }
    setScreenAwarenessActive(true);
    setPermissions((prev) => ({ ...prev, screenCaptureActive: true }));
    return {
      captured: true,
      summary: `In-App Screen Awareness active for "${approvedContext.sectionLabel}" (${structuredLesson.chapterTitle}). Tap "Stop Sharing" anytime to end.`,
    };
  }, [approvedContext.sectionLabel, structuredLesson.chapterTitle]);

  // Execute a validated tool from EDITH_TOOL_REGISTRY
  const executeAgentTool = useCallback(
    async (
      toolName: EdithToolName,
      rawArgs: Record<string, any>,
      confirmedByUser = false
    ): Promise<EdithToolExecutionResult> => {
      const spec = EDITH_TOOL_REGISTRY[toolName];
      const validation = spec.validateInput(rawArgs);
      if (!validation.valid || !validation.sanitizedArgs) {
        const errRes: EdithToolExecutionResult = {
          status: 'validation_error',
          toolName,
          verified: false,
          executionSurface: 'officer_os_internal',
          userMessage: validation.error || 'Invalid tool parameters.',
        };
        setLastToolResult(errRes);
        return errRes;
      }

      const result = await spec.execute(
        validation.sanitizedArgs,
        {
          permissions,
          activeTab,
          setActiveTab,
          addTask,
          setTimerPreset,
          timerRunning,
          toggleTimer,
          openCoachingUploadModal: () => setIsCoachingUploadOpen(true),
          startScreenAwareness: handleStartScreenAwareness,
          notificationsQueue,
          onUpdatePermissions: setPermissions,
        },
        confirmedByUser
      );

      setLastToolResult(result);
      if (result.status === 'awaiting_confirmation' && result.pendingConfirmation) {
        setPendingConfirmation(result.pendingConfirmation);
      } else {
        setPendingConfirmation(null);
      }

      return result;
    },
    [
      permissions,
      activeTab,
      setActiveTab,
      addTask,
      setTimerPreset,
      timerRunning,
      toggleTimer,
      setIsCoachingUploadOpen,
      handleStartScreenAwareness,
      notificationsQueue,
    ]
  );

  // Open Teaching Mode on a requested topic (e.g., "EDITH, teach me logarithms.")
  const openTeachingForTopic = useCallback(
    (topicQuery: string) => {
      setManualPreviewState(null);
      setLastEvaluation(null);
      setSelectedQuizOption(null);
      setActiveQuestionIdx(0);

      const lower = topicQuery.toLowerCase();
      if (lower.includes('log')) {
        setSelectedSourceType('logarithms');
        setTeachingTopicQuery('logarithms');
        const logLesson = buildStructuredTeachingLesson({
          topicQuery: 'logarithms',
          allKits: coachingKits,
          allSyllabus: syllabus,
        });
        setInterfaceMode('teaching');
        dispatchState({ type: 'OPEN_PANEL' });
        if (prefs.voiceEnabled && !prefs.voiceMuted) {
          speakResponse(logLesson.aiAddedExplanation.zeroToOneConceptBridge);
        }
        return logLesson;
      }

      const matchedTopic = syllabus.find(
        (t) =>
          t.title.toLowerCase().includes(lower) ||
          t.subject.toLowerCase().includes(lower)
      );
      if (matchedTopic) {
        setSelectedSourceType('syllabus');
        setSelectedTopicId(matchedTopic.id);
      } else {
        setSelectedSourceType('logarithms');
        setTeachingTopicQuery(topicQuery);
      }
      setInterfaceMode('teaching');
      dispatchState({ type: 'OPEN_PANEL' });
      const built = buildStructuredTeachingLesson({
        topicQuery,
        selectedTopic: matchedTopic || null,
        allKits: coachingKits,
        allSyllabus: syllabus,
      });
      if (prefs.voiceEnabled && !prefs.voiceMuted) {
        speakResponse(built.aiAddedExplanation.zeroToOneConceptBridge);
      }
      return built;
    },
    [coachingKits, syllabus, dispatchState, prefs.voiceEnabled, prefs.voiceMuted, speakResponse]
  );

  // Send message to existing EDITH backend & shared OfficerContext conversation
  const handleSendPrompt = useCallback(
    async (rawPrompt?: string, switchModeToConversation = true) => {
      const promptToSend = (rawPrompt ?? inputText).trim();
      if (!promptToSend || companionState === 'THINKING') return;

      if (!rawPrompt) {
        setInputText('');
      }
      setErrorBanner(null);
      stopSpeaking();

      addMessageToCurrentConversation({
        role: 'user',
        content: promptToSend,
        status: 'sent',
      });

      // Step 0: Check if user asked a teaching command like "EDITH, teach me logarithms."
      const teachingIntent = parseTeachingTopicIntent(promptToSend);
      if (teachingIntent) {
        const lesson = openTeachingForTopic(teachingIntent.topicQuery);
        addMessageToCurrentConversation({
          role: 'assistant',
          content: `Entering Teaching Mode for **${lesson.chapterTitle}**! ${lesson.aiAddedExplanation.zeroToOneConceptBridge}`,
          status: 'received',
        });
        return;
      }

      if (switchModeToConversation && interfaceMode === 'companion') {
        setInterfaceMode('conversation');
      }

      // Step 1: Check if user message matches a deterministic Agent Tool command
      const detectedTool = parseNaturalLanguageToolIntent(promptToSend);
      if (detectedTool) {
        dispatchState({ type: 'START_THINKING' });
        const toolOutcome = await executeAgentTool(
          detectedTool.toolName,
          detectedTool.args,
          false
        );

        addMessageToCurrentConversation({
          role: 'assistant',
          content: toolOutcome.userMessage,
          status: 'received',
        });

        if (prefs.voiceEnabled && !prefs.voiceMuted) {
          await speakResponse(toolOutcome.userMessage);
        } else {
          dispatchState({ type: 'PANEL_OPENED' });
        }
        return;
      }

      // Step 2: Standard AI conversation streaming via existing EDITH backend
      const assistantPlaceholder = addMessageToCurrentConversation({
        role: 'assistant',
        content: '...',
        status: 'streaming',
      });

      dispatchState({ type: 'START_THINKING' });

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const activeMemories = memories.filter((m) => m.enabled);
      let latestFullText = '';

      try {
        const result = await streamEdithResponse({
          userMessage: promptToSend,
          conversationMessages: messages.slice(-8).map((m) => ({
            role: m.role,
            content: m.content,
          })),
          tools: {
            webSearch: false,
            thinkDeeper: false,
            studyMode: true,
            voiceResponseEnabled: prefs.voiceEnabled && !prefs.voiceMuted,
          },
          userName: profile.name || 'Rishi',
          language: String(profile.language || 'English'),
          background: profile.background || 'Commerce',
          activeTabContext: activeTab,
          memories: activeMemories,
          weakTopics,
          activeGoals: goals,
          attachedDocument: activeStudyDocument
            ? {
                title: activeStudyDocument.title,
                text:
                  activeStudyDocument.extractedText ||
                  activeStudyDocument.notes ||
                  '',
              }
            : null,
          signal: controller.signal,
          onDelta: (_delta, accumulated) => {
            latestFullText = accumulated;
            updateConversationMessage(assistantPlaceholder.id, {
              content: accumulated,
              status: 'streaming',
            });
          },
        });

        const resolvedText =
          result.text || latestFullText || "I'm right here with you, Rishi.";
        updateConversationMessage(assistantPlaceholder.id, {
          content: resolvedText,
          status: 'received',
          citations: result.citations?.length ? result.citations : undefined,
          telemetry: result.telemetry,
        });

        if (prefs.voiceEnabled && !prefs.voiceMuted) {
          await speakResponse(resolvedText);
        } else {
          dispatchState({ type: 'PANEL_OPENED' });
        }
      } catch (err: any) {
        if (err?.name === 'AbortError' || err?.category === 'cancelled') {
          dispatchState({ type: 'PANEL_OPENED' });
          return;
        }
        const fallbackText =
          "I couldn't reach the connection just now. Let's try again in a moment.";
        updateConversationMessage(assistantPlaceholder.id, {
          content: fallbackText,
          status: 'error',
        });
        setErrorBanner("Connection interrupted. Tap retry whenever you're ready.");
        dispatchState({ type: 'SET_ERROR' });
      }
    },
    [
      inputText,
      companionState,
      stopSpeaking,
      addMessageToCurrentConversation,
      openTeachingForTopic,
      interfaceMode,
      executeAgentTool,
      dispatchState,
      prefs.voiceEnabled,
      prefs.voiceMuted,
      speakResponse,
      memories,
      messages,
      profile.name,
      profile.language,
      profile.background,
      activeTab,
      weakTopics,
      goals,
      activeStudyDocument,
      updateConversationMessage,
    ]
  );

  // Explicit voice microphone toggle (Never shows LISTENING when microphone is inactive!)
  const handleToggleListening = useCallback(async () => {
    if (permissions.microphone !== 'granted') {
      setShowSettingsDrawer(true);
      setErrorBanner('Microphone permission is revoked. Grant it in EDITH Permissions first.');
      return;
    }

    if (companionState === 'LISTENING' || isMicrophoneActive) {
      if (speechRecRef.current) {
        try {
          speechRecRef.current.stop();
        } catch {
          // ignore
        }
        speechRecRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setIsMicrophoneActive(false);
      dispatchState({ type: 'STOP_LISTENING' });
      return;
    }

    stopSpeaking();
    setErrorBanner(null);

    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognitionCtor) {
      try {
        const recognition = new SpeechRecognitionCtor();
        recognition.lang = 'en-IN';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        speechRecRef.current = recognition;

        recognition.onstart = () => {
          setIsMicrophoneActive(true);
          dispatchState({ type: 'START_LISTENING' });
        };
        recognition.onresult = (event: any) => {
          const transcript = event.results?.[0]?.[0]?.transcript?.trim();
          setIsMicrophoneActive(false);
          dispatchState({ type: 'STOP_LISTENING' });
          if (transcript) {
            setInputText(transcript);
            handleSendPrompt(transcript);
          }
        };
        recognition.onerror = () => {
          setIsMicrophoneActive(false);
          dispatchState({ type: 'STOP_LISTENING' });
          setErrorBanner('Microphone capture ended or requires browser permission. Tap mic to try again.');
        };
        recognition.onend = () => {
          speechRecRef.current = null;
          setIsMicrophoneActive(false);
          setCompanionState((prev) => (prev === 'LISTENING' ? 'EXPANDED' : prev));
        };
        recognition.start();
        return;
      } catch {
        // Fall through to MediaRecorder
      }
    }

    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        audioChunksRef.current = [];
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) audioChunksRef.current.push(e.data);
        };
        recorder.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          setIsMicrophoneActive(false);
          const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          dispatchState({ type: 'START_THINKING' });
          const transcribeRes = await transcribeEdithAudio({
            audioBlob: blob,
            language: 'en-IN',
          });
          dispatchState({ type: 'PANEL_OPENED' });
          if (transcribeRes.transcript) {
            setInputText(transcribeRes.transcript);
            handleSendPrompt(transcribeRes.transcript);
          }
        };
        recorder.start();
        setIsMicrophoneActive(true);
        dispatchState({ type: 'START_LISTENING' });
      } catch {
        setIsMicrophoneActive(false);
        setErrorBanner('Microphone access is unavailable in this browser context.');
      }
    } else {
      setIsMicrophoneActive(false);
      setErrorBanner('Voice input is not supported in this browser environment.');
    }
  }, [
    permissions.microphone,
    companionState,
    isMicrophoneActive,
    stopSpeaking,
    dispatchState,
    handleSendPrompt,
  ]);

  // Execute an action from the F. TOUCH-TO-ACTION COMMAND CENTER REGISTRY
  const handleExecuteTouchAction = useCallback(
    async (actionId: TouchActionId, payload?: Record<string, any>) => {
      const regEntry = EDITH_TOUCH_ACTION_REGISTRY[actionId];
      const validation = regEntry.validateInput(payload);
      if (!validation.valid) {
        setLastTouchActionResult({
          actionId,
          success: false,
          message: validation.error || 'Invalid action input.',
          targetOrbState: 'ERROR',
        });
        return;
      }

      switch (actionId) {
        case 'ask_edith': {
          setInterfaceMode('conversation');
          setTimeout(() => inputRef.current?.focus(), 60);
          setLastTouchActionResult({
            actionId,
            success: true,
            message: 'Opened Ask EDITH conversation workspace.',
            targetOrbState: 'CURIOUS',
          });
          return;
        }
        case 'teach_me': {
          const topic = String(payload?.topic || 'logarithms');
          const lesson = openTeachingForTopic(topic);
          setLastTouchActionResult({
            actionId,
            success: true,
            message: `Teaching Mode active: ${lesson.chapterTitle}.`,
            targetOrbState: 'TEACHING',
          });
          return;
        }
        case 'open_application': {
          const appName = String(payload?.appName || 'YouTube');
          const res = await executeAgentTool('open_application', { appName });
          setInterfaceMode('conversation');
          addMessageToCurrentConversation({
            role: 'assistant',
            content: res.userMessage,
            status: 'received',
          });
          setLastTouchActionResult({
            actionId,
            success: res.status === 'executed',
            message: res.userMessage,
            targetOrbState: res.status === 'executed' ? 'HAPPY' : 'ERROR',
          });
          return;
        }
        case 'set_timer': {
          const mins = Number(payload?.minutes ?? 25);
          const res = await executeAgentTool('set_timer_or_reminder', {
            durationMinutes: mins,
            title: `EDITH ${mins}m Focus Timer`,
            createTask: false,
          });
          setLastTouchActionResult({
            actionId,
            success: res.status === 'executed',
            message: res.userMessage,
            targetOrbState: 'HAPPY',
          });
          return;
        }
        case 'create_reminder': {
          const reminderTitle = String(
            payload?.title || 'Revise NDA Logarithms & Trigonometry Identities'
          );
          addTask({
            title: reminderTitle,
            subject: 'Mathematics',
            durationMinutes: 30,
            completed: false,
            priority: 'HIGH',
            scheduledTime: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
          });
          setLastTouchActionResult({
            actionId,
            success: true,
            message: `Created reminder "${reminderTitle}" in your Study Planner.`,
            targetOrbState: 'HAPPY',
          });
          return;
        }
        case 'open_notes': {
          setActiveTab('official_hq');
          setLastTouchActionResult({
            actionId,
            success: true,
            message: 'Opened Study Library & Coaching Notes workspace.',
            targetOrbState: 'HAPPY',
          });
          return;
        }
        case 'search_my_notes': {
          setShowNotesSearchDrawer((prev) => !prev);
          setLastTouchActionResult({
            actionId,
            success: true,
            message: `Searching across ${coachingKits.length} Coaching Note Kits and ${syllabus.length} NDA Syllabus chapters.`,
            targetOrbState: 'CURIOUS',
          });
          return;
        }
        case 'open_phone_settings': {
          const res = await executeAgentTool('open_application', {
            appName: 'settings',
          });
          setLastTouchActionResult({
            actionId,
            success: res.status === 'executed',
            message:
              'Opened Settings & Android Device Assistant configuration (android.settings.SETTINGS).',
            targetOrbState: 'IDLE',
          });
          return;
        }
        case 'start_voice_interaction': {
          await handleToggleListening();
          setLastTouchActionResult({
            actionId,
            success: true,
            message: isMicrophoneActive
              ? 'Stopped voice listening session.'
              : 'Activated explicit microphone listening session.',
            targetOrbState: 'LISTENING',
          });
          return;
        }
      }
    },
    [
      openTeachingForTopic,
      executeAgentTool,
      addMessageToCurrentConversation,
      addTask,
      setActiveTab,
      coachingKits.length,
      syllabus.length,
      handleToggleListening,
      isMicrophoneActive,
    ]
  );

  // Evaluate student answer in Teaching Mode & automatically log mistakes to Mistake Vault
  const handleSelectTeachingAnswer = (optionIdx: number) => {
    setSelectedQuizOption(optionIdx);
    const evalRes = evaluateTeachingAnswer({
      lesson: structuredLesson,
      questionIndex: activeQuestionIdx,
      selectedOptionIndex: optionIdx,
    });
    setLastEvaluation(evalRes);

    if (structuredLesson.topicId) {
      updateTopicStatus(
        structuredLesson.topicId,
        evalRes.updatedMasteryState,
        evalRes.updatedAccuracy
      );
    }

    if (!evalRes.isCorrect && evalRes.mistakeRecordToLog) {
      addMistake(evalRes.mistakeRecordToLog);
      if (structuredLesson.topicId) {
        scheduleRevisionForTopic(structuredLesson.topicId, 1);
      }
    }

    if (prefs.voiceEnabled && !prefs.voiceMuted) {
      speakResponse(evalRes.spokenFeedback);
    }
  };

  // Pointer drag, long-press, tap & double-tap handlers for the floating orb
  const handleBubblePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragInfoRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      initialX: position.x,
      initialY: position.y,
      moved: false,
      stateBeforeDrag: companionState,
    };

    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = setTimeout(() => {
      setIsLongPressDragActive(true);
    }, 380);
  };

  const handleBubblePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const info = dragInfoRef.current;
    if (!info || !info.active || info.pointerId !== e.pointerId) return;

    const dx = e.clientX - info.startX;
    const dy = e.clientY - info.startY;
    if (Math.hypot(dx, dy) > 6) {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
      if (!info.moved) {
        info.moved = true;
        setIsLongPressDragActive(true);
        dispatchState({ type: 'START_DRAG' });
      }
      const nextX = Math.max(8, Math.min(window.innerWidth - 76, info.initialX + dx));
      const nextY = Math.max(76, Math.min(window.innerHeight - 120, info.initialY + dy));
      setPosition((prev) => ({
        ...prev,
        x: nextX,
        y: nextY,
      }));
    }
  };

  const handleBubblePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    setIsLongPressDragActive(false);

    const info = dragInfoRef.current;
    if (!info || info.pointerId !== e.pointerId) return;
    dragInfoRef.current = null;

    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    if (info.moved) {
      const snapped = computeSnappedCompanionPosition(
        position.x,
        position.y,
        window.innerWidth,
        window.innerHeight
      );
      setPosition(snapped);
      // If user swiped right up against the screen edge (< 18px or > vw - 86px), allow docking
      const nearExtremeEdge =
        position.x <= 12 || position.x >= window.innerWidth - 82;
      if (nearExtremeEdge && Math.abs(e.clientX - info.startX) > 90) {
        setOrbSettings((prev) => ({ ...prev, isDockedToEdge: true }));
      } else {
        setOrbSettings((prev) => ({ ...prev, isDockedToEdge: false }));
      }
      dispatchState({ type: 'END_DRAG', previousState: info.stateBeforeDrag });
      return;
    }

    // Distinguish Single Tap (open Command Panel) vs Double Tap (start/stop voice interaction)
    const now = Date.now();
    const timeSinceLastTap = now - lastTapTimeRef.current;
    lastTapTimeRef.current = now;

    if (timeSinceLastTap < 290) {
      if (singleTapTimerRef.current) {
        clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
      setUnreadBadgeEvent(null);
      setOrbSettings((prev) => ({ ...prev, isDockedToEdge: false }));
      dispatchState({ type: 'OPEN_PANEL' });
      handleToggleListening();
      return;
    }

    singleTapTimerRef.current = setTimeout(() => {
      singleTapTimerRef.current = null;
      setUnreadBadgeEvent(null);
      setOrbSettings((prev) => ({ ...prev, isDockedToEdge: false }));
      if (
        companionState === 'EXPANDED' ||
        companionState === 'THINKING' ||
        companionState === 'SPEAKING' ||
        companionState === 'LISTENING'
      ) {
        dispatchState({ type: 'CLOSE_PANEL' });
      } else {
        dispatchState({ type: 'OPEN_PANEL' });
      }
    }, 220);
  };

  // Permission grant/revoke handlers
  const handleTogglePermission = async (key: EdithPermissionKey, grant: boolean) => {
    if (orbSettings.phoneAccess.hapticsEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(25);
      } catch {
        // ignore
      }
    }

    if (key === 'application_overlay') {
      if (grant) {
        window.EdithAndroidOverlayBridge?.requestOverlayPermission?.();
        setPrefs((prev) => ({
          ...prev,
          androidPermission: 'granted',
          androidOverlayActive: true,
        }));
      } else {
        window.EdithAndroidOverlayBridge?.stopOverlayService?.();
        setSimulatingExternalOverlay(false);
        setPrefs((prev) => ({
          ...prev,
          androidPermission: 'revoked',
          androidOverlayActive: false,
        }));
      }
    }

    if (key === 'notification_listener' && grant && typeof window !== 'undefined' && 'Notification' in window) {
      try {
        if (Notification.permission === 'default') {
          await Notification.requestPermission();
        }
      } catch {
        // ignore
      }
    }

    if (key === 'screen_capture' && !grant) {
      handleStopScreenAwareness();
    }

    setPermissions((prev) => ({
      ...prev,
      [key]: grant ? 'granted' : 'revoked',
      overlayServiceActive:
        key === 'application_overlay' ? grant : prev.overlayServiceActive,
    }));
  };

  const handleSelectOrbSizePreset = (preset: OrbSizePreset) => {
    const scaleMap: Record<OrbSizePreset, number> = {
      compact: 0.8,
      medium: 1.0,
      large: 1.2,
      xl: 1.35,
    };
    setOrbSettings((prev) => ({
      ...prev,
      orbSizePreset: preset,
      orbScale: scaleMap[preset],
    }));
  };

  const handleTogglePhoneAccessFeature = (
    feature: keyof OrbPhoneAccessSettings
  ) => {
    setOrbSettings((prev) => {
      const nextVal = !prev.phoneAccess[feature];
      if (
        feature === 'hapticsEnabled' &&
        nextVal &&
        typeof navigator !== 'undefined' &&
        navigator.vibrate
      ) {
        try {
          navigator.vibrate(35);
        } catch {
          // ignore
        }
      }
      return {
        ...prev,
        phoneAccess: {
          ...prev.phoneAccess,
          [feature]: nextVal,
        },
      };
    });
  };

  const handleToggleNotificationCategory = (cat: NotificationCategory) => {
    setPermissions((prev) => {
      const exists = prev.allowedNotificationCategories.includes(cat);
      return {
        ...prev,
        allowedNotificationCategories: exists
          ? prev.allowedNotificationCategories.filter((c) => c !== cat)
          : [...prev.allowedNotificationCategories, cat],
      };
    });
  };

  if (isEdithOverlayOpen) {
    return null;
  }

  const isMinimizedOrHidden =
    companionState === 'MINIMIZED' ||
    companionState === 'HIDDEN' ||
    prefs.visibility === 'hidden';

  const isPanelOpen =
    companionState === 'EXPANDED' ||
    companionState === 'LISTENING' ||
    companionState === 'THINKING' ||
    companionState === 'SPEAKING' ||
    companionState === 'ERROR';

  const recentMessages = messages.slice(-10);
  const latestAssistantMessage =
    [...messages].reverse().find((m) => m.role === 'assistant')?.content ||
    `Hello, ${profile.name || 'Rishi'}. I'm here. Tap me for actions, double-tap for voice, or ask me to teach logarithms!`;

  const isMobileViewport = viewportWidth < 640;
  const panelStyle: React.CSSProperties = isFullScreenMode
    ? {
        inset: isMobileViewport ? 8 : 20,
      }
    : isMobileViewport
    ? {
        left: 10,
        right: 10,
        bottom: 84,
      }
    : {
        top: Math.max(
          64,
          Math.min(
            position.y - 16,
            (typeof window !== 'undefined' ? window.innerHeight : 800) - 610
          )
        ),
        ...(position.dockEdge === 'right' ? { right: 20 } : { left: 20 }),
      };

  const floatingOrbPx = Math.round(68 * orbSettings.orbScale);
  const stageOrbPx = Math.round((isFullScreenMode ? 152 : 124) * orbSettings.orbScale);

  return (
    <>
      {/* Active User-Initiated Screen Sharing Indicator Banner */}
      {screenAwarenessActive && (
        <div
          data-testid="edith-active-screen-sharing-banner"
          className="fixed top-2 left-1/2 -translate-x-1/2 z-[75] flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-emerald-950 border border-emerald-400/60 text-emerald-100 text-xs font-semibold shadow-lg"
        >
          <Monitor className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span>EDITH Screen Awareness Active ({approvedContext.sectionLabel})</span>
          <button
            type="button"
            data-testid="edith-stop-screen-sharing-btn"
            onClick={handleStopScreenAwareness}
            className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold transition-colors"
          >
            <StopCircle className="w-3 h-3" />
            <span>Stop Sharing</span>
          </button>
        </div>
      )}

      {/* Minimized / Hidden Edge Restore Pill */}
      {isMinimizedOrHidden && (
        <button
          type="button"
          data-testid="edith-companion-restore-tab"
          onClick={() => {
            if (prefs.visibility === 'hidden') {
              setPrefs((prev) => ({ ...prev, visibility: 'both' }));
            }
            dispatchState({ type: 'RESTORE' });
          }}
          style={{ top: position.y }}
          className={`fixed z-[65] ${
            position.dockEdge === 'left'
              ? 'left-0 rounded-r-2xl border-l-0'
              : 'right-0 rounded-l-2xl border-r-0'
          } flex items-center gap-2 px-3 py-2.5 bg-[#090D16] border border-slate-700/80 text-slate-100 shadow-lg hover:scale-[1.03] transition-all`}
          title="Restore EDITH Orb Companion"
          aria-label="Restore EDITH Orb Companion"
        >
          {position.dockEdge === 'left' ? (
            <ChevronRight className="w-3.5 h-3.5 text-sky-400" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5 text-sky-400" />
          )}
          <span className="w-3.5 h-3.5 rounded-full bg-gradient-to-br from-sky-400 via-teal-500 to-slate-900 border border-sky-300/60" />
          <span className="text-xs font-semibold tracking-tight">EDITH</span>
        </button>
      )}

      {/* Floating Animated 3D Creature Orb — Only the clean 3D Orb is shown */}
      {!isMinimizedOrHidden && !isPanelOpen && !isFullScreenMode && (
        <div
          style={{
            left: orbSettings.isDockedToEdge
              ? position.dockEdge === 'left'
                ? -Math.round(floatingOrbPx * 0.35)
                : viewportWidth - Math.round(floatingOrbPx * 0.68)
              : position.x,
            top: position.y,
          }}
          className={`fixed z-[112] select-none touch-none group ${
            companionState === 'DRAGGING' ||
            prefs.animation === 'reduced' ||
            !orbSettings.playfulMovementEnabled
              ? ''
              : 'transition-[left,top] duration-300 ease-out'
          }`}
        >
          <div
            style={{
              transform:
                orbSettings.playfulMovementEnabled &&
                prefs.animation !== 'reduced' &&
                companionState !== 'DRAGGING'
                  ? `translateY(${gazeOffset.dy * 0.4}px)`
                  : undefined,
              transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <button
              type="button"
              data-testid="edith-floating-companion-bubble"
              onPointerDown={handleBubblePointerDown}
              onPointerMove={handleBubblePointerMove}
              onPointerUp={handleBubblePointerUp}
              onClick={() => {
                if (Date.now() - lastTapTimeRef.current > 350) {
                  setUnreadBadgeEvent(null);
                  setOrbSettings((prev) => ({ ...prev, isDockedToEdge: false }));
                  dispatchState({ type: 'OPEN_PANEL' });
                }
              }}
              aria-label={`Open EDITH 3D Orb Companion (${currentOrbSpec.label})`}
              title="Tap: Open EDITH · Double-tap: Voice · Drag: Move"
              className="relative rounded-full p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 transition-transform duration-300 hover:scale-105 active:scale-95"
            >
              <EdithCreatureOrb
                state={creatureOrbState}
                size="floating"
                customScale={orbSettings.orbScale}
                glowLevel={orbSettings.glowLevel}
                gazeOffset={gazeOffset}
                speechAmplitude={speechAmplitude}
                playfulMovementEnabled={orbSettings.playfulMovementEnabled}
                reducedMotion={prefs.animation === 'reduced'}
                isLongPressDragActive={isLongPressDragActive}
                showFloorShadow={true}
              />

              {/* Unread Notification Dot */}
              {unreadBadgeEvent && (
                <span
                  data-testid="edith-companion-unread-badge"
                  className="absolute top-1 left-1 w-3 h-3 rounded-full bg-sky-400 border-2 border-[#090D16]"
                  title={unreadBadgeEvent.label}
                />
              )}
            </button>
          </div>
        </div>
      )}

      {/* Expanded Companion Panel — Sleek Carbon-Obsidian Tactical Glass Design */}
      {!isMinimizedOrHidden && isPanelOpen && (
        <aside
          data-testid="edith-floating-companion-panel"
          data-mode={interfaceMode}
          data-orb-state={creatureOrbState}
          data-fullscreen={isFullScreenMode ? 'true' : 'false'}
          style={panelStyle}
          className={`fixed z-[115] ${
            isFullScreenMode
              ? 'w-auto h-auto max-w-4xl mx-auto'
              : isMobileViewport
              ? 'w-auto max-h-[82vh]'
              : interfaceMode === 'teaching'
              ? 'w-[440px] max-h-[600px]'
              : 'w-[396px] max-h-[580px]'
          } flex flex-col rounded-3xl border border-slate-800/90 bg-[#090D16]/95 backdrop-blur-xl text-slate-100 transition-all duration-300 shadow-[0_20px_50px_rgba(2,6,23,0.78)] overflow-hidden`}
        >
          {/* 1. Top Header with Mini 3D Orb & Window Controls */}
          <div className="px-3.5 py-2.5 border-b border-slate-800/80 bg-[#0D1320] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={handleToggleListening}
                className="shrink-0 focus:outline-none hover:scale-105 transition-transform"
                title="Tap orb to toggle microphone voice interaction"
              >
                <EdithCreatureOrb
                  state={creatureOrbState}
                  size="compact"
                  glowLevel={orbSettings.glowLevel}
                  gazeOffset={gazeOffset}
                  speechAmplitude={speechAmplitude}
                  playfulMovementEnabled={orbSettings.playfulMovementEnabled}
                  reducedMotion={prefs.animation === 'reduced'}
                />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-bold tracking-tight text-white shrink-0">
                    EDITH
                  </h3>
                  <span
                    data-testid="edith-expression-label"
                    className="px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-400/25 text-[10px] font-semibold text-sky-300 truncate"
                  >
                    Auto · {currentOrbSpec.label.split('·')[0].trim()}
                  </span>
                </div>
                <p
                  data-testid="edith-surrounding-status"
                  className="text-[11px] text-slate-400 truncate mt-0.5"
                >
                  {surroundingContextLabel}
                </p>
              </div>
            </div>

            {/* Window Controls (Orb Settings, Full-Screen, Dock/Minimize, Collapse) */}
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                data-testid="companion-settings-toggle-btn"
                onClick={() => setShowSettingsDrawer((prev) => !prev)}
                className={`p-2 rounded-xl transition-colors ${
                  showSettingsDrawer
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
                title="Orb Size, Glow, Phone Access Permissions & Settings"
                aria-label="Orb Size, Glow, Phone Access Permissions & Settings"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
              <button
                type="button"
                data-testid="companion-expand-full-btn"
                onClick={() => setIsFullScreenMode((prev) => !prev)}
                className={`p-2 rounded-xl transition-colors ${
                  isFullScreenMode
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
                title={
                  isFullScreenMode
                    ? 'Exit Full-Screen Companion Mode'
                    : 'Expand Full-Screen Companion Mode'
                }
                aria-label={
                  isFullScreenMode
                    ? 'Exit Full-Screen Companion Mode'
                    : 'Expand Full-Screen Companion Mode'
                }
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                data-testid="companion-minimize-btn"
                onClick={() => {
                  setIsFullScreenMode(false);
                  dispatchState({ type: 'MINIMIZE' });
                }}
                className="p-2 rounded-xl text-slate-300 hover:bg-slate-800 transition-colors"
                title="Minimize / Dock Orb to Screen Edge"
                aria-label="Minimize / Hide Orb to Screen Edge"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                data-testid="companion-close-panel-btn"
                onClick={() => {
                  setIsFullScreenMode(false);
                  dispatchState({ type: 'CLOSE_PANEL' });
                }}
                className="p-2 rounded-xl text-slate-300 hover:bg-slate-800 transition-colors"
                title="Collapse to Floating 3D Orb"
                aria-label="Collapse to Floating Orb"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 2. Mode Switcher (Orb | Ask EDITH | Teach Me) */}
          {!showSettingsDrawer && (
            <div className="px-3 py-1.5 border-b border-slate-800/80 bg-[#080B12] grid grid-cols-3 gap-1 text-xs font-medium">
              <button
                type="button"
                data-testid="companion-mode-companion"
                onClick={() => setInterfaceMode('companion')}
                className={`py-1.5 px-2 rounded-xl flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                  interfaceMode === 'companion'
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Orb</span>
              </button>
              <button
                type="button"
                data-testid="companion-mode-conversation"
                onClick={() => setInterfaceMode('conversation')}
                className={`py-1.5 px-2 rounded-xl flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                  interfaceMode === 'conversation'
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Ask EDITH</span>
              </button>
              <button
                type="button"
                data-testid="companion-mode-teaching"
                onClick={() => {
                  setInterfaceMode('teaching');
                }}
                className={`py-1.5 px-2 rounded-xl flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                  interfaceMode === 'teaching'
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Teach Me</span>
              </button>
            </div>
          )}

          {/* ORB SETTINGS: SIZE CONTROL, GLOW LEVEL, PHONE ACCESS PERMISSIONS & ANDROID OVERLAY */}
          {showSettingsDrawer ? (
            <div
              data-testid="companion-settings-drawer"
              className="p-4 space-y-3.5 overflow-y-auto flex-1 min-h-0 max-h-[460px] text-xs bg-[#0A0E17] text-slate-100"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-white">
                    Orb Size, Phone Access & System Settings
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Customize 3D orb dimensions, glow intensity, and device permissions
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="settings-back-to-orb-btn"
                  onClick={() => setShowSettingsDrawer(false)}
                  className="px-3 py-1.5 rounded-xl bg-sky-600 text-white font-semibold hover:bg-sky-500 transition-colors"
                >
                  Done
                </button>
              </div>

              {/* 1. ORB SIZE & APPEARANCE CONTROL */}
              <div
                data-testid="orb-size-control-section"
                className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-white block">
                      Orb Size Control
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Floating: {floatingOrbPx}px · Stage: {stageOrbPx}px ({Math.round(orbSettings.orbScale * 100)}%)
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-400/30 text-sky-300 font-semibold text-[11px]">
                    {orbSettings.orbSizePreset.toUpperCase()}
                  </span>
                </div>

                {/* 4 Size Presets */}
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: 'compact', label: 'Small', sub: '80%' },
                      { id: 'medium', label: 'Medium', sub: '100%' },
                      { id: 'large', label: 'Large', sub: '120%' },
                      { id: 'xl', label: 'XL', sub: '135%' },
                    ] as const
                  ).map((preset) => {
                    const active =
                      orbSettings.orbSizePreset === preset.id &&
                      Math.abs(
                        orbSettings.orbScale -
                          (preset.id === 'compact'
                            ? 0.8
                            : preset.id === 'medium'
                            ? 1.0
                            : preset.id === 'large'
                            ? 1.2
                            : 1.35)
                      ) < 0.04;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        data-testid={`orb-size-preset-${preset.id}`}
                        onClick={() => handleSelectOrbSizePreset(preset.id)}
                        className={`py-2 px-2 rounded-xl border text-center transition-all ${
                          active
                            ? 'bg-sky-600 border-sky-400 text-white font-bold'
                            : 'bg-slate-800/70 border-slate-700/70 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <span className="block text-[11px]">{preset.label}</span>
                        <span className="block text-[9px] opacity-75">{preset.sub}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Fine-grained Size Slider */}
                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <label htmlFor="edith-orb-size-slider">Custom Size Scale</label>
                    <span className="font-mono text-sky-300">
                      {Math.round(orbSettings.orbScale * 100)}%
                    </span>
                  </div>
                  <input
                    id="edith-orb-size-slider"
                    type="range"
                    data-testid="orb-size-slider"
                    min="0.75"
                    max="1.4"
                    step="0.05"
                    value={orbSettings.orbScale}
                    onChange={(e) => {
                      const nextScale = parseFloat(e.target.value);
                      const matchedPreset: OrbSizePreset =
                        nextScale <= 0.85
                          ? 'compact'
                          : nextScale <= 1.08
                          ? 'medium'
                          : nextScale <= 1.25
                          ? 'large'
                          : 'xl';
                      setOrbSettings((prev) => ({
                        ...prev,
                        orbScale: nextScale,
                        orbSizePreset: matchedPreset,
                      }));
                    }}
                    className="w-full accent-sky-500 cursor-pointer"
                  />
                </div>

                {/* Glow Intensity Level Selector */}
                <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-white block">
                      Orb Glow Intensity
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Reduced anti-glare 3D lighting
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {(['off', 'subtle', 'balanced'] as OrbGlowLevel[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        data-testid={`orb-glow-${lvl}`}
                        onClick={() =>
                          setOrbSettings((prev) => ({ ...prev, glowLevel: lvl }))
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize transition-colors ${
                          orbSettings.glowLevel === lvl
                            ? 'bg-sky-600 text-white'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pure Orb-Only View Toggle */}
                <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-white block">
                      Pure Orb-Only Stage
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Hide quick action shortcuts below the orb
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid="toggle-orb-only-minimal-btn"
                    onClick={() =>
                      setOrbSettings((prev) => ({
                        ...prev,
                        orbOnlyMinimalMode: !prev.orbOnlyMinimalMode,
                      }))
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                      orbSettings.orbOnlyMinimalMode
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {orbSettings.orbOnlyMinimalMode ? 'Orb Only' : 'Orb + Actions'}
                  </button>
                </div>
              </div>

              {/* 2. PHONE & DEVICE ACCESS PERMISSIONS */}
              <div
                data-testid="companion-permission-registry"
                className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2.5"
              >
                <div className="font-semibold text-white flex items-center justify-between">
                  <span>Phone & Device Access Permissions</span>
                  <span className="text-[10px] text-sky-300 font-semibold">
                    Auto-Synced
                  </span>
                </div>

                {(
                  [
                    'microphone',
                    'notification_listener',
                    'screen_capture',
                    'app_navigation',
                    'communication_approval',
                  ] as EdithPermissionKey[]
                ).map((permKey) => {
                  const def = EDITH_PERMISSION_DEFINITIONS[permKey];
                  const isGranted = permissions[permKey] === 'granted';
                  return (
                    <div
                      key={permKey}
                      className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/90 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="font-semibold text-white block">
                            {def.title}
                          </span>
                          <span className="text-[10px] text-slate-400 block">
                            {def.whyNeeded}
                          </span>
                        </div>
                        <button
                          type="button"
                          data-testid={`perm-toggle-${permKey}`}
                          onClick={() => handleTogglePermission(permKey, !isGranted)}
                          className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                            isGranted
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-800 text-slate-200 hover:bg-sky-600'
                          }`}
                        >
                          {isGranted ? 'Allowed ✓' : 'Allow'}
                        </button>
                      </div>

                      {permKey === 'notification_listener' && isGranted && (
                        <div className="pt-1.5 border-t border-slate-800 flex flex-wrap gap-1">
                          {(
                            [
                              'study_reminders',
                              'exam_alerts',
                              'messages',
                              'system',
                            ] as NotificationCategory[]
                          ).map((cat) => {
                            const active =
                              permissions.allowedNotificationCategories.includes(cat);
                            return (
                              <button
                                key={cat}
                                type="button"
                                data-testid={`notif-cat-${cat}`}
                                onClick={() => handleToggleNotificationCategory(cat)}
                                className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${
                                  active
                                    ? 'bg-sky-600 text-white'
                                    : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {cat.replace('_', ' ')}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Hardware & Sensor Phone Access Controls */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    data-testid="toggle-phone-haptics-btn"
                    onClick={() => handleTogglePhoneAccessFeature('hapticsEnabled')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      orbSettings.phoneAccess.hapticsEnabled
                        ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span className="font-semibold text-[11px] block text-white">
                      Haptic Vibration
                    </span>
                    <span className="text-[10px]">
                      {orbSettings.phoneAccess.hapticsEnabled ? 'Active ✓' : 'Off'}
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid="toggle-phone-wakelock-btn"
                    onClick={() => handleTogglePhoneAccessFeature('wakeLockEnabled')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      orbSettings.phoneAccess.wakeLockEnabled
                        ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span className="font-semibold text-[11px] block text-white">
                      Screen Wake Lock
                    </span>
                    <span className="text-[10px]">
                      {orbSettings.phoneAccess.wakeLockEnabled ? 'Keep Awake ✓' : 'Off'}
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid="toggle-phone-clipboard-btn"
                    onClick={() => handleTogglePhoneAccessFeature('clipboardEnabled')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      orbSettings.phoneAccess.clipboardEnabled
                        ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span className="font-semibold text-[11px] block text-white">
                      Clipboard Notes
                    </span>
                    <span className="text-[10px]">
                      {orbSettings.phoneAccess.clipboardEnabled ? 'Allowed ✓' : 'Off'}
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid="toggle-phone-motion-btn"
                    onClick={() => handleTogglePhoneAccessFeature('motionTiltEnabled')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      orbSettings.phoneAccess.motionTiltEnabled
                        ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span className="font-semibold text-[11px] block text-white">
                      3D Tilt Sensor
                    </span>
                    <span className="text-[10px]">
                      {orbSettings.phoneAccess.motionTiltEnabled ? 'Active ✓' : 'Off'}
                    </span>
                  </button>
                </div>
              </div>

              {/* 3. Orb Behavior & Voice Controls */}
              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-white block">
                      Playful 3D Movement & Gaze
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Smooth 3D rotation and eye tracking toward taps
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid="toggle-playful-movement-btn"
                    onClick={() =>
                      setOrbSettings((prev) => ({
                        ...prev,
                        playfulMovementEnabled: !prev.playfulMovementEnabled,
                      }))
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                      orbSettings.playfulMovementEnabled
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {orbSettings.playfulMovementEnabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <div>
                    <span className="font-semibold text-white block">
                      Edge Dock Mode
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Tuck floating orb halfway into the screen edge when closed
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid="toggle-edge-dock-btn"
                    onClick={() =>
                      setOrbSettings((prev) => ({
                        ...prev,
                        isDockedToEdge: !prev.isDockedToEdge,
                      }))
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                      orbSettings.isDockedToEdge
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {orbSettings.isDockedToEdge ? 'Docked' : 'Floating'}
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <div>
                    <span className="font-semibold text-white block">
                      Spoken Voice Replies (TTS)
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Synchronizes speaking orb pulse with generated speech
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid="pref-voice-toggle"
                    onClick={() =>
                      setPrefs((prev) => ({ ...prev, voiceEnabled: !prev.voiceEnabled }))
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                      prefs.voiceEnabled
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {prefs.voiceEnabled ? 'Enabled' : 'Off'}
                  </button>
                </div>
              </div>

              {/* 4. Native Android System Overlay Controls */}
              <div
                data-testid="companion-android-panel"
                className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold flex items-center gap-1.5 text-white">
                    <ShieldCheck className="w-4 h-4 text-sky-400" />
                    <span>System Overlay (Draw Over Other Apps)</span>
                  </span>
                  <span
                    data-testid="android-permission-badge"
                    className="text-[11px] font-medium text-sky-300"
                  >
                    {permissions.application_overlay === 'granted' ||
                    prefs.androidPermission === 'granted'
                      ? 'Permitted'
                      : 'Not enabled'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="companion-grant-overlay-btn"
                    onClick={() => handleTogglePermission('application_overlay', true)}
                    className="flex-1 py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs transition-colors"
                  >
                    {permissions.application_overlay === 'granted' ||
                    prefs.androidPermission === 'granted'
                      ? 'Overlay Permission Granted ✓'
                      : 'Grant Overlay Permission'}
                  </button>
                  {(permissions.application_overlay === 'granted' ||
                    prefs.androidPermission === 'granted') && (
                    <button
                      type="button"
                      data-testid="companion-revoke-overlay-btn"
                      onClick={() => handleTogglePermission('application_overlay', false)}
                      className="py-2 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-semibold text-xs"
                    >
                      Revoke
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <span className="font-medium text-slate-200 flex items-center gap-1.5">
                    <Power className="w-3.5 h-3.5 text-sky-400" />
                    <span>Overlay Active Switch</span>
                  </span>
                  <button
                    type="button"
                    data-testid="companion-android-overlay-switch"
                    disabled={
                      permissions.application_overlay !== 'granted' &&
                      prefs.androidPermission !== 'granted'
                    }
                    onClick={() => {
                      const next = !prefs.androidOverlayActive;
                      setPrefs((prev) => ({ ...prev, androidOverlayActive: next }));
                      setPermissions((prev) => ({
                        ...prev,
                        overlayServiceActive: next,
                      }));
                    }}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold disabled:opacity-40 ${
                      prefs.androidOverlayActive &&
                      (permissions.application_overlay === 'granted' ||
                        prefs.androidPermission === 'granted')
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {prefs.androidOverlayActive &&
                    (permissions.application_overlay === 'granted' ||
                      prefs.androidPermission === 'granted')
                      ? 'Active'
                      : 'Off'}
                  </button>
                </div>

                <button
                  type="button"
                  data-testid="companion-simulate-external-overlay-btn"
                  disabled={
                    (permissions.application_overlay !== 'granted' &&
                      prefs.androidPermission !== 'granted') ||
                    !prefs.androidOverlayActive
                  }
                  onClick={() => setSimulatingExternalOverlay(true)}
                  className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sky-200 font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Preview Native Orb Overlay Over External App</span>
                </button>
              </div>

              {/* Reference Comparison & Architecture Audit Buttons inside Settings */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="open-reference-comparison-btn"
                  onClick={() => setShowReferenceComparisonModal(true)}
                  className="py-2.5 px-3 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-200 font-semibold text-xs flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4 text-sky-400" />
                  <span>Reference Image & Video</span>
                </button>
                <button
                  type="button"
                  data-testid="open-architecture-audit-btn"
                  onClick={() => setShowArchitectureModal(true)}
                  className="py-2.5 px-3 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-xs flex items-center justify-center gap-2"
                >
                  <Code2 className="w-4 h-4 text-sky-400" />
                  <span>Android Kotlin Overlay</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* MODE A: PURE AUTO-SYNCED 3D ORB STAGE (Only Orb Shown in Stage) */}
              {interfaceMode === 'companion' && (
                <div
                  data-testid="companion-view-companion"
                  className="p-3 space-y-3 overflow-y-auto flex-1 min-h-0"
                >
                  {/* Pure 3D Creature Orb Stage — Everything around the orb is hidden so ONLY the 3D orb is shown */}
                  <div
                    data-testid="edith-creature-stage"
                    style={{ ...getOrbStyle(), transform: 'none', filter: 'none' }}
                    className="relative py-5 flex items-center justify-center"
                  >
                    <button
                      type="button"
                      data-testid="edith-stage-orb-tap-btn"
                      onClick={handleToggleListening}
                      className="relative z-10 focus:outline-none transition-transform duration-300 hover:scale-105 active:scale-95"
                      title="Tap 3D orb to start or stop voice interaction"
                    >
                      <EdithCreatureOrb
                        state={creatureOrbState}
                        size={isFullScreenMode ? 'large' : 'stage'}
                        customScale={orbSettings.orbScale}
                        glowLevel={orbSettings.glowLevel}
                        gazeOffset={gazeOffset}
                        speechAmplitude={speechAmplitude}
                        playfulMovementEnabled={orbSettings.playfulMovementEnabled}
                        reducedMotion={prefs.animation === 'reduced'}
                        showFloorShadow={true}
                      />
                    </button>
                  </div>

                  {/* Quick Actions (Hidden when Pure Orb-Only Mode is active) */}
                  {!orbSettings.orbOnlyMinimalMode && (
                    <div
                      data-testid="touch-to-action-command-center"
                      className="space-y-2"
                    >
                      <div className="flex items-center justify-between px-0.5">
                        <span className="text-[11px] font-semibold text-slate-400">
                          Quick Actions
                        </span>
                        <button
                          type="button"
                          data-testid="quick-teach-logarithms-btn"
                          onClick={() =>
                            handleExecuteTouchAction('teach_me', {
                              topic: 'logarithms',
                            })
                          }
                          className="text-[11px] font-semibold text-sky-400 hover:text-sky-300 transition-colors"
                        >
                          Teach me Logarithms →
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          type="button"
                          data-testid="touch-action-ask_edith"
                          onClick={() => handleExecuteTouchAction('ask_edith')}
                          className="p-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-left transition-all hover:border-sky-500/40"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-sky-400 mb-1" />
                          <span className="text-[11px] font-semibold text-white block truncate">
                            Ask EDITH
                          </span>
                        </button>

                        <button
                          type="button"
                          data-testid="touch-action-teach_me"
                          onClick={() =>
                            handleExecuteTouchAction('teach_me', {
                              topic: 'logarithms',
                            })
                          }
                          className="p-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-left transition-all hover:border-teal-500/40"
                        >
                          <GraduationCap className="w-3.5 h-3.5 text-teal-400 mb-1" />
                          <span className="text-[11px] font-semibold text-white block truncate">
                            Teach me
                          </span>
                        </button>

                        <button
                          type="button"
                          data-testid="touch-action-set_timer"
                          onClick={() =>
                            handleExecuteTouchAction('set_timer', { minutes: 25 })
                          }
                          className="p-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-left transition-all hover:border-emerald-500/40"
                        >
                          <Timer className="w-3.5 h-3.5 text-emerald-400 mb-1" />
                          <span className="text-[11px] font-semibold text-white block truncate">
                            25m Timer
                          </span>
                        </button>

                        <button
                          type="button"
                          data-testid="touch-action-open_notes"
                          onClick={() => handleExecuteTouchAction('open_notes')}
                          className="p-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-left transition-all hover:border-sky-500/40"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-sky-400 mb-1" />
                          <span className="text-[11px] font-semibold text-white block truncate">
                            Open notes
                          </span>
                        </button>

                        <button
                          type="button"
                          data-testid="touch-action-search_my_notes"
                          onClick={() => handleExecuteTouchAction('search_my_notes')}
                          className={`p-2.5 rounded-2xl border text-left transition-all ${
                            showNotesSearchDrawer
                              ? 'bg-sky-950/60 border-sky-400'
                              : 'bg-slate-900/90 hover:bg-slate-800 border-slate-800'
                          }`}
                        >
                          <Search className="w-3.5 h-3.5 text-teal-400 mb-1" />
                          <span className="text-[11px] font-semibold text-white block truncate">
                            Search notes
                          </span>
                        </button>

                        <button
                          type="button"
                          data-testid="touch-action-create_reminder"
                          onClick={() =>
                            handleExecuteTouchAction('create_reminder', {
                              title: 'Revise Logarithms Laws & NDA PYQs',
                            })
                          }
                          className="p-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-left transition-all hover:border-amber-500/40"
                        >
                          <BellPlus className="w-3.5 h-3.5 text-amber-400 mb-1" />
                          <span className="text-[11px] font-semibold text-white block truncate">
                            Reminder
                          </span>
                        </button>

                        <button
                          type="button"
                          data-testid="touch-action-open_application"
                          onClick={() =>
                            handleExecuteTouchAction('open_application', {
                              appName: 'YouTube',
                            })
                          }
                          className="p-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-left transition-all hover:border-sky-500/40"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-sky-400 mb-1" />
                          <span className="text-[11px] font-semibold text-white block truncate">
                            Open app
                          </span>
                        </button>

                        <button
                          type="button"
                          data-testid="touch-action-start_voice_interaction"
                          onClick={() =>
                            handleExecuteTouchAction('start_voice_interaction')
                          }
                          className={`p-2.5 rounded-2xl border text-left transition-all ${
                            isMicrophoneActive
                              ? 'bg-sky-500/25 border-sky-400'
                              : 'bg-slate-900/90 hover:bg-slate-800 border-slate-800'
                          }`}
                        >
                          <Mic className="w-3.5 h-3.5 text-sky-400 mb-1" />
                          <span className="text-[11px] font-semibold text-white block truncate">
                            {isMicrophoneActive ? 'Stop voice' : 'Voice mic'}
                          </span>
                        </button>

                        <button
                          type="button"
                          data-testid="touch-action-open_phone_settings"
                          onClick={() => setShowSettingsDrawer(true)}
                          className="p-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-left transition-all hover:border-slate-500/40"
                        >
                          <Settings className="w-3.5 h-3.5 text-slate-300 mb-1" />
                          <span className="text-[11px] font-semibold text-white block truncate">
                            Orb Settings
                          </span>
                        </button>
                      </div>

                      {/* Inline Search My Notes Drawer */}
                      {showNotesSearchDrawer && (
                        <div
                          data-testid="companion-notes-search-drawer"
                          className="p-3 rounded-2xl bg-slate-900 border border-sky-500/30 space-y-2"
                        >
                          <div className="flex items-center gap-2">
                            <Search className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                            <input
                              type="text"
                              data-testid="companion-notes-search-input"
                              value={notesSearchQuery}
                              onChange={(e) => setNotesSearchQuery(e.target.value)}
                              placeholder="Search Coaching Notes & NDA Syllabus (e.g. Projectile, Trig, Cell)..."
                              className="flex-1 bg-transparent text-xs text-white placeholder:text-slate-400 focus:outline-none"
                            />
                          </div>
                          <div className="max-h-32 overflow-y-auto space-y-1.5">
                            {notesSearchMatches.map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                  if (m.targetKitId) {
                                    setSelectedSourceType('kit');
                                    setActiveCoachingKitId(m.targetKitId);
                                  } else if (m.targetTopicId) {
                                    setSelectedSourceType('syllabus');
                                    setSelectedTopicId(m.targetTopicId);
                                  }
                                  setInterfaceMode('teaching');
                                }}
                                className="w-full p-2 rounded-xl bg-slate-800/70 hover:bg-slate-800 text-left transition-colors"
                              >
                                <div className="flex items-center justify-between text-[11px] font-semibold text-sky-200">
                                  <span className="truncate">{m.title}</span>
                                  <span className="text-[10px] text-teal-300 shrink-0 ml-2">
                                    {m.subject}
                                  </span>
                                </div>
                                <p className="text-[10px] text-slate-400 truncate">
                                  {m.snippet}
                                </p>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Action Registry Execution Feedback Banner */}
                      {lastTouchActionResult && (
                        <div
                          data-testid="touch-action-result-banner"
                          className="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-100 text-[11px] flex items-center justify-between gap-2"
                        >
                          <span className="truncate">{lastTouchActionResult.message}</span>
                          <span className="text-[10px] font-semibold text-emerald-300 shrink-0">
                            Verified ✓
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* MODE B: CONVERSATION & AI AGENT MODE */}
              {interfaceMode === 'conversation' && (
                <div
                  data-testid="companion-view-conversation"
                  className="flex flex-col flex-1 min-h-0"
                >
                  {/* Direct Agent Command Bar */}
                  <div className="px-3.5 py-2 border-b border-white/10 bg-[#151A30] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-violet-300 shrink-0 flex items-center gap-1">
                      <Wrench className="w-3 h-3" />
                      <span>Quick:</span>
                    </span>
                    <button
                      type="button"
                      data-testid="agent-cmd-teach-logarithms"
                      onClick={() => handleSendPrompt('EDITH, teach me logarithms.')}
                      className="shrink-0 px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 text-[11px] font-medium"
                    >
                      Teach Logarithms
                    </button>
                    <button
                      type="button"
                      data-testid="agent-cmd-timer"
                      onClick={() => handleSendPrompt('EDITH, set a 25-minute timer')}
                      className="shrink-0 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-violet-200 text-[11px] font-medium"
                    >
                      Set 25m Timer
                    </button>
                    <button
                      type="button"
                      data-testid="agent-cmd-youtube"
                      onClick={() => handleSendPrompt('EDITH, open YouTube')}
                      className="shrink-0 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-violet-200 text-[11px] font-medium"
                    >
                      Open YouTube
                    </button>
                    <button
                      type="button"
                      data-testid="agent-cmd-message"
                      onClick={() =>
                        handleSendPrompt(
                          'EDITH, message my friend Arjun that I am in a 25-minute NDA Physics drill'
                        )
                      }
                      className="shrink-0 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-violet-200 text-[11px] font-medium"
                    >
                      Message Friend
                    </button>
                    <button
                      type="button"
                      data-testid="agent-cmd-notifications"
                      onClick={() => handleSendPrompt('EDITH, read my notifications')}
                      className="shrink-0 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-violet-200 text-[11px] font-medium"
                    >
                      Read Notifications
                    </button>
                  </div>

                  <div
                    data-testid="companion-messages-list"
                    className="flex-1 overflow-y-auto px-4 py-3 space-y-3 max-h-[300px]"
                  >
                    {recentMessages.length === 0 && (
                      <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-300">
                        {latestAssistantMessage}
                      </div>
                    )}
                    {recentMessages.map((m) => (
                      <div
                        key={m.id}
                        className={`flex flex-col ${
                          m.role === 'user' ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                            m.role === 'user'
                              ? 'bg-violet-600 text-white shadow-sm'
                              : 'bg-white/[0.08] border border-white/10 text-slate-100'
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words">{m.content}</p>
                        </div>
                        <span className="text-[10px] text-slate-400 mt-1 px-1">
                          {m.role === 'user' ? profile.name || 'You' : 'EDITH'} ·{' '}
                          {new Date(m.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    ))}

                    {/* Mandatory User Approval Card for Communication Actions */}
                    {pendingConfirmation && (
                      <div
                        data-testid="agent-tool-confirmation-card"
                        className="p-3 rounded-2xl bg-amber-500/15 border border-amber-400/50 text-amber-100 space-y-2 text-xs"
                      >
                        <div className="flex items-center gap-1.5 font-bold text-amber-300">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>{pendingConfirmation.title}</span>
                        </div>
                        <p className="text-[11px] text-amber-100/90 leading-relaxed">
                          {pendingConfirmation.summary}
                        </p>
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            data-testid="agent-confirm-approve-btn"
                            onClick={async () => {
                              const res = await executeAgentTool(
                                pendingConfirmation.toolName,
                                pendingConfirmation.sanitizedArgs,
                                true
                              );
                              addMessageToCurrentConversation({
                                role: 'assistant',
                                content: res.userMessage,
                                status: 'received',
                              });
                            }}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs"
                          >
                            Approve & Dispatch
                          </button>
                          <button
                            type="button"
                            data-testid="agent-confirm-cancel-btn"
                            onClick={() => {
                              setPendingConfirmation(null);
                              addMessageToCurrentConversation({
                                role: 'assistant',
                                content: 'Cancelled communication action as requested.',
                                status: 'received',
                              });
                            }}
                            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 font-semibold text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Verified External App / Communication Action Link */}
                    {lastToolResult?.status === 'executed' &&
                      (lastToolResult.data?.webUrl || lastToolResult.data?.actionHref) && (
                        <div
                          data-testid="agent-verified-action-card"
                          className="p-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-100 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span className="truncate">
                              Verified: {lastToolResult.data.app || lastToolResult.data.recipient}
                            </span>
                          </div>
                          <a
                            href={
                              lastToolResult.data.webUrl ||
                              lastToolResult.data.whatsappHref ||
                              lastToolResult.data.actionHref
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold flex items-center gap-1"
                          >
                            <span>Launch</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      )}

                    {/* Permission Prompt Card if a tool was blocked by a missing permission */}
                    {lastToolResult?.status === 'blocked_permission' &&
                      lastToolResult.requiredPermission && (
                        <div
                          data-testid="agent-permission-blocked-card"
                          className="p-3 rounded-2xl bg-rose-500/15 border border-rose-400/40 text-rose-100 space-y-2 text-xs"
                        >
                          <div className="font-bold text-rose-200">
                            Permission Required:{' '}
                            {
                              EDITH_PERMISSION_DEFINITIONS[
                                lastToolResult.requiredPermission
                              ].title
                            }
                          </div>
                          <p className="text-[11px] text-rose-100/90">
                            {
                              EDITH_PERMISSION_DEFINITIONS[
                                lastToolResult.requiredPermission
                              ].whyNeeded
                            }
                          </p>
                          <button
                            type="button"
                            data-testid="agent-grant-blocked-permission-btn"
                            onClick={() => {
                              const reqPerm = lastToolResult.requiredPermission!;
                              handleTogglePermission(reqPerm, true);
                              addMessageToCurrentConversation({
                                role: 'assistant',
                                content: `Thank you! "${EDITH_PERMISSION_DEFINITIONS[reqPerm].title}" is now granted. Try your command again.`,
                                status: 'received',
                              });
                              setLastToolResult(null);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold text-xs"
                          >
                            Grant Permission Now
                          </button>
                        </div>
                      )}

                    <div ref={messagesEndRef} />
                  </div>
                </div>
              )}

              {/* MODE C: PERSONAL TEACHING ENGINE (Expressive Creature Orb + Logarithms / Syllabus / Notes + Mistake Logger) */}
              {interfaceMode === 'teaching' && (
                <div
                  data-testid="companion-view-teaching"
                  className="flex flex-col flex-1 min-h-0 overflow-hidden"
                >
                  {/* Expressive Creature Orb Banner during Teaching (Never inert!) */}
                  <div className="px-3.5 pt-2.5 pb-2 flex items-center justify-between gap-3 bg-[#151A32] border-b border-white/10 shrink-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <EdithCreatureOrb
                        state={creatureOrbState}
                        size="compact"
                        gazeOffset={gazeOffset}
                        speechAmplitude={speechAmplitude}
                        playfulMovementEnabled={orbSettings.playfulMovementEnabled}
                        pauseParticles={orbSettings.pauseParticles}
                      />
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-cyan-300 block truncate">
                          {structuredLesson.chapterTitle}
                        </span>
                        <span className="text-[10px] text-slate-300 block truncate">
                          Orb State: {creatureOrbState} · Mastery:{' '}
                          {structuredLesson.studentAccuracyPercent}%
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      data-testid="teaching-speak-lesson-btn"
                      onClick={() =>
                        speakResponse(
                          `${structuredLesson.aiAddedExplanation.zeroToOneConceptBridge} ${structuredLesson.aiAddedExplanation.ndaExamShortcut}`
                        )
                      }
                      className="shrink-0 px-2.5 py-1 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-[10px] font-semibold flex items-center gap-1"
                    >
                      <Play className="w-3 h-3" />
                      <span>Explain Aloud</span>
                    </button>
                  </div>

                  {/* Subject / Source Switcher (Logarithms | NDA Syllabus | Uploaded Coaching Notes + Viva) */}
                  <div className="px-3.5 py-2 flex items-center gap-1.5 shrink-0 bg-[#101426] border-b border-white/10">
                    <button
                      type="button"
                      data-testid="teaching-source-logarithms-btn"
                      onClick={() => {
                        setSelectedSourceType('logarithms');
                        setTeachingTopicQuery('logarithms');
                        setSelectedQuizOption(null);
                        setLastEvaluation(null);
                        setActiveQuestionIdx(0);
                      }}
                      className={`shrink-0 px-2 py-1 rounded-lg text-[10px] font-semibold ${
                        selectedSourceType === 'logarithms'
                          ? 'bg-cyan-500 text-slate-950'
                          : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      Logarithms
                    </button>
                    <button
                      type="button"
                      data-testid="teaching-source-syllabus-btn"
                      onClick={() => {
                        setSelectedSourceType('syllabus');
                        setSelectedQuizOption(null);
                        setLastEvaluation(null);
                        setActiveQuestionIdx(0);
                      }}
                      className={`shrink-0 px-2 py-1 rounded-lg text-[10px] font-semibold ${
                        selectedSourceType === 'syllabus'
                          ? 'bg-violet-600 text-white'
                          : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      Syllabus ({syllabus.length})
                    </button>
                    <button
                      type="button"
                      data-testid="teaching-source-kit-btn"
                      onClick={() => {
                        setSelectedSourceType('kit');
                        setSelectedQuizOption(null);
                        setLastEvaluation(null);
                        setActiveQuestionIdx(0);
                      }}
                      className={`shrink-0 px-2 py-1 rounded-lg text-[10px] font-semibold ${
                        selectedSourceType === 'kit'
                          ? 'bg-violet-600 text-white'
                          : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      Notes ({coachingKits.length})
                    </button>

                    {selectedSourceType !== 'logarithms' && (
                      <select
                        aria-label="Select Chapter or Uploaded Coaching Note"
                        data-testid="teaching-topic-selector"
                        value={
                          selectedSourceType === 'kit'
                            ? activeCoachingKitId
                            : selectedTopicId
                        }
                        onChange={(e) => {
                          setSelectedQuizOption(null);
                          setLastEvaluation(null);
                          setActiveQuestionIdx(0);
                          if (selectedSourceType === 'kit') {
                            setActiveCoachingKitId(e.target.value);
                          } else {
                            setSelectedTopicId(e.target.value);
                          }
                        }}
                        className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-[#1A203D] border border-white/15 text-[11px] font-medium text-white truncate"
                      >
                        {selectedSourceType === 'kit'
                          ? coachingKits.map((k) => (
                              <option key={k.id} value={k.id}>
                                {k.classification.subject}: {k.classification.chapter}
                              </option>
                            ))
                          : syllabus.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.subject}: {t.title} ({t.accuracy}%)
                              </option>
                            ))}
                      </select>
                    )}

                    <button
                      type="button"
                      data-testid="teaching-start-viva-btn"
                      onClick={() => {
                        setVivaTimerSeconds(60);
                        setSelectedQuizOption(null);
                        setLastEvaluation(null);
                        speakResponse(
                          `Oral Viva started! You have 60 seconds. Question: ${activeDiagnosticQuestion.question}`
                        );
                      }}
                      className="ml-auto shrink-0 px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-[10px] font-semibold flex items-center gap-1"
                      title="Start 60-second Timed Oral Viva"
                    >
                      <Timer className="w-3 h-3" />
                      <span>
                        {vivaTimerSeconds !== null && vivaTimerSeconds > 0
                          ? `${vivaTimerSeconds}s`
                          : 'Viva'}
                      </span>
                    </button>
                  </div>

                  {/* Scrollable Structured Lesson Board */}
                  <div className="px-3.5 py-3 space-y-2.5 overflow-y-auto flex-1 min-h-0 max-h-[310px]">
                    {/* 1. ORIGINAL SOURCE MATERIAL & FORMULAE CARD */}
                    <div
                      data-testid="teaching-source-material-card"
                      className="p-3 rounded-2xl bg-white/[0.06] border border-emerald-400/35 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold tracking-wide text-emerald-300 flex items-center gap-1">
                          <BookOpen className="w-3 h-3" />
                          <span>{structuredLesson.sourceMaterial.originBadge}</span>
                        </span>
                        <span className="text-[10px] font-medium text-slate-400">
                          {structuredLesson.subject}
                        </span>
                      </div>
                      <ul className="space-y-1 text-[11px] text-slate-200 list-disc pl-4">
                        {structuredLesson.sourceMaterial.verbatimPoints.map((pt, i) => (
                          <li key={i}>{pt}</li>
                        ))}
                      </ul>
                    </div>

                    {/* 2. EDITH AI-ADDED EXPLANATION, BASICS & WORKED EXAMPLE */}
                    <div
                      data-testid="teaching-ai-explanation-card"
                      className="p-3 rounded-2xl bg-violet-500/10 border border-violet-400/35 space-y-1.5"
                    >
                      <div className="text-[10px] font-bold text-violet-300 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        <span>{structuredLesson.aiAddedExplanation.badge}</span>
                      </div>
                      <p className="text-xs text-white font-medium leading-relaxed">
                        “{structuredLesson.aiAddedExplanation.zeroToOneConceptBridge}”
                      </p>
                      <ul className="space-y-1 text-[11px] text-slate-200 list-disc pl-4">
                        {structuredLesson.aiAddedExplanation.stepByStepBreakdown.map(
                          (step, idx) => (
                            <li key={idx}>{step}</li>
                          )
                        )}
                      </ul>
                      <div className="p-2 rounded-xl bg-black/30 border border-white/10 text-[11px] text-cyan-200">
                        <span className="font-bold block text-white mb-0.5">
                          {structuredLesson.workedExample.problem}
                        </span>
                        {structuredLesson.workedExample.solutionSteps.map((s, i) => (
                          <div key={i} className="text-[10px] text-slate-300">
                            {s}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 3. Interactive Concept Diagram */}
                    <div className="p-3 rounded-2xl bg-[#0B0E1C] border border-white/10 text-white space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] text-cyan-300">
                        <span>Visual Formula Graph</span>
                        <span className="truncate ml-2">
                          {structuredLesson.diagramCaption}
                        </span>
                      </div>
                      <svg
                        viewBox="0 0 260 90"
                        className="w-full h-20 rounded-xl bg-[#070A14] p-2"
                        aria-label={structuredLesson.diagramCaption}
                      >
                        {structuredLesson.diagramType === 'logarithm_curve' ? (
                          <>
                            <line
                              x1="28"
                              y1="76"
                              x2="242"
                              y2="76"
                              stroke="#475569"
                              strokeWidth="1.2"
                            />
                            <line
                              x1="44"
                              y1="10"
                              x2="44"
                              y2="82"
                              stroke="#475569"
                              strokeWidth="1.2"
                            />
                            <path
                              d="M 48 82 Q 62 46 112 32 T 234 16"
                              fill="none"
                              stroke="#22D3EE"
                              strokeWidth="2.5"
                            />
                            <circle cx="58" cy="62" r="3.5" fill="#A78BFA" />
                            <circle cx="112" cy="32" r="3.5" fill="#38BDF8" />
                            <text x="122" y="28" fill="#E2E8F0" fontSize="9">
                              y = log_b(x) ⇔ b^y = x
                            </text>
                            <text x="122" y="44" fill="#67E8F9" fontSize="8.5">
                              log(M·N) = log M + log N
                            </text>
                          </>
                        ) : structuredLesson.diagramType === 'projectile_arc' ? (
                          <>
                            <line
                              x1="20"
                              y1="74"
                              x2="240"
                              y2="74"
                              stroke="#475569"
                              strokeWidth="1.5"
                            />
                            <path
                              d="M 24 74 Q 130 6 232 74"
                              fill="none"
                              stroke="#22D3EE"
                              strokeWidth="2.5"
                            />
                            <circle cx="128" cy="40" r="4" fill="#A78BFA" />
                            <text x="86" y="26" fill="#E2E8F0" fontSize="9">
                              θ = 45° → R_max = u² / g
                            </text>
                          </>
                        ) : (
                          <>
                            <circle
                              cx="65"
                              cy="45"
                              r="32"
                              fill="none"
                              stroke="#A78BFA"
                              strokeWidth="2"
                            />
                            <line
                              x1="65"
                              y1="45"
                              x2="92"
                              y2="27"
                              stroke="#22D3EE"
                              strokeWidth="2"
                            />
                            <text x="115" y="36" fill="#E2E8F0" fontSize="9.5">
                              sin²θ + cos²θ = 1
                            </text>
                            <text x="115" y="54" fill="#67E8F9" fontSize="9">
                              1 + tan²θ = sec²θ
                            </text>
                          </>
                        )}
                      </svg>
                    </div>

                    {/* 4. Interactive Check-for-Understanding & Mistake Vault Logger */}
                    <div className="p-3 rounded-2xl bg-white/[0.06] border border-white/15 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-cyan-300 text-[11px]">
                          Diagnostic Question ({activeQuestionIdx + 1}/
                          {structuredLesson.diagnosticQuestions.length})
                        </span>
                        {structuredLesson.diagnosticQuestions.length > 1 && (
                          <button
                            type="button"
                            data-testid="teaching-next-question-btn"
                            onClick={() => {
                              setSelectedQuizOption(null);
                              setLastEvaluation(null);
                              setActiveQuestionIdx(
                                (prev) =>
                                  (prev + 1) %
                                  structuredLesson.diagnosticQuestions.length
                              );
                            }}
                            className="text-[11px] font-semibold text-violet-300 hover:underline"
                          >
                            Next Question →
                          </button>
                        )}
                      </div>

                      <div className="font-semibold text-white">
                        {activeDiagnosticQuestion.question}
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        {activeDiagnosticQuestion.options.map((opt, idx) => {
                          const isSelected = selectedQuizOption === idx;
                          const isCorrect =
                            idx === activeDiagnosticQuestion.correctIndex;
                          return (
                            <button
                              key={opt}
                              type="button"
                              data-testid={`teaching-quiz-option-${idx}`}
                              onClick={() => handleSelectTeachingAnswer(idx)}
                              className={`py-2 px-2 rounded-xl font-semibold border transition-all ${
                                isSelected
                                  ? isCorrect
                                    ? 'bg-emerald-600 border-emerald-500 text-white'
                                    : 'bg-amber-600 border-amber-500 text-white'
                                  : 'bg-white/10 border-white/15 text-white hover:bg-white/20'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {lastEvaluation && (
                        <div
                          data-testid="teaching-quiz-feedback"
                          className={`text-[11px] font-medium p-2.5 rounded-xl space-y-1 ${
                            lastEvaluation.isCorrect
                              ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-100'
                              : 'bg-amber-500/20 border border-amber-400/40 text-amber-100'
                          }`}
                        >
                          <p>{lastEvaluation.detailedExplanation}</p>
                          {!lastEvaluation.isCorrect && (
                            <div
                              data-testid="teaching-mistake-logged-badge"
                              className="flex items-center justify-between pt-1 text-[10px] font-bold text-rose-300"
                            >
                              <span>
                                ✓ Logged to Mistake Vault ({mistakes.length} total) &
                                Scheduled Revision
                              </span>
                              <button
                                type="button"
                                onClick={() => setActiveTab('revision_vault')}
                                className="underline"
                              >
                                View Vault
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Error / Retry Banner */}
              {errorBanner && (
                <div className="mx-3.5 mb-1.5 px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-between gap-2 text-xs text-amber-200">
                  <span className="truncate">{errorBanner}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorBanner(null);
                      dispatchState({ type: 'CLEAR_ERROR' });
                    }}
                    className="shrink-0 p-1 rounded hover:bg-amber-500/20"
                    title="Dismiss notice"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* 4. One Clear Input Area (Voice Mic + Speaker + Text Composer + Send) */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendPrompt();
                }}
                className="p-3 border-t border-slate-800/80 bg-[#0B101D] flex items-center gap-2"
              >
                <button
                  type="button"
                  data-testid="companion-voice-mic-btn"
                  onClick={handleToggleListening}
                  className={`p-2.5 rounded-xl border transition-all ${
                    isMicrophoneActive
                      ? 'bg-sky-500 border-sky-400 text-slate-950 animate-pulse'
                      : 'bg-slate-900 border-slate-800 text-sky-400 hover:bg-slate-800'
                  }`}
                  title={
                    isMicrophoneActive
                      ? 'Stop Microphone'
                      : 'Start Explicit Microphone Capture'
                  }
                  aria-label={
                    isMicrophoneActive
                      ? 'Stop Microphone'
                      : 'Start Explicit Microphone Capture'
                  }
                >
                  {isMicrophoneActive ? (
                    <MicOff className="w-4 h-4" />
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  data-testid="companion-voice-mute-btn"
                  onClick={() => {
                    if (!prefs.voiceMuted) stopSpeaking();
                    setPrefs((prev) => ({ ...prev, voiceMuted: !prev.voiceMuted }));
                  }}
                  className="p-2.5 rounded-xl border bg-slate-900 border-slate-800 text-slate-300 hover:text-white transition-colors"
                  title={prefs.voiceMuted ? 'Unmute EDITH Voice' : 'Mute EDITH Voice'}
                  aria-label={prefs.voiceMuted ? 'Unmute EDITH Voice' : 'Mute EDITH Voice'}
                >
                  {prefs.voiceMuted ? (
                    <VolumeX className="w-4 h-4 text-slate-500" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-teal-400" />
                  )}
                </button>

                <input
                  ref={inputRef}
                  type="text"
                  data-testid="companion-chat-input"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={
                    isMicrophoneActive
                      ? 'Microphone active — listening...'
                      : 'Say "EDITH, teach me logarithms" or ask anything...'
                  }
                  className="flex-1 min-w-0 rounded-xl px-3.5 py-2 text-xs bg-slate-900 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
                />

                <button
                  type="submit"
                  data-testid="companion-send-btn"
                  disabled={!inputText.trim() || companionState === 'THINKING'}
                  className="p-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white font-semibold transition-colors"
                  title="Send Message"
                  aria-label="Send Message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </aside>
      )}

      {/* Uploaded Orb Appearance & Video Movement Reference Modal */}
      {showReferenceComparisonModal && (
        <div
          data-testid="orb-reference-comparison-modal"
          onClick={() => setShowReferenceComparisonModal(false)}
          className="fixed inset-0 z-[80] bg-slate-950/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl bg-[#111528] border border-violet-400/35 p-5 shadow-2xl text-white space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  EDITH Temporary Orb — Appearance & Video Reference Match
                </h3>
                <p className="text-[11px] text-slate-300">
                  Side-by-side comparison of the live animated SVG/Canvas Orb Creature with the uploaded image and video
                </p>
              </div>
              <button
                type="button"
                data-testid="close-reference-comparison-btn"
                onClick={() => setShowReferenceComparisonModal(false)}
                className="px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <div className="p-3 rounded-2xl bg-black/50 border border-white/10 flex flex-col items-center gap-2">
                <span className="text-[11px] font-semibold text-cyan-300">
                  1. Live Animated Orb
                </span>
                <EdithCreatureOrb state={creatureOrbState} size="stage" />
              </div>

              <div className="p-3 rounded-2xl bg-black/50 border border-white/10 flex flex-col items-center gap-2">
                <span className="text-[11px] font-semibold text-violet-300">
                  2. Uploaded Image Ref
                </span>
                <img
                  src={UPLOADED_ORB_IMAGE_REF}
                  alt="Uploaded EDITH Orb Appearance Reference"
                  referrerPolicy="no-referrer"
                  className="w-32 h-32 object-cover rounded-2xl border border-white/10"
                />
              </div>

              <div className="p-3 rounded-2xl bg-black/50 border border-white/10 flex flex-col items-center gap-2">
                <span className="text-[11px] font-semibold text-emerald-300">
                  3. Uploaded Video Ref
                </span>
                <video
                  src={UPLOADED_ORB_VIDEO_REF}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-32 h-32 object-cover rounded-2xl border border-white/10"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Architecture Audit & Native Android Kotlin Host Modal */}
      {showArchitectureModal && (
        <div
          data-testid="architecture-audit-modal"
          onClick={() => setShowArchitectureModal(false)}
          className="fixed inset-0 z-[80] bg-slate-950/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[86vh] rounded-3xl bg-[#131629] border border-violet-400/30 p-5 shadow-2xl overflow-y-auto text-white space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  OFFICER OS · M1 Architecture Audit & Native Android Overlay
                </h3>
                <p className="text-[11px] text-violet-200/80">
                  Transparent distinction between verified web/PWA capabilities and native Android APK host bridges
                </p>
              </div>
              <button
                type="button"
                data-testid="close-architecture-audit-btn"
                onClick={() => setShowArchitectureModal(false)}
                className="px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold"
              >
                Close
              </button>
            </div>

            <div className="space-y-2">
              {M1_ARCHITECTURE_AUDIT_REPORT.map((row) => (
                <div
                  key={row.component}
                  className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{row.component}</span>
                    <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">
                      {row.currentStatus}
                    </span>
                  </div>
                  <p className="text-slate-300 text-[11px]">{row.implementationDetails}</p>
                  <p className="text-amber-300/90 text-[10px]">
                    Honest Scope: {row.honestLimitation}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <h4 className="font-bold text-cyan-300">
                Native Android Overlay Implementation (Kotlin + WindowManager + TYPE_APPLICATION_OVERLAY)
              </h4>
              {Object.values(ANDROID_NATIVE_HOST_SPECS).map((spec) => (
                <div
                  key={spec.filename}
                  className="p-3 rounded-2xl bg-black/50 border border-white/10 space-y-1.5"
                >
                  <div className="font-mono text-[11px] text-violet-300 font-semibold">
                    {spec.filename}
                  </div>
                  <pre className="text-[10px] font-mono text-slate-300 overflow-x-auto max-h-40 p-2 rounded-xl bg-slate-950">
                    {spec.code}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Simulated Android External App / Home Screen Overlay Verification Modal */}
      {simulatingExternalOverlay && (
        <div
          data-testid="android-external-overlay-simulator"
          onClick={() => setSimulatingExternalOverlay(false)}
          className="fixed inset-0 z-[70] bg-slate-950/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl bg-[#131629] border border-violet-400/30 shadow-2xl overflow-hidden text-white"
          >
            <div className="px-5 py-2.5 bg-black/40 flex items-center justify-between text-xs text-slate-300">
              <span>09:41 · Android 14 (TYPE_APPLICATION_OVERLAY)</span>
              <span className="text-cyan-300 font-medium">EDITH Orb Overlay</span>
            </div>

            <div className="p-5 space-y-3.5 bg-slate-900/90 min-h-[280px]">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  External Study App · NCERT Mathematics PDF Reader
                </span>
                <button
                  type="button"
                  data-testid="close-android-simulator-btn"
                  onClick={() => setSimulatingExternalOverlay(false)}
                  className="px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold"
                >
                  Return to Officer OS
                </button>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-white/10 space-y-1.5 text-xs text-slate-300">
                <p className="font-bold text-white">
                  Chapter 5: Logarithms & Exponential Functions
                </p>
                <p className="text-[11px] text-slate-400">
                  In the native Android APK, `EdithOverlayService` renders `EdithCreatureOrbView` via `WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY` after explicit user permission.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#1A1538] to-[#121830] border border-violet-400/40 shadow-xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <EdithCreatureOrb state={creatureOrbState} size="compact" />
                  <div>
                    <span className="text-xs font-bold text-white block">
                      EDITH Orb · {currentOrbSpec.label}
                    </span>
                    <span className="text-[11px] text-cyan-200">
                      Floating over external app (Preview)
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleTogglePermission('application_overlay', false)}
                  className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/30 text-rose-200 text-[11px] font-semibold"
                >
                  Revoke
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
