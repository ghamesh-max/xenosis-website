import React from 'react';
import { GraduationCap, Award, BookOpen, Users, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { ROUTE_PATHS } from '../utils/router';

interface TrainingProps {
  onEnquireTraining: () => void;
  onNavigate?: (to: string) => void;
}

export const Training: React.FC<TrainingProps> = ({ onEnquireTraining, onNavigate }) => {
  const tracks = [
    {
      title: 'Full-Stack Web Engineering',
      duration: '8 Weeks Intensive',
      focus: 'React, TypeScript, Node.js, and SQL databases',
      description:
        'Build and deploy three complete full-stack web applications with authentication, responsive styling, and cloud database persistence.',
      topics: ['Modern React & State Architecture', 'TypeScript & REST APIs', 'PostgreSQL & Drizzle ORM', 'Docker & CI/CD Basics'],
    },
    {
      title: 'AI Engineering & Agentic Workflows',
      duration: '6 Weeks Hands-on',
      focus: 'Python, LLM APIs, Vector Stores, and Workflow Automation',
      description:
        'Hands-on implementation of retrieval-augmented systems, function calling, autonomous agentic loops, and evaluation benchmarks.',
      topics: ['Model Orchestration & Tool Calling', 'Embeddings & Vector Databases', 'Agentic Workflows (LangGraph)', 'Production Safety & Guardrails'],
    },
    {
      title: 'Mobile App Development (Android & iOS)',
      duration: '8 Weeks Practical',
      focus: 'Flutter, Native Architecture, and App Publishing',
      description:
        'Develop production-ready mobile apps with state management, offline database storage, and the end-to-end publishing pipeline.',
      topics: ['UI Component Architecture', 'Local SQLite & Room Caching', 'Push Notifications & Background Tasks', 'Google Play & App Store Release'],
    },
  ];

  return (
    <section id="training" className="py-24 bg-[#0e0f13] border-b border-[#1f222b]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Context & Value Prop */}
          <div className="lg:col-span-5 space-y-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
              Career Guidance & Technical Education
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight text-balance">
              Hands-on workshops, certifications and career help for students and early professionals.
            </h2>

            <p className="text-base text-neutral-300 leading-relaxed">
              We bridge the gap between academic curriculum and production engineering. Our mentors are active software
              engineers who review your pull requests, teach real-world debugging, and guide you through portfolio
              development.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#ea1d24] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-white">Direct Engineer Mentorship</h3>
                  <p className="text-xs text-neutral-400">
                    One-on-one code reviews and technical feedback from practitioners working on live client systems.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#ea1d24] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-white">Verified Certificate of Completion</h3>
                  <p className="text-xs text-neutral-400">
                    Official certificate issued by Xenosis IT Solutions validating the specific projects you built.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#ea1d24] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-white">Interview Preparation & Resume Review</h3>
                  <p className="text-xs text-neutral-400">
                    Resume restructuring, GitHub portfolio optimization, and simulated technical interview rounds.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onEnquireTraining}
                className="px-6 py-3.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] rounded-lg transition-colors flex items-center gap-2 subtle-lift shadow-sm cursor-pointer"
              >
                <span>Enquire About Workshop</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href={ROUTE_PATHS.WORKSHOP}
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate(ROUTE_PATHS.WORKSHOP);
                  }
                }}
                className="px-5 py-3.5 text-sm font-semibold text-white bg-[#191b22] hover:bg-[#232630] border border-[#2f3445] hover:border-[#ea1d24]/60 rounded-lg transition-colors inline-flex items-center gap-2 subtle-lift whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4 text-[#ea1d24]" aria-hidden="true" />
                <span>View Free Workshops</span>
                <span className="free-badge-animated px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider text-emerald-950 bg-emerald-400">FREE</span>
              </a>
            </div>
          </div>

          {/* Right Column: Practical Program Tracks */}
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
              Available Workshop Tracks
            </div>

            {tracks.map((track) => (
              <div
                key={track.title}
                className="bg-[#14161e] border border-[#232733] rounded-xl p-6 hover:border-[#383d4f] transition-colors subtle-lift"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className="text-base font-bold text-white">{track.title}</h3>
                  <span className="text-xs font-mono text-neutral-400 bg-[#1a1d27] px-2.5 py-1 rounded border border-[#2b3040]">
                    {track.duration}
                  </span>
                </div>

                <p className="text-xs font-medium text-neutral-300 mb-2">{track.focus}</p>
                <p className="text-xs text-neutral-400 mb-4">{track.description}</p>

                <div className="pt-3 border-t border-[#232733] grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {track.topics.map((topic, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-xs text-neutral-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#ea1d24]" />
                      <span>{topic}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
