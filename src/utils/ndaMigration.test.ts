import test from 'node:test';
import assert from 'node:assert/strict';
import { validateMigrationPayload, processMigrationImport } from './ndaMigration.ts';

const mockPayload = {
  export_metadata: {
    format_version: '1.0',
    source_project: 'NDA Preparation Project',
    destination_app: 'OFFICER OS',
    exported_at: '2026-10-22T10:54:00+05:30',
    coverage: 'Best effort export',
  },
  profile: {
    preferred_name: 'Rishi',
    location: { value: 'Rewa, Madhya Pradesh, India' },
    communication_preferences: ['Direct, concise, factual'],
  },
  goals: [
    { id: 'g-1', title: 'Qualify NDA I 2027', priority: 'primary' as const, status: 'active', type: 'career_exam_goal' },
  ],
  exams: [
    { id: 'ex-1', title: 'NDA I 2027', status: 'primary target', date: null, verificationStatus: 'user-reported' },
  ],
  subjects: [],
  syllabus_topics: [
    { id: 'top-1', title: 'Logarithms', subject_id: 'subject_maths', status: 'class reportedly completed; relearn from basics' },
  ],
  study_plans: [],
  study_sessions: [],
  assessment_results: [
    { id: 'ass-1', title: 'Agniveer Vayu Phase-I', date: '2026-09-21', verificationStatus: 'user-reported', type: 'assessment_result' as const },
  ],
  weak_topics: [
    { id: 'w-1', title: 'Logarithms', subjectId: 'subject_maths', evidence: 'Relearn basics needed', severity: 'high' as const },
  ],
  revision_items: [
    { id: 'rev-1', title: 'Relearn logarithms from basics', topicId: 'top-1', status: 'needed' as const, scheduledDate: null },
  ],
  learning_materials: [
    { id: 'mat-1', title: 'Biomolecules.pdf', filename: 'Biomolecules.pdf', content_in_export: false },
  ],
  practice_questions: [],
  tasks: [
    { id: 'tsk-1', title: 'Evaluate academy during demo week' },
  ],
  preferences: [
    { id: 'p-1', title: 'Foundations-first teaching', value: 'Explain basics first' },
  ],
  projects: [],
  important_decisions: [
    { id: 'dec-1', title: 'NDA I 2027 is primary target', decision: 'Prioritise NDA I 2027', status: 'current plan' },
  ],
  source_references: [],
  unverified_items: [],
  conflicts_to_resolve: [
    { id: 'c-1', title: 'Older vs newer schedule', details: 'Schedule conflict', resolved: false },
  ],
};

test('validateMigrationPayload correctly validates valid payload', () => {
  const preview = validateMigrationPayload(mockPayload);
  assert.equal(preview.isValid, true);
  assert.equal(preview.formatVersion, '1.0');
  assert.equal(preview.sourceProject, 'NDA Preparation Project');
  assert.equal(preview.awaitingFilesCount, 1);
  assert.equal(preview.conflicts.length, 1);
  assert.equal(preview.errors.length, 0);
});

test('validateMigrationPayload rejects invalid format version', () => {
  const bad = { ...mockPayload, export_metadata: { format_version: '2.5' } };
  const preview = validateMigrationPayload(bad);
  assert.equal(preview.isValid, false);
  assert.equal(preview.errors.length > 0, true);
});

test('processMigrationImport imports records with stable IDs and skips duplicates on re-import', () => {
  const emptyState = {
    memories: [],
    goals: [],
    exams: [],
    weakTopics: [],
    revisionItems: [],
    learningMaterials: [],
    assessments: [],
    conflicts: [],
    syllabus: [],
    tasks: [],
    profile: {
      name: 'Rishi',
      callsign: 'Rishi',
      location: 'Rewa',
      targetExam: 'NDA',
      examDate: '2027-04-11',
      isOfficialDate: true,
      background: 'Commerce' as const,
      language: 'Hinglish' as const,
      morningPT: '05:00 - 08:00',
      libraryWindow: '09:00 - 14:00',
      familyWindow: '17:00 - 19:00',
      nightWindow: '20:30 - 23:00',
      theme: 'dark' as const,
      hasCompletedOnboarding: true,
    },
  };

  const { result: firstRun, updatedState } = processMigrationImport(mockPayload as any, emptyState);
  assert.equal(firstRun.success, true);
  assert.equal(firstRun.totalImported > 5, true);
  assert.equal(firstRun.awaitingFilesCount, 1);

  // Run a second time with the updated state — duplicates should be skipped!
  const { result: secondRun } = processMigrationImport(mockPayload as any, updatedState);
  assert.equal(secondRun.totalImported, 0);
  assert.equal(secondRun.skippedDuplicates > 5, true);
});
