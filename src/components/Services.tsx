import React from 'react';
import { servicesData } from '../data/servicesData';
import { Bot, Search, Smartphone, Layers, Rocket, GraduationCap, Check, ArrowUpRight } from 'lucide-react';

interface ServicesProps {
  onSelectService: (serviceTitle: string) => void;
}

export const Services: React.FC<ServicesProps> = ({ onSelectService }) => {
  return (
    <section id="services" className="py-24 bg-[#0e0f13] border-b border-[#1f222b]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-16">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24] mb-3">
            Technical Capabilities
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight text-balance">
            Software engineering services built for production reliability.
          </h2>
          <p className="mt-4 text-base text-neutral-300 leading-relaxed">
            From modern web systems and native mobile apps to autonomous AI workflows and store releases, we deliver
            well-tested software engineered to run without constant maintenance friction.
          </p>
        </div>

        {/* Varied Layout: 2 Featured Deep Cards + 3 Middle Capabilities + 1 Wide Training & Certification Banner */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
          {/* Card 1: AI-Based Web Applications (Col-span 7) */}
          <div className="lg:col-span-7 bg-[#14161e] border border-[#232733] rounded-xl p-7 flex flex-col justify-between hover:border-[#383d4f] transition-colors subtle-lift">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-2.5 bg-[#1a1d27] rounded-lg border border-[#2b3040]">
                  <Layers className="w-6 h-6 text-[#ea1d24]" />
                </div>
                <span className="text-xs font-mono text-neutral-400">Production Web</span>
              </div>
              <h3 className="text-xl font-bold text-white">AI-Based Web Applications</h3>
              <p className="text-sm font-medium text-neutral-400 mt-1 mb-4">
                Full-stack web software with deeply integrated machine learning models
              </p>
              <p className="text-sm text-neutral-300 leading-relaxed mb-6">
                We develop fast, responsive frontends connected to robust APIs that leverage AI where it genuinely adds
                utility—such as semantic classification, intelligent search, data summarization, and domain-specific
                recommendations.
              </p>

              <div className="space-y-2 mb-6 border-t border-[#232733] pt-4">
                <div className="text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2">
                  Key Deliverables
                </div>
                {servicesData[0].deliverables.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-neutral-300">
                    <Check className="w-4 h-4 text-[#ea1d24] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#232733]">
              <div className="flex flex-wrap gap-2 text-xs font-mono text-neutral-400">
                <span>React</span>
                <span>·</span>
                <span>FastAPI</span>
                <span>·</span>
                <span>PostgreSQL</span>
              </div>
              <button
                onClick={() => onSelectService('AI-Based Web Applications')}
                className="text-xs font-semibold text-white hover:text-[#ea1d24] flex items-center gap-1 transition-colors cursor-pointer"
              >
                Discuss Web App <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card 2: Agentic AI Development (Col-span 5) */}
          <div className="lg:col-span-5 bg-[#14161e] border border-[#232733] rounded-xl p-7 flex flex-col justify-between hover:border-[#383d4f] transition-colors subtle-lift">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-2.5 bg-[#1a1d27] rounded-lg border border-[#2b3040]">
                  <Bot className="w-6 h-6 text-[#ea1d24]" />
                </div>
                <span className="text-xs font-mono text-neutral-400">Agentic Workflows</span>
              </div>
              <h3 className="text-xl font-bold text-white">Agentic AI Development</h3>
              <p className="text-sm font-medium text-neutral-400 mt-1 mb-4">
                Agents that handle real business workflows
              </p>
              <p className="text-sm text-neutral-300 leading-relaxed mb-6">
                Automate multi-step processes with AI agents that interface with your databases, run deterministic
                scripts, execute verified API calls, and maintain strict security guardrails.
              </p>

              <div className="space-y-2 mb-6 border-t border-[#232733] pt-4">
                <div className="text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2">
                  Key Deliverables
                </div>
                {servicesData[3].deliverables.slice(0, 3).map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-neutral-300">
                    <Check className="w-4 h-4 text-[#ea1d24] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#232733]">
              <div className="flex flex-wrap gap-2 text-xs font-mono text-neutral-400">
                <span>LangGraph</span>
                <span>·</span>
                <span>Python</span>
                <span>·</span>
                <span>APIs</span>
              </div>
              <button
                onClick={() => onSelectService('Agentic AI Development')}
                className="text-xs font-semibold text-white hover:text-[#ea1d24] flex items-center gap-1 transition-colors cursor-pointer"
              >
                Discuss Agents <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card 3: AEO & SEO Optimization (Col-span 4) */}
          <div className="lg:col-span-4 bg-[#14161e] border border-[#232733] rounded-xl p-6 flex flex-col justify-between hover:border-[#383d4f] transition-colors subtle-lift">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-[#1a1d27] rounded-lg border border-[#2b3040]">
                  <Search className="w-5 h-5 text-[#ea1d24]" />
                </div>
                <span className="text-xs font-mono text-neutral-400">AEO & SEO</span>
              </div>
              <h3 className="text-lg font-bold text-white">AEO & SEO Optimization</h3>
              <p className="text-xs font-medium text-neutral-400 mt-1 mb-3">
                Get found on Google and cited by ChatGPT, Gemini, Perplexity
              </p>
              <p className="text-xs text-neutral-300 leading-relaxed mb-4">
                We structure your website data with comprehensive JSON-LD graphs and semantic clarity so search engines
                index you and AI answer engines cite your services directly.
              </p>
              <ul className="space-y-1.5 text-xs text-neutral-300 mb-4">
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#ea1d24]" /> Schema.org entity graphs
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#ea1d24]" /> Sub-second Core Web Vitals
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#ea1d24]" /> Conversational AI readiness
                </li>
              </ul>
            </div>
            <button
              onClick={() => onSelectService('AEO & SEO Optimization')}
              className="text-xs font-semibold text-neutral-200 hover:text-[#ea1d24] flex items-center gap-1 pt-3 border-t border-[#232733] transition-colors cursor-pointer"
            >
              Optimize Your Visibility <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Card 4: Android & iOS Mobile Apps (Col-span 4) */}
          <div className="lg:col-span-4 bg-[#14161e] border border-[#232733] rounded-xl p-6 flex flex-col justify-between hover:border-[#383d4f] transition-colors subtle-lift">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-[#1a1d27] rounded-lg border border-[#2b3040]">
                  <Smartphone className="w-5 h-5 text-[#ea1d24]" />
                </div>
                <span className="text-xs font-mono text-neutral-400">Mobile Engineering</span>
              </div>
              <h3 className="text-lg font-bold text-white">Android & iOS Mobile Apps</h3>
              <p className="text-xs font-medium text-neutral-400 mt-1 mb-3">
                Native responsiveness with reliable offline capabilities
              </p>
              <p className="text-xs text-neutral-300 leading-relaxed mb-4">
                Engineering high-framerate mobile applications in Flutter, React Native, or native Kotlin/Swift. Built
                with offline sync, local caching, and smooth hardware sensor integrations.
              </p>
              <ul className="space-y-1.5 text-xs text-neutral-300 mb-4">
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#ea1d24]" /> Cross-platform or native codebases
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#ea1d24]" /> Offline SQLite / Room databases
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#ea1d24]" /> Native push notifications
                </li>
              </ul>
            </div>
            <button
              onClick={() => onSelectService('Android & iOS Mobile Apps')}
              className="text-xs font-semibold text-neutral-200 hover:text-[#ea1d24] flex items-center gap-1 pt-3 border-t border-[#232733] transition-colors cursor-pointer"
            >
              Build Mobile App <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Card 5: Development to Deployment & Store Publishing (Col-span 4) */}
          <div className="lg:col-span-4 bg-[#14161e] border border-[#232733] rounded-xl p-6 flex flex-col justify-between hover:border-[#383d4f] transition-colors subtle-lift">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-[#1a1d27] rounded-lg border border-[#2b3040]">
                  <Rocket className="w-5 h-5 text-[#ea1d24]" />
                </div>
                <span className="text-xs font-mono text-neutral-400">Launch & Stores</span>
              </div>
              <h3 className="text-lg font-bold text-white">Development to Deployment</h3>
              <p className="text-xs font-medium text-neutral-400 mt-1 mb-3">
                Including Play Store and App Store publishing
              </p>
              <p className="text-xs text-neutral-300 leading-relaxed mb-4">
                We handle the complete path to market: cloud server configuration, CI/CD automated test runs, and
                managing Google Play Console and Apple App Store review approvals.
              </p>
              <ul className="space-y-1.5 text-xs text-neutral-300 mb-4">
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#ea1d24]" /> Store compliance & policy approval
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#ea1d24]" /> Automated CI/CD deployment pipelines
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#ea1d24]" /> Cloud infrastructure & monitoring
                </li>
              </ul>
            </div>
            <button
              onClick={() => onSelectService('Development to Deployment')}
              className="text-xs font-semibold text-neutral-200 hover:text-[#ea1d24] flex items-center gap-1 pt-3 border-t border-[#232733] transition-colors cursor-pointer"
            >
              Plan Your Launch <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Card 6: Career Guidance, Workshops, Training & Certifications (Col-span 12 Horizontal Feature) */}
          <div className="lg:col-span-12 bg-[#14161e] border border-[#232733] rounded-xl p-7 hover:border-[#383d4f] transition-colors subtle-lift">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-8 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-[#1a1d27] rounded-lg border border-[#2b3040]">
                    <GraduationCap className="w-5 h-5 text-[#ea1d24]" />
                  </div>
                  <span className="text-xs font-mono text-neutral-400">Education & Industry Training</span>
                </div>
                <h3 className="text-xl font-bold text-white">
                  Career Guidance, Workshops, Training & Certifications
                </h3>
                <p className="text-sm text-neutral-300 leading-relaxed">
                  Hands-on engineering workshops and industry certification tracks for students and early professionals.
                  Practice in real developer sprints, get production code reviews from engineers, and graduate with
                  verifiable technical credentials.
                </p>
                <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs text-neutral-300">
                  <div className="flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-[#ea1d24]" />
                    <span>Live Codebase Practice</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-[#ea1d24]" />
                    <span>Technical Mentorship</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-[#ea1d24]" />
                    <span>Verified Completion Certificates</span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-4 flex flex-col md:items-end justify-center gap-3">
                <button
                  onClick={() => onSelectService('Career Guidance, Workshops, Training & Certifications')}
                  className="px-5 py-3 text-xs font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  <span>Enquire for Students or Teams</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
                <a
                  href="#training"
                  className="text-xs text-neutral-400 hover:text-white transition-colors underline"
                >
                  Explore Detailed Curriculum Below ↓
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
