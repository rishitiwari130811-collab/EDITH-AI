# OFFICER OS — Firestore Zero-Trust Security Specification

## 1. Data Invariants
1. **Authentication & Verification Gate**: Every read and write operation requires `request.auth != null` and `request.auth.token.email_verified == true`.
2. **Master Gate & Relational Ownership**:
   - A `UserProfileDoc` at `/users/{userId}` can only be read, created, or updated when `userId == request.auth.uid` and `ownerId == request.auth.uid`.
   - A `SyncRecordDoc` at `/users/{userId}/syncRecords/{recordId}` can only be accessed when `userId == request.auth.uid`, `ownerId == request.auth.uid`, and (for single-doc operations) the parent `/users/{userId}` document exists and its `ownerId == request.auth.uid`.
3. **Strict Schema & Anti-Update-Gap**:
   - Every create and update must pass `isValidUserProfile(incoming())` or `isValidSyncRecord(incoming())`, enforcing exact key sets (`hasAll` and `hasOnly`), string length bounds, regex patterns, and enum constraints.
4. **Immutability & Temporal Integrity**:
   - `ownerId` and `createdAt` are immutable on update (`incoming().ownerId == existing().ownerId && incoming().createdAt == existing().createdAt`).
   - `createdAt == request.time` on `create`, and `updatedAt == request.time` on both `create` and `update`.
5. **Path Variable Hardening**:
   - `isValidId(userId)` and `isValidId(recordId)` validate single-document target path IDs (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Payloads
1. **Unauthenticated Write (`payload_01_unauth`)**: Attempting to create `/users/user_1` with `auth = null` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof (`payload_02_unverified_email`)**: Authenticated as `user_1` with `email_verified: false` -> `PERMISSION_DENIED`.
3. **Cross-User Profile Read/Write (`payload_03_cross_user`)**: Authenticated as `user_2` attempting to read or write `/users/user_1` -> `PERMISSION_DENIED`.
4. **Identity Spoofing in Payload (`payload_04_owner_spoof`)**: Authenticated as `user_1` writing `/users/user_1` with `ownerId: "user_2"` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection (`payload_05_shadow_field`)**: Sending `isAdmin: true` or `role: "superadmin"` in `UserProfileDoc` or `SyncRecordDoc` -> `PERMISSION_DENIED`.
6. **Path ID Poisoning (`payload_06_id_poisoning`)**: Creating `/users/user_1/syncRecords/bad$id!@#` -> `PERMISSION_DENIED`.
7. **Orphaned Subcollection Write (`payload_07_orphaned_sync_record`)**: Creating `/users/user_1/syncRecords/rec_1` when parent `/users/user_1` does not exist -> `PERMISSION_DENIED`.
8. **Value Poisoning on Update (`payload_08_value_poisoning`)**: Updating `totalFocusMinutesThisWeek` with a string `"999999"` or negative number `-10` -> `PERMISSION_DENIED`.
9. **Immutable Field Mutation (`payload_09_immutable_mutation`)**: Updating `createdAt` or `ownerId` on an existing document -> `PERMISSION_DENIED`.
10. **Forged Client Timestamp (`payload_10_forged_timestamp`)**: Sending a past or future `updatedAt` instead of `request.time` -> `PERMISSION_DENIED`.
11. **Invalid Collection Enum (`payload_11_invalid_collection`)**: Creating a `SyncRecordDoc` with `collectionName: "arbitrary_collection"` -> `PERMISSION_DENIED`.
12. **Blanket List Query Scraping (`payload_12_unscoped_list`)**: Querying `/users/user_2/syncRecords` as `user_1` -> `PERMISSION_DENIED`.
