import { EdithLifecycleState } from './edithEngine';

/**
 * Section 4: Explicit EDITH Voice State Machine
 * Driven strictly by real microphone, network, model, and audio-player events.
 */
export type EdithVoiceState =
  | 'IDLE'
  | 'REQUESTING_PERMISSION'
  | 'CONNECTING'
  | 'LISTENING'
  | 'TRANSCRIBING'
  | 'THINKING'
  | 'SPEAKING'
  | 'INTERRUPTED'
  | 'ERROR'
  | 'STOPPED';

export type EdithVoiceEvent =
  | { type: 'REQUEST_MIC' }
  | { type: 'CONNECT_SESSION' }
  | { type: 'MIC_READY' }
  | { type: 'MIC_PERMISSION_DENIED'; message?: string }
  | { type: 'START_TRANSCRIBING' }
  | { type: 'TRANSCRIPT_READY'; transcript: string }
  | { type: 'EMPTY_SPEECH' }
  | { type: 'START_THINKING' }
  | { type: 'START_SPEAKING' }
  | { type: 'FINISH_SPEAKING' }
  | { type: 'INTERRUPT' }
  | { type: 'VOICE_ERROR'; message?: string }
  | { type: 'STOP_SESSION' }
  | { type: 'RESET_IDLE' };

export type EdithVoiceLanguage = 'en-IN' | 'hi-IN' | 'en-US';

export interface EdithVoiceOption {
  id: 'Kore' | 'Zephyr' | 'Puck' | 'Fenrir';
  label: string;
  persona: string;
  langHint: string;
}

export const EDITH_VOICE_OPTIONS: EdithVoiceOption[] = [
  {
    id: 'Kore',
    label: 'Kore (EDITH Default)',
    persona: 'Calm, composed & confident',
    langHint: 'en-IN',
  },
  {
    id: 'Zephyr',
    label: 'Zephyr',
    persona: 'Warm, clear & articulate',
    langHint: 'en-US',
  },
  {
    id: 'Puck',
    label: 'Puck',
    persona: 'Crisp, fast & analytical',
    langHint: 'en-IN',
  },
  {
    id: 'Fenrir',
    label: 'Fenrir',
    persona: 'Deep, steady & tactical',
    langHint: 'en-US',
  },
];

export const EDITH_LANGUAGE_OPTIONS: Array<{
  id: EdithVoiceLanguage;
  label: string;
  shortLabel: string;
}> = [
  { id: 'en-IN', label: 'English / Hinglish (India)', shortLabel: 'EN / Hinglish' },
  { id: 'hi-IN', label: 'Hindi (हिन्दी)', shortLabel: 'Hindi (HI)' },
  { id: 'en-US', label: 'English (Global)', shortLabel: 'English (US)' },
];

export interface VoiceStateDescriptor {
  state: EdithVoiceState;
  title: string;
  subtitle: string;
  tone: 'neutral' | 'listening' | 'processing' | 'speaking' | 'warning' | 'error';
}

/**
 * Pure deterministic state machine transition for EDITH Voice Core
 */
export function transitionVoiceState(
  current: EdithVoiceState,
  event: EdithVoiceEvent
): EdithVoiceState {
  switch (event.type) {
    case 'REQUEST_MIC':
      return 'REQUESTING_PERMISSION';
    case 'CONNECT_SESSION':
      return 'CONNECTING';
    case 'MIC_READY':
      return 'LISTENING';
    case 'MIC_PERMISSION_DENIED':
      return 'ERROR';
    case 'START_TRANSCRIBING':
      if (current === 'LISTENING' || current === 'CONNECTING') {
        return 'TRANSCRIBING';
      }
      return current;
    case 'EMPTY_SPEECH':
      return 'ERROR';
    case 'TRANSCRIPT_READY':
      if (!event.transcript || !event.transcript.trim()) {
        return 'ERROR';
      }
      return 'THINKING';
    case 'START_THINKING':
      return 'THINKING';
    case 'START_SPEAKING':
      return 'SPEAKING';
    case 'FINISH_SPEAKING':
      if (current === 'SPEAKING' || current === 'INTERRUPTED') {
        return 'IDLE';
      }
      return current;
    case 'INTERRUPT':
      if (
        current === 'SPEAKING' ||
        current === 'THINKING' ||
        current === 'LISTENING' ||
        current === 'TRANSCRIBING'
      ) {
        return 'INTERRUPTED';
      }
      return current;
    case 'VOICE_ERROR':
      return 'ERROR';
    case 'STOP_SESSION':
      return 'STOPPED';
    case 'RESET_IDLE':
      return 'IDLE';
    default:
      return current;
  }
}

/**
 * Maps explicit EdithVoiceState + EdithLifecycleState into the unified visual state
 * consumed by EdithParticleOrbCanvas
 */
export function resolveOrbLifecycleState(
  voiceState: EdithVoiceState,
  chatLifecycleState: EdithLifecycleState
): EdithLifecycleState {
  switch (voiceState) {
    case 'REQUESTING_PERMISSION':
    case 'CONNECTING':
      return 'ACTIVATING';
    case 'LISTENING':
      return 'LISTENING';
    case 'TRANSCRIBING':
      return 'SUBMITTING';
    case 'THINKING':
      return chatLifecycleState === 'SEARCHING' ? 'SEARCHING' : 'THINKING';
    case 'SPEAKING':
      return 'SPEAKING';
    case 'ERROR':
      return 'ERROR';
    case 'INTERRUPTED':
    case 'STOPPED':
      return 'IDLE';
    case 'IDLE':
    default:
      return chatLifecycleState;
  }
}

/**
 * Human-readable status text for every voice state
 */
export function getVoiceStateDescriptor(
  state: EdithVoiceState,
  customError?: string | null
): VoiceStateDescriptor {
  switch (state) {
    case 'REQUESTING_PERMISSION':
      return {
        state,
        title: 'Requesting Microphone',
        subtitle: 'Allow microphone access in your browser to speak with EDITH.',
        tone: 'processing',
      };
    case 'CONNECTING':
      return {
        state,
        title: 'Connecting Audio Link',
        subtitle: 'Initializing low-latency voice stream...',
        tone: 'processing',
      };
    case 'LISTENING':
      return {
        state,
        title: 'Listening',
        subtitle: 'Speak naturally in English, Hindi, or Hinglish.',
        tone: 'listening',
      };
    case 'TRANSCRIBING':
      return {
        state,
        title: 'Transcribing Speech',
        subtitle: 'Converting captured audio into verified text...',
        tone: 'processing',
      };
    case 'THINKING':
      return {
        state,
        title: 'Thinking',
        subtitle: 'EDITH is synthesizing your response...',
        tone: 'processing',
      };
    case 'SPEAKING':
      return {
        state,
        title: 'Speaking',
        subtitle: 'Voice output active · Tap Stop or Mic to interrupt.',
        tone: 'speaking',
      };
    case 'INTERRUPTED':
      return {
        state,
        title: 'Interrupted',
        subtitle: 'Speech output stopped. Ready for your next command.',
        tone: 'warning',
      };
    case 'STOPPED':
      return {
        state,
        title: 'Voice Session Ended',
        subtitle: 'Microphone released. Tap the mic anytime to resume.',
        tone: 'neutral',
      };
    case 'ERROR':
      return {
        state,
        title: 'Voice Attention Required',
        subtitle:
          customError ||
          'Could not capture speech. Try again or type your message below.',
        tone: 'error',
      };
    case 'IDLE':
    default:
      return {
        state: 'IDLE',
        title: 'Ready',
        subtitle: 'Tap the microphone to talk to EDITH or type below.',
        tone: 'neutral',
      };
  }
}

/**
 * Section 8: Voice Personality Greeting Builder
 * Short natural spoken greeting when a voice conversation starts.
 */
export function getEdithVoiceSessionGreeting(options: {
  userName?: string | null;
  hasExistingUserMessages: boolean;
}): string {
  if (options.hasExistingUserMessages) {
    return 'EDITH here. Go ahead.';
  }
  const cleanName = (options.userName || '').trim();
  if (
    cleanName &&
    cleanName.toLowerCase() !== 'cadet' &&
    cleanName.toLowerCase() !== 'user'
  ) {
    return `Hello, ${cleanName}. EDITH here. I'm listening.`;
  }
  return "Hello. EDITH here. I'm listening.";
}

/**
 * Section 7: Natural Text-to-Speech Sanitizer
 * Strips fenced code blocks, decorative Markdown symbols, raw URLs, citations,
 * and LaTeX markup while converting headings and bullet lists into natural spoken sentences.
 */
export function sanitizeTextForSpeech(
  rawMarkdown: string,
  maxChars: number = 950
): string {
  if (!rawMarkdown || typeof rawMarkdown !== 'string') return '';

  let text = rawMarkdown;

  // 1. Replace fenced code blocks with a brief natural spoken cue
  text = text.replace(
    /```[\s\S]*?```/g,
    ' I have included the code implementation in the transcript. '
  );

  // 2. Remove markdown tables (lines starting and ending with pipes)
  text = text.replace(/^\s*\|.*\|\s*$/gm, ' ');

  // 3. Convert Markdown links [label](https://...) -> label
  text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '$1');

  // 4. Strip raw URLs and citation markers like [1], [2], [Source]
  text = text.replace(/https?:\/\/[^\s)]+/g, '');
  text = text.replace(/\[\d+\]/g, '');

  // 5. Convert common LaTeX expressions into natural spoken math
  text = text
    .replace(/\$\$([\s\S]*?)\$\$/g, ' $1 ')
    .replace(/\$([^$\n]+)\$/g, ' $1 ')
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '$1 over $2')
    .replace(/\\sqrt\{([^{}]+)\}/g, 'square root of $1')
    .replace(/\\theta/g, 'theta')
    .replace(/\\alpha/g, 'alpha')
    .replace(/\\beta/g, 'beta')
    .replace(/\\pi/g, 'pi')
    .replace(/\\times/g, ' times ')
    .replace(/\\cdot/g, ' times ')
    .replace(/\\pm/g, ' plus or minus ')
    .replace(/\\implies/g, ' implies ')
    .replace(/\\iff/g, ' if and only if ')
    .replace(/\\neq/g, ' is not equal to ')
    .replace(/\\geq/g, ' is greater than or equal to ')
    .replace(/\\leq/g, ' is less than or equal to ')
    .replace(/\^2\b/g, ' squared')
    .replace(/\^3\b/g, ' cubed')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[{}]/g, '');

  // 6. Convert Markdown headings into natural spoken pauses
  text = text.replace(/^\s*#{1,6}\s+(.+)$/gm, (_match, heading: string) => {
    const clean = heading.replace(/[*_`~]/g, '').trim();
    return /[.!?:]$/.test(clean) ? `${clean} ` : `${clean}. `;
  });

  // 7. Convert bullet points and numbered list prefixes into natural sentence cadence
  text = text.replace(/^\s*[-*•]\s+/gm, ' ');
  text = text.replace(/^\s*(\d+)\.\s+/gm, '$1: ');

  // 8. Strip remaining decorative Markdown characters and emojis that sound unnatural in TTS
  text = text
    .replace(/[*_`>|~#]/g, ' ')
    .replace(/⚠️|✅|❌|💡|📌|🔍/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text) return '';

  // 9. Truncate cleanly at a sentence boundary if exceeding maxChars
  if (text.length > maxChars) {
    const slice = text.slice(0, maxChars);
    const lastPeriod = Math.max(
      slice.lastIndexOf('. '),
      slice.lastIndexOf('? '),
      slice.lastIndexOf('! ')
    );
    if (lastPeriod > maxChars * 0.55) {
      return slice.slice(0, lastPeriod + 1).trim();
    }
    return `${slice.trim()}...`;
  }

  return text;
}

/**
 * Section 9: Audio-Reactive Envelope & Dual-Pulse Heartbeat Mathematics
 * Smooths raw RMS amplitude with attack/release and computes a dual-pulse
 * systolic/diastolic heartbeat envelope strictly when real audio is playing.
 */
export function smoothAudioLevel(
  previousLevel: number,
  targetLevel: number,
  attack: number = 0.38,
  release: number = 0.14
): number {
  const clampedTarget = Math.max(0, Math.min(1, Number.isFinite(targetLevel) ? targetLevel : 0));
  const clampedPrev = Math.max(0, Math.min(1, Number.isFinite(previousLevel) ? previousLevel : 0));
  const coeff = clampedTarget > clampedPrev ? attack : release;
  const next = clampedPrev + (clampedTarget - clampedPrev) * coeff;
  return next < 0.002 ? 0 : Math.min(1, next);
}

/**
 * Computes a natural dual-pulse heartbeat modulation (0..1) when EDITH is speaking.
 * Guaranteed to return 0 when isSpeaking is false, isMuted is true, or rawRms <= 0.002.
 */
export function computeSpeakingHeartbeatEnvelope(options: {
  isSpeaking: boolean;
  isMuted?: boolean;
  rmsAmplitude: number; // 0..1 from real AnalyserNode or active speech boundary envelope
  timeSec: number;
}): {
  heartbeatPulse: number;
  effectiveEnergy: number;
} {
  if (!options.isSpeaking || options.isMuted || options.rmsAmplitude <= 0.002) {
    return { heartbeatPulse: 0, effectiveEnergy: 0 };
  }

  const amp = Math.max(0, Math.min(1, options.rmsAmplitude));
  // 1.15 Hz (~69 BPM) calm, composed dual-pulse cycle
  const cyclePhase = (options.timeSec * 1.15) % 1;

  // Primary systolic peak around phase 0.14, secondary diastolic peak around phase 0.34
  const primaryDiff = (cyclePhase - 0.14) / 0.075;
  const secondaryDiff = (cyclePhase - 0.34) / 0.095;

  const systolic = Math.exp(-primaryDiff * primaryDiff);
  const diastolic = 0.62 * Math.exp(-secondaryDiff * secondaryDiff);
  const rawHeartbeat = Math.min(1, systolic + diastolic);

  // Modulate heartbeat intensity strictly by real audio amplitude
  const heartbeatPulse = rawHeartbeat * (0.35 + amp * 0.65);
  const effectiveEnergy = Math.min(1, amp * 0.65 + heartbeatPulse * 0.45);

  return {
    heartbeatPulse,
    effectiveEnergy,
  };
}
