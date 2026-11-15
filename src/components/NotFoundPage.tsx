import React from 'react';
import { ArrowLeft, Mail } from 'lucide-react';
import { ROUTE_PATHS } from '../utils/router';

interface NotFoundPageProps {
  onNavigate: (to: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate }) => {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <section className="pt-36 pb-28 bg-[#0e0f13] border-b border-[#1f222b]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <div className="text-xs font-mono font-bold uppercase tracking-widest text-[#ea1d24]">Error 404</div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight">
          Page not found.
        </h1>
        <p className="text-base text-neutral-300 leading-relaxed max-w-xl mx-auto">
          The page you requested does not exist or may have moved. Return to the home page or reach out to our team
          directly if you need help finding a service.
        </p>

        <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
          <a
            href={ROUTE_PATHS.HOME}
            onClick={(e) => handleLinkClick(e, ROUTE_PATHS.HOME)}
            className="px-6 py-3.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors inline-flex items-center gap-2 subtle-lift"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </a>

          <a
            href="mailto:info@xenosis.in"
            className="px-6 py-3.5 text-sm font-medium text-neutral-200 hover:text-white bg-[#191b22] hover:bg-[#232630] border border-[#2b2f3d] rounded-lg transition-colors inline-flex items-center gap-2"
          >
            <Mail className="w-4 h-4 text-[#ea1d24]" />
            <span>info@xenosis.in</span>
          </a>
        </div>
      </div>
    </section>
  );
};
