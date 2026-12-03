import React, { useMemo } from 'react';
import { ArrowRight, ChevronDown, Clock, PlaneLanding } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CITIES, getCityById } from '../data/cities';
import { getDestinationVisual } from '../lib/destinations';
import { Translations } from '../lib/i18n';
import { DURATION, EASE_DAWN } from '../lib/motion';
import {
  addDaysToDateStr,
  formatShiftSigned,
  generateRecoveryPlan,
  getTodayDateStr,
} from '../lib/plan';
import { Language } from '../types';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

export interface QuickTeaserProps {
  t: Translations;
  lang: Language;
  selectedCityId: string;
  onSelectCity: (cityId: string) => void;
  onBuildFullPlan: (cityId: string, e?: React.MouseEvent<HTMLElement>) => void;
}

export const QuickTeaser: React.FC<QuickTeaserProps> = ({
  t,
  lang,
  selectedCityId,
  onSelectCity,
  onBuildFullPlan,
}) => {
  const reducedMotion = useReducedMotion();

  const destinationOptions = useMemo(
    () => CITIES.filter((c) => c.id !== 'tbilisi'),
    []
  );

  const activeDestId = useMemo(() => {
    if (destinationOptions.some((c) => c.id === selectedCityId)) {
      return selectedCityId;
    }
    return 'new-york';
  }, [destinationOptions, selectedCityId]);

  const teaserPlan = useMemo(() => {
    const depDate = addDaysToDateStr(getTodayDateStr(), 3);
    return generateRecoveryPlan({
      originId: 'tbilisi',
      destinationId: activeDestId,
      departureDate: depDate,
      departureTime: '10:00',
      arrivalDate: depDate,
      arrivalTime: '15:30',
      usualBedtime: '23:00',
      usualWakeTime: '07:00',
      includeCaffeine: true,
      preFlightAdjustment: true,
    });
  }, [activeDestId]);

  const visual = useMemo(() => getDestinationVisual(activeDestId), [activeDestId]);
  const destCity = useMemo(() => getCityById(activeDestId), [activeDestId]);

  const shiftLabel = formatShiftSigned(teaserPlan.shiftHours);
  const directionLabel = t.directions[teaserPlan.direction].toLowerCase();
  const resultLine =
    teaserPlan.direction === 'same'
      ? t.teaserSameZoneSentence(shiftLabel)
      : t.teaserResultSentence(shiftLabel, directionLabel, teaserPlan.recoveryDays);

  return (
    <section
      aria-label={t.teaserTitle}
      className="max-w-[920px] mx-auto px-4 sm:px-8 py-14 sm:py-20"
    >
      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: reducedMotion ? 0.2 : DURATION.ui, ease: EASE_DAWN }}
      >
        <Card tone="white" className="p-6 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
            <div className={visual ? 'md:col-span-7' : 'md:col-span-12'}>
              <p className="text-xs font-semibold text-[#55627D]">{t.teaserKicker}</p>
              <h2 className="font-display type-subhead text-[#1F2A44] mt-1.5 text-balance">
                {t.teaserTitle}
              </h2>

              <div className="mt-6 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#55627D]">
                  <label htmlFor="quick-teaser-destination">{t.teaserDestinationLabel}</label>
                  <span>{t.teaserOriginNote}</span>
                </div>

                <div className="relative">
                  <PlaneLanding
                    className="w-4 h-4 text-[#55627D] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <select
                    id="quick-teaser-destination"
                    value={activeDestId}
                    onChange={(e) => onSelectCity(e.target.value)}
                    className="w-full min-h-[48px] pl-11 pr-10 py-3 rounded-[18px] bg-[#F4EDE3] hover:bg-[#EDE4D8] text-sm sm:text-[15px] font-semibold text-[#1F2A44] appearance-none cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/45"
                  >
                    {destinationOptions.map((city) => (
                      <option key={city.id} value={city.id}>
                        {lang === 'ka' ? city.nameKa : city.name} ({city.code}) —{' '}
                        {lang === 'ka' ? city.countryKa : city.country}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="w-4 h-4 text-[#55627D] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Instant calculation readout */}
              <div
                aria-live="polite"
                className="mt-4 rounded-[20px] bg-[var(--dest-accent-soft)]/70 dest-theme-transition px-4 py-3.5 flex items-start gap-3"
              >
                <span className="w-9 h-9 rounded-full bg-[#FFFDF9] flex items-center justify-center shrink-0 shadow-[0_4px_12px_-4px_rgba(31,42,68,0.12)] mt-0.5">
                  <Clock className="w-4 h-4 text-[#1F2A44]" aria-hidden="true" />
                </span>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={`${activeDestId}-${lang}`}
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: reducedMotion ? 0.12 : 0.25, ease: EASE_DAWN }}
                    className="text-sm sm:text-[15px] font-semibold text-[#1F2A44] tabular-nums leading-snug self-center"
                  >
                    {resultLine}
                  </motion.p>
                </AnimatePresence>
              </div>

              <div className="mt-6">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={(e) => onBuildFullPlan(activeDestId, e)}
                >
                  <span>{t.teaserBuildButton}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            {visual && destCity && (
              <div className="md:col-span-5">
                <div className="relative aspect-[16/11] md:aspect-[4/4.3] rounded-[22px] overflow-hidden bg-[#1F2A44] shadow-[0_18px_38px_-16px_rgba(31,42,68,0.28)]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={visual.photo}
                      src={visual.photo}
                      alt={`${visual.cityName} at sunrise`}
                      width={1024}
                      height={576}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reducedMotion ? 0.15 : 0.65, ease: EASE_DAWN }}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `linear-gradient(to top, rgba(20,29,49,0.78) 0%, ${visual.palette.overlayTint} 45%, transparent 100%)`,
                    }}
                  />
                  <div className="absolute inset-x-4 bottom-4">
                    <p className="text-[11px] font-semibold tracking-wider uppercase text-white/80">
                      {visual.code} · {lang === 'ka' ? destCity.countryKa : destCity.country}
                    </p>
                    <p className="font-display text-xl text-white mt-0.5">
                      {lang === 'ka' ? visual.cityNameKa : visual.cityName}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>
      </motion.div>
    </section>
  );
};
