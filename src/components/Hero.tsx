import React from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { LightTrails } from './LightTrails';

interface HeroProps {
  onStartProject: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onStartProject }) => {
  return (
    <section
      id="hero"
      className="relative min-h-[620px] md:min-h-[92vh] lg:min-h-[95vh] pt-28 pb-20 md:pt-32 md:pb-24 flex items-center overflow-hidden bg-[#262626]"
    >
      <LightTrails />

      {/* Background Office Photography with Eager High-Priority Loading & Subtle 20s Zoom */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <picture className="block w-full h-full hero-bg-zoom">
          <source srcSet="/assets/aistudio/hero-office.webp" type="image/webp" />
          <img
            src="/assets/aistudio/hero-office.jpg"
            alt="Xenosis IT Solutions team working in the office"
            width={1672}
            height={941}
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            className="w-full h-full object-cover object-[71%_24%] md:object-[66%_26%]"
          />
        </picture>
      </div>

      {/* Overlay 1: Light overall dark tint (~15%) to calm the photograph */}
      <div className="absolute inset-0 bg-black/15 pointer-events-none" aria-hidden="true" />

      {/* Overlay 2: Left-side charcoal overlay (~70% far left fading to transparent by middle; stronger on mobile) */}
      <div
        className="absolute inset-0 pointer-events-none md:hidden bg-[linear-gradient(to_right,rgba(20,20,24,0.88)_0%,rgba(20,20,24,0.72)_55%,rgba(20,20,24,0.32)_100%)]"
        aria-hidden="true"
      />
      <div
        className="hidden md:block absolute inset-0 pointer-events-none bg-[linear-gradient(to_right,rgba(24,24,27,0.78)_0%,rgba(24,24,27,0.68)_24%,rgba(24,24,27,0.28)_44%,transparent_58%)]"
        aria-hidden="true"
      />

      {/* Overlay 3: Bottom vignette (transparent at middle to #262626 at bottom edge; stronger on mobile) */}
      <div
        className="absolute inset-0 pointer-events-none md:hidden bg-[linear-gradient(to_top,#262626_0%,rgba(38,38,38,0.92)_28%,rgba(38,38,38,0.58)_56%,transparent_82%)]"
        aria-hidden="true"
      />
      <div
        className="hidden md:block absolute inset-0 pointer-events-none bg-[linear-gradient(to_top,#262626_0%,rgba(38,38,38,0.82)_18%,rgba(38,38,38,0.32)_36%,transparent_52%)]"
        aria-hidden="true"
      />

      {/* Hero Content (Left-aligned, White Text Above Overlays) */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-6 hero-fade-up">
          {/* Tagline / Subtitle */}
          <div className="inline-flex items-center border-l-2 border-[#E50914] pl-3 text-xs font-semibold uppercase tracking-wider text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
            Engineering Excellence, Every Solution, Every Time.
          </div>

          {/* Main H1 Headline */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] font-bold text-white tracking-tight leading-[1.15] text-balance drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]">
            We build AI-powered software and take it all the way to launch.
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-white/95 leading-relaxed max-w-xl drop-shadow-[0_1px_3px_rgba(0,0,0,0.55)]">
            Xenosis IT Solutions helps companies build web apps, mobile apps and AI agents, from first idea to live
            deployment.
          </p>

          {/* Primary Action Buttons */}
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStartProject}
              className="px-6 py-3.5 text-sm font-semibold text-white bg-[#E50914] hover:bg-[#c80710] active:bg-[#a6060d] rounded-lg transition-colors flex items-center gap-2 subtle-lift shadow-md cursor-pointer"
            >
              <span>Start Your Project</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="#services"
              className="px-6 py-3.5 text-sm font-medium text-white bg-[#14161d]/90 hover:bg-[#1e212b] border border-white/25 backdrop-blur-sm rounded-lg transition-colors subtle-lift shadow-sm"
            >
              See What We Do
            </a>
          </div>

          {/* Trust Line */}
          <div className="pt-4 border-t border-white/15 flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-white/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
            <div className="flex items-center gap-1.5 font-medium text-white">
              <ShieldCheck className="w-4 h-4 text-[#E50914] shrink-0" />
              <span>MSME Registered • Udyam Verified</span>
            </div>
            <span className="hidden sm:inline text-white/40">|</span>
            <span>Direct Engineer Collaboration</span>
          </div>
        </div>
      </div>

      {/* Thin Red Accent Line along Bottom Edge */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#E50914] z-20 pointer-events-none" aria-hidden="true" />
    </section>
  );
};
