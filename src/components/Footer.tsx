import React from 'react';
import { Mail, ShieldCheck, ArrowUp } from 'lucide-react';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0a0b0e] border-t border-[#1a1c24] text-neutral-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Col 1: Brand, Exact Logo & Tagline (Col 5) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/logo_f53aa2a1.png"
                alt="Xenosis IT Solutions official emblem"
                className="w-10 h-10 object-contain rounded-md"
                width="40"
                height="40"
              />
              <div className="flex items-baseline gap-1.5 whitespace-nowrap">
                <span className="text-xl font-bold text-[#ea1d24]">XENOSIS</span>
                <span className="text-xl font-semibold text-white">IT SOLUTIONS</span>
              </div>
            </div>

            <p className="text-sm font-medium text-neutral-300">
              "Engineering Excellence, Every Solution, Every Time."
            </p>

            <p className="text-xs text-neutral-400 leading-relaxed max-w-md">
              Full-lifecycle software engineering firm headquartered in India. Specialized in AI web applications, mobile
              systems, autonomous agents, and enterprise store publishing.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#12141a] border border-[#232733] text-neutral-300 text-xs">
              <ShieldCheck className="w-4 h-4 text-[#ea1d24]" />
              <span>MSME Certified • Registered under Udyam</span>
            </div>
          </div>

          {/* Col 2: Navigation Links (Col 3) */}
          <div className="lg:col-span-3 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-white">Navigation</div>
            <ul className="space-y-2">
              <li>
                <a href="#services" className="hover:text-white transition-colors">
                  Services & Capabilities
                </a>
              </li>
              <li>
                <a href="#process" className="hover:text-white transition-colors">
                  Engineering Process
                </a>
              </li>
              <li>
                <a href="#training" className="hover:text-white transition-colors">
                  Training & Certifications
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-white transition-colors">
                  Why Xenosis
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  Frequently Asked Questions
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-white transition-colors">
                  Contact & Inquiries
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Technical Capabilities & Direct Contact (Col 4) */}
          <div className="lg:col-span-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-white">Direct Technical Inquiries</div>
            <p className="text-xs text-neutral-400">
              Reach out directly to speak with an engineer about technical specifications or project scopes.
            </p>
            <div className="pt-1">
              <a
                href="mailto:info@xenosis.in"
                className="text-sm font-semibold text-white hover:text-[#ea1d24] transition-colors flex items-center gap-2"
              >
                <Mail className="w-4 h-4 text-[#ea1d24]" />
                <span>info@xenosis.in</span>
              </a>
            </div>
            <div className="text-xs text-neutral-500 pt-2">
              India • Operating across IST, UTC, and global client business hours.
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-[#1a1c24] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <div>
            © {new Date().getFullYear()} Xenosis IT Solutions. All rights reserved.
          </div>

          <div className="flex items-center gap-6">
            <a href="/robots.txt" className="hover:text-neutral-400 transition-colors">
              robots.txt
            </a>
            <a href="/sitemap.xml" className="hover:text-neutral-400 transition-colors">
              sitemap.xml
            </a>
            <a href="/llms.txt" className="hover:text-neutral-400 transition-colors">
              llms.txt
            </a>
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              aria-label="Back to top"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
