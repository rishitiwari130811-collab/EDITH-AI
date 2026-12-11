import {
  PersonalMemory,
  ExamGoal,
  TargetExamRecord,
  WeakTopicRecord,
  RevisionScheduleItem,
  LearningMaterialDocument,
  HistoricalAssessmentResult,
  ConflictResolutionItem,
  SyllabusTopic,
  Task,
  UserProfile,
} from '../types';

export interface MigrationPayload {
  export_metadata: {
    format_version: string;
    source_project: string;
    destination_app: string;
    exported_at: string;
    coverage: string;
  };
  profile: any;
  goals: ExamGoal[];
  exams: TargetExamRecord[];
  subjects: any[];
  syllabus_topics: any[];
  study_plans: any[];
  study_sessions: any[];
  assessment_results: HistoricalAssessmentResult[];
  weak_topics: WeakTopicRecord[];
  revision_items: RevisionScheduleItem[];
  learning_materials: any[];
  practice_questions: any[];
  tasks: any[];
  preferences: any[];
  projects: any[];
  important_decisions: any[];
  source_references: any[];
  unverified_items: any[];
  conflicts_to_resolve: ConflictResolutionItem[];
  import_notes?: any;
}

export interface ImportPreview {
  isValid: boolean;
  formatVersion: string;
  exportedAt: string;
  sourceProject: string;
  categoryCounts: Record<string, number>;
  totalRecords: number;
  conflicts: ConflictResolutionItem[];
  awaitingFilesCount: number;
  errors: string[];
}

export interface ImportExecutionResult {
  success: boolean;
  importedCounts: Record<string, number>;
  totalImported: number;
  skippedDuplicates: number;
  awaitingFilesCount: number;
  timestamp: string;
  conflictsPreserved: number;
  message: string;
}

export function validateMigrationPayload(raw: any): ImportPreview {
  const errors: string[] = [];

  if (!raw || typeof raw !== 'object') {
    return {
      isValid: false,
      formatVersion: 'unknown',
      exportedAt: '',
      sourceProject: 'unknown',
      categoryCounts: {},
      totalRecords: 0,
      conflicts: [],
      awaitingFilesCount: 0,
      errors: ['File content is empty or not valid JSON.'],
    };
  }

  const meta = raw.export_metadata || {};
  if (!meta.format_version || meta.format_version !== '1.0') {
    errors.push(`Unsupported or missing format_version: ${meta.format_version || 'none'}. Expected 1.0.`);
  }

  const counts: Record<string, number> = {
    profile: raw.profile ? 1 : 0,
    goals: Array.isArray(raw.goals) ? raw.goals.length : 0,
    exams: Array.isArray(raw.exams) ? raw.exams.length : 0,
    subjects: Array.isArray(raw.subjects) ? raw.subjects.length : 0,
    syllabus_topics: Array.isArray(raw.syllabus_topics) ? raw.syllabus_topics.length : 0,
    study_plans: Array.isArray(raw.study_plans) ? raw.study_plans.length : 0,
    study_sessions: Array.isArray(raw.study_sessions) ? raw.study_sessions.length : 0,
    assessment_results: Array.isArray(raw.assessment_results) ? raw.assessment_results.length : 0,
    weak_topics: Array.isArray(raw.weak_topics) ? raw.weak_topics.length : 0,
    revision_items: Array.isArray(raw.revision_items) ? raw.revision_items.length : 0,
    learning_materials: Array.isArray(raw.learning_materials) ? raw.learning_materials.length : 0,
    practice_questions: Array.isArray(raw.practice_questions) ? raw.practice_questions.length : 0,
    tasks: Array.isArray(raw.tasks) ? raw.tasks.length : 0,
    preferences: Array.isArray(raw.preferences) ? raw.preferences.length : 0,
    projects: Array.isArray(raw.projects) ? raw.projects.length : 0,
    important_decisions: Array.isArray(raw.important_decisions) ? raw.important_decisions.length : 0,
    source_references: Array.isArray(raw.source_references) ? raw.source_references.length : 0,
    unverified_items: Array.isArray(raw.unverified_items) ? raw.unverified_items.length : 0,
    conflicts_to_resolve: Array.isArray(raw.conflicts_to_resolve) ? raw.conflicts_to_resolve.length : 0,
  };

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const awaitingFiles = Array.isArray(raw.learning_materials)
    ? raw.learning_materials.filter((m: any) => !m.content_in_export).length
    : 0;

  return {
    isValid: errors.length === 0,
    formatVersion: meta.format_version || '1.0',
    exportedAt: meta.exported_at || new Date().toISOString(),
    sourceProject: meta.source_project || 'NDA Preparation Project',
    categoryCounts: counts,
    totalRecords: total,
    conflicts: Array.isArray(raw.conflicts_to_resolve) ? raw.conflicts_to_resolve : [],
    awaitingFilesCount: awaitingFiles,
    errors,
  };
}

/**
 * Maps raw NDA migration records into native application models with stable IDs
 */
export function processMigrationImport(
  payload: MigrationPayload,
  existingState: {
    memories: PersonalMemory[];
    goals: ExamGoal[];
    exams: TargetExamRecord[];
    weakTopics: WeakTopicRecord[];
    revisionItems: RevisionScheduleItem[];
    learningMaterials: LearningMaterialDocument[];
    assessments: HistoricalAssessmentResult[];
    conflicts: ConflictResolutionItem[];
    syllabus: SyllabusTopic[];
    tasks: Task[];
    profile: UserProfile;
  }
) {
  const importedCounts: Record<string, number> = {};
  let skippedDuplicates = 0;

  // 1. Convert Preferences, Decisions, Communication rules into PersonalMemory
  const newMemories: PersonalMemory[] = [...existingState.memories];
  const memoryIdSet = new Set(newMemories.map((m) => m.id));

  // Map preferences
  if (Array.isArray(payload.preferences)) {
    payload.preferences.forEach((pref: any) => {
      if (!memoryIdSet.has(pref.id)) {
        newMemories.push({
          id: pref.id,
          category: pref.id === 'pref_english' ? 'communication_style' : 'study_preferences',
          title: pref.title,
          content: pref.value,
          source: 'NDA Project Migration v1.0',
          createdAt: payload.export_metadata.exported_at,
          updatedAt: payload.export_metadata.exported_at,
          enabled: true,
        });
        memoryIdSet.add(pref.id);
        importedCounts.memories = (importedCounts.memories || 0) + 1;
      } else {
        skippedDuplicates++;
      }
    });
  }

  // Map important decisions
  if (Array.isArray(payload.important_decisions)) {
    payload.important_decisions.forEach((dec: any) => {
      if (!memoryIdSet.has(dec.id)) {
        newMemories.push({
          id: dec.id,
          category: 'approved_facts',
          title: dec.title,
          content: `${dec.decision} (Status: ${dec.status})`,
          source: 'NDA Project Migration v1.0',
          createdAt: payload.export_metadata.exported_at,
          updatedAt: payload.export_metadata.exported_at,
          enabled: true,
        });
        memoryIdSet.add(dec.id);
        importedCounts.memories = (importedCounts.memories || 0) + 1;
      } else {
        skippedDuplicates++;
      }
    });
  }

  // Map profile preferences
  if (payload.profile?.communication_preferences) {
    const commId = 'mem_comm_rules_imported';
    if (!memoryIdSet.has(commId)) {
      newMemories.push({
        id: commId,
        category: 'communication_style',
        title: 'Direct, Factual & English Correction Rule',
        content: payload.profile.communication_preferences.join('. '),
        source: 'NDA Project Migration v1.0 Profile',
        createdAt: payload.export_metadata.exported_at,
        updatedAt: payload.export_metadata.exported_at,
        enabled: true,
      });
      memoryIdSet.add(commId);
      importedCounts.memories = (importedCounts.memories || 0) + 1;
    }
  }

  // 2. Goals
  const newGoals: ExamGoal[] = [...existingState.goals];
  const goalIdSet = new Set(newGoals.map((g) => g.id));
  if (Array.isArray(payload.goals)) {
    payload.goals.forEach((g) => {
      if (!goalIdSet.has(g.id)) {
        newGoals.push(g);
        goalIdSet.add(g.id);
        importedCounts.goals = (importedCounts.goals || 0) + 1;
      } else {
        skippedDuplicates++;
      }
    });
  }

  // 3. Exams
  const newExams: TargetExamRecord[] = [...existingState.exams];
  const examIdSet = new Set(newExams.map((e) => e.id));
  if (Array.isArray(payload.exams)) {
    payload.exams.forEach((e) => {
      if (!examIdSet.has(e.id)) {
        newExams.push(e);
        examIdSet.add(e.id);
        importedCounts.exams = (importedCounts.exams || 0) + 1;
      } else {
        skippedDuplicates++;
      }
    });
  }

  // 4. Weak Topics
  const newWeakTopics: WeakTopicRecord[] = [...existingState.weakTopics];
  const weakIdSet = new Set(newWeakTopics.map((w) => w.id));
  if (Array.isArray(payload.weak_topics)) {
    payload.weak_topics.forEach((w: any) => {
      if (!weakIdSet.has(w.id)) {
        newWeakTopics.push({
          id: w.id,
          title: w.title,
          subjectId: w.subject_id || w.subjectId || 'Mathematics',
          evidence: w.evidence,
          severity: w.severity || 'high',
          attemptsCompleted: 0,
          accuracy: 0,
          recurringMistakes: [w.evidence],
          recommendedNextRevision: 'Relearn basics from absolute zero',
        });
        weakIdSet.add(w.id);
        importedCounts.weakTopics = (importedCounts.weakTopics || 0) + 1;
      } else {
        skippedDuplicates++;
      }
    });
  }

  // 5. Revision Items
  const newRevisionItems: RevisionScheduleItem[] = [...existingState.revisionItems];
  const revIdSet = new Set(newRevisionItems.map((r) => r.id));
  if (Array.isArray(payload.revision_items)) {
    payload.revision_items.forEach((r: any) => {
      if (!revIdSet.has(r.id)) {
        newRevisionItems.push({
          id: r.id,
          title: r.title,
          topicId: r.topic_id || r.topicId || 'Mathematics',
          status: 'needed',
          scheduledDate: r.schedule || null,
          reason: r.reason || 'Needed from foundational evidence',
          intervalDays: 1,
        });
        revIdSet.add(r.id);
        importedCounts.revisionItems = (importedCounts.revisionItems || 0) + 1;
      } else {
        skippedDuplicates++;
      }
    });
  }

  // 6. Learning Materials (PDF Documents - Marked as awaiting file upload)
  const newMaterials: LearningMaterialDocument[] = [...existingState.learningMaterials];
  const matIdSet = new Set(newMaterials.map((m) => m.id));
  if (Array.isArray(payload.learning_materials)) {
    payload.learning_materials.forEach((m: any) => {
      if (!matIdSet.has(m.id)) {
        newMaterials.push({
          id: m.id,
          title: m.title,
          filename: m.filename,
          format: m.format || 'application/pdf',
          contentInExport: false,
          status: 'awaiting_upload',
          sourceReference: m.source_reference || m.status,
          notes: m.status,
        });
        matIdSet.add(m.id);
        importedCounts.learningMaterials = (importedCounts.learningMaterials || 0) + 1;
      } else {
        skippedDuplicates++;
      }
    });
  }

  // 7. Historical Assessment Results
  const newAssessments: HistoricalAssessmentResult[] = [...existingState.assessments];
  const assessIdSet = new Set(newAssessments.map((a) => a.id));
  if (Array.isArray(payload.assessment_results)) {
    payload.assessment_results.forEach((a: any) => {
      if (!assessIdSet.has(a.id)) {
        newAssessments.push({
          id: a.id,
          title: a.title,
          date: a.date || null,
          scores: a.scores,
          verificationStatus: a.verification_status || 'User-reported, not independently verified',
          notes: a.notes,
          type: a.type || 'assessment_result',
        });
        assessIdSet.add(a.id);
        importedCounts.assessments = (importedCounts.assessments || 0) + 1;
      } else {
        skippedDuplicates++;
      }
    });
  }

  // 8. Conflicts to Resolve
  const newConflicts: ConflictResolutionItem[] = [...existingState.conflicts];
  const conflictIdSet = new Set(newConflicts.map((c) => c.id));
  if (Array.isArray(payload.conflicts_to_resolve)) {
    payload.conflicts_to_resolve.forEach((c: any) => {
      if (!conflictIdSet.has(c.id)) {
        newConflicts.push({
          id: c.id,
          title: c.title,
          details: c.details,
          resolved: false,
        });
        conflictIdSet.add(c.id);
        importedCounts.conflicts = (importedCounts.conflicts || 0) + 1;
      } else {
        skippedDuplicates++;
      }
    });
  }

  // 9. Syllabus Topics (Sets, Logarithms, Biology Cell, Biomolecules, Polity)
  const newSyllabus: SyllabusTopic[] = [...existingState.syllabus];
  const syllabusIdSet = new Set(newSyllabus.map((s) => s.id));
  if (Array.isArray(payload.syllabus_topics)) {
    payload.syllabus_topics.forEach((top: any) => {
      if (!syllabusIdSet.has(top.id)) {
        newSyllabus.push({
          id: top.id,
          subject:
            top.subject_id === 'subject_maths'
              ? 'Mathematics'
              : top.subject_id === 'subject_gat'
              ? 'General Science'
              : 'Mathematics',
          title: top.title,
          commercePrerequisite:
            top.id === 'topic_sets'
              ? 'Treat sets as accounts categories and balance sheet Venn partitions.'
              : top.id === 'topic_logs'
              ? 'Treat logarithms as compounded interest periods: log_b(x) asks what compounding power reaches x.'
              : 'Foundational GAT concept taught from concrete everyday principles.',
          status: top.status.includes('relearn') || top.status.includes('unconfirmed') ? 'needs_revision' : 'learning',
          accuracy: 0,
          timesPracticed: 0,
          keyConcepts: [top.title, 'Foundations', 'PYQ Applications'],
        });
        syllabusIdSet.add(top.id);
        importedCounts.syllabus = (importedCounts.syllabus || 0) + 1;
      } else {
        skippedDuplicates++;
      }
    });
  }

  // 10. Tasks
  const newTasks: Task[] = [...existingState.tasks];
  const taskIdSet = new Set(newTasks.map((t) => t.id));
  if (Array.isArray(payload.tasks)) {
    payload.tasks.forEach((t: any) => {
      if (!taskIdSet.has(t.id)) {
        newTasks.push({
          id: t.id,
          title: t.title,
          subject: 'Mathematics',
          durationMinutes: 60,
          priority: 'HIGH',
          completed: false,
          scheduledTime: '14:00 PM',
          date: new Date().toISOString().slice(0, 10),
        });
        taskIdSet.add(t.id);
        importedCounts.tasks = (importedCounts.tasks || 0) + 1;
      } else {
        skippedDuplicates++;
      }
    });
  }

  // Profile update
  const updatedProfile: UserProfile = {
    ...existingState.profile,
    name: payload.profile?.preferred_name || existingState.profile.name,
    location: payload.profile?.location?.value || existingState.profile.location,
    targetExam: 'UPSC NDA & NA (I) 2027',
    background: 'Commerce',
  };

  const totalImported = Object.values(importedCounts).reduce((a, b) => a + b, 0);

  return {
    result: {
      success: true,
      importedCounts,
      totalImported,
      skippedDuplicates,
      awaitingFilesCount: newMaterials.filter((m) => m.status === 'awaiting_upload').length,
      timestamp: new Date().toISOString(),
      conflictsPreserved: newConflicts.length,
      message: `Successfully imported ${totalImported} records into OFFICER OS persistent intelligence. ${newMaterials.length} study PDFs are awaiting upload.`,
    },
    updatedState: {
      memories: newMemories,
      goals: newGoals,
      exams: newExams,
      weakTopics: newWeakTopics,
      revisionItems: newRevisionItems,
      learningMaterials: newMaterials,
      assessments: newAssessments,
      conflicts: newConflicts,
      syllabus: newSyllabus,
      tasks: newTasks,
      profile: updatedProfile,
    },
  };
}
