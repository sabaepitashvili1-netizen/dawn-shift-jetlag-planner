import React from 'react';
import {
  ArrowRight,
  Clock,
  HardDrive,
  ListChecks,
  Pencil,
  Repeat,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Translations } from '../lib/i18n';
import { DURATION, EASE_DAWN } from '../lib/motion';
import { AppErrorInfo, City, Language } from '../types';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

export interface ErrorViewProps {
  t: Translations;
  lang: Language;
  errorInfo: AppErrorInfo;
  originCity?: City;
  onReturnToForm: () => void;
  onFixSameCity: () => void;
  onFixAdvanceArrival: () => void;
  onFixSleepTimes: () => void;
  onRetrySave?: () => void;
}

export const ErrorView: React.FC<ErrorViewProps> = ({
  t,
  lang,
  errorInfo,
  originCity,
  onReturnToForm,
  onFixSameCity,
  onFixAdvanceArrival,
  onFixSleepTimes,
  onRetrySave,
}) => {
  const reducedMotion = useReducedMotion();

  const cityLabel = originCity
    ? `${lang === 'ka' ? originCity.nameKa : originCity.name} (${originCity.code})`
    : 'Tbilisi (TBS)';

  const cards = [
    {
      key: 'route' as const,
      icon: Repeat,
      title: t.errSameTitle,
      body: t.errSameBody(cityLabel),
      action: t.errSameAction,
      onClick: onFixSameCity,
    },
    {
      key: 'flight' as const,
      icon: Clock,
      title: t.errArrivalTitle,
      body: t.errArrivalBody,
      action: t.errArrivalAction,
      onClick: onFixAdvanceArrival,
    },
    {
      key: 'habits' as const,
      icon: ListChecks,
      title: t.errSleepTitle,
      body: t.errSleepBody,
      action: t.errSleepAction,
      onClick: onFixSleepTimes,
    },
  ];

  return (
    <section className="max-w-[1120px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION.ui, ease: EASE_DAWN }}
        className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#FBEAE9] text-[#A23B3B] text-xs font-semibold"
      >
        {t.errorBadge}
      </motion.div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mt-4">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.ui, delay: reducedMotion ? 0 : 0.06, ease: EASE_DAWN }}
        >
          <h1 className="font-display type-heading text-[#1F2A44] text-balance">
            {t.errorTitle}
          </h1>
          <p className="text-sm sm:text-[15px] text-[#55627D] mt-2">
            {errorInfo.message || t.errorSubtitle}
          </p>
        </motion.div>

        <Button
          variant="primary"
          size="md"
          onClick={onReturnToForm}
          className="self-start md:self-auto"
        >
          <Pencil className="w-4 h-4" aria-hidden="true" />
          <span>{t.returnToForm}</span>
        </Button>
      </div>

      {errorInfo.focus === 'storage' && onRetrySave && (
        <Card
          tone="white"
          className="p-6 mt-6 ring-2 ring-[#C94A4A]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3.5">
            <span className="w-10 h-10 rounded-full bg-[#FCEAEA] flex items-center justify-center shrink-0">
              <HardDrive className="w-5 h-5 text-[#C24747]" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#1F2A44]">{t.errStorageTitle}</h2>
              <p className="text-sm text-[#55627D] mt-0.5">{t.errStorageBody}</p>
            </div>
          </div>
          <Button variant="primary" size="sm" onClick={onRetrySave}>
            {t.errStorageRetry}
          </Button>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        {cards.map((c, idx) => {
          const Icon = c.icon;
          const isFocused = errorInfo.focus === c.key;
          return (
            <motion.div
              key={c.key}
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: DURATION.ui,
                delay: reducedMotion ? 0 : 0.1 + idx * 0.08,
                ease: EASE_DAWN,
              }}
              className="flex"
            >
              <Card
                tone="white"
                interactive
                className={`p-6 flex flex-col justify-between w-full ${
                  isFocused ? 'ring-2 ring-[#E8A24A]/60' : ''
                }`}
              >
                <div>
                  <span className="w-10 h-10 rounded-full bg-[#FCEAEA] flex items-center justify-center">
                    <Icon className="w-[18px] h-[18px] text-[#C24747]" aria-hidden="true" />
                  </span>
                  <h2 className="text-base font-bold text-[#1F2A44] mt-4">{c.title}</h2>
                  <p className="text-sm text-[#55627D] leading-relaxed mt-2">{c.body}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#1F2A44]/[0.06]">
                  <button
                    type="button"
                    onClick={c.onClick}
                    className="min-h-[44px] -mx-2 px-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F2A44] hover:text-[#C47C21] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E8A24A]/35 rounded-xl"
                  >
                    <span>{c.action}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
