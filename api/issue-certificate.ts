import crypto from 'node:crypto';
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
import { ApiHttpError, getOrderedCourseModules, normalizeIdList } from './_lib/courseAccess.ts';

const CERT_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateCertificateId(year: number = new Date().getFullYear()): string {
  const bytes = crypto.randomBytes(6);
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += CERT_ALPHABET[bytes[i] % CERT_ALPHABET.length];
  }
  return `XEN-AI-${year}-${suffix}`;
}

function serializeIssuedAt(raw: unknown): string {
  if (raw instanceof Timestamp) {
    return raw.toDate().toISOString();
  }
  if (
    raw &&
    typeof raw === 'object' &&
    'toDate' in raw &&
    typeof (raw as { toDate: () => Date }).toDate === 'function'
  ) {
    return (raw as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof raw === 'string' && raw.trim()) {
    return raw;
  }
  return new Date().toISOString();
}

function computeGradeLabel(averageScore: number): string {
  if (averageScore >= 90) return 'Distinction';
  if (averageScore >= 80) return 'Merit';
  return 'Pass';
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (!requireMethod(req, res, 'POST')) return;

  try {
    const uid = await verifyUser(req);
    const body = parseJsonBody(req);
    const courseId = typeof body.courseId === 'string' ? body.courseId.trim() : '';

    if (!isValidFirestoreId(courseId)) {
      res.status(400).json({ error: 'A valid courseId is required.' });
      return;
    }

    const adminDb = getAdminDb();
    const enrollmentId = `${uid}_${courseId}`;
    const enrollmentRef = adminDb.collection('enrollments').doc(enrollmentId);

    const [enrollmentSnap, courseSnap, orderedModules] = await Promise.all([
      enrollmentRef.get(),
      adminDb.collection('courses').doc(courseId).get(),
      getOrderedCourseModules(courseId),
    ]);

    if (!enrollmentSnap.exists) {
      res.status(403).json({ error: 'You are not enrolled in this course.' });
      return;
    }

    const enrollmentData = enrollmentSnap.data() || {};
    const completedModules = normalizeIdList(enrollmentData.completedModules);

    if (orderedModules.length === 0) {
      res.status(403).json({ error: 'Course modules could not be verified.' });
      return;
    }

    const allModulesCompleted = orderedModules.every((m) => completedModules.includes(m.id));
    if (enrollmentData.courseStatus !== 'completed' || !allModulesCompleted) {
      res.status(403).json({
        error: 'Complete all course modules and pass their tests before claiming your certificate.',
      });
      return;
    }

    const existingCertId =
      typeof enrollmentData.certificateId === 'string' ? enrollmentData.certificateId.trim() : '';
    if (existingCertId) {
      const existingCertSnap = await adminDb.collection('certificates').doc(existingCertId).get();
      if (existingCertSnap.exists) {
        const cData = existingCertSnap.data() || {};
        res.status(200).json({
          certId: cData.certId || existingCertSnap.id,
          courseId: cData.courseId || courseId,
          courseTitle: cData.courseTitle || 'AI for All: From Basics to GenAI Practice',
          fullName: cData.fullName || enrollmentData.fullName || 'Learner',
          issuedAt: serializeIssuedAt(cData.issuedAt),
          averageScore: typeof cData.averageScore === 'number' ? cData.averageScore : null,
          grade: typeof cData.grade === 'string' ? cData.grade : null,
        });
        return;
      }
    }

    const attemptsSnap = await adminDb.collection('attempts').where('uid', '==', uid).get();
    const bestByModule = new Map<string, number>();
    const moduleIdSet = new Set(orderedModules.map((m) => m.id));

    for (const attemptDoc of attemptsSnap.docs) {
      const aData = attemptDoc.data();
      if (aData.courseId !== courseId || typeof aData.moduleId !== 'string') continue;
      if (!moduleIdSet.has(aData.moduleId)) continue;
      if (typeof aData.score !== 'number' || !Number.isFinite(aData.score)) continue;
      const prevBest = bestByModule.get(aData.moduleId) ?? -1;
      if (aData.score > prevBest) {
        bestByModule.set(aData.moduleId, aData.score);
      }
    }

    let scoreSum = 0;
    let countedModules = 0;
    for (const mod of orderedModules) {
      const best = bestByModule.get(mod.id);
      if (typeof best === 'number') {
        scoreSum += best;
        countedModules++;
      }
    }
    const averageScore = countedModules > 0 ? Math.round(scoreSum / countedModules) : 100;
    const grade = computeGradeLabel(averageScore);

    const courseData = courseSnap.exists ? courseSnap.data() || {} : {};
    const courseTitle =
      typeof courseData.title === 'string' && courseData.title.trim()
        ? courseData.title.trim()
        : 'AI for All: From Basics to GenAI Practice';

    const learnerFullName =
      typeof enrollmentData.fullName === 'string' && enrollmentData.fullName.trim()
        ? enrollmentData.fullName.trim()
        : 'Certified Learner';

    const issuedCert = await adminDb.runTransaction(async (tx) => {
      const freshEnrollSnap = await tx.get(enrollmentRef);
      if (!freshEnrollSnap.exists) {
        throw new ApiHttpError(403, 'Enrollment not found.');
      }

      const freshEnrollData = freshEnrollSnap.data() || {};
      const freshExistingId =
        typeof freshEnrollData.certificateId === 'string'
          ? freshEnrollData.certificateId.trim()
          : '';

      if (freshExistingId) {
        const existingRef = adminDb.collection('certificates').doc(freshExistingId);
        const existingSnap = await tx.get(existingRef);
        if (existingSnap.exists) {
          const existingData = existingSnap.data() || {};
          return {
            certId: existingData.certId || existingSnap.id,
            courseId: existingData.courseId || courseId,
            courseTitle: existingData.courseTitle || courseTitle,
            fullName: existingData.fullName || learnerFullName,
            issuedAt: serializeIssuedAt(existingData.issuedAt),
            averageScore:
              typeof existingData.averageScore === 'number'
                ? existingData.averageScore
                : averageScore,
            grade: typeof existingData.grade === 'string' ? existingData.grade : grade,
          };
        }
      }

      let chosenCertId = '';
      for (let attempt = 0; attempt < 6; attempt++) {
        const candidate = generateCertificateId();
        const candidateRef = adminDb.collection('certificates').doc(candidate);
        const candidateSnap = await tx.get(candidateRef);
        if (!candidateSnap.exists) {
          chosenCertId = candidate;
          break;
        }
      }

      if (!chosenCertId) {
        throw new ApiHttpError(500, 'Could not allocate a unique certificate ID. Please retry.');
      }

      const nowIso = new Date().toISOString();
      const certRef = adminDb.collection('certificates').doc(chosenCertId);

      tx.set(certRef, {
        certId: chosenCertId,
        uid,
        courseId,
        courseTitle,
        fullName: learnerFullName,
        issuedAt: FieldValue.serverTimestamp(),
        averageScore,
        grade,
      });

      tx.update(enrollmentRef, {
        certificateId: chosenCertId,
      });

      return {
        certId: chosenCertId,
        courseId,
        courseTitle,
        fullName: learnerFullName,
        issuedAt: nowIso,
        averageScore,
        grade,
      };
    });

    res.status(200).json(issuedCert);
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
    console.error('Error in /api/issue-certificate:', error);
    res.status(500).json({ error: 'Failed to issue certificate. Please try again.' });
  }
}
