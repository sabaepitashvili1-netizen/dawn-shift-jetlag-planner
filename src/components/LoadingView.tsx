import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { DestinationVisual } from '../lib/destinations';
import { Translations } from '../lib/i18n';
import { DURATION, EASE_DAWN } from '../lib/motion';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

export interface LoadingViewProps {
  t: Translations;
  destinationVisual?: DestinationVisual | null;
  onSkipToPlan: () => void;
}

export const LoadingView: React.FC<LoadingViewProps> = ({
  t,
  destinationVisual,
  onSkipToPlan,
}) => {
  const reducedMotion = useReducedMotion();
  const [statusIndex, setStatusIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % t.loadingStatuses.length);
    }, 620);
    return () => window.clearInterval(interval);
  }, [t.loadingStatuses.length]);

  const currentStatus = t.loadingStatuses[statusIndex] || t.loadingTitle;
  const horizonStart = destinationVisual?.palette.bgStart || '#FFE3CC';
  const sunAccent = destinationVisual?.palette.accent || '#E8A24A';

  return (
    <section
      className="max-w-[780px] mx-auto px-4 sm:px-8 py-12 sm:py-16"
      aria-busy="true"
      aria-live="polite"
    >
      <Card tone="white" className="p-6 sm:p-10 overflow-hidden">
        {/* Calm Sunrise Stage */}
        <div className="relative h-56 sm:h-64 rounded-[22px] overflow-hidden bg-[#1F2A44]">
          {/* Sky shifting smoothly from night twilight into destination dawn */}
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.7, ease: EASE_DAWN }}
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, #273A63 0%, #6A7EA8 38%, ${sunAccent} 76%, ${horizonStart} 100%)`,
            }}
          />

          {/* Soft atmospheric halo behind rising sun */}
          <motion.div
            initial={
              reducedMotion
                ? { opacity: 0.75, y: 0 }
                : { opacity: 0.15, y: 74, scale: 0.85 }
            }
            animate={
              reducedMotion
                ? { opacity: 0.75, y: 0 }
                : { opacity: 0.9, y: -6, scale: 1.08 }
            }
            transition={{ duration: 1.65, ease: EASE_DAWN }}
            className="absolute left-1/2 bottom-10 -translate-x-1/2 w-52 h-52 rounded-full pointer-events-none"
            style={{
              background: `radial-gradient(circle, rgba(242,196,109,0.75) 0%, ${sunAccent}44 45%, rgba(232,162,74,0) 72%)`,
            }}
          />

          {/* Rising Golden Sun */}
          <motion.div
            initial={reducedMotion ? { y: 0 } : { y: 84, scale: 0.88 }}
            animate={{ y: 0, scale: 1 }}
            transition={{ duration: 1.6, ease: EASE_DAWN }}
            className="absolute left-1/2 bottom-14 -translate-x-1/2 w-20 h-20 sm:w-24 sm:h-24 rounded-full shadow-[0_0_48px_rgba(242,196,109,0.75)]"
            style={{
              background: `radial-gradient(circle at 35% 35%, #FFF2CC 0%, #F2C46D 55%, ${sunAccent} 100%)`,
            }}
          />

          {/* Horizon cloud silhouettes */}
          <svg
            viewBox="0 0 800 120"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 w-full h-24 pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M0,78 C160,44 310,92 470,66 C610,44 710,70 800,56 L800,120 L0,120 Z"
              fill="#FFFDF9"
              fillOpacity="0.28"
            />
            <path
              d="M0,92 C190,70 360,104 540,84 C670,70 740,86 800,80 L800,120 L0,120 Z"
              fill="#1F2A44"
            />
          </svg>
        </div>

        {/* Status copy & skip action */}
        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-h-[58px] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.h1
                key={currentStatus}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: DURATION.ui, ease: EASE_DAWN }}
                className="font-display type-subhead text-[#1F2A44]"
              >
                {currentStatus}
              </motion.h1>
            </AnimatePresence>
            <p className="text-sm text-[#55627D] mt-1.5">{t.loadingSubtitle}</p>
          </div>

          <Button
            variant="secondary"
            size="md"
            onClick={onSkipToPlan}
            className="self-start sm:self-auto"
          >
            <span>{t.viewPlan}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </div>
      </Card>
    </section>
  );
};
