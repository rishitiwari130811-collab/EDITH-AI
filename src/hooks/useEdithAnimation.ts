import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { CompanionState, CompanionInterfaceMode } from '../utils/edithCompanionEngine';
import {
  EdithOrbExpressionState,
  ORB_STATE_VISUAL_SPECS,
  OrbStateVisualSpec,
  resolveCreatureOrbState,
  describeOrbSurroundingContext,
  computeOrbEyeGazeOffset,
  buildOrbStyleVariables,
  EdithOrbCSSVariables,
} from '../utils/edithCreatureOrbEngine';

export interface UseEdithAnimationParams {
  /** Explicit state when controlled directly by a parent component */
  controlledState?: EdithOrbExpressionState;
  /** Initial orb state when used standalone */
  initialState?: EdithOrbExpressionState;
  /** Live application inputs for truthful automatic state resolution */
  companionState?: CompanionState;
  isMicrophoneActive?: boolean;
  isAudioSpeaking?: boolean;
  interfaceMode?: CompanionInterfaceMode;
  recentQuizOutcome?: 'correct' | 'wrong' | null;
  isCuriousActivity?: boolean;
  playfulMovementEnabled?: boolean;
  reducedMotion?: boolean;
  speechAmplitude?: number;
  isLongPressDragActive?: boolean;
  pixelSize?: number;
  externalGazeOffset?: { dx: number; dy: number };
  /** Surrounding Officer OS context for automatic surrounding-driven animation changes */
  activeTab?: string;
  timerRunning?: boolean;
}

export interface GetOrbStyleOverrides {
  state?: EdithOrbExpressionState;
  speechAmplitude?: number;
  isLongPressDragActive?: boolean;
  microSpinDeg?: number;
  pixelSize?: number;
  gazeOffset?: { dx: number; dy: number };
}

export interface UseEdithAnimationResult {
  /** Resolved current orb expression state (IDLE, THINKING, SPEAKING, etc.) */
  orbState: EdithOrbExpressionState;
  /** Full visual specification for the active state */
  orbSpec: OrbStateVisualSpec;
  /** Human-readable description of what surrounding context the orb is reacting to */
  surroundingContextLabel: string;
  /** Whether the orb is currently morphing between two expressions */
  isTransitioningExpression: boolean;
  /** Manual state override (if set) */
  manualPreviewState: EdithOrbExpressionState | null;
  /** Set or clear a manual orb expression state */
  setOrbState: (nextState: EdithOrbExpressionState | null) => void;
  /** Reset back to automatic live application state resolution */
  resetToAutoState: () => void;
  /** Whether the orb's two white eyes are currently in a blink frame */
  isBlinking: boolean;
  /** Combined 2D eye gaze offset (dx, dy) toward user taps or idle drift */
  effectiveGaze: { dx: number; dy: number };
  /** Raw tap-driven gaze offset */
  gazeOffset: { dx: number; dy: number };
  /** Update gaze offset toward a tapped or hovered screen coordinate */
  updateGazeTowardPoint: (
    orbCenterX: number,
    orbCenterY: number,
    targetX: number,
    targetY: number
  ) => void;
  /** Trigger a short playful bounce reaction */
  triggerPlayfulBounce: () => void;
  /** Reset the inactivity sleep timer */
  resetIdleTimer: () => void;
  /** Subtle rotation angle in degrees during IDLE / PLAYFUL states */
  microSpinDeg: number;
  /** Audio-synchronized pulse amplitude (0..1) when SPEAKING */
  speakingPulse: number;
  /**
   * Returns React.CSSProperties with CSS variables (--orb-color-primary,
   * --orb-color-secondary, --orb-color-core, --orb-color-glow, --orb-rim-violet,
   * --orb-rim-cyan, --orb-scale, --orb-brightness, --orb-glow-intensity,
   * --orb-tilt-x, --orb-tilt-y, etc.) and 3D transform/filter rules.
   */
  getOrbStyle: (
    overrides?: GetOrbStyleOverrides
  ) => React.CSSProperties & EdithOrbCSSVariables;
}

const AMBIENT_SURROUNDING_MOODS: Array<EdithOrbExpressionState | null> = [
  null,
  'CURIOUS',
  null,
  'HAPPY',
  null,
  'PLAYFUL',
];

/**
 * Manages the EDITH Creature Orb's current state (IDLE, PLAYFUL, HAPPY, LISTENING,
 * THINKING, SPEAKING, TEACHING, CURIOUS, CONFUSED, ERROR, SLEEPING), automatic
 * surrounding awareness, smooth expression morphing, natural blinking, 3D gaze tracking,
 * and exposes `getOrbStyle` to update CSS custom properties.
 */
export function useEdithAnimation(
  params: UseEdithAnimationParams = {}
): UseEdithAnimationResult {
  const {
    controlledState,
    initialState = 'IDLE',
    companionState = 'IDLE',
    isMicrophoneActive = false,
    isAudioSpeaking = false,
    interfaceMode = 'companion',
    recentQuizOutcome = null,
    isCuriousActivity = false,
    playfulMovementEnabled = true,
    reducedMotion = false,
    speechAmplitude = 0,
    isLongPressDragActive = false,
    pixelSize,
    externalGazeOffset,
    activeTab = 'command',
    timerRunning = false,
  } = params;

  const [manualPreviewState, setManualPreviewState] =
    useState<EdithOrbExpressionState | null>(
      controlledState !== undefined ? null : initialState === 'IDLE' ? null : initialState
    );
  const [gazeOffset, setGazeOffset] = useState<{ dx: number; dy: number }>({
    dx: 0,
    dy: 0,
  });
  const [idleEyeDrift, setIdleEyeDrift] = useState<{ dx: number; dy: number }>({
    dx: 0,
    dy: 0,
  });
  const [isBlinking, setIsBlinking] = useState(false);
  const [microSpinDeg, setMicroSpinDeg] = useState(0);
  const [isPlayfulBounceActive, setIsPlayfulBounceActive] = useState(false);
  const [idleSeconds, setIdleSeconds] = useState(0);
  const [recentTabChange, setRecentTabChange] = useState(false);
  const [ambientMoodShift, setAmbientMoodShift] =
    useState<EdithOrbExpressionState | null>(null);
  const [isTransitioningExpression, setIsTransitioningExpression] = useState(false);

  // Detect surrounding tab changes so the orb automatically reacts with CURIOUS/attentive animation
  const prevTabRef = useRef(activeTab);
  useEffect(() => {
    if (controlledState !== undefined) return;
    if (prevTabRef.current !== activeTab) {
      prevTabRef.current = activeTab;
      setIdleSeconds(0);
      setRecentTabChange(true);
      const timer = setTimeout(() => {
        setRecentTabChange(false);
      }, 2800);
      return () => clearTimeout(timer);
    }
  }, [activeTab, controlledState]);

  // Gentle ambient surrounding mood cycle so the orb feels alive even while observing the dashboard
  useEffect(() => {
    if (controlledState !== undefined || reducedMotion || !playfulMovementEnabled) {
      setAmbientMoodShift(null);
      return;
    }
    let idx = 0;
    const interval = setInterval(() => {
      idx = (idx + 1) % AMBIENT_SURROUNDING_MOODS.length;
      setAmbientMoodShift(AMBIENT_SURROUNDING_MOODS[idx]);
    }, 9500);
    return () => clearInterval(interval);
  }, [controlledState, reducedMotion, playfulMovementEnabled]);

  // Resolve truthful orb state from either controlled prop or live application surroundings
  const orbState: EdithOrbExpressionState = useMemo(() => {
    if (controlledState) {
      return controlledState;
    }
    return resolveCreatureOrbState({
      companionState,
      isMicrophoneActive,
      isAudioSpeaking,
      interfaceMode,
      manualPreviewState,
      recentQuizOutcome,
      isCuriousActivity,
      isPlayfulBounceActive,
      playfulMovementEnabled,
      idleSeconds,
      activeTab,
      timerRunning,
      recentTabChange,
      ambientMoodShift,
    });
  }, [
    controlledState,
    companionState,
    isMicrophoneActive,
    isAudioSpeaking,
    interfaceMode,
    manualPreviewState,
    recentQuizOutcome,
    isCuriousActivity,
    isPlayfulBounceActive,
    playfulMovementEnabled,
    idleSeconds,
    activeTab,
    timerRunning,
    recentTabChange,
    ambientMoodShift,
  ]);

  // Trigger smooth expression morphing transition when switching between expressions
  const prevOrbStateRef = useRef<EdithOrbExpressionState>(orbState);
  useEffect(() => {
    if (prevOrbStateRef.current !== orbState) {
      prevOrbStateRef.current = orbState;
      setIsTransitioningExpression(true);
      setIsBlinking(true);
      const blinkReset = setTimeout(() => setIsBlinking(false), 110);
      const transReset = setTimeout(() => setIsTransitioningExpression(false), 480);
      return () => {
        clearTimeout(blinkReset);
        clearTimeout(transReset);
      };
    }
  }, [orbState]);

  const orbSpec = ORB_STATE_VISUAL_SPECS[orbState] || ORB_STATE_VISUAL_SPECS.IDLE;

  const surroundingContextLabel = useMemo(
    () =>
      describeOrbSurroundingContext({
        orbState,
        activeTab,
        timerRunning,
        interfaceMode,
        isMicrophoneActive,
        isAudioSpeaking,
        isCuriousActivity,
        recentTabChange,
        manualPreviewState,
      }),
    [
      orbState,
      activeTab,
      timerRunning,
      interfaceMode,
      isMicrophoneActive,
      isAudioSpeaking,
      isCuriousActivity,
      recentTabChange,
      manualPreviewState,
    ]
  );

  // Natural blinking loop driven by active state's blinkIntervalMs
  useEffect(() => {
    if (reducedMotion || orbState === 'SLEEPING') {
      setIsBlinking(false);
      return;
    }

    let blinkTimeout: ReturnType<typeof setTimeout> | null = null;
    const interval = setInterval(() => {
      setIsBlinking(true);
      blinkTimeout = setTimeout(() => {
        setIsBlinking(false);
      }, 135);
    }, orbSpec.eyes.blinkIntervalMs);

    return () => {
      clearInterval(interval);
      if (blinkTimeout) clearTimeout(blinkTimeout);
    };
  }, [orbSpec.eyes.blinkIntervalMs, reducedMotion, orbState]);

  // Subtle idle eye drift & playful micro-spin loop
  useEffect(() => {
    if (reducedMotion || !playfulMovementEnabled || orbState === 'SLEEPING') {
      setIdleEyeDrift({ dx: 0, dy: 0 });
      setMicroSpinDeg(0);
      return;
    }

    const driftPoints = [
      { dx: -3.2, dy: -1.2 },
      { dx: 0, dy: 0 },
      { dx: 2.8, dy: -0.8 },
      { dx: -1.8, dy: 1.1 },
      { dx: 0, dy: 0 },
    ];
    let step = 0;

    const timer = setInterval(() => {
      step = (step + 1) % driftPoints.length;
      setIdleEyeDrift(driftPoints[step]);
      if (
        orbState === 'PLAYFUL' ||
        orbState === 'CURIOUS' ||
        (orbState === 'IDLE' && step === 2)
      ) {
        setMicroSpinDeg(
          step % 2 === 0
            ? orbSpec.rotationAmplitudeDeg
            : -orbSpec.rotationAmplitudeDeg
        );
      } else {
        setMicroSpinDeg(0);
      }
    }, 2200);

    return () => clearInterval(timer);
  }, [reducedMotion, playfulMovementEnabled, orbState, orbSpec.rotationAmplitudeDeg]);

  // Inactivity timer for transitioning to SLEEPING state after 60s
  useEffect(() => {
    if (controlledState !== undefined) return;
    const timer = setInterval(() => {
      setIdleSeconds((prev) => prev + 5);
    }, 5000);
    return () => clearInterval(timer);
  }, [controlledState]);

  const activeGazeSource = externalGazeOffset ?? gazeOffset;

  const effectiveGaze = useMemo(() => {
    const hasExplicitGaze =
      Math.hypot(activeGazeSource.dx, activeGazeSource.dy) > 0.2;
    const baseDx = hasExplicitGaze ? activeGazeSource.dx : idleEyeDrift.dx;
    const baseDy = hasExplicitGaze ? activeGazeSource.dy : idleEyeDrift.dy;
    return {
      dx: Math.max(-9, Math.min(9, baseDx * orbSpec.eyes.gazeTrackingMultiplier)),
      dy: Math.max(-7, Math.min(7, baseDy * orbSpec.eyes.gazeTrackingMultiplier)),
    };
  }, [
    activeGazeSource.dx,
    activeGazeSource.dy,
    idleEyeDrift.dx,
    idleEyeDrift.dy,
    orbSpec.eyes.gazeTrackingMultiplier,
  ]);

  const speakingPulse =
    orbState === 'SPEAKING'
      ? Math.max(0.15, Math.min(1, speechAmplitude || 0.65))
      : 0;

  const updateGazeTowardPoint = useCallback(
    (orbCenterX: number, orbCenterY: number, targetX: number, targetY: number) => {
      setIdleSeconds(0);
      const offset = computeOrbEyeGazeOffset({
        orbCenterX,
        orbCenterY,
        targetX,
        targetY,
        maxOffsetPx: 6.5,
      });
      setGazeOffset(offset);
    },
    []
  );

  const triggerPlayfulBounce = useCallback(() => {
    setIdleSeconds(0);
    if (!playfulMovementEnabled) return;
    setIsPlayfulBounceActive(true);
    setTimeout(() => {
      setIsPlayfulBounceActive(false);
    }, 1800);
  }, [playfulMovementEnabled]);

  const resetIdleTimer = useCallback(() => {
    setIdleSeconds(0);
  }, []);

  const setOrbState = useCallback((nextState: EdithOrbExpressionState | null) => {
    setIdleSeconds(0);
    setManualPreviewState(nextState);
  }, []);

  const resetToAutoState = useCallback(() => {
    setManualPreviewState(null);
  }, []);

  const getOrbStyle = useCallback(
    (
      overrides?: GetOrbStyleOverrides
    ): React.CSSProperties & EdithOrbCSSVariables => {
      const styleVars = buildOrbStyleVariables({
        state: overrides?.state ?? orbState,
        speechAmplitude: overrides?.speechAmplitude ?? speechAmplitude,
        isLongPressDragActive:
          overrides?.isLongPressDragActive ?? isLongPressDragActive,
        microSpinDeg: overrides?.microSpinDeg ?? microSpinDeg,
        pixelSize: overrides?.pixelSize ?? pixelSize,
        gazeOffset: overrides?.gazeOffset ?? effectiveGaze,
        isTransitioning: isTransitioningExpression,
      });
      return styleVars as React.CSSProperties & EdithOrbCSSVariables;
    },
    [
      orbState,
      speechAmplitude,
      isLongPressDragActive,
      microSpinDeg,
      pixelSize,
      effectiveGaze,
      isTransitioningExpression,
    ]
  );

  return {
    orbState,
    orbSpec,
    surroundingContextLabel,
    isTransitioningExpression,
    manualPreviewState,
    setOrbState,
    resetToAutoState,
    isBlinking,
    effectiveGaze,
    gazeOffset: activeGazeSource,
    updateGazeTowardPoint,
    triggerPlayfulBounce,
    resetIdleTimer,
    microSpinDeg,
    speakingPulse,
    getOrbStyle,
  };
}

