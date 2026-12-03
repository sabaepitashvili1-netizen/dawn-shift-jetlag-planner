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
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { Translations } from '../lib/i18n';
import { DURATION, EASE_DAWN } from '../lib/motion';
import { SunMoonArc } from './SunMoonArc';
import { Card } from './ui/Card';

export interface PinnedStoryProps {
  t: Translations;
  onStartPlanning: (e?: React.MouseEvent<HTMLElement>) => void;
  modalOpen?: boolean;
}

interface StoryStepConfig {
  id: 'sleep' | 'light' | 'caffeine';
  index: number;
  image: string;
  imageAlt: string;
  title: string;
  subtitle: string;
  body: string;
  tips: [string, string, string];
  badgeColor: string;
  iconBg: string;
}

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(min-width: 768px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

export const PinnedStory: React.FC<PinnedStoryProps> = ({
  t,
  onStartPlanning,
  modalOpen = false,
}) => {
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const usePinnedDesktop = isDesktop && !reducedMotion;

  const storyRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [expandedCard, setExpandedCard] = useState<'sleep' | 'light' | 'caffeine' | null>(null);

  useEffect(() => {
    if (!expandedCard || modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpandedCard(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [expandedCard, modalOpen]);

  const { scrollYProgress } = useScroll({
    target: storyRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    mass: 0.45,
  });

  useMotionValueEvent(smoothProgress, 'change', (v) => {
    const next = v < 0.34 ? 0 : v < 0.68 ? 1 : 2;
    setActiveStep((prev) => (prev === next ? prev : next));
  });

  // Shifting background atmosphere across the 3 steps (twilight -> predawn -> peach dawn)
  const twilightLayerOpacity = useTransform(smoothProgress, [0, 0.36, 0.65], [1, 0.38, 0]);
  const predawnLayerOpacity = useTransform(smoothProgress, [0.16, 0.48, 0.8], [0, 0.92, 0.12]);
  const dawnLayerOpacity = useTransform(smoothProgress, [0.46, 0.78, 1], [0, 0.78, 1]);
  const cabinBackdropOpacity = useTransform(smoothProgress, [0, 0.45, 0.85], [0.24, 0.14, 0.04]);

  // Step 1, 2, 3 crossfading opacities & gentle Y drifts
  const step0Opacity = useTransform(smoothProgress, [0, 0.25, 0.37], [1, 1, 0]);
  const step1Opacity = useTransform(smoothProgress, [0.26, 0.38, 0.61, 0.72], [0, 1, 1, 0]);
  const step2Opacity = useTransform(smoothProgress, [0.62, 0.74, 1], [0, 1, 1]);

  const step0Y = useTransform(smoothProgress, [0, 0.25, 0.37], [0, 0, -18]);
  const step1Y = useTransform(smoothProgress, [0.26, 0.38, 0.61, 0.72], [18, 0, 0, -18]);
  const step2Y = useTransform(smoothProgress, [0.62, 0.74, 1], [18, 0, 0]);

  const step0Scale = useTransform(smoothProgress, [0, 0.36], [1, 1.04]);
  const step1Scale = useTransform(smoothProgress, [0.28, 0.7], [1.03, 1]);
  const step2Scale = useTransform(smoothProgress, [0.64, 1], [1.03, 1]);

  const steps: StoryStepConfig[] = [
    {
      id: 'sleep',
      index: 1,
      image: '/assets/aistudio/sleep_image_1b063951.png',
      imageAlt: 'Calm dark blue bedroom for restful sleep',
      title: t.sleepCardTitle,
      subtitle: t.sleepCardSubtitle,
      body: t.sleepCardBody,
      tips: t.sleepCardTips,
      badgeColor: '#8FA6D9',
      iconBg: 'bg-[#2A3859]',
    },
    {
      id: 'light',
      index: 2,
      image: '/assets/aistudio/light_image_1bf3a337.png',
      imageAlt: 'Warm morning sunlight on a quiet balcony',
      title: t.lightCardTitle,
      subtitle: t.lightCardSubtitle,
      body: t.lightCardBody,
      tips: t.lightCardTips,
      badgeColor: '#B87716',
      iconBg: 'bg-[#F2C46D]/30',
    },
    {
      id: 'caffeine',
      index: 3,
      image: '/assets/aistudio/coffee_240bee6d.png',
      imageAlt: 'Steaming ceramic cup of morning coffee on a sunlit wooden table',
      title: t.caffeineCardTitle,
      subtitle: t.caffeineCardSubtitle,
      body: t.caffeineCardBody,
      tips: t.caffeineCardTips,
      badgeColor: '#B8593A',
      iconBg: 'bg-[#EE9B7A]/25',
    },
  ];

  const jumpToStep = (index: number) => {
    const el = storyRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targets = [0.06, 0.5, 0.92];
    window.scrollTo({
      top: docTop + scrollable * targets[index],
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const renderStepIcon = (id: StoryStepConfig['id'], lightSurface = false) => {
    if (id === 'sleep') {
      return (
        <Moon
          className={`w-[18px] h-[18px] ${lightSurface ? 'text-[#8FA6D9]' : 'text-[#8FA6D9]'}`}
          aria-hidden="true"
        />
      );
    }
    if (id === 'light') {
      return <Sun className="w-[18px] h-[18px] text-[#B87716]" aria-hidden="true" />;
    }
    return <Coffee className="w-[18px] h-[18px] text-[#B8593A]" aria-hidden="true" />;
  };

  const renderTipIcons = (id: StoryStepConfig['id'], tips: [string, string, string]) => {
    if (id === 'sleep') {
      const icons = [Clock, Moon, MonitorOff];
      return tips.map((tip, i) => {
        const Icon = icons[i];
        return (
          <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#35425E] leading-snug">
            <Icon className="w-4 h-4 text-[#5A76B5] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{tip}</span>
          </li>
        );
      });
    }
    if (id === 'light') {
      const icons = [Sunrise, Sunset, Glasses];
      return tips.map((tip, i) => {
        const Icon = icons[i];
        return (
          <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#35425E] leading-snug">
            <Icon className="w-4 h-4 text-[#B87716] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{tip}</span>
          </li>
        );
      });
    }
    const icons = [Clock, Coffee, CupSoda];
    return tips.map((tip, i) => {
      const Icon = icons[i];
      return (
        <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#35425E] leading-snug">
          <Icon className="w-4 h-4 text-[#B8593A] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{tip}</span>
        </li>
      );
    });
  };

  if (usePinnedDesktop) {
    const opacities = [step0Opacity, step1Opacity, step2Opacity];
    const ys = [step0Y, step1Y, step2Y];
    const scales = [step0Scale, step1Scale, step2Scale];

    return (
      <section
        id="how-it-works"
        ref={storyRef}
        aria-label={t.storyHeading}
        className="relative h-[285vh]"
      >
        <div className="sticky top-0 h-[100svh] overflow-hidden flex flex-col justify-center">
          {/* Smooth twilight-to-peach-dawn background shift across the 3 steps */}
          <motion.div
            aria-hidden="true"
            style={{
              opacity: twilightLayerOpacity,
              background:
                'linear-gradient(180deg, #1F2A44 0%, #344770 46%, #A6B9DB 100%)',
            }}
            className="absolute inset-0 pointer-events-none"
          />
          <motion.div
            aria-hidden="true"
            style={{
              opacity: predawnLayerOpacity,
              background:
                'linear-gradient(160deg, #DCE9F5 0%, #EFE9E4 52%, #FFE3CC 100%)',
            }}
            className="absolute inset-0 pointer-events-none"
          />
          <motion.div
            aria-hidden="true"
            style={{
              opacity: dawnLayerOpacity,
              background:
                'linear-gradient(165deg, #FBF6EF 0%, #FFE3CC 55%, #FCE8D2 100%)',
            }}
            className="absolute inset-0 pointer-events-none"
          />

          {/* Cabin interior atmosphere subtly fading from night flight into dawn */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: cabinBackdropOpacity }}
            className="absolute inset-0 pointer-events-none"
          >
            <img
              src="/assets/aistudio/cabin_b8c1089a.png"
              alt=""
              width={1024}
              height={1024}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1F2A44]/55 via-transparent to-[#1F2A44]/40" />
          </motion.div>

          {/* Main stage content */}
          <div className="relative z-10 max-w-[1180px] mx-auto w-full px-6 lg:px-8 pt-14 pb-6">
            {/* Header row + Sun/Moon Arc + Step progress rail */}
            <div className="flex flex-col gap-3 mb-6">
              <div className="flex items-end justify-between gap-6">
                <div>
                  <p
                    className={`text-xs font-semibold tracking-wide transition-colors duration-500 ${
                      activeStep === 0 ? 'text-[#DCE9F5]' : 'text-[#55627D]'
                    }`}
                  >
                    {t.storyKicker}
                  </p>
                  <h2
                    className={`font-display type-subhead mt-1 transition-colors duration-500 ${
                      activeStep === 0 ? 'text-[#FFFDF9]' : 'text-[#1F2A44]'
                    }`}
                  >
                    {t.storyHeading}
                  </h2>
                </div>

                {/* Clickable 3-step selector */}
                <div className="flex items-center gap-6" role="tablist" aria-label={t.storyHeading}>
                  {steps.map((step, idx) => {
                    const isActive = activeStep === idx;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => jumpToStep(idx)}
                        className={`min-h-[44px] text-left transition-opacity duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/50 rounded-xl px-2 -mx-2 ${
                          isActive ? 'opacity-100' : 'opacity-55 hover:opacity-85'
                        }`}
                      >
                        <span
                          className={`block text-[11px] font-semibold tabular-nums transition-colors duration-500 ${
                            activeStep === 0 ? 'text-[#FFE3CC]' : 'text-[#B86E18]'
                          }`}
                        >
                          {t.storyStepPrefix(step.index)}
                        </span>
                        <span
                          className={`block text-sm font-semibold whitespace-nowrap transition-colors duration-500 ${
                            activeStep === 0 ? 'text-white' : 'text-[#1F2A44]'
                          }`}
                        >
                          {step.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Thin progress line + subtle Sun/Moon arc */}
              <div className="grid grid-cols-12 items-center gap-6">
                <div className="col-span-8 h-[2px] rounded-full bg-[#1F2A44]/15 overflow-hidden relative">
                  <div
                    className={`absolute inset-0 transition-opacity duration-500 ${
                      activeStep === 0 ? 'bg-white/25' : 'bg-[#1F2A44]/10'
                    }`}
                  />
                  <motion.div
                    style={{ scaleX: smoothProgress, transformOrigin: 'left' }}
                    className="relative h-full w-full bg-[var(--dest-accent)] dest-theme-transition"
                  />
                </div>
                <div className="col-span-4 -my-5">
                  <SunMoonArc scrollProgress={smoothProgress} />
                </div>
              </div>
            </div>

            {/* 2-Column Pinned Stage */}
            <div className="grid grid-cols-12 gap-8 lg:gap-10 items-stretch">
              {/* Left: Crossfading Photo Frame */}
              <div className="col-span-6 relative rounded-[28px] overflow-hidden shadow-[0_32px_68px_-22px_rgba(20,29,49,0.34)] aspect-[16/11] bg-[#141D31]">
                {steps.map((step, idx) => (
                  <motion.div
                    key={step.id}
                    style={{
                      opacity: opacities[idx],
                      scale: scales[idx],
                      pointerEvents: activeStep === idx ? 'auto' : 'none',
                    }}
                    className="absolute inset-0 will-change-transform"
                  >
                    <img
                      src={step.image}
                      alt={step.imageAlt}
                      width={1024}
                      height={1024}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#141D31]/45 via-transparent to-transparent"
                    />
                  </motion.div>
                ))}
              </div>

              {/* Right: Crossfading Narrative Card */}
              <div className="col-span-6 relative rounded-[28px] bg-[#FFFDF9]/94 backdrop-blur-md shadow-[var(--shadow-card)] p-8 lg:p-10 flex flex-col justify-center overflow-hidden">
                {steps.map((step, idx) => (
                  <motion.div
                    key={step.id}
                    style={{
                      opacity: opacities[idx],
                      y: ys[idx],
                      pointerEvents: activeStep === idx ? 'auto' : 'none',
                    }}
                    aria-hidden={activeStep !== idx}
                    className={`${
                      idx === 0 ? 'relative' : 'absolute inset-0 p-8 lg:p-10 flex flex-col justify-center'
                    } will-change-transform`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-11 h-11 rounded-full ${
                          step.id === 'sleep' ? 'bg-[#1F2A44]' : step.iconBg
                        } flex items-center justify-center shrink-0`}
                      >
                        {renderStepIcon(step.id)}
                      </span>
                      <div>
                        <p className="text-xs font-medium text-[#55627D]">
                          {t.storyStepPrefix(step.index)} · {step.subtitle}
                        </p>
                        <h3 className="font-display text-2xl lg:text-[28px] font-light text-[#1F2A44] tracking-tight mt-0.5">
                          {step.title}
                        </h3>
                      </div>
                    </div>

                    <p className="text-[15px] text-[#35425E] leading-relaxed mt-5">
                      {step.body}
                    </p>

                    <ul className="mt-5 pt-5 border-t border-[#1F2A44]/[0.08] flex flex-col gap-3">
                      {renderTipIcons(step.id, step.tips)}
                    </ul>

                    <div className="mt-6">
                      <button
                        type="button"
                        tabIndex={activeStep === idx ? 0 : -1}
                        onClick={(e) => onStartPlanning(e)}
                        className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-[#1F2A44] hover:text-[#B86E18] transition-colors cursor-pointer rounded-xl px-1 -mx-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/50"
                      >
                        <span>{t.planMyAdjustment}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Mobile (<768px) or Reduced Motion: 3 stacked cards that reveal cleanly on scroll
  return (
    <section
      id="how-it-works"
      aria-label={t.storyHeading}
      className="max-w-[1180px] mx-auto px-4 sm:px-8 py-14 sm:py-20"
    >
      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: reducedMotion ? 0.2 : DURATION.ui, ease: EASE_DAWN }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8"
      >
        <div>
          <p className="text-xs font-semibold text-[#55627D]">{t.storyKicker}</p>
          <h2 className="font-display type-subhead text-[#1F2A44] mt-1.5 text-balance">
            {t.storyHeading}
          </h2>
          <p className="text-sm text-[#55627D] mt-2 max-w-xl">{t.cuesSubtitle}</p>
        </div>

        {/* Cozy cabin ambiance preview on mobile / reduced motion */}
        <div className="relative w-full sm:w-56 aspect-[16/9] rounded-[22px] overflow-hidden shadow-[var(--shadow-card)] bg-[#1F2A44] shrink-0">
          <img
            src="/assets/aistudio/cabin_b8c1089a.png"
            alt="Quiet cabin seat overlooking twilight sky"
            width={1024}
            height={1024}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#141D31]/40 via-transparent to-transparent"
          />
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {steps.map((step, idx) => {
          const isNavy = step.id === 'sleep';
          const isOpen = expandedCard === step.id;

          return (
            <motion.div
              key={step.id}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{
                duration: reducedMotion ? 0.2 : DURATION.ui,
                delay: reducedMotion ? 0 : idx * 0.08,
                ease: EASE_DAWN,
              }}
              className="flex"
            >
              <Card
                tone={isNavy ? 'navy' : 'white'}
                interactive
                className="p-6 flex flex-col w-full"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`story-card-panel-${step.id}`}
                  onClick={() => setExpandedCard((prev) => (prev === step.id ? null : step.id))}
                  className={`w-full text-left flex flex-col cursor-pointer rounded-[20px] min-h-[44px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/50 focus-visible:ring-offset-4 ${
                    isNavy ? 'focus-visible:ring-offset-[#1F2A44]' : 'focus-visible:ring-offset-[#FFFDF9]'
                  }`}
                >
                  <div className="relative rounded-[20px] overflow-hidden aspect-[16/10] w-full bg-[#141D31]">
                    <img
                      src={step.image}
                      alt={step.imageAlt}
                      width={1024}
                      height={1024}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#1F2A44]/35 via-transparent to-transparent pointer-events-none"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 mt-5 w-full">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-full ${step.iconBg} flex items-center justify-center shrink-0`}
                      >
                        {renderStepIcon(step.id, isNavy)}
                      </span>
                      <div className="min-w-0">
                        <h3
                          className={`text-base font-bold leading-snug ${
                            isNavy ? 'text-white' : 'text-[#1F2A44]'
                          }`}
                        >
                          {step.title}
                        </h3>
                        <p className={`text-xs ${isNavy ? 'text-[#A3B1CC]' : 'text-[#55627D]'}`}>
                          {step.subtitle}
                        </p>
                      </div>
                    </div>
                    <ChevronDown
                      aria-hidden="true"
                      className={`w-5 h-5 shrink-0 transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isNavy ? 'text-[#A3B1CC]' : 'text-[#55627D]'
                      } ${isOpen ? (isNavy ? 'rotate-180 text-white' : 'rotate-180 text-[#1F2A44]') : ''}`}
                    />
                  </div>

                  <p
                    className={`text-sm leading-relaxed mt-4 ${
                      isNavy ? 'text-[#D6DDEC]' : 'text-[#55627D]'
                    }`}
                  >
                    {step.body}
                  </p>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`story-card-panel-${step.id}`}
                      role="region"
                      aria-label={step.title}
                      initial={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      animate={reducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                      exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: reducedMotion ? 0.15 : 0.35, ease: EASE_DAWN }}
                      className="overflow-hidden"
                    >
                      <div
                        className={`mt-5 pt-4 border-t ${
                          isNavy ? 'border-white/10' : 'border-[#1F2A44]/[0.08]'
                        }`}
                      >
                        <ul className="flex flex-col gap-3">
                          {step.tips.map((tip, tipIdx) => (
                            <li
                              key={tipIdx}
                              className={`flex items-start gap-2.5 text-xs sm:text-[13px] leading-snug ${
                                isNavy ? 'text-[#E6ECF8]' : 'text-[#35425E]'
                              }`}
                            >
                              <Clock
                                className={`w-4 h-4 shrink-0 mt-0.5 ${
                                  isNavy ? 'text-[#8FA6D9]' : 'text-[#B86E18]'
                                }`}
                                aria-hidden="true"
                              />
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>

                        <button
                          type="button"
                          onClick={(e) => onStartPlanning(e)}
                          className={`mt-4 min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold transition-colors cursor-pointer rounded-xl px-1 -mx-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/50 ${
                            isNavy
                              ? 'text-[#F2C46D] hover:text-[#FFE3CC]'
                              : 'text-[#B86E18] hover:text-[#1F2A44]'
                          }`}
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
          );
        })}
      </div>
    </section>
  );
};
