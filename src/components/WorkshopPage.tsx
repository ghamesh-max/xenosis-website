import React, { useState } from 'react';
import { ArrowRight, Award, BookOpen, CheckCircle2, Clock } from 'lucide-react';
import workshopHeroBg from '../assets/images/workshop_hero_bg_1798127372128.jpg';
import { ROUTE_PATHS } from '../utils/router';

interface WorkshopPageProps {
  onNavigate: (to: string) => void;
  onRequestCourseUpdates: () => void;
}

const AnimatedFreeBadge: React.FC = () => (
  <span
    className="free-badge-animated inline-flex items-center px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider text-emerald-950 bg-emerald-400 shadow-sm shrink-0 whitespace-nowrap"
    aria-label="Free course"
  >
    FREE
  </span>
);

export const WorkshopPage: React.FC<WorkshopPageProps> = ({ onNavigate }) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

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
      title: 'Enroll in the Free Course',
      description:
        'Start with the Python Certification Course — completely free. Our AI Certification track will open soon.',
    },
    {
      num: '02',
      title: 'Learn & Complete Assessment',
      description:
        'Work through structured lessons at your own pace and pass short module checks designed by practicing engineers.',
    },
    {
      num: '03',
      title: 'Earn Your Verified Certificate',
      description:
        'Receive an official Xenosis IT Solutions PDF completion certificate with a public verification link for your resume.',
    },
  ];

  return (
    <div className="bg-[#0e0f13] text-[#f3f4f6]">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-24 overflow-hidden border-b border-[#1f222b]">
        {/* Background photography + fallback */}
        <div className="absolute inset-0 z-0 pointer-events-none" aria-hidden="true">
          {!heroImgFailed ? (
            <img
              src={workshopHeroBg}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover object-center hero-bg-zoom opacity-50"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#191b22] via-[#12141a] to-[#0e0f13]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0e0f13] via-[#0e0f13]/88 to-[#0e0f13]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e0f13] via-transparent to-[#0e0f13]/70" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-6 hero-fade-up">
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
              <span>Xenosis Workshops</span>
              <span className="text-neutral-600" aria-hidden="true">·</span>
              <span className="text-emerald-400">Free Certification Tracks</span>
            </div>

            <h1 className="text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold text-white leading-[1.1] tracking-tight text-balance">
              Practical workshops and free certification courses built by engineers.
            </h1>

            <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
              Build foundational skills in Python programming with our free self-paced certification course from
              Xenosis IT Solutions — hands-on concepts, downloadable notes, and a completion certificate. Our AI
              Certification track is coming soon.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleScrollToCourses}
                className="px-6 py-3.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] rounded-lg transition-colors inline-flex items-center gap-2 subtle-lift shadow-sm cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Explore Free Course</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href={ROUTE_PATHS.MY_COURSES}
                onClick={(e) => handleLinkClick(e, ROUTE_PATHS.MY_COURSES)}
                className="px-5 py-3.5 text-sm font-semibold text-neutral-200 hover:text-white bg-[#161922] hover:bg-[#1f2330] border border-[#2b3040] rounded-lg transition-colors inline-flex items-center gap-2 subtle-lift whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-4 h-4 text-[#ea1d24]" aria-hidden="true" />
                <span>My Courses</span>
              </a>
            </div>

            <div className="pt-6 border-t border-[#232733]/80 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-neutral-400 tabular-nums">
              <span className="text-neutral-200 font-medium">1 Live Free Course</span>
              <span aria-hidden="true">·</span>
              <span>AI Course Coming Soon</span>
              <span aria-hidden="true">·</span>
              <span>Self-Paced Online</span>
            </div>
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section id="workshop-courses" className="py-20 lg:py-24 border-b border-[#1f222b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
              Available Courses
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight text-balance">
              Start learning for free.
            </h2>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              Enroll in our free Python Certification Course today. The AI Certification Course is coming soon.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {/* Course 1: Python Certification Course */}
            <article className="bg-[#14161e] border border-[#232733] hover:border-[#383d4f] rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6 transition-colors subtle-lift">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400 tabular-nums pt-1">
                    <span>Beginner to OOPs</span>
                    <span aria-hidden="true">·</span>
                    <span>8 Modules</span>
                    <span aria-hidden="true">·</span>
                    <span>8 PDF Notes</span>
                  </div>
                  <AnimatedFreeBadge />
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                    Python Certification Course
                  </h3>
                  <p className="text-sm font-medium text-neutral-300">
                    Beginner to Object-Oriented Programming
                  </p>
                </div>

                <p className="text-sm text-neutral-400 leading-relaxed">
                  Master Python across 8 structured modules — from basics, strings, lists, tuples, dictionaries, and
                  loops to functions, recursion, file I/O, and OOPs — with attached Xenosis PDF notes, inline practice
                  exercises inside each module, and a downloadable certificate.
                </p>

                <ul className="space-y-2 pt-1 text-xs sm:text-sm text-neutral-300">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#ea1d24] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>8 downloadable Xenosis Red / Black / White PDF lecture notes</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#ea1d24] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>28 inline practice exercises with hints, solutions, and outputs</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#ea1d24] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Downloadable Xenosis certificate PDF after completing all 8 modules</span>
                  </li>
                </ul>
              </div>

              <div className="pt-5 border-t border-[#232733] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-baseline gap-2.5 tabular-nums">
                  <span className="text-2xl font-bold text-white">₹0</span>
                  <span className="text-sm text-neutral-500 line-through">₹999</span>
                  <span className="text-xs font-medium text-emerald-400">Free Enrollment</span>
                </div>

                <a
                  href={ROUTE_PATHS.FREE_PYTHON_CERTIFICATE}
                  onClick={(e) => handleLinkClick(e, ROUTE_PATHS.FREE_PYTHON_CERTIFICATE)}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <span>Start Free Python Course</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </article>

            {/* Course 2: AI Certification Course (Coming Soon) */}
            <article className="bg-[#11131a] border border-dashed border-[#2b3040] rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6 opacity-85">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400 tabular-nums pt-1">
                    <span>Beginner</span>
                    <span aria-hidden="true">·</span>
                    <span>Self-Paced</span>
                    <span aria-hidden="true">·</span>
                    <span>Free Track</span>
                  </div>
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold uppercase tracking-wider text-amber-300 bg-amber-500/15 border border-amber-500/35 shrink-0 whitespace-nowrap"
                    aria-label="Coming soon"
                  >
                    <Clock className="w-3 h-3" aria-hidden="true" />
                    <span>Coming Soon</span>
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl sm:text-2xl font-bold text-neutral-200 tracking-tight">
                    AI Certification Course
                  </h3>
                  <p className="text-sm font-medium text-neutral-400">
                    AI for All: From Basics to GenAI Practice
                  </p>
                </div>

                <p className="text-sm text-neutral-400 leading-relaxed">
                  Our self-paced Artificial Intelligence certification covering AI fundamentals, Generative AI, agentic
                  workflows, and practical use cases is currently being prepared and will launch soon.
                </p>

                <ul className="space-y-2 pt-1 text-xs sm:text-sm text-neutral-400">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>AI foundations, machine learning, and Generative AI</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>AI agents, GPU computing, and real-world industry use cases</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Free enrollment upon release</span>
                  </li>
                </ul>
              </div>

              <div className="pt-5 border-t border-[#20232e] flex flex-wrap items-center justify-between gap-4">
                <div className="text-sm font-medium text-neutral-400">
                  AI course launching soon
                </div>

                <button
                  type="button"
                  disabled
                  className="px-5 py-2.5 text-sm font-semibold text-neutral-400 bg-[#1a1d27] border border-[#2b3040] rounded-lg inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-not-allowed"
                >
                  <Clock className="w-4 h-4" aria-hidden="true" />
                  <span>Coming Soon</span>
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-[#0c0d11]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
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
              className="text-sm font-semibold text-neutral-300 hover:text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Questions about a workshop? Contact us</span>
              <ArrowRight className="w-4 h-4 text-[#ea1d24]" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-[#1f222b]">
            {steps.map((step) => (
              <div key={step.num} className="space-y-3">
                <div className="text-sm font-mono font-semibold text-[#ea1d24] tabular-nums">{step.num}.</div>
                <h3 className="text-lg font-bold text-white">{step.title}</h3>
                <p className="text-sm text-neutral-400 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
