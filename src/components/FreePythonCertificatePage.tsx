import React, { useMemo, useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Lightbulb,
  Terminal,
} from 'lucide-react';
import coursePythonImage from '../assets/images/course_python_certification_1798127372343.jpg';
import {
  PYTHON_COURSE_META,
  PYTHON_FAQS,
  PYTHON_MODULES,
  PYTHON_PRACTICE_PROBLEMS,
  type PracticeProblem,
} from '../data/pythonCourseData';
import { ROUTE_PATHS } from '../utils/router';
import { MarkdownRenderer } from './MarkdownRenderer';

interface FreePythonCertificatePageProps {
  onNavigate: (to: string) => void;
}

type CourseTab = 'overview' | 'modules' | 'practice' | 'faq';

const PRACTICE_DONE_STORAGE_KEY = 'xenosis_python_practice_done_v1';

const AnimatedFreeBadge: React.FC = () => (
  <span
    className="free-badge-animated inline-flex items-center px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider text-emerald-950 bg-emerald-400 shadow-sm shrink-0 whitespace-nowrap"
    aria-label="Free course"
  >
    FREE
  </span>
);

function loadCompletedIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(PRACTICE_DONE_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((item): item is string => typeof item === 'string'));
    }
  } catch {
    // Ignore storage read errors
  }
  return new Set();
}

const PracticeProblemCard: React.FC<{
  problem: PracticeProblem;
  isDone: boolean;
  onToggleDone: (id: string) => void;
}> = ({ problem, isDone, onToggleDone }) => {
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(problem.solution);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <article
      className={`rounded-xl border transition-colors p-5 sm:p-6 space-y-4 ${
        isDone
          ? 'bg-[#12161b] border-emerald-500/35'
          : 'bg-[#14161e] border-[#232733] hover:border-[#343a4c]'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-400 tabular-nums">
            <span className="font-semibold text-[#ea1d24]">
              Module {problem.moduleOrder}
            </span>
            <span aria-hidden="true">·</span>
            <span>{problem.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-neutral-300">{problem.codeLabel}</span>
          </div>
          <h3 className="text-base sm:text-lg font-semibold text-white leading-snug">
            {problem.question}
          </h3>
        </div>

        <button
          type="button"
          onClick={() => onToggleDone(problem.id)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ea1d24] ${
            isDone
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/20'
              : 'bg-[#1b1e29] text-neutral-300 border-[#2d3242] hover:text-white hover:border-[#41485e]'
          }`}
          aria-pressed={isDone}
        >
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isDone ? 'Completed' : 'Mark Done'}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="button"
          onClick={() => setShowHint((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-neutral-200 bg-[#1a1d27] hover:bg-[#232735] border border-[#2c3142] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ea1d24]"
          aria-expanded={showHint}
        >
          <Lightbulb className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
          <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowSolution((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          aria-expanded={showSolution}
        >
          <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{showSolution ? 'Hide Solution' : 'Show Solution'}</span>
        </button>
      </div>

      {showHint && (
        <div className="rounded-lg bg-[#1a1714] border border-amber-500/30 border-l-4 border-l-amber-400 px-4 py-3 text-xs sm:text-sm text-amber-100 leading-relaxed">
          <span className="font-semibold text-amber-300">Hint: </span>
          {problem.hint}
        </div>
      )}

      {showSolution && (
        <div className="space-y-3 pt-1">
          <div className="rounded-xl overflow-hidden bg-[#0c0d12] border border-[#242836]">
            <div className="flex items-center justify-between px-4 py-2 bg-[#141720] border-b border-[#242836]">
              <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                Python Solution
              </span>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs text-neutral-300 hover:text-white bg-[#1c202c] hover:bg-[#252a3a] border border-[#2c3142] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ea1d24]"
                aria-label={copied ? 'Solution copied' : 'Copy solution code'}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono text-neutral-200 leading-relaxed">
              <code>{problem.solution}</code>
            </pre>
          </div>

          <div className="rounded-xl overflow-hidden bg-[#090a0e] border border-[#1f2330]">
            <div className="px-4 py-1.5 bg-[#101219] border-b border-[#1f2330]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#ea1d24]">
                Expected Output
              </span>
            </div>
            <pre className="px-4 py-3 overflow-x-auto text-xs sm:text-sm font-mono text-neutral-300 leading-relaxed">
              <code>{problem.output}</code>
            </pre>
          </div>

          {problem.explanation && (
            <p className="text-xs sm:text-sm text-neutral-300 pl-3 border-l-2 border-[#ea1d24] leading-relaxed">
              {problem.explanation}
            </p>
          )}
        </div>
      )}
    </article>
  );
};

export const FreePythonCertificatePage: React.FC<FreePythonCertificatePageProps> = ({
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<CourseTab>('modules');
  const [selectedModuleOrder, setSelectedModuleOrder] = useState<number>(1);
  const [practiceModuleFilter, setPracticeModuleFilter] = useState<number | 'all'>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);
  const [completedIds, setCompletedIds] = useState<Set<string>>(() => loadCompletedIds());

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PRACTICE_DONE_STORAGE_KEY,
        JSON.stringify(Array.from(completedIds))
      );
    } catch {
      // Ignore storage write errors
    }
  }, [completedIds]);

  const activeModule = useMemo(
    () => PYTHON_MODULES.find((m) => m.order === selectedModuleOrder) ?? PYTHON_MODULES[0],
    [selectedModuleOrder]
  );

  const practiceCountByModule = useMemo(() => {
    const counts = new Map<number, number>();
    for (const p of PYTHON_PRACTICE_PROBLEMS) {
      counts.set(p.moduleOrder, (counts.get(p.moduleOrder) ?? 0) + 1);
    }
    return counts;
  }, []);

  const filteredProblems = useMemo(
    () =>
      practiceModuleFilter === 'all'
        ? PYTHON_PRACTICE_PROBLEMS
        : PYTHON_PRACTICE_PROBLEMS.filter((p) => p.moduleOrder === practiceModuleFilter),
    [practiceModuleFilter]
  );

  const totalProblems = PYTHON_PRACTICE_PROBLEMS.length;
  const completedCount = completedIds.size;

  const handleToggleDone = (id: string) => {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const scrollToWorkspace = () => {
    const el = document.getElementById('python-course-workspace');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openModule = (order: number) => {
    setSelectedModuleOrder(order);
    setActiveTab('modules');
    window.setTimeout(scrollToWorkspace, 30);
  };

  const openPracticeForModule = (order: number | 'all') => {
    setPracticeModuleFilter(order);
    setActiveTab('practice');
    window.setTimeout(scrollToWorkspace, 30);
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, to: string) => {
    e.preventDefault();
    onNavigate(to);
  };

  const tabs: Array<{ id: CourseTab; label: string }> = [
    { id: 'modules', label: '8 Modules & PDF Notes' },
    { id: 'practice', label: `Practice Lab (${totalProblems})` },
    { id: 'overview', label: 'Overview' },
    { id: 'faq', label: 'FAQ' },
  ];

  const activeModulePracticeCount = practiceCountByModule.get(activeModule.order) ?? 0;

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
                100% Free Enrollment
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => openModule(1)}
                className="px-6 py-3 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] rounded-lg transition-colors inline-flex items-center gap-2 subtle-lift shadow-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>Open Module Notes & PDFs</span>
              </button>

              <button
                type="button"
                onClick={() => openPracticeForModule('all')}
                className="px-5 py-3 text-sm font-semibold text-neutral-200 hover:text-white bg-[#161922] hover:bg-[#1f2330] border border-[#2b3040] rounded-lg transition-colors inline-flex items-center gap-2 subtle-lift cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ea1d24]"
              >
                <Code2 className="w-4 h-4 text-[#ea1d24]" aria-hidden="true" />
                <span>Open Practice Lab ({totalProblems})</span>
              </button>
            </div>

            {/* Unboxed Metadata */}
            <div className="pt-5 border-t border-[#232733]/80 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-neutral-400 tabular-nums">
              <span className="text-neutral-200 font-medium">8 Modules</span>
              <span aria-hidden="true">·</span>
              <span>8 Attached Xenosis PDF Notes</span>
              <span aria-hidden="true">·</span>
              <span>{totalProblems} Separate Practice Exercises</span>
              <span aria-hidden="true">·</span>
              <span>Self-Paced</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Course Workspace */}
      <section id="python-course-workspace" className="scroll-mt-20">
        {/* Sticky Tab Navigation */}
        <div className="sticky top-[72px] z-20 bg-[#0e0f13]/95 backdrop-blur-md border-b border-[#1f222b]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              role="tablist"
              aria-label="Python course sections"
              className="flex items-center gap-1 overflow-x-auto no-scrollbar py-2"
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
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          {/* TAB: 8 Modules & Attached PDF Notes */}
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
                  onChange={(e) => {
                    setSelectedModuleOrder(Number(e.target.value));
                  }}
                  className="w-full rounded-lg bg-[#14161e] border border-[#2b3040] text-white px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#ea1d24]"
                >
                  {PYTHON_MODULES.map((m) => (
                    <option key={m.id} value={m.order}>
                      Module {m.order}: {m.title} ({m.level})
                    </option>
                  ))}
                </select>
              </div>

              {/* Desktop Sidebar Module List */}
              <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 sticky top-[140px] space-y-2">
                <div className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-neutral-400 flex items-center justify-between">
                  <span>Course Syllabus</span>
                  <span className="tabular-nums text-neutral-500">8 PDFs</span>
                </div>
                {PYTHON_MODULES.map((mod) => {
                  const isActive = mod.order === activeModule.order;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => {
                        setSelectedModuleOrder(mod.order);
                        scrollToWorkspace();
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ea1d24] ${
                        isActive
                          ? 'bg-[#171a24] border-[#ea1d24] text-white'
                          : 'bg-[#12141b] border-[#202430] text-neutral-300 hover:border-[#343a4c] hover:text-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`text-[11px] font-mono font-bold tabular-nums ${
                            isActive ? 'text-[#ea1d24]' : 'text-neutral-500'
                          }`}
                        >
                          MODULE {String(mod.order).padStart(2, '0')}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] text-neutral-400">
                          <FileText className="w-3 h-3 text-[#ea1d24]" aria-hidden="true" />
                          <span>PDF</span>
                        </span>
                      </div>
                      <div className="text-sm font-semibold mt-1 leading-snug">{mod.title}</div>
                      <div className="text-[11px] text-neutral-400 mt-1">{mod.level}</div>
                    </button>
                  );
                })}
              </aside>

              {/* Active Module Reader + Attached PDF Notes */}
              <div className="lg:col-span-8 xl:col-span-9 min-w-0 space-y-8">
                {/* Module Heading */}
                <header className="space-y-3 pb-6 border-b border-[#1f222b]">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400 tabular-nums">
                    <span className="font-semibold uppercase tracking-wider text-[#ea1d24]">
                      Module {String(activeModule.order).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Lecture {activeModule.lectureNumber} Notes</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeModule.level}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    {activeModule.title}
                  </h2>
                  <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                    {activeModule.subtitle}
                  </p>
                  <div className="pt-1 text-xs text-neutral-400 leading-relaxed">
                    <span className="text-neutral-300 font-medium">Topics: </span>
                    {activeModule.keyTopics.join(' · ')}
                  </div>
                </header>

                {/* Attached Xenosis PDF Notes Card (Always front & center per module) */}
                <div className="rounded-xl bg-[#14161e] border border-[#2a2f40] overflow-hidden">
                  <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-lg bg-[#ea1d24]/15 border border-[#ea1d24]/30 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-[#ea1d24]" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
                          Attached Module Notes PDF
                        </div>
                        <div className="text-sm sm:text-base font-bold text-white truncate">
                          {activeModule.pdfFileName}
                        </div>
                        <div className="text-xs text-neutral-400">
                          Xenosis Red / Black / White edition · Clean concept notes (practice exercises separated in Lab)
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <a
                        href={activeModule.pdfPath}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-neutral-200 hover:text-white bg-[#1c202c] hover:bg-[#252a3a] border border-[#30364a] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ea1d24]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Open PDF</span>
                      </a>

                      <a
                        href={activeModule.pdfPath}
                        download={activeModule.pdfFileName}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Download PDF</span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Inline Concept Notes Reader */}
                <div className="rounded-xl bg-[#12141c] border border-[#222634] p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-[#222634]">
                    <div className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                      Quick Web Study Guide · Module {activeModule.order}
                    </div>
                    <button
                      type="button"
                      onClick={() => openPracticeForModule(activeModule.order)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ea1d24] hover:text-[#ff4f56] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        Practice Module {activeModule.order} ({activeModulePracticeCount})
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <MarkdownRenderer content={activeModule.markdownContent} />
                </div>

                {/* Separate Practice CTA Banner */}
                <div className="rounded-xl bg-[#14161e] border border-[#262b3b] border-l-4 border-l-[#ea1d24] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-bold text-white">
                      Ready to practice Module {activeModule.order}?
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-400">
                      Practice problems are kept outside the PDF notes in the interactive Practice Lab with hints, solutions, and outputs.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openPracticeForModule(activeModule.order)}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Open Module {activeModule.order} Exercises</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Prev / Next Module Pagination */}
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

                  <button
                    type="button"
                    disabled={activeModule.order >= PYTHON_MODULES.length}
                    onClick={() =>
                      openModule(Math.min(PYTHON_MODULES.length, activeModule.order + 1))
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#ea1d24] hover:bg-[#d0151c] text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <span>Next Module</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB: Practice Problems Lab */}
          {activeTab === 'practice' && (
            <div className="space-y-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#1f222b]">
                <div className="space-y-2 max-w-2xl">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
                    Separated From PDF Notes
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    Practice Problems Lab
                  </h2>
                  <p className="text-sm text-neutral-300 leading-relaxed">
                    Every hands-on exercise extracted from the 8 Python lectures lives here — complete with hints, clean Python solutions, and expected outputs.
                  </p>
                </div>

                <div className="text-sm font-medium text-neutral-300 tabular-nums shrink-0">
                  Progress:{' '}
                  <span className="text-white font-bold">
                    {completedCount} / {totalProblems}
                  </span>{' '}
                  <span className="text-emerald-400">completed</span>
                </div>
              </div>

              {/* Module Filter Bar */}
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Filter practice exercises by module"
              >
                <button
                  type="button"
                  onClick={() => setPracticeModuleFilter('all')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                    practiceModuleFilter === 'all'
                      ? 'bg-[#ea1d24] text-white border-[#ea1d24]'
                      : 'bg-[#14161e] text-neutral-300 border-[#262b3b] hover:text-white hover:border-[#3b4257]'
                  }`}
                >
                  All Modules ({totalProblems})
                </button>
                {PYTHON_MODULES.map((mod) => {
                  const count = practiceCountByModule.get(mod.order) ?? 0;
                  const active = practiceModuleFilter === mod.order;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => setPracticeModuleFilter(mod.order)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'bg-[#ea1d24] text-white border-[#ea1d24]'
                          : 'bg-[#14161e] text-neutral-300 border-[#262b3b] hover:text-white hover:border-[#3b4257]'
                      }`}
                    >
                      M{mod.order} ({count})
                    </button>
                  );
                })}
              </div>

              {/* Exercise Cards */}
              <div className="grid grid-cols-1 gap-5">
                {filteredProblems.map((problem) => (
                  <PracticeProblemCard
                    key={problem.id}
                    problem={problem}
                    isDone={completedIds.has(problem.id)}
                    onToggleDone={handleToggleDone}
                  />
                ))}
              </div>
            </div>
          )}

          {/* TAB: Course Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-12">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-10 border-b border-[#1f222b]">
                <div className="space-y-2">
                  <div className="text-sm font-mono font-semibold text-[#ea1d24]">01.</div>
                  <h3 className="text-lg font-bold text-white">8 Structured Modules</h3>
                  <p className="text-sm text-neutral-400 leading-relaxed">
                    Progress logically from variables, strings, collections, loops, and functions to file I/O and Object-Oriented Programming.
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-mono font-semibold text-[#ea1d24]">02.</div>
                  <h3 className="text-lg font-bold text-white">8 Xenosis PDF Notes Attached</h3>
                  <p className="text-sm text-neutral-400 leading-relaxed">
                    Every module attaches a freshly formatted Xenosis Red / Black / White A4 PDF ready to preview inline or download offline.
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-mono font-semibold text-[#ea1d24]">03.</div>
                  <h3 className="text-lg font-bold text-white">Separate Practice Lab</h3>
                  <p className="text-sm text-neutral-400 leading-relaxed">
                    All {totalProblems} practice exercises are cleanly separated from the PDF notes inside the interactive lab with hints and solutions.
                  </p>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">
                      All 8 Modules & Downloadable PDF Notes
                    </h2>
                    <p className="text-sm text-neutral-400 mt-1">
                      Click any module to open its attached PDF notes and study guide.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {PYTHON_MODULES.map((mod) => (
                    <article
                      key={mod.id}
                      className="rounded-xl bg-[#14161e] border border-[#232733] hover:border-[#3a4054] p-6 flex flex-col justify-between gap-5 transition-colors"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs text-neutral-400 tabular-nums">
                          <span className="font-mono font-bold text-[#ea1d24]">
                            MODULE {String(mod.order).padStart(2, '0')}
                          </span>
                          <span>{mod.level}</span>
                        </div>
                        <h3 className="text-lg font-bold text-white">{mod.title}</h3>
                        <p className="text-sm text-neutral-400 leading-relaxed">{mod.summary}</p>
                      </div>

                      <div className="pt-4 border-t border-[#222634] flex flex-wrap items-center justify-between gap-3">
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
                          <span>Open Notes & PDF</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  ))}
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
                  Quick answers about the Python Certification Course, PDF lecture notes, and practice lab.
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
