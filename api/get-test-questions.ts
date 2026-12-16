import { AdminConfigError, getAdminDb } from './_lib/admin.ts';
import {
  type ApiRequest,
  type ApiResponse,
  UnauthorizedError,
  isValidFirestoreId,
  parseJsonBody,
  requireMethod,
  shuffleArray,
  verifyUser,
} from './_lib/auth.ts';
import { ApiHttpError, verifyModuleTestAccess } from './_lib/courseAccess.ts';

interface PublicOption {
  id: number;
  text: string;
}

interface PublicQuestion {
  id: string;
  text: string;
  options: PublicOption[];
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

    const access = await verifyModuleTestAccess(uid, courseId, moduleId);
    const adminDb = getAdminDb();

    const questionsSnap = await adminDb
      .collection('courses')
      .doc(courseId)
      .collection('modules')
      .doc(moduleId)
      .collection('questions')
      .get();

    const formattedQuestions: PublicQuestion[] = questionsSnap.docs
      .map((qDoc) => {
        const qData = qDoc.data();
        const text = typeof qData.text === 'string' ? qData.text.trim() : '';
        const rawOptions = Array.isArray(qData.options) ? qData.options : [];
        const optionsWithIndex: PublicOption[] = rawOptions
          .map((opt, idx) => ({
            id: idx,
            text: typeof opt === 'string' ? opt : String(opt ?? ''),
          }))
          .filter((opt) => opt.text.trim().length > 0);

        if (!text || optionsWithIndex.length < 2) {
          return null;
        }

        // Explicitly construct only id, text, and shuffled options (NEVER expose correctIndex or explanation)
        return {
          id: qDoc.id,
          text,
          options: shuffleArray(optionsWithIndex),
        };
      })
      .filter((item): item is PublicQuestion => item !== null);

    const shuffledQuestions = shuffleArray(formattedQuestions);

    res.status(200).json({
      courseId,
      moduleId,
      moduleTitle: access.currentModule.title,
      passPercent: access.currentModule.passPercent,
      questions: shuffledQuestions,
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
    console.error('Error in /api/get-test-questions:', error);
    res.status(500).json({ error: 'Failed to load test questions. Please try again.' });
  }
}
