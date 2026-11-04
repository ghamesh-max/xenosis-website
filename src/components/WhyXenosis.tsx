import React from 'react';
import { ShieldCheck, UserCheck, Clock, LifeBuoy } from 'lucide-react';

export const WhyXenosis: React.FC = () => {
  const pillars = [
    {
      title: 'End-to-End Ownership',
      subtitle: 'From architectural draft to production deployment',
      description:
        'We do not hand off half-finished code or push infrastructure responsibilities onto you. We design, write, test, containerize, and release your software, taking complete responsibility for operational readiness.',
      icon: <ShieldCheck className="w-6 h-6 text-[#ea1d24]" />,
    },
    {
      title: 'Direct Access to Engineers',
      subtitle: 'Speak with the builders, not account managers',
      description:
        'When you communicate with Xenosis, you speak directly with the senior developers and architects building your codebase. Technical questions get direct technical answers with zero middle-layer translation loss.',
      icon: <UserCheck className="w-6 h-6 text-[#ea1d24]" />,
    },
    {
      title: 'Honest Timelines',
      subtitle: 'Realistic delivery milestones without false promises',
      description:
        'We do not quote unachievable deadlines to win a contract. We scope projects conservatively, highlight technical risks early, and provide regular, transparent updates with working code demonstrations.',
      icon: <Clock className="w-6 h-6 text-[#ea1d24]" />,
    },
    {
      title: 'Support After Launch',
      subtitle: 'Long-term maintenance, security updates, and store compliance',
      description:
        'Software requires ongoing attention as OS versions evolve, APIs change, and app store policies update. We provide structured post-launch monitoring, dependency maintenance, and bug fixes to keep your system healthy.',
      icon: <LifeBuoy className="w-6 h-6 text-[#ea1d24]" />,
    },
  ];

  return (
    <section id="about" className="py-24 bg-[#0e0f13] border-b border-[#1f222b]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-16">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24] mb-3">
            Why Xenosis
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight text-balance">
            Principled software engineering you can rely on.
          </h2>
          <p className="mt-4 text-base text-neutral-300 leading-relaxed">
            We focus on durable code quality, clear communication, and dependable delivery. No superficial marketing
            promises, no inflated metrics—just experienced software craftsmanship.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="bg-[#14161e] border border-[#232733] rounded-xl p-8 hover:border-[#383d4f] transition-colors subtle-lift"
            >
              <div className="p-3 bg-[#1a1d27] rounded-lg border border-[#2b3040] w-fit mb-5">{pillar.icon}</div>
              <h3 className="text-xl font-bold text-white">{pillar.title}</h3>
              <p className="text-xs font-semibold text-neutral-400 mt-1 mb-3">{pillar.subtitle}</p>
              <p className="text-sm text-neutral-300 leading-relaxed">{pillar.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
