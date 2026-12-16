import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { AdminConfigError, getAdminDb } from './_lib/admin.ts';
import {
  type ApiRequest,
  type ApiResponse,
  UnauthorizedError,
  isValidFirestoreId,
  parseJsonBody,
  requireMethod,
  verifyUser,
} from './_lib/auth.ts';
import { ApiHttpError, normalizeIdList, verifyModuleTestAccess } from './_lib/courseAccess.ts';

const MAX_ATTEMPTS_PER_HOUR = 10;
const ONE_HOUR_MS = 60 * 60 * 1000;

interface StoredQuestion {
  id: string;
  optionsLength: number;
  correctIndex: number;
  explanation: string;
}

interface ReviewItem {
  questionId: string;
  selectedId: number | null;
  correctId: number;
  isCorrect: boolean;
  explanation: string;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (!requireMethod(req, res, 'POST')) return;

  try {
    const uid = await verifyUser(req);
    const body = parseJsonBody(req);
    const courseId = typeof body.courseId === 'string' ? body.courseId.trim() : '';
    const moduleId = typeof body.moduleId === 'string' ? body.moduleId.trim() : '';

    if (!isValidFirestoreId(courseId) || !isValidFirestoreId(moduleId)) {
      res.status(400).json({ error: 'Valid courseId and moduleId are required.' });
      return;
    }

    const rawAnswers = body.answers;
    if (!rawAnswers || typeof rawAnswers !== 'object' || Array.isArray(rawAnswers)) {
      res.status(400).json({ error: 'Answers object is required.' });
      return;
    }
    const answersMap = rawAnswers as Record<string, unknown>;

    const access = await verifyModuleTestAccess(uid, courseId, moduleId);
    const adminDb = getAdminDb();

    // Rate limit: max 10 attempts per user per module per hour
    const userAttemptsSnap = await adminDb
      .collection('attempts')
      .where('uid', '==', uid)
      .get();

    const cutoffMs = Date.now() - ONE_HOUR_MS;
    let recentModuleAttempts = 0;
    for (const attemptDoc of userAttemptsSnap.docs) {
      const aData = attemptDoc.data();
      if (aData.courseId !== courseId || aData.moduleId !== moduleId) continue;
      const takenAtRaw = aData.takenAt;
      let takenAtMs = 0;
      if (takenAtRaw instanceof Timestamp) {
        takenAtMs = takenAtRaw.toMillis();
      } else if (
        takenAtRaw &&
        typeof takenAtRaw === 'object' &&
        'toMillis' in takenAtRaw &&
        typeof (takenAtRaw as { toMillis: () => number }).toMillis === 'function'
      ) {
        takenAtMs = (takenAtRaw as { toMillis: () => number }).toMillis();
      }
      if (takenAtMs >= cutoffMs) {
        recentModuleAttempts++;
      }
    }

    if (recentModuleAttempts >= MAX_ATTEMPTS_PER_HOUR) {
      res.status(429).json({
        error: 'Rate limit reached: maximum 10 attempts per module per hour. Please try again shortly.',
      });
      return;
    }

    const questionsSnap = await adminDb
      .collection('courses')
      .doc(courseId)
      .collection('modules')
      .doc(moduleId)
      .collection('questions')
      .get();

    const questions: StoredQuestion[] = questionsSnap.docs
      .map((qDoc) => {
        const qData = qDoc.data();
        const options = Array.isArray(qData.options) ? qData.options : [];
        const correctIndex =
          typeof qData.correctIndex === 'number' && Number.isInteger(qData.correctIndex)
            ? qData.correctIndex
            : -1;
        if (options.length < 2 || correctIndex < 0 || correctIndex >= options.length) {
          return null;
        }
        return {
          id: qDoc.id,
          optionsLength: options.length,
          correctIndex,
          explanation:
            typeof qData.explanation === 'string' && qData.explanation.trim()
              ? qData.explanation.trim()
              : 'Review the module material for this concept.',
        };
      })
      .filter((q): q is StoredQuestion => q !== null);

    if (questions.length === 0) {
      res.status(400).json({ error: 'No graded questions are available for this module yet.' });
      return;
    }

    const validQuestionIds = new Set(questions.map((q) => q.id));
    for (const submittedKey of Object.keys(answersMap)) {
      if (!validQuestionIds.has(submittedKey)) {
        res.status(400).json({ error: `Invalid question ID in answers: ${submittedKey}` });
        return;
      }
    }

    let correctCount = 0;
    const review: ReviewItem[] = questions.map((q) => {
      const rawSelection = answersMap[q.id];
      const selectedId =
        typeof rawSelection === 'number' &&
        Number.isInteger(rawSelection) &&
        rawSelection >= 0 &&
        rawSelection < q.optionsLength
          ? rawSelection
          : null;

      const isCorrect = selectedId !== null && selectedId === q.correctIndex;
      if (isCorrect) {
        correctCount++;
      }

      return {
        questionId: q.id,
        selectedId,
        correctId: q.correctIndex,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const total = questions.length;
    const score = Math.round((correctCount / total) * 100);
    const passPercent = access.currentModule.passPercent;
    const passed = score >= passPercent;

    await adminDb.collection('attempts').add({
      uid,
      courseId,
      moduleId,
      score,
      correctCount,
      total,
      passed,
      takenAt: FieldValue.serverTimestamp(),
    });

    const allModuleIds = access.orderedModules.map((m) => m.id);
    const courseTotalFromDoc =
      access.courseData &&
      typeof access.courseData.totalModules === 'number' &&
      Number.isFinite(access.courseData.totalModules) &&
      access.courseData.totalModules > 0
        ? Math.floor(access.courseData.totalModules)
        : allModuleIds.length;
    const denominator = Math.max(allModuleIds.length, courseTotalFromDoc);

    let finalCompletedModules = [...access.completedModules];
    let courseCompleted =
      allModuleIds.length > 0 && allModuleIds.every((id) => finalCompletedModules.includes(id));

    if (passed && !access.completedModules.includes(moduleId)) {
      await adminDb.runTransaction(async (tx) => {
        const freshEnrollmentSnap = await tx.get(access.enrollmentRef);
        if (!freshEnrollmentSnap.exists) {
          throw new ApiHttpError(403, 'Enrollment record no longer exists.');
        }

        const freshData = freshEnrollmentSnap.data() || {};
        const currentCompleted = normalizeIdList(freshData.completedModules);
        const updatedCompleted = currentCompleted.includes(moduleId)
          ? currentCompleted
          : [...currentCompleted, moduleId];

        const allDone =
          allModuleIds.length > 0 && allModuleIds.every((id) => updatedCompleted.includes(id));
        const progressPercent =
          denominator > 0
            ? Math.min(100, Math.round((updatedCompleted.length / denominator) * 100))
            : 100;
        const courseStatus = allDone ? 'completed' : 'in_progress';

        tx.update(access.enrollmentRef, {
          completedModules: FieldValue.arrayUnion(moduleId),
          progressPercent,
          courseStatus,
        });

        finalCompletedModules = updatedCompleted;
        courseCompleted = allDone;
      });
    }

    const nextModule =
      passed && access.moduleIndex + 1 < access.orderedModules.length
        ? access.orderedModules[access.moduleIndex + 1]
        : null;

    res.status(200).json({
      score,
      passed,
      correctCount,
      total,
      passPercent,
      nextModuleId: nextModule ? nextModule.id : null,
      courseCompleted,
      review,
    });
  } catch (error) {
    if (error instanceof AdminConfigError) {
      res.status(500).json({ error: error.message });
      return;
    }
    if (error instanceof UnauthorizedError) {
      res.status(401).json({ error: error.message });
      return;
    }
    if (error instanceof ApiHttpError) {
      res.status(error.statusCode).json({ error: error.message });
      return;
    }
    console.error('Error in /api/submit-test:', error);
    res.status(500).json({ error: 'Failed to grade and submit your test. Please try again.' });
  }
}
