import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Lock,
  Play,
  RefreshCw,
} from 'lucide-react';
import { db, OperationType, buildFirestoreErrorInfo } from '../lib/firebase';
import { findUserCourseEnrollment } from '../lib/enrollmentQuery';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  ROUTE_PATHS,
  getCertificatePath,
  getCoursePath,
  getModulePath,
  getModuleTestPath,
} from '../utils/router';
import {
  DEFAULT_CERTIFICATION_COURSE,
  DEFAULT_STARTER_MODULES,
  FREE_AI_CERT_COURSE_ID,
} from '../data/certificationData';
import {
  FREE_PYTHON_CERT_COURSE_ID,
  PYTHON_COURSE_META,
  PYTHON_MODULES,
} from '../data/pythonCourseData';
import {
  getEnrollmentDocId,
  getEnrollmentFirestoreErrorMessage,
} from '../utils/enrollment';
import {
  CourseModuleRecord,
  ModuleWithStatus,
  computeModulesWithStatus,
  computeProgressStats,
  getAdjacentUnlockedModules,
  isModuleUnlocked,
  normalizeStringIdList,
  parseVideoEmbed,
} from '../utils/courseProgress';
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

interface ModulePlayerPageProps {
  courseId: string;
  moduleId: string;
  onNavigate: (to: string) => void;
}

type PlayerStatus = 'loading' | 'ready' | 'course-not-found' | 'module-not-found' | 'error';

export const ModulePlayerPage: React.FC<ModulePlayerPageProps> = ({
  courseId,
  moduleId,
  onNavigate,
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const redirectKeyRef = useRef<string>('');

  const [status, setStatus] = useState<PlayerStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [courseTitle, setCourseTitle] = useState<string>('');
  const [totalModules, setTotalModules] = useState<number>(0);
  const [modules, setModules] = useState<CourseModuleRecord[]>([]);
  const [completedModules, setCompletedModules] = useState<string[]>([]);
  const [readModules, setReadModules] = useState<string[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [savingRead, setSavingRead] = useState<boolean>(false);
  const [notesReviewed, setNotesReviewed] = useState<Set<string>>(() => new Set());
  const [completedExercises, setCompletedExercises] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const local = loadPythonLocalProgress(user?.uid);
    setNotesReviewed(local.notesReviewed);
    setCompletedExercises(local.completedExercises);
  }, [user?.uid]);

  const loadModuleContext = useCallback(async () => {
    if (!user) return;
    setStatus('loading');
    setErrorMessage('');
    setMobileMenuOpen(false);

    const enrollmentId = getEnrollmentDocId(user.uid, courseId);
    const enrollmentPath = `enrollments?uid=${user.uid}&courseId=${courseId}`;
    const coursePath = `courses/${courseId}`;
    const modulesPath = `courses/${courseId}/modules`;

    try {
      const [enrollmentSnap, courseSnap] = await Promise.all([
        findUserCourseEnrollment(user.uid, courseId),
        getDoc(doc(db, 'courses', courseId)),
      ]);

      const isPythonCourse = courseId === FREE_PYTHON_CERT_COURSE_ID;
      const isKnownCourse = courseId === FREE_AI_CERT_COURSE_ID || isPythonCourse;

      // Enrolled-only guard
      if (!enrollmentSnap) {
        const key = `not-enrolled:${courseId}`;
        if (redirectKeyRef.current !== key) {
          redirectKeyRef.current = key;
          showToast({
            type: 'info',
            title: 'Enrollment required',
            message: 'Enroll in the course to access learning modules.',
          });
          onNavigate(
            isPythonCourse
              ? ROUTE_PATHS.FREE_PYTHON_CERTIFICATE
              : ROUTE_PATHS.FREE_AI_CERTIFICATE
          );
        }
        return;
      }

      if (!courseSnap.exists() && !isKnownCourse) {
        setStatus('course-not-found');
        return;
      }

      const eData = enrollmentSnap.data();
      const cData = courseSnap.exists() ? courseSnap.data() : null;

      const loadedCompleted = normalizeStringIdList(eData.completedModules);
      const loadedRead = normalizeStringIdList(eData.readModules);
      const existingLastModuleId =
        typeof eData.lastModuleId === 'string' && eData.lastModuleId.trim()
          ? eData.lastModuleId.trim()
          : null;

      // Load ordered modules
      const modQuery = query(
        collection(db, 'courses', courseId, 'modules'),
        orderBy('order', 'asc')
      );

      let loadedModules: CourseModuleRecord[] = [];
      try {
        const modSnap = await getDocs(modQuery);
        loadedModules = modSnap.docs.map((docItem, idx) => {
          const m = docItem.data();
          return {
            id: docItem.id,
            order: typeof m.order === 'number' && Number.isFinite(m.order) ? m.order : idx + 1,
            title:
              typeof m.title === 'string' && m.title.trim()
                ? m.title.trim()
                : `Module ${idx + 1}`,
            summary:
              typeof m.summary === 'string' && m.summary.trim()
                ? m.summary.trim()
                : '',
            content: typeof m.content === 'string' ? m.content : '',
            videoUrl:
              typeof m.videoUrl === 'string' && m.videoUrl.trim() ? m.videoUrl.trim() : undefined,
            passPercent:
              typeof m.passPercent === 'number' && Number.isFinite(m.passPercent)
                ? m.passPercent
                : 70,
          };
        });
      } catch (modError) {
        console.error(
          'Firestore Error: ',
          JSON.stringify(buildFirestoreErrorInfo(modError, OperationType.LIST, modulesPath))
        );
        if (!isKnownCourse) {
          const friendly = getEnrollmentFirestoreErrorMessage(modError);
          setErrorMessage(friendly.message);
          setStatus('error');
          return;
        }
      }

      if (loadedModules.length === 0) {
        if (courseId === FREE_AI_CERT_COURSE_ID) {
          loadedModules = DEFAULT_STARTER_MODULES;
        } else if (isPythonCourse) {
          loadedModules = PYTHON_MODULES.map((mod) => ({
            id: mod.id,
            order: mod.order,
            title: mod.title,
            summary: mod.summary,
            content: mod.markdownContent,
            passPercent: 70,
          }));
        }
      }

      const foundModule = loadedModules.find((m) => m.id === moduleId);
      if (!foundModule) {
        setCourseTitle(
          cData && typeof cData.title === 'string' && cData.title.trim()
            ? cData.title.trim()
            : isPythonCourse
              ? PYTHON_COURSE_META.title
              : DEFAULT_CERTIFICATION_COURSE.title
        );
        setStatus('module-not-found');
        return;
      }

      // Block access to locked modules -> redirect back to course overview with toast
      const unlockSource = isPythonCourse ? loadedRead : loadedCompleted;
      if (!isModuleUnlocked(loadedModules, moduleId, unlockSource)) {
        const key = `locked:${courseId}:${moduleId}`;
        if (redirectKeyRef.current !== key) {
          redirectKeyRef.current = key;
          showToast({
            type: 'info',
            title: 'Module locked',
            message: isPythonCourse
              ? 'Mark the previous module as done first to unlock this module.'
              : 'Complete the previous module first to unlock this module.',
          });
          onNavigate(getCoursePath(courseId));
        }
        return;
      }

      const fallbackTitle = isPythonCourse
        ? PYTHON_COURSE_META.title
        : courseId === FREE_AI_CERT_COURSE_ID
          ? DEFAULT_CERTIFICATION_COURSE.title
          : courseId
              .split(/[-_]+/)
              .filter(Boolean)
              .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
              .join(' ');

      const rawTotal =
        cData && typeof cData.totalModules === 'number' && Number.isFinite(cData.totalModules) && cData.totalModules > 0
          ? Math.floor(cData.totalModules)
          : loadedModules.length;

      setCourseTitle(
        cData && typeof cData.title === 'string' && cData.title.trim() ? cData.title.trim() : fallbackTitle
      );
      setTotalModules(rawTotal > 0 ? rawTotal : loadedModules.length);
      setModules(loadedModules);
      setCompletedModules(loadedCompleted);
      setReadModules(loadedRead);
      setStatus('ready');

      // Record lastModuleId for self-paced resume (client-writable field ONLY)
      if (existingLastModuleId !== moduleId) {
        void updateDoc(doc(db, 'enrollments', enrollmentId), {
          lastModuleId: moduleId,
        }).catch((updateError) => {
          console.error(
            'Firestore Error: ',
            JSON.stringify(buildFirestoreErrorInfo(updateError, OperationType.UPDATE, enrollmentPath))
          );
        });
      }
    } catch (error) {
      console.error(
        'Firestore Error: ',
        JSON.stringify(buildFirestoreErrorInfo(error, OperationType.GET, `${enrollmentPath} | ${coursePath}`))
      );
      const friendly = getEnrollmentFirestoreErrorMessage(error);
      setErrorMessage(friendly.message);
      setStatus('error');
    }
  }, [user, courseId, moduleId, onNavigate, showToast]);

  useEffect(() => {
    redirectKeyRef.current = '';
    void loadModuleContext();
  }, [loadModuleContext]);

  const isPythonCourse = courseId === FREE_PYTHON_CERT_COURSE_ID;
  const effectiveCompleted = isPythonCourse ? readModules : completedModules;

  const modulesWithStatus = computeModulesWithStatus(modules, effectiveCompleted, readModules);
  const currentModule: ModuleWithStatus | null =
    modulesWithStatus.find((m) => m.id === moduleId) || null;
  const currentIndex = modulesWithStatus.findIndex((m) => m.id === moduleId);
  const effectiveTotal = totalModules > 0 ? totalModules : modulesWithStatus.length;
  const progress = computeProgressStats(effectiveCompleted, effectiveTotal, readModules);
  const adjacent = getAdjacentUnlockedModules(modulesWithStatus, moduleId, effectiveCompleted);
  const parsedVideo = parseVideoEmbed(currentModule?.videoUrl);
  const pythonModuleMeta = isPythonCourse
    ? PYTHON_MODULES.find((m) => m.id === moduleId) ?? null
    : null;
  const pythonModuleProblems = isPythonCourse ? getPracticeProblemsForModule(moduleId) : [];
  const rawReadiness = getModuleCompletionReadiness(moduleId, notesReviewed, completedExercises);
  const isCurrentModuleDone = currentModule?.accessStatus === 'completed';
  const effectiveNotesDone = isCurrentModuleDone || rawReadiness.notesDone;
  const effectiveAllExercisesDone = isCurrentModuleDone || rawReadiness.allExercisesDone;
  const effectiveExercisesDoneCount = isCurrentModuleDone
    ? rawReadiness.exercisesTotalCount
    : rawReadiness.exercisesDoneCount;
  const effectiveCanMarkDone = effectiveNotesDone && effectiveAllExercisesDone;
  const allPythonCompleted = isPythonCourse && areAllPythonModulesCompleted(readModules);

  const handleMarkNotesStudied = (targetModuleId: string, silent = false) => {
    setNotesReviewed((prev) => {
      if (prev.has(targetModuleId)) return prev;
      const next = new Set(prev);
      next.add(targetModuleId);
      savePythonNotesReviewed(user?.uid, next);
      if (!silent) {
        showToast({
          type: 'success',
          title: 'Practice exercises unlocked',
          message: 'Complete the exercises below to finish this module.',
        });
      }
      return next;
    });
  };

  const handleToggleExerciseDone = (exerciseId: string) => {
    setCompletedExercises((prev) => {
      const next = new Set(prev);
      if (next.has(exerciseId)) {
        next.delete(exerciseId);
      } else {
        next.add(exerciseId);
      }
      savePythonCompletedExercises(user?.uid, next);
      return next;
    });
  };

  const handleMarkAsReadAndTakeTest = async () => {
    if (!user || !currentModule || savingRead) return;
    if (isPythonCourse && !effectiveCanMarkDone) {
      showToast({
        type: 'info',
        title: 'Finish steps 1 and 2 first',
        message: !effectiveNotesDone
          ? 'Review the notes or PDF to unlock this module’s practice exercises.'
          : `Mark all ${rawReadiness.exercisesTotalCount} practice exercises as solved before completing this module.`,
      });
      return;
    }
    setSavingRead(true);

    const enrollmentId = getEnrollmentDocId(user.uid, courseId);
    const enrollmentPath = `enrollments/${enrollmentId}`;

    try {
      // Strictly write ONLY client-writable fields (readModules, lastModuleId).
      // Never write completedModules, progressPercent, or courseStatus from the client.
      await updateDoc(doc(db, 'enrollments', enrollmentId), {
        readModules: arrayUnion(moduleId),
        lastModuleId: moduleId,
      });

      setReadModules((prev) => (prev.includes(moduleId) ? prev : [...prev, moduleId]));
      if (isPythonCourse) {
        const nextCandidate =
          currentIndex >= 0 && currentIndex < modulesWithStatus.length - 1
            ? modulesWithStatus[currentIndex + 1]
            : null;
        if (nextCandidate) {
          showToast({
            type: 'success',
            title: `Module ${currentModule.order} completed`,
            message: `Module ${nextCandidate.order} is now unlocked.`,
          });
        } else {
          showToast({
            type: 'success',
            title: 'Course completed!',
            message: 'You have marked all 8 Python modules as done.',
          });
        }
      } else {
        showToast({
          type: 'success',
          title: 'Module marked as read',
          message: 'Opening module test...',
        });
        onNavigate(getModuleTestPath(courseId, moduleId));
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
      setSavingRead(false);
    }
  };

  const renderModuleList = (onSelect?: () => void) => (
    <ol className="space-y-1.5">
      {modulesWithStatus.map((mod) => {
        const isCurrent = mod.id === moduleId;
        const isLocked = mod.accessStatus === 'locked';
        const isCompleted = mod.accessStatus === 'completed';

        return (
          <li key={mod.id}>
            <button
              type="button"
              disabled={isLocked}
              aria-current={isCurrent ? 'page' : undefined}
              onClick={() => {
                if (!isLocked) {
                  onSelect?.();
                  if (!isCurrent) {
                    onNavigate(getModulePath(courseId, mod.id));
                  }
                }
              }}
              className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors flex items-start gap-2.5 ${
                isCurrent
                  ? 'bg-[#1c1519] border-[#ea1d24]/70 text-white'
                  : isLocked
                    ? 'bg-[#11131a] border-transparent text-neutral-500 opacity-65 cursor-not-allowed'
                    : 'bg-transparent border-transparent hover:bg-[#1a1d27] hover:border-[#2a2f3f] text-neutral-300 hover:text-white cursor-pointer'
              }`}
            >
              <span className="mt-0.5 shrink-0" aria-hidden="true">
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : isLocked ? (
                  <Lock className="w-3.5 h-3.5 text-neutral-500" />
                ) : (
                  <Play
                    className={`w-3.5 h-3.5 fill-current ${
                      isCurrent ? 'text-[#ea1d24]' : 'text-neutral-400'
                    }`}
                  />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                    Module {String(mod.order).padStart(2, '0')}
                  </span>
                  {isCompleted ? (
                    <span className="text-[10px] font-semibold text-emerald-400">Done</span>
                  ) : mod.isRead ? (
                    <span className="text-[10px] font-medium text-sky-300">Read</span>
                  ) : isLocked ? (
                    <span className="text-[10px] text-neutral-500">Locked</span>
                  ) : null}
                </div>
                <p
                  className={`text-xs sm:text-sm font-medium leading-snug line-clamp-2 mt-0.5 ${
                    isCurrent ? 'text-white' : isLocked ? 'text-neutral-500' : 'text-neutral-200'
                  }`}
                >
                  {mod.title}
                </p>
              </div>
            </button>
          </li>
        );
      })}
    </ol>
  );

  return (
    <section className="min-h-[80vh] bg-[#0e0f13] pt-24 sm:pt-28 pb-20 border-b border-[#1f222b]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Loading Skeleton */}
        {status === 'loading' && (
          <div className="grid grid-cols-1 lg:grid-cols-[20rem_minmax(0,1fr)] gap-8" role="status" aria-label="Loading module">
            <div className="hidden lg:block bg-[#14161e] border border-[#232733] rounded-2xl p-5 space-y-4 h-96">
              <div className="h-5 w-3/4 rounded bg-[#1f2330] animate-pulse" />
              <div className="h-2 w-full rounded-full bg-[#1f2330] animate-pulse" />
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-12 rounded-lg bg-[#101218] animate-pulse" />
              ))}
            </div>
            <div className="space-y-5">
              <div className="h-4 w-48 rounded bg-[#1f2330] animate-pulse" />
              <div className="h-10 w-4/5 rounded bg-[#1f2330] animate-pulse" />
              <div className="h-72 rounded-2xl bg-[#14161e] border border-[#232733] animate-pulse" />
              <div className="h-40 rounded-2xl bg-[#14161e] border border-[#232733] animate-pulse" />
            </div>
          </div>
        )}

        {/* Course Not Found */}
        {status === 'course-not-found' && (
          <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-8 sm:p-12 text-center space-y-5 max-w-xl mx-auto mt-6">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#1c1317] border border-[#ea1d24]/40 flex items-center justify-center text-[#ea1d24]">
              <BookOpen className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h1 className="text-xl sm:text-2xl font-bold text-white">Course not found</h1>
              <p className="text-sm text-neutral-400">This course is no longer available.</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(ROUTE_PATHS.MY_COURSES)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer"
            >
              <span>Back to My Courses</span>
            </button>
          </div>
        )}

        {/* Module Not Found */}
        {status === 'module-not-found' && (
          <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-8 sm:p-12 text-center space-y-5 max-w-xl mx-auto mt-6">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#1c1317] border border-[#ea1d24]/40 flex items-center justify-center text-[#ea1d24]">
              <BookOpen className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h1 className="text-xl sm:text-2xl font-bold text-white">Module not found</h1>
              <p className="text-sm text-neutral-400 leading-relaxed">
                We could not find this module in <span className="text-white font-medium">{courseTitle}</span>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(getCoursePath(courseId))}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Course Overview</span>
            </button>
          </div>
        )}

        {/* Error State */}
        {status === 'error' && (
          <div
            role="alert"
            className="bg-[#14161e] border border-[#ea1d24]/40 rounded-2xl p-8 text-center space-y-4 max-w-xl mx-auto mt-6"
          >
            <div className="w-12 h-12 mx-auto rounded-full bg-[#1c1317] border border-[#ea1d24]/40 flex items-center justify-center text-[#ea1d24]">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-bold text-white">Could not load module</h1>
              <p className="text-sm text-neutral-300 leading-relaxed">{errorMessage}</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => void loadModuleContext()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Retry</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate(getCoursePath(courseId))}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-neutral-200 hover:text-white bg-[#1a1d27] hover:bg-[#232735] border border-[#2d3242] rounded-lg transition-colors cursor-pointer"
              >
                <span>Back to Course</span>
              </button>
            </div>
          </div>
        )}

        {/* Ready Module Player Layout */}
        {status === 'ready' && currentModule && (
          <div className="space-y-6">
            {/* Breadcrumb Row */}
            <nav aria-label="Course breadcrumb" className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-neutral-400">
              <a
                href={ROUTE_PATHS.MY_COURSES}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(ROUTE_PATHS.MY_COURSES);
                }}
                className="hover:text-white transition-colors"
              >
                My Courses
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-600" aria-hidden="true" />
              <a
                href={getCoursePath(courseId)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(getCoursePath(courseId));
                }}
                className="hover:text-white transition-colors truncate max-w-[14rem] sm:max-w-xs"
              >
                {courseTitle}
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-600" aria-hidden="true" />
              <span className="text-neutral-200 font-medium">Module {currentModule.order}</span>
            </nav>

            {/* Mobile Collapsible Top Stepper */}
            <div className="lg:hidden bg-[#14161e] border border-[#262a37] rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#ea1d24]">
                    Module {currentIndex + 1} of {modulesWithStatus.length} · {progress.percent}% completed
                  </p>
                  <p className="text-sm font-semibold text-white truncate mt-0.5">{currentModule.title}</p>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-neutral-400 shrink-0 transition-transform duration-200 ${
                    mobileMenuOpen ? 'rotate-180 text-[#ea1d24]' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {mobileMenuOpen && (
                <div className="px-3 pb-3 pt-2 border-t border-[#232733] space-y-3">
                  <div className="px-1 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-neutral-400">
                      <span>Course progress</span>
                      <span className="font-mono text-white">
                        {progress.completedCount}/{progress.totalCount}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#1e222e] overflow-hidden">
                      <div
                        className="h-full bg-[#ea1d24] rounded-full transition-all duration-300"
                        style={{ width: `${progress.percent}%` }}
                      />
                    </div>
                  </div>
                  {renderModuleList(() => setMobileMenuOpen(false))}
                </div>
              )}
            </div>

            {/* Two-Column Desktop Layout: Sticky Sidebar + Main Lesson Pane */}
            <div className="grid grid-cols-1 lg:grid-cols-[20rem_minmax(0,1fr)] gap-8 items-start">
              {/* Desktop Sticky Sidebar */}
              <aside
                aria-label="Course modules navigation"
                className="hidden lg:block sticky top-24 bg-[#14161e] border border-[#262a37] rounded-2xl p-5 space-y-5 max-h-[calc(100vh-7.5rem)] overflow-y-auto"
              >
                <div className="space-y-3 pb-4 border-b border-[#232733]">
                  <a
                    href={getCoursePath(courseId)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(getCoursePath(courseId));
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-white transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Course Overview</span>
                  </a>

                  <h2 className="text-sm font-bold text-white leading-snug">{courseTitle}</h2>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-400">
                        {progress.completedCount}/{progress.totalCount} completed
                      </span>
                      <span className="font-mono font-semibold text-white">{progress.percent}%</span>
                    </div>
                    <div
                      className="h-1.5 w-full rounded-full bg-[#1e222e] overflow-hidden"
                      role="progressbar"
                      aria-valuenow={progress.percent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Course completion progress"
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          progress.derivedStatus === 'completed' ? 'bg-emerald-500' : 'bg-[#ea1d24]'
                        }`}
                        style={{ width: `${progress.percent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {renderModuleList()}
              </aside>

              {/* Main Module Content Pane */}
              <article className="min-w-0 space-y-6">
                {/* Module Header Card */}
                <header className="bg-[#14161e] border border-[#262a37] rounded-2xl p-6 sm:p-8 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#ea1d24]">
                      Module {String(currentModule.order).padStart(2, '0')} of{' '}
                      {String(modulesWithStatus.length).padStart(2, '0')}
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      {currentModule.accessStatus === 'completed' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-xs font-semibold text-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Completed</span>
                        </span>
                      )}
                      {currentModule.isRead && currentModule.accessStatus !== 'completed' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-sky-500/15 border border-sky-500/40 text-xs font-semibold text-sky-300">
                          <span>Marked as read</span>
                        </span>
                      )}
                      {!isPythonCourse && (
                        <span className="text-xs font-mono text-neutral-400">
                          Pass: {currentModule.passPercent}%
                        </span>
                      )}
                    </div>
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight leading-tight">
                    {currentModule.title}
                  </h1>

                  {currentModule.summary && (
                    <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                      {currentModule.summary}
                    </p>
                  )}
                </header>

                {/* Optional Embedded Video */}
                {parsedVideo && (
                  <div className="bg-[#14161e] border border-[#262a37] rounded-2xl overflow-hidden shadow-lg">
                    <div className="aspect-video w-full bg-black">
                      {parsedVideo.kind === 'iframe' ? (
                        <iframe
                          src={parsedVideo.src}
                          title={`${currentModule.title} video lesson`}
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <video
                          src={parsedVideo.src}
                          controls
                          playsInline
                          className="w-full h-full object-contain"
                        >
                          Your browser does not support embedded video playback.
                        </video>
                      )}
                    </div>
                  </div>
                )}

                {/* Attached Xenosis PDF Notes Card for Python modules (Open + Download only) */}
                {pythonModuleMeta && (
                  <div className="bg-[#14161e] border border-[#2a2f40] rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-lg bg-[#ea1d24]/15 border border-[#ea1d24]/30 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-[#ea1d24]" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
                          Attached Module Notes PDF
                        </div>
                        <div className="text-sm sm:text-base font-bold text-white truncate">
                          {pythonModuleMeta.pdfFileName}
                        </div>
                        <div className="text-xs text-neutral-400">
                          Xenosis Red / Black / White edition · Clean concept notes
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <a
                        href={pythonModuleMeta.pdfPath}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handleMarkNotesStudied(moduleId, true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-neutral-200 hover:text-white bg-[#1c202c] hover:bg-[#252a3a] border border-[#30364a] transition-colors whitespace-nowrap"
                      >
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Open PDF</span>
                      </a>

                      <a
                        href={pythonModuleMeta.pdfPath}
                        download={pythonModuleMeta.pdfFileName}
                        onClick={() => handleMarkNotesStudied(moduleId, true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] transition-colors whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Download PDF</span>
                      </a>
                    </div>
                  </div>
                )}

                {/* Lesson Markdown Content */}
                <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-6">
                  <MarkdownRenderer content={currentModule.content} />

                  {isPythonCourse && (
                    <div className="pt-6 border-t border-[#232733] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#ea1d24]">
                          Step 1 of 3 · Notes &amp; PDF
                        </p>
                        <p className="text-xs sm:text-sm text-neutral-300">
                          {effectiveNotesDone
                            ? 'Notes completed — practice exercises below are unlocked.'
                            : 'Open/download the PDF or confirm you have read these notes to unlock practice.'}
                        </p>
                      </div>

                      {effectiveNotesDone ? (
                        <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/40 whitespace-nowrap shrink-0">
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>Notes Completed</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleMarkNotesStudied(moduleId)}
                          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>I&apos;ve Finished Notes · Unlock Practice</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Inline Practice Problems Section (Step 2) for Python Modules */}
                {isPythonCourse && (
                  <section
                    aria-label={`Module ${currentModule.order} Practice Problems`}
                    className="bg-[#14161e] border border-[#262a37] rounded-2xl p-6 sm:p-8 space-y-5"
                  >
                    <div className="flex flex-wrap items-end justify-between gap-3 pb-4 border-b border-[#232733]">
                      <div className="space-y-1">
                        <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#ea1d24]">
                          Step 2 of 3 · Practice Exercises
                        </p>
                        <h2 className="text-lg sm:text-xl font-bold text-white">
                          Module {currentModule.order} Practice Problems
                        </h2>
                        <p className="text-xs sm:text-sm text-neutral-400">
                          Solve all exercises for this module and mark each solved to unlock completion.
                        </p>
                      </div>
                      <span className="text-xs font-mono font-semibold text-neutral-200 tabular-nums px-3 py-1.5 rounded-lg bg-[#101218] border border-[#262a37]">
                        {effectiveExercisesDoneCount}/{rawReadiness.exercisesTotalCount} solved
                      </span>
                    </div>

                    {!effectiveNotesDone ? (
                      <div className="rounded-xl bg-[#101218] border border-dashed border-[#2c3142] p-6 sm:p-8 text-center space-y-3">
                        <div className="w-10 h-10 mx-auto rounded-full bg-[#1a1d27] border border-[#2c3142] flex items-center justify-center text-neutral-400">
                          <Lock className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-sm sm:text-base font-semibold text-white">
                            Complete Step 1 to unlock practice exercises
                          </h3>
                          <p className="text-xs sm:text-sm text-neutral-400 max-w-md mx-auto">
                            Open or download the Xenosis PDF notes, or click &ldquo;I&apos;ve Finished Notes · Unlock Practice&rdquo; above.
                          </p>
                        </div>
                      </div>
                    ) : pythonModuleProblems.length === 0 ? (
                      <p className="text-sm text-neutral-400">
                        No practice exercises are attached to this module.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {pythonModuleProblems.map((problem) => (
                          <PracticeProblemCard
                            key={problem.id}
                            problem={problem}
                            isDone={isCurrentModuleDone || completedExercises.has(problem.id)}
                            onToggleDone={handleToggleExerciseDone}
                          />
                        ))}
                      </div>
                    )}
                  </section>
                )}

                {/* Complete Module (Step 3) / Mark as Read & Take Test Action Card */}
                <div className="bg-[#14161e] border border-[#2a2f3e] rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="space-y-1">
                    {isPythonCourse && (
                      <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#ea1d24]">
                        Step 3 of 3 · Complete Module
                      </p>
                    )}
                    <h2 className="text-base sm:text-lg font-bold text-white">
                      {isPythonCourse
                        ? currentModule.accessStatus === 'completed'
                          ? allPythonCompleted
                            ? 'All 8 modules completed — certificate ready!'
                            : 'Module completed'
                          : effectiveCanMarkDone
                            ? `Ready to complete Module ${currentModule.order}`
                            : `Complete Steps 1 & 2 to finish Module ${currentModule.order}`
                        : currentModule.accessStatus === 'completed'
                          ? 'Module completed — ready to review the test?'
                          : 'Finished reading this module?'}
                    </h2>
                    <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                      {isPythonCourse
                        ? currentModule.accessStatus === 'completed'
                          ? allPythonCompleted
                            ? 'Download your Xenosis Python Certification Course PDF certificate.'
                            : adjacent.nextModule
                              ? `Module ${adjacent.nextModule.order} is unlocked. Click Next below to continue.`
                              : 'All modules done.'
                          : !effectiveNotesDone
                            ? 'Finish studying the notes/PDF in Step 1 first.'
                            : !effectiveAllExercisesDone
                              ? `Solve ${rawReadiness.exercisesTotalCount - effectiveExercisesDoneCount} remaining practice ${
                                  rawReadiness.exercisesTotalCount - effectiveExercisesDoneCount === 1
                                    ? 'exercise'
                                    : 'exercises'
                                } in Step 2.`
                              : currentIndex < modulesWithStatus.length - 1
                                ? `Great work! Complete Module ${currentModule.order} to unlock Module ${currentModule.order + 1}.`
                                : 'Great work! Complete this final module to unlock your certificate.'
                        : `Self-paced learning with no time limits. Save your reading progress and proceed to the module test (pass mark: ${currentModule.passPercent}%).`}
                    </p>
                  </div>

                  {isPythonCourse && allPythonCompleted ? (
                    <button
                      type="button"
                      onClick={() => onNavigate(getCertificatePath(courseId))}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 shadow-md subtle-lift cursor-pointer"
                    >
                      <Award className="w-4 h-4" aria-hidden="true" />
                      <span>View &amp; Download Certificate</span>
                    </button>
                  ) : isPythonCourse && currentModule.accessStatus === 'completed' ? (
                    <span className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/40 whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Completed</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={savingRead || (isPythonCourse && !effectiveCanMarkDone)}
                      onClick={() => void handleMarkAsReadAndTakeTest()}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-md subtle-lift cursor-pointer"
                    >
                      {savingRead ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          <span>Saving progress…</span>
                        </>
                      ) : isPythonCourse ? (
                        <>
                          {effectiveCanMarkDone ? (
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Lock className="w-4 h-4" aria-hidden="true" />
                          )}
                          <span>
                            {!effectiveNotesDone
                              ? 'Read Notes First'
                              : !effectiveAllExercisesDone
                                ? `Solve ${rawReadiness.exercisesTotalCount - effectiveExercisesDoneCount} More`
                                : currentIndex < modulesWithStatus.length - 1
                                  ? `Complete Module ${currentModule.order}`
                                  : 'Complete Course & Unlock Certificate'}
                          </span>
                        </>
                      ) : (
                        <>
                          <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                          <span>Mark as read &amp; Take Test</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Previous / Next Unlocked Module Navigation */}
                <nav
                  aria-label="Module pagination"
                  className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2"
                >
                  {adjacent.prevModule ? (
                    <button
                      type="button"
                      onClick={() => onNavigate(getModulePath(courseId, adjacent.prevModule!.id))}
                      className="inline-flex items-center justify-center sm:justify-start gap-2.5 px-4 py-3 rounded-xl bg-[#14161e] hover:bg-[#1a1d28] border border-[#262a37] hover:border-[#3a4054] text-left transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4 text-[#ea1d24] shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="text-[11px] uppercase tracking-wider text-neutral-400">Previous</div>
                        <div className="text-xs sm:text-sm font-semibold text-white truncate max-w-[15rem]">
                          Module {adjacent.prevModule.order}: {adjacent.prevModule.title}
                        </div>
                      </div>
                    </button>
                  ) : (
                    <div className="hidden sm:block" />
                  )}

                  {adjacent.nextModule ? (
                    <button
                      type="button"
                      onClick={() => onNavigate(getModulePath(courseId, adjacent.nextModule!.id))}
                      className="inline-flex items-center justify-center sm:justify-end gap-2.5 px-4 py-3 rounded-xl bg-[#14161e] hover:bg-[#1a1d28] border border-[#262a37] hover:border-[#3a4054] text-right transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] uppercase tracking-wider text-neutral-400">Next</div>
                        <div className="text-xs sm:text-sm font-semibold text-white truncate max-w-[15rem]">
                          Module {adjacent.nextModule.order}: {adjacent.nextModule.title}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#ea1d24] shrink-0" aria-hidden="true" />
                    </button>
                  ) : adjacent.nextIsLocked ? (
                    <div className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#11131a] border border-[#20232e] text-xs text-neutral-500">
                      <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {isPythonCourse
                          ? 'Mark this module as done to unlock the next module'
                          : "Pass this module's test to unlock the next module"}
                      </span>
                    </div>
                  ) : null}
                </nav>
              </article>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
