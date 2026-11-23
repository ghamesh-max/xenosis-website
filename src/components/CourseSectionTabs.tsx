import React, { useEffect, useRef, useState, useCallback } from 'react';

export interface CourseTabItem {
  id: string;
  label: string;
}

interface CourseSectionTabsProps {
  tabs: readonly CourseTabItem[];
  activeTabId: string;
  headerHeight: number;
  onSelectTab: (id: string) => void;
  onEnroll: () => void;
  enrollLabel?: string;
  enrollDisabled?: boolean;
  onHeightChange?: (height: number) => void;
}

/**
 * Sticky horizontal section navigation bar for the Free AI Certificate page.
 * Sticks directly beneath the site's fixed header with an animated underline
 * indicator, horizontal scroll on mobile, and an "Enroll Now" action.
 */
export const CourseSectionTabs: React.FC<CourseSectionTabsProps> = ({
  tabs,
  activeTabId,
  headerHeight,
  onSelectTab,
  onEnroll,
  enrollLabel = 'Enroll Now',
  enrollDisabled = false,
  onHeightChange,
}) => {
  const barRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  // Measure the sticky bar height dynamically so section scroll offsets stay exact
  useEffect(() => {
    const node = barRef.current;
    if (!node || !onHeightChange) return;

    const report = () => {
      onHeightChange(Math.round(node.getBoundingClientRect().height));
    };

    report();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(report);
      observer.observe(node);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', report, { passive: true });
    return () => window.removeEventListener('resize', report);
  }, [onHeightChange]);

  const updateIndicator = useCallback(() => {
    const activeEl = tabRefs.current[activeTabId];
    if (!activeEl) return;

    setIndicator({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      ready: true,
    });
  }, [activeTabId]);

  // Reposition sliding underline and auto-scroll the active tab into view horizontally on mobile
  useEffect(() => {
    updateIndicator();

    const scroller = scrollerRef.current;
    const activeEl = tabRefs.current[activeTabId];
    if (scroller && activeEl && scroller.scrollWidth > scroller.clientWidth) {
      const prefersReducedMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const targetLeft =
        activeEl.offsetLeft - scroller.clientWidth / 2 + activeEl.offsetWidth / 2;

      scroller.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  }, [activeTabId, updateIndicator]);

  // Keep underline aligned on viewport resize and font load
  useEffect(() => {
    window.addEventListener('resize', updateIndicator, { passive: true });
    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) updateIndicator();
      });
    }
    return () => {
      cancelled = true;
      window.removeEventListener('resize', updateIndicator);
    };
  }, [updateIndicator]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLAnchorElement>, index: number) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIndex = (index + 1) % tabs.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const targetTab = tabs[nextIndex];
      tabRefs.current[targetTab.id]?.focus();
      onSelectTab(targetTab.id);
    }
  };

  return (
    <div
      ref={barRef}
      style={{ top: `${headerHeight}px` }}
      className="sticky z-40 bg-[#13151a]/95 backdrop-blur-md border-b border-[#232733]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Horizontally scrollable section tabs */}
          <nav
            aria-label="Course sections"
            className="min-w-0 flex-1 overflow-x-auto no-scrollbar"
            ref={scrollerRef}
          >
            <div className="relative inline-flex items-center gap-6 sm:gap-8">
              {tabs.map((tab, index) => {
                const isActive = tab.id === activeTabId;
                return (
                  <a
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    href={`#${tab.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectTab(tab.id);
                    }}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    className={`relative py-4 text-sm whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#ea1d24] focus-visible:outline-offset-[-2px] rounded-sm ${
                      isActive
                        ? 'text-white font-semibold'
                        : 'text-neutral-400 font-medium hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </a>
                );
              })}

              {/* Animated sliding underline indicator */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 h-[2.5px] bg-[#ea1d24] transition-[transform,width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                style={{
                  transform: `translateX(${indicator.left}px)`,
                  width: `${indicator.width}px`,
                  opacity: indicator.ready ? 1 : 0,
                }}
              />
            </div>
          </nav>

          {/* Primary Action Button */}
          <div className="shrink-0 py-2.5">
            <button
              type="button"
              onClick={onEnroll}
              disabled={enrollDisabled}
              className="px-4 sm:px-5 py-2 sm:py-2.5 text-xs font-semibold tracking-wide text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] disabled:opacity-65 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-sm subtle-lift cursor-pointer"
            >
              {enrollLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
