import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_ORB_EXPRESSION_STATES,
  ORB_STATE_VISUAL_SPECS,
  resolveCreatureOrbState,
  describeOrbSurroundingContext,
  computeOrbEyeGazeOffset,
  buildOrbStyleVariables,
  EDITH_TOUCH_ACTION_REGISTRY,
} from './edithCreatureOrbEngine';

test('All 11 required orb states exist with distinguishable visual & eye specs', () => {
  assert.equal(ALL_ORB_EXPRESSION_STATES.length, 11);
  const expected = [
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
  assert.deepEqual(ALL_ORB_EXPRESSION_STATES, expected);

  for (const state of ALL_ORB_EXPRESSION_STATES) {
    const spec = ORB_STATE_VISUAL_SPECS[state];
    assert.ok(spec, `Spec missing for ${state}`);
    assert.ok(spec.bodyGradient.topLeftElectricBlue);
    assert.ok(spec.bodyGradient.deepPurpleCore);
    assert.ok(spec.rimColors.outerCyan);
    assert.ok(spec.eyes.leftWidth > 0);
  }
});

test('resolveCreatureOrbState never pretends EDITH is LISTENING or SPEAKING when inactive', () => {
  // Even if companionState is LISTENING, if microphone is inactive, it must not report LISTENING
  const fakeListen = resolveCreatureOrbState({
    companionState: 'LISTENING',
    isMicrophoneActive: false,
    isAudioSpeaking: false,
    interfaceMode: 'companion',
  });
  assert.notEqual(fakeListen, 'LISTENING');

  // When microphone is genuinely active, it transitions to LISTENING
  const realListen = resolveCreatureOrbState({
    companionState: 'LISTENING',
    isMicrophoneActive: true,
    isAudioSpeaking: false,
    interfaceMode: 'companion',
  });
  assert.equal(realListen, 'LISTENING');

  // Teaching mode enters TEACHING state
  const teachingState = resolveCreatureOrbState({
    companionState: 'EXPANDED',
    isMicrophoneActive: false,
    isAudioSpeaking: false,
    interfaceMode: 'teaching',
  });
  assert.equal(teachingState, 'TEACHING');

  // Extended inactivity enters SLEEPING state
  const sleepingState = resolveCreatureOrbState({
    companionState: 'IDLE',
    isMicrophoneActive: false,
    isAudioSpeaking: false,
    interfaceMode: 'companion',
    idleSeconds: 75,
  });
  assert.equal(sleepingState, 'SLEEPING');
});

test('resolveCreatureOrbState & describeOrbSurroundingContext adapt automatically to surroundings', () => {
  // Academy / Study Library tab automatically switches orb to TEACHING
  const academyState = resolveCreatureOrbState({
    companionState: 'IDLE',
    isMicrophoneActive: false,
    isAudioSpeaking: false,
    interfaceMode: 'companion',
    activeTab: 'ai_academy',
  });
  assert.equal(academyState, 'TEACHING');
  assert.equal(
    describeOrbSurroundingContext({ orbState: academyState, activeTab: 'ai_academy' }),
    'Synced with AI Academy'
  );

  // Active Focus Timer automatically switches orb to THINKING
  const focusSprintState = resolveCreatureOrbState({
    companionState: 'IDLE',
    isMicrophoneActive: false,
    isAudioSpeaking: false,
    interfaceMode: 'companion',
    activeTab: 'command',
    timerRunning: true,
  });
  assert.equal(focusSprintState, 'THINKING');
  assert.equal(
    describeOrbSurroundingContext({
      orbState: focusSprintState,
      activeTab: 'command',
      timerRunning: true,
    }),
    'Synced with active Focus Sprint'
  );

  // Recent surrounding tab switch triggers CURIOUS expression
  const tabSwitchState = resolveCreatureOrbState({
    companionState: 'IDLE',
    isMicrophoneActive: false,
    isAudioSpeaking: false,
    interfaceMode: 'companion',
    activeTab: 'planner',
    recentTabChange: true,
  });
  assert.equal(tabSwitchState, 'CURIOUS');
});

test('computeOrbEyeGazeOffset shifts eyes toward tapped screen coordinates', () => {
  const rightTap = computeOrbEyeGazeOffset({
    orbCenterX: 100,
    orbCenterY: 100,
    targetX: 360,
    targetY: 100,
    maxOffsetPx: 6,
  });
  assert.ok(rightTap.dx > 4);
  assert.equal(rightTap.dy, 0);

  const leftUpTap = computeOrbEyeGazeOffset({
    orbCenterX: 300,
    orbCenterY: 300,
    targetX: 40,
    targetY: 40,
    maxOffsetPx: 6,
  });
  assert.ok(leftUpTap.dx < -3);
  assert.ok(leftUpTap.dy < -2);
});

test('Touch-to-Action Command Center Registry includes all 9 required actions with validation', () => {
  const keys = Object.keys(EDITH_TOUCH_ACTION_REGISTRY);
  assert.equal(keys.length, 9);
  assert.ok(EDITH_TOUCH_ACTION_REGISTRY.ask_edith);
  assert.ok(EDITH_TOUCH_ACTION_REGISTRY.teach_me);
  assert.ok(EDITH_TOUCH_ACTION_REGISTRY.open_application);
  assert.ok(EDITH_TOUCH_ACTION_REGISTRY.set_timer);
  assert.ok(EDITH_TOUCH_ACTION_REGISTRY.create_reminder);
  assert.ok(EDITH_TOUCH_ACTION_REGISTRY.open_notes);
  assert.ok(EDITH_TOUCH_ACTION_REGISTRY.search_my_notes);
  assert.ok(EDITH_TOUCH_ACTION_REGISTRY.open_phone_settings);
  assert.ok(EDITH_TOUCH_ACTION_REGISTRY.start_voice_interaction);

  assert.equal(
    EDITH_TOUCH_ACTION_REGISTRY.set_timer.validateInput({ minutes: 25 }).valid,
    true
  );
  assert.equal(
    EDITH_TOUCH_ACTION_REGISTRY.set_timer.validateInput({ minutes: -5 }).valid,
    false
  );
});

test('buildOrbStyleVariables (getOrbStyle backing engine) updates CSS variables for color, scale, 3D tilt, and glow intensity across states', () => {
  const idleStyle = buildOrbStyleVariables({ state: 'IDLE', pixelSize: 72 });
  const thinkingStyle = buildOrbStyleVariables({
    state: 'THINKING',
    pixelSize: 72,
    gazeOffset: { dx: 4, dy: -3 },
    isTransitioning: true,
  });
  const speakingStyle = buildOrbStyleVariables({
    state: 'SPEAKING',
    speechAmplitude: 0.9,
    pixelSize: 72,
  });
  const errorStyle = buildOrbStyleVariables({ state: 'ERROR', pixelSize: 72 });

  assert.equal(idleStyle.width, 72);
  assert.equal(idleStyle.height, 72);
  assert.equal(idleStyle['--orb-scale'], '1');
  assert.equal(idleStyle['--orb-glow-intensity'], '0.25');
  assert.equal(idleStyle['--orb-color-primary'], '#38BDF8');
  assert.ok(idleStyle.transform.includes('perspective(560px)'));

  // THINKING has distinct color, scale, 3D tilt, and glow intensity compared to IDLE
  assert.notEqual(thinkingStyle['--orb-color-primary'], idleStyle['--orb-color-primary']);
  assert.notEqual(thinkingStyle['--orb-scale'], idleStyle['--orb-scale']);
  assert.notEqual(thinkingStyle['--orb-tilt-x'], idleStyle['--orb-tilt-x']);
  assert.notEqual(thinkingStyle['--orb-tilt-y'], idleStyle['--orb-tilt-y']);
  assert.notEqual(
    thinkingStyle['--orb-glow-intensity'],
    idleStyle['--orb-glow-intensity']
  );

  // SPEAKING increases scale and glow intensity dynamically with speechAmplitude
  assert.ok(Number(speakingStyle['--orb-scale']) > Number(idleStyle['--orb-scale']));
  assert.ok(
    Number(speakingStyle['--orb-glow-intensity']) >
      Number(idleStyle['--orb-glow-intensity'])
  );

  // ERROR updates primary color to rose alert hue
  assert.equal(errorStyle['--orb-color-primary'], '#FB7185');
});


