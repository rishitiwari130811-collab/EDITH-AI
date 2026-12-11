import { ViewTab, SyllabusTopic, Task } from '../types';
import { CoachingNoteKit } from './knowledgeCoreEngine';
import { CompanionState } from './edithCompanionEngine';

export const UPLOADED_ORB_IMAGE_REF =
  '/assets/aistudio/584abd7c757c6f89c4cfc83487cd749b_369df348.jpg';
export const UPLOADED_ORB_VIDEO_REF =
  '/assets/aistudio/VID_20261101_203531_201_eab82786.mp4';

/**
 * B. ANIMATION ENGINE — 11 Required States for the Temporary Orb Companion
 */
export type EdithOrbExpressionState =
  | 'IDLE'
  | 'PLAYFUL'
  | 'HAPPY'
  | 'LISTENING'
  | 'THINKING'
  | 'SPEAKING'
  | 'TEACHING'
  | 'CURIOUS'
  | 'CONFUSED'
  | 'ERROR'
  | 'SLEEPING';

export const ALL_ORB_EXPRESSION_STATES: EdithOrbExpressionState[] = [
  'IDLE',
  'PLAYFUL',
  'HAPPY',
  'LISTENING',
  'THINKING',
  'SPEAKING',
  'TEACHING',
  'CURIOUS',
  'CONFUSED',
  'ERROR',
  'SLEEPING',
];

export interface OrbEyeGeometrySpec {
  leftWidth: number;
  leftHeight: number;
  rightWidth: number;
  rightHeight: number;
  borderRadius: number;
  leftTiltDeg: number;
  rightTiltDeg: number;
  verticalOffsetPx: number;
  horizontalSpacingPx: number;
  archMode: 'capsule' | 'happy_arc' | 'sleeping_closed' | 'squint';
  blinkIntervalMs: number;
  gazeTrackingMultiplier: number;
}

export interface OrbStateVisualSpec {
  state: EdithOrbExpressionState;
  label: string;
  subtitle: string;
  bodyGradient: {
    topLeftElectricBlue: string;
    midIndigoViolet: string;
    deepPurpleCore: string;
    bottomRightMagentaGlow: string;
  };
  rimColors: {
    outerViolet: string;
    outerCyan: string;
    rimOpacity: number;
  };
  brightness: number;
  scale: number;
  floatAmplitudePx: number;
  floatPeriodSec: number;
  rotationAmplitudeDeg: number;
  glowIntensity: number;
  rippleWavesCount: number;
  particleCount: number;
  eyes: OrbEyeGeometrySpec;
}

/**
 * Distinguishable visual, eye-expression, colour, brightness, scale, movement, and glow specs
 * for each of the 11 required states, faithful to the uploaded purple-blue orb image & video.
 */
export const ORB_STATE_VISUAL_SPECS: Record<EdithOrbExpressionState, OrbStateVisualSpec> = {
  IDLE: {
    state: 'IDLE',
    label: 'Idle · Auto',
    subtitle: 'Synced automatically with your surroundings',
    bodyGradient: {
      topLeftElectricBlue: '#38BDF8',
      midIndigoViolet: '#0284C7',
      deepPurpleCore: '#070B14',
      bottomRightMagentaGlow: '#0D9488',
    },
    rimColors: {
      outerViolet: '#7DD3FC',
      outerCyan: '#2DD4BF',
      rimOpacity: 0.72,
    },
    brightness: 1.0,
    scale: 1.0,
    floatAmplitudePx: 4,
    floatPeriodSec: 3.4,
    rotationAmplitudeDeg: 2.5,
    glowIntensity: 0.25,
    rippleWavesCount: 1,
    particleCount: 0,
    eyes: {
      leftWidth: 9.5,
      leftHeight: 23,
      rightWidth: 9.5,
      rightHeight: 23,
      borderRadius: 5,
      leftTiltDeg: 0,
      rightTiltDeg: 0,
      verticalOffsetPx: -2,
      horizontalSpacingPx: 18,
      archMode: 'capsule',
      blinkIntervalMs: 3600,
      gazeTrackingMultiplier: 1.0,
    },
  },
  PLAYFUL: {
    state: 'PLAYFUL',
    label: 'Playful · Active',
    subtitle: 'Tracking your interactions in 3D',
    bodyGradient: {
      topLeftElectricBlue: '#2DD4BF',
      midIndigoViolet: '#0EA5E9',
      deepPurpleCore: '#070B14',
      bottomRightMagentaGlow: '#10B981',
    },
    rimColors: {
      outerViolet: '#99F6E4',
      outerCyan: '#38BDF8',
      rimOpacity: 0.78,
    },
    brightness: 1.02,
    scale: 1.04,
    floatAmplitudePx: 6,
    floatPeriodSec: 2.0,
    rotationAmplitudeDeg: 8,
    glowIntensity: 0.3,
    rippleWavesCount: 1,
    particleCount: 0,
    eyes: {
      leftWidth: 10,
      leftHeight: 24,
      rightWidth: 10,
      rightHeight: 21,
      borderRadius: 5,
      leftTiltDeg: -4,
      rightTiltDeg: 4,
      verticalOffsetPx: -3,
      horizontalSpacingPx: 18,
      archMode: 'capsule',
      blinkIntervalMs: 2500,
      gazeTrackingMultiplier: 1.3,
    },
  },
  HAPPY: {
    state: 'HAPPY',
    label: 'Happy · Encouraging',
    subtitle: 'Great progress on your study milestones',
    bodyGradient: {
      topLeftElectricBlue: '#34D399',
      midIndigoViolet: '#059669',
      deepPurpleCore: '#06101E',
      bottomRightMagentaGlow: '#0EA5E9',
    },
    rimColors: {
      outerViolet: '#A7F3D0',
      outerCyan: '#38BDF8',
      rimOpacity: 0.8,
    },
    brightness: 1.03,
    scale: 1.04,
    floatAmplitudePx: 5,
    floatPeriodSec: 2.2,
    rotationAmplitudeDeg: 5,
    glowIntensity: 0.32,
    rippleWavesCount: 1,
    particleCount: 0,
    eyes: {
      leftWidth: 13,
      leftHeight: 13,
      rightWidth: 13,
      rightHeight: 13,
      borderRadius: 7,
      leftTiltDeg: 0,
      rightTiltDeg: 0,
      verticalOffsetPx: -2,
      horizontalSpacingPx: 19,
      archMode: 'happy_arc',
      blinkIntervalMs: 4200,
      gazeTrackingMultiplier: 0.7,
    },
  },
  LISTENING: {
    state: 'LISTENING',
    label: 'Listening · Mic Active',
    subtitle: 'Microphone is active — listening closely',
    bodyGradient: {
      topLeftElectricBlue: '#22D3EE',
      midIndigoViolet: '#0284C7',
      deepPurpleCore: '#06101F',
      bottomRightMagentaGlow: '#14B8A6',
    },
    rimColors: {
      outerViolet: '#A5F3FC',
      outerCyan: '#2DD4BF',
      rimOpacity: 0.85,
    },
    brightness: 1.04,
    scale: 1.05,
    floatAmplitudePx: 3,
    floatPeriodSec: 1.6,
    rotationAmplitudeDeg: 2,
    glowIntensity: 0.38,
    rippleWavesCount: 2,
    particleCount: 0,
    eyes: {
      leftWidth: 10.5,
      leftHeight: 26,
      rightWidth: 10.5,
      rightHeight: 26,
      borderRadius: 5.5,
      leftTiltDeg: 0,
      rightTiltDeg: 0,
      verticalOffsetPx: -2,
      horizontalSpacingPx: 19,
      archMode: 'capsule',
      blinkIntervalMs: 5000,
      gazeTrackingMultiplier: 0.5,
    },
  },
  THINKING: {
    state: 'THINKING',
    label: 'Thinking · Analyzing',
    subtitle: 'Processing your question and NDA study context',
    bodyGradient: {
      topLeftElectricBlue: '#60A5FA',
      midIndigoViolet: '#2563EB',
      deepPurpleCore: '#070B16',
      bottomRightMagentaGlow: '#0284C7',
    },
    rimColors: {
      outerViolet: '#93C5FD',
      outerCyan: '#38BDF8',
      rimOpacity: 0.75,
    },
    brightness: 1.0,
    scale: 0.98,
    floatAmplitudePx: 4,
    floatPeriodSec: 2.1,
    rotationAmplitudeDeg: 6,
    glowIntensity: 0.28,
    rippleWavesCount: 1,
    particleCount: 0,
    eyes: {
      leftWidth: 9.5,
      leftHeight: 19,
      rightWidth: 9.5,
      rightHeight: 24,
      borderRadius: 5,
      leftTiltDeg: -5,
      rightTiltDeg: -5,
      verticalOffsetPx: -5,
      horizontalSpacingPx: 17,
      archMode: 'capsule',
      blinkIntervalMs: 2800,
      gazeTrackingMultiplier: 0.45,
    },
  },
  SPEAKING: {
    state: 'SPEAKING',
    label: 'Speaking · Audio Sync',
    subtitle: 'Speaking aloud with real-time audio pulse',
    bodyGradient: {
      topLeftElectricBlue: '#38BDF8',
      midIndigoViolet: '#0369A1',
      deepPurpleCore: '#070C18',
      bottomRightMagentaGlow: '#14B8A6',
    },
    rimColors: {
      outerViolet: '#BAE6FD',
      outerCyan: '#2DD4BF',
      rimOpacity: 0.85,
    },
    brightness: 1.05,
    scale: 1.05,
    floatAmplitudePx: 5,
    floatPeriodSec: 1.6,
    rotationAmplitudeDeg: 3,
    glowIntensity: 0.36,
    rippleWavesCount: 2,
    particleCount: 0,
    eyes: {
      leftWidth: 10,
      leftHeight: 25,
      rightWidth: 10,
      rightHeight: 25,
      borderRadius: 5,
      leftTiltDeg: 0,
      rightTiltDeg: 0,
      verticalOffsetPx: -2,
      horizontalSpacingPx: 19,
      archMode: 'capsule',
      blinkIntervalMs: 3200,
      gazeTrackingMultiplier: 0.8,
    },
  },
  TEACHING: {
    state: 'TEACHING',
    label: 'Teaching · Mentor Mode',
    subtitle: 'Guiding you step-by-step through concepts',
    bodyGradient: {
      topLeftElectricBlue: '#2DD4BF',
      midIndigoViolet: '#0284C7',
      deepPurpleCore: '#070C18',
      bottomRightMagentaGlow: '#0EA5E9',
    },
    rimColors: {
      outerViolet: '#99F6E4',
      outerCyan: '#38BDF8',
      rimOpacity: 0.8,
    },
    brightness: 1.02,
    scale: 1.02,
    floatAmplitudePx: 4,
    floatPeriodSec: 2.6,
    rotationAmplitudeDeg: 3,
    glowIntensity: 0.28,
    rippleWavesCount: 1,
    particleCount: 0,
    eyes: {
      leftWidth: 10,
      leftHeight: 24,
      rightWidth: 10,
      rightHeight: 24,
      borderRadius: 5,
      leftTiltDeg: 2,
      rightTiltDeg: -2,
      verticalOffsetPx: -2,
      horizontalSpacingPx: 18,
      archMode: 'capsule',
      blinkIntervalMs: 3400,
      gazeTrackingMultiplier: 1.1,
    },
  },
  CURIOUS: {
    state: 'CURIOUS',
    label: 'Curious · Attentive',
    subtitle: 'Observing your current workspace',
    bodyGradient: {
      topLeftElectricBlue: '#38BDF8',
      midIndigoViolet: '#0369A1',
      deepPurpleCore: '#070B14',
      bottomRightMagentaGlow: '#0D9488',
    },
    rimColors: {
      outerViolet: '#BAE6FD',
      outerCyan: '#2DD4BF',
      rimOpacity: 0.78,
    },
    brightness: 1.02,
    scale: 1.02,
    floatAmplitudePx: 5,
    floatPeriodSec: 2.5,
    rotationAmplitudeDeg: 7,
    glowIntensity: 0.27,
    rippleWavesCount: 1,
    particleCount: 0,
    eyes: {
      leftWidth: 11,
      leftHeight: 26,
      rightWidth: 9,
      rightHeight: 19,
      borderRadius: 5,
      leftTiltDeg: -4,
      rightTiltDeg: -4,
      verticalOffsetPx: -3,
      horizontalSpacingPx: 18,
      archMode: 'capsule',
      blinkIntervalMs: 3100,
      gazeTrackingMultiplier: 1.35,
    },
  },
  CONFUSED: {
    state: 'CONFUSED',
    label: 'Review · Let’s Check',
    subtitle: 'Let us break that step down together',
    bodyGradient: {
      topLeftElectricBlue: '#FBBF24',
      midIndigoViolet: '#D97706',
      deepPurpleCore: '#090D16',
      bottomRightMagentaGlow: '#0284C7',
    },
    rimColors: {
      outerViolet: '#FDE68A',
      outerCyan: '#38BDF8',
      rimOpacity: 0.75,
    },
    brightness: 0.98,
    scale: 0.97,
    floatAmplitudePx: 3,
    floatPeriodSec: 2.9,
    rotationAmplitudeDeg: 9,
    glowIntensity: 0.24,
    rippleWavesCount: 1,
    particleCount: 0,
    eyes: {
      leftWidth: 9.5,
      leftHeight: 17,
      rightWidth: 9.5,
      rightHeight: 24,
      borderRadius: 4.5,
      leftTiltDeg: 9,
      rightTiltDeg: -7,
      verticalOffsetPx: -1,
      horizontalSpacingPx: 18,
      archMode: 'squint',
      blinkIntervalMs: 2600,
      gazeTrackingMultiplier: 0.9,
    },
  },
  ERROR: {
    state: 'ERROR',
    label: 'Alert · Needs Attention',
    subtitle: 'Action blocked or connection interrupted',
    bodyGradient: {
      topLeftElectricBlue: '#FB7185',
      midIndigoViolet: '#E11D48',
      deepPurpleCore: '#090B14',
      bottomRightMagentaGlow: '#BE123C',
    },
    rimColors: {
      outerViolet: '#FDA4AF',
      outerCyan: '#FB7185',
      rimOpacity: 0.82,
    },
    brightness: 1.0,
    scale: 0.99,
    floatAmplitudePx: 3,
    floatPeriodSec: 1.5,
    rotationAmplitudeDeg: 4,
    glowIntensity: 0.32,
    rippleWavesCount: 1,
    particleCount: 0,
    eyes: {
      leftWidth: 9.5,
      leftHeight: 15,
      rightWidth: 9.5,
      rightHeight: 15,
      borderRadius: 4,
      leftTiltDeg: 12,
      rightTiltDeg: -12,
      verticalOffsetPx: 0,
      horizontalSpacingPx: 18,
      archMode: 'squint',
      blinkIntervalMs: 2200,
      gazeTrackingMultiplier: 0.5,
    },
  },
  SLEEPING: {
    state: 'SLEEPING',
    label: 'Sleeping · Standby',
    subtitle: 'Resting quietly in low-power mode',
    bodyGradient: {
      topLeftElectricBlue: '#475569',
      midIndigoViolet: '#1E293B',
      deepPurpleCore: '#050811',
      bottomRightMagentaGlow: '#0F172A',
    },
    rimColors: {
      outerViolet: '#64748B',
      outerCyan: '#38BDF8',
      rimOpacity: 0.42,
    },
    brightness: 0.85,
    scale: 0.95,
    floatAmplitudePx: 2,
    floatPeriodSec: 4.8,
    rotationAmplitudeDeg: 1,
    glowIntensity: 0.14,
    rippleWavesCount: 0,
    particleCount: 0,
    eyes: {
      leftWidth: 11,
      leftHeight: 3.5,
      rightWidth: 11,
      rightHeight: 3.5,
      borderRadius: 2.5,
      leftTiltDeg: 0,
      rightTiltDeg: 0,
      verticalOffsetPx: 2,
      horizontalSpacingPx: 18,
      archMode: 'sleeping_closed',
      blinkIntervalMs: 99999,
      gazeTrackingMultiplier: 0,
    },
  },
};

export interface SurroundingContextSummary {
  state: EdithOrbExpressionState;
  surroundingLabel: string;
  isAutoSynced: boolean;
}

/**
 * Resolves a human-readable description of what surrounding context the orb is reacting to.
 */
export function describeOrbSurroundingContext(params: {
  orbState: EdithOrbExpressionState;
  activeTab?: ViewTab | string;
  timerRunning?: boolean;
  interfaceMode?: 'companion' | 'conversation' | 'teaching';
  isMicrophoneActive?: boolean;
  isAudioSpeaking?: boolean;
  isCuriousActivity?: boolean;
  recentTabChange?: boolean;
  manualPreviewState?: EdithOrbExpressionState | null;
}): string {
  const {
    orbState,
    activeTab = 'command',
    timerRunning = false,
    interfaceMode = 'companion',
    isMicrophoneActive = false,
    isAudioSpeaking = false,
    isCuriousActivity = false,
    recentTabChange = false,
    manualPreviewState = null,
  } = params;

  if (manualPreviewState) {
    return `Previewing ${ORB_STATE_VISUAL_SPECS[manualPreviewState].label}`;
  }
  if (orbState === 'LISTENING' && isMicrophoneActive) {
    return 'Listening to live microphone';
  }
  if (orbState === 'SPEAKING' && isAudioSpeaking) {
    return 'Speaking aloud with audio sync';
  }
  if (timerRunning) {
    return 'Synced with active Focus Sprint';
  }
  if (interfaceMode === 'teaching') {
    return 'Synced with Mentor Teaching Mode';
  }
  if (isCuriousActivity) {
    return 'Reacting to your live input';
  }
  if (recentTabChange) {
    return `Attuning to ${String(activeTab).replace(/_/g, ' ')}`;
  }

  switch (activeTab) {
    case 'ai_academy':
    case 'edith_academy':
    case 'academy':
    case 'official_hq':
      return 'Synced with AI Academy';
    case 'practice_lab':
    case 'practice':
      return 'Synced with Practice Lab';
    case 'mistake_vault':
    case 'revision_vault':
      return 'Scanning Mistake Vault';
    case 'study_planner':
    case 'planner':
      return 'Synced with Study Planner';
    case 'fitness_tracker':
    case 'operation_apex':
    case 'operation_iron_mind':
    case 'op_run':
    case 'op_apex':
      return 'Synced with Tactical Ops';
    case 'creative_studio':
      return 'Synced with Creative Studio';
    case 'analytics':
      return 'Reviewing Performance Telemetry';
    default:
      return 'Auto-synced with surroundings';
  }
}

/**
 * Resolves the orb creature's expression state from actual application state & surroundings.
 * STRICT RULE: Never pretend EDITH is LISTENING or SPEAKING when microphone/audio is not active.
 */
export function resolveCreatureOrbState(params: {
  companionState: CompanionState;
  isMicrophoneActive: boolean;
  isAudioSpeaking: boolean;
  interfaceMode: 'companion' | 'conversation' | 'teaching';
  manualPreviewState?: EdithOrbExpressionState | null;
  recentQuizOutcome?: 'correct' | 'wrong' | null;
  isCuriousActivity?: boolean;
  isPlayfulBounceActive?: boolean;
  playfulMovementEnabled?: boolean;
  idleSeconds?: number;
  activeTab?: ViewTab | string;
  timerRunning?: boolean;
  recentTabChange?: boolean;
  ambientMoodShift?: EdithOrbExpressionState | null;
}): EdithOrbExpressionState {
  const {
    companionState,
    isMicrophoneActive,
    isAudioSpeaking,
    interfaceMode,
    manualPreviewState = null,
    recentQuizOutcome = null,
    isCuriousActivity = false,
    isPlayfulBounceActive = false,
    playfulMovementEnabled = true,
    idleSeconds = 0,
    activeTab,
    timerRunning = false,
    recentTabChange = false,
    ambientMoodShift = null,
  } = params;

  // 1. Real system states take top priority and require actual active sensors/pipelines
  if (companionState === 'ERROR') {
    return 'ERROR';
  }
  if (companionState === 'LISTENING' && isMicrophoneActive) {
    return 'LISTENING';
  }
  if (companionState === 'THINKING') {
    return 'THINKING';
  }
  if (companionState === 'SPEAKING' && isAudioSpeaking) {
    return 'SPEAKING';
  }

  // 2. If user selected a preview state in the Expression switcher
  if (manualPreviewState) {
    return manualPreviewState;
  }

  // 3. Quiz evaluation feedback
  if (recentQuizOutcome === 'correct') {
    return 'HAPPY';
  }
  if (recentQuizOutcome === 'wrong') {
    return 'CONFUSED';
  }

  // 4. Active Teaching Workspace
  if (interfaceMode === 'teaching') {
    return 'TEACHING';
  }

  // 5. Curious state when searching notes, typing, or right after switching surroundings
  if (isCuriousActivity || recentTabChange) {
    return 'CURIOUS';
  }

  // 6. Playful state when playful movement is enabled and user recently interacted/tapped
  if (playfulMovementEnabled && isPlayfulBounceActive) {
    return 'PLAYFUL';
  }

  // 7. Automatic surrounding-based state adaptation (Timer & Active Officer OS Section)
  if (timerRunning) {
    return 'THINKING';
  }

  if (
    activeTab === 'ai_academy' ||
    activeTab === 'edith_academy' ||
    activeTab === 'academy' ||
    activeTab === 'official_hq'
  ) {
    return 'TEACHING';
  }
  if (activeTab === 'practice_lab' || activeTab === 'practice') {
    return 'THINKING';
  }
  if (
    activeTab === 'mistake_vault' ||
    activeTab === 'revision_vault' ||
    activeTab === 'study_planner' ||
    activeTab === 'planner'
  ) {
    return 'CURIOUS';
  }
  if (
    activeTab === 'analytics' ||
    activeTab === 'fitness_tracker' ||
    activeTab === 'operation_apex' ||
    activeTab === 'operation_iron_mind' ||
    activeTab === 'op_run' ||
    activeTab === 'op_apex'
  ) {
    return 'HAPPY';
  }
  if (activeTab === 'creative_studio') {
    return 'PLAYFUL';
  }

  // 8. Sleeping state after extended inactivity
  if (idleSeconds >= 60) {
    return 'SLEEPING';
  }

  // 9. Subtle ambient surrounding mood shift when gently observing
  if (ambientMoodShift && playfulMovementEnabled) {
    return ambientMoodShift;
  }

  return 'IDLE';
}

export interface EdithOrbCSSVariables {
  '--orb-color-primary': string;
  '--orb-color-secondary': string;
  '--orb-color-core': string;
  '--orb-color-glow': string;
  '--orb-rim-violet': string;
  '--orb-rim-cyan': string;
  '--orb-rim-opacity': string;
  '--orb-scale': string;
  '--orb-brightness': string;
  '--orb-glow-intensity': string;
  '--orb-float-amplitude': string;
  '--orb-float-period': string;
  '--orb-rotation-deg': string;
  '--orb-tilt-x': string;
  '--orb-tilt-y': string;
  '--orb-depth-z': string;
  '--orb-transition-ms': string;
  width?: number;
  height?: number;
  transform: string;
  filter: string;
}

export interface OrbStyleOptions {
  state: EdithOrbExpressionState;
  speechAmplitude?: number;
  isLongPressDragActive?: boolean;
  microSpinDeg?: number;
  pixelSize?: number;
  gazeOffset?: { dx: number; dy: number };
  isTransitioning?: boolean;
}

/**
 * Pure helper that maps an EDITH orb state (IDLE, THINKING, SPEAKING, etc.)
 * and live runtime modifiers to CSS custom properties for color, scale,
 * 3D perspective tilt, brightness, and glow intensity.
 */
export function buildOrbStyleVariables(options: OrbStyleOptions): EdithOrbCSSVariables {
  const {
    state,
    speechAmplitude = 0,
    isLongPressDragActive = false,
    microSpinDeg = 0,
    pixelSize,
    gazeOffset = { dx: 0, dy: 0 },
    isTransitioning = false,
  } = options;

  const spec = ORB_STATE_VISUAL_SPECS[state] || ORB_STATE_VISUAL_SPECS.IDLE;
  const speakingPulse =
    state === 'SPEAKING' ? Math.max(0.15, Math.min(1, speechAmplitude || 0.65)) : 0;

  const transitionPop = isTransitioning ? 1.04 : 1;

  const effectiveScale = Number(
    (
      spec.scale *
      transitionPop *
      (isLongPressDragActive ? 1.1 : 1) *
      (1 + speakingPulse * 0.05)
    ).toFixed(3)
  );

  const effectiveGlowIntensity = Number(
    Math.min(1.2, spec.glowIntensity + speakingPulse * 0.12).toFixed(3)
  );

  // Compute 3D perspective tilt angles from gaze/pointer offset and active expression
  const stateBaseTiltX =
    state === 'THINKING'
      ? 8
      : state === 'CURIOUS'
      ? -6
      : state === 'SLEEPING'
      ? -10
      : state === 'HAPPY'
      ? 5
      : 0;
  const stateBaseTiltY =
    state === 'CURIOUS'
      ? 10
      : state === 'CONFUSED'
      ? -11
      : state === 'PLAYFUL'
      ? 8
      : 0;

  const tiltXDeg = Number(
    Math.max(-22, Math.min(22, -gazeOffset.dy * 2.1 + stateBaseTiltX)).toFixed(2)
  );
  const tiltYDeg = Number(
    Math.max(-24, Math.min(24, gazeOffset.dx * 2.4 + stateBaseTiltY)).toFixed(2)
  );
  const depthZPx = isLongPressDragActive ? 18 : isTransitioning ? 12 : 6;

  const styleVars: EdithOrbCSSVariables = {
    '--orb-color-primary': spec.bodyGradient.topLeftElectricBlue,
    '--orb-color-secondary': spec.bodyGradient.midIndigoViolet,
    '--orb-color-core': spec.bodyGradient.deepPurpleCore,
    '--orb-color-glow': spec.bodyGradient.bottomRightMagentaGlow,
    '--orb-rim-violet': spec.rimColors.outerViolet,
    '--orb-rim-cyan': spec.rimColors.outerCyan,
    '--orb-rim-opacity': String(spec.rimColors.rimOpacity),
    '--orb-scale': String(effectiveScale),
    '--orb-brightness': String(spec.brightness),
    '--orb-glow-intensity': String(effectiveGlowIntensity),
    '--orb-float-amplitude': `${spec.floatAmplitudePx}px`,
    '--orb-float-period': `${spec.floatPeriodSec}s`,
    '--orb-rotation-deg': `${microSpinDeg}deg`,
    '--orb-tilt-x': `${tiltXDeg}deg`,
    '--orb-tilt-y': `${tiltYDeg}deg`,
    '--orb-depth-z': `${depthZPx}px`,
    '--orb-transition-ms': '520ms',
    transform: `perspective(560px) rotateX(var(--orb-tilt-x, ${tiltXDeg}deg)) rotateY(var(--orb-tilt-y, ${tiltYDeg}deg)) scale(var(--orb-scale, ${effectiveScale})) rotate(var(--orb-rotation-deg, ${microSpinDeg}deg))`,
    filter: `brightness(var(--orb-brightness, ${spec.brightness}))`,
  };

  if (typeof pixelSize === 'number') {
    styleVars.width = pixelSize;
    styleVars.height = pixelSize;
  }

  return styleVars;
}

/**
 * Computes smooth 2D gaze offset (dx, dy) for the orb's two white eyes
 * looking toward a tapped or hovered screen position.
 */
export function computeOrbEyeGazeOffset(params: {
  orbCenterX: number;
  orbCenterY: number;
  targetX: number;
  targetY: number;
  maxOffsetPx?: number;
  multiplier?: number;
}): { dx: number; dy: number } {
  const {
    orbCenterX,
    orbCenterY,
    targetX,
    targetY,
    maxOffsetPx = 6.5,
    multiplier = 1.0,
  } = params;

  const rawDx = targetX - orbCenterX;
  const rawDy = targetY - orbCenterY;
  const dist = Math.hypot(rawDx, rawDy);
  if (dist < 1 || multiplier <= 0) {
    return { dx: 0, dy: 0 };
  }

  const normalizedFactor = Math.min(1, dist / 260) * maxOffsetPx * multiplier;
  return {
    dx: Number(((rawDx / dist) * normalizedFactor).toFixed(2)),
    dy: Number(((rawDy / dist) * normalizedFactor * 0.78).toFixed(2)),
  };
}

/**
 * Searches across uploaded CoachingNoteKits and NDA SyllabusTopics for "Search my notes"
 */
export interface NoteSearchMatch {
  id: string;
  sourceType: 'coaching_note' | 'syllabus_topic';
  title: string;
  subject: string;
  snippet: string;
  targetKitId?: string;
  targetTopicId?: string;
}

export function searchUserNotesAndSyllabus(params: {
  query: string;
  coachingKits: CoachingNoteKit[];
  syllabus: SyllabusTopic[];
}): NoteSearchMatch[] {
  const q = params.query.trim().toLowerCase();
  const results: NoteSearchMatch[] = [];

  for (const kit of params.coachingKits) {
    const haystack = [
      kit.title,
      kit.classification.subject,
      kit.classification.chapter,
      ...kit.classification.subtopics,
      kit.layerA.rawCombinedText,
      ...(kit.layerB.teacherTerminologyPreserved || []),
    ]
      .join(' ')
      .toLowerCase();

    if (!q || haystack.includes(q)) {
      results.push({
        id: `kit-${kit.id}`,
        sourceType: 'coaching_note',
        title: `${kit.classification.chapter || kit.title}`,
        subject: kit.classification.subject,
        snippet:
          kit.layerB.sections[0]?.content.slice(0, 120) ||
          kit.layerA.rawCombinedText.slice(0, 120),
        targetKitId: kit.id,
      });
    }
  }

  for (const topic of params.syllabus) {
    const haystack = [
      topic.title,
      topic.subject,
      topic.commercePrerequisite || '',
      ...topic.keyConcepts,
    ]
      .join(' ')
      .toLowerCase();

    if (!q || haystack.includes(q)) {
      results.push({
        id: `topic-${topic.id}`,
        sourceType: 'syllabus_topic',
        title: topic.title,
        subject: topic.subject,
        snippet: `Key Concepts: ${topic.keyConcepts.join(', ')} · Accuracy: ${topic.accuracy}%`,
        targetTopicId: topic.id,
      });
    }
  }

  return results.slice(0, 8);
}

/**
 * F. TOUCH-TO-ACTION COMMAND CENTER REGISTRY
 * Every action has:
 * - actionId
 * - label
 * - description
 * - requiredAndroidPermission
 * - inputValidation
 * - executionMethod
 * - confirmationRules
 * - execute() returning structured success/failure result
 */
export type TouchActionId =
  | 'ask_edith'
  | 'teach_me'
  | 'open_application'
  | 'set_timer'
  | 'create_reminder'
  | 'open_notes'
  | 'search_my_notes'
  | 'open_phone_settings'
  | 'start_voice_interaction';

export interface TouchActionExecutionResult {
  actionId: TouchActionId;
  success: boolean;
  message: string;
  targetOrbState: EdithOrbExpressionState;
  data?: Record<string, any>;
}

export interface TouchActionRegistryEntry {
  actionId: TouchActionId;
  label: string;
  shortLabel: string;
  description: string;
  requiredAndroidPermission: string;
  executionMethod: string;
  confirmationRules: 'immediate' | 'requires_input' | 'requires_mic_permission';
  validateInput: (payload?: Record<string, any>) => { valid: boolean; error?: string };
}

export const EDITH_TOUCH_ACTION_REGISTRY: Record<TouchActionId, TouchActionRegistryEntry> = {
  ask_edith: {
    actionId: 'ask_edith',
    label: 'Ask EDITH',
    shortLabel: 'Ask EDITH',
    description: 'Open conversation composer or send a question directly to the EDITH AI engine.',
    requiredAndroidPermission: 'android.permission.INTERNET',
    executionMethod: 'OfficerContext.addMessageToCurrentConversation + streamEdithResponse(/api/edith/stream)',
    confirmationRules: 'immediate',
    validateInput: (payload) => {
      if (payload?.prompt !== undefined && String(payload.prompt).trim().length === 0) {
        return { valid: false, error: 'Question text cannot be empty.' };
      }
      return { valid: true };
    },
  },
  teach_me: {
    actionId: 'teach_me',
    label: 'Teach me',
    shortLabel: 'Teach me',
    description: 'Enter TEACHING orb state, open the Teaching workspace, and teach any topic (e.g. Logarithms) from the basics.',
    requiredAndroidPermission: 'None (Internal Learning Engine)',
    executionMethod: 'buildStructuredTeachingLesson + setInterfaceMode("teaching")',
    confirmationRules: 'immediate',
    validateInput: () => ({ valid: true }),
  },
  open_application: {
    actionId: 'open_application',
    label: 'Open application',
    shortLabel: 'Open app',
    description: 'Launch a supported Android application (YouTube, Calendar, WhatsApp) or Officer OS section.',
    requiredAndroidPermission: 'android.permission.QUERY_ALL_PACKAGES / <queries>',
    executionMethod: 'EDITH_TOOL_REGISTRY.open_application.execute()',
    confirmationRules: 'immediate',
    validateInput: (payload) => {
      const appName = String(payload?.appName || 'YouTube').trim();
      if (!appName) return { valid: false, error: 'Target application name is required.' };
      return { valid: true };
    },
  },
  set_timer: {
    actionId: 'set_timer',
    label: 'Set timer',
    shortLabel: 'Set timer',
    description: 'Start a real countdown focus timer in Officer OS (default 25m NDA Sprint).',
    requiredAndroidPermission: 'com.android.alarm.permission.SET_ALARM / Internal Timer',
    executionMethod: 'OfficerContext.setTimerPreset + toggleTimer',
    confirmationRules: 'immediate',
    validateInput: (payload) => {
      const mins = Number(payload?.minutes ?? 25);
      if (!Number.isFinite(mins) || mins < 1 || mins > 240) {
        return { valid: false, error: 'Timer must be between 1 and 240 minutes.' };
      }
      return { valid: true };
    },
  },
  create_reminder: {
    actionId: 'create_reminder',
    label: 'Create reminder',
    shortLabel: 'Reminder',
    description: 'Add a high-priority study reminder task to the Officer OS Study Planner.',
    requiredAndroidPermission: 'android.permission.POST_NOTIFICATIONS',
    executionMethod: 'OfficerContext.addTask()',
    confirmationRules: 'immediate',
    validateInput: (payload) => {
      const title = String(payload?.title || 'Revise Logarithms & Trig Identities').trim();
      if (!title) return { valid: false, error: 'Reminder title is required.' };
      return { valid: true };
    },
  },
  open_notes: {
    actionId: 'open_notes',
    label: 'Open notes',
    shortLabel: 'Open notes',
    description: 'Navigate directly to the Study Library & Coaching Notes workspace or upload new notes.',
    requiredAndroidPermission: 'android.content.Intent.ACTION_OPEN_DOCUMENT',
    executionMethod: 'OfficerContext.setActiveTab("official_hq")',
    confirmationRules: 'immediate',
    validateInput: () => ({ valid: true }),
  },
  search_my_notes: {
    actionId: 'search_my_notes',
    label: 'Search my notes',
    shortLabel: 'Search notes',
    description: 'Search across uploaded CoachingNoteKits and NDA I 2027 syllabus chapters in real time.',
    requiredAndroidPermission: 'None (Local + Firestore Knowledge Core)',
    executionMethod: 'searchUserNotesAndSyllabus()',
    confirmationRules: 'immediate',
    validateInput: () => ({ valid: true }),
  },
  open_phone_settings: {
    actionId: 'open_phone_settings',
    label: 'Open supported phone settings',
    shortLabel: 'Phone settings',
    description: 'Dispatch Android Settings intent (android.settings.SETTINGS) or open Officer OS companion settings.',
    requiredAndroidPermission: 'android.settings.SETTINGS / ACTION_MANAGE_OVERLAY_PERMISSION',
    executionMethod: 'EDITH_TOOL_REGISTRY.open_application("settings")',
    confirmationRules: 'immediate',
    validateInput: () => ({ valid: true }),
  },
  start_voice_interaction: {
    actionId: 'start_voice_interaction',
    label: 'Start voice interaction',
    shortLabel: 'Voice mic',
    description: 'Explicitly activate microphone capture and speech recognition with real-time orb listening state.',
    requiredAndroidPermission: 'android.permission.RECORD_AUDIO',
    executionMethod: 'SpeechRecognition / MediaRecorder + /api/edith/transcribe',
    confirmationRules: 'requires_mic_permission',
    validateInput: () => ({ valid: true }),
  },
};
