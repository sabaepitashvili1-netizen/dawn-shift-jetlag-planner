import React from 'react';
import { ArrowRight, BookmarkCheck, Trash2 } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Translations } from '../lib/i18n';
import { DURATION, EASE_DAWN } from '../lib/motion';
import { formatShiftSigned } from '../lib/plan';
import { Language, RecoveryPlan } from '../types';
import { TimelineBar } from './TimelineBar';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

export interface EmptyStateProps {
  t: Translations;
  lang: Language;
  savedPlan: RecoveryPlan | null;
  demoPlan: RecoveryPlan;
  onStartPlanning: () => void;
  onOpenSavedPlan: () => void;
  onClearSavedPlan: () => void;
  onOpenDemo: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  t,
  lang,
  savedPlan,
  demoPlan,
  onStartPlanning,
  onOpenSavedPlan,
  onClearSavedPlan,
  onOpenDemo,
}) => {
  const reducedMotion = useReducedMotion();

  const renderPreviewCard = (
    plan: RecoveryPlan,
    kicker: string,
    actionLabel: string,
    onOpen: () => void,
    onClear?: () => void
  ) => {
    const originName = lang === 'ka' ? plan.origin.nameKa : plan.origin.name;
    const destName = lang === 'ka' ? plan.destination.nameKa : plan.destination.name;
    const shiftText = formatShiftSigned(plan.shiftHours);
    const dirText = t.directions[plan.direction].toLowerCase();
    const previewDay = plan.days.find((d) => d.isToday) || plan.days[0];

    return (
      <Card tone="white" interactive className="w-full max-w-[480px] p-5 text-left">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#55627D] flex items-center gap-1.5">
              {onClear && (
                <BookmarkCheck className="w-3.5 h-3.5 text-[#E8A24A]" aria-hidden="true" />
              )}
              {kicker}
            </p>
            <p className="font-display text-lg font-normal text-[#1F2A44] mt-1 truncate">
              {originName} → {destName} ({shiftText}, {dirText})
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Button variant="subtle" size="sm" onClick={onOpen}>
              <span>{actionLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Button>
            {onClear && (
              <button
                type="button"
                onClick={onClear}
                aria-label={t.clearSaved}
                title={t.clearSaved}
                className="min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-[#55627D] hover:text-[#B83939] hover:bg-[#FEF4F4] transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
        {previewDay && (
          <div className="mt-4">
            <TimelineBar day={previewDay} variant="compact" />
          </div>
        )}
      </Card>
    );
  };

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 flex flex-col items-center text-center">
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: DURATION.ui, ease: EASE_DAWN }}
        className="relative w-full max-w-[380px] aspect-[16/10] rounded-[28px] overflow-hidden shadow-[var(--shadow-navy)] bg-[#1F2A44]"
      >
        <img
          src="/assets/aistudio/empty_image_6f9f2753.png"
          alt="Airplane wing above sunrise clouds"
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#1F2A44]/25 via-transparent to-transparent"
        />
      </motion.div>

      <motion.h1
        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION.ui, delay: reducedMotion ? 0 : 0.08, ease: EASE_DAWN }}
        className="font-display type-heading text-[#1F2A44] mt-8 max-w-md text-balance"
      >
        {t.emptyTitle}
      </motion.h1>

      <motion.p
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION.ui, delay: reducedMotion ? 0 : 0.16, ease: EASE_DAWN }}
        className="text-sm sm:text-[15px] text-[#55627D] leading-relaxed mt-3 max-w-md"
      >
        {t.emptySubtitle}
      </motion.p>

      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION.ui, delay: reducedMotion ? 0 : 0.24, ease: EASE_DAWN }}
        className="mt-8"
      >
        <Button variant="primary" size="lg" onClick={onStartPlanning}>
          <span>{t.startPlanning}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Button>
      </motion.div>

      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION.ui, delay: reducedMotion ? 0 : 0.32, ease: EASE_DAWN }}
        className="mt-8 w-full flex flex-col items-center gap-4"
      >
        {savedPlan &&
          renderPreviewCard(
            savedPlan,
            t.savedJourney,
            t.openSavedPlan,
            onOpenSavedPlan,
            onClearSavedPlan
          )}
        {renderPreviewCard(demoPlan, t.sampleJourney, t.openDemo, onOpenDemo)}
      </motion.div>
    </section>
  );
};
