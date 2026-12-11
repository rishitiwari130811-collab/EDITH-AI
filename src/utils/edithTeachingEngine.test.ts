import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStructuredTeachingLesson,
  evaluateTeachingAnswer,
  parseTeachingTopicIntent,
} from './edithTeachingEngine';
import { INITIAL_SYLLABUS } from '../data/initialData';
import { INITIAL_COACHING_KITS } from '../data/initialCoachingKits';

test('parseTeachingTopicIntent and Logarithms lesson ("EDITH, teach me logarithms.") work end-to-end', () => {
  const parsed = parseTeachingTopicIntent('EDITH, teach me logarithms.');
  assert.ok(parsed);
  assert.equal(parsed?.topicQuery.toLowerCase(), 'logarithms');

  const logLesson = buildStructuredTeachingLesson({
    topicQuery: parsed?.topicQuery,
    allKits: INITIAL_COACHING_KITS,
    allSyllabus: INITIAL_SYLLABUS,
  });

  assert.equal(logLesson.id, 'lesson-logarithms');
  assert.ok(logLesson.chapterTitle.toLowerCase().includes('logarithm'));
  assert.equal(logLesson.diagramType, 'logarithm_curve');
  assert.ok(logLesson.diagnosticQuestions.length >= 2);
});

test('buildStructuredTeachingLesson strictly separates uploaded source material from AI-added explanations', () => {
  const kit = INITIAL_COACHING_KITS[0];
  const lessonFromKit = buildStructuredTeachingLesson({
    selectedKit: kit,
    allKits: INITIAL_COACHING_KITS,
    allSyllabus: INITIAL_SYLLABUS,
  });

  assert.equal(lessonFromKit.sourceMaterial.originBadge, 'UPLOADED COACHING NOTES');
  assert.ok(lessonFromKit.sourceMaterial.sourceCitation.includes(kit.coachingInstitute));
  assert.equal(
    lessonFromKit.aiAddedExplanation.badge,
    'EDITH AI-ADDED EXPLANATION & COMMERCE BRIDGE'
  );
  assert.ok(lessonFromKit.diagnosticQuestions.length > 0);

  const topic = INITIAL_SYLLABUS[0];
  const lessonFromSyllabus = buildStructuredTeachingLesson({
    selectedKit: null,
    selectedTopic: topic,
    allKits: [],
    allSyllabus: INITIAL_SYLLABUS,
  });

  assert.equal(
    lessonFromSyllabus.sourceMaterial.originBadge,
    'OFFICIAL NDA I 2027 SYLLABUS'
  );
  assert.equal(lessonFromSyllabus.topicId, topic.id);
});

test('evaluateTeachingAnswer logs MistakeRecord and schedules revision on incorrect answer, and boosts mastery on correct answer', () => {
  const lesson = buildStructuredTeachingLesson({
    selectedKit: null,
    selectedTopic: INITIAL_SYLLABUS[0],
    allKits: [],
    allSyllabus: INITIAL_SYLLABUS,
  });

  const q = lesson.diagnosticQuestions[0];
  const wrongIdx = (q.correctIndex + 1) % q.options.length;

  const wrongEval = evaluateTeachingAnswer({
    lesson,
    questionIndex: 0,
    selectedOptionIndex: wrongIdx,
  });
  assert.equal(wrongEval.isCorrect, false);
  assert.equal(wrongEval.shouldScheduleRevision, true);
  assert.ok(wrongEval.mistakeRecordToLog);
  assert.equal(wrongEval.mistakeRecordToLog?.questionText, q.question);
  assert.ok(wrongEval.updatedAccuracy < lesson.studentAccuracyPercent);

  const rightEval = evaluateTeachingAnswer({
    lesson,
    questionIndex: 0,
    selectedOptionIndex: q.correctIndex,
  });
  assert.equal(rightEval.isCorrect, true);
  assert.equal(rightEval.shouldScheduleRevision, false);
  assert.equal(rightEval.mistakeRecordToLog, null);
  assert.ok(rightEval.updatedAccuracy > lesson.studentAccuracyPercent);
});

