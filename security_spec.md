# Doodlewood Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. Every document under `/studios/{uid}` and its subcollections (`profiles`, `creations`, `scenes`, `assets`) belongs strictly to the authenticated user whose `request.auth.uid == uid` and whose `ownerUid` equals `request.auth.uid`.
2. Subcollection documents (`profiles`, `creations`, `scenes`, `assets`) can only be created or updated when the parent `/studios/{uid}` document exists and its `ownerUid == request.auth.uid` (Master Gate).
3. All write operations require `request.auth.token.email_verified == true`.
4. All document IDs (`uid`, `profileId`, `creationId`, `sceneId`, `assetId`) must match `^[a-zA-Z0-9_\-]+$` and be `<= 128` characters.
5. `ownerUid`, entity ID, and `createdAt` are strictly immutable after creation; `createdAt` must equal `request.time` on create, and `updatedAt` must equal `request.time` on both create and update.
6. No PII (`email`, `phone`, `address`) is stored in any collection; all reads (`get` and `list`) explicitly validate `resource.data.ownerUid == request.auth.uid`.
7. Every string and list has explicit upper-bound `.size()` limits to prevent resource poisoning.

## 2. The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated read/write**: Any request with `request.auth == null` targeting `/studios/u1`.
2. **Cross-user read**: Authenticated user `u2` attempting `get` or `list` on `/studios/u1/creations`.
3. **Owner UID spoofing**: User `u1` creating `/studios/u1/creations/c1` with `{ ownerUid: "u2", ... }`.
4. **Unverified email write**: Authenticated user with `email_verified: false` attempting to create `/studios/u1`.
5. **Shadow / ghost field injection**: Creating `/studios/u1` with an extra key `{ isAdmin: true }`.
6. **Orphaned subcollection write**: Creating `/studios/u1/profiles/p1` before parent `/studios/u1` exists.
7. **ID poisoning**: Creating `/studios/u1/creations/bad$id..with.chars` or an ID > 128 chars.
8. **Immutable field tampering**: Updating `/studios/u1/creations/c1` to change `createdAt` or `ownerUid`.
9. **Client-forged timestamp**: Creating `/studios/u1` with `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()`.
10. **Enum / type poisoning on update**: Updating `/studios/u1` with `{ deskTheme: "hax" }` or `{ calm: "yes" }`.
11. **Array overflow / type poisoning**: Creating `/studios/u1/profiles/p1` with `earnedBadgeIds` containing 50 items or non-string `[123]`.
12. **Resource size exhaustion**: Creating `/studios/u1/assets/a1` with `dataUrl` exceeding 180,000 characters or `name` > 100 characters.
