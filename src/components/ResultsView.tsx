import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CalendarPlus,
  Coffee,
  Moon,
  Pencil,
  Printer,
  Sun,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { DemoPreset, getCityById } from '../data/cities';
import { getDestinationVisual } from '../lib/destinations';
import { Translations } from '../lib/i18n';
import { DURATION, EASE_DAWN, useAnimatedNumber } from '../lib/motion';
import { computeTimeShiftHours, formatShiftSigned } from '../lib/plan';
import { Language, PlanDay, RecoveryPlan } from '../types';
import { DayRow } from './DayRow';
import { Disclaimer } from './Disclaimer';
import { RouteMap } from './RouteMap';
import { TimelineBar } from './TimelineBar';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { SeverityBadge } from './ui/SeverityBadge';

export interface ResultsViewProps {
  t: Translations;
  lang: Language;
  plan: RecoveryPlan;
  customPlan: RecoveryPlan | null;
  demoPresets: DemoPreset[];
  isSaved: boolean;
  onSelectDemo: (key: 'fra-bkk' | 'tbs-jfk') => void;
  onSelectCustomPlan: () => void;
  onSavePlan: () => void;
  onExportCalendar: () => void;
  onPrintPlan: () => void;
  onEditRoute: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  t,
  lang,
  plan,
  customPlan,
  demoPresets,
  isSaved,
  onSelectDemo,
  onSelectCustomPlan,
  onSavePlan,
  onExportCalendar,
  onPrintPlan,
  onEditRoute,
}) => {
  const reducedMotion = useReducedMotion();

  const defaultDayId =
    plan.days.find((d) => d.isToday)?.id || plan.days[0]?.id || 'day--1';

  const [selectedDayId, setSelectedDayId] = useState<string>(defaultDayId);
  const [expandedMobileIds, setExpandedMobileIds] = useState<Record<string, boolean>>({
    [defaultDayId]: true,
  });

  const activeDay: PlanDay = useMemo(
    () => plan.days.find((d) => d.id === selectedDayId) || plan.days[0],
    [plan.days, selectedDayId]
  );

  const destVisual = useMemo(
    () => getDestinationVisual(plan.destination.id),
    [plan.destination.id]
  );

  const animatedShift = useAnimatedNumber(plan.shiftHours, {
    duration: 0.7,
    reducedMotion: Boolean(reducedMotion),
    decimals: 1,
  });
  const animatedRecoveryDays = useAnimatedNumber(plan.recoveryDays, {
    duration: 0.65,
    reducedMotion: Boolean(reducedMotion),
    decimals: 0,
  });

  const displayShift = formatShiftSigned(Math.round(animatedShift * 2) / 2);
  const displayDays = Math.round(animatedRecoveryDays);

  const originName = lang === 'ka' ? plan.origin.nameKa : plan.origin.name;
  const destName = lang === 'ka' ? plan.destination.nameKa : plan.destination.name;
  const shiftFormatted = formatShiftSigned(plan.shiftHours);
  const directionText = t.directions[plan.direction];
  const severityText = t.severities[plan.severity];

  const presetTabs = useMemo(() => {
    return demoPresets.map((preset) => {
      const o = getCityById(preset.input.originId)!;
      const d = getCityById(preset.input.destinationId)!;
      const { shiftHours } = computeTimeShiftHours(
        o.timeZone,
        d.timeZone,
        preset.input.departureDate
      );
      const shiftStr = formatShiftSigned(shiftHours);
      const oName = lang === 'ka' ? o.nameKa : o.name;
      const dName = lang === 'ka' ? d.nameKa : d.name;
      return {
        key: preset.key,
        fullLabel: `${oName} → ${dName} (${shiftStr})`,
        shortLabel: `${o.code} → ${d.code} (${shiftStr})`,
        isActive: plan.isDemo && plan.demoKey === preset.key,
      };
    });
  }, [demoPresets, lang, plan.demoKey, plan.isDemo]);

  const toggleMobileRow = (dayId: string) => {
    setExpandedMobileIds((prev) => ({
      ...prev,
      [dayId]: !prev[dayId],
    }));
  };

  const lightStepCopy =
    activeDay.lightInstructionKey === 'morningLight'
      ? t.stepMorningLight(activeDay.lightStartFormatted)
      : activeDay.lightInstructionKey === 'eveningLight'
        ? t.stepEveningLight(activeDay.lightStartFormatted)
        : t.stepSteadyLight(activeDay.lightStartFormatted);

  const caffeineStepCopy = activeDay.caffeineTimeFormatted
    ? t.stepCaffeine(activeDay.caffeineTimeFormatted)
    : t.stepNoCaffeineGuidance;

  const sleepStepCopy = t.stepSleep(activeDay.bedtimeFormatted);

  const activeDayLabel = t.dayLabel(activeDay.dayOffset);
  const todayHeading = activeDay.isToday
    ? t.todayTitle(activeDayLabel)
    : activeDayLabel;

  return (
    <section className="max-w-[1180px] mx-auto px-4 sm:px-8 pt-6 sm:pt-8 pb-16">
      {/* Desktop Top Toolbar (>= 768px) */}
      <div className="hidden md:flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-full bg-[#FFFDF9]/90 shadow-[0_8px_22px_-10px_rgba(31,42,68,0.08)]">
          <span className="px-3 py-1.5 text-xs font-semibold text-[#55627D] whitespace-nowrap">
            {plan.isDemo ? t.demoData : t.yourPlan}
          </span>
          {customPlan && (
            <button
              type="button"
              onClick={onSelectCustomPlan}
              className={`min-h-[44px] px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors duration-500 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/40 ${
                !plan.isDemo
                  ? 'bg-[var(--dest-accent-soft)] text-[#1F2A44]'
                  : 'text-[#55627D] hover:text-[#1F2A44] hover:bg-[#FBF6EF]'
              }`}
            >
              {lang === 'ka' ? customPlan.origin.nameKa : customPlan.origin.name} →{' '}
              {lang === 'ka' ? customPlan.destination.nameKa : customPlan.destination.name} (
              {formatShiftSigned(customPlan.shiftHours)})
            </button>
          )}
          {presetTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => onSelectDemo(tab.key)}
              className={`min-h-[44px] px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors duration-500 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/40 ${
                tab.isActive
                  ? 'bg-[var(--dest-accent-soft)] text-[#1F2A44]'
                  : 'text-[#55627D] hover:text-[#1F2A44] hover:bg-[#FBF6EF]'
              }`}
            >
              {tab.fullLabel}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="primary" size="sm" onClick={onSavePlan}>
            {isSaved ? (
              <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Bookmark className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{isSaved ? t.saved : t.savePlan}</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={onExportCalendar}>
            <CalendarPlus className="w-4 h-4" aria-hidden="true" />
            <span>{t.addToCalendar}</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={onPrintPlan}>
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>{t.print}</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={onEditRoute}>
            <Pencil className="w-4 h-4" aria-hidden="true" />
            <span>{t.editRoute}</span>
          </Button>
        </div>
      </div>

      {/* Mobile Top Toolbar (< 768px) */}
      <div className="flex md:hidden flex-col gap-3 no-print">
        <div className="flex items-center justify-between gap-2">
          <span className="px-3.5 py-1.5 rounded-full bg-[#FFFDF9] text-xs font-semibold text-[#55627D] shadow-[0_6px_16px_-8px_rgba(31,42,68,0.1)]">
            {plan.isDemo ? t.demoData : t.yourPlan}
          </span>
          <Button variant="secondary" size="sm" onClick={onEditRoute}>
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.editRoute}</span>
          </Button>
        </div>

        <div className="w-full p-1 rounded-full bg-[#FFFDF9] shadow-[0_6px_16px_-8px_rgba(31,42,68,0.08)] grid grid-cols-2 gap-1">
          {!plan.isDemo && customPlan ? (
            <>
              <button
                type="button"
                onClick={onSelectCustomPlan}
                className="min-h-[44px] px-2.5 rounded-full text-xs font-semibold bg-[var(--dest-accent-soft)] text-[#1F2A44] truncate"
              >
                {customPlan.origin.code} → {customPlan.destination.code} (
                {formatShiftSigned(customPlan.shiftHours)})
              </button>
              <button
                type="button"
                onClick={() => onSelectDemo(presetTabs[0].key)}
                className="min-h-[44px] px-2.5 rounded-full text-xs font-semibold text-[#55627D] truncate"
              >
                {presetTabs[0].shortLabel}
              </button>
            </>
          ) : (
            presetTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => onSelectDemo(tab.key)}
                className={`min-h-[44px] px-2.5 rounded-full text-xs font-semibold transition-colors truncate ${
                  tab.isActive
                    ? 'bg-[var(--dest-accent-soft)] text-[#1F2A44]'
                    : 'text-[#55627D]'
                }`}
              >
                {tab.shortLabel}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Destination Header Photo Banner (shown when destination has a photo) */}
      <AnimatePresence mode="wait">
        {destVisual && (
          <motion.div
            key={destVisual.cityId}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.scene, ease: EASE_DAWN }}
            className="mt-6 relative rounded-[28px] overflow-hidden shadow-[0_24px_54px_-20px_rgba(31,42,68,0.26)] aspect-[16/9] sm:aspect-[21/8] max-h-[240px] w-full bg-[#1F2A44] print-card"
          >
            <img
              src={destVisual.photo}
              alt={`${destVisual.cityName} at sunrise`}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover ${
                reducedMotion ? '' : 'ken-burns'
              }`}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `linear-gradient(to top, rgba(20, 29, 49, 0.84) 0%, ${destVisual.palette.overlayTint} 45%, transparent 100%)`,
              }}
            />
            <div className="absolute inset-x-5 bottom-4 sm:inset-x-8 sm:bottom-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold tracking-wider uppercase text-white/80">
                  {destVisual.code} · {plan.destinationUtcOffset}
                </p>
                <p className="font-display text-2xl sm:text-[30px] font-normal text-white leading-tight mt-0.5">
                  {lang === 'ka' ? destVisual.taglineKa : destVisual.tagline}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Flight Route Map inside rounded 28px card (plays follow camera once, then stays on fit view) */}
      <Card tone="white" className="mt-6 p-3 sm:p-4 overflow-hidden print-card">
        <RouteMap
          origin={plan.origin}
          destination={plan.destination}
          departureDate={plan.input.departureDate}
          lang={lang}
          cameraMode="follow"
          animateKey={plan.id}
        />
      </Card>

      {/* Top 2-column Summary + Today Action Card */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-6">
        {/* Summary Card */}
        <Card
          tone="white"
          className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between print-card"
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#55627D]">{t.yourJourney}</span>
              <SeverityBadge severity={plan.severity} label={severityText} />
            </div>

            <h1 className="font-display type-heading text-[#1F2A44] mt-3">
              {originName} → {destName}
            </h1>

            <p className="text-sm text-[#55627D] mt-2.5 leading-relaxed">
              {t.journeySummary(directionText, shiftFormatted, plan.recoveryDays)}
            </p>
          </div>

          <div className="mt-6 pt-6 border-t border-[#1F2A44]/[0.06] grid grid-cols-3 gap-4">
            <div>
              <p className="text-[11px] sm:text-xs font-medium text-[#55627D]">
                {t.directionLabel}
              </p>
              <p className="text-base sm:text-lg font-bold text-[#1F2A44] mt-1">
                {directionText}
              </p>
            </div>
            <div>
              <p className="text-[11px] sm:text-xs font-medium text-[#55627D]">
                <span className="hidden sm:inline">{t.timeZonesLabel}</span>
                <span className="sm:hidden">{t.zonesShort}</span>
              </p>
              <p className="text-base sm:text-lg font-bold text-[#1F2A44] tabular-nums mt-1">
                {t.hoursUnit(displayShift)}
              </p>
            </div>
            <div>
              <p className="text-[11px] sm:text-xs font-medium text-[#55627D]">
                <span className="hidden sm:inline">{t.settlingInLabel}</span>
                <span className="sm:hidden">{t.settlingShort}</span>
              </p>
              <p className="text-base sm:text-lg font-bold text-[#1F2A44] tabular-nums mt-1">
                {t.daysUnit(displayDays)}
              </p>
            </div>
          </div>
        </Card>

        {/* Dark Navy Today Card */}
        <Card
          tone="navy"
          className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between print-card print-dark-card"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl sm:text-[24px] font-normal text-white">
              {todayHeading}
            </h2>
            <span className="px-3.5 py-1 rounded-full bg-[var(--dest-accent)] dest-theme-transition text-[#1F2A44] text-xs font-bold whitespace-nowrap">
              {t.next3Steps}
            </span>
          </div>

          <div className="flex flex-col gap-3 mt-6">
            <div className="rounded-[18px] bg-[#2A3859] px-4 py-3.5 flex items-center gap-3">
              <Sun className="w-4 h-4 text-[#F2C46D] shrink-0" aria-hidden="true" />
              <p className="text-xs sm:text-[13px] font-medium text-white/95 leading-snug">
                {lightStepCopy}
              </p>
            </div>

            <div className="rounded-[18px] bg-[#2A3859] px-4 py-3.5 flex items-center gap-3">
              <Coffee className="w-4 h-4 text-[#EE9B7A] shrink-0" aria-hidden="true" />
              <p className="text-xs sm:text-[13px] font-medium text-white/95 leading-snug">
                {caffeineStepCopy}
              </p>
            </div>

            <div className="rounded-[18px] bg-[#2A3859] px-4 py-3.5 flex items-center gap-3">
              <Moon className="w-4 h-4 text-[#8FA6D9] shrink-0" aria-hidden="true" />
              <p className="text-xs sm:text-[13px] font-medium text-white/95 leading-snug">
                {sleepStepCopy}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Mobile Primary Actions (< 768px) */}
      <div className="grid grid-cols-2 gap-3 mt-4 md:hidden no-print">
        <Button variant="primary" size="md" onClick={onSavePlan} className="w-full">
          {isSaved ? (
            <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Bookmark className="w-4 h-4" aria-hidden="true" />
          )}
          <span>{isSaved ? t.saved : t.savePlan}</span>
        </Button>
        <Button variant="secondary" size="md" onClick={onExportCalendar} className="w-full">
          <CalendarPlus className="w-4 h-4" aria-hidden="true" />
          <span>{t.addToCalendar}</span>
        </Button>
      </div>

      {/* Day-by-day Ribbon Card */}
      <Card tone="white" className="mt-6 p-6 sm:p-8 print-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display type-subhead text-[#1F2A44]">{t.ribbonTitle}</h2>
            <p className="text-xs sm:text-sm text-[#55627D] mt-1.5">
              <span className="hidden md:inline">{t.ribbonSubtitleDesktop}</span>
              <span className="md:hidden">{t.ribbonSubtitleMobile}</span>
            </p>
          </div>

          {/* Legend */}
          <div className="inline-flex flex-wrap items-center gap-3.5 px-4 py-2 rounded-full bg-[#F4EDE3] text-xs font-medium text-[#55627D] self-start md:self-auto">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#8FA6D9]" aria-hidden="true" />
              {t.legendSleep}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F2C46D]" aria-hidden="true" />
              {t.legendLight}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#EE9B7A]" aria-hidden="true" />
              <span className="hidden sm:inline">{t.legendCaffeine}</span>
              <span className="sm:hidden">{t.legendCaffeineShort}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full border-[1.5px] border-[#1F2A44]"
                aria-hidden="true"
              />
              {t.legendFlight}
            </span>
          </div>
        </div>

        {/* Desktop 24-hour horizontal timeline (>= 768px) */}
        <div className="hidden md:block mt-6">
          <div className="grid grid-cols-[140px_1fr] items-center gap-4 px-3 pb-2 text-xs font-medium text-[#55627D] tabular-nums">
            <span>{t.dayHeader}</span>
            <div className="flex items-center justify-between">
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>24:00</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {plan.days.map((day, idx) => {
              const isSelected = day.id === activeDay.id;
              return (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => setSelectedDayId(day.id)}
                  className={`relative w-full grid grid-cols-[140px_1fr] items-center gap-4 px-3 py-2 rounded-[20px] text-left transition-colors duration-500 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/40 ${
                    day.isToday
                      ? 'bg-[var(--dest-accent-soft)]/65'
                      : isSelected
                        ? 'bg-[#F4EDE3]'
                        : 'hover:bg-[#FBF6EF]'
                  }`}
                >
                  {day.isToday && !reducedMotion && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ opacity: 0.1 }}
                      animate={{ opacity: [0.1, 0.75, 0.2] }}
                      transition={{ duration: 1.4, delay: 0.45, ease: EASE_DAWN }}
                      className="absolute inset-0 rounded-[20px] ring-2 ring-[var(--dest-accent)]/55 shadow-[0_0_24px_rgba(31,42,68,0.12)] pointer-events-none"
                    />
                  )}

                  <div className="relative z-10 flex items-center gap-2 min-w-0">
                    <span className="text-xs sm:text-[13px] font-semibold text-[#1F2A44] whitespace-nowrap">
                      {t.dayLabel(day.dayOffset)}
                    </span>
                    {day.isToday && (
                      <span className="px-2 py-0.5 rounded-full bg-[var(--dest-accent)] dest-theme-transition text-[#1F2A44] text-[11px] font-bold whitespace-nowrap">
                        {t.todayPill}
                      </span>
                    )}
                  </div>
                  <TimelineBar
                    day={day}
                    variant="full"
                    animateDraw
                    staggerIndex={idx}
                    className="relative z-10"
                  />
                </button>
              );
            })}
          </div>

          {/* Selected day local times detail strip */}
          <div className="mt-5 pt-4 border-t border-[#1F2A44]/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs text-[#55627D] tabular-nums">
            <span className="font-semibold text-[#1F2A44]">
              {t.dayLabel(activeDay.dayOffset)} · {activeDay.dateStr}
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <span>
                {t.sleepRowLabel}:{' '}
                <strong className="text-[#1F2A44]">{activeDay.sleepLabel}</strong>
              </span>
              <span>
                {t.daylightRowLabel}:{' '}
                <strong className="text-[#1F2A44]">{activeDay.lightLabel}</strong>
              </span>
              {activeDay.caffeineTimeFormatted && (
                <span>
                  {t.caffeineRowLabel}:{' '}
                  <strong className="text-[#1F2A44]">
                    {t.beforeTime(activeDay.caffeineTimeFormatted)}
                  </strong>
                </span>
              )}
              {activeDay.flightLabel && (
                <span>
                  {t.flightRowLabel}:{' '}
                  <strong className="text-[#1F2A44]">{activeDay.flightLabel}</strong>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Mobile expandable day list (< 768px) */}
        <div className="md:hidden flex flex-col gap-2.5 mt-5">
          {plan.days.map((day) => (
            <DayRow
              key={day.id}
              day={day}
              expanded={Boolean(expandedMobileIds[day.id])}
              onToggle={() => toggleMobileRow(day.id)}
              t={t}
            />
          ))}
        </div>
      </Card>

      {/* Mobile secondary print button */}
      <div className="mt-4 md:hidden no-print">
        <Button variant="secondary" size="sm" onClick={onPrintPlan} className="w-full">
          <Printer className="w-4 h-4" aria-hidden="true" />
          <span>{t.print}</span>
        </Button>
      </div>

      {/* Bottom Disclaimer */}
      <Disclaimer text={t.disclaimerText} className="mt-6" />
    </section>
  );
};
