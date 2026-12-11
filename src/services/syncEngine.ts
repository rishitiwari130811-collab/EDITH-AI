import {
  doc,
  collection,
  query,
  where,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { auth, db, OperationType, handleFirestoreError } from '../firebase';
import {
  SyncCollectionName,
  buildSyncRecordId,
  sanitizeId,
  sanitizePayloadMap,
  sanitizeUserProfileForCloud,
} from '../utils/syncValidation';
import { UserProfile } from '../types';

export type SyncStatus = 'local_only' | 'syncing' | 'synced' | 'offline_cached' | 'error';

export interface OfflineQueueItem {
  recordId: string;
  collectionName: SyncCollectionName | 'user_profile';
  itemId: string;
  queuedAt: string;
}

const OFFLINE_QUEUE_KEY = 'officer_offline_queue_v1';
const LAST_SYNCED_KEY = 'officer_last_synced_at';

export function loadOfflineQueue(): Record<string, OfflineQueueItem> {
  try {
    const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveOfflineQueue(queue: Record<string, OfflineQueueItem>) {
  try {
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // Ignore storage quota errors
  }
}

export function enqueueOfflineMutation(
  collectionName: SyncCollectionName | 'user_profile',
  itemId: string = 'singleton'
): number {
  const queue = loadOfflineQueue();
  const recordId =
    collectionName === 'user_profile'
      ? 'user_profile'
      : buildSyncRecordId(collectionName, itemId);
  queue[recordId] = {
    recordId,
    collectionName,
    itemId: sanitizeId(itemId),
    queuedAt: new Date().toISOString(),
  };
  saveOfflineQueue(queue);
  return Object.keys(queue).length;
}

export function removeOfflineMutation(recordId: string): number {
  const queue = loadOfflineQueue();
  delete queue[recordId];
  saveOfflineQueue(queue);
  return Object.keys(queue).length;
}

export function clearOfflineQueue() {
  saveOfflineQueue({});
}

export function getLastSyncedAt(): string | null {
  try {
    return localStorage.getItem(LAST_SYNCED_KEY);
  } catch {
    return null;
  }
}

export function setLastSyncedAt(iso: string) {
  try {
    localStorage.setItem(LAST_SYNCED_KEY, iso);
  } catch {
    // Ignore
  }
}

export class CloudSyncManager {
  private uid: string | null = null;
  private knownProfileExists = false;
  private knownRecordIds = new Set<string>();
  private lastPushedHashes = new Map<string, string>();
  private lastServerPayloadHash = '';
  private unsubProfile: Unsubscribe | null = null;
  private unsubRecords: Unsubscribe | null = null;
  private sseSource: EventSource | null = null;
  private isApplyingRemote = false;

  public getIsApplyingRemote(): boolean {
    return this.isApplyingRemote;
  }

  public stopListeners() {
    if (this.unsubProfile) {
      this.unsubProfile();
      this.unsubProfile = null;
    }
    if (this.unsubRecords) {
      this.unsubRecords();
      this.unsubRecords = null;
    }
    if (this.sseSource) {
      this.sseSource.close();
      this.sseSource = null;
    }
    this.uid = null;
    this.knownProfileExists = false;
    this.knownRecordIds.clear();
    this.lastPushedHashes.clear();
  }

  /**
   * Pushes full state to the Express real-time sync endpoint (`/api/sync/:uid`)
   * so cross-device and real-time sync work even when GCP Token Service API is disabled.
   */
  public async pushToBackendSyncServer(
    uid: string,
    profile: UserProfile,
    totalFocusMinutesThisWeek: number,
    currentConversationId: string,
    collections: Record<SyncCollectionName, any[]>
  ): Promise<number> {
    const sanitizedProfile = sanitizeUserProfileForCloud(
      profile,
      totalFocusMinutesThisWeek,
      currentConversationId
    );
    const bodyObj = {
      profile: sanitizedProfile,
      totalFocusMinutesThisWeek: sanitizedProfile.totalFocusMinutesThisWeek,
      currentConversationId: sanitizedProfile.currentConversationId,
      collections,
    };
    const payloadHash = JSON.stringify(bodyObj);
    if (this.lastServerPayloadHash === payloadHash) {
      clearOfflineQueue();
      const total = Object.values(collections).reduce(
        (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
        0
      );
      return total;
    }

    const res = await fetch(`/api/sync/${encodeURIComponent(uid)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payloadHash,
    });
    if (!res.ok) {
      throw new Error(`Sync server responded with ${res.status}`);
    }
    const data = await res.json();
    this.lastServerPayloadHash = payloadHash;
    clearOfflineQueue();
    return Number(data.totalRecords) || 0;
  }

  /**
   * Ensures the parent `/users/{uid}` document exists in Firestore before any
   * subcollection `/users/{uid}/syncRecords/{recordId}` writes occur (Master Gate invariant).
   */
  public async ensureUserProfileDoc(
    uid: string,
    profile: UserProfile,
    totalFocusMinutesThisWeek: number,
    currentConversationId: string
  ): Promise<void> {
    if (!auth.currentUser || auth.currentUser.uid !== uid) return;

    const profilePath = `users/${uid}`;
    const profileRef = doc(db, 'users', uid);
    const sanitized = sanitizeUserProfileForCloud(
      profile,
      totalFocusMinutesThisWeek,
      currentConversationId
    );
    const hash = JSON.stringify(sanitized);

    if (!this.knownProfileExists) {
      try {
        const snap = await getDoc(profileRef);
        if (snap.exists()) {
          this.knownProfileExists = true;
        }
      } catch (error) {
        if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
          handleFirestoreError(error, OperationType.GET, profilePath);
        }
        return;
      }
    }

    if (this.lastPushedHashes.get('__profile__') === hash && this.knownProfileExists) {
      removeOfflineMutation('user_profile');
      return;
    }

    try {
      if (this.knownProfileExists) {
        await updateDoc(profileRef, {
          ...sanitized,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(profileRef, {
          ownerId: uid,
          ...sanitized,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        this.knownProfileExists = true;
      }
      this.lastPushedHashes.set('__profile__', hash);
      removeOfflineMutation('user_profile');
    } catch (error) {
      if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
        handleFirestoreError(
          error,
          this.knownProfileExists ? OperationType.UPDATE : OperationType.CREATE,
          profilePath
        );
      }
    }
  }

  /**
   * Synchronizes a single collection's array of records to `/users/{uid}/syncRecords/{recordId}`.
   */
  public async syncCollectionRecords(
    uid: string,
    collectionName: SyncCollectionName,
    items: Record<string, any>[],
    idField: string = 'id'
  ): Promise<number> {
    if (!uid || this.isApplyingRemote || !this.knownProfileExists) return 0;
    if (!auth.currentUser || auth.currentUser.uid !== uid) return 0;

    let syncedCount = 0;
    const currentItemIds = new Set<string>();

    for (const rawItem of items) {
      if (!rawItem || typeof rawItem !== 'object') continue;
      const rawId = String(rawItem[idField] || 'singleton');
      const itemId = sanitizeId(rawId);
      const recordId = buildSyncRecordId(collectionName, itemId);
      currentItemIds.add(recordId);

      const cleanPayload = sanitizePayloadMap(rawItem);
      const hash = JSON.stringify({ p: cleanPayload, d: false });

      if (this.lastPushedHashes.get(recordId) === hash && this.knownRecordIds.has(recordId)) {
        removeOfflineMutation(recordId);
        continue;
      }

      const recordPath = `users/${uid}/syncRecords/${recordId}`;
      const recordRef = doc(db, 'users', uid, 'syncRecords', recordId);

      try {
        if (this.knownRecordIds.has(recordId)) {
          await updateDoc(recordRef, {
            payload: cleanPayload,
            deleted: false,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(recordRef, {
            ownerId: uid,
            collectionName,
            itemId,
            payload: cleanPayload,
            deleted: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          this.knownRecordIds.add(recordId);
        }
        this.lastPushedHashes.set(recordId, hash);
        removeOfflineMutation(recordId);
        syncedCount++;
      } catch (error) {
        if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
          handleFirestoreError(
            error,
            this.knownRecordIds.has(recordId) ? OperationType.UPDATE : OperationType.CREATE,
            recordPath
          );
        }
      }
    }

    return syncedCount;
  }

  /**
   * Starts real-time synchronization for `uid` using both the Express SSE stream
   * (`/api/sync/:uid/stream`) and Firestore `onSnapshot` (when Firestore Auth token is valid).
   */
  public async startRealtimeSync(
    uid: string,
    firestoreTokenValid: boolean,
    callbacks: {
      onProfileUpdate: (
        profileUpdates: Partial<UserProfile>,
        totalFocusMinutes?: number,
        currentConvId?: string
      ) => void;
      onRecordsSnapshot: (
        groupedByCollection: Partial<Record<SyncCollectionName, any[]>>,
        totalCloudDocs: number,
        fromCache: boolean,
        hasPendingWrites: boolean
      ) => void;
      onStatusChange: (status: SyncStatus, lastSynced?: string) => void;
      getInitialLocalState: () => {
        profile: UserProfile;
        totalFocusMinutesThisWeek: number;
        currentConversationId: string;
        collections: Record<SyncCollectionName, any[]>;
      };
    }
  ) {
    this.stopListeners();
    this.uid = uid;
    callbacks.onStatusChange('syncing');

    const initialLocal = callbacks.getInitialLocalState();

    // 1. Connect to Real-Time Backend Sync Server + SSE Stream
    try {
      const res = await fetch(`/api/sync/${encodeURIComponent(uid)}`);
      if (res.ok) {
        const json = await res.json();
        if (json.exists && json.data) {
          const remote = json.data;
          this.isApplyingRemote = true;
          try {
            if (remote.profile) {
              callbacks.onProfileUpdate(
                remote.profile,
                remote.totalFocusMinutesThisWeek,
                remote.currentConversationId
              );
            }
            if (remote.collections) {
              const totalCount = Object.values(remote.collections).reduce(
                (sum: number, arr: any) => sum + (Array.isArray(arr) ? arr.length : 0),
                0
              );
              callbacks.onRecordsSnapshot(remote.collections, totalCount, false, false);
            }
          } finally {
            this.isApplyingRemote = false;
          }
        } else {
          // Seed server with initial local state
          const count = await this.pushToBackendSyncServer(
            uid,
            initialLocal.profile,
            initialLocal.totalFocusMinutesThisWeek,
            initialLocal.currentConversationId,
            initialLocal.collections
          );
          callbacks.onRecordsSnapshot({}, count, false, false);
        }
        const nowIso = new Date().toISOString();
        setLastSyncedAt(nowIso);
        callbacks.onStatusChange('synced', nowIso);
      }
    } catch {
      callbacks.onStatusChange('offline_cached');
    }

    // Attach SSE real-time stream
    if (typeof EventSource !== 'undefined') {
      try {
        const es = new EventSource(`/api/sync/${encodeURIComponent(uid)}/stream`);
        es.onmessage = (event) => {
          try {
            const remote = JSON.parse(event.data);
            const checkObj = {
              profile: remote.profile,
              totalFocusMinutesThisWeek: remote.totalFocusMinutesThisWeek,
              currentConversationId: remote.currentConversationId,
              collections: remote.collections,
            };
            const incomingHash = JSON.stringify(checkObj);
            if (incomingHash === this.lastServerPayloadHash) return;
            this.lastServerPayloadHash = incomingHash;

            this.isApplyingRemote = true;
            try {
              if (remote.profile) {
                callbacks.onProfileUpdate(
                  remote.profile,
                  remote.totalFocusMinutesThisWeek,
                  remote.currentConversationId
                );
              }
              if (remote.collections) {
                const totalCount = Object.values(remote.collections).reduce(
                  (sum: number, arr: any) => sum + (Array.isArray(arr) ? arr.length : 0),
                  0
                );
                callbacks.onRecordsSnapshot(remote.collections, totalCount, false, false);
              }
              const nowIso = remote.updatedAt || new Date().toISOString();
              setLastSyncedAt(nowIso);
              callbacks.onStatusChange('synced', nowIso);
            } finally {
              this.isApplyingRemote = false;
            }
          } catch {
            // Ignore malformed SSE payload
          }
        };
        this.sseSource = es;
      } catch {
        // Ignore EventSource errors when offline
      }
    }

    // 2. If Firestore Auth Token is active in this GCP project, also attach Firestore listeners
    if (!firestoreTokenValid || !auth.currentUser || auth.currentUser.uid !== uid) {
      return;
    }

    const profilePath = `users/${uid}`;
    const profileRef = doc(db, 'users', uid);
    const recordsPath = `users/${uid}/syncRecords`;
    const recordsColRef = collection(db, 'users', uid, 'syncRecords');
    const recordsQuery = query(recordsColRef, where('ownerId', '==', uid));

    try {
      const profileSnap = await getDoc(profileRef);
      if (profileSnap.exists()) {
        this.knownProfileExists = true;
      }

      const recordsSnap = await getDocs(recordsQuery);
      recordsSnap.forEach((docSnap) => {
        this.knownRecordIds.add(docSnap.id);
      });

      await this.ensureUserProfileDoc(
        uid,
        initialLocal.profile,
        initialLocal.totalFocusMinutesThisWeek,
        initialLocal.currentConversationId
      );

      if (this.knownRecordIds.size === 0) {
        const colNames = Object.keys(initialLocal.collections) as SyncCollectionName[];
        for (const colName of colNames) {
          const list = initialLocal.collections[colName] || [];
          await this.syncCollectionRecords(uid, colName, list);
        }
      }
    } catch (error) {
      if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
        handleFirestoreError(error, OperationType.GET, profilePath);
      }
      return;
    }

    this.unsubProfile = onSnapshot(
      profileRef,
      { includeMetadataChanges: true },
      (docSnap) => {
        if (!docSnap.exists()) return;
        this.knownProfileExists = true;
        const data = docSnap.data();
        const sanitizedIncoming = sanitizeUserProfileForCloud(
          data as unknown as UserProfile,
          data.totalFocusMinutesThisWeek ?? 0,
          data.currentConversationId ?? 'conv_session_1'
        );
        const incomingHash = JSON.stringify(sanitizedIncoming);

        if (this.lastPushedHashes.get('__profile__') !== incomingHash) {
          this.lastPushedHashes.set('__profile__', incomingHash);
          this.isApplyingRemote = true;
          try {
            callbacks.onProfileUpdate(
              {
                name: sanitizedIncoming.name,
                callsign: sanitizedIncoming.callsign,
                location: sanitizedIncoming.location,
                targetExam: sanitizedIncoming.targetExam,
                examDate: sanitizedIncoming.examDate,
                isOfficialDate: sanitizedIncoming.isOfficialDate,
                background: sanitizedIncoming.background,
                language: sanitizedIncoming.language,
                morningPT: sanitizedIncoming.morningPT,
                libraryWindow: sanitizedIncoming.libraryWindow,
                familyWindow: sanitizedIncoming.familyWindow,
                nightWindow: sanitizedIncoming.nightWindow,
                theme: sanitizedIncoming.theme,
                soundEnabled: sanitizedIncoming.soundEnabled,
                hasCompletedOnboarding: sanitizedIncoming.hasCompletedOnboarding,
              },
              sanitizedIncoming.totalFocusMinutesThisWeek,
              sanitizedIncoming.currentConversationId
            );
          } finally {
            this.isApplyingRemote = false;
          }
        }
      },
      (error) => {
        if (error.message.toLowerCase().includes('permission')) {
          handleFirestoreError(error, OperationType.GET, profilePath);
        }
      }
    );

    this.unsubRecords = onSnapshot(
      recordsQuery,
      { includeMetadataChanges: true },
      (querySnap) => {
        const grouped: Partial<Record<SyncCollectionName, any[]>> = {};
        let totalActive = 0;

        querySnap.forEach((docSnap) => {
          this.knownRecordIds.add(docSnap.id);
          const data = docSnap.data();
          const colName = data.collectionName as SyncCollectionName;
          const isDeleted = Boolean(data.deleted);
          const payload = data.payload;

          const hash = JSON.stringify(isDeleted ? { d: true } : { p: payload, d: false });
          this.lastPushedHashes.set(docSnap.id, hash);

          if (!isDeleted && payload && typeof payload === 'object') {
            if (!grouped[colName]) {
              grouped[colName] = [];
            }
            grouped[colName]!.push(payload);
            totalActive++;
          }
        });

        this.isApplyingRemote = true;
        try {
          callbacks.onRecordsSnapshot(
            grouped,
            totalActive,
            querySnap.metadata.fromCache,
            querySnap.metadata.hasPendingWrites
          );
          if (!querySnap.metadata.fromCache && !querySnap.metadata.hasPendingWrites) {
            const nowIso = new Date().toISOString();
            setLastSyncedAt(nowIso);
            callbacks.onStatusChange('synced', nowIso);
          }
        } finally {
          this.isApplyingRemote = false;
        }
      },
      (error) => {
        if (error.message.toLowerCase().includes('permission')) {
          handleFirestoreError(error, OperationType.LIST, recordsPath);
        }
      }
    );
  }
}

export const cloudSyncManager = new CloudSyncManager();
