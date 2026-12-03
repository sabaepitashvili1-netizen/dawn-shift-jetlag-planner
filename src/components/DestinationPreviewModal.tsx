import React, { CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Clock, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { getCityById } from '../data/cities';
import { getDestinationVisual } from '../lib/destinations';
import { Translations } from '../lib/i18n';
import { EASE_DAWN } from '../lib/motion';
import {
  computeTimeShiftHours,
  formatShiftSigned,
  getDirection,
  getSeverity,
  getTodayDateStr,
} from '../lib/plan';
import { Language } from '../types';
import { RouteMap } from './RouteMap';
import { TakeoffScene } from './TakeoffScene';
import { Button } from './ui/Button';
import { SeverityBadge } from './ui/SeverityBadge';

export interface DestinationPreviewModalProps {
  cityId: string | null;
  lang: Language;
  t: Translations;
  onClose: () => void;
  onPlanDestination: (cityId: string, e?: React.MouseEvent<HTMLElement>) => void;
}

const TAKEOFF_SEEN_KEY = 'dawn-shift:takeoff-intro-seen';

function hasSeenTakeoffThisSession(): boolean {
  try {
    return window.sessionStorage.getItem(TAKEOFF_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markTakeoffSeen(): void {
  try {
    window.sessionStorage.setItem(TAKEOFF_SEEN_KEY, '1');
  } catch {
    // Ignore storage errors cleanly
  }
}

export const DestinationPreviewModal: React.FC<DestinationPreviewModalProps> = ({
  cityId,
  lang,
  t,
  onClose,
  onPlanDestination,
}) => {
  const reducedMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prevFocusedRef = useRef<HTMLElement | null>(null);

  const [phase, setPhase] = useState<'takeoff' | 'map'>('takeoff');
  const [mapSettled, setMapSettled] = useState<boolean>(false);

  const visual = useMemo(() => getDestinationVisual(cityId), [cityId]);
  const destCity = useMemo(() => (cityId ? getCityById(cityId) : undefined), [cityId]);
  const originCity = useMemo(() => getCityById('tbilisi')!, []);

  // Initialize intro phase each time a destination opens
  useEffect(() => {
    if (!cityId) return;
    if (reducedMotion || hasSeenTakeoffThisSession()) {
      setPhase('map');
      setMapSettled(Boolean(reducedMotion));
    } else {
      setPhase('takeoff');
      setMapSettled(false);
    }
  }, [cityId, reducedMotion]);

  const handleFinishTakeoff = useCallback(() => {
    markTakeoffSeen();
    setPhase('map');
  }, []);

  const routeMetrics = useMemo(() => {
    if (!destCity) return null;
    const { shiftHours } = computeTimeShiftHours(
      originCity.timeZone,
      destCity.timeZone,
      getTodayDateStr()
    );
    const direction = getDirection(shiftHours);
    const severity = getSeverity(shiftHours);
    const absZones = Math.abs(shiftHours);
    const recoveryDays =
      direction === 'same'
        ? 0
        : direction === 'eastbound'
          ? Math.max(1, Math.round(absZones * 1.0))
          : Math.max(1, Math.round(absZones * 0.65));

    return {
      shiftHours,
      shiftFormatted: formatShiftSigned(shiftHours),
      direction,
      severity,
      recoveryDays,
    };
  }, [destCity, originCity.timeZone]);

  // Focus capture, restoration, Escape key, Tab trap & body scroll lock
  useEffect(() => {
    if (!cityId || !visual || !destCity) return;

    prevFocusedRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      prevFocusedRef.current?.focus?.();
    };
  }, [cityId, visual, destCity, onClose]);

  const themeVars = visual
    ? ({
        '--dest-accent': visual.palette.accent,
        '--dest-accent-hover': visual.palette.accentHover,
        '--dest-accent-soft': visual.palette.accentSoft,
        '--dest-bg-start': visual.palette.bgStart,
        '--dest-bg-end': visual.palette.bgEnd,
        '--dest-overlay': visual.palette.overlayTint,
      } as CSSProperties)
    : undefined;

  const isOpen = Boolean(cityId && visual && destCity && routeMetrics);
  const destDisplayName = visual ? (lang === 'ka' ? visual.cityNameKa : visual.cityName) : '';

  return (
    <AnimatePresence>
      {isOpen && visual && destCity && routeMetrics && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-6"
          style={themeVars}
        >
          {/* Backdrop */}
          <motion.div
            key="preview-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.15 : 0.3, ease: EASE_DAWN }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-[#141D31]/48 backdrop-blur-sm"
          />

          {/* Responsive Dialog: bottom sheet on mobile (<768px), centered modal on desktop (>=768px) */}
          <motion.div
            key={`preview-panel-${visual.cityId}`}
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dest-preview-title"
            aria-describedby="dest-preview-tagline"
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 48, scale: 0.96 }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 32, scale: 0.97 }
            }
            transition={
              reducedMotion
                ? { duration: 0.15 }
                : { type: 'spring', stiffness: 320, damping: 29, mass: 0.9 }
            }
            className="relative z-10 w-full md:max-w-[740px] max-h-[92vh] overflow-y-auto dawn-scroll rounded-t-[28px] md:rounded-[28px] bg-[#FFFDF9] shadow-[0_32px_72px_-16px_rgba(20,29,49,0.42)]"
          >
            {/* Mobile sheet handle */}
            <div className="md:hidden flex justify-center pt-3 pb-1" aria-hidden="true">
              <span className="w-10 h-1 rounded-full bg-[#1F2A44]/15" />
            </div>

            {/* Close button */}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label={t.closePreview}
              className="absolute top-3.5 right-3.5 md:top-5 md:right-5 z-20 min-h-[44px] min-w-[44px] rounded-full bg-[#FFFDF9]/90 hover:bg-[#FFFDF9] text-[#1F2A44] shadow-[0_8px_20px_-6px_rgba(20,29,49,0.28)] flex items-center justify-center transition-transform duration-200 hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/50"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="p-4 sm:p-6">
              {/* Large Destination Photo with slow Ken Burns */}
              <div className="relative aspect-[16/9] max-h-[240px] w-full rounded-[22px] overflow-hidden bg-[#1F2A44]">
                <img
                  src={visual.photo}
                  alt={`${visual.cityName} at sunrise`}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover ${reducedMotion ? '' : 'ken-burns'}`}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: `linear-gradient(to top, rgba(20, 29, 49, 0.85) 0%, ${visual.palette.overlayTint} 48%, transparent 100%)`,
                  }}
                />
                <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-sm text-[11px] font-bold tracking-wider uppercase text-white">
                    {visual.code} · {lang === 'ka' ? destCity.countryKa : destCity.country}
                  </span>
                  <h2
                    id="dest-preview-title"
                    className="font-display text-2xl sm:text-3xl font-normal text-white leading-tight mt-1.5"
                  >
                    {destDisplayName}
                  </h2>
                  <p
                    id="dest-preview-tagline"
                    className="text-xs sm:text-sm text-white/90 mt-1 max-w-xl"
                  >
                    {lang === 'ka' ? visual.taglineKa : visual.tagline}
                  </p>
                </div>
              </div>

              {/* Takeoff Cinematic Intro (4s, skippable, once per session) -> Follow-Camera RouteMap (5s) */}
              <div className="mt-4">
                <AnimatePresence mode="wait">
                  {phase === 'takeoff' ? (
                    <motion.div
                      key={`takeoff-${visual.cityId}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.14, ease: EASE_DAWN }}
                    >
                      <TakeoffScene
                        t={t}
                        destinationName={destDisplayName}
                        onComplete={handleFinishTakeoff}
                        onSkip={handleFinishTakeoff}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`map-${visual.cityId}`}
                      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: reducedMotion ? 0.15 : 0.5, ease: EASE_DAWN }}
                    >
                      <RouteMap
                        origin={originCity}
                        destination={destCity}
                        lang={lang}
                        cameraMode="follow"
                        animateKey={visual.cityId}
                        onSettled={() => setMapSettled(true)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Time shift & recovery hint + Primary Action (fades in smoothly as camera settles) */}
              <motion.div
                initial={false}
                animate={{
                  opacity: mapSettled || reducedMotion ? 1 : 0.25,
                  y: mapSettled || reducedMotion ? 0 : 4,
                }}
                transition={{ duration: reducedMotion ? 0.1 : 0.45, ease: EASE_DAWN }}
                className="mt-4 rounded-[22px] bg-[#FBF6EF] px-4 py-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-full bg-[var(--dest-accent-soft)] flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="w-4 h-4 text-[#1F2A44]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#1F2A44] tabular-nums">
                        {lang === 'ka' ? originCity.nameKa : originCity.name} →{' '}
                        {lang === 'ka' ? destCity.nameKa : destCity.name} ({routeMetrics.shiftFormatted})
                      </span>
                      <SeverityBadge
                        severity={routeMetrics.severity}
                        label={t.severities[routeMetrics.severity]}
                      />
                    </div>
                    <p className="text-xs sm:text-sm text-[#55627D] mt-1">
                      {t.recoveryHint(
                        routeMetrics.recoveryDays,
                        t.directions[routeMetrics.direction],
                        t.severities[routeMetrics.severity]
                      )}
                    </p>
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="lg"
                  onClick={(e) => onPlanDestination(visual.cityId, e)}
                  className="w-full sm:w-auto shrink-0"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>{t.planMyAdjustment}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
