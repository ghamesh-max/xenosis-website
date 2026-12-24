import React, { useState } from 'react';
import { ArrowRight, Award, BookOpen, CheckCircle2, Code2, Cpu } from 'lucide-react';
import courseAiImage from '../assets/images/course_ai_certification_1798127369960.jpg';
import coursePythonImage from '../assets/images/course_python_certification_1798127372343.jpg';
import { ROUTE_PATHS } from '../utils/router';

interface WorkshopPageProps {
  onNavigate: (to: string) => void;
  onRequestCourseUpdates?: () => void;
}

const AnimatedFreeBadge: React.FC = () => (
  <span
    className="free-badge-animated inline-flex items-center px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider text-emerald-950 bg-emerald-400 shadow-sm shrink-0 whitespace-nowrap"
    aria-label="Free course"
  >
    FREE
  </span>
);

/**
 * Connected workflow visual echoing the midnight-violet node architecture theme.
 */
const WorkshopFlowVisual: React.FC = () => (
  <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] flex items-center justify-center rounded-2xl bg-[#0c0d1b]/80 border border-[#252447] overflow-hidden">
    {/* Ambient violet glow inside frame */}
    <div
      className="absolute inset-0 workshop-glow-orb pointer-events-none"
      aria-hidden="true"
    />
    <div
      className="absolute inset-0 workshop-grid-bg opacity-65 pointer-events-none"
      aria-hidden="true"
    />

    <svg
      viewBox="0 0 640 420"
      className="relative z-10 w-full h-full p-4 sm:p-6"
      role="img"
      aria-label="Interactive learning workflow connecting Python Basics, OOPs, AI Models, AI Agents, and Verified Certificate"
    >
      <defs>
        <linearGradient id="ws-line-violet" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7c83ff" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#a855f7" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#818cf8" stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id="ws-node-fill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1b1836" />
          <stop offset="100%" stopColor="#101124" />
        </linearGradient>
        <radialGradient id="ws-core-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#c084fc" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#7c3aed" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0c0d1b" stopOpacity="0" />
        </radialGradient>
        <filter id="ws-soft-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Soft core radial glow */}
      <circle cx="320" cy="210" r="145" fill="url(#ws-core-glow)" />

      {/* Outer subtle orbital rings */}
      <ellipse
        cx="320"
        cy="210"
        rx="215"
        ry="120"
        fill="none"
        stroke="rgba(167,139,250,0.12)"
        strokeWidth="1"
        strokeDasharray="4 6"
      />
      <ellipse
        cx="320"
        cy="210"
        rx="130"
        ry="76"
        fill="none"
        stroke="rgba(129,140,248,0.16)"
        strokeWidth="1"
      />

      {/* Curved glowing pathways */}
      <path
        d="M110 112 C 190 112, 200 185, 268 202"
        fill="none"
        stroke="url(#ws-line-violet)"
        strokeWidth="2.2"
      />
      <path
        d="M112 308 C 190 308, 205 235, 268 218"
        fill="none"
        stroke="url(#ws-line-violet)"
        strokeWidth="2.2"
      />
      <path
        d="M372 202 C 430 185, 445 112, 520 112"
        fill="none"
        stroke="url(#ws-line-violet)"
        strokeWidth="2.2"
      />
      <path
        d="M372 218 C 430 235, 445 308, 520 308"
        fill="none"
        stroke="url(#ws-line-violet)"
        strokeWidth="2.2"
      />

      {/* Secondary fine data traces */}
      <path
        d="M170 210 L 258 210"
        fill="none"
        stroke="rgba(129,140,248,0.35)"
        strokeWidth="1.4"
        strokeDasharray="3 5"
      />
      <path
        d="M382 210 L 470 210"
        fill="none"
        stroke="rgba(192,132,252,0.4)"
        strokeWidth="1.4"
        strokeDasharray="3 5"
      />

      {/* Glowing waypoint dots along curves */}
      <circle cx="195" cy="144" r="4" fill="#a78bfa" filter="url(#ws-soft-glow)" />
      <circle cx="198" cy="276" r="4" fill="#818cf8" filter="url(#ws-soft-glow)" />
      <circle cx="445" cy="144" r="4" fill="#c084fc" filter="url(#ws-soft-glow)" />
      <circle cx="445" cy="276" r="4" fill="#818cf8" filter="url(#ws-soft-glow)" />

      {/* Center Hub: Xenosis Learning Core */}
      <polygon
        points="320,144 378,177 378,243 320,276 262,243 262,177"
        fill="url(#ws-node-fill)"
        stroke="#9b6dff"
        strokeWidth="2"
        filter="url(#ws-soft-glow)"
      />
      <polygon
        points="320,158 366,184 366,236 320,262 274,236 274,184"
        fill="none"
        stroke="rgba(192,132,252,0.35)"
        strokeWidth="1"
      />
      <text
        x="320"
        y="204"
        textAnchor="middle"
        fill="#c084fc"
        fontSize="11"
        fontWeight="700"
        letterSpacing="1.6"
      >
        XENOSIS
      </text>
      <text
        x="320"
        y="224"
        textAnchor="middle"
        fill="#f8f9ff"
        fontSize="15"
        fontWeight="700"
      >
        FREE LAB
      </text>

      {/* Top-Left Node: Python Basics */}
      <rect
        x="30"
        y="78"
        width="148"
        height="64"
        rx="12"
        fill="url(#ws-node-fill)"
        stroke="#4f46e5"
        strokeWidth="1.4"
      />
      <text x="104" y="104" textAnchor="middle" fill="#a5b4fc" fontSize="10" fontWeight="600" letterSpacing="1.1">
        TRACK 01
      </text>
      <text x="104" y="125" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="700">
        Python &amp; OOPs
      </text>

      {/* Bottom-Left Node: 8 PDF Notes + 28 Exercises */}
      <rect
        x="30"
        y="276"
        width="148"
        height="64"
        rx="12"
        fill="url(#ws-node-fill)"
        stroke="#6366f1"
        strokeWidth="1.4"
      />
      <text x="104" y="302" textAnchor="middle" fill="#93c5fd" fontSize="10" fontWeight="600" letterSpacing="1.1">
        RESOURCES
      </text>
      <text x="104" y="323" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="700">
        8 PDFs · 28 Labs
      </text>

      {/* Top-Right Node: AI & GenAI */}
      <rect
        x="462"
        y="78"
        width="148"
        height="64"
        rx="12"
        fill="url(#ws-node-fill)"
        stroke="#9333ea"
        strokeWidth="1.4"
      />
      <text x="536" y="104" textAnchor="middle" fill="#d8b4fe" fontSize="10" fontWeight="600" letterSpacing="1.1">
        TRACK 02
      </text>
      <text x="536" y="125" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="700">
        AI &amp; GenAI
      </text>

      {/* Bottom-Right Node: Verified Certificate */}
      <rect
        x="462"
        y="276"
        width="148"
        height="64"
        rx="12"
        fill="url(#ws-node-fill)"
        stroke="#a855f7"
        strokeWidth="1.4"
      />
      <text x="536" y="302" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="600" letterSpacing="1.1">
        OUTCOME
      </text>
      <text x="536" y="323" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="700">
        Verified Cert
      </text>

      {/* Terminal side connector nodes */}
      <circle cx="155" cy="210" r="8" fill="#171631" stroke="#818cf8" strokeWidth="1.8" />
      <circle cx="155" cy="210" r="3" fill="#c4b5fd" />
      <circle cx="485" cy="210" r="8" fill="#171631" stroke="#a855f7" strokeWidth="1.8" />
      <circle cx="485" cy="210" r="3" fill="#e9d5ff" />
    </svg>
  </div>
);

export const WorkshopPage: React.FC<WorkshopPageProps> = ({ onNavigate }) => {
  const [aiImgFailed, setAiImgFailed] = useState(false);
  const [pythonImgFailed, setPythonImgFailed] = useState(false);

  const handleScrollToCourses = () => {
    const el = document.getElementById('workshop-courses');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, to: string) => {
    e.preventDefault();
    onNavigate(to);
  };

  const steps = [
    {
      num: '01',
      title: 'Choose a Free Certification',
      description:
        'Select either the AI Certification Course or the Python Certification Course — both are completely free.',
    },
    {
      num: '02',
      title: 'Learn & Complete Practice',
      description:
        'Study structured modules and PDF notes at your own pace, then build confidence with hands-on exercises and checks.',
    },
    {
      num: '03',
      title: 'Earn Your Verified Certificate',
      description:
        'Receive an official Xenosis IT Solutions PDF completion certificate with a public verification link for your resume.',
    },
  ];

  return (
    <div className="bg-[#070710] text-[#f3f4ff]">
      {/* Hero Section — Midnight Violet & Isometric Grid Theme */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-24 overflow-hidden border-b border-[#1d1c36]">
        {/* Ambient isometric grid & violet radial glow */}
        <div className="absolute inset-0 z-0 pointer-events-none" aria-hidden="true">
          <div className="absolute inset-0 workshop-grid-bg opacity-80" />
          <div className="absolute -top-32 right-[-6%] w-[640px] h-[640px] workshop-glow-orb blur-3xl opacity-80" />
          <div className="absolute bottom-[-180px] left-[8%] w-[520px] h-[520px] workshop-glow-orb blur-3xl opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#070710]/70 via-transparent to-[#070710]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 space-y-6 hero-fade-up">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-[#b794ff]">
                <span>Xenosis Workshops</span>
                <span className="text-[#4a4875]" aria-hidden="true">·</span>
                <span className="text-[#93a5ff]">Free Certification Tracks</span>
              </div>

              <h1 className="text-[clamp(2.35rem,4.6vw,4rem)] font-bold leading-[1.06] tracking-tight text-balance">
                <span className="text-white block">Learning is moving</span>
                <span className="workshop-violet-text block">beyond theory.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#b7bad4] leading-relaxed max-w-xl">
                It&apos;s no longer just about watching lectures — it&apos;s about writing code and understanding real
                AI systems. Explore free self-paced courses built by engineers at Xenosis IT Solutions.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={handleScrollToCourses}
                  className="px-6 py-3.5 text-sm font-semibold text-white bg-[#7c3aed] hover:bg-[#6d28d9] active:bg-[#5b21b6] rounded-lg transition-colors inline-flex items-center gap-2 subtle-lift shadow-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c084fc]"
                >
                  <span>Explore Free Courses</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <a
                  href={ROUTE_PATHS.MY_COURSES}
                  onClick={(e) => handleLinkClick(e, ROUTE_PATHS.MY_COURSES)}
                  className="px-5 py-3.5 text-sm font-semibold text-[#d4d7ef] hover:text-white bg-[#121226] hover:bg-[#1a1a35] border border-[#2c2a52] hover:border-[#4b4291] rounded-lg transition-colors inline-flex items-center gap-2 subtle-lift whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa]"
                >
                  <BookOpen className="w-4 h-4 text-[#a78bfa]" aria-hidden="true" />
                  <span>My Courses</span>
                </a>
              </div>

              <div className="pt-6 border-t border-[#1e1d38] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#8f94b8] tabular-nums">
                <span className="text-[#e4e6fb] font-medium">2 Free Courses</span>
                <span aria-hidden="true">·</span>
                <span>Self-Paced Online</span>
                <span aria-hidden="true">·</span>
                <span>Verified PDF Certificate</span>
              </div>
            </div>

            {/* Right Connected Workflow Visual */}
            <div className="lg:col-span-6 hero-fade-up">
              <WorkshopFlowVisual />
            </div>
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section
        id="workshop-courses"
        className="relative py-20 lg:py-24 border-b border-[#1d1c36] overflow-hidden"
      >
        <div
          className="absolute inset-0 workshop-grid-bg opacity-30 pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#a78bfa]">
              Available Courses
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight text-balance">
              Start learning for <span className="workshop-violet-text">free.</span>
            </h2>
            <p className="text-sm sm:text-base text-[#b3b6d0] leading-relaxed">
              Both certification courses below are offered at zero cost for students, beginners, and early-career
              developers.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {/* Course 1: AI Certification Course */}
            <article className="bg-[#0e0f1f] border border-[#242344] hover:border-[#6d52d9] rounded-xl overflow-hidden flex flex-col transition-colors subtle-lift">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#121327]">
                {!aiImgFailed ? (
                  <img
                    src={courseAiImage}
                    alt="Dark architectural render representing AI models and GPU computing"
                    referrerPolicy="no-referrer"
                    onError={() => setAiImgFailed(true)}
                    className="w-full h-full object-cover opacity-85"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1b1938] to-[#0e0f1f] text-[#b7bad4] gap-2">
                    <Cpu className="w-10 h-10 text-[#a78bfa]" aria-hidden="true" />
                    <span className="text-xs font-medium">AI Certification Course</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0e0f1f] via-[#0e0f1f]/35 to-[#1b1340]/20" />
                <div className="absolute top-4 right-4">
                  <AnimatedFreeBadge />
                </div>
              </div>

              <div className="p-6 sm:p-8 flex flex-col flex-1 justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#9296b8] tabular-nums">
                    <span>Beginner</span>
                    <span aria-hidden="true">·</span>
                    <span>3h 19m</span>
                    <span aria-hidden="true">·</span>
                    <span>Verified Certificate</span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                      AI Certification Course
                    </h3>
                    <p className="text-sm font-medium text-[#c4b5fd]">
                      AI for All: From Basics to GenAI Practice
                    </p>
                  </div>

                  <p className="text-sm text-[#a6aac8] leading-relaxed">
                    A self-paced introduction covering AI fundamentals, Generative AI applications, agentic workflows,
                    physical AI, AI factories, and GPU computing — finishing with a verified Xenosis PDF certificate.
                  </p>

                  <ul className="space-y-2 pt-1 text-xs sm:text-sm text-[#d1d4ec]">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#a78bfa] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>AI foundations, machine learning, and Generative AI</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#a78bfa] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>AI agents, GPU computing, and real-world industry use cases</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#a78bfa] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>Instant PDF certificate with public verification link</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-5 border-t border-[#21203d] flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-baseline gap-2.5 tabular-nums">
                    <span className="text-2xl font-bold text-white">₹0</span>
                    <span className="text-sm text-[#6a6f94] line-through">₹999</span>
                    <span className="text-xs font-medium text-emerald-400">Free Enrollment</span>
                  </div>

                  <a
                    href={ROUTE_PATHS.FREE_AI_CERTIFICATE}
                    onClick={(e) => handleLinkClick(e, ROUTE_PATHS.FREE_AI_CERTIFICATE)}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#7c3aed] hover:bg-[#6d28d9] active:bg-[#5b21b6] rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c084fc]"
                  >
                    <span>Start Free AI Course</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>

            {/* Course 2: Python Certification Course */}
            <article className="bg-[#0e0f1f] border border-[#242344] hover:border-[#6d52d9] rounded-xl overflow-hidden flex flex-col transition-colors subtle-lift">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#121327]">
                {!pythonImgFailed ? (
                  <img
                    src={coursePythonImage}
                    alt="Minimalist developer workspace representing Python programming and algorithms"
                    referrerPolicy="no-referrer"
                    onError={() => setPythonImgFailed(true)}
                    className="w-full h-full object-cover opacity-85"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1b1938] to-[#0e0f1f] text-[#b7bad4] gap-2">
                    <Code2 className="w-10 h-10 text-[#a78bfa]" aria-hidden="true" />
                    <span className="text-xs font-medium">Python Certification Course</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0e0f1f] via-[#0e0f1f]/35 to-[#161a42]/20" />
                <div className="absolute top-4 right-4">
                  <AnimatedFreeBadge />
                </div>
              </div>

              <div className="p-6 sm:p-8 flex flex-col flex-1 justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#9296b8] tabular-nums">
                    <span>Beginner to OOPs</span>
                    <span aria-hidden="true">·</span>
                    <span>8 Modules</span>
                    <span aria-hidden="true">·</span>
                    <span>8 PDF Notes</span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                      Python Certification Course
                    </h3>
                    <p className="text-sm font-medium text-[#c4b5fd]">
                      Beginner to Object-Oriented Programming
                    </p>
                  </div>

                  <p className="text-sm text-[#a6aac8] leading-relaxed">
                    Master Python across 8 structured modules — from basics, strings, lists, tuples, dictionaries, and
                    loops to functions, recursion, file I/O, and OOPs — with attached Xenosis PDF notes and a separate
                    28-exercise Practice Lab.
                  </p>

                  <ul className="space-y-2 pt-1 text-xs sm:text-sm text-[#d1d4ec]">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#a78bfa] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>8 downloadable Xenosis Red / Black / White PDF lecture notes</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#a78bfa] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>Dedicated Practice Lab with 28 hints, solutions, and outputs</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#a78bfa] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>Covers Python Basics, Data Structures, Functions, File I/O &amp; OOPs</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-5 border-t border-[#21203d] flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-baseline gap-2.5 tabular-nums">
                    <span className="text-2xl font-bold text-white">₹0</span>
                    <span className="text-sm text-[#6a6f94] line-through">₹999</span>
                    <span className="text-xs font-medium text-emerald-400">Free Enrollment</span>
                  </div>

                  <a
                    href={ROUTE_PATHS.FREE_PYTHON_CERTIFICATE}
                    onClick={(e) => handleLinkClick(e, ROUTE_PATHS.FREE_PYTHON_CERTIFICATE)}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#7c3aed] hover:bg-[#6d28d9] active:bg-[#5b21b6] rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c084fc]"
                  >
                    <span>Start Free Python Course</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="relative py-20 bg-[#05050b] overflow-hidden">
        <div
          className="absolute bottom-[-120px] right-[12%] w-[480px] h-[480px] workshop-glow-orb blur-3xl opacity-35 pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#a78bfa]">
                <Award className="w-4 h-4" aria-hidden="true" />
                <span>Certification Process</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
                How Xenosis free workshops work.
              </h2>
            </div>

            <a
              href="/#contact"
              onClick={(e) => handleLinkClick(e, '/#contact')}
              className="text-sm font-semibold text-[#c5c8e2] hover:text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Questions about a workshop? Contact us</span>
              <ArrowRight className="w-4 h-4 text-[#a78bfa]" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-[#1e1d38]">
            {steps.map((step) => (
              <div key={step.num} className="space-y-3">
                <div className="text-sm font-mono font-semibold text-[#a78bfa] tabular-nums">{step.num}.</div>
                <h3 className="text-lg font-bold text-white">{step.title}</h3>
                <p className="text-sm text-[#9fa4c4] leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
