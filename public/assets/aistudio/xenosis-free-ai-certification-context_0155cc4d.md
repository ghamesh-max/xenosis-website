# Xenosis – Free AI Certification: Next Phase Development Context

> Paste this whole file into Google AI Studio as context. Build on the **existing Xenosis website** (dark theme, `#0e0f13`, existing nav, header, footer and styling). Do NOT redesign or break existing pages. Add the new feature as new routes and components that match the current design system.

---

## 1. Goal

Offer a **free AI Certification** to everyone through the Xenosis website.

- Regular fee shown as ~~₹999~~, **FREE – limited-time offer**
- Flow: Landing → Google sign-in → Enrollment → My Enrolled Courses → Self-paced modules → Test per module → Certificate → Feedback

The site already has a `#training` section and nav. Link the new landing page from there and from the main navigation.

---

## 2. Tech and Backend

- Frontend: existing stack of the website (keep it; add React Router routes if not already present)
- Backend: **Firebase**
  - Firebase Authentication (Google provider only)
  - Cloud Firestore (database)
  - Cloud Functions (test grading, certificate generation)
  - Firebase Storage (certificate PDFs)
- Put Firebase config in environment variables (`VITE_FIREBASE_*` or equivalent). Never hardcode keys.

---

## 3. Routes

| Route | Page | Access |
|---|---|---|
| `/free-ai-certification` | Landing page | Public |
| `/enroll/:courseId` | Enrollment form | Login required |
| `/my-courses` | My Enrolled Courses | Login required |
| `/course/:courseId` | Course details and module list | Enrolled only |
| `/course/:courseId/module/:moduleId` | Module content player | Enrolled only |
| `/course/:courseId/module/:moduleId/test` | Module test | Enrolled only |
| `/course/:courseId/certificate` | Certificate view and download | Course completed only |
| `/course/:courseId/feedback` | Feedback form | Certificate issued |
| `/verify/:certId` | Public certificate verification | Public |

Add a route guard: unauthenticated users are redirected to the landing page with a sign-in prompt, then returned to where they were headed.

---

## 4. User Flow and Screen Requirements

### 4.1 Landing page – `/free-ai-certification`
- Hero: certification title, one-line value proposition
- Price block: ~~₹999~~ → **FREE** with a "Limited time offer" badge (read `offerEndsAt` from Firestore; if it has passed, show "Offer ended")
- Primary button: **"Sign in with Google & Enroll"**
- Helper text under the button: **"Quick Google sign-in – takes just 10 seconds"**
- Sections: What you'll learn (module list), How it works (4 steps), Certificate preview, FAQ
- If already signed in, the button becomes **"Enroll Now"**, or **"Go to My Courses"** if already enrolled

### 4.2 Google sign-in
- Firebase `signInWithPopup` with `GoogleAuthProvider`
- On first login, create `users/{uid}` with name, email and photo from Google
- Handle popup-closed and error states with friendly messages

### 4.3 Enrollment form – `/enroll/:courseId`
Keep it minimal. Fields:

1. **Full name** (as it should appear on the certificate), prefilled from Google but editable. Helper text: "This name will be printed on your certificate."
2. **Email**, prefilled from Google, read-only
3. **Mobile number**, 10-digit validation (India), with country code optional
4. **What inspired you to enroll?**, short textarea, max 300 characters
5. **Current status**, radio: *Student* / *Working Professional*
   - If Student → **Current education** (e.g. B.Tech CSE, 2nd year)
   - If Professional → **Current experience** (years) and **Designation**
6. Checkbox: accept Terms & Conditions (link to existing `/terms-and-conditions`)
7. Submit button: **"Enroll for Free"**

Behavior:
- Validate all fields; show inline errors
- Prevent duplicate enrollment (one per user per course)
- On success, create the enrollment doc and redirect to `/my-courses` with a success toast

### 4.4 My Enrolled Courses – `/my-courses`
- Card per enrolled course: thumbnail, title, progress bar (%), status (*Not started / In progress / Completed*), button (**Start / Continue / View Certificate**)
- Empty state: "You haven't enrolled yet" with a link to the landing page

### 4.5 Course details – `/course/:courseId`
- Title, description, total modules, estimated duration, progress
- Module list with status per module: 🔒 Locked / ▶ Available / ✅ Completed (with test score)
- Rule: Module N+1 unlocks only after the Module N test is passed
- Big **Start / Continue Learning** button that goes to the next incomplete module

### 4.6 Module player
- Module title, content (text, images, optional embedded video), clear section headings
- Sidebar or top stepper showing all modules
- Button **"Mark as read & Take Test"** at the end
- Self-paced: no timers; progress saved automatically so users can resume anytime

### 4.7 Module test
- Multiple-choice questions, about 8–10 per module, one question per screen or a single scrollable list
- Pass mark: **70%** (configurable per module)
- Unlimited retries; reshuffle question and option order on each attempt
- Submit → **Cloud Function grades the test** (correct answers must never be sent to the client)
- Result screen: score, pass/fail, per-question review of explanations after submission, **Next Module** button on pass, **Retry** on fail

### 4.8 Certificate
- Unlocked automatically when all module tests are passed
- Cloud Function generates a PDF certificate with: learner's full name (from enrollment), course title, issue date, unique certificate ID, QR code linking to `/verify/{certId}`, Xenosis branding and signatory
- On-screen preview, **Download PDF**, **Share on LinkedIn** (use LinkedIn "Add to profile" URL with certificate name, org, ID, URL)
- Public verification page `/verify/:certId` shows: name, course, date, "Valid certificate issued by Xenosis IT Solutions"

### 4.9 Feedback
- Shown right after the certificate is issued (can also be reached later)
- Star rating (1–5), optional short comment (max 300 characters), optional "What did you like most?" chips
- Submit once per user per course, then show a thank-you message

---

## 5. Firestore Data Model

```
users/{uid}
  name, email, photoURL, mobile, createdAt

courses/{courseId}
  title, slug, description, thumbnail
  price: 999, offerPrice: 0, offerEndsAt (timestamp)
  totalModules, estimatedHours, status ("published" | "draft")

courses/{courseId}/modules/{moduleId}
  order, title, summary, content (markdown/HTML), videoUrl?
  passPercent: 70

courses/{courseId}/modules/{moduleId}/questions/{questionId}   // server-only readable
  text, options[], correctIndex, explanation

enrollments/{uid}_{courseId}
  uid, courseId, fullName, email, mobile
  inspiration, status ("student" | "professional")
  education?, experience?, designation?
  enrolledAt, progressPercent, completedModules[], courseStatus
  certificateId?

attempts/{attemptId}
  uid, courseId, moduleId, score, passed, takenAt

certificates/{certId}
  uid, courseId, fullName, courseTitle, issuedAt, pdfUrl

feedback/{uid}_{courseId}
  uid, courseId, rating, comment, createdAt
```

---

## 6. Firestore Security Rules (requirements)

- `users/{uid}`: read and write only by that user
- `courses` and `modules`: read by any signed-in user; write by admin only
- `questions`: **no client read access** (Cloud Functions only)
- `enrollments`: user can create their own doc (with the form fields) and read it; `progressPercent`, `completedModules`, `courseStatus` and `certificateId` are writable **only by Cloud Functions**
- `attempts`: read own; write by Cloud Functions only
- `certificates`: public read by ID (for verification); write by Cloud Functions only
- `feedback`: create and read own, one doc per user per course
- Admin = user with custom claim `admin: true`

---

## 7. Cloud Functions

1. `getTestQuestions(courseId, moduleId)`: returns questions **without** correct answers, shuffled
2. `submitTest(courseId, moduleId, answers)`: grades server-side, stores the attempt, updates enrollment progress, unlocks the next module
3. `issueCertificate(courseId)`: verifies all modules are passed, generates a unique ID (e.g. `XEN-AI-2026-XXXXXX`), builds the PDF, stores it in Storage, creates the `certificates` doc
4. (Optional) `onEnrollmentCreate`: send a welcome email

---

## 8. Admin (simple, v1)

- Protected `/admin` route for admin users only
- Tables: enrollments, completions, certificates issued, average rating and feedback comments
- CSV export of enrollments

---

## 9. Phased Plan

| Phase | Scope | Est. |
|---|---|---|
| 1 | Firebase setup, Google Auth, route guards, landing page | 2–3 days |
| 2 | Enrollment form, validation, duplicate check, Firestore writes | 2 days |
| 3 | My Courses, course details, module player, progress tracking | 4–5 days |
| 4 | Test engine plus Cloud Functions grading, unlock logic | 3 days |
| 5 | Certificate PDF generation, verify page, LinkedIn share | 3 days |
| 6 | Feedback, basic admin dashboard | 2–3 days |
| 7 | Security rules, mobile QA, analytics, T&C update, launch | 2 days |

**Build in this order. Complete and test each phase before the next.**

---

## 10. Non-Functional Requirements

- Fully responsive; mobile-first (most users will come from LinkedIn on phones)
- Match existing Xenosis UI: dark theme, existing fonts, spacing and button styles
- Loading, empty and error states on every screen
- Accessible: keyboard navigable, sufficient contrast, labelled form inputs
- SEO: proper title and meta tags and Open Graph image for the landing page
- Analytics events: `landing_view`, `signin_click`, `signin_success`, `enroll_submit`, `module_complete`, `test_pass`, `certificate_issued`, `feedback_submit`

---

## 11. Content Needed (to be supplied separately)

- Course title and description
- Module list (titles, summaries, content)
- Question bank per module (8–10 MCQs each, with explanations)
- Certificate design: logo, signatory name and title, wording

Until the real content is ready, seed **3 placeholder modules with 5 sample questions each** so the full flow can be tested end to end.

---

## 12. Instructions for the AI Builder

1. Keep all existing pages and styling intact.
2. Implement one phase at a time, starting with Phase 1, and tell me what to configure in the Firebase console for each phase.
3. Provide the Firestore security rules and Cloud Functions code as separate files.
4. Never expose correct answers or admin logic to the client.
5. After each phase, list what was built and how to test it.
