import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import {
  arrayUnion,
  doc,
  getDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Lock,
} from 'lucide-react';
import coursePythonImage from '../assets/images/course_python_certification_1798127372343.jpg';
import {
  FREE_PYTHON_CERT_COURSE_ID,
  PYTHON_COURSE_META,
  PYTHON_FAQS,
  PYTHON_MODULES,
  PYTHON_PRACTICE_PROBLEMS,
} from '../data/pythonCourseData';
import { db, OperationType, buildFirestoreErrorInfo } from '../lib/firebase';
import { findUserCourseEnrollment } from '../lib/enrollmentQuery';
import {
  isCourseAdminEmail,
  seedFreePythonCertificationCourse,
} from '../lib/seedPythonCourse';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  ROUTE_PATHS,
  getCertificatePath,
  getCoursePath,
  getEnrollPath,
} from '../utils/router';
import {
  getEnrollmentDocId,
  getEnrollmentFirestoreErrorMessage,
} from '../utils/enrollment';
import { normalizeStringIdList } from '../utils/courseProgress';
import {
  areAllPythonModulesCompleted,
  getModuleCompletionReadiness,
  getPracticeProblemsForModule,
  loadPythonLocalProgress,
  savePythonCompletedExercises,
  savePythonNotesReviewed,
} from '../utils/pythonProgress';
import { MarkdownRenderer } from './MarkdownRenderer';
import { PracticeProblemCard } from './PracticeProblemCard';

interface FreePythonCertificatePageProps {
  onNavigate: (to: string) => void;
}

type CourseTab = 'modules' | 'overview' | 'faq';

const GoogleMark: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M12 5.04c1.68 0 3.19.58 4.38 1.72l3.27-3.27C17.66 1.63 15.08.6 12 .6 7.31.6 3.26 3.29 1.29 7.21l3.82 2.97C6.02 7.23 8.77 5.04 12 5.04z"
    />
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.82-.07-1.61-.21-2.37H12v4.49h6.45c-.28 1.5-1.12 2.77-2.39 3.62l3.7 2.87c2.16-1.99 3.73-4.93 3.73-8.61z"
    />
    <path
      fill="#FBBC05"
      d="M5.11 14.82A7.16 7.16 0 0 1 4.74 12c0-.98.17-1.92.37-2.82L1.29 6.21A11.37 11.37 0 0 0 .6 12c0 1.84.44 3.58 1.21 5.12l3.3-2.3z"
    />
    <path
      fill="#34A853"
      d="M12 23.4c3.08 0 5.66-1.02 7.55-2.76l-3.7-2.87c-1.02.69-2.33 1.1-3.85 1.1-3.23 0-5.98-2.19-6.89-5.14l-3.82 2.97C3.26 20.71 7.31 23.4 12 23.4z"
    />
  </svg>
);

const AnimatedFreeBadge: React.FC = () => (
  <span
    className="free-badge-animated inline-flex items-center px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider text-emerald-950 bg-emerald-400 shadow-sm shrink-0 whitespace-nowrap"
    aria-label="Free course"
  >
    FREE
  </span>
);

export const FreePythonCertificatePage: React.FC<FreePythonCertificatePageProps> = ({
  onNavigate,
}) => {
  const {
    user,
    loading: authLoading,
    signingIn,
    consumePendingRedirect,
    signInWithGoogle,
  } = useAuth();
  const { showToast } = useToast();
  const adminSeedAttemptedRef = useRef<boolean>(false);

  const [activeTab, setActiveTab] = useState<CourseTab>('modules');
  const [selectedModuleOrder, setSelectedModuleOrder] = useState<number>(1);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);

  // Per-user step progress (Step 1: notes studied, Step 2: exercises solved)
  const [notesReviewed, setNotesReviewed] = useState<Set<string>>(() => new Set());
  const [completedExercises, setCompletedExercises] = useState<Set<string>>(() => new Set());

  // Auth / enrollment / Firestore progress state
  const [courseDocExists, setCourseDocExists] = useState<boolean | null>(null);
  const [alreadyEnrolled, setAlreadyEnrolled] = useState<boolean>(false);
  const [enrollmentChecking, setEnrollmentChecking] = useState<boolean>(false);
  const [doneModules, setDoneModules] = useState<string[]>([]);
  const [markingDoneId, setMarkingDoneId] = useState<string | null>(null);

  // Load user-scoped local progress whenever signed-in user changes
  useEffect(() => {
    const loaded = loadPythonLocalProgress(user?.uid);
    setNotesReviewed(loaded.notesReviewed);
    setCompletedExercises(loaded.completedExercises);
  }, [user?.uid]);

  // Check whether courses/free-python-certification exists in Firestore
  const checkCourseDoc = useCallback(async () => {
    const coursePath = `courses/${FREE_PYTHON_CERT_COURSE_ID}`;
    try {
      const snap = await getDoc(doc(db, 'courses', FREE_PYTHON_CERT_COURSE_ID));
      setCourseDocExists(snap.exists());
    } catch (error) {
      console.error(
        'Firestore Error: ',
        JSON.stringify(buildFirestoreErrorInfo(error, OperationType.GET, coursePath))
      );
      setCourseDocExists(false);
    }
  }, []);

  useEffect(() => {
    void checkCourseDoc();
  }, [checkCourseDoc]);

  // Auto-seed courses/free-python-certification + 8 modules when signed in as course admin
  useEffect(() => {
    if (authLoading || !user || courseDocExists !== false) return;
    if (!isCourseAdminEmail(user.email) || adminSeedAttemptedRef.current) return;

    adminSeedAttemptedRef.current = true;
    let cancelled = false;

    const runSeed = async () => {
      const result = await seedFreePythonCertificationCourse();
      if (cancelled) return;
      if (result.createdCourse || result.createdModules) {
        showToast({
          type: 'success',
          title: 'Python course initialized in Firestore',
          message: 'Created free-python-certification and all 8 modules in your database.',
        });
      }
      if (result.seeded) {
        setCourseDocExists(true);
      }
    };

    void runSeed();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, courseDocExists, showToast]);

  // Check signed-in user's enrollment & load done modules (stored in readModules)
  useEffect(() => {
    if (authLoading || !user) {
      setAlreadyEnrolled(false);
      setDoneModules([]);
      setEnrollmentChecking(false);
      return;
    }

    let cancelled = false;
    setEnrollmentChecking(true);
    const enrollmentPath = `enrollments?uid=${user.uid}&courseId=${FREE_PYTHON_CERT_COURSE_ID}`;

    const checkEnrollment = async () => {
      try {
        const existing = await findUserCourseEnrollment(user.uid, FREE_PYTHON_CERT_COURSE_ID);
        if (cancelled) return;
        if (existing) {
          const data = existing.data();
          const readIds = normalizeStringIdList(data.readModules);
          setAlreadyEnrolled(true);
          setDoneModules(readIds);
          const firstIncomplete = PYTHON_MODULES.find((m) => !readIds.includes(m.id));
          if (firstIncomplete) {
            setSelectedModuleOrder(firstIncomplete.order);
          } else {
            setSelectedModuleOrder(PYTHON_MODULES.length);
          }
        } else {
          setAlreadyEnrolled(false);
          setDoneModules([]);
          setSelectedModuleOrder(1);
        }
      } catch (error) {
        console.error(
          'Firestore Error: ',
          JSON.stringify(buildFirestoreErrorInfo(error, OperationType.LIST, enrollmentPath))
        );
      } finally {
        if (!cancelled) {
          setEnrollmentChecking(false);
        }
      }
    };

    void checkEnrollment();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user]);

  // Sequential locking:
  // - Before enrollment: ALL modules (1..8) are locked & disabled.
  // - After enrollment: Module 1 is unlocked; Module N is unlocked ONLY if Module N-1 is in doneModules.
  const isModuleUnlocked = useCallback(
    (order: number): boolean => {
      if (!alreadyEnrolled) return false;
      if (order <= 1) return true;
      const prevModule = PYTHON_MODULES.find((m) => m.order === order - 1);
      if (!prevModule) return false;
      return doneModules.includes(prevModule.id);
    },
    [alreadyEnrolled, doneModules]
  );

  const isModuleDone = useCallback(
    (moduleId: string): boolean => alreadyEnrolled && doneModules.includes(moduleId),
    [alreadyEnrolled, doneModules]
  );

  useEffect(() => {
    if (alreadyEnrolled && !isModuleUnlocked(selectedModuleOrder)) {
      const firstUnlockedIncomplete = PYTHON_MODULES.find(
        (m) => isModuleUnlocked(m.order) && !doneModules.includes(m.id)
      );
      setSelectedModuleOrder(firstUnlockedIncomplete?.order ?? 1);
    }
  }, [alreadyEnrolled, doneModules, isModuleUnlocked, selectedModuleOrder]);

  const activeModule = useMemo(
    () => PYTHON_MODULES.find((m) => m.order === selectedModuleOrder) ?? PYTHON_MODULES[0],
    [selectedModuleOrder]
  );

  const activeModuleProblems = useMemo(
    () => getPracticeProblemsForModule(activeModule.id),
    [activeModule.id]
  );

  const activeModuleUnlocked = isModuleUnlocked(activeModule.order);
  const activeModuleDone = isModuleDone(activeModule.id);

  // If a module is already completed in Firestore, treat its notes & exercises as done in UI
  const readiness = useMemo(() => {
    if (activeModuleDone) {
      return {
        notesDone: true,
        exercisesDoneCount: activeModuleProblems.length,
        exercisesTotalCount: activeModuleProblems.length,
        allExercisesDone: true,
        canMarkModuleDone: true,
      };
    }
    return getModuleCompletionReadiness(activeModule.id, notesReviewed, completedExercises);
  }, [activeModuleDone, activeModule.id, activeModuleProblems.length, notesReviewed, completedExercises]);

  const completedModulesCount = alreadyEnrolled
    ? PYTHON_MODULES.filter((m) => doneModules.includes(m.id)).length
    : 0;
  const allModulesDone = alreadyEnrolled && areAllPythonModulesCompleted(doneModules);
  const nextModuleUnlocked =
    activeModule.order < PYTHON_MODULES.length && isModuleUnlocked(activeModule.order + 1);
  const progressPercent = Math.round((completedModulesCount / PYTHON_MODULES.length) * 100);
  const totalProblems = PYTHON_PRACTICE_PROBLEMS.length;
  const certificatePath = getCertificatePath(FREE_PYTHON_CERT_COURSE_ID);

  const scrollToElement = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToWorkspace = () => scrollToElement('python-course-workspace');

  const markNotesStudied = (moduleId: string, scrollToPractice: boolean = false) => {
    setNotesReviewed((prev) => {
      if (prev.has(moduleId)) return prev;
      const next = new Set(prev);
      next.add(moduleId);
      savePythonNotesReviewed(user?.uid, next);
      return next;
    });
    if (scrollToPractice) {
      window.setTimeout(() => scrollToElement('module-practice-step'), 60);
    }
  };

  const handleToggleExerciseDone = (problemId: string) => {
    setCompletedExercises((prev) => {
      const next = new Set(prev);
      if (next.has(problemId)) {
        next.delete(problemId);
      } else {
        next.add(problemId);
      }
      savePythonCompletedExercises(user?.uid, next);
      return next;
    });
  };

  const handlePrimaryCta = useCallback(async () => {
    if (user) {
      const pending = consumePendingRedirect();
      if (pending) {
        onNavigate(pending);
        return;
      }
      if (alreadyEnrolled) {
        setActiveTab('modules');
        window.setTimeout(scrollToWorkspace, 30);
      } else {
        onNavigate(getEnrollPath(FREE_PYTHON_CERT_COURSE_ID));
      }
      return;
    }

    const signedInUser = await signInWithGoogle();
    if (signedInUser) {
      const pending = consumePendingRedirect();
      if (pending) {
        onNavigate(pending);
        return;
      }
      try {
        const existing = await findUserCourseEnrollment(
          signedInUser.uid,
          FREE_PYTHON_CERT_COURSE_ID
        );
        if (existing) {
          onNavigate(getCoursePath(FREE_PYTHON_CERT_COURSE_ID));
        } else {
          onNavigate(getEnrollPath(FREE_PYTHON_CERT_COURSE_ID));
        }
      } catch {
        onNavigate(getEnrollPath(FREE_PYTHON_CERT_COURSE_ID));
      }
    }
  }, [user, alreadyEnrolled, consumePendingRedirect, onNavigate, signInWithGoogle]);

  const handleMarkModuleDone = async (modId: string, modOrder: number) => {
    if (!user || !alreadyEnrolled || markingDoneId) return;
    if (doneModules.includes(modId)) return;

    const currentReadiness = getModuleCompletionReadiness(
      modId,
      notesReviewed,
      completedExercises
    );
    if (!currentReadiness.canMarkModuleDone) {
      showToast({
        type: 'info',
        title: 'Finish both steps first',
        message: !currentReadiness.notesDone
          ? 'Review the notes and unlock the practice problems first.'
          : `Mark all ${currentReadiness.exercisesTotalCount} practice exercises for Module ${modOrder} as solved first.`,
      });
      return;
    }

    setMarkingDoneId(modId);
    const enrollmentId = getEnrollmentDocId(user.uid, FREE_PYTHON_CERT_COURSE_ID);
    const enrollmentPath = `enrollments/${enrollmentId}`;

    try {
      await updateDoc(doc(db, 'enrollments', enrollmentId), {
        readModules: arrayUnion(modId),
        lastModuleId: modId,
      });

      const nextDone = doneModules.includes(modId) ? doneModules : [...doneModules, modId];
      setDoneModules(nextDone);

      if (modOrder < PYTHON_MODULES.length) {
        showToast({
          type: 'success',
          title: `Module ${modOrder} completed`,
          message: `Module ${modOrder + 1} is now unlocked.`,
        });
      } else {
        showToast({
          type: 'success',
          title: 'Course completed!',
          message: 'Your Python certificate is now ready to view and download.',
        });
      }
    } catch (error) {
      console.error(
        'Firestore Error: ',
        JSON.stringify(buildFirestoreErrorInfo(error, OperationType.UPDATE, enrollmentPath))
      );
      const friendly = getEnrollmentFirestoreErrorMessage(error);
      showToast({
        type: 'error',
        title: 'Could not save progress',
        message: friendly.message,
      });
    } finally {
      setMarkingDoneId(null);
    }
  };

  const openModule = (order: number) => {
    if (!isModuleUnlocked(order)) {
      if (!alreadyEnrolled) {
        showToast({
          type: 'info',
          title: 'Enrollment required',
          message: 'Sign in and enroll for free to unlock Module 1.',
        });
      } else {
        showToast({
          type: 'info',
          title: 'Module locked',
          message: `Complete Module ${order - 1} (notes + exercises) to unlock Module ${order}.`,
        });
      }
      return;
    }
    setSelectedModuleOrder(order);
    setActiveTab('modules');
    window.setTimeout(scrollToWorkspace, 30);
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, to: string) => {
    e.preventDefault();
    onNavigate(to);
  };

  const primaryCtaLabel = signingIn
    ? 'Signing in…'
    : authLoading || enrollmentChecking
      ? 'Loading…'
      : user
        ? alreadyEnrolled
          ? 'Continue Learning'
          : 'Enroll Now — Free'
        : 'Sign in with Google & Enroll';

  const tabs: Array<{ id: CourseTab; label: string }> = [
    { id: 'modules', label: '8 Modules & Practice' },
    { id: 'overview', label: 'Overview' },
    { id: 'faq', label: 'FAQ' },
  ];

  return (
    <div className="bg-[#0e0f13] text-[#f3f4f6]">
      {/* Hero Section */}
      <section className="relative pt-28 pb-16 lg:pt-36 lg:pb-20 overflow-hidden border-b border-[#1f222b]">
        <div className="absolute inset-0 z-0 pointer-events-none" aria-hidden="true">
          {!heroImgFailed ? (
            <img
              src={coursePythonImage}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover object-center opacity-35"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#191b22] via-[#12141a] to-[#0e0f13]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0e0f13] via-[#0e0f13]/92 to-[#0e0f13]/65" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e0f13] via-transparent to-[#0e0f13]/80" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5 hero-fade-up">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
              <a
                href={ROUTE_PATHS.WORKSHOP}
                onClick={(e) => handleLinkClick(e, ROUTE_PATHS.WORKSHOP)}
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Workshop</span>
              </a>
              <span aria-hidden="true">/</span>
              <span className="text-neutral-200 font-medium">Python Certification</span>
            </nav>

            <div className="flex flex-wrap items-center gap-3">
              <AnimatedFreeBadge />
              <span className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
                Xenosis IT Solutions · Beginner to OOPs
              </span>
            </div>

            <h1 className="text-[clamp(2rem,4vw,3.25rem)] font-bold text-white leading-[1.12] tracking-tight text-balance">
              {PYTHON_COURSE_META.title}
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-neutral-300 leading-relaxed max-w-2xl">
              {PYTHON_COURSE_META.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 tabular-nums">
              <span className="text-3xl font-bold text-white">₹0</span>
              <span className="text-base text-neutral-500 line-through">
                ₹{PYTHON_COURSE_META.price}
              </span>
              <span className="text-xs sm:text-sm font-semibold text-emerald-400">
                {allModulesDone
                  ? 'Completed · Certificate Unlocked'
                  : alreadyEnrolled
                    ? 'Enrolled · Step-by-Step Access'
                    : '100% Free Enrollment'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {allModulesDone ? (
                <button
                  type="button"
                  onClick={() => onNavigate(certificatePath)}
                  className="px-6 py-3 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors inline-flex items-center gap-2 subtle-lift shadow-sm cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Award className="w-4 h-4" aria-hidden="true" />
                  <span>View &amp; Download Certificate</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={signingIn || authLoading || enrollmentChecking}
                  onClick={() => void handlePrimaryCta()}
                  className={`px-6 py-3 text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-2 subtle-lift shadow-sm cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-65 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
                    !user
                      ? 'bg-white hover:bg-neutral-100 text-[#0e0f13]'
                      : 'bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] text-white'
                  }`}
                >
                  {signingIn || authLoading || enrollmentChecking ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : !user ? (
                    <GoogleMark />
                  ) : alreadyEnrolled ? (
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{primaryCtaLabel}</span>
                </button>
              )}

              {user && (
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(
                      alreadyEnrolled
                        ? getCoursePath(FREE_PYTHON_CERT_COURSE_ID)
                        : ROUTE_PATHS.MY_COURSES
                    )
                  }
                  className="px-5 py-3 text-sm font-semibold text-neutral-200 hover:text-white bg-[#161922] hover:bg-[#1f2330] border border-[#2b3040] rounded-lg transition-colors inline-flex items-center gap-2 subtle-lift cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ea1d24]"
                >
                  <span>{alreadyEnrolled ? 'Open Course Dashboard' : 'My Courses'}</span>
                </button>
              )}
            </div>

            {!alreadyEnrolled && (
              <p className="text-xs text-neutral-400 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#ea1d24] shrink-0" aria-hidden="true" />
                <span>
                  Sign in with Google and enroll free to unlock Module 1. Finish each module&apos;s notes and practice exercises to unlock the next module and earn your certificate.
                </span>
              </p>
            )}

            {/* Unboxed Metadata */}
            <div className="pt-5 border-t border-[#232733]/80 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-neutral-400 tabular-nums">
              <span className="text-neutral-200 font-medium">8 Modules</span>
              <span aria-hidden="true">·</span>
              <span>8 Xenosis PDF Notes</span>
              <span aria-hidden="true">·</span>
              <span>{totalProblems} Inline Practice Exercises</span>
              <span aria-hidden="true">·</span>
              <span>Downloadable Certificate</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Course Workspace */}
      <section id="python-course-workspace" className="scroll-mt-20">
        {/* Sticky Tab Navigation */}
        <div className="sticky top-[72px] z-20 bg-[#0e0f13]/95 backdrop-blur-md border-b border-[#1f222b]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4 py-2">
              <div
                role="tablist"
                aria-label="Python course sections"
                className="flex items-center gap-1 overflow-x-auto no-scrollbar"
              >
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ea1d24] ${
                        isActive
                          ? 'text-white bg-[#1a1d28] border border-[#2f3548]'
                          : 'text-neutral-400 hover:text-white border border-transparent'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {alreadyEnrolled && (
                <div className="hidden sm:flex items-center gap-3 text-xs text-neutral-300 tabular-nums shrink-0">
                  <span>
                    <strong className="text-white">{completedModulesCount}</strong>/{PYTHON_MODULES.length} done
                  </span>
                  <div className="w-24 h-1.5 rounded-full bg-[#1e222e] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        allModulesDone ? 'bg-emerald-500' : 'bg-[#ea1d24]'
                      }`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          {/* Course Completed Certificate Banner */}
          {allModulesDone && (
            <div className="mb-10 rounded-2xl bg-[#111c17] border border-emerald-500/40 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                  <Award className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg sm:text-xl font-bold text-white">
                    Congratulations — your Python Certificate is ready!
                  </h2>
                  <p className="text-sm text-neutral-300">
                    You completed all 8 modules and {totalProblems} practice exercises. Preview or download your landscape A4 Xenosis certificate PDF.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(certificatePath)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Certificate</span>
              </button>
            </div>
          )}

          {/* TAB: 8 Modules & Inline Practice */}
          {activeTab === 'modules' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Mobile Module Selector */}
              <div className="lg:hidden">
                <label
                  htmlFor="mobile-module-select"
                  className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2"
                >
                  Select Module
                </label>
                <select
                  id="mobile-module-select"
                  value={activeModule.order}
                  disabled={!alreadyEnrolled}
                  onChange={(e) => {
                    const nextOrder = Number(e.target.value);
                    if (isModuleUnlocked(nextOrder)) {
                      setSelectedModuleOrder(nextOrder);
                    }
                  }}
                  className="w-full rounded-lg bg-[#14161e] border border-[#2b3040] text-white px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#ea1d24] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {PYTHON_MODULES.map((m) => {
                    const unlocked = isModuleUnlocked(m.order);
                    const done = isModuleDone(m.id);
                    const suffix = !alreadyEnrolled
                      ? ' (Locked — Enroll first)'
                      : done
                        ? ' (Done)'
                        : unlocked
                          ? ' (Available)'
                          : ` (Locked — Complete M${m.order - 1})`;
                    return (
                      <option key={m.id} value={m.order} disabled={!unlocked}>
                        Module {m.order}: {m.title}
                        {suffix}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Desktop Sidebar Module List */}
              <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 sticky top-[140px] space-y-2">
                <div className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-neutral-400 flex items-center justify-between">
                  <span>Course Syllabus</span>
                  <span className="tabular-nums text-neutral-500">
                    {alreadyEnrolled ? `${completedModulesCount}/8 done` : 'Locked'}
                  </span>
                </div>
                {PYTHON_MODULES.map((mod) => {
                  const unlocked = isModuleUnlocked(mod.order);
                  const done = isModuleDone(mod.id);
                  const isActive = mod.order === activeModule.order && unlocked;
                  const modProbCount = getPracticeProblemsForModule(mod.id).length;

                  return (
                    <button
                      key={mod.id}
                      type="button"
                      disabled={!unlocked}
                      aria-disabled={!unlocked}
                      onClick={() => {
                        if (unlocked) {
                          setSelectedModuleOrder(mod.order);
                          scrollToWorkspace();
                        }
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ea1d24] ${
                        !unlocked
                          ? 'bg-[#101218] border-[#1c202b] text-neutral-500 opacity-60 cursor-not-allowed'
                          : isActive
                            ? 'bg-[#171a24] border-[#ea1d24] text-white cursor-pointer'
                            : 'bg-[#12141b] border-[#202430] text-neutral-300 hover:border-[#343a4c] hover:text-white cursor-pointer'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`text-[11px] font-mono font-bold tabular-nums ${
                            done
                              ? 'text-emerald-400'
                              : isActive
                                ? 'text-[#ea1d24]'
                                : 'text-neutral-500'
                          }`}
                        >
                          MODULE {String(mod.order).padStart(2, '0')}
                        </span>
                        {done ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400">
                            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                            <span>Done</span>
                          </span>
                        ) : unlocked ? (
                          <span className="inline-flex items-center gap-1 text-[10px] text-neutral-400">
                            <FileText className="w-3 h-3 text-[#ea1d24]" aria-hidden="true" />
                            <span>PDF + {modProbCount}Q</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] text-neutral-500">
                            <Lock className="w-3 h-3" aria-hidden="true" />
                            <span>Locked</span>
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-semibold mt-1 leading-snug">{mod.title}</div>
                      <div className="text-[11px] text-neutral-400 mt-1">
                        {!alreadyEnrolled
                          ? 'Enroll to unlock'
                          : unlocked
                            ? `${mod.level} · ${modProbCount} exercises`
                            : `Complete Module ${mod.order - 1} to unlock`}
                      </div>
                    </button>
                  );
                })}
              </aside>

              {/* Main Pane: Locked Enrollment Gate OR Active 3-Step Module */}
              <div className="lg:col-span-8 xl:col-span-9 min-w-0 space-y-8">
                {!alreadyEnrolled || !activeModuleUnlocked ? (
                  <div className="rounded-2xl bg-[#14161e] border border-[#2a2f40] p-8 sm:p-10 text-center space-y-5">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-[#1c1317] border border-[#ea1d24]/35 flex items-center justify-center text-[#ea1d24]">
                      <Lock className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div className="space-y-2 max-w-xl mx-auto">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
                        {!alreadyEnrolled ? 'Enrollment Required' : `Module ${activeModule.order} Locked`}
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                        {!alreadyEnrolled
                          ? 'Sign in and enroll free to unlock the modules'
                          : `Complete Module ${activeModule.order - 1} to unlock this module`}
                      </h2>
                      <p className="text-sm text-neutral-300 leading-relaxed">
                        {!alreadyEnrolled
                          ? 'All 8 Python modules, downloadable Xenosis PDF notes, and inline practice exercises are locked until you enroll. Once enrolled, study each module, solve its practice problems right below the notes, and complete all 8 modules to download your certificate.'
                          : `Finish studying Module ${activeModule.order - 1} and solve its practice exercises to unlock Module ${activeModule.order}: ${activeModule.title}.`}
                      </p>
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                      {!alreadyEnrolled ? (
                        <button
                          type="button"
                          disabled={signingIn || authLoading || enrollmentChecking}
                          onClick={() => void handlePrimaryCta()}
                          className={`px-6 py-3 text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed ${
                            !user
                              ? 'bg-white hover:bg-neutral-100 text-[#0e0f13]'
                              : 'bg-[#ea1d24] hover:bg-[#d0151c] text-white'
                          }`}
                        >
                          {signingIn || authLoading || enrollmentChecking ? (
                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          ) : !user ? (
                            <GoogleMark />
                          ) : (
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          )}
                          <span>{primaryCtaLabel}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openModule(Math.max(1, activeModule.order - 1))}
                          className="px-6 py-3 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors inline-flex items-center gap-2 cursor-pointer"
                        >
                          <span>Go to Module {Math.max(1, activeModule.order - 1)}</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    {/* Locked Curriculum Preview */}
                    <div className="pt-6 border-t border-[#232733] text-left">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-3">
                        8-Module Roadmap (All Disabled Until Unlocked)
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {PYTHON_MODULES.map((m) => (
                          <div
                            key={m.id}
                            className="rounded-lg bg-[#101218] border border-[#1f2330] px-4 py-3 flex items-start justify-between gap-3 opacity-75"
                          >
                            <div className="min-w-0">
                              <div className="text-[11px] font-mono text-neutral-500">
                                MODULE {String(m.order).padStart(2, '0')} · {m.level}
                              </div>
                              <div className="text-sm font-semibold text-neutral-200 truncate mt-0.5">
                                {m.title}
                              </div>
                            </div>
                            <Lock className="w-3.5 h-3.5 text-neutral-500 shrink-0 mt-1" aria-hidden="true" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Module Heading */}
                    <header className="space-y-4 pb-6 border-b border-[#1f222b]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400 tabular-nums">
                          <span className="font-semibold uppercase tracking-wider text-[#ea1d24]">
                            Module {String(activeModule.order).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Lecture {activeModule.lectureNumber} Notes</span>
                          <span aria-hidden="true">·</span>
                          <span>{activeModule.level}</span>
                        </div>

                        {activeModuleDone && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-xs font-semibold text-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Completed</span>
                          </span>
                        )}
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                        {activeModule.title}
                      </h2>
                      <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                        {activeModule.subtitle}
                      </p>

                      {/* 3-Step Module Completion Strip */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                        <div
                          className={`rounded-lg border px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold ${
                            readiness.notesDone
                              ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
                              : 'bg-[#14161e] border-[#ea1d24]/50 text-white'
                          }`}
                        >
                          {readiness.notesDone ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                          ) : (
                            <span className="w-5 h-5 rounded-full bg-[#ea1d24]/20 text-[#ea1d24] flex items-center justify-center text-[11px] font-mono shrink-0">
                              1
                            </span>
                          )}
                          <span>Study Notes &amp; PDF</span>
                        </div>

                        <div
                          className={`rounded-lg border px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold ${
                            readiness.allExercisesDone && readiness.notesDone
                              ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
                              : readiness.notesDone
                                ? 'bg-[#14161e] border-[#ea1d24]/50 text-white'
                                : 'bg-[#101218] border-[#202430] text-neutral-500'
                          }`}
                        >
                          {readiness.allExercisesDone && readiness.notesDone ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                          ) : readiness.notesDone ? (
                            <span className="w-5 h-5 rounded-full bg-[#ea1d24]/20 text-[#ea1d24] flex items-center justify-center text-[11px] font-mono shrink-0">
                              2
                            </span>
                          ) : (
                            <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>
                            Practice ({readiness.exercisesDoneCount}/{readiness.exercisesTotalCount})
                          </span>
                        </div>

                        <div
                          className={`rounded-lg border px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold ${
                            activeModuleDone
                              ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
                              : readiness.canMarkModuleDone
                                ? 'bg-[#14161e] border-[#ea1d24]/50 text-white'
                                : 'bg-[#101218] border-[#202430] text-neutral-500'
                          }`}
                        >
                          {activeModuleDone ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                          ) : readiness.canMarkModuleDone ? (
                            <span className="w-5 h-5 rounded-full bg-[#ea1d24]/20 text-[#ea1d24] flex items-center justify-center text-[11px] font-mono shrink-0">
                              3
                            </span>
                          ) : (
                            <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>Complete Module</span>
                        </div>
                      </div>
                    </header>

                    {/* STEP 1: Attached Xenosis PDF Notes Card (Open + Download only — no Preview PDF) */}
                    <div className="rounded-xl bg-[#14161e] border border-[#2a2f40] overflow-hidden">
                      <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="w-11 h-11 rounded-lg bg-[#ea1d24]/15 border border-[#ea1d24]/30 flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5 text-[#ea1d24]" aria-hidden="true" />
                          </div>
                          <div className="min-w-0 space-y-1">
                            <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
                              Step 1 · Attached Module Notes PDF
                            </div>
                            <div className="text-sm sm:text-base font-bold text-white truncate">
                              {activeModule.pdfFileName}
                            </div>
                            <div className="text-xs text-neutral-400">
                              Xenosis Red / Black / White edition · Open or download, then solve the module practice problems below
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                          <a
                            href={activeModule.pdfPath}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => markNotesStudied(activeModule.id, false)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-neutral-200 hover:text-white bg-[#1c202c] hover:bg-[#252a3a] border border-[#30364a] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ea1d24]"
                          >
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Open PDF</span>
                          </a>

                          <a
                            href={activeModule.pdfPath}
                            download={activeModule.pdfFileName}
                            onClick={() => markNotesStudied(activeModule.id, false)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                          >
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Download PDF</span>
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Inline Concept Notes Reader */}
                    <div className="rounded-xl bg-[#12141c] border border-[#222634] p-6 sm:p-8 space-y-6">
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#222634]">
                        <div className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                          Quick Web Study Guide · Module {activeModule.order}
                        </div>
                        {readiness.notesDone && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Notes studied</span>
                          </span>
                        )}
                      </div>

                      <MarkdownRenderer content={activeModule.markdownContent} />

                      {!readiness.notesDone && (
                        <div className="pt-4 border-t border-[#222634] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <p className="text-xs sm:text-sm text-neutral-300">
                            Finished studying Module {activeModule.order}&apos;s notes? Confirm below to unlock its {activeModuleProblems.length} practice exercises.
                          </p>
                          <button
                            type="button"
                            onClick={() => markNotesStudied(activeModule.id, true)}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            <span>I&apos;ve Finished Notes · Unlock Practice</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* STEP 2: Inline Module Practice Problems (Unlocked after Step 1) */}
                    <section
                      id="module-practice-step"
                      className="scroll-mt-28 rounded-xl bg-[#14161e] border border-[#2a2f40] p-6 sm:p-7 space-y-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#232733]">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
                            <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Step 2 · Module {activeModule.order} Practice Problems</span>
                          </div>
                          <h3 className="text-lg sm:text-xl font-bold text-white">
                            Hands-on Exercises for {activeModule.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-neutral-400">
                            Practice each question extracted from Lecture {activeModule.lectureNumber}. Mark every exercise as solved to enable Module {activeModule.order} completion.
                          </p>
                        </div>

                        <span
                          className={`text-xs font-mono font-semibold tabular-nums px-3 py-1.5 rounded-lg border shrink-0 ${
                            readiness.allExercisesDone && readiness.notesDone
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                              : 'bg-[#1a1d28] border-[#2d3242] text-neutral-200'
                          }`}
                        >
                          {readiness.exercisesDoneCount} / {readiness.exercisesTotalCount} solved
                        </span>
                      </div>

                      {!readiness.notesDone ? (
                        <div className="rounded-xl bg-[#101218] border border-dashed border-[#2b3040] p-6 sm:p-8 text-center space-y-4">
                          <Lock className="w-6 h-6 text-neutral-500 mx-auto" aria-hidden="true" />
                          <div className="space-y-1">
                            <p className="text-sm sm:text-base font-semibold text-white">
                              Complete Step 1 to unlock Module {activeModule.order}&apos;s {activeModuleProblems.length} practice problems
                            </p>
                            <p className="text-xs sm:text-sm text-neutral-400">
                              Open/download the PDF notes above or click the confirmation button after studying the web guide.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => markNotesStudied(activeModule.id, true)}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            <span>Mark Notes Read &amp; Show Exercises</span>
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {activeModuleProblems.map((problem) => (
                            <PracticeProblemCard
                              key={problem.id}
                              problem={problem}
                              isDone={activeModuleDone || completedExercises.has(problem.id)}
                              onToggleDone={(id) => {
                                if (!activeModuleDone) {
                                  handleToggleExerciseDone(id);
                                }
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </section>

                    {/* STEP 3: Mark Module as Done Card (Requires Step 1 + All Step 2 exercises) */}
                    <div
                      className={`rounded-xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        activeModuleDone
                          ? 'bg-[#121916] border-emerald-500/35'
                          : 'bg-[#14161e] border-[#2a2f40]'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
                          Step 3 · Complete Module {activeModule.order}
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-white">
                          {activeModuleDone
                            ? allModulesDone
                              ? 'All 8 modules completed — certificate unlocked!'
                              : `Module ${activeModule.order} completed`
                            : readiness.canMarkModuleDone
                              ? `Ready to complete Module ${activeModule.order}!`
                              : `Finish Steps 1 & 2 to complete Module ${activeModule.order}`}
                        </h3>
                        <p className="text-xs sm:text-sm text-neutral-400">
                          {activeModuleDone
                            ? activeModule.order < PYTHON_MODULES.length
                              ? `Module ${activeModule.order + 1} is unlocked. Click Next Module below to continue.`
                              : 'Download your Xenosis Python Certification PDF anytime.'
                            : !readiness.notesDone
                              ? 'First study the notes & PDF above (Step 1).'
                              : !readiness.allExercisesDone
                                ? `Solve the remaining ${readiness.exercisesTotalCount - readiness.exercisesDoneCount} practice exercise(s) above to unlock completion.`
                                : activeModule.order < PYTHON_MODULES.length
                                  ? `Save your progress and unlock Module ${activeModule.order + 1}.`
                                  : 'Save your progress and unlock your downloadable Python certificate.'}
                        </p>
                      </div>

                      {activeModuleDone ? (
                        allModulesDone ? (
                          <button
                            type="button"
                            onClick={() => onNavigate(certificatePath)}
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                          >
                            <Award className="w-4 h-4" aria-hidden="true" />
                            <span>View &amp; Download Certificate</span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/40 shrink-0 whitespace-nowrap">
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            <span>Completed</span>
                          </span>
                        )
                      ) : (
                        <button
                          type="button"
                          disabled={!readiness.canMarkModuleDone || Boolean(markingDoneId)}
                          onClick={() => void handleMarkModuleDone(activeModule.id, activeModule.order)}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] disabled:bg-[#1a1d28] disabled:text-neutral-500 disabled:border disabled:border-[#2a2f40] disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          {markingDoneId === activeModule.id ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                              <span>Saving…</span>
                            </>
                          ) : !readiness.canMarkModuleDone ? (
                            <>
                              <Lock className="w-4 h-4" aria-hidden="true" />
                              <span>
                                {!readiness.notesDone
                                  ? 'Read Notes First'
                                  : `Solve ${readiness.exercisesTotalCount - readiness.exercisesDoneCount} More`}
                              </span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                              <span>
                                {activeModule.order < PYTHON_MODULES.length
                                  ? `Complete Module ${activeModule.order}`
                                  : 'Complete & Unlock Certificate'}
                              </span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {/* Prev / Next Module Pagination (Next strictly disabled until current module is done) */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#1f222b]">
                      <button
                        type="button"
                        disabled={activeModule.order <= 1}
                        onClick={() => openModule(Math.max(1, activeModule.order - 1))}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border border-[#2a2f40] bg-[#14161e] text-neutral-200 hover:text-white hover:border-[#3c435a] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                        <span>Previous Module</span>
                      </button>

                      <span className="text-xs font-mono text-neutral-400 tabular-nums">
                        {activeModule.order} / {PYTHON_MODULES.length}
                      </span>

                      {activeModule.order < PYTHON_MODULES.length ? (
                        <button
                          type="button"
                          disabled={!nextModuleUnlocked}
                          onClick={() => openModule(activeModule.order + 1)}
                          title={
                            nextModuleUnlocked
                              ? `Open Module ${activeModule.order + 1}`
                              : `Complete Module ${activeModule.order} to unlock`
                          }
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#ea1d24] hover:bg-[#d0151c] text-white disabled:bg-[#1a1d28] disabled:text-neutral-500 disabled:border disabled:border-[#2a2f40] disabled:cursor-not-allowed transition-colors cursor-pointer"
                        >
                          {!nextModuleUnlocked && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
                          <span>Next Module</span>
                          {nextModuleUnlocked && <ChevronRight className="w-4 h-4" aria-hidden="true" />}
                        </button>
                      ) : allModulesDone ? (
                        <button
                          type="button"
                          onClick={() => onNavigate(certificatePath)}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer"
                        >
                          <Award className="w-4 h-4" aria-hidden="true" />
                          <span>Download Certificate</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onNavigate(ROUTE_PATHS.MY_COURSES)}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#1c202c] hover:bg-[#262b3a] border border-[#30364a] text-white transition-colors cursor-pointer"
                        >
                          <span>Go to My Courses</span>
                          <ChevronRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* TAB: Course Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-12">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-10 border-b border-[#1f222b]">
                <div className="space-y-2">
                  <div className="text-sm font-mono font-semibold text-[#ea1d24]">01.</div>
                  <h3 className="text-lg font-bold text-white">Study Notes &amp; PDF</h3>
                  <p className="text-sm text-neutral-400 leading-relaxed">
                    Enroll free to unlock Module 1. Read the inline study guide and open or download the Xenosis Red / Black / White PDF notes.
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-mono font-semibold text-[#ea1d24]">02.</div>
                  <h3 className="text-lg font-bold text-white">Solve Inline Exercises</h3>
                  <p className="text-sm text-neutral-400 leading-relaxed">
                    Each module&apos;s own practice exercises unlock right below its notes. Complete all exercises for a module to unlock the next one.
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-mono font-semibold text-[#ea1d24]">03.</div>
                  <h3 className="text-lg font-bold text-white">Download Your Certificate</h3>
                  <p className="text-sm text-neutral-400 leading-relaxed">
                    Once all 8 modules and {totalProblems} practice exercises are completed, download your landscape A4 Xenosis Python Certificate PDF.
                  </p>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">
                      All 8 Modules &amp; Inline Practice
                    </h2>
                    <p className="text-sm text-neutral-400 mt-1">
                      {alreadyEnrolled
                        ? 'Open any unlocked module below. Finish notes and exercises to unlock the next module.'
                        : 'Sign in and enroll for free to unlock Module 1 and begin.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {PYTHON_MODULES.map((mod) => {
                    const unlocked = isModuleUnlocked(mod.order);
                    const done = isModuleDone(mod.id);
                    const count = getPracticeProblemsForModule(mod.id).length;

                    return (
                      <article
                        key={mod.id}
                        className={`rounded-xl border p-6 flex flex-col justify-between gap-5 transition-colors ${
                          !unlocked
                            ? 'bg-[#101218] border-[#1f2330] opacity-70'
                            : done
                              ? 'bg-[#121916] border-emerald-500/35'
                              : 'bg-[#14161e] border-[#232733] hover:border-[#3a4054]'
                        }`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2 text-xs text-neutral-400 tabular-nums">
                            <span className="font-mono font-bold text-[#ea1d24]">
                              MODULE {String(mod.order).padStart(2, '0')}
                            </span>
                            {done ? (
                              <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Done</span>
                              </span>
                            ) : unlocked ? (
                              <span>{mod.level} · {count} exercises</span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-neutral-500">
                                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Locked</span>
                              </span>
                            )}
                          </div>
                          <h3 className="text-lg font-bold text-white">{mod.title}</h3>
                          <p className="text-sm text-neutral-400 leading-relaxed">{mod.summary}</p>
                        </div>

                        <div className="pt-4 border-t border-[#222634] flex flex-wrap items-center justify-between gap-3">
                          {unlocked ? (
                            <>
                              <a
                                href={mod.pdfPath}
                                download={mod.pdfFileName}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-300 hover:text-white transition-colors"
                              >
                                <Download className="w-3.5 h-3.5 text-[#ea1d24]" aria-hidden="true" />
                                <span>{mod.pdfFileName}</span>
                              </a>

                              <button
                                type="button"
                                onClick={() => openModule(mod.order)}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#ea1d24] transition-colors cursor-pointer"
                              >
                                <span>{done ? 'Review Module' : 'Open Module'}</span>
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </>
                          ) : (
                            <>
                              <span className="inline-flex items-center gap-1.5 text-xs text-neutral-500">
                                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>
                                  {!alreadyEnrolled
                                    ? 'Enroll to unlock PDF & exercises'
                                    : `Complete Module ${mod.order - 1} first`}
                                </span>
                              </span>

                              <button
                                type="button"
                                disabled
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 cursor-not-allowed"
                              >
                                <span>Locked</span>
                              </button>
                            </>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB: FAQ */}
          {activeTab === 'faq' && (
            <div className="max-w-3xl space-y-6">
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-white tracking-tight">
                  Frequently Asked Questions
                </h2>
                <p className="text-sm text-neutral-400">
                  Quick answers about enrollment, inline practice exercises, module unlocking, and downloading your certificate.
                </p>
              </div>

              <div className="divide-y divide-[#222634] border-y border-[#222634]">
                {PYTHON_FAQS.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={faq.question} className="py-4">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ea1d24] rounded"
                        aria-expanded={isOpen}
                      >
                        <span className="text-sm sm:text-base font-semibold text-white">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-neutral-400 shrink-0 transition-transform ${
                            isOpen ? 'rotate-180 text-[#ea1d24]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-3 text-sm text-neutral-300 leading-relaxed">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
