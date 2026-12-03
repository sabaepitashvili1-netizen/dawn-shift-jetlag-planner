import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { Translations } from '../lib/i18n';
import { DURATION, EASE_DAWN } from '../lib/motion';
import { Language } from '../types';
import { Logo } from './Logo';
import { Button } from './ui/Button';

export interface HeaderProps {
  t: Translations;
  lang: Language;
  isMainScreen: boolean;
  showPlanButton?: boolean;
  onChangeLang: (lang: Language) => void;
  onGoHome: () => void;
  onStartWizard: (e?: React.MouseEvent<HTMLElement>) => void;
  onOpenSample: (key: 'fra-bkk' | 'tbs-jfk') => void;
  onOpenEmpty: () => void;
  onOpenError: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  t,
  lang,
  isMainScreen,
  showPlanButton = true,
  onChangeLang,
  onGoHome,
  onStartWizard,
  onOpenSample,
  onOpenEmpty,
  onOpenError,
}) => {
  const reducedMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const { scrollY, scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    mass: 0.35,
  });

  useMotionValueEvent(scrollY, 'change', (latest) => {
    if (!isMainScreen) return;
    const threshold = typeof window !== 'undefined' ? Math.max(260, window.innerHeight * 0.62) : 480;
    const nextPast = latest > threshold;
    setPastHero((prev) => (prev === nextPast ? prev : nextPast));
  });

  useEffect(() => {
    if (!isMainScreen) {
      setPastHero(true);
    } else if (typeof window !== 'undefined') {
      const threshold = Math.max(260, window.innerHeight * 0.62);
      setPastHero(window.scrollY > threshold);
    }
  }, [isMainScreen]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const isVisible = !isMainScreen || pastHero || menuOpen || focusWithin;

  return (
    <motion.header
      initial={false}
      animate={{
        opacity: isVisible ? 1 : 0,
        y: isVisible || reducedMotion ? 0 : -14,
      }}
      transition={{ duration: reducedMotion ? 0.12 : 0.32, ease: EASE_DAWN }}
      onFocus={() => setFocusWithin(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocusWithin(false);
        }
      }}
      aria-hidden={isMainScreen && !isVisible ? true : undefined}
      className={`${
        isMainScreen ? 'fixed top-0 inset-x-0' : 'sticky top-0'
      } w-full bg-[#FFFDF9]/82 backdrop-blur-md shadow-[0_1px_0_rgba(31,42,68,0.06)] z-40 no-print ${
        isVisible ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <div className="max-w-[1180px] mx-auto px-3 sm:px-8 h-[64px] sm:h-[70px] flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand mark & wordmark link to home */}
        <a
          href="#home"
          aria-label="Dawn Shift logo"
          tabIndex={isVisible ? 0 : -1}
          onClick={(e) => {
            e.preventDefault();
            onGoHome();
          }}
          className="flex items-center gap-2.5 sm:gap-3 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/40 rounded-2xl py-1 pr-1 sm:pr-2 min-h-[44px] shrink-0"
        >
          <Logo
            size={36}
            decorative
            animate={false}
            className="sm:w-[40px] sm:h-[40px] transition-transform duration-200 group-hover:scale-105"
          />
          <span className="flex flex-col leading-tight">
            <span className="font-display font-semibold text-[15px] sm:text-[16px] text-[#1F2A44] tracking-tight whitespace-nowrap">
              {t.brandName}
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-[#55627D] whitespace-nowrap">
              {t.brandSubtitle}
            </span>
          </span>
        </a>

        {/* Right tools, language toggle & small Plan button */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <div ref={menuRef} className="relative">
            <button
              type="button"
              tabIndex={isVisible ? 0 : -1}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="min-h-[44px] px-2.5 sm:px-3.5 rounded-full text-xs sm:text-sm font-medium text-[#55627D] hover:text-[#1F2A44] hover:bg-[#1F2A44]/[0.04] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E8A24A]/35"
            >
              <span>{t.tools}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  menuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  role="menu"
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
                  animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: DURATION.micro, ease: EASE_DAWN }}
                  className="absolute right-0 mt-2 w-64 rounded-[22px] bg-[#FFFDF9] shadow-[0_24px_54px_-14px_rgba(31,42,68,0.2),0_4px_16px_-4px_rgba(31,42,68,0.06)] py-2 z-50"
                >
                  <button
                    role="menuitem"
                    type="button"
                    onClick={(e) => {
                      setMenuOpen(false);
                      onStartWizard(e);
                    }}
                    className="w-full text-left px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#1F2A44] hover:bg-[#FFE3CC]/50 transition-colors cursor-pointer"
                  >
                    {t.toolWizard}
                  </button>
                  <button
                    role="menuitem"
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenSample('fra-bkk');
                    }}
                    className="w-full text-left px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#1F2A44] hover:bg-[#FFE3CC]/50 transition-colors cursor-pointer"
                  >
                    {t.toolSampleEast}
                  </button>
                  <button
                    role="menuitem"
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenSample('tbs-jfk');
                    }}
                    className="w-full text-left px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#1F2A44] hover:bg-[#FFE3CC]/50 transition-colors cursor-pointer"
                  >
                    {t.toolSampleWest}
                  </button>
                  <div className="my-1.5 mx-3 border-t border-[#1F2A44]/[0.06]" />
                  <button
                    role="menuitem"
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenEmpty();
                    }}
                    className="w-full text-left px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#55627D] hover:text-[#1F2A44] hover:bg-[#FBF6EF] transition-colors cursor-pointer"
                  >
                    {t.toolEmpty}
                  </button>
                  <button
                    role="menuitem"
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenError();
                    }}
                    className="w-full text-left px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#55627D] hover:text-[#1F2A44] hover:bg-[#FBF6EF] transition-colors cursor-pointer"
                  >
                    {t.toolError}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div
            role="group"
            aria-label="Language"
            className="inline-flex items-center p-0.5 sm:p-1 rounded-full bg-[#FFFDF9] shadow-[0_6px_18px_-8px_rgba(31,42,68,0.14)]"
          >
            {(['en', 'ka'] as const).map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  tabIndex={isVisible ? 0 : -1}
                  onClick={() => onChangeLang(code)}
                  aria-pressed={active}
                  className={`relative min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3.5 rounded-full text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/40 ${
                    active ? 'text-[#1F2A44]' : 'text-[#55627D] hover:text-[#1F2A44]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={reducedMotion ? undefined : 'header-lang-pill'}
                      transition={{ duration: DURATION.ui, ease: EASE_DAWN }}
                      className="absolute inset-0 rounded-full bg-[var(--dest-accent-soft)] dest-theme-transition"
                    />
                  )}
                  <span className="relative z-10">{code === 'en' ? 'EN' : 'ქართ'}</span>
                </button>
              );
            })}
          </div>

          {showPlanButton && (
            <Button
              variant="primary"
              size="sm"
              tabIndex={isVisible ? 0 : -1}
              onClick={(e) => onStartWizard(e)}
              className="!px-3.5 sm:!px-4"
            >
              {t.navPlanButton}
            </Button>
          )}
        </div>
      </div>

      {/* Thin accent scroll progress line on the landing screen */}
      {isMainScreen && (
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-[#1F2A44]/[0.06] overflow-hidden"
        >
          <motion.div
            style={{
              scaleX: reducedMotion ? 1 : smoothProgress,
              transformOrigin: 'left',
            }}
            className="h-full w-full bg-[var(--dest-accent)] dest-theme-transition"
          />
        </div>
      )}
    </motion.header>
  );
};
