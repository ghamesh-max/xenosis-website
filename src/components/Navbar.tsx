import React, { useState, useEffect, useRef, useId } from 'react';
import { Menu, X, ChevronDown } from 'lucide-react';
import { servicesData } from '../data/servicesData';
import { ROUTE_PATHS, isNavItemActive } from '../utils/router';

const AiReadySparkleIcon: React.FC = () => {
  const gradientId = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-[18px] h-[18px] shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="2" y1="12" x2="22" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EF6292" />
          <stop offset="50%" stopColor="#A154AF" />
          <stop offset="100%" stopColor="#684AC3" />
        </linearGradient>
      </defs>
      <path
        d="M12 1.5C12.35 7.45 16.55 11.65 22.5 12C16.55 12.35 12.35 16.55 12 22.5C11.65 16.55 7.45 12.35 1.5 12C7.45 11.65 11.65 7.45 12 1.5Z"
        fill={`url(#${gradientId})`}
      />
    </svg>
  );
};

interface NavbarProps {
  currentPath: string;
  onNavigate: (to: string) => void;
  onOpenConsultation: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, onNavigate, onOpenConsultation }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const isDropdownOpenRef = useRef(false);
  const hoverOpenedAtRef = useRef<number>(0);
  const closeTimerRef = useRef<number | null>(null);

  const setDropdownOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    const resolved = typeof next === 'function' ? next(isDropdownOpenRef.current) : next;
    isDropdownOpenRef.current = resolved;
    setServicesDropdownOpen(resolved);
  };

  const openDropdownViaHover = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (!isDropdownOpenRef.current) {
      hoverOpenedAtRef.current = Date.now();
      setDropdownOpen(true);
    }
  };

  const scheduleCloseDropdown = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setDropdownOpen(false);
      hoverOpenedAtRef.current = 0;
    }, 120);
  };

  const handleServicesButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // If hover just opened the menu right before click, keep it open rather than immediately toggling shut
    if (e.detail > 0 && isDropdownOpenRef.current && Date.now() - hoverOpenedAtRef.current < 450) {
      hoverOpenedAtRef.current = 0;
      return;
    }
    hoverOpenedAtRef.current = 0;
    setDropdownOpen((prev) => !prev);
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close desktop dropdown on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
        hoverOpenedAtRef.current = 0;
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
        hoverOpenedAtRef.current = 0;
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, to: string) => {
    e.preventDefault();
    setDropdownOpen(false);
    hoverOpenedAtRef.current = 0;
    setMobileMenuOpen(false);
    onNavigate(to);
  };

  const homeActive = isNavItemActive(currentPath, 'home');
  const servicesActive = isNavItemActive(currentPath, 'services');

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        isScrolled
          ? 'bg-[#0e0f13]/95 backdrop-blur-md border-b border-[#232630]'
          : 'bg-[#0e0f13]/85 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 xl:gap-8 h-20">
          {/* Zone 1: Official Logo & Brand Name */}
          <a
            href={ROUTE_PATHS.HOME}
            onClick={(e) => handleLinkClick(e, ROUTE_PATHS.HOME)}
            className="flex items-center gap-3 shrink-0 focus-visible:rounded"
            aria-label="Xenosis IT Solutions - Home"
          >
            <img
              src="/assets/aistudio/logo_f53aa2a1.png"
              alt="Xenosis IT Solutions official emblem"
              className="w-10 h-10 object-contain rounded-md"
              width="40"
              height="40"
            />
            <div className="flex items-baseline gap-1.5 tracking-tight whitespace-nowrap">
              <span className="text-lg xl:text-xl font-bold text-[#ea1d24]">XENOSIS</span>
              <span className="text-lg xl:text-xl font-semibold text-white">IT SOLUTIONS</span>
            </div>
          </a>

          {/* Zone 2: Primary Nav Links (Home, Services dropdown, About, Contact) */}
          <nav
            className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-medium text-neutral-300"
            aria-label="Desktop Navigation"
          >
            <a
              href={ROUTE_PATHS.HOME}
              onClick={(e) => handleLinkClick(e, ROUTE_PATHS.HOME)}
              aria-current={homeActive ? 'page' : undefined}
              className={`hover:text-white transition-colors duration-150 whitespace-nowrap py-1 relative group ${
                homeActive ? 'text-white' : ''
              }`}
            >
              Home
              <span
                className={`absolute bottom-0 left-0 h-[2px] bg-[#ea1d24] transition-all duration-200 ${
                  homeActive ? 'w-full' : 'w-0 group-hover:w-full'
                }`}
              />
            </a>

            {/* Services Dropdown */}
            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={openDropdownViaHover}
              onMouseLeave={scheduleCloseDropdown}
            >
              <button
                type="button"
                onClick={handleServicesButtonClick}
                aria-expanded={servicesDropdownOpen}
                aria-haspopup="true"
                className={`inline-flex items-center gap-1 hover:text-white transition-colors duration-150 whitespace-nowrap py-1 relative group cursor-pointer ${
                  servicesActive ? 'text-white' : ''
                }`}
              >
                <span>Services</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${
                    servicesDropdownOpen ? 'rotate-180 text-[#ea1d24]' : ''
                  }`}
                />
                <span
                  className={`absolute bottom-0 left-0 h-[2px] bg-[#ea1d24] transition-all duration-200 ${
                    servicesActive ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}
                />
              </button>

              {servicesDropdownOpen && (
                <div className="absolute left-0 top-full pt-2 w-72 z-50">
                  <div
                    className="bg-[#14161e] border border-[#262a37] rounded-xl shadow-2xl py-2"
                    role="menu"
                    aria-label="Services Menu"
                  >
                    {servicesData.map((svc) => {
                      const isCurrent = currentPath === svc.route;
                      return (
                        <a
                          key={svc.slug}
                          href={svc.route}
                          role="menuitem"
                          onClick={(e) => handleLinkClick(e, svc.route)}
                          aria-current={isCurrent ? 'page' : undefined}
                          className={`block px-4 py-2.5 text-sm transition-colors ${
                            isCurrent
                              ? 'bg-[#1c1f2b] text-white font-semibold border-l-2 border-[#ea1d24]'
                              : 'text-neutral-300 hover:bg-[#1a1d27] hover:text-white'
                          }`}
                        >
                          {svc.navLabel}
                        </a>
                      );
                    })}
                    <div className="mt-1 pt-1 border-t border-[#232733]">
                      <a
                        href="/#services"
                        role="menuitem"
                        onClick={(e) => handleLinkClick(e, '/#services')}
                        className="block px-4 py-2 text-xs font-medium text-[#ea1d24] hover:text-white hover:bg-[#1a1d27] transition-colors"
                      >
                        All Services Overview →
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <a
              href="/#training"
              onClick={(e) => handleLinkClick(e, '/#training')}
              className="hover:text-white transition-colors duration-150 whitespace-nowrap py-1 relative group"
            >
              Training
              <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#ea1d24] transition-all duration-200 group-hover:w-full" />
            </a>

            <a
              href="/#about"
              onClick={(e) => handleLinkClick(e, '/#about')}
              className="hover:text-white transition-colors duration-150 whitespace-nowrap py-1 relative group"
            >
              About
              <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#ea1d24] transition-all duration-200 group-hover:w-full" />
            </a>

            <a
              href="/#contact"
              onClick={(e) => handleLinkClick(e, '/#contact')}
              className="hover:text-white transition-colors duration-150 whitespace-nowrap py-1 relative group"
            >
              Contact
              <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#ea1d24] transition-all duration-200 group-hover:w-full" />
            </a>
          </nav>

          {/* Zone 3: Action Buttons */}
          <div className="hidden lg:flex items-center gap-2.5 xl:gap-3 shrink-0">
            <a
              href={ROUTE_PATHS.FREE_AI_CERTIFICATE}
              onClick={(e) => handleLinkClick(e, ROUTE_PATHS.FREE_AI_CERTIFICATE)}
              aria-current={currentPath === ROUTE_PATHS.FREE_AI_CERTIFICATE ? 'page' : undefined}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-[13px] font-normal tracking-[-0.01em] text-[#141414] bg-white hover:bg-[#f7f4ff] active:bg-[#efe9ff] border-[1.5px] border-[#744CBF] rounded-[10px] transition-colors whitespace-nowrap shrink-0 shadow-sm subtle-lift cursor-pointer"
            >
              <AiReadySparkleIcon />
              <span>Become AI ready</span>
            </a>

            <button
              type="button"
              onClick={onOpenConsultation}
              className="px-4 xl:px-5 py-2.5 text-xs font-semibold tracking-wide text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-sm subtle-lift cursor-pointer"
            >
              Get a Free Consultation
            </button>
          </div>

          {/* Mobile Menu Trigger */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-neutral-300 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ea1d24] rounded-lg"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-[#232630] bg-[#13151a] px-4 pt-3 pb-6 space-y-4">
          <nav className="flex flex-col space-y-2" aria-label="Mobile Navigation">
            <a
              href={ROUTE_PATHS.HOME}
              onClick={(e) => handleLinkClick(e, ROUTE_PATHS.HOME)}
              className={`text-base font-medium py-1.5 transition-colors ${
                homeActive ? 'text-[#ea1d24]' : 'text-neutral-200 hover:text-[#ea1d24]'
              }`}
            >
              Home
            </a>

            <div>
              <button
                type="button"
                onClick={() => setMobileServicesOpen((prev) => !prev)}
                aria-expanded={mobileServicesOpen}
                className={`w-full flex items-center justify-between text-base font-medium py-1.5 transition-colors ${
                  servicesActive ? 'text-[#ea1d24]' : 'text-neutral-200 hover:text-[#ea1d24]'
                }`}
              >
                <span>Services</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${mobileServicesOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {mobileServicesOpen && (
                <div className="pl-3 mt-1 space-y-1.5 border-l border-[#262a37]">
                  {servicesData.map((svc) => (
                    <a
                      key={svc.slug}
                      href={svc.route}
                      onClick={(e) => handleLinkClick(e, svc.route)}
                      className={`block py-1 text-sm transition-colors ${
                        currentPath === svc.route
                          ? 'text-[#ea1d24] font-semibold'
                          : 'text-neutral-300 hover:text-white'
                      }`}
                    >
                      {svc.navLabel}
                    </a>
                  ))}
                </div>
              )}
            </div>

            <a
              href="/#training"
              onClick={(e) => handleLinkClick(e, '/#training')}
              className="text-base font-medium text-neutral-200 hover:text-[#ea1d24] py-1.5 transition-colors"
            >
              Training
            </a>

            <a
              href="/#about"
              onClick={(e) => handleLinkClick(e, '/#about')}
              className="text-base font-medium text-neutral-200 hover:text-[#ea1d24] py-1.5 transition-colors"
            >
              About
            </a>
            <a
              href="/#contact"
              onClick={(e) => handleLinkClick(e, '/#contact')}
              className="text-base font-medium text-neutral-200 hover:text-[#ea1d24] py-1.5 transition-colors"
            >
              Contact
            </a>
          </nav>

          <div className="pt-3 border-t border-[#232630] flex flex-col gap-2.5">
            <a
              href={ROUTE_PATHS.FREE_AI_CERTIFICATE}
              onClick={(e) => handleLinkClick(e, ROUTE_PATHS.FREE_AI_CERTIFICATE)}
              aria-current={currentPath === ROUTE_PATHS.FREE_AI_CERTIFICATE ? 'page' : undefined}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-normal tracking-[-0.01em] text-[#141414] bg-white hover:bg-[#f7f4ff] active:bg-[#efe9ff] border-[1.5px] border-[#744CBF] rounded-[10px] transition-colors"
            >
              <AiReadySparkleIcon />
              <span>Become AI ready</span>
            </a>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenConsultation();
              }}
              className="w-full text-center px-4 py-3 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors"
            >
              Get a Free Consultation
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
