import React, { useEffect, useState, useCallback, useRef } from 'react';
import { ChevronRight } from 'lucide-react';
import { CourseSectionTabs, CourseTabItem } from './CourseSectionTabs';

const COURSE_TABS: readonly CourseTabItem[] = [
  { id: 'about', label: 'About' },
  { id: 'objectives', label: 'Objectives' },
  { id: 'topics', label: 'Topics' },
  { id: 'outline', label: 'Outline' },
] as const;

const COURSE_DETAILS = [
  { label: 'Duration', value: '3 hours 19 minutes' },
  { label: 'Price', value: 'Free' },
  { label: 'Level', value: 'Beginner' },
  { label: 'Target Audience', value: 'Everyone' },
  { label: 'Language', value: 'English' },
  { label: 'Technologies', value: 'AI and Data Science' },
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

export const FreeAiCertificatePage: React.FC = () => {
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

  // Prevents scroll-spy from flickering through intermediate sections during programmatic smooth-scroll
  const scrollLockRef = useRef<{ targetId: string | null; timer: number | null }>({
    targetId: null,
    timer: null,
  });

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

  const handleEnroll = useCallback(() => {
    window.location.reload();
  }, []);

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

        {/* Subtle Left & Bottom Gradient Overlays for Text Contrast */}
        <div
          className="absolute inset-0 pointer-events-none md:hidden bg-[linear-gradient(to_right,rgba(10,11,13,0.9)_0%,rgba(10,11,13,0.72)_60%,rgba(10,11,13,0.35)_100%)]"
          aria-hidden="true"
        />
        <div
          className="hidden md:block absolute inset-0 pointer-events-none bg-[linear-gradient(to_right,rgba(10,11,13,0.82)_0%,rgba(10,11,13,0.58)_38%,rgba(10,11,13,0.12)_65%,transparent_100%)]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 pointer-events-none bg-[linear-gradient(to_top,rgba(14,15,19,0.75)_0%,transparent_45%)]"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24 lg:py-28">
          <div className="max-w-2xl space-y-4">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#ea1d24] drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
              Self-Paced Course
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight leading-[1.15] text-balance drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)]">
              AI for All: From Basics to GenAI Practice
            </h1>
          </div>
        </div>
      </section>

      {/* Sticky Section Navigation Tab Bar */}
      <CourseSectionTabs
        tabs={COURSE_TABS}
        activeTabId={activeTabId}
        headerHeight={headerHeight}
        onSelectTab={handleSelectTab}
        onEnroll={handleEnroll}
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
                {COURSE_DETAILS.map((item) => (
                  <div key={item.label} className="flex flex-wrap gap-x-2 gap-y-0.5 leading-relaxed">
                    <dt className="font-semibold text-white">{item.label}:</dt>
                    <dd className="font-normal text-neutral-300">{item.value}</dd>
                  </div>
                ))}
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

      {/* Section 4: Prerequisites & Outline */}
      <section
        id="outline"
        style={{ scrollMarginTop: sectionScrollMargin }}
        className="py-16 sm:py-20 bg-[#13151a] border-b border-[#1f222b]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
        </div>
      </section>
    </div>
  );
};
