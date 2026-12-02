import React, { useMemo, useRef } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Clock,
  Plane,
  PlaneLanding,
  PlaneTakeoff,
  Sparkles,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CITIES, DemoPreset, getCityById } from '../data/cities';
import { getDestinationVisual } from '../lib/destinations';
import { Translations } from '../lib/i18n';
import {
  DURATION,
  EASE_DAWN,
  SPRING_TOGGLE,
  useAnimatedNumber,
} from '../lib/motion';
import {
  addDaysToDateStr,
  computeFlightDurationMinutes,
  computeTimeShiftHours,
  formatDurationMinutes,
  formatShiftSigned,
  getDirection,
  getSeverity,
  validateFlightStep,
  validateHabitsStep,
  validateRouteStep,
} from '../lib/plan';
import { Language, PlannerInput, WizardStep } from '../types';
import { RouteMap } from './RouteMap';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { CitySelect } from './ui/CitySelect';
import { Input } from './ui/Input';
import { SeverityBadge } from './ui/SeverityBadge';
import { Stepper } from './ui/Stepper';
import { TimePicker } from './ui/TimePicker';

export interface PlannerWizardProps {
  t: Translations;
  lang: Language;
  step: WizardStep;
  input: PlannerInput;
  demoPresets: DemoPreset[];
  autoFocusField?: 'destination' | 'bedtime' | null;
  onChangeInput: (next: PlannerInput) => void;
  onChangeStep: (nextStep: WizardStep) => void;
  onGoHome: () => void;
  onSubmitPlan: () => void;
}

const stepVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 28 : -28,
    opacity: 0,
    filter: 'blur(4px)',
  }),
  center: {
    x: 0,
    opacity: 1,
    filter: 'blur(0px)',
  },
  exit: (dir: number) => ({
    x: dir > 0 ? -28 : 28,
    opacity: 0,
    filter: 'blur(4px)',
  }),
};

export const PlannerWizard: React.FC<PlannerWizardProps> = ({
  t,
  lang,
  step,
  input,
  demoPresets,
  autoFocusField,
  onChangeInput,
  onChangeStep,
  onGoHome,
  onSubmitPlan,
}) => {
  const reducedMotion = useReducedMotion();
  const prevStepRef = useRef<WizardStep>(step);
  const directionRef = useRef<number>(1);

  if (prevStepRef.current !== step) {
    directionRef.current = step > prevStepRef.current ? 1 : -1;
    prevStepRef.current = step;
  }

  const destVisual = useMemo(
    () => getDestinationVisual(input.destinationId),
    [input.destinationId]
  );

  const step1Validation = useMemo(() => validateRouteStep(input), [input]);
  const step2Validation = useMemo(() => validateFlightStep(input), [input]);
  const step3Validation = useMemo(() => validateHabitsStep(input), [input]);

  const maxReachableStep: WizardStep = !step1Validation.valid
    ? 1
    : !step2Validation.valid
      ? 2
      : 3;

  const originCity = getCityById(input.originId);
  const destCity = getCityById(input.destinationId);

  const shiftInfo = useMemo(() => {
    if (!originCity || !destCity) return null;
    return computeTimeShiftHours(originCity.timeZone, destCity.timeZone, input.departureDate);
  }, [originCity, destCity, input.departureDate]);

  const animatedShift = useAnimatedNumber(shiftInfo?.shiftHours ?? 0, {
    duration: 0.55,
    reducedMotion: Boolean(reducedMotion),
    decimals: 1,
  });

  const roundedAnimatedShift = Math.round(animatedShift * 2) / 2;

  const durationMinutes = useMemo(() => computeFlightDurationMinutes(input), [input]);

  const presetLabels = useMemo(() => {
    return demoPresets.map((preset) => {
      const o = getCityById(preset.input.originId)!;
      const d = getCityById(preset.input.destinationId)!;
      const { shiftHours } = computeTimeShiftHours(
        o.timeZone,
        d.timeZone,
        preset.input.departureDate
      );
      const oName = lang === 'ka' ? o.nameKa : o.name;
      const dName = lang === 'ka' ? d.nameKa : d.name;
      return {
        preset,
        label: `${oName} → ${dName} (${formatShiftSigned(shiftHours)})`,
        isActive:
          input.originId === preset.input.originId &&
          input.destinationId === preset.input.destinationId,
      };
    });
  }, [demoPresets, input.originId, input.destinationId, lang]);

  const handleSwapCities = () => {
    onChangeInput({
      ...input,
      originId: input.destinationId,
      destinationId: input.originId,
    });
  };

  const handleAdvanceArrivalDay = () => {
    const base = input.arrivalDate || input.departureDate;
    onChangeInput({
      ...input,
      arrivalDate: addDaysToDateStr(base, 1),
    });
  };

  const renderStepError = (errorCode?: keyof Translations['errors']) => {
    if (!errorCode) return null;
    return (
      <motion.p
        initial={reducedMotion ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        role="alert"
        className="mt-4 px-4 py-3 rounded-[18px] bg-[#FEF4F4] text-xs sm:text-sm font-medium text-[#A23535]"
      >
        {t.errors[errorCode]}
      </motion.p>
    );
  };

  return (
    <section
      className={`mx-auto px-4 sm:px-6 pt-8 pb-16 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        destVisual ? 'max-w-[1060px]' : 'max-w-[740px]'
      }`}
    >
      {/* Top wizard navigation */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onGoHome}
          className="min-h-[44px] px-2 -mx-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F2A44] hover:text-[#C47C21] transition-colors cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/40"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.home}</span>
        </button>

        <Stepper
          currentStep={step}
          maxReachableStep={maxReachableStep}
          onSelectStep={onChangeStep}
        />

        <span className="text-xs sm:text-sm font-medium text-[#55627D] tabular-nums whitespace-nowrap">
          {t.stepOf(step, 3)}
        </span>
      </div>

      {/* Quick sample routes */}
      <div className="mt-4 rounded-[22px] bg-[#FFFDF9]/85 backdrop-blur-md shadow-[0_10px_28px_-14px_rgba(31,42,68,0.08)] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="text-xs font-medium text-[#55627D] shrink-0">
          {t.quickSampleRoutes}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {presetLabels.map(({ preset, label, isActive }) => (
            <button
              key={preset.key}
              type="button"
              onClick={() => onChangeInput({ ...preset.input })}
              className={`min-h-[44px] px-4 py-1.5 rounded-full text-xs font-semibold transition-colors duration-500 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/40 ${
                isActive
                  ? 'bg-[var(--dest-accent-soft)] text-[#1F2A44]'
                  : 'bg-[#F4EDE3] text-[#55627D] hover:text-[#1F2A44] hover:bg-[#EDE4D8]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Wizard Card + Live Destination Preview Card */}
      <div
        className={`mt-6 grid gap-6 items-start ${
          destVisual ? 'grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px]' : 'grid-cols-1'
        }`}
      >
        <Card tone="white" className="p-6 sm:p-10 overflow-hidden">
          <AnimatePresence mode="wait" custom={directionRef.current}>
            {step === 1 && (
              <motion.div
                key="step-1"
                custom={directionRef.current}
                variants={reducedMotion ? undefined : stepVariants}
                initial={reducedMotion ? { opacity: 0 } : 'enter'}
                animate={reducedMotion ? { opacity: 1 } : 'center'}
                exit={reducedMotion ? { opacity: 0 } : 'exit'}
                transition={{ duration: DURATION.ui, ease: EASE_DAWN }}
              >
                <h1 className="font-display type-heading text-[#1F2A44]">{t.step1Title}</h1>
                <p className="text-sm text-[#55627D] mt-2">{t.step1Subtitle}</p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-start gap-3 sm:gap-2.5">
                  <CitySelect
                    id="origin-city"
                    label={t.fromLabel}
                    cities={CITIES}
                    valueId={input.originId}
                    onChange={(originId) => onChangeInput({ ...input, originId })}
                    departureDate={input.departureDate}
                    lang={lang}
                    icon={<PlaneTakeoff className="w-4 h-4" />}
                    searchPlaceholder={t.searchCityPlaceholder}
                    emptyLabel={t.noCitiesFound}
                    hasError={step1Validation.errorCode === 'sameCity'}
                  />

                  <div className="flex justify-center sm:pt-7">
                    <motion.button
                      type="button"
                      whileHover={reducedMotion ? undefined : { rotate: 180 }}
                      transition={{ duration: DURATION.ui, ease: EASE_DAWN }}
                      onClick={handleSwapCities}
                      aria-label={t.swapCities}
                      title={t.swapCities}
                      className="min-h-[44px] min-w-[44px] rounded-full bg-[#F4EDE3] hover:bg-[#EDE4D8] text-[#55627D] hover:text-[#1F2A44] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/40"
                    >
                      <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
                    </motion.button>
                  </div>

                  <CitySelect
                    id="destination-city"
                    label={t.toLabel}
                    cities={CITIES}
                    valueId={input.destinationId}
                    onChange={(destinationId) => onChangeInput({ ...input, destinationId })}
                    departureDate={input.departureDate}
                    lang={lang}
                    icon={<PlaneLanding className="w-4 h-4" />}
                    searchPlaceholder={t.searchCityPlaceholder}
                    emptyLabel={t.noCitiesFound}
                    autoFocusTrigger={autoFocusField === 'destination'}
                    hasError={step1Validation.errorCode === 'sameCity'}
                  />
                </div>

                {/* Live time shift preview */}
                {shiftInfo && (
                  <div className="mt-6 rounded-[20px] bg-[var(--dest-accent-soft)]/60 dest-theme-transition px-4 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-full bg-[#FFFDF9] flex items-center justify-center shrink-0 shadow-[0_4px_12px_-4px_rgba(31,42,68,0.12)]">
                        <Clock className="w-4 h-4 text-[#1F2A44]" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#55627D]">{t.yourTimeShift}</p>
                        <p className="text-sm sm:text-[15px] font-bold text-[#1F2A44] tabular-nums mt-0.5">
                          {formatShiftSigned(roundedAnimatedShift)},{' '}
                          {t.directions[getDirection(shiftInfo.shiftHours)].toLowerCase()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 justify-between sm:justify-end">
                      <div
                        key={`${input.originId}-${input.destinationId}`}
                        className="relative w-24 h-8 shrink-0 flex items-center justify-center"
                        aria-hidden="true"
                      >
                        <svg viewBox="0 0 96 32" className="w-full h-full overflow-visible">
                          <path
                            d="M6 24 Q 48 2 90 24"
                            fill="none"
                            stroke="#1F2A44"
                            strokeOpacity="0.22"
                            strokeWidth="1.5"
                            strokeDasharray="3 3"
                          />
                          <circle cx="6" cy="24" r="2.5" fill="#8FA6D9" />
                          <circle cx="90" cy="24" r="2.5" fill="var(--dest-accent)" />
                        </svg>
                        <motion.div
                          initial={reducedMotion ? { x: 0, y: -4 } : { x: -34, y: 4, opacity: 0 }}
                          animate={reducedMotion ? { x: 0, y: -4 } : { x: 32, y: -2, opacity: 1 }}
                          transition={{ duration: 0.75, ease: EASE_DAWN }}
                          className="absolute text-[#1F2A44]"
                        >
                          <Plane className="w-3.5 h-3.5 rotate-12" />
                        </motion.div>
                      </div>

                      <SeverityBadge
                        severity={getSeverity(shiftInfo.shiftHours)}
                        label={t.severities[getSeverity(shiftInfo.shiftHours)]}
                      />
                    </div>
                  </div>
                )}

                {originCity && destCity && (
                  <div className="mt-5">
                    <RouteMap
                      origin={originCity}
                      destination={destCity}
                      departureDate={input.departureDate}
                      lang={lang}
                      cameraMode="live"
                      compact
                    />
                  </div>
                )}

                {!step1Validation.valid && renderStepError(step1Validation.errorCode)}

                <div className="mt-8 flex items-center justify-between gap-3">
                  <Button variant="subtle" size="md" onClick={onGoHome}>
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>{t.back}</span>
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    disabled={!step1Validation.valid}
                    onClick={() => onChangeStep(2)}
                  >
                    <span>{t.nextFlightTimes}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step-2"
                custom={directionRef.current}
                variants={reducedMotion ? undefined : stepVariants}
                initial={reducedMotion ? { opacity: 0 } : 'enter'}
                animate={reducedMotion ? { opacity: 1 } : 'center'}
                exit={reducedMotion ? { opacity: 0 } : 'exit'}
                transition={{ duration: DURATION.ui, ease: EASE_DAWN }}
              >
                <h1 className="font-display type-heading text-[#1F2A44]">{t.step2Title}</h1>
                <p className="text-sm text-[#55627D] mt-2">{t.step2Subtitle}</p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Input
                    type="date"
                    label={`${t.departureDate}${originCity ? ` (${originCity.code})` : ''}`}
                    value={input.departureDate}
                    onChange={(e) =>
                      onChangeInput({ ...input, departureDate: e.target.value })
                    }
                  />
                  <TimePicker
                    label={`${t.departureTime}${originCity ? ` (${originCity.code})` : ''}`}
                    value={input.departureTime}
                    onChange={(departureTime) => onChangeInput({ ...input, departureTime })}
                  />

                  <Input
                    type="date"
                    label={`${t.arrivalDate}${destCity ? ` (${destCity.code})` : ''}`}
                    value={input.arrivalDate}
                    onChange={(e) => onChangeInput({ ...input, arrivalDate: e.target.value })}
                    error={
                      step2Validation.errorCode === 'arrivalBeforeDeparture'
                        ? t.errors.arrivalBeforeDeparture
                        : undefined
                    }
                  />
                  <TimePicker
                    label={`${t.arrivalTime}${destCity ? ` (${destCity.code})` : ''}`}
                    value={input.arrivalTime}
                    onChange={(arrivalTime) => onChangeInput({ ...input, arrivalTime })}
                  />
                </div>

                {durationMinutes !== null && durationMinutes > 0 ? (
                  <div className="mt-6 rounded-[20px] bg-[var(--dest-accent-soft)]/60 dest-theme-transition px-4 py-4 flex items-center gap-3">
                    <span className="w-10 h-10 rounded-full bg-[#FFFDF9] flex items-center justify-center shrink-0 shadow-[0_4px_12px_-4px_rgba(31,42,68,0.12)]">
                      <PlaneTakeoff className="w-4 h-4 text-[#1F2A44]" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-medium text-[#55627D]">{t.estimatedDuration}</p>
                      <p className="text-sm sm:text-[15px] font-bold text-[#1F2A44] tabular-nums mt-0.5">
                        {formatDurationMinutes(durationMinutes)}
                      </p>
                    </div>
                  </div>
                ) : (
                  step2Validation.errorCode === 'arrivalBeforeDeparture' && (
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-[#FEF4F4] px-4 py-3.5">
                      <p className="text-xs sm:text-sm font-medium text-[#A23535]" role="alert">
                        {t.errors.arrivalBeforeDeparture}
                      </p>
                      <Button variant="secondary" size="sm" onClick={handleAdvanceArrivalDay}>
                        {t.errArrivalAction}
                      </Button>
                    </div>
                  )
                )}

                {!step2Validation.valid &&
                  step2Validation.errorCode !== 'arrivalBeforeDeparture' &&
                  renderStepError(step2Validation.errorCode)}

                <div className="mt-8 flex items-center justify-between gap-3">
                  <Button variant="subtle" size="md" onClick={() => onChangeStep(1)}>
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>{t.back}</span>
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    disabled={!step2Validation.valid}
                    onClick={() => onChangeStep(3)}
                  >
                    <span>{t.nextSleepHabits}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step-3"
                custom={directionRef.current}
                variants={reducedMotion ? undefined : stepVariants}
                initial={reducedMotion ? { opacity: 0 } : 'enter'}
                animate={reducedMotion ? { opacity: 1 } : 'center'}
                exit={reducedMotion ? { opacity: 0 } : 'exit'}
                transition={{ duration: DURATION.ui, ease: EASE_DAWN }}
              >
                <h1 className="font-display type-heading text-[#1F2A44]">{t.step3Title}</h1>
                <p className="text-sm text-[#55627D] mt-2">{t.step3Subtitle}</p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <TimePicker
                    label={t.usualBedtime}
                    value={input.usualBedtime}
                    autoFocus={autoFocusField === 'bedtime'}
                    onChange={(usualBedtime) => onChangeInput({ ...input, usualBedtime })}
                  />
                  <TimePicker
                    label={t.usualWakeTime}
                    value={input.usualWakeTime}
                    onChange={(usualWakeTime) => onChangeInput({ ...input, usualWakeTime })}
                  />
                </div>

                <div className="mt-6 flex flex-col gap-3">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={input.includeCaffeine}
                    onClick={() =>
                      onChangeInput({ ...input, includeCaffeine: !input.includeCaffeine })
                    }
                    className="w-full min-h-[64px] rounded-[20px] bg-[#F4EDE3] hover:bg-[#EDE4D8] px-4 py-3.5 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/40"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#1F2A44]">{t.includeCaffeine}</p>
                      <p className="text-xs text-[#55627D] mt-0.5">{t.includeCaffeineDesc}</p>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`w-12 h-7 rounded-full p-1 transition-colors duration-300 shrink-0 flex items-center ${
                        input.includeCaffeine ? 'bg-[var(--dest-accent)]' : 'bg-[#CFC6B9]'
                      }`}
                    >
                      <motion.span
                        layout
                        transition={reducedMotion ? { duration: 0.01 } : SPRING_TOGGLE}
                        className={`w-5 h-5 rounded-full bg-white shadow-sm ${
                          input.includeCaffeine ? 'ml-auto' : 'mr-auto'
                        }`}
                      />
                    </span>
                  </button>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={input.preFlightAdjustment}
                    onClick={() =>
                      onChangeInput({
                        ...input,
                        preFlightAdjustment: !input.preFlightAdjustment,
                      })
                    }
                    className="w-full min-h-[64px] rounded-[20px] bg-[#F4EDE3] hover:bg-[#EDE4D8] px-4 py-3.5 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/40"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#1F2A44]">
                        {t.preFlightAdjustment}
                      </p>
                      <p className="text-xs text-[#55627D] mt-0.5">
                        {t.preFlightAdjustmentDesc}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`w-12 h-7 rounded-full p-1 transition-colors duration-300 shrink-0 flex items-center ${
                        input.preFlightAdjustment ? 'bg-[var(--dest-accent)]' : 'bg-[#CFC6B9]'
                      }`}
                    >
                      <motion.span
                        layout
                        transition={reducedMotion ? { duration: 0.01 } : SPRING_TOGGLE}
                        className={`w-5 h-5 rounded-full bg-white shadow-sm ${
                          input.preFlightAdjustment ? 'ml-auto' : 'mr-auto'
                        }`}
                      />
                    </span>
                  </button>
                </div>

                {!step3Validation.valid && renderStepError(step3Validation.errorCode)}

                <div className="mt-8 flex items-center justify-between gap-3">
                  <Button variant="subtle" size="md" onClick={() => onChangeStep(2)}>
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>{t.back}</span>
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    disabled={!step3Validation.valid}
                    onClick={onSubmitPlan}
                  >
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>{t.buildPlan}</span>
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>

        {/* Live Destination Visual Card next to the form */}
        <AnimatePresence mode="wait">
          {destVisual && (
            <motion.aside
              key={destVisual.cityId}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
              animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: DURATION.scene, ease: EASE_DAWN }}
              aria-label={t.destinationPreviewLabel}
            >
              <Card tone="white" className="p-4 overflow-hidden">
                <div className="relative aspect-video rounded-[20px] overflow-hidden bg-[#1F2A44]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={destVisual.photo}
                      src={destVisual.photo}
                      alt={`${destVisual.cityName} at sunrise`}
                      referrerPolicy="no-referrer"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reducedMotion ? 0.15 : 0.7, ease: EASE_DAWN }}
                      className={`w-full h-full object-cover ${
                        reducedMotion ? '' : 'ken-burns'
                      }`}
                    />
                  </AnimatePresence>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `linear-gradient(to top, ${destVisual.palette.overlayTint} 0%, transparent 65%)`,
                    }}
                  />
                </div>

                <div className="px-2 pt-4 pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#55627D]">
                      {t.destinationPreviewLabel}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[var(--dest-accent-soft)] dest-theme-transition text-[11px] font-bold text-[#1F2A44] tabular-nums">
                      {destVisual.code}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl font-normal text-[#1F2A44] mt-1.5">
                    {lang === 'ka' ? destVisual.cityNameKa : destVisual.cityName}
                  </h2>
                  <p className="text-sm text-[#55627D] leading-relaxed mt-1.5">
                    {lang === 'ka' ? destVisual.taglineKa : destVisual.tagline}
                  </p>
                </div>
              </Card>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
