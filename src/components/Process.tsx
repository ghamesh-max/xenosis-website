import React from 'react';
import { Compass, PenTool, Code2, ShieldCheck, ArrowRight } from 'lucide-react';

export const Process: React.FC = () => {
  const steps = [
    {
      step: '01',
      name: 'Understand',
      title: 'Technical Scoping & Architecture',
      description:
        'We analyze your exact requirements, system integrations, and data flows. We define a concrete technical specification and architecture before writing code.',
      deliverables: ['System Architecture Diagram', 'API Contract Specification', 'Timeline & Milestone Plan'],
      icon: <Compass className="w-5 h-5 text-[#ea1d24]" />,
    },
    {
      step: '02',
      name: 'Design',
      title: 'UI/UX & Database Schemas',
      description:
        'We design intuitive, accessible user interfaces and structure relational or document databases for speed, data integrity, and future scale.',
      deliverables: ['Interactive Component Wireframes', 'Database Entity Schemas', 'Design System & Assets'],
      icon: <PenTool className="w-5 h-5 text-[#ea1d24]" />,
    },
    {
      step: '03',
      name: 'Build',
      title: 'Modular Engineering & Tests',
      description:
        'Our engineers write clean, typed code with automated test coverage. We conduct weekly demos so you see working software at every stage.',
      deliverables: ['Production Frontend & Backend', 'Automated Unit & Integration Tests', 'Bi-Weekly Working Demos'],
      icon: <Code2 className="w-5 h-5 text-[#ea1d24]" />,
    },
    {
      step: '04',
      name: 'Launch & Support',
      title: 'Store Publishing & Maintenance',
      description:
        'We handle the complete release to cloud servers, Google Play Store, and Apple App Store, followed by proactive monitoring, patches, and updates.',
      deliverables: ['Live Cloud Deployment', 'App Store & Play Store Approval', 'Post-Launch Technical Support'],
      icon: <ShieldCheck className="w-5 h-5 text-[#ea1d24]" />,
    },
  ];

  return (
    <section id="process" className="py-24 bg-[#0e0f13] border-b border-[#1f222b]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-16">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24] mb-3">
            Execution Methodology
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight text-balance">
            Understand → Design → Build → Launch & Support.
          </h2>
          <p className="mt-4 text-base text-neutral-300 leading-relaxed">
            A structured engineering pipeline with clear milestones, direct developer communication, and full technical
            transparency at every step.
          </p>
        </div>

        {/* Process Steps Pipeline */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {steps.map((item, index) => (
            <div
              key={item.step}
              className="bg-[#14161e] border border-[#232733] rounded-xl p-6 relative flex flex-col justify-between hover:border-[#383d4f] transition-colors subtle-lift"
            >
              <div>
                {/* Step Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-[#1a1d27] rounded-lg border border-[#2b3040]">{item.icon}</div>
                    <span className="text-xs font-semibold text-neutral-300 tracking-wide">{item.name}</span>
                  </div>
                  <span className="text-xl font-bold font-mono text-[#ea1d24]">{item.step}</span>
                </div>

                <h3 className="text-base font-bold text-white mb-2">{item.title}</h3>
                <p className="text-xs text-neutral-300 leading-relaxed mb-6">{item.description}</p>
              </div>

              {/* Deliverables */}
              <div className="pt-4 border-t border-[#232733] space-y-1.5">
                <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider block mb-1">
                  Outputs
                </span>
                {item.deliverables.map((del, dIdx) => (
                  <div key={dIdx} className="text-xs text-neutral-300 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ea1d24]" />
                    <span>{del}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
