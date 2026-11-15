import React from 'react';
import { ChevronRight } from 'lucide-react';
import { ROUTE_PATHS } from '../utils/router';

interface TermsAndConditionsPageProps {
  onNavigate: (to: string) => void;
}

export const TermsAndConditionsPage: React.FC<TermsAndConditionsPageProps> = ({ onNavigate }) => {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  const sections = [
    {
      title: '1. Acceptance of terms',
      body: 'By accessing this website (xenosis.in) or engaging Xenosis IT Solutions for software development, consulting, or technical services, you agree to these Terms & Conditions. If you are entering into these terms on behalf of a company or organization, you confirm that you have authority to bind that entity.',
    },
    {
      title: '2. Our services',
      body: 'Xenosis IT Solutions provides custom software engineering and technical services, including AI-based web applications, Search Engine Optimization (SEO) and Answer Engine Optimization (AEO), mobile app development, agentic AI workflows, and deployment and store release support. Specific deliverables for any client engagement are governed by a separate written proposal or statement of work.',
    },
    {
      title: '3. Proposals, scope and changes',
      body: 'All project work is defined by a written proposal or service agreement approved by both parties before work begins. If you request additional features, integrations, or changes outside the agreed scope, we will review the impact together and confirm any adjustments to cost and timeline in writing before proceeding.',
    },
    {
      title: '4. Fees and payments',
      body: 'Fees, currency, billing schedule, and payment milestones are as stated in the agreed proposal or invoice. Applicable taxes, including GST where required under Indian law [TO CONFIRM], will be itemized on invoices. Payment schedules and late-payment terms are as specified in your individual agreement [TO CONFIRM].',
    },
    {
      title: '5. Client responsibilities',
      body: 'Timely delivery depends on your active participation. You agree to provide timely feedback, accurate business content, brand assets, required credentials, cloud or developer store access, and stage approvals. Delays in providing inputs or approvals may extend the project schedule accordingly.',
    },
    {
      title: '6. Intellectual property',
      body: 'Full ownership of custom source code and project deliverables created specifically for you transfers to you upon receipt of full and final payment, unless otherwise agreed in writing. Third-party services, commercial SDKs, and open-source software components remain subject to their own respective licences.',
    },
    {
      title: '7. Confidentiality',
      body: 'Both parties agree to treat non-public business, technical, financial, and user information shared during a project as confidential, using it only to perform obligations under the engagement. Confidentiality obligations do not apply to information that is publicly available without breach or required to be disclosed by law.',
    },
    {
      title: '8. Third-party services',
      body: 'Projects commonly rely on third-party infrastructure and providers, such as cloud hosting platforms, domain registrars, Google Play Store, Apple App Store, payment gateways, and third-party AI model APIs. These third-party providers operate under their own separate terms of service, review policies, and direct fees, which remain the client’s responsibility.',
    },
    {
      title: '9. Warranties and limitation of liability',
      body: 'We perform our engineering work with reasonable professional skill and care. However, software relies on external systems, networks, and third-party platforms outside our control, and we do not warrant uninterrupted third-party operation or specific commercial outcomes such as search rankings. To the extent permitted by applicable law, any aggregate liability cap and post-launch defect window are as specified in your written agreement [TO CONFIRM].',
    },
    {
      title: '10. Termination',
      body: 'Either party may terminate an engagement in accordance with the notice period and conditions set out in the written proposal or agreement [TO CONFIRM]. Upon termination, the client pays for work completed and approved expenses incurred up to the termination date, and any paid deliverables are handed over as agreed.',
    },
    {
      title: '11. Governing law and jurisdiction',
      body: 'These Terms & Conditions are governed by the laws of India. Any disputes arising out of or relating to these terms shall be subject to the exclusive jurisdiction of the courts in [TO CONFIRM], India.',
    },
    {
      title: '12. Changes to these terms',
      body: 'We may update these Terms & Conditions from time to time to reflect changes in our services or legal requirements. Updates take effect when posted on this page with an updated date. Ongoing client engagements continue under the terms agreed when that project was signed unless both parties agree otherwise.',
    },
    {
      title: '13. Contact',
      body: 'If you have questions about these Terms & Conditions or wish to clarify any clause before starting a project, please write to us at info@xenosis.in.',
    },
  ];

  return (
    <div className="bg-[#0e0f13] pt-28 pb-24 border-b border-[#1f222b]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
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
            <li className="text-white font-medium" aria-current="page">
              Terms &amp; Conditions
            </li>
          </ol>
        </nav>

        {/* Page Header */}
        <header className="pb-8 mb-10 border-b border-[#1f222b] space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">Legal</div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">Terms &amp; Conditions</h1>
          <p className="text-sm text-neutral-400 font-mono">Last updated: [DATE]</p>
          <p className="text-sm sm:text-base text-neutral-300 leading-relaxed pt-2">
            These terms outline how Xenosis IT Solutions works with clients on software engineering, AI, SEO/AEO, and
            deployment engagements. Items marked <span className="font-mono text-white">[TO CONFIRM]</span> will be
            finalized by legal counsel prior to publication.
          </p>
        </header>

        {/* Terms Sections */}
        <div className="space-y-8">
          {sections.map((section) => (
            <section key={section.title} className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">{section.title}</h2>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                {section.title === '13. Contact' ? (
                  <>
                    If you have questions about these Terms &amp; Conditions or wish to clarify any clause before starting
                    a project, please write to us at{' '}
                    <a href="mailto:info@xenosis.in" className="text-[#ea1d24] hover:underline font-medium">
                      info@xenosis.in
                    </a>
                    .
                  </>
                ) : (
                  section.body
                )}
              </p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
