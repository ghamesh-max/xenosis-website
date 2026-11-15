import React from 'react';
import { servicesData } from '../data/servicesData';
import { Bot, Search, Smartphone, Layers, Rocket, GraduationCap, ArrowRight } from 'lucide-react';

interface ServicesProps {
  onNavigate: (to: string) => void;
}

export const Services: React.FC<ServicesProps> = ({ onNavigate }) => {
  const getServiceIcon = (id: string) => {
    switch (id) {
      case 'ai-web-apps':
        return <Layers className="w-5 h-5 text-[#ea1d24]" />;
      case 'aeo-seo':
        return <Search className="w-5 h-5 text-[#ea1d24]" />;
      case 'mobile-apps':
        return <Smartphone className="w-5 h-5 text-[#ea1d24]" />;
      case 'agentic-ai':
        return <Bot className="w-5 h-5 text-[#ea1d24]" />;
      case 'dev-to-deployment':
        return <Rocket className="w-5 h-5 text-[#ea1d24]" />;
      default:
        return <Layers className="w-5 h-5 text-[#ea1d24]" />;
    }
  };

  const handleLearnMore = (e: React.MouseEvent<HTMLAnchorElement>, route: string) => {
    e.preventDefault();
    onNavigate(route);
  };

  return (
    <section id="services" className="py-24 bg-[#0e0f13] border-b border-[#1f222b]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-14">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24] mb-3">
            Technical Capabilities
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight text-balance">
            Software engineering services built for production reliability.
          </h2>
          <p className="mt-4 text-base text-neutral-300 leading-relaxed">
            From custom web platforms and mobile apps to search visibility and deployment support, explore each
            capability in detail.
          </p>
        </div>

        {/* Short Service Cards Grid: 2 top cards + 3 bottom cards, each linking to its dedicated page */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
          {servicesData.map((service, index) => {
            const colSpanClass = index < 2 ? 'lg:col-span-3' : 'lg:col-span-2';
            return (
              <div
                key={service.id}
                className={`${colSpanClass} bg-[#14161e] border border-[#232733] rounded-xl p-6 flex flex-col justify-between hover:border-[#383d4f] transition-colors subtle-lift`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-2.5 bg-[#1a1d27] rounded-lg border border-[#2b3040]">
                      {getServiceIcon(service.id)}
                    </div>
                    <span className="text-xs font-mono text-neutral-400">
                      {service.techStack.slice(0, 2).join(' · ')}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-white">{service.title}</h3>
                  <p className="mt-2.5 text-sm text-neutral-300 leading-relaxed">{service.homeSummary}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#232733] flex items-center justify-between">
                  <span className="text-xs font-mono text-neutral-400">
                    {service.techStack.slice(0, 3).join(' · ')}
                  </span>
                  <a
                    href={service.route}
                    onClick={(e) => handleLearnMore(e, service.route)}
                    className="text-xs font-semibold text-white hover:text-[#ea1d24] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Learn more</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#ea1d24]" />
                  </a>
                </div>
              </div>
            );
          })}

          <div className="lg:col-span-6 bg-[#14161e] border border-[#232733] rounded-xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-[#383d4f] transition-colors subtle-lift">
            <div className="space-y-2.5 max-w-3xl">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#1a1d27] rounded-lg border border-[#2b3040]">
                  <GraduationCap className="w-5 h-5 text-[#ea1d24]" />
                </div>
                <span className="text-xs font-mono text-neutral-400">
                  Workshops · Engineer Mentorship · Verified Certificates
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white">
                Career Guidance, Workshops, Training &amp; Certifications
              </h3>
              <p className="text-sm text-neutral-300 leading-relaxed">
                Hands-on technical workshops, live project mentorship from working engineers, and career preparation
                programs for students and early-career developers.
              </p>
            </div>

            <div className="shrink-0">
              <a
                href="/#training"
                onClick={(e) => handleLearnMore(e, '/#training')}
                className="text-xs font-semibold text-white hover:text-[#ea1d24] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1a1d27] border border-[#2b3040] hover:border-[#383d4f] transition-colors whitespace-nowrap"
              >
                <span>Explore Training</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#ea1d24]" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
