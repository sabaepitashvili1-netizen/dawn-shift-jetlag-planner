import React from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Translations } from '../lib/i18n';
import { DURATION, EASE_DAWN } from '../lib/motion';
import { PlanDay } from '../types';
import { TimelineBar } from './TimelineBar';

export interface DayRowProps {
  day: PlanDay;
  expanded: boolean;
  onToggle: () => void;
  t: Translations;
}

export const DayRow: React.FC<DayRowProps> = ({ day, expanded, onToggle, t }) => {
  const reducedMotion = useReducedMotion();
  const label = t.dayLabel(day.dayOffset);

  return (
    <div
      className={`rounded-[20px] transition-colors duration-500 overflow-hidden ${
        day.isToday
          ? 'bg-[var(--dest-accent-soft)]/70 shadow-[0_8px_24px_-12px_rgba(31,42,68,0.16)]'
          : 'bg-[#F4EDE3]'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="w-full min-h-[54px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/40 rounded-[20px]"
      >
        <div className="flex items-center gap-2 min-w-[96px] shrink-0">
          <span className="text-sm font-semibold text-[#1F2A44] whitespace-nowrap">
            {label}
          </span>
          {day.isToday && (
            <span className="px-2.5 py-0.5 rounded-full bg-[var(--dest-accent)] text-[#1F2A44] text-[11px] font-bold whitespace-nowrap dest-theme-transition">
              {t.todayPill}
            </span>
          )}
        </div>

        <div className="flex-1 max-w-[140px]">
          <TimelineBar day={day} variant="compact" />
        </div>

        <ChevronDown
          className={`w-4 h-4 text-[#55627D] shrink-0 transition-transform duration-200 ${
            expanded ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: DURATION.ui, ease: EASE_DAWN }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-2 border-t border-[#1F2A44]/[0.06] flex flex-col gap-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[#55627D]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#8FA6D9]" aria-hidden="true" />
                  {t.sleepRowLabel}
                </span>
                <span className="font-semibold text-[#1F2A44] tabular-nums">{day.sleepLabel}</span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[#55627D]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F2C46D]" aria-hidden="true" />
                  {t.daylightRowLabel}
                </span>
                <span className="font-semibold text-[#1F2A44] tabular-nums">{day.lightLabel}</span>
              </div>

              {day.caffeineLabel && (
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-[#55627D]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#EE9B7A]" aria-hidden="true" />
                    {t.caffeineRowLabel}
                  </span>
                  <span className="font-semibold text-[#1F2A44] tabular-nums">
                    {t.beforeTime(day.caffeineTimeFormatted || '')}
                  </span>
                </div>
              )}

              {day.flightLabel && (
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-[#55627D]">
                    <span
                      className="w-2.5 h-2.5 rounded-full border-[1.5px] border-[#1F2A44]"
                      aria-hidden="true"
                    />
                    {t.flightRowLabel}
                  </span>
                  <span className="font-semibold text-[#1F2A44] tabular-nums">
                    {day.flightLabel}
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
