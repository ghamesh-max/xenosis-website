import React from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck, Terminal, Cpu, Cloud, Smartphone, Globe } from 'lucide-react';

interface HeroProps {
  onStartProject: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onStartProject }) => {
  return (
    <section
      id="hero"
      className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden bg-[#0e0f13] border-b border-[#1f222b]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Heading, Subtitle, CTAs & Trust Line */}
          <div className="lg:col-span-7 space-y-6">
            {/* Tagline / Subtitle */}
            <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
              Engineering Excellence, Every Solution, Every Time.
            </div>

            {/* Main H1 Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] font-bold text-white tracking-tight leading-[1.15] text-balance">
              We build AI-powered software and take it all the way to launch.
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
              Xenosis IT Solutions helps companies build web apps, mobile apps and AI agents, from first idea to live
              deployment.
            </p>

            {/* Primary Action Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                onClick={onStartProject}
                className="px-6 py-3.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] rounded-lg transition-colors flex items-center gap-2 subtle-lift shadow-sm cursor-pointer"
              >
                <span>Start Your Project</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#services"
                className="px-6 py-3.5 text-sm font-medium text-neutral-200 hover:text-white bg-[#191b22] hover:bg-[#232630] border border-[#2b2f3d] rounded-lg transition-colors subtle-lift"
              >
                See What We Do
              </a>
            </div>

            {/* Trust Line */}
            <div className="pt-4 border-t border-[#1f222b] flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-neutral-400">
              <div className="flex items-center gap-1.5 font-medium text-neutral-200">
                <ShieldCheck className="w-4 h-4 text-[#ea1d24]" />
                <span>MSME Registered • Udyam Verified</span>
              </div>
              <span className="hidden sm:inline text-neutral-600">|</span>
              <span className="text-neutral-400">Government of India Enterprise Portal</span>
              <span className="hidden sm:inline text-neutral-600">|</span>
              <span className="text-neutral-400">Direct Engineer Collaboration</span>
            </div>
          </div>

          {/* Right Column: Clean Architectural Delivery Blueprint (No blobs/orbs/neon) */}
          <div className="lg:col-span-5">
            <div className="bg-[#14161d] border border-[#242733] rounded-xl p-6 sm:p-7 shadow-lg space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#242733]">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#ea1d24]" />
                  <span className="text-xs font-semibold text-neutral-200 uppercase tracking-wide">
                    Engineering Pipeline
                  </span>
                </div>
                <span className="text-xs font-mono text-neutral-400">Phase 01–04 Complete</span>
              </div>

              {/* Technical Capability Blocks */}
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-[#191c25] border border-[#262a37] flex items-start gap-3">
                  <Globe className="w-5 h-5 text-[#ea1d24] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold text-white">Production Web Platforms</h3>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      TypeScript, React/Next.js, Python backends, and sub-second Core Web Vitals.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#191c25] border border-[#262a37] flex items-start gap-3">
                  <Smartphone className="w-5 h-5 text-[#ea1d24] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold text-white">Mobile Apps & Store Publishing</h3>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      Google Play Store and Apple App Store compliance, review clearance, and updates.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#191c25] border border-[#262a37] flex items-start gap-3">
                  <Cpu className="w-5 h-5 text-[#ea1d24] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold text-white">Agentic AI & Workflow Automation</h3>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      Deterministic tools, safe API execution loops, and structured knowledge retrieval.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#191c25] border border-[#262a37] flex items-start gap-3">
                  <Cloud className="w-5 h-5 text-[#ea1d24] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold text-white">Cloud Hosting & Observability</h3>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      Automated CI/CD pipelines, containerized deployments, and continuous system monitoring.
                    </p>
                  </div>
                </div>
              </div>

              {/* Quality Standards Guarantee */}
              <div className="pt-2 flex items-center justify-between text-xs text-neutral-400 border-t border-[#242733]">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#ea1d24]" />
                  <span>Transparent Code Ownership</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#ea1d24]" />
                  <span>Fixed Milestones</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
