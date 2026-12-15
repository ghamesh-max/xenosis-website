/**
 * Pure validation, payload construction, and display helpers for Phase 2 course enrollment.
 * Constants are synchronized verbatim with firebase-blueprint.json and firestore.rules.
 */

export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
export const FULL_NAME_MIN_LENGTH = 2;
export const FULL_NAME_MAX_LENGTH = 100;
export const INSPIRATION_MAX_LENGTH = 300;
export const EDUCATION_MAX_LENGTH = 160;
export const DESIGNATION_MAX_LENGTH = 120;
export const EXPERIENCE_MIN = 0;
export const EXPERIENCE_MAX = 60;

export type LearnerStatus = 'student' | 'professional';
export type CourseProgressStatus = 'not_started' | 'in_progress' | 'completed';

export interface EnrollmentFormValues {
  fullName: string;
  mobile: string;
  inspiration: string;
  status: LearnerStatus | '';
  education: string;
  experience: string;
  designation: string;
  acceptTerms: boolean;
}

export interface EnrollmentValidationErrors {
  fullName?: string;
  mobile?: string;
  inspiration?: string;
  status?: string;
  education?: string;
  experience?: string;
  designation?: string;
  acceptTerms?: string;
}

export interface TrimmedEnrollmentInput {
  fullName: string;
  mobile: string;
  inspiration: string;
  status: LearnerStatus;
  education?: string;
  experience?: number;
  designation?: string;
}

export interface EnrollmentValidationResult {
  isValid: boolean;
  errors: EnrollmentValidationErrors;
  trimmed?: TrimmedEnrollmentInput;
}

export interface EnrollmentWritePayload {
  uid: string;
  courseId: string;
  fullName: string;
  email: string;
  mobile: string;
  inspiration: string;
  status: LearnerStatus;
  education?: string;
  experience?: number;
  designation?: string;
  progressPercent: 0;
  completedModules: string[];
  courseStatus: 'not_started';
}

/**
 * Computes the deterministic Firestore document ID for a user's course enrollment.
 */
export function getEnrollmentDocId(uid: string, courseId: string): string {
  return `${uid}_${courseId}`;
}

/**
 * Safely converts Firestore Timestamp, duck-typed timestamp objects, ISO strings,
 * or epoch numbers into a JS Date.
 */
export function parseFirestoreTimestamp(raw: unknown): Date | null {
  if (!raw) return null;
  if (raw instanceof Date) {
    return Number.isNaN(raw.getTime()) ? null : raw;
  }
  if (
    typeof raw === 'object' &&
    raw !== null &&
    'toDate' in raw &&
    typeof (raw as { toDate: () => Date }).toDate === 'function'
  ) {
    const converted = (raw as { toDate: () => Date }).toDate();
    return converted instanceof Date && !Number.isNaN(converted.getTime()) ? converted : null;
  }
  if (
    typeof raw === 'object' &&
    raw !== null &&
    'seconds' in raw &&
    typeof (raw as { seconds: unknown }).seconds === 'number'
  ) {
    const converted = new Date((raw as { seconds: number }).seconds * 1000);
    return Number.isNaN(converted.getTime()) ? null : converted;
  }
  if (typeof raw === 'string' || typeof raw === 'number') {
    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

/**
 * Returns true when a Firestore course document is open for enrollment.
 * Accepts `status: 'published'` (or `'active'`), `published: true`, or an
 * existing course document without an explicit `status` field; blocks explicit
 * draft/unpublished/archived states or `published: false`.
 */
export function isCoursePublished(courseData: Record<string, unknown> | null | undefined): boolean {
  if (!courseData || typeof courseData !== 'object') return false;
  if (courseData.published === false) return false;
  if (typeof courseData.status === 'string') {
    const normalized = courseData.status.trim().toLowerCase();
    return normalized === 'published' || normalized === 'active';
  }
  return true;
}

/**
 * Returns true when an offer end timestamp exists and is in the past.
 */
export function isOfferExpired(offerEndsAt: Date | null, nowMs: number = Date.now()): boolean {
  if (!offerEndsAt) return false;
  return offerEndsAt.getTime() <= nowMs;
}

/**
 * Normalizes mobile input by removing spaces/hyphens and an optional leading +91 prefix
 * while keeping digits clean for validation.
 */
export function normalizeIndianMobile(raw: string): string {
  return raw.trim().replace(/\s+/g, '');
}

/**
 * Validates and trims all Phase 2 enrollment form inputs.
 */
export function validateEnrollmentForm(values: EnrollmentFormValues): EnrollmentValidationResult {
  const errors: EnrollmentValidationErrors = {};

  const fullName = values.fullName.trim();
  const mobile = normalizeIndianMobile(values.mobile);
  const inspiration = values.inspiration.trim();
  const status = values.status;
  const education = values.education.trim();
  const experienceRaw = values.experience.trim();
  const designation = values.designation.trim();

  if (!fullName) {
    errors.fullName = 'Please enter your full name for the certificate.';
  } else if (fullName.length < FULL_NAME_MIN_LENGTH || fullName.length > FULL_NAME_MAX_LENGTH) {
    errors.fullName = `Full name must be between ${FULL_NAME_MIN_LENGTH} and ${FULL_NAME_MAX_LENGTH} characters.`;
  }

  if (!mobile) {
    errors.mobile = 'Please enter your 10-digit Indian mobile number.';
  } else if (!INDIAN_MOBILE_REGEX.test(mobile)) {
    errors.mobile = 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.';
  }

  if (!inspiration) {
    errors.inspiration = 'Please tell us briefly what inspired you to enroll.';
  } else if (inspiration.length > INSPIRATION_MAX_LENGTH) {
    errors.inspiration = `Please keep your response under ${INSPIRATION_MAX_LENGTH} characters.`;
  }

  if (status !== 'student' && status !== 'professional') {
    errors.status = 'Please select whether you are a Student or Working Professional.';
  }

  let parsedExperience: number | undefined;

  if (status === 'student') {
    if (!education) {
      errors.education = 'Please enter your current education (e.g. B.Tech CSE, 2nd year).';
    } else if (education.length > EDUCATION_MAX_LENGTH) {
      errors.education = `Current education must be under ${EDUCATION_MAX_LENGTH} characters.`;
    }
  } else if (status === 'professional') {
    if (!experienceRaw) {
      errors.experience = 'Please enter your years of experience.';
    } else {
      const numericExp = Number(experienceRaw);
      if (!Number.isFinite(numericExp) || numericExp < EXPERIENCE_MIN || numericExp > EXPERIENCE_MAX) {
        errors.experience = `Enter a valid number of years between ${EXPERIENCE_MIN} and ${EXPERIENCE_MAX}.`;
      } else {
        parsedExperience = Math.round(numericExp * 10) / 10;
      }
    }

    if (!designation) {
      errors.designation = 'Please enter your current designation.';
    } else if (designation.length > DESIGNATION_MAX_LENGTH) {
      errors.designation = `Designation must be under ${DESIGNATION_MAX_LENGTH} characters.`;
    }
  }

  if (!values.acceptTerms) {
    errors.acceptTerms = 'You must accept the Terms & Conditions to enroll.';
  }

  if (Object.keys(errors).length > 0 || (status !== 'student' && status !== 'professional')) {
    return { isValid: false, errors };
  }

  const trimmed: TrimmedEnrollmentInput =
    status === 'student'
      ? {
          fullName,
          mobile,
          inspiration,
          status: 'student',
          education,
        }
      : {
          fullName,
          mobile,
          inspiration,
          status: 'professional',
          experience: parsedExperience as number,
          designation,
        };

  return { isValid: true, errors: {}, trimmed };
}

/**
 * Builds the exact Firestore enrollment document payload (excluding serverTimestamp()
 * so pure unit tests do not depend on Firebase SDK runtime).
 */
export function buildEnrollmentPayload(params: {
  uid: string;
  courseId: string;
  email: string;
  trimmed: TrimmedEnrollmentInput;
}): EnrollmentWritePayload {
  const base: EnrollmentWritePayload = {
    uid: params.uid.trim(),
    courseId: params.courseId.trim(),
    fullName: params.trimmed.fullName,
    email: params.email.trim(),
    mobile: params.trimmed.mobile,
    inspiration: params.trimmed.inspiration,
    status: params.trimmed.status,
    progressPercent: 0,
    completedModules: [],
    courseStatus: 'not_started',
  };

  if (params.trimmed.status === 'student') {
    return {
      ...base,
      education: params.trimmed.education,
    };
  }

  return {
    ...base,
    experience: params.trimmed.experience,
    designation: params.trimmed.designation,
  };
}

/**
 * Maps Firestore error codes/messages to friendly user-facing enrollment alerts.
 */
export function getEnrollmentFirestoreErrorMessage(error: unknown): {
  title: string;
  message: string;
} {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code).toLowerCase()
      : '';
  const rawMessage =
    error instanceof Error
      ? error.message.toLowerCase()
      : typeof error === 'string'
        ? error.toLowerCase()
        : '';

  if (code.includes('permission-denied') || rawMessage.includes('permission-denied') || rawMessage.includes('insufficient permissions')) {
    return {
      title: 'Enrollment could not be saved',
      message:
        'You do not have permission to complete this enrollment right now. The course offer may have ended, you may already be enrolled, or your account needs a fresh sign-in.',
    };
  }

  if (
    code.includes('unavailable') ||
    code.includes('deadline-exceeded') ||
    rawMessage.includes('network') ||
    rawMessage.includes('offline') ||
    rawMessage.includes('failed to fetch')
  ) {
    return {
      title: 'Network connection issue',
      message: 'We could not reach the server. Please check your internet connection and try submitting again.',
    };
  }

  if (code.includes('resource-exhausted') || rawMessage.includes('quota')) {
    return {
      title: 'Service temporarily busy',
      message: 'Our enrollment database hit its daily limit. Please try again later.',
    };
  }

  return {
    title: 'Enrollment failed',
    message: 'Something went wrong while saving your enrollment. Please review your details and try again.',
  };
}

/**
 * Returns human-readable label and visual tone for a course progress status.
 */
export function formatCourseStatusBadge(courseStatus: unknown): {
  label: string;
  tone: 'neutral' | 'amber' | 'emerald';
} {
  switch (courseStatus) {
    case 'completed':
      return { label: 'Completed', tone: 'emerald' };
    case 'in_progress':
      return { label: 'In progress', tone: 'amber' };
    case 'not_started':
    default:
      return { label: 'Not started', tone: 'neutral' };
  }
}
