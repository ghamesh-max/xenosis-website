import React, { useEffect, useState, useCallback } from 'react';
import {
  doc,
  getDoc,
  collection,
  getDocs,
  query,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Layers,
  Loader2,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { db, OperationType, buildFirestoreErrorInfo } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { ROUTE_PATHS, getEnrollPath } from '../utils/router';
import { trackEvent } from '../utils/analytics';
import {
  FREE_AI_CERT_COURSE_ID,
  DEFAULT_CERTIFICATION_COURSE,
  PLACEHOLDER_CERTIFICATION_MODULES,
  HOW_IT_WORKS_STEPS,
  CERTIFICATION_FAQS,
  CertificationModulePreview,
} from '../data/certificationData';

interface FreeAiCertificationLandingPageProps {
  onNavigate: (to: string) => void;
}

interface CourseOfferState {
  title: string;
  description: string;
  price: number;
  offerPrice: number;
  offerEndsAt: Date | null;
  totalModules: number;
  estimatedHours: number;
}

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function parseOfferTimestamp(raw: unknown): Date | null {
  if (!raw) return null;
  if (raw instanceof Timestamp) return raw.toDate();
  if (typeof raw === 'object' && raw !== null && 'toDate' in raw && typeof (raw as { toDate: () => Date }).toDate === 'function') {
    return (raw as { toDate: () => Date }).toDate();
  }
  if (typeof raw === 'string' || typeof raw === 'number') {
    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

function computeCountdown(endDate: Date, nowMs: number): CountdownParts {
  const diff = endDate.getTime() - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, expired: false };
}

function formatOfferDate(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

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

export const FreeAiCertificationLandingPage: React.FC<FreeAiCertificationLandingPageProps> = ({
  onNavigate,
}) => {
  const { user, loading: authLoading, signingIn, pendingRedirect, consumePendingRedirect, signInWithGoogle } =
    useAuth();

  const [course, setCourse] = useState<CourseOfferState>({
    title: DEFAULT_CERTIFICATION_COURSE.title,
    description: DEFAULT_CERTIFICATION_COURSE.subtitle,
    price: DEFAULT_CERTIFICATION_COURSE.price,
    offerPrice: DEFAULT_CERTIFICATION_COURSE.offerPrice,
    offerEndsAt: null,
    totalModules: DEFAULT_CERTIFICATION_COURSE.totalModules,
    estimatedHours: DEFAULT_CERTIFICATION_COURSE.estimatedHours,
  });
  const [offerLoadStatus, setOfferLoadStatus] = useState<'loading' | 'loaded' | 'empty' | 'error'>('loading');
  const [modules, setModules] = useState<CertificationModulePreview[]>(PLACEHOLDER_CERTIFICATION_MODULES);
  const [alreadyEnrolled, setAlreadyEnrolled] = useState<boolean>(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Analytics landing_view event
  useEffect(() => {
    trackEvent('landing_view', { courseId: FREE_AI_CERT_COURSE_ID });
  }, []);

  // Fetch courses/free-ai-certification (offerEndsAt & pricing) and optional modules from Firestore
  const loadCourseOffer = useCallback(async () => {
    setOfferLoadStatus('loading');
    const coursePath = `courses/${FREE_AI_CERT_COURSE_ID}`;
    try {
      const snap = await getDoc(doc(db, 'courses', FREE_AI_CERT_COURSE_ID));
      if (!snap.exists()) {
        setCourse({
          title: DEFAULT_CERTIFICATION_COURSE.title,
          description: DEFAULT_CERTIFICATION_COURSE.subtitle,
          price: DEFAULT_CERTIFICATION_COURSE.price,
          offerPrice: DEFAULT_CERTIFICATION_COURSE.offerPrice,
          offerEndsAt: null,
          totalModules: DEFAULT_CERTIFICATION_COURSE.totalModules,
          estimatedHours: DEFAULT_CERTIFICATION_COURSE.estimatedHours,
        });
        setOfferLoadStatus('empty');
        return;
      }

      const data = snap.data();
      const offerEndsAt = parseOfferTimestamp(data.offerEndsAt);

      setCourse({
        title: typeof data.title === 'string' && data.title.trim() ? data.title.trim() : DEFAULT_CERTIFICATION_COURSE.title,
        description:
          typeof data.description === 'string' && data.description.trim()
            ? data.description.trim()
            : DEFAULT_CERTIFICATION_COURSE.subtitle,
        price: typeof data.price === 'number' && data.price >= 0 ? data.price : DEFAULT_CERTIFICATION_COURSE.price,
        offerPrice:
          typeof data.offerPrice === 'number' && data.offerPrice >= 0
            ? data.offerPrice
            : DEFAULT_CERTIFICATION_COURSE.offerPrice,
        offerEndsAt,
        totalModules:
          typeof data.totalModules === 'number' && data.totalModules > 0
            ? data.totalModules
            : DEFAULT_CERTIFICATION_COURSE.totalModules,
        estimatedHours:
          typeof data.estimatedHours === 'number' && data.estimatedHours > 0
            ? data.estimatedHours
            : DEFAULT_CERTIFICATION_COURSE.estimatedHours,
      });
      setOfferLoadStatus('loaded');

      // Optionally read seeded modules from Firestore; fall back to placeholder modules if none exist yet
      try {
        const modulesQuery = query(
          collection(db, 'courses', FREE_AI_CERT_COURSE_ID, 'modules'),
          orderBy('order', 'asc')
        );
        const modSnap = await getDocs(modulesQuery);
        if (!modSnap.empty) {
          const loadedModules: CertificationModulePreview[] = modSnap.docs.map((docItem, idx) => {
            const m = docItem.data();
            const fallback = PLACEHOLDER_CERTIFICATION_MODULES[idx];
            return {
              id: docItem.id,
              order: typeof m.order === 'number' ? m.order : idx + 1,
              title: typeof m.title === 'string' && m.title.trim() ? m.title.trim() : fallback?.title || `Module ${idx + 1}`,
              summary:
                typeof m.summary === 'string' && m.summary.trim()
                  ? m.summary.trim()
                  : fallback?.summary || 'Self-paced lesson followed by a short comprehension quiz.',
              duration: fallback?.duration || 'Self-paced · Quiz',
              topics: fallback?.topics || [],
            };
          });
          setModules(loadedModules);
        }
      } catch {
        // Keep curated placeholder modules when subcollection isn't seeded yet
      }
    } catch (error) {
      console.error('Firestore Error: ', JSON.stringify(buildFirestoreErrorInfo(error, OperationType.GET, coursePath)));
      setOfferLoadStatus('error');
    }
  }, []);

  useEffect(() => {
    void loadCourseOffer();
  }, [loadCourseOffer]);

  // Check whether signed-in user already has an enrollment record
  useEffect(() => {
    if (authLoading || !user) {
      setAlreadyEnrolled(false);
      return;
    }

    let cancelled = false;
    const enrollmentPath = `enrollments/${user.uid}_${FREE_AI_CERT_COURSE_ID}`;
    const checkEnrollment = async () => {
      try {
        const snap = await getDoc(doc(db, 'enrollments', `${user.uid}_${FREE_AI_CERT_COURSE_ID}`));
        if (!cancelled) {
          setAlreadyEnrolled(snap.exists());
        }
      } catch (error) {
        console.error(
          'Firestore Error: ',
          JSON.stringify(buildFirestoreErrorInfo(error, OperationType.GET, enrollmentPath))
        );
      }
    };

    void checkEnrollment();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user]);

  // Live 1-second countdown ticker while an active offer end date exists
  useEffect(() => {
    if (!course.offerEndsAt) return;
    setNowMs(Date.now());
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, [course.offerEndsAt]);

  const countdown = course.offerEndsAt ? computeCountdown(course.offerEndsAt, nowMs) : null;
  const isOfferEnded = Boolean(countdown?.expired);

  const handlePrimaryCta = async () => {
    if (user) {
      const pending = consumePendingRedirect();
      if (pending) {
        onNavigate(pending);
        return;
      }
      if (alreadyEnrolled) {
        onNavigate(ROUTE_PATHS.MY_COURSES);
      } else {
        onNavigate(getEnrollPath(FREE_AI_CERT_COURSE_ID));
      }
      return;
    }

    const signedInUser = await signInWithGoogle();
    if (signedInUser) {
      const pending = consumePendingRedirect();
      onNavigate(pending || getEnrollPath(FREE_AI_CERT_COURSE_ID));
    }
  };

  const learnerPreviewName = user?.displayName?.trim() || 'Your Name Here';

  return (
    <div className="bg-[#0e0f13] text-[#f3f4f6]">
      {/* Hero Section */}
      <section className="relative pt-28 pb-16 sm:pt-32 sm:pb-20 md:pt-36 md:pb-24 bg-gradient-to-br from-[#0a0b0d] via-[#0e0f13] to-[#151821] border-b border-[#1f222b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Title, Value Prop, CTA */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Self-Paced Online Certification · Xenosis IT Solutions</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight leading-[1.15] text-balance">
                {course.title}
              </h1>

              <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
                {course.description}
              </p>

              {/* Redirect context notice if visitor came from a protected route */}
              {!user && pendingRedirect && (
                <div
                  role="status"
                  className="p-3.5 rounded-lg bg-[#14161e] border border-[#ea1d24]/50 text-xs sm:text-sm text-neutral-200 flex items-center gap-2.5 max-w-xl"
                >
                  <ShieldCheck className="w-4 h-4 text-[#ea1d24] shrink-0" aria-hidden="true" />
                  <span>
                    Sign in with Google below and we&apos;ll take you straight back to{' '}
                    <span className="font-mono text-white">{pendingRedirect}</span>.
                  </span>
                </div>
              )}

              {/* Primary CTA Block */}
              <div className="pt-1 space-y-3">
                <div className="flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={handlePrimaryCta}
                    disabled={signingIn || authLoading}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] disabled:opacity-65 disabled:cursor-not-allowed rounded-lg transition-colors shadow-sm subtle-lift cursor-pointer"
                  >
                    {signingIn || authLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>{signingIn ? 'Signing in with Google…' : 'Checking session…'}</span>
                      </>
                    ) : user ? (
                      <>
                        <span>{alreadyEnrolled ? 'Go to My Courses' : 'Enroll Now'}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        <span className="w-5 h-5 rounded bg-white flex items-center justify-center shrink-0">
                          <GoogleMark />
                        </span>
                        <span>Sign in with Google &amp; Enroll</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </>
                    )}
                  </button>

                  {user && !alreadyEnrolled && (
                    <button
                      type="button"
                      onClick={() => onNavigate(ROUTE_PATHS.MY_COURSES)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-medium text-neutral-200 hover:text-white bg-[#191b22] hover:bg-[#232630] border border-[#2b2f3d] rounded-lg transition-colors subtle-lift cursor-pointer"
                    >
                      <span>My Courses</span>
                    </button>
                  )}
                </div>

                {!user && (
                  <p className="text-xs text-neutral-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#ea1d24] shrink-0" aria-hidden="true" />
                    <span>Quick Google sign-in – takes just 10 seconds</span>
                  </p>
                )}
              </div>

              {/* Quick Trust Facts */}
              <div className="pt-4 border-t border-[#1f222b] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-neutral-400">
                <span className="inline-flex items-center gap-1.5 text-neutral-200 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-[#ea1d24]" aria-hidden="true" />
                  {course.totalModules} Self-Paced Modules
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#ea1d24]" aria-hidden="true" />
                  ~{course.estimatedHours} Hours Total
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#ea1d24]" aria-hidden="true" />
                  Verified PDF Certificate + QR
                </span>
              </div>
            </div>

            {/* Right Column: Price & Limited-Time Offer Card (Backed by Firestore offerEndsAt) */}
            <div className="lg:col-span-5">
              <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-6 sm:p-7 shadow-xl space-y-5">
                {/* Offer Status Badge Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#232733]">
                  <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    Certification Fee
                  </span>

                  {offerLoadStatus === 'loading' ? (
                    <span className="h-6 w-32 rounded-md bg-[#1f2330] animate-pulse" aria-hidden="true" />
                  ) : isOfferEnded ? (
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

                {/* Strikethrough ₹999 -> FREE Price Block */}
                <div className="flex items-baseline gap-3.5">
                  <span className="text-2xl sm:text-3xl font-semibold text-neutral-500 line-through decoration-[#ea1d24] decoration-2">
                    ₹{course.price}
                  </span>
                  {isOfferEnded ? (
                    <span className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                      ₹{course.price}
                    </span>
                  ) : (
                    <span className="text-3xl sm:text-4xl font-bold text-emerald-400 tracking-tight">
                      {course.offerPrice === 0 ? 'FREE' : `₹${course.offerPrice}`}
                    </span>
                  )}
                  {!isOfferEnded && (
                    <span className="text-xs font-medium text-neutral-400">100% waived</span>
                  )}
                </div>

                {/* Live Firestore Countdown / End Date / Empty / Error States */}
                {offerLoadStatus === 'loading' && (
                  <div className="p-4 rounded-xl bg-[#101218] border border-[#232733] space-y-2.5" role="status">
                    <div className="h-3.5 w-36 bg-[#1f2330] rounded animate-pulse" />
                    <div className="grid grid-cols-4 gap-2">
                      {[0, 1, 2, 3].map((idx) => (
                        <div key={idx} className="h-12 bg-[#1a1d27] rounded-lg animate-pulse" />
                      ))}
                    </div>
                  </div>
                )}

                {offerLoadStatus === 'error' && (
                  <div
                    role="alert"
                    className="p-4 rounded-xl bg-[#1c1317] border border-[#ea1d24]/40 space-y-2.5 text-xs text-neutral-200"
                  >
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-[#ea1d24] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        Could not load the live offer schedule from Firestore right now. Check your connection or
                        try again.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void loadCourseOffer()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#191c25] hover:bg-[#232733] border border-[#2d3242] text-xs font-medium text-white transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Retry</span>
                    </button>
                  </div>
                )}

                {offerLoadStatus === 'empty' && (
                  <div className="p-4 rounded-xl bg-[#101218] border border-[#232733] text-xs text-neutral-300 space-y-1">
                    <p className="font-semibold text-white">Limited-time free enrollment open</p>
                    <p className="text-neutral-400 leading-relaxed">
                      Offer end date will appear automatically once{' '}
                      <code className="text-neutral-200 font-mono">courses/free-ai-certification</code> is seeded in
                      Firestore.
                    </p>
                  </div>
                )}

                {offerLoadStatus === 'loaded' && !course.offerEndsAt && (
                  <div className="p-4 rounded-xl bg-[#101218] border border-[#232733] text-xs text-neutral-300">
                    Limited-time free enrollment is currently active. Add an{' '}
                    <code className="font-mono text-neutral-200">offerEndsAt</code> timestamp in Firestore to display
                    a live countdown.
                  </div>
                )}

                {offerLoadStatus === 'loaded' && course.offerEndsAt && countdown && !countdown.expired && (
                  <div className="p-4 rounded-xl bg-[#101218] border border-[#232733] space-y-3">
                    <div className="flex items-center justify-between text-xs text-neutral-400">
                      <span>Free offer ends in</span>
                      <span className="font-mono text-neutral-300">{formatOfferDate(course.offerEndsAt)}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-center" aria-label="Offer countdown timer">
                      {[
                        { label: 'Days', value: countdown.days },
                        { label: 'Hrs', value: countdown.hours },
                        { label: 'Min', value: countdown.minutes },
                        { label: 'Sec', value: countdown.seconds },
                      ].map((unit) => (
                        <div
                          key={unit.label}
                          className="py-2 px-1 rounded-lg bg-[#161922] border border-[#262a37]"
                        >
                          <div className="text-lg sm:text-xl font-bold font-mono text-white tabular-nums">
                            {String(unit.value).padStart(2, '0')}
                          </div>
                          <div className="text-[10px] uppercase tracking-wider text-neutral-400">{unit.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {offerLoadStatus === 'loaded' && course.offerEndsAt && isOfferEnded && (
                  <div className="p-4 rounded-xl bg-[#101218] border border-[#2c3040] text-xs text-neutral-300 space-y-1">
                    <p className="font-semibold text-white">Offer ended</p>
                    <p className="text-neutral-400 leading-relaxed">
                      The promotional free window closed on{' '}
                      <span className="font-mono text-neutral-200">{formatOfferDate(course.offerEndsAt)}</span>.
                      Already-enrolled learners keep full access in My Courses.
                    </p>
                  </div>
                )}

                {/* What's Included List */}
                <ul className="space-y-2.5 text-xs sm:text-sm text-neutral-300 pt-1">
                  {[
                    'Full access to all self-paced learning modules',
                    'Module quizzes with instant feedback & unlimited retries',
                    'Official Xenosis IT Solutions PDF certificate with QR verification',
                    'One-click Add to LinkedIn profile support',
                  ].map((perk) => (
                    <li key={perk} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#ea1d24] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: What You'll Learn */}
      <section id="what-youll-learn" className="py-16 sm:py-20 md:py-24 bg-[#0e0f13] border-b border-[#1f222b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">Curriculum Preview</div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight">
              What you&apos;ll learn
            </h2>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              Structured, practical modules built by working Xenosis engineers. Complete each module and pass its
              quiz to unlock the next stage.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {modules.map((mod) => (
              <article
                key={mod.id}
                className="bg-[#14161e] border border-[#232733] rounded-xl p-6 flex flex-col justify-between hover:border-[#383d4f] transition-colors subtle-lift"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1a1d27] border border-[#2b3040] text-xs font-mono text-[#ea1d24]">
                      <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                      Module {String(mod.order).padStart(2, '0')}
                    </span>
                    <span className="text-xs font-mono text-neutral-400">{mod.duration}</span>
                  </div>

                  <h3 className="text-lg font-bold text-white leading-snug">{mod.title}</h3>
                  <p className="text-sm text-neutral-300 leading-relaxed">{mod.summary}</p>
                </div>

                {mod.topics.length > 0 && (
                  <ul className="mt-5 pt-4 border-t border-[#232733] space-y-2">
                    {mod.topics.map((topic) => (
                      <li key={topic} className="flex items-start gap-2 text-xs text-neutral-300 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#ea1d24] shrink-0 mt-1.5" aria-hidden="true" />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: How It Works (4 Steps) */}
      <section id="how-it-works" className="py-16 sm:py-20 md:py-24 bg-[#13151a] border-b border-[#1f222b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">Simple 4-Step Journey</div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight">How it works</h2>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              Go from quick Google sign-in to a publicly verifiable AI certificate at your own pace.
            </p>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <li
                key={item.step}
                className="bg-[#14161e] border border-[#232733] rounded-xl p-6 space-y-3 hover:border-[#383d4f] transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold font-mono text-[#ea1d24]">{item.step}</span>
                  <BookOpen className="w-4 h-4 text-neutral-500" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-white">{item.title}</h3>
                <p className="text-sm text-neutral-300 leading-relaxed">{item.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Section 3: Certificate Preview */}
      <section id="certificate-preview" className="py-16 sm:py-20 md:py-24 bg-[#0e0f13] border-b border-[#1f222b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
                Verified Credential
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight">
                Earn a verifiable AI certificate you can share anywhere
              </h2>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                Upon passing every module test, your personalized PDF certificate is issued automatically with a
                unique certificate ID and QR verification link on xenosis.in.
              </p>
              <ul className="space-y-3 text-sm text-neutral-300">
                {[
                  'Printable high-resolution PDF with your chosen full name',
                  'Public verification URL (/verify/XEN-AI-2026-XXXXXX) & QR code',
                  'Ready for LinkedIn Licenses & Certifications',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#ea1d24] shrink-0 mt-1" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Certificate Visual Preview Mockup */}
            <div className="lg:col-span-7">
              <div className="bg-[#14161e] border border-[#2a2e3d] rounded-2xl p-3 sm:p-4 shadow-2xl">
                <div className="relative rounded-xl bg-gradient-to-br from-[#0d0f15] via-[#131620] to-[#0b0d12] border border-[#262a37] p-6 sm:p-10 space-y-6 overflow-hidden">
                  {/* Top Red Accent Rule */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-[#ea1d24]" aria-hidden="true" />

                  {/* Header Row */}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <img
                        src="/assets/aistudio/logo_f53aa2a1.png"
                        alt="Xenosis IT Solutions"
                        width={36}
                        height={36}
                        className="w-9 h-9 object-contain rounded"
                      />
                      <div className="flex items-baseline gap-1 text-sm sm:text-base tracking-tight">
                        <span className="font-bold text-[#ea1d24]">XENOSIS</span>
                        <span className="font-semibold text-white">IT SOLUTIONS</span>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono uppercase tracking-widest text-neutral-400">
                      Certificate of Completion
                    </span>
                  </div>

                  {/* Body */}
                  <div className="py-4 border-y border-[#232733] space-y-2.5">
                    <p className="text-xs uppercase tracking-widest text-neutral-400">This certifies that</p>
                    <p className="text-2xl sm:text-3xl font-bold text-white tracking-tight break-words">
                      {learnerPreviewName}
                    </p>
                    <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-xl">
                      has successfully completed all self-paced modules and passed the official assessments for{' '}
                      <span className="text-white font-semibold">{course.title}</span>.
                    </p>
                  </div>

                  {/* Footer / Verification Row */}
                  <div className="flex flex-wrap items-end justify-between gap-4 pt-1">
                    <div className="space-y-1">
                      <div className="w-32 h-px bg-neutral-600" aria-hidden="true" />
                      <p className="text-xs font-semibold text-white">Xenosis Engineering Board</p>
                      <p className="text-[11px] text-neutral-400">MSME Registered • Udyam Verified</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-[10px] uppercase tracking-wider text-neutral-400">Certificate ID</p>
                        <p className="text-xs font-mono text-white">XEN-AI-2026-XXXXXX</p>
                      </div>
                      <div
                        className="w-11 h-11 rounded-lg bg-[#1a1d27] border border-[#2c3142] flex items-center justify-center text-neutral-200"
                        aria-label="Sample verification QR code"
                      >
                        <QrCode className="w-6 h-6" aria-hidden="true" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: FAQ */}
      <section id="certification-faq" className="py-16 sm:py-20 md:py-24 bg-[#13151a] border-b border-[#1f222b]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">Questions Answered</div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {CERTIFICATION_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.question}
                  className="bg-[#14161e] border border-[#232733] rounded-xl overflow-hidden transition-colors hover:border-[#34394a]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 sm:px-6 py-4 sm:py-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-semibold text-white">{faq.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-neutral-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#ea1d24]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 text-sm text-neutral-300 leading-relaxed border-t border-[#232733]/70 pt-3.5">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom CTA Banner */}
          <div className="mt-12 p-6 sm:p-8 rounded-2xl bg-[#14161e] border border-[#262a37] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <h3 className="text-lg sm:text-xl font-bold text-white">Ready to start your AI certification?</h3>
              <p className="text-xs sm:text-sm text-neutral-300">
                {user
                  ? 'You are signed in and ready to enroll.'
                  : 'Quick Google sign-in – takes just 10 seconds.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handlePrimaryCta}
              disabled={signingIn || authLoading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] disabled:opacity-65 rounded-lg transition-colors whitespace-nowrap shrink-0 subtle-lift cursor-pointer"
            >
              <span>
                {user ? (alreadyEnrolled ? 'Go to My Courses' : 'Enroll Now') : 'Sign in with Google & Enroll'}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
