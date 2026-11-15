import React from 'react';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Compass,
  PenTool,
  Code2,
  ShieldCheck,
  Mail,
  UserCheck,
  LifeBuoy,
  Layers,
} from 'lucide-react';
import { ServicePageData, getOtherServices } from '../data/servicesData';
import { ROUTE_PATHS } from '../utils/router';
import { ServiceHeroVisual } from './ServiceHeroVisual';

interface ServiceDetailPageProps {
  service: ServicePageData;
  onNavigate: (to: string, serviceTitle?: string) => void;
}

export const ServiceDetailPage: React.FC<ServiceDetailPageProps> = ({ service, onNavigate }) => {
  const otherServices = getOtherServices(service.slug);

  const howWeWorkSteps = [
    {
      step: '01',
      name: 'Understand',
      detail: 'We review your goals, constraints, and existing tools before proposing a scope and timeline.',
      icon: <Compass className="w-5 h-5 text-[#ea1d24]" />,
    },
    {
      step: '02',
      name: 'Design',
      detail: 'We map out screens, data structures, and integrations clearly so nothing is left vague.',
      icon: <PenTool className="w-5 h-5 text-[#ea1d24]" />,
    },
    {
      step: '03',
      name: 'Build',
      detail: 'Our engineers write, test, and demonstrate working milestones directly with you.',
      icon: <Code2 className="w-5 h-5 text-[#ea1d24]" />,
    },
    {
      step: '04',
      name: 'Launch and Support',
      detail: 'We deploy to production or app stores and stay available for monitoring, fixes, and updates.',
      icon: <ShieldCheck className="w-5 h-5 text-[#ea1d24]" />,
    },
  ];

  const whyPoints = [
    {
      title: 'One team end to end',
      detail: 'Design, engineering, testing, deployment, and store release handled together without handoff gaps.',
      icon: <Layers className="w-5 h-5 text-[#ea1d24]" />,
    },
    {
      title: 'Direct communication with engineers',
      detail: 'You speak straight to the people writing and maintaining your software, not an intermediary layer.',
      icon: <UserCheck className="w-5 h-5 text-[#ea1d24]" />,
    },
    {
      title: 'Support after launch',
      detail: 'Ongoing updates, bug fixes, monitoring, and compliance maintenance once your software is live.',
      icon: <LifeBuoy className="w-5 h-5 text-[#ea1d24]" />,
    },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string, serviceTitle?: string) => {
    e.preventDefault();
    onNavigate(path, serviceTitle);
  };

  const scrollToHowWeWork = () => {
    const el = document.getElementById('how-we-work');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-[#0e0f13]">
      {/* Breadcrumb + Service Hero */}
      <section className="pt-28 pb-20 md:pt-36 md:pb-24 border-b border-[#1f222b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb: Home / Services / Page name */}
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
              <li>
                <a
                  href={ROUTE_PATHS.HOME}
                  onClick={(e) => handleLinkClick(e, ROUTE_PATHS.HOME)}
                  className="hover:text-white transition-colors"
                >
                  Home
                </a>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
              </li>
              <li>
                <a
                  href="/#services"
                  onClick={(e) => handleLinkClick(e, '/#services')}
                  className="hover:text-white transition-colors"
                >
                  Services
                </a>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
              </li>
              <li className="text-white font-medium" aria-current="page">
                {service.navLabel}
              </li>
            </ol>
          </nav>

          {/* Hero Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
                {service.navLabel}
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight leading-[1.15] text-balance">
                {service.heroTitle}
              </h1>

              <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
                {service.heroSubtitle}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <a
                  href="/#contact"
                  onClick={(e) => handleLinkClick(e, '/#contact', service.title)}
                  className="px-6 py-3.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] rounded-lg transition-colors inline-flex items-center gap-2 subtle-lift shadow-sm"
                >
                  <span>Discuss Your Project</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={scrollToHowWeWork}
                  className="px-6 py-3.5 text-sm font-medium text-neutral-200 hover:text-white bg-[#191b22] hover:bg-[#232630] border border-[#2b2f3d] rounded-lg transition-colors subtle-lift cursor-pointer"
                >
                  See How We Work
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <ServiceHeroVisual visualType={service.visualType} />
            </div>
          </div>
        </div>
      </section>

      {/* What we build / What we do / What is included */}
      <section className="py-20 border-b border-[#1f222b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {service.whatSectionTitle}
            </h2>
            <p className="mt-3 text-base text-neutral-300 leading-relaxed">{service.whatSectionIntro}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {service.whatItems.map((item) => (
              <div
                key={item.title}
                className="bg-[#14161e] border border-[#232733] rounded-xl p-6 hover:border-[#383d4f] transition-colors subtle-lift"
              >
                <div className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-[#ea1d24] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-base font-semibold text-white">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed mt-2">{item.detail}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Honest note (for AEO & SEO) */}
          {service.honestNote && (
            <div className="mt-8 p-5 rounded-xl bg-[#14161e] border border-[#2b3040] max-w-3xl">
              <p className="text-sm font-medium text-white">{service.honestNote}</p>
            </div>
          )}

          {/* Principles block (for Agentic AI Development) */}
          {service.principles && (
            <div className="mt-12 pt-10 border-t border-[#1f222b]">
              <h3 className="text-xl font-bold text-white mb-6">{service.principles.heading}</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {service.principles.items.map((p, idx) => (
                  <div
                    key={p.title}
                    className="bg-[#14161e] border border-[#232733] rounded-xl p-6 space-y-2"
                  >
                    <div className="text-xs font-mono font-bold text-[#ea1d24]">0{idx + 1}</div>
                    <h4 className="text-base font-semibold text-white">{p.title}</h4>
                    <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">{p.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* How we work (4 steps) */}
      <section id="how-we-work" className="py-20 border-b border-[#1f222b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24] mb-2">
              How we work
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Understand → Design → Build → Launch and Support
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {howWeWorkSteps.map((s) => (
              <div
                key={s.step}
                className="bg-[#14161e] border border-[#232733] rounded-xl p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="p-2 bg-[#1a1d27] rounded-lg border border-[#2b3040]">{s.icon}</div>
                  <span className="text-lg font-bold font-mono text-[#ea1d24]">{s.step}</span>
                </div>
                <h3 className="text-base font-bold text-white">{s.name}</h3>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">{s.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Small Why Xenosis block (3 honest points) */}
      <section className="py-20 border-b border-[#1f222b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Why Xenosis</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {whyPoints.map((point) => (
              <div
                key={point.title}
                className="bg-[#14161e] border border-[#232733] rounded-xl p-6 space-y-3"
              >
                <div className="p-2 bg-[#1a1d27] rounded-lg border border-[#2b3040] w-fit">{point.icon}</div>
                <h3 className="text-base font-bold text-white">{point.title}</h3>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">{point.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visible FAQ section */}
      <section className="py-20 border-b border-[#1f222b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="max-w-4xl space-y-4">
            {service.faqs.map((faq) => (
              <div
                key={faq.question}
                className="bg-[#14161e] border border-[#232733] rounded-xl p-6 space-y-2"
              >
                <h3 className="text-base sm:text-lg font-semibold text-white">{faq.question}</h3>
                <p className="text-sm text-neutral-300 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA band */}
      <section className="py-16 border-b border-[#1f222b] bg-[#11131a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Tell us what you need
              </h2>
              <p className="text-sm sm:text-base text-neutral-300">
                Write to us with a short overview of your project and we will arrange a direct call with an engineer.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <a
                href="mailto:info@xenosis.in"
                className="px-6 py-3.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors inline-flex items-center gap-2 subtle-lift"
              >
                <Mail className="w-4 h-4" />
                <span>info@xenosis.in</span>
              </a>
              <a
                href="/#contact"
                onClick={(e) => handleLinkClick(e, '/#contact', service.title)}
                className="px-5 py-3.5 text-sm font-medium text-neutral-200 hover:text-white bg-[#191b22] hover:bg-[#232630] border border-[#2b2f3d] rounded-lg transition-colors"
              >
                Project Brief Form
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Other services links to the remaining 4 pages */}
      <section className="py-20 border-b border-[#1f222b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-8">Other services</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {otherServices.map((other) => (
              <a
                key={other.slug}
                href={other.route}
                onClick={(e) => handleLinkClick(e, other.route)}
                className="bg-[#14161e] border border-[#232733] hover:border-[#ea1d24] rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors subtle-lift group"
              >
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-white group-hover:text-[#ea1d24] transition-colors">
                    {other.navLabel}
                  </h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">{other.homeSummary}</p>
                </div>
                <span className="text-xs font-semibold text-white inline-flex items-center gap-1">
                  Learn more <ArrowRight className="w-3.5 h-3.5 text-[#ea1d24]" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
