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
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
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
import { MarkdownRenderer } from './MarkdownRenderer';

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
          onNavigate(ROUTE_PATHS.FREE_AI_CERTIFICATE);
        }
        return;
      }

      if (!courseSnap.exists() && courseId !== FREE_AI_CERT_COURSE_ID) {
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
        if (courseId !== FREE_AI_CERT_COURSE_ID) {
          const friendly = getEnrollmentFirestoreErrorMessage(modError);
          setErrorMessage(friendly.message);
          setStatus('error');
          return;
        }
      }

      if (loadedModules.length === 0 && courseId === FREE_AI_CERT_COURSE_ID) {
        loadedModules = DEFAULT_STARTER_MODULES;
      }

      const foundModule = loadedModules.find((m) => m.id === moduleId);
      if (!foundModule) {
        setCourseTitle(
          cData && typeof cData.title === 'string' && cData.title.trim()
            ? cData.title.trim()
            : DEFAULT_CERTIFICATION_COURSE.title
        );
        setStatus('module-not-found');
        return;
      }

      // Block access to locked modules -> redirect back to course overview with toast
      if (!isModuleUnlocked(loadedModules, moduleId, loadedCompleted)) {
        const key = `locked:${courseId}:${moduleId}`;
        if (redirectKeyRef.current !== key) {
          redirectKeyRef.current = key;
          showToast({
            type: 'info',
            title: 'Module locked',
            message: 'Complete the previous module first to unlock this module.',
          });
          onNavigate(getCoursePath(courseId));
        }
        return;
      }

      const fallbackTitle =
        courseId === FREE_AI_CERT_COURSE_ID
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

  const modulesWithStatus = computeModulesWithStatus(modules, completedModules, readModules);
  const currentModule: ModuleWithStatus | null =
    modulesWithStatus.find((m) => m.id === moduleId) || null;
  const currentIndex = modulesWithStatus.findIndex((m) => m.id === moduleId);
  const effectiveTotal = totalModules > 0 ? totalModules : modulesWithStatus.length;
  const progress = computeProgressStats(completedModules, effectiveTotal, readModules);
  const adjacent = getAdjacentUnlockedModules(modulesWithStatus, moduleId, completedModules);
  const parsedVideo = parseVideoEmbed(currentModule?.videoUrl);

  const handleMarkAsReadAndTakeTest = async () => {
    if (!user || !currentModule || savingRead) return;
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
      showToast({
        type: 'success',
        title: 'Module marked as read',
        message: 'Opening module test...',
      });
      onNavigate(getModuleTestPath(courseId, moduleId));
    } catch (error) {
      console.error(
        'Firestore Error: ',
        JSON.stringify(buildFirestoreErrorInfo(error, OperationType.UPDATE, enrollmentPath))
      );
      const friendly = getEnrollmentFirestoreErrorMessage(error);
      showToast({
        type: 'error',
        title: 'Could not save reading progress',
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
                      <span className="text-xs font-mono text-neutral-400">
                        Pass: {currentModule.passPercent}%
                      </span>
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

                {/* Lesson Markdown Content */}
                <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-6 sm:p-8 lg:p-10">
                  <MarkdownRenderer content={currentModule.content} />
                </div>

                {/* Mark as Read & Take Test Action Card */}
                <div className="bg-[#14161e] border border-[#2a2f3e] rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="space-y-1">
                    <h2 className="text-base sm:text-lg font-bold text-white">
                      {currentModule.accessStatus === 'completed'
                        ? 'Module completed — ready to review the test?'
                        : 'Finished reading this module?'}
                    </h2>
                    <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                      Self-paced learning with no time limits. Save your reading progress and proceed to the module
                      test (pass mark: {currentModule.passPercent}%).
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={savingRead}
                    onClick={() => void handleMarkAsReadAndTakeTest()}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] disabled:opacity-65 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-md subtle-lift cursor-pointer"
                  >
                    {savingRead ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Saving progress…</span>
                      </>
                    ) : (
                      <>
                        <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                        <span>Mark as read &amp; Take Test</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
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
                      <span>Pass this module&apos;s test to unlock the next module</span>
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
