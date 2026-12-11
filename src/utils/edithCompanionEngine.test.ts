import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_COMPANION_PREFERENCES,
  APPROVED_EDITH_ASSETS,
  transitionCompanionState,
  mapCompanionStateToOrbState,
  computeSnappedCompanionPosition,
  buildApprovedCompanionContext,
  deriveContextualCompanionActions,
  shouldSurfaceCompanionNotification,
  deriveEdithExpression,
  getContextualTeachingLesson,
} from './edithCompanionEngine';

test('DEFAULT_COMPANION_PREFERENCES matches user directive defaults (Both, Smooth, Important only, Voice Enabled)', () => {
  assert.equal(DEFAULT_COMPANION_PREFERENCES.visibility, 'both');
  assert.equal(DEFAULT_COMPANION_PREFERENCES.animation, 'smooth');
  assert.equal(DEFAULT_COMPANION_PREFERENCES.notifications, 'important_only');
  assert.equal(DEFAULT_COMPANION_PREFERENCES.voiceEnabled, true);
  assert.ok(APPROVED_EDITH_ASSETS.characterStudioRender.includes('file_0000000087148208b63f0662746c0398_ef26f17a.png'));
});

test('transitionCompanionState enforces valid companion state transitions across all 10 states', () => {
  let state = transitionCompanionState('IDLE', { type: 'START_DRAG' });
  assert.equal(state, 'DRAGGING');

  state = transitionCompanionState(state, { type: 'END_DRAG', previousState: 'IDLE' });
  assert.equal(state, 'IDLE');

  state = transitionCompanionState(state, { type: 'OPEN_PANEL' });
  assert.equal(state, 'EXPANDED');

  state = transitionCompanionState(state, { type: 'START_LISTENING' });
  assert.equal(state, 'LISTENING');
  assert.equal(mapCompanionStateToOrbState(state), 'listening');

  state = transitionCompanionState(state, { type: 'START_THINKING' });
  assert.equal(state, 'THINKING');
  assert.equal(mapCompanionStateToOrbState(state), 'thinking');

  state = transitionCompanionState(state, { type: 'START_SPEAKING' });
  assert.equal(state, 'SPEAKING');
  assert.equal(mapCompanionStateToOrbState(state), 'responding');

  state = transitionCompanionState(state, { type: 'FINISH_SPEAKING' });
  assert.equal(state, 'EXPANDED');

  state = transitionCompanionState(state, { type: 'MINIMIZE' });
  assert.equal(state, 'MINIMIZED');

  state = transitionCompanionState(state, { type: 'HIDE' });
  assert.equal(state, 'HIDDEN');

  state = transitionCompanionState(state, { type: 'RESTORE' });
  assert.equal(state, 'IDLE');
});

test('deriveEdithExpression drives expressions deterministically from actual conversation and voice states', () => {
  const listening = deriveEdithExpression({
    companionState: 'LISTENING',
    interfaceMode: 'companion',
  });
  assert.equal(listening.expression, 'listening');
  assert.equal(listening.gesture, 'listening_lean');

  const thinking = deriveEdithExpression({
    companionState: 'THINKING',
    interfaceMode: 'conversation',
  });
  assert.equal(thinking.expression, 'thinking');
  assert.equal(thinking.gesture, 'chin_think');

  const teachingSpeak = deriveEdithExpression({
    companionState: 'SPEAKING',
    interfaceMode: 'teaching',
  });
  assert.equal(teachingSpeak.expression, 'explaining');
  assert.equal(teachingSpeak.gesture, 'point_explain');

  const concern = deriveEdithExpression({
    companionState: 'EXPANDED',
    interfaceMode: 'conversation',
    lastUserMessage: 'I am stuck and confused on this trigonometry identity',
  });
  assert.equal(concern.expression, 'concern');

  const encouraging = deriveEdithExpression({
    companionState: 'EXPANDED',
    interfaceMode: 'teaching',
    recentSuccess: true,
  });
  assert.equal(encouraging.expression, 'encouraging');
  assert.equal(encouraging.gesture, 'cheer');
});

test('getContextualTeachingLesson returns structured notes, diagram, example, and check question', () => {
  const mathLesson = getContextualTeachingLesson('ai_academy', 'Trigonometry Identities');
  assert.ok(mathLesson.structuredNotes.length >= 3);
  assert.ok(mathLesson.workedExample.solutionSteps.length >= 2);
  assert.equal(mathLesson.checkQuestion.options.length, 3);

  const physicsLesson = getContextualTeachingLesson('practice_lab', 'Projectile Motion');
  assert.equal(physicsLesson.diagramType, 'projectile_arc');
});

test('computeSnappedCompanionPosition snaps to left or right edge and respects top/bottom safe margins', () => {
  const leftSnap = computeSnappedCompanionPosition(40, 10, 1280, 800, 64);
  assert.equal(leftSnap.dockEdge, 'left');
  assert.equal(leftSnap.x, 14);
  assert.ok(leftSnap.y >= 76, 'Clamped to top safe margin');

  const rightSnap = computeSnappedCompanionPosition(1100, 790, 1280, 800, 64);
  assert.equal(rightSnap.dockEdge, 'right');
  assert.equal(rightSnap.x, 1280 - 64 - 14);
  assert.ok(rightSnap.y <= 800 - 64 - 112, 'Clamped to bottom safe margin');
});

test('buildApprovedCompanionContext and deriveContextualCompanionActions produce concise actions', () => {
  const ctx = buildApprovedCompanionContext({
    activeTab: 'practice_lab',
    daysUntilExam: 142,
    tasks: [
      {
        id: 't1',
        title: 'Solve 25 Trigonometry PYQs',
        subject: 'Mathematics',
        durationMinutes: 45,
        completed: false,
        priority: 'HIGH',
        scheduledTime: '09:00',
        date: '2026-11-01',
      },
    ],
    revisionItems: [
      {
        id: 'r1',
        topicId: 'top-1',
        title: 'Quadratic Equations',
        scheduledDate: '2026-11-02',
        status: 'needed',
      },
    ],
    weakTopics: [
      {
        id: 'w1',
        title: 'Complex Numbers',
        subjectId: 'Mathematics',
        evidence: 'Practice drill',
        severity: 'high',
        attemptsCompleted: 3,
        accuracy: 40,
        recurringMistakes: [],
      },
    ],
    syllabus: [],
    coachingKitsCount: 3,
    timerRunning: false,
  });

  assert.equal(ctx.sectionLabel, 'Practice Lab');
  const actions = deriveContextualCompanionActions(ctx);
  assert.ok(actions.length >= 3);
  assert.equal(actions[0].kind, 'teach_topic');
});

test('shouldSurfaceCompanionNotification respects important_only, all, and off preferences', () => {
  const minorEvent = {
    type: 'page_changed' as const,
    timestamp: Date.now(),
    label: 'Page switched',
    important: false,
  };
  const importantEvent = {
    type: 'revision_due' as const,
    timestamp: Date.now(),
    label: 'Revision due',
    important: true,
  };

  assert.equal(shouldSurfaceCompanionNotification(minorEvent, 'important_only'), false);
  assert.equal(shouldSurfaceCompanionNotification(importantEvent, 'important_only'), true);
  assert.equal(shouldSurfaceCompanionNotification(minorEvent, 'all'), true);
  assert.equal(shouldSurfaceCompanionNotification(importantEvent, 'off'), false);
});
