import {
  collection,
  getDocs,
  query,
  where,
  QueryDocumentSnapshot,
  DocumentData,
} from 'firebase/firestore';
import { db } from './firebase';
import { getEnrollmentDocId } from '../utils/enrollment';

/**
 * Finds a signed-in user's enrollment document for a specific course using a
 * `where('uid', '==', uid)` query instead of a direct `getDoc`.
 *
 * Why: Firestore security rules written as
 * `allow read: if request.auth != null && resource.data.uid == request.auth.uid;`
 * throw `PERMISSION_DENIED` on `getDoc` when the document does not exist yet
 * (`resource == null`), whereas a `where('uid', '==', uid)` query safely returns
 * an empty result without error and requires no composite index.
 */
export async function findUserCourseEnrollment(
  uid: string,
  courseId: string
): Promise<QueryDocumentSnapshot<DocumentData> | null> {
  const expectedId = getEnrollmentDocId(uid, courseId);
  const q = query(collection(db, 'enrollments'), where('uid', '==', uid));
  const snap = await getDocs(q);

  for (const docSnap of snap.docs) {
    if (docSnap.id === expectedId || docSnap.data().courseId === courseId) {
      return docSnap;
    }
  }
  return null;
}
