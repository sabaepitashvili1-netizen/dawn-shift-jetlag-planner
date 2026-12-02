import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Clock,
  Coffee,
  CupSoda,
  Glasses,
  MonitorOff,
  Moon,
  ShieldCheck,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { Translations } from '../lib/i18n';
import { DURATION, EASE_DAWN } from '../lib/motion';
import { formatShiftSigned } from '../lib/plan';
import { Language } from '../types';
import { DestinationMarquee } from './DestinationMarquee';
import { Logo } from './Logo';
import { SunMoonArc } from './SunMoonArc';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

export interface LandingViewProps {
  t: Translations;
  lang: Language;
  sampleTbsJfkShift: number;
  onStartPlanning: () => void;
  onViewSample: () => void;
  onViewEmptyState: () => void;
  onSelectMarqueeDestination: (cityId: string) => void;
  marqueePaused?: boolean;
}

export const LandingView: React.FC<LandingViewProps> = ({
  t,
  lang,
  sampleTbsJfkShift,
  onStartPlanning,
  onViewSample,
  onViewEmptyState,
  onSelectMarqueeDestination,
  marqueePaused = false,
}) => {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [expandedCard, setExpandedCard] = useState<'sleep' | 'light' | 'caffeine' | null>(
    null
  );

  useEffect(() => {
    if (!expandedCard || marqueePaused) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExpandedCard(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [expandedCard, marqueePaused]);

  const toggleCard = (id: 'sleep' | 'light' | 'caffeine') => {
    setExpandedCard((prev) => (prev === id ? null : id));
  };

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const heroParallaxY = useTransform(scrollYProgress, [0, 0.5], [0, -24]);
  const heroScale = useTransform(scrollYProgress, [0, 0.5], [1, 1.04]);

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    el?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const sampleRouteLabel =
    lang === 'ka'
      ? `თბილისი (TBS) → ნიუ-იორკი (JFK) · ${formatShiftSigned(sampleTbsJfkShift)}`
      : `Tbilisi (TBS) → New York (JFK) · ${formatShiftSigned(sampleTbsJfkShift)}`;

  const headlineWords = t.heroTitle.split(' ');

  return (
    <div
      ref={containerRef}
      className="max-w-[1180px] mx-auto px-4 sm:px-8 pt-8 sm:pt-14 pb-16"
    >
      {/* Hero section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-6 flex flex-col items-start">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION.ui, ease: EASE_DAWN }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFDF9] shadow-[0_8px_22px_-8px_rgba(31,42,68,0.12)] text-xs font-semibold text-[#1F2A44]"
          >
            <Sun className="w-3.5 h-3.5 text-[#E8A24A]" aria-hidden="true" />
            <span>{t.heroBadge}</span>
          </motion.div>

          <h1 className="font-display type-hero text-[#1F2A44] mt-6 text-balance">
            {headlineWords.map((word, index) => (
              <motion.span
                key={`${word}-${index}`}
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: DURATION.ui,
                  delay: reducedMotion ? 0 : 0.06 + index * 0.08,
                  ease: EASE_DAWN,
                }}
                className="inline-block mr-[0.26em] last:mr-0"
              >
                {word}
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: DURATION.ui,
              delay: reducedMotion ? 0 : 0.34,
              ease: EASE_DAWN,
            }}
            className="text-[15px] sm:text-base text-[#55627D] leading-relaxed mt-5 max-w-[460px]"
          >
            {t.heroSubtitle}
          </motion.p>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: DURATION.ui,
              delay: reducedMotion ? 0 : 0.42,
              ease: EASE_DAWN,
            }}
            className="flex flex-wrap items-center gap-3 mt-8"
          >
            <Button variant="primary" size="lg" onClick={onStartPlanning}>
              <span>{t.planMyAdjustment}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
            <Button variant="secondary" size="lg" onClick={scrollToHowItWorks}>
              {t.howItWorks}
            </Button>
          </motion.div>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: DURATION.ui,
              delay: reducedMotion ? 0 : 0.5,
              ease: EASE_DAWN,
            }}
            className="flex items-center gap-2 text-xs text-[#55627D] mt-6"
          >
            <ShieldCheck className="w-4 h-4 text-[#55627D] shrink-0" aria-hidden="true" />
            <span>{t.privacyNote}</span>
          </motion.p>
        </div>

        {/* Hero visual card with subtle scroll parallax + soft gradient edge blend */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.scene, delay: reducedMotion ? 0 : 0.16, ease: EASE_DAWN }}
          className="lg:col-span-6"
        >
          <div className="relative rounded-[28px] overflow-hidden shadow-[0_28px_60px_-20px_rgba(31,42,68,0.28)] aspect-[5/4] sm:aspect-[16/12] bg-[#1F2A44]">
            <motion.img
              src="/assets/aistudio/hero_f643e480.png"
              alt="Airplane cabin window overlooking clouds at dawn"
              referrerPolicy="no-referrer"
              loading="eager"
              style={
                reducedMotion
                  ? undefined
                  : { y: heroParallaxY, scale: heroScale }
              }
              className="w-full h-full object-cover will-change-transform"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#1F2A44]/68 via-[#1F2A44]/10 to-transparent pointer-events-none"
              aria-hidden="true"
            />
            <div className="absolute inset-x-4 bottom-4 sm:inset-x-5 sm:bottom-5 flex flex-wrap sm:flex-nowrap items-end justify-between gap-3">
              <div className="bg-[#FFFDF9]/92 backdrop-blur-md rounded-[20px] px-4 py-3 shadow-[0_12px_28px_-8px_rgba(31,42,68,0.22)]">
                <p className="text-[11px] font-medium text-[#55627D]">{t.sampleJourney}</p>
                <p className="text-xs sm:text-sm font-bold text-[#1F2A44] tabular-nums mt-0.5">
                  {sampleRouteLabel}
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={onViewSample}>
                <span>{t.viewSample}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Scroll-driven night-to-dawn curved horizon arc */}
      <SunMoonArc scrollProgress={scrollYProgress} />

      {/* Dual-row moving destination photo strip */}
      <DestinationMarquee
        lang={lang}
        heading={t.marqueeHeading}
        subheading={t.marqueeSubheading}
        paused={marqueePaused}
        onSelectDestination={onSelectMarqueeDestination}
      />

      {/* Three gentle cues section */}
      <section id="how-it-works" className="mt-14 sm:mt-16">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: DURATION.ui, ease: EASE_DAWN }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div>
            <h2 className="font-display type-subhead text-[#1F2A44] text-balance">
              {t.cuesHeading}
            </h2>
            <p className="text-sm text-[#55627D] mt-2 max-w-2xl">{t.cuesSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onViewEmptyState}
            className="min-h-[44px] px-2 -mx-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F2A44] hover:text-[#C47C21] transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E8A24A]/35 rounded-xl"
          >
            <span>{t.viewEmptyState}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 items-start">
          {/* Card 1: Sleep timing (twilight navy card) */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: DURATION.ui, delay: reducedMotion ? 0 : 0.05, ease: EASE_DAWN }}
            className="flex"
          >
            <Card tone="navy" interactive className="p-6 flex flex-col w-full">
              <button
                type="button"
                aria-expanded={expandedCard === 'sleep'}
                aria-controls="cue-panel-sleep"
                onClick={() => toggleCard('sleep')}
                className="w-full text-left flex flex-col cursor-pointer rounded-[20px] min-h-[44px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/50 focus-visible:ring-offset-4 focus-visible:ring-offset-[#1F2A44]"
              >
                <div className="relative rounded-[20px] overflow-hidden aspect-[16/10] w-full bg-[#141D31]">
                  <img
                    src="/assets/aistudio/sleep_image_1b063951.png"
                    alt="Calm dark blue bedroom for restful sleep"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className={`w-full h-full object-cover ${
                      reducedMotion ? '' : 'transition-transform duration-500 hover:scale-[1.03]'
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#1F2A44]/40 via-transparent to-transparent pointer-events-none"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 mt-5 w-full">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-[#2A3859] flex items-center justify-center shrink-0">
                      <Moon className="w-[18px] h-[18px] text-[#8FA6D9]" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-white leading-snug">
                        {t.sleepCardTitle}
                      </h3>
                      <p className="text-xs text-[#A3B1CC]">{t.sleepCardSubtitle}</p>
                    </div>
                  </div>
                  <ChevronDown
                    aria-hidden="true"
                    className={`w-5 h-5 text-[#A3B1CC] shrink-0 transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      expandedCard === 'sleep' ? 'rotate-180 text-white' : ''
                    }`}
                  />
                </div>
                <p className="text-sm text-[#D6DDEC] leading-relaxed mt-4">{t.sleepCardBody}</p>
              </button>

              <AnimatePresence initial={false}>
                {expandedCard === 'sleep' && (
                  <motion.div
                    id="cue-panel-sleep"
                    role="region"
                    aria-label={t.sleepCardTitle}
                    initial={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    animate={reducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                    exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{
                      duration: reducedMotion ? 0.01 : 0.35,
                      ease: EASE_DAWN,
                    }}
                    className="overflow-hidden"
                  >
                    <div className="mt-5 pt-4 border-t border-white/10">
                      <ul className="flex flex-col gap-3">
                        <li className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#E6ECF8] leading-snug">
                          <Clock className="w-4 h-4 text-[#8FA6D9] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{t.sleepCardTips[0]}</span>
                        </li>
                        <li className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#E6ECF8] leading-snug">
                          <Moon className="w-4 h-4 text-[#8FA6D9] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{t.sleepCardTips[1]}</span>
                        </li>
                        <li className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#E6ECF8] leading-snug">
                          <MonitorOff className="w-4 h-4 text-[#8FA6D9] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{t.sleepCardTips[2]}</span>
                        </li>
                      </ul>

                      <button
                        type="button"
                        onClick={onStartPlanning}
                        className="mt-4 min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[#F2C46D] hover:text-[#FFE3CC] transition-colors cursor-pointer rounded-xl px-1 -mx-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/50"
                      >
                        <span>{t.planMyAdjustment}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>

          {/* Card 2: Light exposure */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: DURATION.ui, delay: reducedMotion ? 0 : 0.14, ease: EASE_DAWN }}
            className="flex"
          >
            <Card tone="white" interactive className="p-6 flex flex-col w-full">
              <button
                type="button"
                aria-expanded={expandedCard === 'light'}
                aria-controls="cue-panel-light"
                onClick={() => toggleCard('light')}
                className="w-full text-left flex flex-col cursor-pointer rounded-[20px] min-h-[44px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/50 focus-visible:ring-offset-4 focus-visible:ring-offset-[#FFFDF9]"
              >
                <div className="relative rounded-[20px] overflow-hidden aspect-[16/10] w-full bg-[#F4EDE3]">
                  <img
                    src="/assets/aistudio/light_image_1bf3a337.png"
                    alt="Morning sunlight on a balcony with coffee"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className={`w-full h-full object-cover ${
                      reducedMotion ? '' : 'transition-transform duration-500 hover:scale-[1.03]'
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#FFFDF9]/25 via-transparent to-transparent pointer-events-none"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 mt-5 w-full">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-[#F2C46D]/25 flex items-center justify-center shrink-0">
                      <Sun className="w-[18px] h-[18px] text-[#B87716]" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-[#1F2A44] leading-snug">
                        {t.lightCardTitle}
                      </h3>
                      <p className="text-xs text-[#55627D]">{t.lightCardSubtitle}</p>
                    </div>
                  </div>
                  <ChevronDown
                    aria-hidden="true"
                    className={`w-5 h-5 text-[#55627D] shrink-0 transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      expandedCard === 'light' ? 'rotate-180 text-[#1F2A44]' : ''
                    }`}
                  />
                </div>
                <p className="text-sm text-[#55627D] leading-relaxed mt-4">{t.lightCardBody}</p>
              </button>

              <AnimatePresence initial={false}>
                {expandedCard === 'light' && (
                  <motion.div
                    id="cue-panel-light"
                    role="region"
                    aria-label={t.lightCardTitle}
                    initial={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    animate={reducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                    exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{
                      duration: reducedMotion ? 0.01 : 0.35,
                      ease: EASE_DAWN,
                    }}
                    className="overflow-hidden"
                  >
                    <div className="mt-5 pt-4 border-t border-[#1F2A44]/[0.08]">
                      <ul className="flex flex-col gap-3">
                        <li className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#35425E] leading-snug">
                          <Sunrise className="w-4 h-4 text-[#B87716] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{t.lightCardTips[0]}</span>
                        </li>
                        <li className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#35425E] leading-snug">
                          <Sunset className="w-4 h-4 text-[#B87716] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{t.lightCardTips[1]}</span>
                        </li>
                        <li className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#35425E] leading-snug">
                          <Glasses className="w-4 h-4 text-[#B87716] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{t.lightCardTips[2]}</span>
                        </li>
                      </ul>

                      <button
                        type="button"
                        onClick={onStartPlanning}
                        className="mt-4 min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[#B86E18] hover:text-[#1F2A44] transition-colors cursor-pointer rounded-xl px-1 -mx-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/50"
                      >
                        <span>{t.planMyAdjustment}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>

          {/* Card 3: Caffeine cutoff */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: DURATION.ui, delay: reducedMotion ? 0 : 0.23, ease: EASE_DAWN }}
            className="flex"
          >
            <Card tone="white" interactive className="p-6 flex flex-col w-full">
              <button
                type="button"
                aria-expanded={expandedCard === 'caffeine'}
                aria-controls="cue-panel-caffeine"
                onClick={() => toggleCard('caffeine')}
                className="w-full text-left flex flex-col cursor-pointer rounded-[20px] min-h-[44px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/50 focus-visible:ring-offset-4 focus-visible:ring-offset-[#FFFDF9]"
              >
                <div className="relative rounded-[20px] overflow-hidden aspect-[16/10] w-full bg-[#E8DFD3]">
                  <img
                    src="/assets/aistudio/coffee_92358a31.png"
                    alt="Warm steaming ceramic cup of morning coffee in sunlight"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className={`w-full h-full object-cover ${
                      reducedMotion ? '' : 'transition-transform duration-500 hover:scale-[1.03]'
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#1F2A44]/25 via-transparent to-transparent pointer-events-none"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-[#FFFDF9]/94 shadow-[0_10px_24px_-6px_rgba(31,42,68,0.28)] flex items-center justify-center"
                  >
                    <Coffee className="w-4 h-4 text-[#1F2A44]" />
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 mt-5 w-full">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-[#EE9B7A]/25 flex items-center justify-center shrink-0">
                      <Coffee className="w-[18px] h-[18px] text-[#B8593A]" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-[#1F2A44] leading-snug">
                        {t.caffeineCardTitle}
                      </h3>
                      <p className="text-xs text-[#55627D]">{t.caffeineCardSubtitle}</p>
                    </div>
                  </div>
                  <ChevronDown
                    aria-hidden="true"
                    className={`w-5 h-5 text-[#55627D] shrink-0 transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      expandedCard === 'caffeine' ? 'rotate-180 text-[#1F2A44]' : ''
                    }`}
                  />
                </div>
                <p className="text-sm text-[#55627D] leading-relaxed mt-4">{t.caffeineCardBody}</p>
              </button>

              <AnimatePresence initial={false}>
                {expandedCard === 'caffeine' && (
                  <motion.div
                    id="cue-panel-caffeine"
                    role="region"
                    aria-label={t.caffeineCardTitle}
                    initial={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    animate={reducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                    exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{
                      duration: reducedMotion ? 0.01 : 0.35,
                      ease: EASE_DAWN,
                    }}
                    className="overflow-hidden"
                  >
                    <div className="mt-5 pt-4 border-t border-[#1F2A44]/[0.08]">
                      <ul className="flex flex-col gap-3">
                        <li className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#35425E] leading-snug">
                          <Clock className="w-4 h-4 text-[#B8593A] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{t.caffeineCardTips[0]}</span>
                        </li>
                        <li className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#35425E] leading-snug">
                          <Coffee className="w-4 h-4 text-[#B8593A] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{t.caffeineCardTips[1]}</span>
                        </li>
                        <li className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#35425E] leading-snug">
                          <CupSoda className="w-4 h-4 text-[#B8593A] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{t.caffeineCardTips[2]}</span>
                        </li>
                      </ul>

                      <button
                        type="button"
                        onClick={onStartPlanning}
                        className="mt-4 min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[#B8593A] hover:text-[#1F2A44] transition-colors cursor-pointer rounded-xl px-1 -mx-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/50"
                      >
                        <span>{t.planMyAdjustment}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-16 pt-6 border-t border-[#1F2A44]/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#55627D]">
        <span className="inline-flex items-center gap-2.5">
          <Logo size={24} animate={false} />
          <span>{t.footerLeft}</span>
        </span>
        <span>{t.footerRight}</span>
      </footer>
    </div>
  );
};
