import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Layers,
  Lock,
  Play,
  RefreshCw,
  Video,
} from 'lucide-react';
import { db, OperationType, buildFirestoreErrorInfo } from '../lib/firebase';
import { findUserCourseEnrollment } from '../lib/enrollmentQuery';
import { isCourseAdminEmail, seedFreeAiCertificationCourse } from '../lib/seedCertificationCourse';
import { seedFreePythonCertificationCourse } from '../lib/seedPythonCourse';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  ROUTE_PATHS,
  getCertificatePath,
  getModulePath,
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
import { getEnrollmentFirestoreErrorMessage } from '../utils/enrollment';
import {
  CourseModuleRecord,
  computeModulesWithStatus,
  computeProgressStats,
  getResumeModuleId,
  normalizeStringIdList,
} from '../utils/courseProgress';
import {
  areAllPythonModulesCompleted,
  getPracticeProblemsForModule,
} from '../utils/pythonProgress';
import {
  ModuleAttemptSummary,
  RawAttemptRecord,
  computeBestScoresByModule,
} from '../utils/testEngine';

interface CourseDetailPageProps {
  courseId: string;
  onNavigate: (to: string) => void;
}

interface CourseDetailData {
  title: string;
  description: string;
  totalModules: number;
  estimatedHours: number | null;
}

interface EnrollmentProgressData {
  completedModules: string[];
  readModules: string[];
  lastModuleId: string | null;
  certificateId: string | null;
}

type PageStatus = 'loading' | 'ready' | 'not-found' | 'error';

export const CourseDetailPage: React.FC<CourseDetailPageProps> = ({ courseId, onNavigate }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const redirectedRef = useRef(false);

  const [status, setStatus] = useState<PageStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [course, setCourse] = useState<CourseDetailData | null>(null);
  const [modules, setModules] = useState<CourseModuleRecord[]>([]);
  const [bestScores, setBestScores] = useState<Record<string, ModuleAttemptSummary>>({});
  const [enrollment, setEnrollment] = useState<EnrollmentProgressData>({
    completedModules: [],
    readModules: [],
    lastModuleId: null,
    certificateId: null,
  });

  const loadCourseData = useCallback(async () => {
    if (!user) return;
    setStatus('loading');
    setErrorMessage('');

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

      // Enrolled-only guard: redirect non-enrolled users to the course landing page
      if (!enrollmentSnap) {
        if (!redirectedRef.current) {
          redirectedRef.current = true;
          showToast({
            type: 'info',
            title: 'Enrollment required',
            message: 'Enroll in the course to unlock the learning modules.',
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
        setStatus('not-found');
        return;
      }

      const eData = enrollmentSnap.data();
      let cData = courseSnap.exists() ? courseSnap.data() : null;

      const completedModules = normalizeStringIdList(eData.completedModules);
      const readModules = normalizeStringIdList(eData.readModules);
      const lastModuleId =
        typeof eData.lastModuleId === 'string' && eData.lastModuleId.trim()
          ? eData.lastModuleId.trim()
          : null;
      const certificateId =
        typeof eData.certificateId === 'string' && eData.certificateId.trim()
          ? eData.certificateId.trim()
          : null;

      setEnrollment({ completedModules, readModules, lastModuleId, certificateId });

      // Client-side Firestore read of the learner's own attempts (uid == auth.uid) for best module scores (AI course only)
      if (!isPythonCourse) {
        try {
          const attemptsSnap = await getDocs(
            query(collection(db, 'attempts'), where('uid', '==', user.uid))
          );
          const attemptRows: RawAttemptRecord[] = attemptsSnap.docs.map((d) => {
            const data = d.data();
            return {
              courseId: data.courseId,
              moduleId: data.moduleId,
              score: data.score,
              passed: data.passed,
            };
          });
          setBestScores(computeBestScoresByModule(attemptRows, courseId));
        } catch {
          setBestScores({});
        }
      } else {
        setBestScores({});
      }

      // Load modules subcollection ordered by `order`
      const modulesQuery = query(
        collection(db, 'courses', courseId, 'modules'),
        orderBy('order', 'asc')
      );
      const mapModuleDocs = (
        docs: Awaited<ReturnType<typeof getDocs>>['docs']
      ): CourseModuleRecord[] =>
        docs.map((docItem, idx) => {
          const m = docItem.data() as Record<string, unknown>;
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
                : 'Self-paced lesson followed by a module comprehension test.',
            content: typeof m.content === 'string' ? m.content : '',
            videoUrl: typeof m.videoUrl === 'string' && m.videoUrl.trim() ? m.videoUrl.trim() : undefined,
            passPercent:
              typeof m.passPercent === 'number' && Number.isFinite(m.passPercent)
                ? m.passPercent
                : 70,
          };
        });

      let loadedModules: CourseModuleRecord[] = [];
      try {
        const modSnap = await getDocs(modulesQuery);
        loadedModules = mapModuleDocs(modSnap.docs);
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

      // If signed in as course admin and course doc or modules subcollection are still missing, seed them once
      if (
        isKnownCourse &&
        isCourseAdminEmail(user.email) &&
        (!courseSnap.exists() || loadedModules.length === 0)
      ) {
        const seedResult = isPythonCourse
          ? await seedFreePythonCertificationCourse()
          : await seedFreeAiCertificationCourse();
        if (seedResult.createdCourse || seedResult.createdModules) {
          showToast({
            type: 'success',
            title: 'Course initialized in Firestore',
            message: isPythonCourse
              ? 'Created free-python-certification and all 8 modules in your database.'
              : 'Created free-ai-certification and starter modules in your database.',
          });
        }
        if (seedResult.createdCourse) {
          try {
            const refreshedCourse = await getDoc(doc(db, 'courses', courseId));
            if (refreshedCourse.exists()) {
              cData = refreshedCourse.data();
            }
          } catch {
            // Keep built-in metadata fallback
          }
        }
        if (seedResult.createdModules) {
          try {
            const refreshedMods = await getDocs(modulesQuery);
            loadedModules = mapModuleDocs(refreshedMods.docs);
          } catch {
            // Keep built-in starter modules fallback
          }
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

      const rawHours =
        cData && typeof cData.estimatedHours === 'number' && Number.isFinite(cData.estimatedHours) && cData.estimatedHours > 0
          ? cData.estimatedHours
          : isPythonCourse
            ? 6
            : courseId === FREE_AI_CERT_COURSE_ID
              ? DEFAULT_CERTIFICATION_COURSE.estimatedHours
              : null;

      setCourse({
        title: cData && typeof cData.title === 'string' && cData.title.trim() ? cData.title.trim() : fallbackTitle,
        description:
          cData && typeof cData.description === 'string' && cData.description.trim()
            ? cData.description.trim()
            : isPythonCourse
              ? PYTHON_COURSE_META.subtitle
              : DEFAULT_CERTIFICATION_COURSE.subtitle,
        totalModules: rawTotal > 0 ? rawTotal : loadedModules.length,
        estimatedHours: rawHours,
      });

      setModules(loadedModules);
      setStatus('ready');
    } catch (error) {
      console.error(
        'Firestore Error: ',
        JSON.stringify(buildFirestoreErrorInfo(error, OperationType.GET, `${enrollmentPath} | ${coursePath}`))
      );
      const friendly = getEnrollmentFirestoreErrorMessage(error);
      setErrorMessage(friendly.message);
      setStatus('error');
    }
  }, [user, courseId, onNavigate, showToast]);

  useEffect(() => {
    redirectedRef.current = false;
    void loadCourseData();
  }, [loadCourseData]);

  const isPythonCourse = courseId === FREE_PYTHON_CERT_COURSE_ID;
  const effectiveCompleted = isPythonCourse
    ? enrollment.readModules
    : enrollment.completedModules;

  const modulesWithStatus = computeModulesWithStatus(
    modules,
    effectiveCompleted,
    enrollment.readModules
  );

  const effectiveTotalModules =
    course && course.totalModules > 0 ? course.totalModules : modulesWithStatus.length;

  const progress = computeProgressStats(
    effectiveCompleted,
    effectiveTotalModules,
    enrollment.readModules
  );

  const resumeModuleId = getResumeModuleId(
    modulesWithStatus,
    effectiveCompleted,
    enrollment.lastModuleId
  );

  const resumeModule = resumeModuleId
    ? modulesWithStatus.find((m) => m.id === resumeModuleId) || null
    : null;
  const allPythonCompleted =
    isPythonCourse && areAllPythonModulesCompleted(enrollment.readModules);

  const primaryCtaLabel =
    progress.derivedStatus === 'completed'
      ? 'Review Course'
      : progress.derivedStatus === 'in_progress' || Boolean(enrollment.lastModuleId)
        ? 'Continue Learning'
        : 'Start Learning';

  return (
    <section className="min-h-[75vh] bg-[#0e0f13] pt-28 sm:pt-32 pb-20 border-b border-[#1f222b]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Back Link */}
        <div>
          <a
            href={ROUTE_PATHS.MY_COURSES}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(ROUTE_PATHS.MY_COURSES);
            }}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to My Courses</span>
          </a>
        </div>

        {/* Loading Skeleton */}
        {status === 'loading' && (
          <div className="space-y-6" role="status" aria-label="Loading course details">
            <div className="bg-[#14161e] border border-[#232733] rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="h-4 w-32 rounded bg-[#1f2330] animate-pulse" />
              <div className="h-9 w-3/4 rounded bg-[#1f2330] animate-pulse" />
              <div className="h-14 w-full rounded bg-[#101218] animate-pulse" />
              <div className="h-2.5 w-full rounded-full bg-[#1f2330] animate-pulse" />
              <div className="h-12 w-56 rounded-lg bg-[#1f2330] animate-pulse" />
            </div>
            <div className="space-y-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-24 rounded-xl bg-[#14161e] border border-[#232733] animate-pulse" />
              ))}
            </div>
          </div>
        )}

        {/* Course Not Found */}
        {status === 'not-found' && (
          <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-8 sm:p-12 text-center space-y-5 max-w-xl mx-auto">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#1c1317] border border-[#ea1d24]/40 flex items-center justify-center text-[#ea1d24]">
              <BookOpen className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h1 className="text-xl sm:text-2xl font-bold text-white">Course not found</h1>
              <p className="text-sm text-neutral-400 leading-relaxed">
                We could not find this course in the Xenosis catalog. It may have been moved or removed.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(ROUTE_PATHS.MY_COURSES)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer"
            >
              <span>Return to My Courses</span>
            </button>
          </div>
        )}

        {/* Error State */}
        {status === 'error' && (
          <div
            role="alert"
            className="bg-[#14161e] border border-[#ea1d24]/40 rounded-2xl p-8 text-center space-y-4 max-w-xl mx-auto"
          >
            <div className="w-12 h-12 mx-auto rounded-full bg-[#1c1317] border border-[#ea1d24]/40 flex items-center justify-center text-[#ea1d24]">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-bold text-white">Unable to load course</h1>
              <p className="text-sm text-neutral-300 leading-relaxed">{errorMessage}</p>
            </div>
            <button
              type="button"
              onClick={() => void loadCourseData()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Ready State */}
        {status === 'ready' && course && (
          <>
            {/* Course Overview Header Card */}
            <header className="bg-[#14161e] border border-[#262a37] rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
                    Self-Paced Certification
                  </span>
                  {progress.derivedStatus === 'completed' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Completed</span>
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight leading-tight">
                  {course.title}
                </h1>

                <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-3xl">
                  {course.description}
                </p>
              </div>

              {/* Meta Facts Row */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs sm:text-sm text-neutral-300 pt-1">
                <span className="inline-flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#ea1d24]" aria-hidden="true" />
                  <span>
                    <strong className="font-semibold text-white">{effectiveTotalModules}</strong>{' '}
                    {effectiveTotalModules === 1 ? 'Module' : 'Modules'}
                  </span>
                </span>
                {course.estimatedHours !== null && (
                  <span className="inline-flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#ea1d24]" aria-hidden="true" />
                    <span>~{course.estimatedHours} hours · Self-paced</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span>
                    <strong className="font-semibold text-white">{progress.completedCount}</strong> of{' '}
                    {progress.totalCount} completed
                  </span>
                </span>
              </div>

              {/* Overall Progress Bar (Client-computed) */}
              <div className="space-y-2 pt-2 border-t border-[#232733]">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-neutral-400 font-medium">Overall Course Progress</span>
                  <span className="font-mono font-semibold text-white">{progress.percent}%</span>
                </div>
                <div
                  className="h-2.5 w-full rounded-full bg-[#1e222e] overflow-hidden"
                  role="progressbar"
                  aria-valuenow={progress.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Overall course progress"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      progress.derivedStatus === 'completed' ? 'bg-emerald-500' : 'bg-[#ea1d24]'
                    }`}
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
              </div>

              {/* Primary Start / Continue Learning CTA */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 pt-1">
                {resumeModule ? (
                  <button
                    type="button"
                    onClick={() => onNavigate(getModulePath(courseId, resumeModule.id))}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] rounded-lg transition-colors shadow-md subtle-lift cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    <span>{primaryCtaLabel}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold text-neutral-400 bg-[#1c202c] border border-[#2b3040] rounded-lg cursor-not-allowed"
                  >
                    <span>Modules coming soon</span>
                  </button>
                )}

                {isPythonCourse ? (
                  allPythonCompleted && (
                    <button
                      type="button"
                      onClick={() => onNavigate(getCertificatePath(courseId))}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors cursor-pointer subtle-lift"
                    >
                      <Award className="w-4 h-4" aria-hidden="true" />
                      <span>View &amp; Download Certificate</span>
                    </button>
                  )
                ) : (
                  (progress.derivedStatus === 'completed' || Boolean(enrollment.certificateId)) && (
                    <button
                      type="button"
                      onClick={() => onNavigate(getCertificatePath(courseId))}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors cursor-pointer subtle-lift"
                    >
                      <Award className="w-4 h-4" aria-hidden="true" />
                      <span>View Certificate</span>
                    </button>
                  )
                )}

                {resumeModule && progress.derivedStatus !== 'completed' && (
                  <p className="text-xs text-neutral-400 sm:pl-1">
                    Opens <span className="text-neutral-200 font-medium">Module {resumeModule.order}: {resumeModule.title}</span>
                  </p>
                )}
              </div>
            </header>

            {/* Modules List */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Course Modules</h2>
                  <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                    {isPythonCourse
                      ? "Modules unlock sequentially as you finish each module's notes and practice exercises."
                      : "Modules unlock sequentially as you complete each module's test."}
                  </p>
                </div>
                <span className="text-xs font-mono text-neutral-400">
                  {modulesWithStatus.length} {modulesWithStatus.length === 1 ? 'module' : 'modules'} available
                </span>
              </div>

              {modulesWithStatus.length === 0 ? (
                <div className="bg-[#14161e] border border-dashed border-[#2c3142] rounded-2xl p-8 sm:p-10 text-center space-y-2.5">
                  <BookOpen className="w-7 h-7 text-[#ea1d24] mx-auto" aria-hidden="true" />
                  <h3 className="text-base sm:text-lg font-semibold text-white">No modules published yet</h3>
                  <p className="text-sm text-neutral-400 max-w-md mx-auto">
                    Course modules have not been added to Firestore yet. Check back shortly once lessons are published.
                  </p>
                </div>
              ) : (
                <ol className="space-y-3">
                  {modulesWithStatus.map((mod, index) => {
                    const isLocked = mod.accessStatus === 'locked';
                    const isCompleted = mod.accessStatus === 'completed';
                    const isCurrentResume = resumeModule?.id === mod.id && !isCompleted;
                    const prevMod = index > 0 ? modulesWithStatus[index - 1] : null;

                    return (
                      <li key={mod.id}>
                        <button
                          type="button"
                          disabled={isLocked}
                          onClick={() => {
                            if (!isLocked) {
                              onNavigate(getModulePath(courseId, mod.id));
                            }
                          }}
                          aria-label={
                            isLocked
                              ? `Module ${mod.order}: ${mod.title} (Locked)`
                              : `Open Module ${mod.order}: ${mod.title} (${isCompleted ? 'Completed' : 'Available'})`
                          }
                          className={`w-full text-left rounded-xl border p-5 sm:p-6 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                            isLocked
                              ? 'bg-[#11131a] border-[#20232e] opacity-65 cursor-not-allowed'
                              : isCurrentResume
                                ? 'bg-[#161923] border-[#ea1d24]/60 hover:border-[#ea1d24] shadow-md cursor-pointer'
                                : 'bg-[#14161e] border-[#262a37] hover:border-[#3c4358] hover:bg-[#171a24] cursor-pointer'
                          }`}
                        >
                          <div className="flex items-start gap-4 min-w-0 flex-1">
                            {/* Status Icon Circle */}
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 border ${
                                isCompleted
                                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                                  : isLocked
                                    ? 'bg-[#181b24] border-[#262a37] text-neutral-500'
                                    : 'bg-[#ea1d24]/15 border-[#ea1d24]/40 text-[#ea1d24]'
                              }`}
                              aria-hidden="true"
                            >
                              {isCompleted ? (
                                <CheckCircle2 className="w-5 h-5" />
                              ) : isLocked ? (
                                <Lock className="w-4 h-4" />
                              ) : (
                                <Play className="w-4 h-4 fill-current ml-0.5" />
                              )}
                            </div>

                            {/* Module Info */}
                            <div className="min-w-0 flex-1 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-neutral-400">
                                  Module {String(mod.order).padStart(2, '0')}
                                </span>

                                {isCompleted && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-[11px] font-semibold text-emerald-300">
                                    Completed
                                  </span>
                                )}
                                {!isCompleted && !isLocked && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#ea1d24]/15 border border-[#ea1d24]/35 text-[11px] font-semibold text-[#ff7b80]">
                                    Available
                                  </span>
                                )}
                                {isLocked && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1c1f2a] border border-[#2c3040] text-[11px] font-semibold text-neutral-400">
                                    Locked
                                  </span>
                                )}

                                {mod.isRead && !isCompleted && (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/35 text-[11px] font-medium text-sky-300">
                                    Read
                                  </span>
                                )}
                              </div>

                              <h3
                                className={`text-base sm:text-lg font-semibold leading-snug ${
                                  isLocked ? 'text-neutral-400' : 'text-white'
                                }`}
                              >
                                {mod.title}
                              </h3>

                              <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                                {mod.summary}
                              </p>

                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[11px] text-neutral-500">
                                {isPythonCourse ? (
                                  <span>
                                    PDF Notes + {getPracticeProblemsForModule(mod.id).length} practice exercises
                                  </span>
                                ) : (
                                  <span>Pass score: {mod.passPercent}%</span>
                                )}
                                {bestScores[mod.id] && (
                                  <span
                                    className={`inline-flex items-center gap-1 font-semibold ${
                                      bestScores[mod.id].passed
                                        ? 'text-emerald-400'
                                        : 'text-amber-300'
                                    }`}
                                  >
                                    Best score: {bestScores[mod.id].bestScore}%
                                  </span>
                                )}
                                {mod.videoUrl && (
                                  <span className="inline-flex items-center gap-1 text-neutral-400">
                                    <Video className="w-3 h-3 text-[#ea1d24]" aria-hidden="true" />
                                    <span>Includes video</span>
                                  </span>
                                )}
                                {isLocked && prevMod && (
                                  <span className="text-neutral-500">
                                    Complete Module {prevMod.order} to unlock
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Right Action Indicator */}
                          <div className="sm:pl-4 flex items-center justify-end shrink-0">
                            {isLocked ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500">
                                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Locked</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-white">
                                <span>{isCompleted ? 'Review' : 'Open Module'}</span>
                                <ChevronRight className="w-4 h-4 text-[#ea1d24]" aria-hidden="true" />
                              </span>
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
};
