import React from 'react';
import { Mail, ShieldCheck, ArrowUp } from 'lucide-react';
import { servicesData } from '../data/servicesData';
import { ROUTE_PATHS } from '../utils/router';

/**
 * Editable Social Media URLs configuration for Xenosis IT Solutions.
 * Replace the placeholder URLs below with your official company profile links.
 */
export const SOCIAL_LINKS = {
  linkedin: 'https://www.linkedin.com/company/xenosis-it-solutions/',
  instagram: 'https://www.instagram.com/xenosis_itsolutions/',
  youtube: 'https://www.youtube.com/@XenosisITSolutions',
  // twitter: 'https://x.com/YOUR-HANDLE',
  // facebook: 'https://www.facebook.com/YOUR-PAGE',
};

interface FooterProps {
  onNavigate: (to: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, to: string) => {
    e.preventDefault();
    onNavigate(to);
  };

  const socialItems = [
    {
      name: 'LinkedIn',
      ariaLabel: 'Xenosis on LinkedIn',
      href: SOCIAL_LINKS.linkedin,
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      ),
    },
    {
      name: 'Instagram',
      ariaLabel: 'Xenosis on Instagram',
      href: SOCIAL_LINKS.instagram,
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
        </svg>
      ),
    },
    {
      name: 'YouTube',
      ariaLabel: 'Xenosis on YouTube',
      href: SOCIAL_LINKS.youtube,
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      ),
    },
    // {
    //   name: 'X (Twitter)',
    //   ariaLabel: 'Xenosis on X (Twitter)',
    //   href: SOCIAL_LINKS.twitter,
    //   icon: (
    //     <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
    //       <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    //     </svg>
    //   ),
    // },
    // {
    //   name: 'Facebook',
    //   ariaLabel: 'Xenosis on Facebook',
    //   href: SOCIAL_LINKS.facebook,
    //   icon: (
    //     <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
    //       <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
    //     </svg>
    //   ),
    // },
  ];

  return (
    <footer className="bg-[#0a0b0e] border-t border-[#1a1c24] text-neutral-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Col 1: Brand, Exact Logo & Tagline (Col 5) */}
          <div className="lg:col-span-5 space-y-4">
            <a
              href={ROUTE_PATHS.HOME}
              onClick={(e) => handleLinkClick(e, ROUTE_PATHS.HOME)}
              className="inline-flex items-center gap-3 focus-visible:rounded"
            >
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
            </a>

            <p className="text-sm font-medium text-neutral-300">
              &ldquo;Engineering Excellence, Every Solution, Every Time.&rdquo;
            </p>

            <p className="text-xs text-neutral-400 leading-relaxed max-w-md">
              Software engineering firm in India building AI-based web applications, mobile apps, search and answer
              engine foundations, and autonomous workflows.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#12141a] border border-[#232733] text-neutral-300 text-xs">
              <ShieldCheck className="w-4 h-4 text-[#ea1d24]" />
              <span>MSME Registered • Udyam Verified</span>
            </div>
          </div>

          {/* Col 2: Quick Links (Home, 5 Service Pages, Terms & Conditions, Contact) */}
          <div className="lg:col-span-3 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-white">Quick Links</div>
            <ul className="space-y-2">
              <li>
                <a
                  href={ROUTE_PATHS.HOME}
                  onClick={(e) => handleLinkClick(e, ROUTE_PATHS.HOME)}
                  className="hover:text-white transition-colors"
                >
                  Home
                </a>
              </li>
              {servicesData.map((svc) => (
                <li key={svc.slug}>
                  <a
                    href={svc.route}
                    onClick={(e) => handleLinkClick(e, svc.route)}
                    className="hover:text-white transition-colors"
                  >
                    {svc.navLabel}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/#training"
                  onClick={(e) => handleLinkClick(e, '/#training')}
                  className="hover:text-white transition-colors"
                >
                  Training &amp; Certifications
                </a>
              </li>
              <li>
                <a
                  href={ROUTE_PATHS.TERMS}
                  onClick={(e) => handleLinkClick(e, ROUTE_PATHS.TERMS)}
                  className="hover:text-white transition-colors"
                >
                  Terms &amp; Conditions
                </a>
              </li>
              <li>
                <a
                  href="/#contact"
                  onClick={(e) => handleLinkClick(e, '/#contact')}
                  className="hover:text-white transition-colors"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Direct Contact & Social Links */}
          <div className="lg:col-span-4 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-white">Direct Technical Inquiries</div>
            <p className="text-xs text-neutral-400">
              Reach out directly to speak with an engineer about project scope, timelines, or existing applications.
            </p>
            <div>
              <a
                href="mailto:info@xenosis.in"
                className="text-sm font-semibold text-white hover:text-[#ea1d24] transition-colors inline-flex items-center gap-2 focus-visible:rounded"
              >
                <Mail className="w-4 h-4 text-[#ea1d24]" />
                <span>info@xenosis.in</span>
              </a>
            </div>

            {/* Social Icons (44px round tap targets, white icon -> red on hover, visible keyboard focus) */}
            <div className="pt-2">
              <div className="flex flex-wrap items-center gap-2.5">
                {socialItems.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.ariaLabel}
                    className="w-11 h-11 rounded-full bg-[#14161e] border border-[#232733] text-white hover:text-[#ea1d24] hover:border-[#ea1d24] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#ea1d24] focus-visible:outline-offset-2"
                  >
                    {item.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-[#1a1c24] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <div>&copy; Xenosis IT Solutions | MSME Registered | Udyam Verified</div>

          <div className="flex items-center gap-6">
            <a href="/robots.txt" className="hover:text-neutral-300 transition-colors">
              robots.txt
            </a>
            <a href="/sitemap.xml" className="hover:text-neutral-300 transition-colors">
              sitemap.xml
            </a>
            <a href="/llms.txt" className="hover:text-neutral-300 transition-colors">
              llms.txt
            </a>
            <button
              type="button"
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
