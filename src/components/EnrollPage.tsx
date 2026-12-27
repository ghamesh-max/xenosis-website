import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  GraduationCap,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { db, OperationType, buildFirestoreErrorInfo } from '../lib/firebase';
import { findUserCourseEnrollment } from '../lib/enrollmentQuery';
import { isCourseAdminEmail, seedFreeAiCertificationCourse } from '../lib/seedCertificationCourse';
import { seedFreePythonCertificationCourse } from '../lib/seedPythonCourse';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ROUTE_PATHS } from '../utils/router';
import { trackEvent } from '../utils/analytics';
import {
  INSPIRATION_MAX_LENGTH,
  FULL_NAME_MAX_LENGTH,
  EDUCATION_MAX_LENGTH,
  DESIGNATION_MAX_LENGTH,
  EnrollmentFormValues,
  EnrollmentValidationErrors,
  LearnerStatus,
  getEnrollmentDocId,
  parseFirestoreTimestamp,
  isCoursePublished,
  isOfferExpired,
  validateEnrollmentForm,
  buildEnrollmentPayload,
  getEnrollmentFirestoreErrorMessage,
} from '../utils/enrollment';
import {
  DEFAULT_CERTIFICATION_COURSE,
  FREE_AI_CERT_COURSE_ID,
} from '../data/certificationData';
import {
  FREE_PYTHON_CERT_COURSE_ID,
  PYTHON_COURSE_META,
} from '../data/pythonCourseData';

interface EnrollPageProps {
  courseId: string;
  onNavigate: (to: string) => void;
}

interface CourseSummary {
  id: string;
  title: string;
  description: string;
  price: number;
  offerPrice: number;
  offerEndsAt: Date | null;
  totalModules?: number;
  estimatedHours?: number;
}

type PageLoadState = 'loading' | 'ready' | 'not_found' | 'error' | 'redirecting';

function formatOfferEndDate(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export const EnrollPage: React.FC<EnrollPageProps> = ({ courseId, onNavigate }) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [loadState, setLoadState] = useState<PageLoadState>('loading');
  const [notFoundReason, setNotFoundReason] = useState<'missing' | 'unpublished'>('missing');
  const [loadError, setLoadError] = useState<string>('');
  const [course, setCourse] = useState<CourseSummary | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const [formValues, setFormValues] = useState<EnrollmentFormValues>(() => ({
    fullName: user?.displayName?.trim() || '',
    mobile: '',
    inspiration: '',
    status: '',
    education: '',
    experience: '',
    designation: '',
    acceptTerms: false,
  }));
  const [fieldErrors, setFieldErrors] = useState<EnrollmentValidationErrors>({});
  const [submitError, setSubmitError] = useState<{ title: string; message: string } | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const duplicateRedirectedRef = useRef<boolean>(false);

  // Sync Google display name once if fullName is still empty
  useEffect(() => {
    if (user?.displayName) {
      setFormValues((prev) => (prev.fullName ? prev : { ...prev, fullName: user.displayName?.trim() || '' }));
    }
  }, [user?.displayName]);

  // Load course details, duplicate enrollment check, and optional saved mobile from users/{uid}
  const loadEnrollmentContext = useCallback(async () => {
    if (!user) return;
    setLoadState('loading');
    setLoadError('');

    const enrollmentPath = `enrollments?uid=${user.uid}&courseId=${courseId}`;
    const coursePath = `courses/${courseId}`;

    // 1. Check whether the learner is already enrolled using a uid-scoped query
    //    (avoids resource==null permission-denied on rules checking resource.data.uid)
    try {
      const existingEnrollment = await findUserCourseEnrollment(user.uid, courseId);
      if (existingEnrollment) {
        if (!duplicateRedirectedRef.current) {
          duplicateRedirectedRef.current = true;
          showToast({
            type: 'info',
            title: "You're already enrolled",
            message: 'Taking you to your enrolled courses.',
          });
          setLoadState('redirecting');
          onNavigate(ROUTE_PATHS.MY_COURSES);
        }
        return;
      }
    } catch (enrollmentError) {
      // Log and continue to load the course so a transient rule/network issue on enrollment check
      // doesn't hide the enrollment form.
      console.error(
        'Firestore Error: ',
        JSON.stringify(buildFirestoreErrorInfo(enrollmentError, OperationType.LIST, enrollmentPath))
      );
    }

    // 2. Fetch course document from Firestore (auto-seed if admin and flagship doc is missing)
    try {
      let courseSnap = await getDoc(doc(db, 'courses', courseId));

      if (!courseSnap.exists() && isCourseAdminEmail(user.email)) {
        if (courseId === FREE_AI_CERT_COURSE_ID) {
          const seedResult = await seedFreeAiCertificationCourse();
          if (seedResult.createdCourse || seedResult.createdModules) {
            showToast({
              type: 'success',
              title: 'Course initialized in Firestore',
              message: 'Created free-ai-certification and 3 starter modules in your database.',
            });
          }
          if (seedResult.seeded) {
            courseSnap = await getDoc(doc(db, 'courses', courseId));
          }
        } else if (courseId === FREE_PYTHON_CERT_COURSE_ID) {
          const seedResult = await seedFreePythonCertificationCourse();
          if (seedResult.createdCourse || seedResult.createdModules) {
            showToast({
              type: 'success',
              title: 'Python course initialized in Firestore',
              message: 'Created free-python-certification and all 8 modules in your database.',
            });
          }
          if (seedResult.seeded) {
            courseSnap = await getDoc(doc(db, 'courses', courseId));
          }
        }
      }

      let parsedCourse: CourseSummary;

      if (!courseSnap.exists()) {
        if (courseId === FREE_AI_CERT_COURSE_ID) {
          parsedCourse = {
            id: FREE_AI_CERT_COURSE_ID,
            title: DEFAULT_CERTIFICATION_COURSE.title,
            description: DEFAULT_CERTIFICATION_COURSE.subtitle,
            price: DEFAULT_CERTIFICATION_COURSE.price,
            offerPrice: DEFAULT_CERTIFICATION_COURSE.offerPrice,
            offerEndsAt: null,
            totalModules: DEFAULT_CERTIFICATION_COURSE.totalModules,
            estimatedHours: DEFAULT_CERTIFICATION_COURSE.estimatedHours,
          };
        } else if (courseId === FREE_PYTHON_CERT_COURSE_ID) {
          parsedCourse = {
            id: FREE_PYTHON_CERT_COURSE_ID,
            title: PYTHON_COURSE_META.title,
            description: PYTHON_COURSE_META.subtitle,
            price: PYTHON_COURSE_META.price,
            offerPrice: PYTHON_COURSE_META.offerPrice,
            offerEndsAt: null,
            totalModules: PYTHON_COURSE_META.totalModules,
            estimatedHours: 6,
          };
        } else {
          setCourse(null);
          setNotFoundReason('missing');
          setLoadState('not_found');
          return;
        }
      } else {
        const data = courseSnap.data();
        if (!isCoursePublished(data)) {
          setCourse(null);
          setNotFoundReason('unpublished');
          setLoadState('not_found');
          return;
        }

        const isPythonCourse = courseId === FREE_PYTHON_CERT_COURSE_ID;
        parsedCourse = {
          id: courseSnap.id,
          title:
            typeof data.title === 'string' && data.title.trim()
              ? data.title.trim()
              : isPythonCourse
                ? PYTHON_COURSE_META.title
                : 'Free AI Certification',
          description:
            typeof data.description === 'string' && data.description.trim()
              ? data.description.trim()
              : isPythonCourse
                ? PYTHON_COURSE_META.subtitle
                : 'Self-paced AI certification course by Xenosis IT Solutions.',
          price: typeof data.price === 'number' && data.price >= 0 ? data.price : 999,
          offerPrice: typeof data.offerPrice === 'number' && data.offerPrice >= 0 ? data.offerPrice : 0,
          offerEndsAt: parseFirestoreTimestamp(data.offerEndsAt),
          totalModules: typeof data.totalModules === 'number' && data.totalModules > 0 ? data.totalModules : undefined,
          estimatedHours:
            typeof data.estimatedHours === 'number' && data.estimatedHours > 0 ? data.estimatedHours : undefined,
        };
      }

      setCourse(parsedCourse);
      setNowMs(Date.now());
      setLoadState('ready');

      // Best-effort prefill from existing users/{uid} profile (non-blocking)
      try {
        const userSnap = await getDoc(doc(db, 'users', user.uid));
        if (userSnap.exists()) {
          const userData = userSnap.data();
          setFormValues((prev) => ({
            ...prev,
            fullName:
              prev.fullName ||
              (typeof userData.fullName === 'string' && userData.fullName.trim()) ||
              (typeof userData.name === 'string' && userData.name.trim()) ||
              '',
            mobile:
              prev.mobile ||
              (typeof userData.mobile === 'string' && /^[6-9]\d{9}$/.test(userData.mobile.trim())
                ? userData.mobile.trim()
                : ''),
          }));
        }
      } catch {
        // Prefill is optional; do not interrupt enrollment flow
      }
    } catch (error) {
      console.error(
        'Firestore Error: ',
        JSON.stringify(buildFirestoreErrorInfo(error, OperationType.GET, coursePath))
      );
      const friendly = getEnrollmentFirestoreErrorMessage(error);
      setLoadError(friendly.message);
      setLoadState('error');
    }
  }, [user, courseId, onNavigate, showToast]);

  useEffect(() => {
    duplicateRedirectedRef.current = false;
    void loadEnrollmentContext();
  }, [loadEnrollmentContext]);

  // Keep offer expiry check fresh every 30s while the form is open
  useEffect(() => {
    if (!course?.offerEndsAt) return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, [course?.offerEndsAt]);

  const offerEnded = Boolean(course && isOfferExpired(course.offerEndsAt, nowMs));

  const updateField = <K extends keyof EnrollmentFormValues>(key: K, value: EnrollmentFormValues[K]) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key as keyof EnrollmentValidationErrors]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key as keyof EnrollmentValidationErrors];
        return next;
      });
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleStatusChange = (nextStatus: LearnerStatus) => {
    setFormValues((prev) => ({ ...prev, status: nextStatus }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.status;
      if (nextStatus === 'student') {
        delete next.experience;
        delete next.designation;
      } else {
        delete next.education;
      }
      return next;
    });
    if (submitError) setSubmitError(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !course || submitting) return;

    // Re-check offer deadline at submit time
    const expiredNow = isOfferExpired(course.offerEndsAt, Date.now());
    if (expiredNow) {
      setNowMs(Date.now());
      showToast({
        type: 'error',
        title: 'Offer ended',
        message: 'The free enrollment window for this course has ended.',
      });
      return;
    }

    const validation = validateEnrollmentForm(formValues);
    if (!validation.isValid || !validation.trimmed) {
      setFieldErrors(validation.errors);
      const firstErrorField = Object.keys(validation.errors)[0];
      if (firstErrorField) {
        const el = document.getElementById(`enroll-${firstErrorField}`);
        el?.focus();
      }
      return;
    }

    setFieldErrors({});
    setSubmitError(null);
    setSubmitting(true);

    const enrollmentDocId = getEnrollmentDocId(user.uid, course.id);
    const enrollmentRef = doc(db, 'enrollments', enrollmentDocId);
    const enrollmentPath = `enrollments/${enrollmentDocId}`;
    const userRef = doc(db, 'users', user.uid);
    const userPath = `users/${user.uid}`;

    try {
      // Guard against duplicate submission (e.g. open in another tab) using uid-scoped query
      const existingEnrollment = await findUserCourseEnrollment(user.uid, course.id);
      if (existingEnrollment) {
        showToast({
          type: 'info',
          title: "You're already enrolled",
          message: 'Taking you to your enrolled courses.',
        });
        onNavigate(ROUTE_PATHS.MY_COURSES);
        return;
      }

      const payload = buildEnrollmentPayload({
        uid: user.uid,
        courseId: course.id,
        email: user.email || '',
        trimmed: validation.trimmed,
      });

      // 1. Create enrollments/{uid}_{courseId}
      try {
        await setDoc(enrollmentRef, {
          ...payload,
          enrolledAt: serverTimestamp(),
        });
      } catch (error) {
        console.error(
          'Firestore Error: ',
          JSON.stringify(buildFirestoreErrorInfo(error, OperationType.CREATE, enrollmentPath))
        );
        throw error;
      }

      // 2. Sync mobile number and fullName onto users/{uid}
      try {
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          await updateDoc(userRef, {
            name: payload.fullName,
            fullName: payload.fullName,
            mobile: payload.mobile,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(userRef, {
            name: payload.fullName,
            fullName: payload.fullName,
            email: payload.email,
            photoURL: (user.photoURL || '').trim().slice(0, 1000),
            mobile: payload.mobile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (profileError) {
        // Log structured error; do not block learner since enrollment doc is already persisted
        console.error(
          'Firestore Error: ',
          JSON.stringify(buildFirestoreErrorInfo(profileError, OperationType.UPDATE, userPath))
        );
      }

      trackEvent('enroll_submit', {
        courseId: course.id,
        status: payload.status,
      });

      showToast({
        type: 'success',
        title: "You're enrolled! 🎉",
        message: `Welcome to ${course.title}.`,
      });
      onNavigate(ROUTE_PATHS.MY_COURSES);
    } catch (error) {
      const friendly = getEnrollmentFirestoreErrorMessage(error);
      setSubmitError(friendly);
      showToast({
        type: 'error',
        title: friendly.title,
        message: friendly.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Loading Skeleton State
  if (loadState === 'loading' || loadState === 'redirecting') {
    return (
      <section className="min-h-[75vh] bg-[#0e0f13] pt-28 sm:pt-32 pb-20 border-b border-[#1f222b]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6" role="status" aria-label="Loading enrollment form">
          <div className="h-5 w-40 rounded bg-[#1a1d27] animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 bg-[#14161e] border border-[#232733] rounded-2xl p-6 space-y-4">
              <div className="h-4 w-28 rounded bg-[#1f2330] animate-pulse" />
              <div className="h-7 w-4/5 rounded bg-[#1f2330] animate-pulse" />
              <div className="h-10 w-44 rounded bg-[#1f2330] animate-pulse" />
              <div className="h-24 w-full rounded-xl bg-[#101218] animate-pulse" />
            </div>
            <div className="lg:col-span-7 bg-[#14161e] border border-[#232733] rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="h-7 w-56 rounded bg-[#1f2330] animate-pulse" />
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="space-y-2">
                  <div className="h-4 w-32 rounded bg-[#1f2330] animate-pulse" />
                  <div className="h-11 w-full rounded-lg bg-[#101218] animate-pulse" />
                </div>
              ))}
              <div className="h-12 w-full rounded-lg bg-[#1f2330] animate-pulse" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Course Not Found / Unpublished State
  if (loadState === 'not_found' || !course) {
    return (
      <section className="min-h-[72vh] bg-[#0e0f13] pt-28 sm:pt-32 pb-20 border-b border-[#1f222b] flex items-center">
        <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-7 sm:p-10 text-center space-y-5 shadow-xl">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#1c1317] border border-[#ea1d24]/40 flex items-center justify-center text-[#ea1d24]">
              <AlertCircle className="w-7 h-7" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {notFoundReason === 'unpublished' ? 'Enrollment not open yet' : 'Course not found'}
              </h1>
              <p className="text-sm text-neutral-300 leading-relaxed">
                {notFoundReason === 'unpublished' ? (
                  <>
                    The course <span className="font-mono text-white">{courseId}</span> is currently in draft and not
                    yet open for enrollment.
                  </>
                ) : (
                  <>
                    The course document <span className="font-mono text-white">courses/{courseId}</span> was not found
                    in Firestore.
                  </>
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    courseId === FREE_PYTHON_CERT_COURSE_ID
                      ? ROUTE_PATHS.FREE_PYTHON_CERTIFICATE
                      : ROUTE_PATHS.FREE_AI_CERTIFICATE
                  )
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer"
              >
                <span>
                  {courseId === FREE_PYTHON_CERT_COURSE_ID
                    ? 'View Python Course'
                    : 'View Free AI Certificate'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate(ROUTE_PATHS.HOME)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-neutral-200 hover:text-white bg-[#191b22] hover:bg-[#232630] border border-[#2b2f3d] rounded-lg transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to Home</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Error Loading Course State
  if (loadState === 'error') {
    return (
      <section className="min-h-[72vh] bg-[#0e0f13] pt-28 sm:pt-32 pb-20 border-b border-[#1f222b] flex items-center">
        <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div
            role="alert"
            className="bg-[#14161e] border border-[#ea1d24]/40 rounded-2xl p-7 sm:p-10 text-center space-y-5 shadow-xl"
          >
            <div className="w-14 h-14 mx-auto rounded-full bg-[#1c1317] border border-[#ea1d24]/40 flex items-center justify-center text-[#ea1d24]">
              <AlertCircle className="w-7 h-7" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-white tracking-tight">Unable to load course</h1>
              <p className="text-sm text-neutral-300 leading-relaxed">{loadError}</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => void loadEnrollmentContext()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Try Again</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    courseId === FREE_PYTHON_CERT_COURSE_ID
                      ? ROUTE_PATHS.FREE_PYTHON_CERTIFICATE
                      : ROUTE_PATHS.FREE_AI_CERTIFICATE
                  )
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-neutral-200 hover:text-white bg-[#191b22] hover:bg-[#232630] border border-[#2b2f3d] rounded-lg transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to Course Page</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const inspirationCount = formValues.inspiration.length;
  const isPythonCourse = courseId === FREE_PYTHON_CERT_COURSE_ID;
  const courseOverviewPath = isPythonCourse
    ? ROUTE_PATHS.FREE_PYTHON_CERTIFICATE
    : ROUTE_PATHS.FREE_AI_CERTIFICATE;

  return (
    <section className="min-h-[78vh] bg-[#0e0f13] pt-24 sm:pt-28 pb-20 border-b border-[#1f222b]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Back Breadcrumb */}
        <div>
          <a
            href={courseOverviewPath}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(courseOverviewPath);
            }}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Course Overview</span>
          </a>
        </div>

        {/* Main 2-column Responsive Layout (Course Summary first on mobile for clear context) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Course Summary Card */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
            <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-6 shadow-xl space-y-5">
              {/* Offer Badge */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#232733]">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Course Summary
                </span>
                {offerEnded ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#232630] border border-[#363b4d] text-xs font-semibold text-neutral-300">
                    <Clock className="w-3.5 h-3.5 text-neutral-400" aria-hidden="true" />
                    <span>Offer ended</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#ea1d24]/15 border border-[#ea1d24]/40 text-xs font-semibold text-[#ff6b70]">
                    <Sparkles className="w-3.5 h-3.5 text-[#ea1d24]" aria-hidden="true" />
                    <span>Limited time offer</span>
                  </span>
                )}
              </div>

              {/* Title & Description */}
              <div className="space-y-2">
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
                  {course.title}
                </h1>
                <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">{course.description}</p>
              </div>

              {/* Strikethrough ₹999 -> FREE Price Block */}
              <div className="p-4 rounded-xl bg-[#101218] border border-[#232733] space-y-2">
                <div className="flex items-baseline gap-3">
                  <span className="text-xl sm:text-2xl font-semibold text-neutral-500 line-through decoration-[#ea1d24] decoration-2">
                    ₹{course.price}
                  </span>
                  {offerEnded ? (
                    <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                      ₹{course.price}
                    </span>
                  ) : (
                    <span className="text-2xl sm:text-3xl font-bold text-emerald-400 tracking-tight">
                      {course.offerPrice === 0 ? 'FREE' : `₹${course.offerPrice}`}
                    </span>
                  )}
                  {!offerEnded && <span className="text-xs font-medium text-neutral-400">100% waived</span>}
                </div>

                {course.offerEndsAt && (
                  <p className="text-xs text-neutral-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#ea1d24] shrink-0" aria-hidden="true" />
                    <span>
                      {offerEnded ? 'Offer ended on ' : 'Free offer ends '}
                      <span className="font-mono text-neutral-200">{formatOfferEndDate(course.offerEndsAt)}</span>
                    </span>
                  </p>
                )}
              </div>

              {/* Quick Included Highlights */}
              <ul className="space-y-2.5 text-xs sm:text-sm text-neutral-300">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#ea1d24] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {course.totalModules ? `${course.totalModules} self-paced modules` : 'Self-paced online modules'}
                    {course.estimatedHours ? ` (~${course.estimatedHours} hrs)` : ''}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Award className="w-4 h-4 text-[#ea1d24] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {isPythonCourse
                      ? '8 Xenosis PDF notes & 28 practice exercises'
                      : 'Verified Xenosis IT Solutions PDF certificate with QR'}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#ea1d24] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>No credit card required · Instant free enrollment</span>
                </li>
              </ul>
            </div>
          </aside>

          {/* Right Column: Enrollment Form Card */}
          <div className="lg:col-span-7">
            <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
              <div className="space-y-1.5 pb-4 border-b border-[#232733]">
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  Complete your enrollment
                </h2>
                <p className="text-xs sm:text-sm text-neutral-400">
                  Takes less than a minute. Your details help us issue your verified certificate accurately.
                </p>
              </div>

              {/* Offer Ended Lockout Banner */}
              {offerEnded && (
                <div
                  role="alert"
                  className="p-4 rounded-xl bg-[#1c1317] border border-[#ea1d24]/50 flex items-start gap-3 text-sm text-neutral-200"
                >
                  <AlertCircle className="w-5 h-5 text-[#ea1d24] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="font-semibold text-white">Offer ended</p>
                    <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                      The limited-time free enrollment window for this course has closed. New free enrollments are
                      currently disabled.
                    </p>
                  </div>
                </div>
              )}

              {/* Submit Error Alert */}
              {submitError && (
                <div
                  role="alert"
                  className="p-4 rounded-xl bg-[#1c1317] border border-[#ea1d24]/50 flex items-start gap-3 text-sm text-neutral-200"
                >
                  <AlertCircle className="w-5 h-5 text-[#ea1d24] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="font-semibold text-white">{submitError.title}</p>
                    <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">{submitError.message}</p>
                  </div>
                </div>
              )}

              <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-5">
                {/* 1. Full Name */}
                <div className="space-y-1.5">
                  <label htmlFor="enroll-fullName" className="block text-sm font-medium text-neutral-200">
                    Full name <span className="text-[#ea1d24]">*</span>
                  </label>
                  <input
                    id="enroll-fullName"
                    name="fullName"
                    type="text"
                    required
                    maxLength={FULL_NAME_MAX_LENGTH}
                    disabled={submitting || offerEnded}
                    value={formValues.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="Enter your full name"
                    aria-invalid={Boolean(fieldErrors.fullName)}
                    aria-describedby={
                      fieldErrors.fullName ? 'enroll-fullName-helper enroll-fullName-error' : 'enroll-fullName-helper'
                    }
                    className={`w-full px-3.5 py-2.5 rounded-lg bg-[#0e0f13] border text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:ring-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
                      fieldErrors.fullName
                        ? 'border-[#ea1d24] focus:ring-[#ea1d24]/40'
                        : 'border-[#2b3040] focus:border-[#ea1d24] focus:ring-[#ea1d24]/25'
                    }`}
                  />
                  <p id="enroll-fullName-helper" className="text-xs text-neutral-400">
                    This name will be printed on your certificate.
                  </p>
                  {fieldErrors.fullName && (
                    <p id="enroll-fullName-error" role="alert" className="text-xs font-medium text-[#ff6b70]">
                      {fieldErrors.fullName}
                    </p>
                  )}
                </div>

                {/* 2. Email (Read-only from Google) */}
                <div className="space-y-1.5">
                  <label htmlFor="enroll-email" className="block text-sm font-medium text-neutral-200">
                    Email address
                  </label>
                  <div className="relative">
                    <input
                      id="enroll-email"
                      name="email"
                      type="email"
                      readOnly
                      value={user?.email || ''}
                      aria-readonly="true"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-lg bg-[#101218] border border-[#232733] text-sm text-neutral-400 cursor-not-allowed focus:outline-none"
                    />
                    <Lock
                      className="w-4 h-4 text-neutral-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-xs text-neutral-500">Prefilled from your Google account (read-only).</p>
                </div>

                {/* 3. Mobile Number (+91 prefix + 10-digit Indian mobile) */}
                <div className="space-y-1.5">
                  <label htmlFor="enroll-mobile" className="block text-sm font-medium text-neutral-200">
                    Mobile number <span className="text-[#ea1d24]">*</span>
                  </label>
                  <div
                    className={`flex items-stretch rounded-lg overflow-hidden border transition-colors bg-[#0e0f13] ${
                      fieldErrors.mobile
                        ? 'border-[#ea1d24] focus-within:ring-2 focus-within:ring-[#ea1d24]/40'
                        : 'border-[#2b3040] focus-within:border-[#ea1d24] focus-within:ring-2 focus-within:ring-[#ea1d24]/25'
                    } ${submitting || offerEnded ? 'opacity-60' : ''}`}
                  >
                    <span
                      className="inline-flex items-center px-3.5 bg-[#191c25] border-r border-[#2b3040] text-sm font-mono font-medium text-neutral-300 select-none shrink-0"
                      aria-hidden="true"
                    >
                      +91
                    </span>
                    <input
                      id="enroll-mobile"
                      name="mobile"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      required
                      maxLength={10}
                      disabled={submitting || offerEnded}
                      value={formValues.mobile}
                      onChange={(e) => {
                        // Allow only digits so mobile keyboards stay crisp
                        const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
                        updateField('mobile', digitsOnly);
                      }}
                      placeholder="9876543210"
                      aria-invalid={Boolean(fieldErrors.mobile)}
                      aria-describedby={fieldErrors.mobile ? 'enroll-mobile-error' : 'enroll-mobile-helper'}
                      className="w-full px-3.5 py-2.5 bg-transparent text-sm text-white font-mono placeholder:text-neutral-500 focus:outline-none disabled:cursor-not-allowed"
                    />
                  </div>
                  <p id="enroll-mobile-helper" className="text-xs text-neutral-500">
                    10-digit Indian mobile number starting with 6–9.
                  </p>
                  {fieldErrors.mobile && (
                    <p id="enroll-mobile-error" role="alert" className="text-xs font-medium text-[#ff6b70]">
                      {fieldErrors.mobile}
                    </p>
                  )}
                </div>

                {/* 4. What inspired you to enroll? */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="enroll-inspiration" className="block text-sm font-medium text-neutral-200">
                      What inspired you to enroll? <span className="text-[#ea1d24]">*</span>
                    </label>
                    <span
                      className={`text-xs font-mono tabular-nums ${
                        inspirationCount >= INSPIRATION_MAX_LENGTH ? 'text-[#ff6b70]' : 'text-neutral-400'
                      }`}
                      aria-live="polite"
                    >
                      {inspirationCount}/{INSPIRATION_MAX_LENGTH}
                    </span>
                  </div>
                  <textarea
                    id="enroll-inspiration"
                    name="inspiration"
                    rows={3}
                    required
                    maxLength={INSPIRATION_MAX_LENGTH}
                    disabled={submitting || offerEnded}
                    value={formValues.inspiration}
                    onChange={(e) => updateField('inspiration', e.target.value.slice(0, INSPIRATION_MAX_LENGTH))}
                    placeholder={
                      isPythonCourse
                        ? 'Share your learning goal or what excites you about Python...'
                        : 'Share your learning goal or what excites you about AI...'
                    }
                    aria-invalid={Boolean(fieldErrors.inspiration)}
                    aria-describedby={fieldErrors.inspiration ? 'enroll-inspiration-error' : undefined}
                    className={`w-full px-3.5 py-2.5 rounded-lg bg-[#0e0f13] border text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:ring-2 transition-colors resize-y disabled:opacity-60 disabled:cursor-not-allowed ${
                      fieldErrors.inspiration
                        ? 'border-[#ea1d24] focus:ring-[#ea1d24]/40'
                        : 'border-[#2b3040] focus:border-[#ea1d24] focus:ring-[#ea1d24]/25'
                    }`}
                  />
                  {fieldErrors.inspiration && (
                    <p id="enroll-inspiration-error" role="alert" className="text-xs font-medium text-[#ff6b70]">
                      {fieldErrors.inspiration}
                    </p>
                  )}
                </div>

                {/* 5. Current Status Radio Group */}
                <fieldset className="space-y-2.5" disabled={submitting || offerEnded}>
                  <legend className="text-sm font-medium text-neutral-200">
                    Current status <span className="text-[#ea1d24]">*</span>
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label
                      htmlFor="enroll-status-student"
                      className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                        formValues.status === 'student'
                          ? 'bg-[#ea1d24]/10 border-[#ea1d24] text-white'
                          : 'bg-[#0e0f13] border-[#2b3040] text-neutral-300 hover:border-[#3d445a]'
                      } ${submitting || offerEnded ? 'opacity-60 cursor-not-allowed' : ''}`}
                    >
                      <input
                        id="enroll-status-student"
                        type="radio"
                        name="status"
                        value="student"
                        checked={formValues.status === 'student'}
                        onChange={() => handleStatusChange('student')}
                        className="accent-[#ea1d24] w-4 h-4 shrink-0"
                      />
                      <GraduationCap className="w-4 h-4 text-[#ea1d24] shrink-0" aria-hidden="true" />
                      <span className="text-sm font-medium">Student</span>
                    </label>

                    <label
                      htmlFor="enroll-status-professional"
                      className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                        formValues.status === 'professional'
                          ? 'bg-[#ea1d24]/10 border-[#ea1d24] text-white'
                          : 'bg-[#0e0f13] border-[#2b3040] text-neutral-300 hover:border-[#3d445a]'
                      } ${submitting || offerEnded ? 'opacity-60 cursor-not-allowed' : ''}`}
                    >
                      <input
                        id="enroll-status-professional"
                        type="radio"
                        name="status"
                        value="professional"
                        checked={formValues.status === 'professional'}
                        onChange={() => handleStatusChange('professional')}
                        className="accent-[#ea1d24] w-4 h-4 shrink-0"
                      />
                      <Briefcase className="w-4 h-4 text-[#ea1d24] shrink-0" aria-hidden="true" />
                      <span className="text-sm font-medium">Working Professional</span>
                    </label>
                  </div>
                  {fieldErrors.status && (
                    <p id="enroll-status" role="alert" className="text-xs font-medium text-[#ff6b70]">
                      {fieldErrors.status}
                    </p>
                  )}
                </fieldset>

                {/* Conditional Fields: Student */}
                {formValues.status === 'student' && (
                  <div className="p-4 rounded-xl bg-[#101218] border border-[#232733] space-y-1.5">
                    <label htmlFor="enroll-education" className="block text-sm font-medium text-neutral-200">
                      Current education <span className="text-[#ea1d24]">*</span>
                    </label>
                    <input
                      id="enroll-education"
                      name="education"
                      type="text"
                      required
                      maxLength={EDUCATION_MAX_LENGTH}
                      disabled={submitting || offerEnded}
                      value={formValues.education}
                      onChange={(e) => updateField('education', e.target.value)}
                      placeholder="e.g. B.Tech CSE, 2nd year"
                      aria-invalid={Boolean(fieldErrors.education)}
                      aria-describedby={fieldErrors.education ? 'enroll-education-error' : undefined}
                      className={`w-full px-3.5 py-2.5 rounded-lg bg-[#0e0f13] border text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:ring-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
                        fieldErrors.education
                          ? 'border-[#ea1d24] focus:ring-[#ea1d24]/40'
                          : 'border-[#2b3040] focus:border-[#ea1d24] focus:ring-[#ea1d24]/25'
                      }`}
                    />
                    {fieldErrors.education && (
                      <p id="enroll-education-error" role="alert" className="text-xs font-medium text-[#ff6b70]">
                        {fieldErrors.education}
                      </p>
                    )}
                  </div>
                )}

                {/* Conditional Fields: Working Professional */}
                {formValues.status === 'professional' && (
                  <div className="p-4 rounded-xl bg-[#101218] border border-[#232733] grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="enroll-experience" className="block text-sm font-medium text-neutral-200">
                        Years of experience <span className="text-[#ea1d24]">*</span>
                      </label>
                      <input
                        id="enroll-experience"
                        name="experience"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        max={60}
                        step="0.5"
                        required
                        disabled={submitting || offerEnded}
                        value={formValues.experience}
                        onChange={(e) => updateField('experience', e.target.value)}
                        placeholder="e.g. 2"
                        aria-invalid={Boolean(fieldErrors.experience)}
                        aria-describedby={fieldErrors.experience ? 'enroll-experience-error' : undefined}
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-[#0e0f13] border text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:ring-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
                          fieldErrors.experience
                            ? 'border-[#ea1d24] focus:ring-[#ea1d24]/40'
                            : 'border-[#2b3040] focus:border-[#ea1d24] focus:ring-[#ea1d24]/25'
                        }`}
                      />
                      {fieldErrors.experience && (
                        <p id="enroll-experience-error" role="alert" className="text-xs font-medium text-[#ff6b70]">
                          {fieldErrors.experience}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="enroll-designation" className="block text-sm font-medium text-neutral-200">
                        Designation <span className="text-[#ea1d24]">*</span>
                      </label>
                      <input
                        id="enroll-designation"
                        name="designation"
                        type="text"
                        required
                        maxLength={DESIGNATION_MAX_LENGTH}
                        disabled={submitting || offerEnded}
                        value={formValues.designation}
                        onChange={(e) => updateField('designation', e.target.value)}
                        placeholder="e.g. Software Engineer"
                        aria-invalid={Boolean(fieldErrors.designation)}
                        aria-describedby={fieldErrors.designation ? 'enroll-designation-error' : undefined}
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-[#0e0f13] border text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:ring-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
                          fieldErrors.designation
                            ? 'border-[#ea1d24] focus:ring-[#ea1d24]/40'
                            : 'border-[#2b3040] focus:border-[#ea1d24] focus:ring-[#ea1d24]/25'
                        }`}
                      />
                      {fieldErrors.designation && (
                        <p id="enroll-designation-error" role="alert" className="text-xs font-medium text-[#ff6b70]">
                          {fieldErrors.designation}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* 6. Terms & Conditions Checkbox */}
                <div className="space-y-1.5 pt-1">
                  <label
                    htmlFor="enroll-acceptTerms"
                    className={`flex items-start gap-3 text-xs sm:text-sm text-neutral-300 cursor-pointer ${
                      submitting || offerEnded ? 'opacity-60 cursor-not-allowed' : ''
                    }`}
                  >
                    <input
                      id="enroll-acceptTerms"
                      name="acceptTerms"
                      type="checkbox"
                      required
                      disabled={submitting || offerEnded}
                      checked={formValues.acceptTerms}
                      onChange={(e) => updateField('acceptTerms', e.target.checked)}
                      aria-invalid={Boolean(fieldErrors.acceptTerms)}
                      aria-describedby={fieldErrors.acceptTerms ? 'enroll-acceptTerms-error' : undefined}
                      className="mt-0.5 w-4 h-4 rounded accent-[#ea1d24] shrink-0"
                    />
                    <span className="leading-relaxed">
                      I accept the{' '}
                      <a
                        href={ROUTE_PATHS.TERMS}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white underline decoration-[#ea1d24] underline-offset-2 hover:text-[#ff6b70] transition-colors"
                      >
                        Terms &amp; Conditions
                      </a>{' '}
                      of Xenosis IT Solutions. <span className="text-[#ea1d24]">*</span>
                    </span>
                  </label>
                  {fieldErrors.acceptTerms && (
                    <p id="enroll-acceptTerms-error" role="alert" className="text-xs font-medium text-[#ff6b70]">
                      {fieldErrors.acceptTerms}
                    </p>
                  )}
                </div>

                {/* 7. Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting || offerEnded}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors shadow-md subtle-lift cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Enrolling…</span>
                      </>
                    ) : offerEnded ? (
                      <span>Offer Ended</span>
                    ) : (
                      <span>Enroll for Free</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
