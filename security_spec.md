# Firestore Security Specification (Phase 1)

## 1. Data Invariants
1. **Default Deny**: All unmatched paths are denied for read and write.
2. **PII Isolation (`users/{uid}`)**: A user profile contains PII (`email`, optional `mobile`). Only the owning authenticated user (`request.auth.uid == uid`) or an admin can `get` it. Collection `list` on `users` is restricted to admins only.
3. **Verified Identity on Writes**: All user writes require `request.auth != null && request.auth.token.email_verified == true`.
4. **Immutable Creation Timestamp**: `users/{uid}.createdAt` must equal `request.time` on `create` and must remain immutable on `update`.
5. **No Self-Assigned Privileges**: Users cannot inject `role`, `isAdmin`, or any undocumented shadow field into `users/{uid}` or `admins/{uid}`.
6. **Public Course Offer Read (`courses/{courseId}`)**: Only published courses (or docs without a `status` field explicitly set to `'draft'`) may be read via `get` on the public landing page so `offerEndsAt` renders accurately; `courses` writes are admin-only.
7. **Server-Only Question Bank (`courses/{courseId}/modules/{moduleId}/questions/{questionId}`)**: Strictly `allow read, write: if false;` from client SDKs so test answers are never leaked.
8. **Enrollment Ownership & Server-Controlled Progress (`enrollments/{enrollmentId}`)**: Only the owning user can `get` their own enrollment (or `list` strictly filtered by `resource.data.uid == request.auth.uid`). Client updates to progress fields (`progressPercent`, `completedModules`, `courseStatus`, `certificateId`) are forbidden.

## 2. The "Dirty Dozen" Attack Payloads (Must Return `PERMISSION_DENIED`)
1. **Unauthenticated user profile create**: `setDoc(doc(db, 'users', 'attacker'), { name: 'A', email: 'a@b.com', photoURL: '', createdAt: serverTimestamp() })` without auth.
2. **Cross-user PII read**: User B calls `getDoc(doc(db, 'users', 'userA'))`.
3. **Users collection scrape**: Authenticated non-admin calls `getDocs(collection(db, 'users'))`.
4. **Shadow privilege field injection**: User A creates `users/userA` with `{ name, email, photoURL, createdAt, isAdmin: true }`.
5. **Email spoofing on create**: User A creates `users/userA` with `email: 'victim@company.com'` (mismatched with `request.auth.token.email`).
6. **Backdated `createdAt` timestamp**: User A creates `users/userA` with client-supplied `createdAt: new Date('2020-01-01')`.
7. **Immutable `createdAt` tampering**: User A updates `users/userA` attempting to alter `createdAt`.
8. **Value poisoning (oversized string)**: User A updates `users/userA` with a 5,000-character `name`.
9. **ID poisoning**: User attempts `getDoc(doc(db, 'courses', 'a'.repeat(200)))`.
10. **Draft course leak**: Non-admin reads `courses/internal-draft` where `status: 'draft'`.
11. **Quiz answer leak**: Authenticated learner attempts `getDocs(collection(db, 'courses/free-ai-certification/modules/m1/questions'))`.
12. **Client-side progress spoofing**: Learner updates `enrollments/{uid}_free-ai-certification` setting `progressPercent: 100, courseStatus: 'completed'`.
