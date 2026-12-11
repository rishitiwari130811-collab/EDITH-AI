import { UserProfile } from '../types';

export const ALLOWED_COLLECTION_NAMES = [
  'tasks',
  'syllabus',
  'questions',
  'mistakes',
  'fitnessLogs',
  'projects',
  'distractions',
  'conversations',
  'messages',
  'memories',
  'goals',
  'targetExams',
  'weakTopics',
  'revisionItems',
  'learningMaterials',
  'assessmentResults',
  'conflicts',
  'apexSkinProfile',
  'apexRoutineSteps',
  'apexSkinConcerns',
  'apexProducts',
  'apexCalisthenicsLogs',
  'apexMilestones',
  'apexBodyMetrics',
  'ironMindSleepLogs',
  'ironMindHydration',
  'ironMindNutritionLogs',
  'ironMindEnergyCheckins',
  'ironMindRecoveryLogs',
  'ironMindMoodLogs',
  'ironMindHabits',
] as const;

export type SyncCollectionName = (typeof ALLOWED_COLLECTION_NAMES)[number];

const ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
const DATE_REGEX = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

export function isValidId(id: unknown): id is string {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && ID_REGEX.test(id);
}

export function sanitizeId(rawId: string): string {
  const cleaned = (rawId || 'item').replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 128);
  return cleaned.length > 0 ? cleaned : 'item_1';
}

export function buildSyncRecordId(collectionName: SyncCollectionName, itemId: string): string {
  return sanitizeId(`${collectionName}__${sanitizeId(itemId)}`);
}

/**
 * Recursively strips `undefined` values from an object so Firestore native maps never throw
 * "Unsupported field value: undefined", and caps top-level keys to 50.
 */
export function sanitizePayloadMap(raw: Record<string, any>): Record<string, any> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { value: String(raw ?? '') };
  }
  const clean: Record<string, any> = {};
  const keys = Object.keys(raw).slice(0, 50);
  for (const k of keys) {
    const val = raw[k];
    if (val === undefined) continue;
    if (typeof val === 'string') {
      clean[k] = val.slice(0, 4000);
    } else if (Array.isArray(val)) {
      clean[k] = val.slice(0, 100).map((item) => {
        if (item && typeof item === 'object' && !Array.isArray(item)) {
          return sanitizePayloadMap(item);
        }
        return item === undefined ? null : item;
      });
    } else if (val && typeof val === 'object') {
      clean[k] = sanitizePayloadMap(val);
    } else {
      clean[k] = val;
    }
  }
  if (Object.keys(clean).length === 0) {
    clean._empty = true;
  }
  return clean;
}

/**
 * Sanitizes UserProfile + telemetry fields to strictly adhere to `firebase-blueprint.json`
 * and `firestore.rules` constraints prior to writing.
 */
export function sanitizeUserProfileForCloud(
  profile: UserProfile,
  totalFocusMinutesThisWeek: number,
  currentConversationId: string
) {
  const clampStr = (val: string | undefined, fallback: string, max: number) => {
    const trimmed = (val || fallback).trim().slice(0, max);
    return trimmed.length > 0 ? trimmed : fallback;
  };

  const examDate = DATE_REGEX.test(profile.examDate || '') ? profile.examDate : '2027-04-11';
  const background = ['Commerce', 'Science', 'Arts'].includes(profile.background)
    ? profile.background
    : 'Commerce';
  const language = ['English', 'Hinglish'].includes(profile.language)
    ? profile.language
    : 'Hinglish';
  const theme = ['dark', 'light', 'cockpit_red'].includes(profile.theme)
    ? profile.theme
    : 'light';
  const clampedFocus = Math.max(0, Math.min(10080, Math.round(Number(totalFocusMinutesThisWeek) || 0)));

  return {
    name: clampStr(profile.name, 'Rishi', 100),
    callsign: clampStr(profile.callsign, 'Rishi', 100),
    location: clampStr(profile.location, 'Rewa, Madhya Pradesh', 200),
    targetExam: clampStr(profile.targetExam, 'UPSC NDA & NA (I) 2027', 200),
    examDate,
    isOfficialDate: Boolean(profile.isOfficialDate),
    background,
    language,
    morningPT: clampStr(profile.morningPT, '05:00 - 08:00', 50),
    libraryWindow: clampStr(profile.libraryWindow, '09:00 - 14:00', 50),
    familyWindow: clampStr(profile.familyWindow, '17:00 - 19:00', 50),
    nightWindow: clampStr(profile.nightWindow, '20:30 - 23:00', 50),
    theme,
    soundEnabled: profile.soundEnabled !== false,
    hasCompletedOnboarding: Boolean(profile.hasCompletedOnboarding),
    totalFocusMinutesThisWeek: clampedFocus,
    currentConversationId: sanitizeId(currentConversationId || 'conv_session_1'),
  };
}

/**
 * Pure evaluator that mirrors the exact Zero-Trust logic in `firestore.rules`
 * for unit testing the Dirty Dozen security payloads.
 */
export interface RuleEvalContext {
  auth: {
    uid: string;
    email_verified: boolean;
  } | null;
  requestTime: string;
  parentUserDoc?: { ownerId: string } | null;
  existingDoc?: Record<string, any> | null;
}

const USER_PROFILE_KEYS = [
  'ownerId',
  'name',
  'callsign',
  'location',
  'targetExam',
  'examDate',
  'isOfficialDate',
  'background',
  'language',
  'morningPT',
  'libraryWindow',
  'familyWindow',
  'nightWindow',
  'theme',
  'soundEnabled',
  'hasCompletedOnboarding',
  'totalFocusMinutesThisWeek',
  'currentConversationId',
  'createdAt',
  'updatedAt',
];

const SYNC_RECORD_KEYS = [
  'ownerId',
  'collectionName',
  'itemId',
  'payload',
  'deleted',
  'createdAt',
  'updatedAt',
];

function hasExactKeys(obj: Record<string, any>, expected: string[]): boolean {
  const keys = Object.keys(obj);
  if (keys.length !== expected.length) return false;
  return expected.every((k) => Object.prototype.hasOwnProperty.call(obj, k));
}

export function evaluateUserProfileRule(
  operation: 'get' | 'create' | 'update' | 'delete',
  userId: string,
  incomingData: Record<string, any> | null,
  ctx: RuleEvalContext
): 'ALLOWED' | 'PERMISSION_DENIED' {
  if (!ctx.auth || ctx.auth.email_verified !== true) return 'PERMISSION_DENIED';
  if (!isValidId(userId) || userId !== ctx.auth.uid) return 'PERMISSION_DENIED';

  if (operation === 'delete') return 'PERMISSION_DENIED';

  if (operation === 'get') {
    if (ctx.existingDoc && ctx.existingDoc.ownerId !== ctx.auth.uid) return 'PERMISSION_DENIED';
    return 'ALLOWED';
  }

  if (!incomingData || !hasExactKeys(incomingData, USER_PROFILE_KEYS)) return 'PERMISSION_DENIED';
  if (!isValidId(incomingData.ownerId) || incomingData.ownerId !== ctx.auth.uid) return 'PERMISSION_DENIED';
  if (typeof incomingData.name !== 'string' || incomingData.name.length < 1 || incomingData.name.length > 100) return 'PERMISSION_DENIED';
  if (typeof incomingData.callsign !== 'string' || incomingData.callsign.length < 1 || incomingData.callsign.length > 100) return 'PERMISSION_DENIED';
  if (typeof incomingData.location !== 'string' || incomingData.location.length < 1 || incomingData.location.length > 200) return 'PERMISSION_DENIED';
  if (typeof incomingData.targetExam !== 'string' || incomingData.targetExam.length < 1 || incomingData.targetExam.length > 200) return 'PERMISSION_DENIED';
  if (typeof incomingData.examDate !== 'string' || !DATE_REGEX.test(incomingData.examDate)) return 'PERMISSION_DENIED';
  if (typeof incomingData.isOfficialDate !== 'boolean') return 'PERMISSION_DENIED';
  if (!['Commerce', 'Science', 'Arts'].includes(incomingData.background)) return 'PERMISSION_DENIED';
  if (!['English', 'Hinglish'].includes(incomingData.language)) return 'PERMISSION_DENIED';
  if (typeof incomingData.morningPT !== 'string' || incomingData.morningPT.length < 1 || incomingData.morningPT.length > 50) return 'PERMISSION_DENIED';
  if (typeof incomingData.libraryWindow !== 'string' || incomingData.libraryWindow.length < 1 || incomingData.libraryWindow.length > 50) return 'PERMISSION_DENIED';
  if (typeof incomingData.familyWindow !== 'string' || incomingData.familyWindow.length < 1 || incomingData.familyWindow.length > 50) return 'PERMISSION_DENIED';
  if (typeof incomingData.nightWindow !== 'string' || incomingData.nightWindow.length < 1 || incomingData.nightWindow.length > 50) return 'PERMISSION_DENIED';
  if (!['dark', 'light', 'cockpit_red'].includes(incomingData.theme)) return 'PERMISSION_DENIED';
  if (typeof incomingData.soundEnabled !== 'boolean') return 'PERMISSION_DENIED';
  if (typeof incomingData.hasCompletedOnboarding !== 'boolean') return 'PERMISSION_DENIED';
  if (!Number.isInteger(incomingData.totalFocusMinutesThisWeek) || incomingData.totalFocusMinutesThisWeek < 0 || incomingData.totalFocusMinutesThisWeek > 10080) {
    return 'PERMISSION_DENIED';
  }
  if (!isValidId(incomingData.currentConversationId)) return 'PERMISSION_DENIED';

  if (operation === 'create') {
    if (incomingData.createdAt !== ctx.requestTime || incomingData.updatedAt !== ctx.requestTime) {
      return 'PERMISSION_DENIED';
    }
    return 'ALLOWED';
  }

  if (operation === 'update') {
    if (!ctx.existingDoc || ctx.existingDoc.ownerId !== ctx.auth.uid) return 'PERMISSION_DENIED';
    if (incomingData.ownerId !== ctx.existingDoc.ownerId) return 'PERMISSION_DENIED';
    if (incomingData.createdAt !== ctx.existingDoc.createdAt) return 'PERMISSION_DENIED';
    if (incomingData.updatedAt !== ctx.requestTime) return 'PERMISSION_DENIED';
    return 'ALLOWED';
  }

  return 'PERMISSION_DENIED';
}

export function evaluateSyncRecordRule(
  operation: 'get' | 'list' | 'create' | 'update' | 'delete',
  userId: string,
  recordId: string,
  incomingData: Record<string, any> | null,
  ctx: RuleEvalContext
): 'ALLOWED' | 'PERMISSION_DENIED' {
  if (!ctx.auth || ctx.auth.email_verified !== true) return 'PERMISSION_DENIED';
  if (userId !== ctx.auth.uid) return 'PERMISSION_DENIED';

  if (operation === 'list') {
    if (!ctx.existingDoc || ctx.existingDoc.ownerId !== ctx.auth.uid) return 'PERMISSION_DENIED';
    return 'ALLOWED';
  }

  if (!isValidId(userId) || !isValidId(recordId)) return 'PERMISSION_DENIED';
  if (!ctx.parentUserDoc || ctx.parentUserDoc.ownerId !== ctx.auth.uid) return 'PERMISSION_DENIED';

  if (operation === 'get' || operation === 'delete') {
    if (!ctx.existingDoc || ctx.existingDoc.ownerId !== ctx.auth.uid) return 'PERMISSION_DENIED';
    return 'ALLOWED';
  }

  if (!incomingData || !hasExactKeys(incomingData, SYNC_RECORD_KEYS)) return 'PERMISSION_DENIED';
  if (!isValidId(incomingData.ownerId) || incomingData.ownerId !== ctx.auth.uid) return 'PERMISSION_DENIED';
  if (!ALLOWED_COLLECTION_NAMES.includes(incomingData.collectionName)) return 'PERMISSION_DENIED';
  if (!isValidId(incomingData.itemId)) return 'PERMISSION_DENIED';
  if (
    !incomingData.payload ||
    typeof incomingData.payload !== 'object' ||
    Array.isArray(incomingData.payload) ||
    Object.keys(incomingData.payload).length < 1 ||
    Object.keys(incomingData.payload).length > 50
  ) {
    return 'PERMISSION_DENIED';
  }
  if (typeof incomingData.deleted !== 'boolean') return 'PERMISSION_DENIED';

  if (operation === 'create') {
    if (incomingData.createdAt !== ctx.requestTime || incomingData.updatedAt !== ctx.requestTime) {
      return 'PERMISSION_DENIED';
    }
    return 'ALLOWED';
  }

  if (operation === 'update') {
    if (!ctx.existingDoc || ctx.existingDoc.ownerId !== ctx.auth.uid) return 'PERMISSION_DENIED';
    if (incomingData.ownerId !== ctx.existingDoc.ownerId) return 'PERMISSION_DENIED';
    if (incomingData.collectionName !== ctx.existingDoc.collectionName) return 'PERMISSION_DENIED';
    if (incomingData.itemId !== ctx.existingDoc.itemId) return 'PERMISSION_DENIED';
    if (incomingData.createdAt !== ctx.existingDoc.createdAt) return 'PERMISSION_DENIED';
    if (incomingData.updatedAt !== ctx.requestTime) return 'PERMISSION_DENIED';
    return 'ALLOWED';
  }

  return 'PERMISSION_DENIED';
}
