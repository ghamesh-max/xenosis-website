import React, { useEffect, useState, useCallback, useRef } from 'react';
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
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Layers,
  Loader2,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { CourseSectionTabs, CourseTabItem } from './CourseSectionTabs';
import { LightTrails } from './LightTrails';
import { db, OperationType, buildFirestoreErrorInfo } from '../lib/firebase';
import { findUserCourseEnrollment } from '../lib/enrollmentQuery';
import { isCourseAdminEmail, seedFreeAiCertificationCourse } from '../lib/seedCertificationCourse';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ROUTE_PATHS, getCoursePath, getEnrollPath } from '../utils/router';
import { trackEvent } from '../utils/analytics';
import {
  FREE_AI_CERT_COURSE_ID,
  DEFAULT_CERTIFICATION_COURSE,
  PLACEHOLDER_CERTIFICATION_MODULES,
  HOW_IT_WORKS_STEPS,
  CERTIFICATION_FAQS,
  CertificationModulePreview,
} from '../data/certificationData';

interface FreeAiCertificatePageProps {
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

const COURSE_TABS: readonly CourseTabItem[] = [
  { id: 'about', label: 'About' },
  { id: 'objectives', label: 'Objectives' },
  { id: 'topics', label: 'Topics' },
  { id: 'outline', label: 'Outline' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'faq', label: 'FAQ' },
] as const;

const COURSE_OBJECTIVES = [
  'Express how AI is transforming society.',
  'Explain terminology and concepts related to AI.',
  'Describe the emergence of Generative AI applications and their content creation capabilities.',
  'Describe the concepts of AI agents, physical AI, and AI factories, and describe how these technologies work together.',
  'Detail the evolution of GPU computing and its contribution to the AI revolution.',
  'Try a GenAI application yourself!',
] as const;

const COURSE_OUTLINE = [
  'Introduction to AI',
  'AI Transformation Across Industries: healthcare, financial services, and autonomous vehicles.',
  'The evolution of AI to machine learning, deep learning, and generative AI.',
  'Generative AI and its underlying technology; LLMs, image generation.',
  'Beyond generative AI: Agentic AI, physical AI, and AI factories.',
  'History of GPUs, their architecture, the differences between CPUs and GPUs, and GPU server systems.',
] as const;

function parseOfferTimestamp(raw: unknown): Date | null {
  if (!raw) return null;
  if (raw instanceof Timestamp) return raw.toDate();
  if (
    typeof raw === 'object' &&
    raw !== null &&
    'toDate' in raw &&
    typeof (raw as { toDate: () => Date }).toDate === 'function'
  ) {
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

export const FreeAiCertificatePage: React.FC<FreeAiCertificatePageProps> = ({ onNavigate }) => {
  const { user, loading: authLoading, signingIn, pendingRedirect, consumePendingRedirect, signInWithGoogle } =
    useAuth();
  const { showToast } = useToast();
  const adminSeedAttemptedRef = useRef<boolean>(false);

  const [headerHeight, setHeaderHeight] = useState<number>(80);
  const [tabBarHeight, setTabBarHeight] = useState<number>(56);
  const [activeTabId, setActiveTabId] = useState<string>(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const hashId = window.location.hash.slice(1);
      if (COURSE_TABS.some((tab) => tab.id === hashId)) {
        return hashId;
      }
    }
    return 'about';
  });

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

  // Prevents scroll-spy from flickering through intermediate sections during programmatic smooth-scroll
  const scrollLockRef = useRef<{ targetId: string | null; timer: number | null }>({
    targetId: null,
    timer: null,
  });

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
        title:
          typeof data.title === 'string' && data.title.trim()
            ? data.title.trim()
            : DEFAULT_CERTIFICATION_COURSE.title,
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
    } catch (error) {
      console.error('Firestore Error: ', JSON.stringify(buildFirestoreErrorInfo(error, OperationType.GET, coursePath)));
      setOfferLoadStatus('error');
    }
  }, []);

  useEffect(() => {
    void loadCourseOffer();
  }, [loadCourseOffer]);

  // Automatically seed courses/free-ai-certification + 3 starter modules once when signed in as course admin
  useEffect(() => {
    if (authLoading || !user || offerLoadStatus !== 'empty') return;
    if (!isCourseAdminEmail(user.email) || adminSeedAttemptedRef.current) return;

    adminSeedAttemptedRef.current = true;
    let cancelled = false;

    const runAdminSeed = async () => {
      const result = await seedFreeAiCertificationCourse();
      if (cancelled) return;

      if (result.createdCourse || result.createdModules) {
        showToast({
          type: 'success',
          title: 'Course initialized in Firestore',
          message: 'Created free-ai-certification and 3 starter modules in your database.',
        });
      }
      if (result.seeded) {
        void loadCourseOffer();
      }
    };

    void runAdminSeed();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, offerLoadStatus, loadCourseOffer, showToast]);

  // Once an enrolled learner is signed in, hydrate live modules from Firestore
  useEffect(() => {
    if (!alreadyEnrolled) return;
    let cancelled = false;
    const loadEnrolledModules = async () => {
      try {
        const modulesQuery = query(
          collection(db, 'courses', FREE_AI_CERT_COURSE_ID, 'modules'),
          orderBy('order', 'asc')
        );
        const modSnap = await getDocs(modulesQuery);
        if (!cancelled && !modSnap.empty) {
          const loadedModules: CertificationModulePreview[] = modSnap.docs.map((docItem, idx) => {
            const m = docItem.data();
            const fallback = PLACEHOLDER_CERTIFICATION_MODULES[idx];
            return {
              id: docItem.id,
              order: typeof m.order === 'number' ? m.order : idx + 1,
              title:
                typeof m.title === 'string' && m.title.trim()
                  ? m.title.trim()
                  : fallback?.title || `Module ${idx + 1}`,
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
        // Keep curated syllabus if modules aren't available yet
      }
    };
    void loadEnrolledModules();
    return () => {
      cancelled = true;
    };
  }, [alreadyEnrolled]);

  // Check whether signed-in user already has an enrollment record
  useEffect(() => {
    if (authLoading || !user) {
      setAlreadyEnrolled(false);
      return;
    }

    let cancelled = false;
    const enrollmentPath = `enrollments?uid=${user.uid}&courseId=${FREE_AI_CERT_COURSE_ID}`;
    const checkEnrollment = async () => {
      try {
        const existing = await findUserCourseEnrollment(user.uid, FREE_AI_CERT_COURSE_ID);
        if (!cancelled) {
          setAlreadyEnrolled(Boolean(existing));
        }
      } catch (error) {
        console.error(
          'Firestore Error: ',
          JSON.stringify(buildFirestoreErrorInfo(error, OperationType.LIST, enrollmentPath))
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

  // Dynamically measure the existing fixed site header bar so the sticky tab bar sits flush below it
  useEffect(() => {
    const siteHeader = document.querySelector('body header');
    if (!siteHeader) return;
    const topBar = (siteHeader.firstElementChild as HTMLElement | null) ?? siteHeader;

    const measureHeader = () => {
      const barRect = topBar.getBoundingClientRect();
      const borderBottom = parseFloat(window.getComputedStyle(siteHeader).borderBottomWidth) || 0;
      const measured = Math.round(barRect.height + borderBottom);
      if (measured > 0) {
        setHeaderHeight(measured);
      }
    };

    measureHeader();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measureHeader);
      observer.observe(topBar);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', measureHeader, { passive: true });
    return () => window.removeEventListener('resize', measureHeader);
  }, []);

  // Scroll-spy via IntersectionObserver + bottom-of-page guard for short final sections
  useEffect(() => {
    const sectionElements = COURSE_TABS.map((tab) => document.getElementById(tab.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sectionElements.length === 0) return;

    const stickyOffset = headerHeight + tabBarHeight;
    const intersectingMap = new Map<string, IntersectionObserverEntry>();

    const resolveActiveSection = () => {
      if (scrollLockRef.current.targetId) return;

      // If user has reached the very bottom of the page, highlight the last tab
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      if (nearBottom) {
        setActiveTabId(COURSE_TABS[COURSE_TABS.length - 1].id);
        return;
      }

      // Prefer the first intersecting section in document order
      for (const tab of COURSE_TABS) {
        const entry = intersectingMap.get(tab.id);
        if (entry && entry.isIntersecting) {
          setActiveTabId(tab.id);
          return;
        }
      }

      // Fallback: pick the last section whose top has passed the sticky offset line
      let currentId = COURSE_TABS[0].id;
      for (const el of sectionElements) {
        if (el.getBoundingClientRect().top <= stickyOffset + 24) {
          currentId = el.id;
        }
      }
      setActiveTabId(currentId);
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            intersectingMap.set(entry.target.id, entry);
          }
          resolveActiveSection();
        },
        {
          rootMargin: `-${stickyOffset + 12}px 0px -55% 0px`,
          threshold: [0, 0.1, 0.25],
        }
      );

      for (const el of sectionElements) {
        observer.observe(el);
      }
    }

    const handleScroll = () => {
      resolveActiveSection();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [headerHeight, tabBarHeight]);

  // Clean up any pending scroll-lock timer on unmount
  useEffect(() => {
    return () => {
      if (scrollLockRef.current.timer !== null) {
        window.clearTimeout(scrollLockRef.current.timer);
      }
    };
  }, []);

  const handleSelectTab = useCallback(
    (id: string) => {
      const target = document.getElementById(id);
      if (!target) return;

      setActiveTabId(id);

      const prefersReducedMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (scrollLockRef.current.timer !== null) {
        window.clearTimeout(scrollLockRef.current.timer);
      }

      if (!prefersReducedMotion) {
        scrollLockRef.current.targetId = id;
        scrollLockRef.current.timer = window.setTimeout(() => {
          scrollLockRef.current.targetId = null;
          scrollLockRef.current.timer = null;
        }, 700);
      }

      const totalOffset = headerHeight + tabBarHeight;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - totalOffset;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });

      if (typeof window !== 'undefined' && window.history.replaceState) {
        window.history.replaceState(null, '', `${window.location.pathname}#${id}`);
      }
    },
    [headerHeight, tabBarHeight]
  );

  const countdown = course.offerEndsAt ? computeCountdown(course.offerEndsAt, nowMs) : null;
  const isOfferEnded = Boolean(countdown?.expired);

  const handlePrimaryCta = useCallback(async () => {
    if (user) {
      const pending = consumePendingRedirect();
      if (pending) {
        onNavigate(pending);
        return;
      }
      if (alreadyEnrolled) {
        onNavigate(getCoursePath(FREE_AI_CERT_COURSE_ID));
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
  }, [user, alreadyEnrolled, consumePendingRedirect, onNavigate, signInWithGoogle]);

  const stickyEnrollLabel = signingIn
    ? 'Signing in…'
    : authLoading
      ? 'Loading…'
      : user
        ? alreadyEnrolled
          ? 'Continue Learning'
          : 'Enroll Now'
        : 'Sign in & Enroll';

  const learnerPreviewName = user?.displayName?.trim() || 'Your Name Here';
  const sectionScrollMargin = `${headerHeight + tabBarHeight}px`;

  return (
    <div
      className="bg-[#0e0f13] text-[#f3f4f6]"
      style={
        {
          '--course-header-height': `${headerHeight}px`,
          '--course-tabbar-height': `${tabBarHeight}px`,
        } as React.CSSProperties
      }
    >
      {/* Hero Section (scrolls away normally) */}
      <section
        style={{ paddingTop: `${headerHeight}px` }}
        className="relative overflow-hidden bg-[#0a0b0d] border-b border-[#1f222b]"
      >
        <LightTrails />

        {/* Background Hero Banner Image */}
        <div className="absolute inset-0 pointer-events-none">
          <img
            src="/assets/aistudio/image_f71418e2.png"
            alt="Learner exploring Generative AI and modern AI workflows on a laptop"
            width={1945}
            height={808}
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            className="w-full h-full object-cover object-[75%_center] sm:object-[72%_center] lg:object-right"
          />
        </div>

        {/* Left & Bottom Gradient Overlays for Text Contrast */}
        <div
          className="absolute inset-0 pointer-events-none md:hidden bg-[linear-gradient(to_right,rgba(10,11,13,0.92)_0%,rgba(10,11,13,0.78)_60%,rgba(10,11,13,0.55)_100%)]"
          aria-hidden="true"
        />
        <div
          className="hidden md:block absolute inset-0 pointer-events-none bg-[linear-gradient(to_right,rgba(10,11,13,0.88)_0%,rgba(10,11,13,0.68)_42%,rgba(10,11,13,0.34)_72%,rgba(10,11,13,0.52)_100%)]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 pointer-events-none bg-[linear-gradient(to_top,rgba(14,15,19,0.85)_0%,transparent_48%)]"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 md:py-22 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Course Title, Value Prop, Google Sign-in & Enroll CTA */}
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#ea1d24] drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                Self-Paced Course
              </p>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight leading-[1.15] text-balance drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)]">
                AI for All: From Basics to GenAI Practice
              </h1>

              <p className="text-sm sm:text-base md:text-lg text-neutral-200 leading-relaxed max-w-2xl drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]">
                {course.description}
              </p>

              {/* Redirect context notice if visitor came from a protected route */}
              {!user && pendingRedirect && (
                <div
                  role="status"
                  className="p-3.5 rounded-lg bg-[#14161e]/95 backdrop-blur-sm border border-[#ea1d24]/50 text-xs sm:text-sm text-neutral-200 flex items-center gap-2.5 max-w-xl"
                >
                  <ShieldCheck className="w-4 h-4 text-[#ea1d24] shrink-0" aria-hidden="true" />
                  <span>
                    Sign in with Google below and we&apos;ll take you straight back to{' '}
                    <span className="font-mono text-white">{pendingRedirect}</span>.
                  </span>
                </div>
              )}

              {/* Primary CTA Block */}
              <div className="pt-2 space-y-2.5">
                <div className="flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => void handlePrimaryCta()}
                    disabled={signingIn || authLoading}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] disabled:opacity-65 disabled:cursor-not-allowed rounded-lg transition-colors shadow-md subtle-lift cursor-pointer"
                  >
                    {signingIn || authLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>{signingIn ? 'Signing in with Google…' : 'Checking session…'}</span>
                      </>
                    ) : user ? (
                      <>
                        <span>{alreadyEnrolled ? 'Continue Learning' : 'Enroll Now'}</span>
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

                  {user && (
                    <button
                      type="button"
                      onClick={() => onNavigate(ROUTE_PATHS.MY_COURSES)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-medium text-neutral-100 hover:text-white bg-[#191b22]/90 hover:bg-[#232630] border border-[#2f3445] rounded-lg transition-colors subtle-lift cursor-pointer"
                    >
                      <span>My Courses</span>
                    </button>
                  )}
                </div>

                {!user && (
                  <p className="text-xs text-neutral-300 flex items-center gap-1.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                    <Clock className="w-3.5 h-3.5 text-[#ea1d24] shrink-0" aria-hidden="true" />
                    <span>Quick Google sign-in – takes just 10 seconds</span>
                  </p>
                )}
              </div>

              {/* Quick Trust Facts */}
              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-neutral-200">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-[#ea1d24]" aria-hidden="true" />
                  3 hours 19 minutes · Self-paced
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#ea1d24]" aria-hidden="true" />
                  Verified PDF Certificate + QR
                </span>
              </div>
            </div>

            {/* Right Column: Price & Limited-Time Offer Card (Backed by Firestore offerEndsAt) */}
            <div className="lg:col-span-5">
              <div className="bg-[#14161e]/92 backdrop-blur-md border border-[#2a2f3e] rounded-2xl p-6 sm:p-7 shadow-2xl space-y-5">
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
                        Could not load the live offer schedule right now. Check your connection or try again.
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
                      Enroll now for free before the promotional window closes.
                    </p>
                  </div>
                )}

                {offerLoadStatus === 'loaded' && !course.offerEndsAt && (
                  <div className="p-4 rounded-xl bg-[#101218] border border-[#232733] text-xs text-neutral-300">
                    Limited-time free enrollment is currently active. Enroll today to lock in full free access.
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
                <ul className="space-y-2 text-xs sm:text-sm text-neutral-300 pt-1">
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

      {/* Sticky Section Navigation Tab Bar */}
      <CourseSectionTabs
        tabs={COURSE_TABS}
        activeTabId={activeTabId}
        headerHeight={headerHeight}
        onSelectTab={handleSelectTab}
        onEnroll={() => void handlePrimaryCta()}
        enrollLabel={stickyEnrollLabel}
        enrollDisabled={signingIn || authLoading}
        onHeightChange={setTabBarHeight}
      />

      {/* Section 1: About */}
      <section
        id="about"
        style={{ scrollMarginTop: sectionScrollMargin }}
        className="py-16 sm:py-20 bg-[#0e0f13] border-b border-[#1f222b]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,65fr)_minmax(0,30fr)] gap-10 lg:gap-12 items-start justify-between">
            {/* Left ~65%: About this Course */}
            <div className="space-y-5">
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                About this Course
              </h2>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                Artificial Intelligence, or AI, is transforming society in many ways. From speech recognition to
                self-driving cars, to the immense possibilities offered by generative AI. AI technology provides
                enterprises with the compute power, tools, and algorithms their teams need to do their life&apos;s work.
              </p>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                This introductory course provides invaluable insights into the evolving landscape of AI. Whether
                you&apos;re a seasoned professional or just beginning your journey into AI, this course is essential for
                staying ahead in today&apos;s rapidly evolving technological landscape.
              </p>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                <strong className="font-semibold text-white">Completion Criteria</strong>: To receive your digital
                course completion certificate, you must complete all course modules and achieve a passing score on the
                completion quiz. Your certificate will be issued automatically upon successful completion.
              </p>
            </div>

            {/* Right ~30%: Course Details Card */}
            <aside
              aria-label="Course Details"
              className="bg-[#14161e] border border-[#232733] rounded-xl p-6 sm:p-7 shadow-lg"
            >
              <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight pb-4 mb-5 border-b border-[#232733]">
                Course Details
              </h3>
              <dl className="space-y-3.5 text-sm">
                <div className="flex flex-wrap gap-x-2 gap-y-0.5 leading-relaxed">
                  <dt className="font-semibold text-white">Duration:</dt>
                  <dd className="font-normal text-neutral-300">3 hours 19 minutes</dd>
                </div>
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 leading-relaxed">
                  <dt className="font-semibold text-white">Price:</dt>
                  <dd className="font-normal text-neutral-300 inline-flex items-baseline gap-2">
                    <span className="line-through text-neutral-500 decoration-[#ea1d24]">₹{course.price}</span>
                    {isOfferEnded ? (
                      <span className="font-semibold text-white">₹{course.price} (Offer ended)</span>
                    ) : (
                      <span className="font-semibold text-emerald-400">Free</span>
                    )}
                  </dd>
                </div>
                <div className="flex flex-wrap gap-x-2 gap-y-0.5 leading-relaxed">
                  <dt className="font-semibold text-white">Level:</dt>
                  <dd className="font-normal text-neutral-300">Beginner</dd>
                </div>
                <div className="flex flex-wrap gap-x-2 gap-y-0.5 leading-relaxed">
                  <dt className="font-semibold text-white">Target Audience:</dt>
                  <dd className="font-normal text-neutral-300">Everyone</dd>
                </div>
                <div className="flex flex-wrap gap-x-2 gap-y-0.5 leading-relaxed">
                  <dt className="font-semibold text-white">Language:</dt>
                  <dd className="font-normal text-neutral-300">English</dd>
                </div>
                <div className="flex flex-wrap gap-x-2 gap-y-0.5 leading-relaxed">
                  <dt className="font-semibold text-white">Technologies:</dt>
                  <dd className="font-normal text-neutral-300">AI and Data Science</dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>
      </section>

      {/* Section 2: Objectives */}
      <section
        id="objectives"
        style={{ scrollMarginTop: sectionScrollMargin }}
        className="py-16 sm:py-20 bg-[#13151a] border-b border-[#1f222b]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Objectives</h2>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              By the end of this course, participants will be able to:
            </p>
            <ul className="space-y-3.5 pt-1">
              {COURSE_OBJECTIVES.map((objective) => (
                <li
                  key={objective}
                  className="flex items-start gap-2.5 text-sm sm:text-base text-neutral-300 leading-relaxed"
                >
                  <ChevronRight
                    className="w-4 h-4 text-[#ea1d24] shrink-0 mt-1 stroke-[2.5]"
                    aria-hidden="true"
                  />
                  <span>{objective}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Section 3: Topics Covered */}
      <section
        id="topics"
        style={{ scrollMarginTop: sectionScrollMargin }}
        className="py-16 sm:py-20 bg-[#0e0f13] border-b border-[#1f222b]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Topics Covered</h2>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              We begin with an introduction to AI, covering basic concepts and principles. Next, we cover Generative AI
              (GenAI) and the next frontiers in AI, where you will learn about AI Agents, which are autonomous systems
              capable of complex reasoning and decision-making; physical AI, where intelligent systems interact with the
              physical world, such as in robotics; and AI factories, the scalable infrastructure making it all possible.
            </p>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              We end the course by exploring graphical processing units (GPUs) and their crucial role in transitioning
              AI from concept to reality. The course includes a video demo where you&apos;ll see GenAI in action by
              looking at one of its most exciting applications, image generation.
            </p>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              By the end of the course, you&apos;ll be able to understand basic AI concepts, explore GenAI capabilities
              like image generation, and gain a basic understanding of cutting-edge AI applications including AI agents,
              physical AI, and AI factories.
            </p>
          </div>
        </div>
      </section>

      {/* Section 4: Prerequisites, Outline & Module Breakdown */}
      <section
        id="outline"
        style={{ scrollMarginTop: sectionScrollMargin }}
        className="py-16 sm:py-20 bg-[#13151a] border-b border-[#1f222b]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="max-w-4xl space-y-12">
            {/* Course Prerequisites */}
            <div className="space-y-4">
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Course Prerequisites
              </h2>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                No prior experience is required. This course is designed for complete beginners, so you do not need any
                background in programming, mathematics, or data science. All you need is curiosity, a laptop or
                smartphone with a stable internet connection, and about 3 to 4 hours to complete the modules and the
                final quiz.
              </p>
            </div>

            {/* Course Outline */}
            <div className="space-y-5">
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Course Outline</h2>
              <ul className="space-y-3.5">
                {COURSE_OUTLINE.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm sm:text-base text-neutral-300 leading-relaxed"
                  >
                    <ChevronRight
                      className="w-4 h-4 text-[#ea1d24] shrink-0 mt-1 stroke-[2.5]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Structured Self-Paced Modules Preview */}
          <div className="pt-10 border-t border-[#232733] space-y-6">
            <div className="max-w-3xl space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
                What You&apos;ll Learn · Module Path
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Self-paced modules with comprehension quizzes
              </h3>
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

                    <h4 className="text-lg font-bold text-white leading-snug">{mod.title}</h4>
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
        </div>
      </section>

      {/* Section 5: How It Works & Certificate Preview */}
      <section
        id="how-it-works"
        style={{ scrollMarginTop: sectionScrollMargin }}
        className="py-16 sm:py-20 bg-[#0e0f13] border-b border-[#1f222b]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          {/* 4-Step Journey */}
          <div>
            <div className="max-w-3xl mb-10 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
                Simple 4-Step Journey
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">How it works</h2>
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

          {/* Certificate Visual Preview */}
          <div className="pt-12 border-t border-[#1f222b] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
                Verified Credential
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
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

            <div className="lg:col-span-7">
              <div className="bg-[#14161e] border border-[#2a2e3d] rounded-2xl p-3 sm:p-4 shadow-2xl">
                <div className="relative rounded-xl bg-gradient-to-br from-[#0d0f15] via-[#131620] to-[#0b0d12] border border-[#262a37] p-6 sm:p-10 space-y-6 overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-[#ea1d24]" aria-hidden="true" />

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

                  <div className="py-4 border-y border-[#232733] space-y-2.5">
                    <p className="text-xs uppercase tracking-widest text-neutral-400">This certifies that</p>
                    <p className="text-2xl sm:text-3xl font-bold text-white tracking-tight break-words">
                      {learnerPreviewName}
                    </p>
                    <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-xl">
                      has successfully completed all self-paced modules and passed the official assessments for{' '}
                      <span className="text-white font-semibold">
                        AI for All: From Basics to GenAI Practice
                      </span>
                      .
                    </p>
                  </div>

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

      {/* Section 6: Frequently Asked Questions & Bottom CTA */}
      <section
        id="faq"
        style={{ scrollMarginTop: sectionScrollMargin }}
        className="py-16 sm:py-20 bg-[#13151a] border-b border-[#1f222b]"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">Questions Answered</div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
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
                  ? alreadyEnrolled
                    ? 'You are enrolled — pick up right where you left off.'
                    : 'You are signed in and ready to enroll.'
                  : 'Quick Google sign-in – takes just 10 seconds.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handlePrimaryCta()}
              disabled={signingIn || authLoading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] disabled:opacity-65 rounded-lg transition-colors whitespace-nowrap shrink-0 subtle-lift cursor-pointer"
            >
              <span>
                {user ? (alreadyEnrolled ? 'Continue Learning' : 'Enroll Now') : 'Sign in with Google & Enroll'}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
