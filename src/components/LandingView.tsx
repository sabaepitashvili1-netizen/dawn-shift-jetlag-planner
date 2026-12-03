import React, { useRef } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import {
  motion,
  MotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { Translations } from '../lib/i18n';
import { DURATION, EASE_DAWN } from '../lib/motion';
import { Language } from '../types';
import { DestinationMarquee } from './DestinationMarquee';
import { Logo } from './Logo';
import { PinnedStory } from './PinnedStory';
import { QuickTeaser } from './QuickTeaser';
import { Button } from './ui/Button';

export interface LandingViewProps {
  t: Translations;
  lang: Language;
  selectedTeaserCityId: string;
  onChangeLang: (lang: Language) => void;
  onStartPlanning: (e?: React.MouseEvent<HTMLElement>) => void;
  onBuildTeaserPlan: (cityId: string, e?: React.MouseEvent<HTMLElement>) => void;
  onSelectTeaserCity: (cityId: string) => void;
  onViewSample: () => void;
  onViewEmptyState: () => void;
  onSelectMarqueeDestination: (cityId: string) => void;
  marqueePaused?: boolean;
}

interface HookWordProps {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
}

const HookWord: React.FC<HookWordProps> = ({
  word,
  index,
  total,
  progress,
  reducedMotion,
}) => {
  const start = 0.08 + (index / Math.max(1, total)) * 0.44;
  const end = Math.min(0.68, start + 0.14);

  const opacity = useTransform(progress, [start, end], [0.18, 1]);
  const y = useTransform(progress, [start, end], [8, 0]);

  if (reducedMotion) {
    return <span className="inline-block mr-[0.26em] last:mr-0">{word}</span>;
  }

  return (
    <motion.span
      style={{ opacity, y }}
      className="inline-block mr-[0.26em] last:mr-0 will-change-transform"
    >
      {word}
    </motion.span>
  );
};

export const LandingView: React.FC<LandingViewProps> = ({
  t,
  lang,
  selectedTeaserCityId,
  onChangeLang,
  onStartPlanning,
  onBuildTeaserPlan,
  onSelectTeaserCity,
  onViewSample,
  onViewEmptyState,
  onSelectMarqueeDestination,
  marqueePaused = false,
}) => {
  const reducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const hookRef = useRef<HTMLElement>(null);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const heroImageScale = useTransform(heroProgress, [0, 1], [1, 1.16]);
  const heroContentOpacity = useTransform(heroProgress, [0, 0.56], [1, 0]);
  const heroContentY = useTransform(heroProgress, [0, 0.56], [0, -48]);
  const scrollCueOpacity = useTransform(heroProgress, [0, 0.18], [1, 0]);

  const { scrollYProgress: hookProgress } = useScroll({
    target: hookRef,
    offset: ['start start', 'end end'],
  });

  const hookBgScale = useTransform(hookProgress, [0, 1], [1.05, 1]);
  const hookSupportOpacity = useTransform(hookProgress, [0.54, 0.76], [0, 1]);
  const hookSupportY = useTransform(hookProgress, [0.54, 0.76], [14, 0]);

  const scrollToHook = () => {
    const el = document.getElementById('hook-section');
    el?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const heroWords = t.heroTitle.split(' ');
  const hookWords = t.hookStatement.split(' ');

  return (
    <div id="home" className="w-full">
      {/* 1) HERO: Full-viewport airplane-window view */}
      <section
        ref={heroRef}
        aria-label={t.brandName}
        className="relative min-h-[100svh] w-full overflow-hidden bg-[#0E1629] flex flex-col justify-between"
      >
        {/* Background airplane-window photo scaling gently as you scroll */}
        <motion.div
          style={reducedMotion ? undefined : { scale: heroImageScale }}
          className="absolute inset-0 will-change-transform pointer-events-none"
        >
          <img
            src="/assets/aistudio/hero_f643e480.png"
            alt="Airplane cabin window overlooking clouds at dawn"
            width={1024}
            height={1024}
            loading="eager"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
        </motion.div>

        {/* Soft twilight-to-dawn scrim for WCAG AA contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(14,22,41,0.58) 0%, rgba(16,26,48,0.28) 44%, rgba(255,227,204,0.16) 76%, rgba(18,27,48,0.72) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 70% 55% at 25% 58%, rgba(14,22,41,0.52) 0%, transparent 72%)',
          }}
        />

        {/* Quiet top hero bar before sticky header appears */}
        <div className="relative z-20 max-w-[1180px] mx-auto w-full px-4 sm:px-8 pt-5 sm:pt-7 flex items-center justify-between gap-4">
          <a
            href="#home"
            aria-label="Dawn Shift logo"
            className="inline-flex items-center gap-3 min-h-[44px] rounded-2xl pr-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/55"
          >
            <Logo size={40} decorative />
            <span className="flex flex-col leading-tight">
              <span className="font-display font-semibold text-[16px] text-[#FFFDF9] tracking-tight whitespace-nowrap">
                {t.brandName}
              </span>
              <span className="text-[11px] font-medium text-[#DCE9F5]/80 whitespace-nowrap">
                {t.brandSubtitle}
              </span>
            </span>
          </a>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onViewSample}
              className="hidden sm:inline-flex min-h-[44px] px-3.5 rounded-full text-xs font-medium text-[#FFFDF9]/90 hover:text-white hover:bg-white/10 items-center transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/55"
            >
              {t.viewSample}
            </button>

            <div
              role="group"
              aria-label="Language"
              className="inline-flex items-center p-1 rounded-full bg-[#141D31]/45 backdrop-blur-md"
            >
              {(['en', 'ka'] as const).map((code) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeLang(code)}
                    aria-pressed={active}
                    className={`min-h-[40px] px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/55 ${
                      active
                        ? 'bg-[#FFFDF9] text-[#1F2A44]'
                        : 'text-[#DCE9F5] hover:text-white'
                    }`}
                  >
                    {code === 'en' ? 'EN' : 'ქართ'}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Focal Hero Headline + One-line Subtext + Primary CTA */}
        <motion.div
          style={
            reducedMotion
              ? undefined
              : { opacity: heroContentOpacity, y: heroContentY }
          }
          className="relative z-10 max-w-[1180px] mx-auto w-full px-4 sm:px-8 my-auto py-12 will-change-transform"
        >
          <div className="max-w-3xl">
            <h1 className="font-display text-[clamp(2.65rem,5.8vw,4.5rem)] font-light tracking-[-0.03em] leading-[1.05] text-[#FFFDF9] text-balance">
              {heroWords.map((word, index) => (
                <motion.span
                  key={`${word}-${index}`}
                  initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: DURATION.ui,
                    delay: reducedMotion ? 0 : 0.08 + index * 0.09,
                    ease: EASE_DAWN,
                  }}
                  className="inline-block mr-[0.26em] last:mr-0"
                >
                  {word}
                </motion.span>
              ))}
            </h1>

            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: DURATION.ui,
                delay: reducedMotion ? 0 : 0.36,
                ease: EASE_DAWN,
              }}
              className="text-base sm:text-lg text-[#FFFDF9]/90 leading-relaxed mt-5 max-w-2xl"
            >
              {t.heroStorySubtitle}
            </motion.p>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: DURATION.ui,
                delay: reducedMotion ? 0 : 0.46,
                ease: EASE_DAWN,
              }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <Button
                variant="primary"
                size="lg"
                onClick={(e) => onStartPlanning(e)}
              >
                <span>{t.planMyAdjustment}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </motion.div>
          </div>
        </motion.div>

        {/* Quiet Scroll Cue */}
        <motion.div
          style={reducedMotion ? undefined : { opacity: scrollCueOpacity }}
          className="relative z-10 pb-6 sm:pb-8 flex justify-center"
        >
          <button
            type="button"
            onClick={scrollToHook}
            className="min-h-[44px] px-4 inline-flex flex-col items-center justify-center gap-1 text-xs font-medium tracking-wide text-[#FFFDF9]/80 hover:text-white transition-colors cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/55"
          >
            <span>{t.scrollCue}</span>
            <ChevronDown
              className={`w-4 h-4 ${reducedMotion ? '' : 'animate-bounce'}`}
              aria-hidden="true"
            />
          </button>
        </motion.div>
      </section>

      {/* 2) THE HOOK: Full-screen scroll-linked word reveal */}
      <section
        id="hook-section"
        ref={hookRef}
        aria-label={t.hookStatement}
        className={
          reducedMotion
            ? 'relative min-h-[78vh] w-full overflow-hidden bg-[#141D31] flex items-center justify-center'
            : 'relative min-h-[165vh] w-full'
        }
      >
        <div
          className={
            reducedMotion
              ? 'relative w-full py-20 px-4 sm:px-8 flex items-center justify-center'
              : 'sticky top-0 min-h-[100svh] w-full overflow-hidden bg-[#141D31] flex items-center justify-center px-4 sm:px-8'
          }
        >
          <motion.div
            style={reducedMotion ? undefined : { scale: hookBgScale }}
            className="absolute inset-0 pointer-events-none will-change-transform"
          >
            <img
              src="/assets/aistudio/hook_5493ce76.png"
              alt="High-altitude twilight sky shifting toward warm peach horizon"
              width={1024}
              height={1024}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </motion.div>

          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(14,22,41,0.68) 0%, rgba(20,29,49,0.45) 52%, rgba(20,29,49,0.72) 100%)',
            }}
          />

          <div className="relative z-10 max-w-4xl mx-auto text-center">
            <h2 className="font-display text-[clamp(2.15rem,5vw,3.9rem)] font-light tracking-[-0.028em] leading-[1.12] text-[#FFFDF9] text-balance">
              {hookWords.map((word, index) => (
                <HookWord
                  key={`${word}-${index}`}
                  word={word}
                  index={index}
                  total={hookWords.length}
                  progress={hookProgress}
                  reducedMotion={Boolean(reducedMotion)}
                />
              ))}
            </h2>

            <motion.p
              style={
                reducedMotion
                  ? undefined
                  : { opacity: hookSupportOpacity, y: hookSupportY }
              }
              className="text-base sm:text-xl text-[#FFE3CC]/95 leading-relaxed max-w-2xl mx-auto mt-6 will-change-transform"
            >
              {t.hookSupport}
            </motion.p>
          </div>
        </div>
      </section>

      {/* 3) PINNED STORY: 3 steps (Sleep timing, Light exposure, Caffeine cutoff) */}
      <PinnedStory
        t={t}
        onStartPlanning={onStartPlanning}
        modalOpen={marqueePaused}
      />

      {/* 4) DESTINATIONS: Existing dual-row photo strip */}
      <div className="max-w-[1180px] mx-auto px-4 sm:px-8 pt-10 sm:pt-14">
        <DestinationMarquee
          lang={lang}
          heading={t.marqueeHeading}
          subheading={t.marqueeSubheading}
          paused={marqueePaused}
          onSelectDestination={onSelectMarqueeDestination}
        />
      </div>

      {/* 5) QUICK TEASER: Instant shift + recovery preview */}
      <QuickTeaser
        t={t}
        lang={lang}
        selectedCityId={selectedTeaserCityId}
        onSelectCity={onSelectTeaserCity}
        onBuildFullPlan={onBuildTeaserPlan}
      />

      {/* 6) FINAL CTA: Sunrise scene with slowly crossing plane + Footer */}
      <section
        aria-label={t.finalCtaHeading}
        className="max-w-[1180px] mx-auto px-4 sm:px-8 pt-2 pb-12 sm:pb-16"
      >
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: reducedMotion ? 0.2 : DURATION.ui, ease: EASE_DAWN }}
          className="relative rounded-[28px] overflow-hidden min-h-[400px] sm:min-h-[460px] flex flex-col items-center justify-center text-center px-6 py-16 shadow-[var(--shadow-card)] bg-[#1F2A44]"
        >
          {/* Sunrise background photo cropped warmly toward the golden horizon */}
          <img
            src="/assets/aistudio/runway_938014db.png"
            alt="Warm dawn sunrise over an open horizon"
            width={1024}
            height={1024}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-[50%_40%] pointer-events-none"
          />

          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(20,29,49,0.52) 0%, rgba(31,42,68,0.34) 48%, rgba(20,29,49,0.78) 100%)',
            }}
          />

          {/* Slowly crossing plane silhouette */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-10 sm:top-14 pointer-events-none overflow-hidden h-20"
          >
            <div
              className={`w-12 h-8 ${
                reducedMotion
                  ? 'mx-auto opacity-75 translate-y-2'
                  : 'cta-plane-cross w-full flex items-center'
              }`}
            >
              <svg
                width="42"
                height="26"
                viewBox="-24 -16 48 32"
                fill="none"
                className="overflow-visible"
              >
                <ellipse
                  cx="-16"
                  cy="0"
                  rx="13"
                  ry="2.2"
                  fill="#FFE3CC"
                  fillOpacity="0.45"
                />
                <path
                  d="M 14 0 C 14 -1.3 10 -2.2 4.8 -2.2 L -1.2 -2.2 L -6.8 -10.5 L -9.8 -10.5 L -6.4 -2.2 L -12 -2.2 L -15.4 -6.4 L -18 -6.4 L -16 -1.2 L -18.5 0 L -16 1.2 L -18 6.4 L -15.4 6.4 L -12 2.2 L -6.4 2.2 L -9.8 10.5 L -6.8 10.5 L -1.2 2.2 L 4.8 2.2 C 10 2.2 14 1.3 14 0 Z"
                  fill="#FFFDF9"
                  fillOpacity="0.92"
                />
              </svg>
            </div>
          </div>

          <div className="relative z-10 max-w-xl mx-auto">
            <h2 className="font-display text-[clamp(2rem,4.4vw,3.35rem)] font-light tracking-[-0.025em] leading-[1.1] text-[#FFFDF9] text-balance">
              {t.finalCtaHeading}
            </h2>
            <p className="text-sm sm:text-base text-[#FFFDF9]/88 leading-relaxed mt-4 max-w-md mx-auto">
              {t.finalCtaSubtext}
            </p>
            <div className="mt-8 flex justify-center">
              <Button
                variant="primary"
                size="lg"
                onClick={(e) => onStartPlanning(e)}
              >
                <span>{t.planMyAdjustment}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Quiet Footer with disclaimer */}
        <footer className="mt-12 pt-6 border-t border-[#1F2A44]/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#55627D]">
          <span className="inline-flex items-center gap-2.5">
            <Logo size={24} animate={false} />
            <span>{t.footerLeft}</span>
          </span>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>{t.footerRight}</span>
            <button
              type="button"
              onClick={onViewEmptyState}
              className="min-h-[44px] px-1 -mx-1 font-semibold text-[#1F2A44] hover:text-[#B86E18] transition-colors cursor-pointer whitespace-nowrap rounded-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/45"
            >
              {t.viewEmptyState}
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
};
