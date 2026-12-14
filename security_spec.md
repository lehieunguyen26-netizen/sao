# Security Specification — Personal Hub Firestore Rules

## 1. Data Invariants
1. Every document in `/users/{userId}` and its subcollections belongs exclusively to `request.auth.uid == userId` with `request.auth.token.email_verified == true`.
2. Every document stores an immutable `ownerId` equal to `userId` and `request.auth.uid`.
3. Every subcollection document requires the parent `/users/{userId}` profile document to exist (`existsAfter(...)` for atomic batch creation).
4. A `KnowledgeNote` cannot be created unless its referenced `topicId` exists in `/users/{userId}/topics/{topicId}`.
5. `createdAt` is immutable and must equal `request.time` on creation; `updatedAt` must equal `request.time` on creation and update.
6. Once an `IdeaItem` reaches terminal state `status == 'completed'`, subsequent updates are rejected.
7. All strings enforce strict min/max lengths; `tags` is capped at 10 items and `images` is capped at 3 items.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated read/write:** Request with `auth == null` -> `PERMISSION_DENIED`.
2. **Unverified email write:** Request with `auth.uid == userId` and `email_verified == false` -> `PERMISSION_DENIED`.
3. **Cross-user access:** User B (`uid_b`) reading or writing `/users/uid_a/notes/n1` -> `PERMISSION_DENIED`.
4. **Owner spoofing:** Create doc under `/users/uid_a/ideas/i1` with `ownerId: "uid_b"` -> `PERMISSION_DENIED`.
5. **Shadow field injection:** Create or update with undeclared key `isAdmin: true` -> `PERMISSION_DENIED`.
6. **Path ID poisoning:** Document ID > 128 chars or containing invalid characters (`../`) -> `PERMISSION_DENIED`.
7. **Orphan note creation:** Create `KnowledgeNote` with non-existent `topicId` -> `PERMISSION_DENIED`.
8. **Timestamp forgery:** Create doc with client-forged `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
9. **Immutable owner tampering:** Update doc changing `ownerId` or `createdAt` -> `PERMISSION_DENIED`.
10. **Terminal state mutation:** Update an `IdeaItem` whose existing `status == 'completed'` -> `PERMISSION_DENIED`.
11. **Array / string exhaustion:** Create `KnowledgeNote` with 4 images (`> 3`) or `title` > 160 chars -> `PERMISSION_DENIED`.
12. **Blanket list query without owner constraint:** Querying another user's subcollection -> `PERMISSION_DENIED`.
