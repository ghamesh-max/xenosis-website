import React, { useEffect, useState, useCallback } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from 'firebase/firestore';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Clock,
  Layers,
  Play,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { db, OperationType, buildFirestoreErrorInfo } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { ROUTE_PATHS, getCertificatePath, getCoursePath } from '../utils/router';
import { DEFAULT_CERTIFICATION_COURSE, FREE_AI_CERT_COURSE_ID } from '../data/certificationData';
import { FREE_PYTHON_CERT_COURSE_ID, PYTHON_COURSE_META } from '../data/pythonCourseData';
import {
  parseFirestoreTimestamp,
  getEnrollmentFirestoreErrorMessage,
} from '../utils/enrollment';
import {
  computeProgressStats,
  getMyCourseCardAction,
  normalizeStringIdList,
} from '../utils/courseProgress';
import { isSafeMarkdownUrl } from '../utils/markdown';

interface MyCoursesPageProps {
  onNavigate: (to: string) => void;
}

interface EnrolledCourseCard {
  id: string;
  courseId: string;
  courseTitle: string;
  courseDescription: string;
  thumbnail: string | null;
  totalModules: number;
  estimatedHours: number | null;
  fullName: string;
  completedModules: string[];
  readModules: string[];
  certificateId: string | null;
  enrolledAt: Date | null;
}

function formatEnrolledDate(date: Date | null): string {
  if (!date) return 'Just enrolled';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function formatFallbackTitle(courseId: string): string {
  if (courseId === FREE_AI_CERT_COURSE_ID) {
    return DEFAULT_CERTIFICATION_COURSE.title;
  }
  if (courseId === FREE_PYTHON_CERT_COURSE_ID) {
    return PYTHON_COURSE_META.title;
  }
  return courseId
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function getFallbackDescription(courseId: string): string {
  if (courseId === FREE_PYTHON_CERT_COURSE_ID) {
    return PYTHON_COURSE_META.subtitle;
  }
  return DEFAULT_CERTIFICATION_COURSE.subtitle;
}

function getFallbackTotalModules(courseId: string): number {
  if (courseId === FREE_PYTHON_CERT_COURSE_ID) {
    return PYTHON_COURSE_META.totalModules;
  }
  if (courseId === FREE_AI_CERT_COURSE_ID) {
    return DEFAULT_CERTIFICATION_COURSE.totalModules;
  }
  return 0;
}

function getFallbackHours(courseId: string): number | null {
  if (courseId === FREE_PYTHON_CERT_COURSE_ID) {
    return 6;
  }
  if (courseId === FREE_AI_CERT_COURSE_ID) {
    return DEFAULT_CERTIFICATION_COURSE.estimatedHours;
  }
  return null;
}

export const MyCoursesPage: React.FC<MyCoursesPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [enrollments, setEnrollments] = useState<EnrolledCourseCard[]>([]);

  const loadEnrollments = useCallback(async () => {
    if (!user) return;
    setStatus('loading');
    setErrorMessage('');

    const enrollmentsPath = `enrollments?uid=${user.uid}`;
    try {
      const q = query(collection(db, 'enrollments'), where('uid', '==', user.uid));
      const snap = await getDocs(q);

      if (snap.empty) {
        setEnrollments([]);
        setStatus('ready');
        return;
      }

      const uniqueCourseIds = Array.from(
        new Set(
          snap.docs
            .map((d) => d.data().courseId)
            .filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
        )
      );

      interface CourseMeta {
        title: string;
        description: string;
        thumbnail: string | null;
        totalModules: number;
        estimatedHours: number | null;
      }

      const courseMap = new Map<string, CourseMeta>();
      await Promise.all(
        uniqueCourseIds.map(async (courseId) => {
          try {
            const cSnap = await getDoc(doc(db, 'courses', courseId));
            if (cSnap.exists()) {
              const cData = cSnap.data();
              const rawThumb =
                typeof cData.thumbnail === 'string' && isSafeMarkdownUrl(cData.thumbnail)
                  ? cData.thumbnail.trim()
                  : null;
              const rawTotal =
                typeof cData.totalModules === 'number' && Number.isFinite(cData.totalModules) && cData.totalModules > 0
                  ? Math.floor(cData.totalModules)
                  : getFallbackTotalModules(courseId);
              const rawHours =
                typeof cData.estimatedHours === 'number' &&
                Number.isFinite(cData.estimatedHours) &&
                cData.estimatedHours > 0
                  ? cData.estimatedHours
                  : getFallbackHours(courseId);

              courseMap.set(courseId, {
                title:
                  typeof cData.title === 'string' && cData.title.trim()
                    ? cData.title.trim()
                    : formatFallbackTitle(courseId),
                description:
                  typeof cData.description === 'string' && cData.description.trim()
                    ? cData.description.trim()
                    : getFallbackDescription(courseId),
                thumbnail: rawThumb,
                totalModules: rawTotal,
                estimatedHours: rawHours,
              });
            }
          } catch {
            // Fall back to friendly defaults if course metadata lookup fails
          }
        })
      );

      const mapped: EnrolledCourseCard[] = snap.docs.map((docItem) => {
        const d = docItem.data();
        const courseId = typeof d.courseId === 'string' ? d.courseId : FREE_AI_CERT_COURSE_ID;
        const meta = courseMap.get(courseId);
        const completedModules = normalizeStringIdList(d.completedModules);
        const readModules = normalizeStringIdList(d.readModules);

        return {
          id: docItem.id,
          courseId,
          courseTitle: meta?.title || formatFallbackTitle(courseId),
          courseDescription: meta?.description || getFallbackDescription(courseId),
          thumbnail: meta?.thumbnail || null,
          totalModules: meta?.totalModules ?? getFallbackTotalModules(courseId),
          estimatedHours: meta?.estimatedHours ?? getFallbackHours(courseId),
          fullName:
            typeof d.fullName === 'string' && d.fullName.trim()
              ? d.fullName.trim()
              : user.displayName || 'Learner',
          completedModules,
          readModules,
          certificateId:
            typeof d.certificateId === 'string' && d.certificateId.trim()
              ? d.certificateId.trim()
              : null,
          enrolledAt: parseFirestoreTimestamp(d.enrolledAt),
        };
      });

      // Sort newest enrollments first client-side
      mapped.sort((a, b) => (b.enrolledAt?.getTime() || 0) - (a.enrolledAt?.getTime() || 0));

      setEnrollments(mapped);
      setStatus('ready');
    } catch (error) {
      console.error(
        'Firestore Error: ',
        JSON.stringify(buildFirestoreErrorInfo(error, OperationType.LIST, enrollmentsPath))
      );
      const friendly = getEnrollmentFirestoreErrorMessage(error);
      setErrorMessage(friendly.message);
      setStatus('error');
    }
  }, [user]);

  useEffect(() => {
    void loadEnrollments();
  }, [loadEnrollments]);

  return (
    <section className="min-h-[75vh] bg-[#0e0f13] pt-28 sm:pt-32 pb-20 border-b border-[#1f222b]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#1f222b]">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">Learner Dashboard</p>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight">My Courses</h1>
            <p className="text-sm text-neutral-400">
              {user?.displayName ? `Signed in as ${user.displayName}` : 'Track your enrolled Xenosis certifications.'}
            </p>
          </div>

          <a
            href={ROUTE_PATHS.WORKSHOP}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(ROUTE_PATHS.WORKSHOP);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium text-neutral-200 hover:text-white bg-[#14161e] hover:bg-[#1c1f2b] border border-[#262a37] rounded-lg transition-colors self-start sm:self-auto"
          >
            <Sparkles className="w-4 h-4 text-[#ea1d24]" aria-hidden="true" />
            <span>Explore Workshops</span>
          </a>
        </div>

        {/* Loading Skeleton */}
        {status === 'loading' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" role="status" aria-label="Loading your enrolled courses">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="bg-[#14161e] border border-[#232733] rounded-2xl overflow-hidden"
              >
                <div className="h-36 w-full bg-[#1a1e29] animate-pulse" />
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="h-5 w-24 rounded-md bg-[#1f2330] animate-pulse" />
                    <div className="h-4 w-28 rounded bg-[#1f2330] animate-pulse" />
                  </div>
                  <div className="h-6 w-4/5 rounded bg-[#1f2330] animate-pulse" />
                  <div className="h-10 w-full rounded bg-[#101218] animate-pulse" />
                  <div className="h-2 w-full rounded-full bg-[#1f2330] animate-pulse" />
                  <div className="h-11 w-full rounded-lg bg-[#1f2330] animate-pulse" />
                </div>
              </div>
            ))}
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
              <h2 className="text-lg font-bold text-white">Could not load your courses</h2>
              <p className="text-sm text-neutral-300 leading-relaxed">{errorMessage}</p>
            </div>
            <button
              type="button"
              onClick={() => void loadEnrollments()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Empty State */}
        {status === 'ready' && enrollments.length === 0 && (
          <div className="bg-[#14161e] border border-dashed border-[#2c3142] rounded-2xl p-8 sm:p-12 text-center space-y-5 max-w-2xl mx-auto">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#1a1d27] border border-[#2b3040] flex items-center justify-center text-[#ea1d24]">
              <BookOpen className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-white">You haven&apos;t enrolled yet</h2>
              <p className="text-sm text-neutral-400 max-w-md mx-auto leading-relaxed">
                Explore our free self-paced Workshop courses in Python and Generative AI to unlock modules and start learning.
              </p>
            </div>
            <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
              <a
                href={ROUTE_PATHS.FREE_PYTHON_CERTIFICATE}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(ROUTE_PATHS.FREE_PYTHON_CERTIFICATE);
                }}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors shadow-sm subtle-lift"
              >
                <span>Explore Python Course</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={ROUTE_PATHS.FREE_AI_CERTIFICATE}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(ROUTE_PATHS.FREE_AI_CERTIFICATE);
                }}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-neutral-200 hover:text-white bg-[#1a1d27] hover:bg-[#232735] border border-[#2b3040] rounded-lg transition-colors"
              >
                <span>Explore AI Course</span>
              </a>
            </div>
          </div>
        )}

        {/* Enrolled Course Cards */}
        {status === 'ready' && enrollments.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {enrollments.map((item) => {
              const isPythonCourse = item.courseId === FREE_PYTHON_CERT_COURSE_ID;
              const effectiveCompleted = isPythonCourse ? item.readModules : item.completedModules;
              const progress = computeProgressStats(effectiveCompleted, item.totalModules, item.readModules);
              const computedAction = getMyCourseCardAction(effectiveCompleted, item.totalModules, item.readModules);
              const action = item.certificateId
                ? {
                    label: 'View Certificate' as const,
                    target: 'certificate' as const,
                    statusLabel: 'Completed' as const,
                    statusTone: 'emerald' as const,
                  }
                : computedAction;
              const coursePath = getCoursePath(item.courseId);
              const targetPath =
                action.target === 'certificate' ? getCertificatePath(item.courseId) : coursePath;

              const badgeClasses =
                action.statusTone === 'emerald'
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : action.statusTone === 'amber'
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                    : 'bg-[#1a1d27] border-[#2d3242] text-neutral-300';

              return (
                <article
                  key={item.id}
                  className="bg-[#14161e] border border-[#262a37] hover:border-[#343a4d] rounded-2xl overflow-hidden flex flex-col justify-between shadow-lg transition-colors"
                >
                  <div>
                    {/* Thumbnail or Dark Xenosis Gradient Header */}
                    <a
                      href={coursePath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(coursePath);
                      }}
                      className="block relative h-36 sm:h-40 w-full overflow-hidden border-b border-[#232733] group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ea1d24]"
                      aria-label={`Open ${item.courseTitle}`}
                    >
                      {item.thumbnail ? (
                        <img
                          src={item.thumbnail}
                          alt={item.courseTitle}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full bg-[linear-gradient(135deg,#181b25_0%,#12141c_55%,#261318_100%)] relative flex flex-col justify-between p-5">
                          <div
                            className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-[#ea1d24]/15 blur-2xl pointer-events-none"
                            aria-hidden="true"
                          />
                          <div className="relative z-10 flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#ea1d24]">
                              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Xenosis Certification</span>
                            </span>
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-md border text-xs font-semibold ${badgeClasses}`}
                            >
                              {action.statusLabel}
                            </span>
                          </div>
                          <div className="relative z-10 flex flex-wrap items-center gap-4 text-xs text-neutral-300">
                            {progress.totalCount > 0 && (
                              <span className="inline-flex items-center gap-1.5">
                                <Layers className="w-3.5 h-3.5 text-[#ea1d24]" aria-hidden="true" />
                                <span>{progress.totalCount} modules</span>
                              </span>
                            )}
                            {item.estimatedHours !== null && (
                              <span className="inline-flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-[#ea1d24]" aria-hidden="true" />
                                <span>~{item.estimatedHours} hrs · Self-paced</span>
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {item.thumbnail && (
                        <>
                          <div
                            className="absolute inset-0 bg-gradient-to-t from-[#0e0f13]/85 via-[#0e0f13]/25 to-transparent"
                            aria-hidden="true"
                          />
                          <span
                            className={`absolute top-3.5 right-3.5 inline-flex items-center px-2.5 py-1 rounded-md border text-xs font-semibold backdrop-blur-sm ${badgeClasses}`}
                          >
                            {action.statusLabel}
                          </span>
                        </>
                      )}
                    </a>

                    {/* Card Body */}
                    <div className="p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Enrolled {formatEnrolledDate(item.enrolledAt)}</span>
                        </span>
                        {progress.totalCount > 0 && (
                          <span className="font-mono text-neutral-300">
                            {progress.completedCount}/{progress.totalCount} modules
                          </span>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <h2 className="text-lg sm:text-xl font-bold text-white leading-snug">
                          <a
                            href={coursePath}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate(coursePath);
                            }}
                            className="hover:text-[#ff6b70] transition-colors"
                          >
                            {item.courseTitle}
                          </a>
                        </h2>
                        <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed line-clamp-2">
                          {item.courseDescription}
                        </p>
                      </div>

                      {/* Certificate Name */}
                      <div className="flex items-center gap-2 text-xs text-neutral-300 bg-[#101218] border border-[#232733] rounded-lg px-3 py-2">
                        <Award className="w-4 h-4 text-[#ea1d24] shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          Certificate name: <strong className="font-semibold text-white">{item.fullName}</strong>
                        </span>
                      </div>

                      {/* Client-Computed Progress Bar */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-neutral-400">Completion progress</span>
                          <span className="font-mono font-semibold text-white">{progress.percent}%</span>
                        </div>
                        <div
                          className="h-2 w-full rounded-full bg-[#1e222e] overflow-hidden"
                          role="progressbar"
                          aria-valuenow={progress.percent}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`${item.courseTitle} completion progress`}
                        >
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              action.statusTone === 'emerald' ? 'bg-emerald-500' : 'bg-[#ea1d24]'
                            }`}
                            style={{ width: `${progress.percent}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Primary Action Button */}
                  <div className="px-6 pb-6 pt-1">
                    <button
                      type="button"
                      onClick={() => onNavigate(targetPath)}
                      className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg transition-colors cursor-pointer subtle-lift ${
                        action.target === 'certificate'
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          : 'bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] text-white'
                      }`}
                    >
                      {action.target === 'certificate' ? (
                        <Award className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      )}
                      <span>{action.label}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
