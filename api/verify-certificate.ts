import { Timestamp } from 'firebase-admin/firestore';
import { AdminConfigError, getAdminDb } from './_lib/admin.ts';
import {
  type ApiRequest,
  type ApiResponse,
  isValidFirestoreId,
  requireMethod,
} from './_lib/auth.ts';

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
  return '';
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (!requireMethod(req, res, 'GET')) return;

  try {
    const rawId = req.query?.id;
    const certId = (Array.isArray(rawId) ? rawId[0] : rawId)?.trim() || '';

    if (!isValidFirestoreId(certId)) {
      res.status(200).json({ valid: false });
      return;
    }

    const adminDb = getAdminDb();
    const certSnap = await adminDb.collection('certificates').doc(certId).get();
    if (!certSnap.exists) {
      res.status(200).json({ valid: false });
      return;
    }

    const data = certSnap.data() || {};
    res.status(200).json({
      valid: true,
      certId: typeof data.certId === 'string' && data.certId.trim() ? data.certId : certSnap.id,
      fullName: typeof data.fullName === 'string' ? data.fullName : 'Verified Learner',
      courseTitle:
        typeof data.courseTitle === 'string'
          ? data.courseTitle
          : 'AI for All: From Basics to GenAI Practice',
      issuedAt: serializeIssuedAt(data.issuedAt),
    });
  } catch (error) {
    if (error instanceof AdminConfigError) {
      res.status(500).json({ error: error.message });
      return;
    }
    console.error('Error in /api/verify-certificate:', error);
    res.status(500).json({ error: 'Unable to verify certificate right now.' });
  }
}
