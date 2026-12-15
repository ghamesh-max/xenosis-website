import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import { db, OperationType, buildFirestoreErrorInfo } from './firebase';
import { FREE_AI_CERT_COURSE_ID } from '../data/certificationData';
import {
  COURSE_ADMIN_EMAIL,
  DEFAULT_OFFER_DURATION_DAYS,
  isCourseAdminEmail,
  buildDefaultCourseSeedData,
  buildStarterModuleSeedDocs,
} from '../utils/seedCertificationCourse';

export {
  COURSE_ADMIN_EMAIL,
  DEFAULT_OFFER_DURATION_DAYS,
  isCourseAdminEmail,
  buildDefaultCourseSeedData,
  buildStarterModuleSeedDocs,
};

export interface SeedCourseResult {
  seeded: boolean;
  createdCourse: boolean;
  createdModules: boolean;
}

let inFlightSeed: Promise<SeedCourseResult> | null = null;
let verifiedInSession = false;

/**
 * Idempotently seeds `courses/free-ai-certification` and its 3 starter modules
 * into the active `(default)` Firestore database when signed in as the course admin.
 *
 * Non-destructive:
 * - Only writes `courses/free-ai-certification` if the document does not exist.
 * - Only writes `module-1`, `module-2`, `module-3` if the `modules` subcollection is empty.
 * - Deduplicates concurrent calls via a module-level promise guard.
 */
export function seedFreeAiCertificationCourse(
  offerDaysFromNow: number = DEFAULT_OFFER_DURATION_DAYS
): Promise<SeedCourseResult> {
  if (verifiedInSession) {
    return Promise.resolve({ seeded: true, createdCourse: false, createdModules: false });
  }

  if (inFlightSeed) {
    return inFlightSeed;
  }

  inFlightSeed = (async (): Promise<SeedCourseResult> => {
    const coursePath = `courses/${FREE_AI_CERT_COURSE_ID}`;
    const modulesPath = `courses/${FREE_AI_CERT_COURSE_ID}/modules`;
    const courseRef = doc(db, 'courses', FREE_AI_CERT_COURSE_ID);
    const modulesColRef = collection(db, 'courses', FREE_AI_CERT_COURSE_ID, 'modules');

    let createdCourse = false;
    let createdModules = false;

    try {
      const existingCourse = await getDoc(courseRef);
      if (!existingCourse.exists()) {
        const { offerEndsAtDate, ...courseFields } = buildDefaultCourseSeedData(offerDaysFromNow);
        await setDoc(courseRef, {
          ...courseFields,
          offerEndsAt: Timestamp.fromDate(offerEndsAtDate),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        createdCourse = true;
      }
    } catch (error) {
      console.error(
        'Firestore Error: ',
        JSON.stringify(buildFirestoreErrorInfo(error, OperationType.WRITE, coursePath))
      );
      return { seeded: false, createdCourse: false, createdModules: false };
    }

    try {
      const existingModules = await getDocs(modulesColRef);
      if (existingModules.empty) {
        const starterDocs = buildStarterModuleSeedDocs();
        for (const mod of starterDocs) {
          await setDoc(doc(db, 'courses', FREE_AI_CERT_COURSE_ID, 'modules', mod.id), {
            ...mod.data,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        createdModules = true;
      }
    } catch (error) {
      console.error(
        'Firestore Error: ',
        JSON.stringify(buildFirestoreErrorInfo(error, OperationType.WRITE, modulesPath))
      );
      return { seeded: createdCourse, createdCourse, createdModules: false };
    }

    verifiedInSession = true;
    return { seeded: true, createdCourse, createdModules };
  })().finally(() => {
    inFlightSeed = null;
  });

  return inFlightSeed;
}
