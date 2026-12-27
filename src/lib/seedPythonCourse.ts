import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import { db, OperationType, buildFirestoreErrorInfo } from './firebase';
import {
  DEFAULT_OFFER_DURATION_DAYS,
  isCourseAdminEmail,
} from '../utils/seedCertificationCourse';
import {
  FREE_PYTHON_CERT_COURSE_ID,
  PYTHON_COURSE_META,
  PYTHON_MODULES,
} from '../data/pythonCourseData';
import type { SeedCourseResult } from './seedCertificationCourse';

export { isCourseAdminEmail };

let inFlightPythonSeed: Promise<SeedCourseResult> | null = null;
let verifiedPythonInSession = false;

/**
 * Idempotently seeds `courses/free-python-certification` and its 8 modules
 * (`module-1`..`module-8`) into Firestore when signed in as the course admin.
 *
 * Strictly obeys firestore.rules `isValidCourse` & `isValidModule` hasOnly([...])
 * constraints (no `createdAt`/`updatedAt` fields written).
 */
export function seedFreePythonCertificationCourse(
  offerDaysFromNow: number = DEFAULT_OFFER_DURATION_DAYS
): Promise<SeedCourseResult> {
  if (verifiedPythonInSession) {
    return Promise.resolve({ seeded: true, createdCourse: false, createdModules: false });
  }

  if (inFlightPythonSeed) {
    return inFlightPythonSeed;
  }

  inFlightPythonSeed = (async (): Promise<SeedCourseResult> => {
    const coursePath = `courses/${FREE_PYTHON_CERT_COURSE_ID}`;
    const modulesPath = `courses/${FREE_PYTHON_CERT_COURSE_ID}/modules`;
    const courseRef = doc(db, 'courses', FREE_PYTHON_CERT_COURSE_ID);
    const modulesColRef = collection(db, 'courses', FREE_PYTHON_CERT_COURSE_ID, 'modules');

    let createdCourse = false;
    let createdModules = false;

    try {
      const existingCourse = await getDoc(courseRef);
      if (!existingCourse.exists()) {
        const offerEndsAtDate = new Date(Date.now() + offerDaysFromNow * 24 * 60 * 60 * 1000);
        await setDoc(courseRef, {
          title: PYTHON_COURSE_META.title.slice(0, 160),
          slug: FREE_PYTHON_CERT_COURSE_ID,
          description: PYTHON_COURSE_META.subtitle.slice(0, 2000),
          price: PYTHON_COURSE_META.price,
          offerPrice: PYTHON_COURSE_META.offerPrice,
          offerEndsAt: Timestamp.fromDate(offerEndsAtDate),
          totalModules: PYTHON_MODULES.length,
          estimatedHours: 6,
          status: 'published',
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
        for (const mod of PYTHON_MODULES) {
          await setDoc(doc(db, 'courses', FREE_PYTHON_CERT_COURSE_ID, 'modules', mod.id), {
            order: mod.order,
            title: mod.title.slice(0, 160),
            summary: mod.summary.slice(0, 600),
            content: mod.markdownContent.slice(0, 50000),
            passPercent: 70,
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

    verifiedPythonInSession = true;
    return { seeded: true, createdCourse, createdModules };
  })().finally(() => {
    inFlightPythonSeed = null;
  });

  return inFlightPythonSeed;
}
