import test from 'node:test';
import assert from 'node:assert/strict';
import {
  transitionVoiceState,
  resolveOrbLifecycleState,
  getVoiceStateDescriptor,
  getEdithVoiceSessionGreeting,
  sanitizeTextForSpeech,
  smoothAudioLevel,
  computeSpeakingHeartbeatEnvelope,
} from './edithVoiceEngine';

test('voice state machine transitions strictly on real events', () => {
  let state = transitionVoiceState('IDLE', { type: 'REQUEST_MIC' });
  assert.equal(state, 'REQUESTING_PERMISSION');

  state = transitionVoiceState(state, { type: 'MIC_READY' });
  assert.equal(state, 'LISTENING');

  state = transitionVoiceState(state, { type: 'START_TRANSCRIBING' });
  assert.equal(state, 'TRANSCRIBING');

  state = transitionVoiceState(state, {
    type: 'TRANSCRIPT_READY',
    transcript: 'Explain Newton first law',
  });
  assert.equal(state, 'THINKING');

  state = transitionVoiceState(state, { type: 'START_SPEAKING' });
  assert.equal(state, 'SPEAKING');

  state = transitionVoiceState(state, { type: 'INTERRUPT' });
  assert.equal(state, 'INTERRUPTED');

  state = transitionVoiceState(state, { type: 'FINISH_SPEAKING' });
  assert.equal(state, 'IDLE');
});

test('voice state machine handles permission denial, empty speech, and session stop', () => {
  const denied = transitionVoiceState('REQUESTING_PERMISSION', {
    type: 'MIC_PERMISSION_DENIED',
  });
  assert.equal(denied, 'ERROR');

  const empty = transitionVoiceState('TRANSCRIBING', {
    type: 'TRANSCRIPT_READY',
    transcript: '   ',
  });
  assert.equal(empty, 'ERROR');

  const stopped = transitionVoiceState('LISTENING', { type: 'STOP_SESSION' });
  assert.equal(stopped, 'STOPPED');
});

test('resolveOrbLifecycleState maps voice states to particle orb states accurately', () => {
  assert.equal(resolveOrbLifecycleState('LISTENING', 'IDLE'), 'LISTENING');
  assert.equal(resolveOrbLifecycleState('SPEAKING', 'IDLE'), 'SPEAKING');
  assert.equal(resolveOrbLifecycleState('THINKING', 'SEARCHING'), 'SEARCHING');
  assert.equal(resolveOrbLifecycleState('INTERRUPTED', 'SPEAKING'), 'IDLE');
  assert.equal(resolveOrbLifecycleState('STOPPED', 'LISTENING'), 'IDLE');
});

test('getEdithVoiceSessionGreeting matches new vs existing conversation rules', () => {
  assert.equal(
    getEdithVoiceSessionGreeting({
      userName: 'Rishi',
      hasExistingUserMessages: false,
    }),
    "Hello, Rishi. EDITH here. I'm listening."
  );

  assert.equal(
    getEdithVoiceSessionGreeting({
      userName: 'Rishi',
      hasExistingUserMessages: true,
    }),
    'EDITH here. Go ahead.'
  );
});

test('sanitizeTextForSpeech strips code blocks, citations, LaTeX, and Markdown symbols cleanly', () => {
  const raw = `### Quadratic Formula [1]\nHere is **how** we solve $x^2 - 5x + 6 = 0$:\n\`\`\`ts\nconst x = 2;\n\`\`\`\n- First root is 2\n- Visit https://example.com for [details](https://example.com/doc).`;
  const speech = sanitizeTextForSpeech(raw);

  assert.equal(speech.includes('```'), false);
  assert.equal(speech.includes('const x = 2'), false);
  assert.equal(speech.includes('[1]'), false);
  assert.equal(speech.includes('https://'), false);
  assert.equal(speech.includes('**'), false);
  assert.equal(speech.includes('###'), false);
  assert.equal(speech.includes('Quadratic Formula.'), true);
  assert.equal(speech.includes('x squared'), true);
  assert.equal(speech.includes('code implementation in the transcript'), true);
});

test('computeSpeakingHeartbeatEnvelope produces dual-pulse only when speaking with active audio', () => {
  const silent = computeSpeakingHeartbeatEnvelope({
    isSpeaking: false,
    rmsAmplitude: 0.8,
    timeSec: 0.14,
  });
  assert.equal(silent.heartbeatPulse, 0);
  assert.equal(silent.effectiveEnergy, 0);

  const muted = computeSpeakingHeartbeatEnvelope({
    isSpeaking: true,
    isMuted: true,
    rmsAmplitude: 0.8,
    timeSec: 0.14,
  });
  assert.equal(muted.heartbeatPulse, 0);
  assert.equal(muted.effectiveEnergy, 0);

  const activePeak = computeSpeakingHeartbeatEnvelope({
    isSpeaking: true,
    isMuted: false,
    rmsAmplitude: 0.75,
    timeSec: 0.14 / 1.15,
  });
  assert.equal(activePeak.heartbeatPulse > 0.5, true);
  assert.equal(activePeak.effectiveEnergy > 0.5, true);
});

test('smoothAudioLevel uses faster attack than release and clamps to [0, 1]', () => {
  const rising = smoothAudioLevel(0, 1.0, 0.4, 0.1);
  const falling = smoothAudioLevel(1.0, 0, 0.4, 0.1);
  assert.equal(Math.abs(rising - 0.4) < 1e-6, true);
  assert.equal(Math.abs(falling - 0.9) < 1e-6, true);
  assert.equal(getVoiceStateDescriptor('LISTENING').title, 'Listening');
});
