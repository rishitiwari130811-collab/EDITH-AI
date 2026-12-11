import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateUserProfileRule,
  evaluateSyncRecordRule,
  sanitizeId,
  sanitizePayloadMap,
  sanitizeUserProfileForCloud,
  buildSyncRecordId,
} from './syncValidation';
import { DEFAULT_PROFILE } from '../data/initialData';

const SERVER_TIME = '2026-10-25T04:00:00.000Z';

function makeValidProfilePayload(ownerId = 'user_1', createdAt = SERVER_TIME, updatedAt = SERVER_TIME) {
  return {
    ownerId,
    ...sanitizeUserProfileForCloud(DEFAULT_PROFILE, 345, 'conv_session_1'),
    createdAt,
    updatedAt,
  };
}

function makeValidSyncRecordPayload(ownerId = 'user_1', createdAt = SERVER_TIME, updatedAt = SERVER_TIME) {
  return {
    ownerId,
    collectionName: 'tasks',
    itemId: 't-1',
    payload: { id: 't-1', title: 'Trigonometry Drill', completed: false },
    deleted: false,
    createdAt,
    updatedAt,
  };
}

test('Dirty Dozen #1: Unauthenticated write returns PERMISSION_DENIED', () => {
  const res = evaluateUserProfileRule('create', 'user_1', makeValidProfilePayload(), {
    auth: null,
    requestTime: SERVER_TIME,
  });
  assert.equal(res, 'PERMISSION_DENIED');
});

test('Dirty Dozen #2: Unverified email spoof returns PERMISSION_DENIED', () => {
  const res = evaluateUserProfileRule('create', 'user_1', makeValidProfilePayload(), {
    auth: { uid: 'user_1', email_verified: false },
    requestTime: SERVER_TIME,
  });
  assert.equal(res, 'PERMISSION_DENIED');
});

test('Dirty Dozen #3: Cross-user profile access returns PERMISSION_DENIED', () => {
  const res = evaluateUserProfileRule('get', 'user_1', null, {
    auth: { uid: 'user_2', email_verified: true },
    requestTime: SERVER_TIME,
    existingDoc: makeValidProfilePayload('user_1'),
  });
  assert.equal(res, 'PERMISSION_DENIED');
});

test('Dirty Dozen #4: Identity spoofing in payload (ownerId mismatch) returns PERMISSION_DENIED', () => {
  const res = evaluateUserProfileRule('create', 'user_1', makeValidProfilePayload('user_2'), {
    auth: { uid: 'user_1', email_verified: true },
    requestTime: SERVER_TIME,
  });
  assert.equal(res, 'PERMISSION_DENIED');
});

test('Dirty Dozen #5: Shadow / Ghost field injection returns PERMISSION_DENIED', () => {
  const malicious = {
    ...makeValidProfilePayload('user_1'),
    isAdmin: true,
  };
  const res = evaluateUserProfileRule('create', 'user_1', malicious, {
    auth: { uid: 'user_1', email_verified: true },
    requestTime: SERVER_TIME,
  });
  assert.equal(res, 'PERMISSION_DENIED');
});

test('Dirty Dozen #6: Path ID poisoning with illegal characters returns PERMISSION_DENIED', () => {
  const res = evaluateSyncRecordRule('create', 'user_1', 'bad$id!@#', makeValidSyncRecordPayload('user_1'), {
    auth: { uid: 'user_1', email_verified: true },
    requestTime: SERVER_TIME,
    parentUserDoc: { ownerId: 'user_1' },
  });
  assert.equal(res, 'PERMISSION_DENIED');
});

test('Dirty Dozen #7: Orphaned subcollection write without parent user doc returns PERMISSION_DENIED', () => {
  const res = evaluateSyncRecordRule('create', 'user_1', 'tasks__t-1', makeValidSyncRecordPayload('user_1'), {
    auth: { uid: 'user_1', email_verified: true },
    requestTime: SERVER_TIME,
    parentUserDoc: null,
  });
  assert.equal(res, 'PERMISSION_DENIED');
});

test('Dirty Dozen #8: Value poisoning on update (invalid type for focus minutes) returns PERMISSION_DENIED', () => {
  const existing = makeValidProfilePayload('user_1', '2026-10-20T00:00:00.000Z', '2026-10-20T00:00:00.000Z');
  const poisoned = {
    ...existing,
    totalFocusMinutesThisWeek: '999999' as any,
    updatedAt: SERVER_TIME,
  };
  const res = evaluateUserProfileRule('update', 'user_1', poisoned, {
    auth: { uid: 'user_1', email_verified: true },
    requestTime: SERVER_TIME,
    existingDoc: existing,
  });
  assert.equal(res, 'PERMISSION_DENIED');
});

test('Dirty Dozen #9: Immutable field mutation (changing createdAt on update) returns PERMISSION_DENIED', () => {
  const existing = makeValidSyncRecordPayload('user_1', '2026-10-20T00:00:00.000Z', '2026-10-20T00:00:00.000Z');
  const mutated = {
    ...existing,
    createdAt: SERVER_TIME, // Attempting to overwrite createdAt
    updatedAt: SERVER_TIME,
  };
  const res = evaluateSyncRecordRule('update', 'user_1', 'tasks__t-1', mutated, {
    auth: { uid: 'user_1', email_verified: true },
    requestTime: SERVER_TIME,
    parentUserDoc: { ownerId: 'user_1' },
    existingDoc: existing,
  });
  assert.equal(res, 'PERMISSION_DENIED');
});

test('Dirty Dozen #10: Forged client timestamp on update returns PERMISSION_DENIED', () => {
  const existing = makeValidSyncRecordPayload('user_1', '2026-10-20T00:00:00.000Z', '2026-10-20T00:00:00.000Z');
  const forged = {
    ...existing,
    updatedAt: '2099-01-01T00:00:00.000Z',
  };
  const res = evaluateSyncRecordRule('update', 'user_1', 'tasks__t-1', forged, {
    auth: { uid: 'user_1', email_verified: true },
    requestTime: SERVER_TIME,
    parentUserDoc: { ownerId: 'user_1' },
    existingDoc: existing,
  });
  assert.equal(res, 'PERMISSION_DENIED');
});

test('Dirty Dozen #11: Invalid collectionName enum in SyncRecordDoc returns PERMISSION_DENIED', () => {
  const badCol = {
    ...makeValidSyncRecordPayload('user_1'),
    collectionName: 'unauthorized_table',
  };
  const res = evaluateSyncRecordRule('create', 'user_1', 'tasks__t-1', badCol, {
    auth: { uid: 'user_1', email_verified: true },
    requestTime: SERVER_TIME,
    parentUserDoc: { ownerId: 'user_1' },
  });
  assert.equal(res, 'PERMISSION_DENIED');
});

test('Dirty Dozen #12: Blanket list query scraping against another user returns PERMISSION_DENIED', () => {
  const res = evaluateSyncRecordRule('list', 'user_1', '', null, {
    auth: { uid: 'user_2', email_verified: true },
    requestTime: SERVER_TIME,
    existingDoc: makeValidSyncRecordPayload('user_1'),
  });
  assert.equal(res, 'PERMISSION_DENIED');
});

test('Valid create, first-time get (resource == null), and update operations succeed when all invariants hold', () => {
  // First-time sign-in: getDoc on /users/user_1 when document does not exist yet (resource == null)
  const firstGetRes = evaluateUserProfileRule('get', 'user_1', null, {
    auth: { uid: 'user_1', email_verified: true },
    requestTime: SERVER_TIME,
    existingDoc: null,
  });
  assert.equal(firstGetRes, 'ALLOWED');

  const createProfileRes = evaluateUserProfileRule('create', 'user_1', makeValidProfilePayload('user_1'), {
    auth: { uid: 'user_1', email_verified: true },
    requestTime: SERVER_TIME,
  });
  assert.equal(createProfileRes, 'ALLOWED');

  const createRecRes = evaluateSyncRecordRule('create', 'user_1', buildSyncRecordId('tasks', 't-1'), makeValidSyncRecordPayload('user_1'), {
    auth: { uid: 'user_1', email_verified: true },
    requestTime: SERVER_TIME,
    parentUserDoc: { ownerId: 'user_1' },
  });
  assert.equal(createRecRes, 'ALLOWED');

  const existingRec = makeValidSyncRecordPayload('user_1', '2026-10-20T00:00:00.000Z', '2026-10-20T00:00:00.000Z');
  const updatedRec = {
    ...existingRec,
    payload: sanitizePayloadMap({ id: 't-1', title: 'Trigonometry Drill', completed: true, optionalUndefined: undefined }),
    updatedAt: SERVER_TIME,
  };
  const updateRecRes = evaluateSyncRecordRule('update', 'user_1', buildSyncRecordId('tasks', 't-1'), updatedRec, {
    auth: { uid: 'user_1', email_verified: true },
    requestTime: SERVER_TIME,
    parentUserDoc: { ownerId: 'user_1' },
    existingDoc: existingRec,
  });
  assert.equal(updateRecRes, 'ALLOWED');
  assert.equal(sanitizeId('bad id/with$chars'), 'bad_id_with_chars');
});
