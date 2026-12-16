import type { DocumentData, DocumentReference } from 'firebase-admin/firestore';
import { getAdminDb } from './admin.ts';

export interface OrderedModuleMeta {
  id: string;
  order: number;
  title: string;
  passPercent: number;
}

export class ApiHttpError extends Error {
  readonly statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.name = 'ApiHttpError';
    this.statusCode = statusCode;
  }
}

export function normalizeIdList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string') {
      const trimmed = item.trim();
      if (trimmed && !seen.has(trimmed)) {
        seen.add(trimmed);
        result.push(trimmed);
      }
    }
  }
  return result;
}

export async function getOrderedCourseModules(courseId: string): Promise<OrderedModuleMeta[]> {
  const adminDb = getAdminDb();
  const modSnap = await adminDb
    .collection('courses')
    .doc(courseId)
    .collection('modules')
    .orderBy('order', 'asc')
    .get();

  return modSnap.docs.map((docSnap, idx) => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      order: typeof data.order === 'number' && Number.isFinite(data.order) ? data.order : idx + 1,
      title:
        typeof data.title === 'string' && data.title.trim()
          ? data.title.trim()
          : `Module ${idx + 1}`,
      passPercent:
        typeof data.passPercent === 'number' &&
        Number.isFinite(data.passPercent) &&
        data.passPercent >= 1 &&
        data.passPercent <= 100
          ? data.passPercent
          : 70,
    };
  });
}

export interface ModuleAccessContext {
  enrollmentRef: DocumentReference<DocumentData>;
  enrollmentData: DocumentData;
  courseData: DocumentData | null;
  orderedModules: OrderedModuleMeta[];
  moduleIndex: number;
  currentModule: OrderedModuleMeta;
  completedModules: string[];
  readModules: string[];
}

/**
 * Verifies enrollment existence, module existence, sequential unlock status,
 * and that the learner has marked the module as read before taking its test.
 */
export async function verifyModuleTestAccess(
  uid: string,
  courseId: string,
  moduleId: string
): Promise<ModuleAccessContext> {
  const adminDb = getAdminDb();
  const enrollmentId = `${uid}_${courseId}`;
  const enrollmentRef = adminDb.collection('enrollments').doc(enrollmentId);

  const [enrollmentSnap, courseSnap, orderedModules] = await Promise.all([
    enrollmentRef.get(),
    adminDb.collection('courses').doc(courseId).get(),
    getOrderedCourseModules(courseId),
  ]);

  if (!enrollmentSnap.exists) {
    throw new ApiHttpError(403, 'You are not enrolled in this course.');
  }

  const enrollmentData = enrollmentSnap.data() || {};
  const completedModules = normalizeIdList(enrollmentData.completedModules);
  const readModules = normalizeIdList(enrollmentData.readModules);

  const moduleIndex = orderedModules.findIndex((m) => m.id === moduleId);
  if (moduleIndex === -1) {
    throw new ApiHttpError(404, 'Module not found in this course.');
  }

  // Sequential unlock: Module 1 is always unlocked; Module N requires Module N-1 in completedModules
  const isUnlocked =
    moduleIndex === 0 || completedModules.includes(orderedModules[moduleIndex - 1].id);
  if (!isUnlocked) {
    throw new ApiHttpError(403, 'This module is locked. Complete the previous module first.');
  }

  // Must have clicked "Mark as read & Take Test" before accessing the test
  if (!readModules.includes(moduleId)) {
    throw new ApiHttpError(403, 'Please mark this module as read before starting the test.');
  }

  return {
    enrollmentRef,
    enrollmentData,
    courseData: courseSnap.exists ? courseSnap.data() || null : null,
    orderedModules,
    moduleIndex,
    currentModule: orderedModules[moduleIndex],
    completedModules,
    readModules,
  };
}
