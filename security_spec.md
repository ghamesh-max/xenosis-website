# Firestore Security Specification (Phase 1, Phase 2 & Phase 3)

## 1. Data Invariants
1. **Default Deny**: All unmatched paths are denied for read and write.
2. **PII Isolation (`users/{uid}`)**: A user profile contains PII (`email`, optional `mobile`, optional `fullName`). Only the owning authenticated user (`request.auth.uid == uid`) or an admin can `get` it. Collection `list` on `users` is restricted to admins only.
3. **Verified Identity on Writes**: All user writes require `request.auth != null && request.auth.token.email_verified == true`.
4. **Immutable Creation Timestamp**: `users/{uid}.createdAt` must equal `request.time` on `create` and must remain immutable on `update`.
5. **No Self-Assigned Privileges**: Users cannot inject `role`, `isAdmin`, or any undocumented shadow field into `users/{uid}` or `admins/{uid}`.
6. **Public Course Offer Read (`courses/{courseId}`)**: Only published courses (or docs without a `status` field explicitly set to `'draft'`) may be read via `get` on the public landing page so `offerEndsAt` renders accurately; `courses` writes are admin-only.
7. **Server-Only Question Bank (`courses/{courseId}/modules/{moduleId}/questions/{questionId}`)**: Strictly `allow read, write: if false;` from client SDKs so test answers are never leaked.
8. **Enrollment Ownership, Offer Window & Server-Controlled Progress (`enrollments/{uid}_{courseId}`)**:
   - Document ID must match `{request.auth.uid}_{courseId}` and `uid` must match `request.auth.uid`.
   - Referenced `courses/{courseId}` must exist, have `status == 'published'`, and have an active offer window (`offerEndsAt > request.time` if present).
   - `fullName` (2–100 chars), `mobile` (`^[6-9][0-9]{9}$`), `inspiration` (1–300 chars), conditional `education` (for `student`) or numeric `experience` (0–60) + `designation` (for `professional`) are strictly validated.
   - Only the owning user can `get` their own enrollment or `list` filtered by `resource.data.uid == request.auth.uid`.
   - Client updates to enrollment documents are restricted exclusively to `['readModules', 'lastModuleId']` via `affectedKeys().hasOnly(...)` + type/size validation (`readModules` bounded list of valid IDs <= 100, `lastModuleId` valid ID). Server-owned fields (`progressPercent`, `completedModules`, `courseStatus`, `certificateId`) remain strictly non-writable by clients.

## 2. The "Dirty Dozen" Attack Payloads (Must Return `PERMISSION_DENIED`)
1. **Unauthenticated user profile create**: `setDoc(doc(db, 'users', 'attacker'), { name: 'A', email: 'a@b.com', photoURL: '', createdAt: serverTimestamp() })` without auth.
2. **Cross-user PII read**: User B calls `getDoc(doc(db, 'users', 'userA'))`.
3. **Users collection scrape**: Authenticated non-admin calls `getDocs(collection(db, 'users'))`.
4. **Shadow privilege field injection**: User A creates `users/userA` with `{ name, email, photoURL, createdAt, isAdmin: true }`.
5. **Email spoofing on enrollment**: User A creates `enrollments/userA_free-ai-certification` with `email: 'victim@company.com'` (mismatched with `request.auth.token.email`).
6. **Backdated `enrolledAt` timestamp**: User A creates enrollment with client-supplied `enrolledAt: new Date('2020-01-01')`.
7. **Immutable `createdAt` tampering**: User A updates `users/userA` attempting to alter `createdAt`.
8. **Invalid enrollment status payload**: User A submits `status: 'professional'` with string `experience: 'lots'` or missing `designation`, or invalid mobile `'1234567890'`.
9. **ID poisoning / enrollment ID mismatch**: User A attempts to create `enrollments/userB_free-ai-certification` or `enrollments/custom-id`.
10. **Unpublished / expired offer enrollment**: User A attempts to enroll in a `draft` course or a course whose `offerEndsAt <= request.time`.
11. **Quiz answer leak**: Authenticated learner attempts `getDocs(collection(db, 'courses/free-ai-certification/modules/m1/questions'))`.
12. **Client-side progress spoofing**: Learner updates `enrollments/{uid}_free-ai-certification` attempting to modify `progressPercent`, `completedModules`, `courseStatus`, or `certificateId` alongside `readModules`.


