import React, { CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react';
import { AtmosphereLayer } from './components/AtmosphereLayer';
import { DestinationPreviewModal } from './components/DestinationPreviewModal';
import { EmptyState } from './components/EmptyState';
import { ErrorView } from './components/ErrorView';
import { Header } from './components/Header';
import { LandingView } from './components/LandingView';
import { LoadingView } from './components/LoadingView';
import { PlannerTransition } from './components/PlannerTransition';
import { PlannerWizard } from './components/PlannerWizard';
import { ResultsView } from './components/ResultsView';
import { Toast } from './components/ui/Toast';
import { getCityById, getDemoPresets } from './data/cities';
import { getDestinationPalette, getDestinationVisual } from './lib/destinations';
import { getCopy } from './lib/i18n';
import { DURATION, EASE_DAWN } from './lib/motion';
import {
  addDaysToDateStr,
  buildPlanIcs,
  generateRecoveryPlan,
  validateAllSteps,
} from './lib/plan';
import {
  clearPlanFromStorage,
  loadPlanFromStorage,
  savePlanToStorage,
} from './lib/storage';
import {
  AppErrorInfo,
  Language,
  PlannerInput,
  RecoveryPlan,
  Screen,
  ToastMessage,
  WizardStep,
} from './types';

function extractClickOrigin(e?: React.MouseEvent<HTMLElement>): { x: number; y: number } {
  if (typeof window === 'undefined') return { x: 720, y: 450 };
  if (e && e.currentTarget && (e.clientX !== 0 || e.clientY !== 0)) {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
  }
  return {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  };
}

export default function App() {
  const reducedMotion = useReducedMotion();
  const demoPresets = useMemo(() => getDemoPresets(), []);
  const defaultPreset = demoPresets[0];

  const [lang, setLang] = useState<Language>('en');
  const [screen, setScreen] = useState<Screen>('main');
  const [wizardStep, setWizardStep] = useState<WizardStep>(1);
  const [input, setInput] = useState<PlannerInput>(() => ({ ...defaultPreset.input }));
  const [autoFocusField, setAutoFocusField] = useState<'destination' | 'bedtime' | null>(
    null
  );

  // Selected destination on the landing screen (persists theme into Planner)
  const [selectedLandingCityId, setSelectedLandingCityId] = useState<string | null>(null);
  const [teaserCityId, setTeaserCityId] = useState<string>('new-york');

  const [activePlan, setActivePlan] = useState<RecoveryPlan>(() =>
    generateRecoveryPlan(defaultPreset.input, {
      isDemo: true,
      demoKey: defaultPreset.key,
    })
  );
  const [customPlan, setCustomPlan] = useState<RecoveryPlan | null>(null);
  const [savedPlan, setSavedPlan] = useState<RecoveryPlan | null>(() => {
    const res = loadPlanFromStorage();
    return res.ok ? res.data ?? null : null;
  });

  const [errorInfo, setErrorInfo] = useState<AppErrorInfo>({ focus: 'route' });
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [previewCityId, setPreviewCityId] = useState<string | null>(null);

  const [transitionState, setTransitionState] = useState<{
    active: boolean;
    origin: { x: number; y: number } | null;
  }>({ active: false, origin: null });

  const loadingTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const transitionTimersRef = useRef<number[]>([]);
  const landingScrollYRef = useRef<number>(0);
  const restoreScrollRef = useRef<boolean>(false);
  const skipLandingExitRef = useRef<boolean>(false);

  const t = useMemo(() => getCopy(lang), [lang]);

  // Active destination theme resolution
  const activeDestinationId = useMemo(() => {
    if (screen === 'main') return previewCityId || selectedLandingCityId;
    if (screen === 'wizard') return input.destinationId;
    if (screen === 'loading' || screen === 'results') return activePlan.destination.id;
    return selectedLandingCityId;
  }, [
    screen,
    previewCityId,
    selectedLandingCityId,
    input.destinationId,
    activePlan.destination.id,
  ]);

  const activeDestinationVisual = useMemo(
    () => getDestinationVisual(activeDestinationId),
    [activeDestinationId]
  );

  const activePalette = useMemo(
    () => getDestinationPalette(activeDestinationId),
    [activeDestinationId]
  );

  // Sync destination CSS variables onto :root so every component & portal picks them up smoothly
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--dest-accent', activePalette.accent);
    root.style.setProperty('--dest-accent-hover', activePalette.accentHover);
    root.style.setProperty('--dest-accent-soft', activePalette.accentSoft);
    root.style.setProperty('--dest-bg-start', activePalette.bgStart);
    root.style.setProperty('--dest-bg-end', activePalette.bgEnd);
    root.style.setProperty('--dest-overlay', activePalette.overlayTint);
  }, [activePalette]);

  const fraBkkDemoPlan = useMemo(
    () =>
      generateRecoveryPlan(defaultPreset.input, {
        isDemo: true,
        demoKey: 'fra-bkk',
      }),
    [defaultPreset]
  );

  const clearTransitionTimers = () => {
    for (const id of transitionTimersRef.current) {
      window.clearTimeout(id);
    }
    transitionTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      if (loadingTimerRef.current !== null) window.clearTimeout(loadingTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      clearTransitionTimers();
    };
  }, []);

  // Restore landing scroll position after returning from Planner
  useEffect(() => {
    if (screen === 'main' && restoreScrollRef.current) {
      restoreScrollRef.current = false;
      const targetY = landingScrollYRef.current;
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          window.scrollTo({ top: targetY, behavior: 'auto' });
        });
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        if (raf2) window.cancelAnimationFrame(raf2);
      };
    }
  }, [screen]);

  const showToast = (nextToast: Omit<ToastMessage, 'id'>) => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToast({ ...nextToast, id: String(Date.now()) });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4200);
  };

  const clearLoadingTimer = () => {
    if (loadingTimerRef.current !== null) {
      window.clearTimeout(loadingTimerRef.current);
      loadingTimerRef.current = null;
    }
  };

  const startLoadingToResults = (plan: RecoveryPlan) => {
    clearLoadingTimer();
    setActivePlan(plan);
    setScreen('loading');
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    loadingTimerRef.current = window.setTimeout(() => {
      setScreen('results');
      loadingTimerRef.current = null;
    }, 1850);
  };

  const handleSkipLoading = () => {
    clearLoadingTimer();
    setScreen('results');
  };

  const handleOpenDemo = (key: 'fra-bkk' | 'tbs-jfk', withLoading = true) => {
    if (screen === 'main') {
      landingScrollYRef.current = window.scrollY;
    }
    const preset = demoPresets.find((p) => p.key === key) || demoPresets[0];
    setInput({ ...preset.input });
    const plan = generateRecoveryPlan(preset.input, {
      isDemo: true,
      demoKey: preset.key,
    });
    if (withLoading) {
      startLoadingToResults(plan);
    } else {
      setActivePlan(plan);
      setScreen('results');
    }
  };

  const handleSubmitWizard = () => {
    const check = validateAllSteps(input);
    if (!check.valid) {
      const focusMap = { 1: 'route', 2: 'flight', 3: 'habits' } as const;
      setErrorInfo({
        focus: focusMap[check.step],
        message: check.errorCode ? t.errors[check.errorCode] : undefined,
      });
      setScreen('error');
      return;
    }

    const plan = generateRecoveryPlan(input, { isDemo: false });
    setCustomPlan(plan);
    startLoadingToResults(plan);
  };

  const handleSavePlan = () => {
    const result = savePlanToStorage(activePlan);
    if (result.ok) {
      setSavedPlan(activePlan);
      showToast({
        tone: 'success',
        title: t.toastSavedTitle,
        description: t.toastSavedDesc,
      });
    } else {
      setErrorInfo({
        focus: 'storage',
        message: result.error || t.errStorageBody,
      });
      showToast({
        tone: 'error',
        title: t.toastSaveErrorTitle,
        description: t.toastSaveErrorDesc,
      });
      setScreen('error');
    }
  };

  const handleClearSavedPlan = () => {
    const result = clearPlanFromStorage();
    if (result.ok) {
      setSavedPlan(null);
      showToast({
        tone: 'info',
        title: t.toastClearedTitle,
      });
    } else {
      showToast({
        tone: 'error',
        title: t.toastSaveErrorTitle,
        description: result.error,
      });
    }
  };

  const handleExportCalendar = () => {
    const ics = buildPlanIcs(activePlan);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dawn-shift-${activePlan.origin.code}-${activePlan.destination.code}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast({
      tone: 'success',
      title: t.toastCalendarTitle,
      description: t.toastCalendarDesc,
    });
  };

  const handlePrintPlan = () => {
    window.print();
  };

  const handleEditRoute = () => {
    setInput({ ...activePlan.input });
    setAutoFocusField(null);
    setWizardStep(1);
    setScreen('wizard');
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const launchPlannerWithTransition = (opts?: {
    event?: React.MouseEvent<HTMLElement>;
    destinationId?: string;
    originId?: string;
  }) => {
    if (transitionState.active) return;

    if (screen === 'main') {
      landingScrollYRef.current = window.scrollY;
    }

    const chosenDest = opts?.destinationId ?? selectedLandingCityId;
    if (chosenDest) {
      setSelectedLandingCityId(chosenDest);
      setInput((prev) => ({
        ...prev,
        originId:
          opts?.originId ??
          (prev.originId === chosenDest
            ? chosenDest === 'tbilisi'
              ? 'frankfurt'
              : 'tbilisi'
            : prev.originId),
        destinationId: chosenDest,
      }));
    }

    const origin = extractClickOrigin(opts?.event);
    clearTransitionTimers();
    skipLandingExitRef.current = true;
    setTransitionState({ active: true, origin });

    const switchDelay = reducedMotion ? 100 : 440;
    const endDelay = reducedMotion ? 240 : 820;

    const t1 = window.setTimeout(() => {
      setAutoFocusField(null);
      setWizardStep(1);
      setScreen('wizard');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }, switchDelay);

    const t2 = window.setTimeout(() => {
      setTransitionState({ active: false, origin: null });
      skipLandingExitRef.current = false;
    }, endDelay);

    transitionTimersRef.current = [t1, t2];
  };

  const handleStartWizard = (event?: React.MouseEvent<HTMLElement>) => {
    if (screen === 'main') {
      launchPlannerWithTransition({ event });
      return;
    }
    setAutoFocusField(null);
    setWizardStep(1);
    setScreen('wizard');
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleBuildTeaserPlan = (
    cityId: string,
    event?: React.MouseEvent<HTMLElement>
  ) => {
    setTeaserCityId(cityId);
    setSelectedLandingCityId(cityId);
    launchPlannerWithTransition({
      event,
      originId: 'tbilisi',
      destinationId: cityId,
    });
  };

  const handleSelectTeaserCity = (cityId: string) => {
    setTeaserCityId(cityId);
    setSelectedLandingCityId(cityId);
  };

  const handlePlanFromPreview = (
    cityId: string,
    event?: React.MouseEvent<HTMLElement>
  ) => {
    setPreviewCityId(null);
    setSelectedLandingCityId(cityId);
    launchPlannerWithTransition({
      event,
      originId: cityId === 'tbilisi' ? 'frankfurt' : 'tbilisi',
      destinationId: cityId,
    });
  };

  const handleReturnToLandingFromWizard = () => {
    restoreScrollRef.current = true;
    setScreen('main');
  };

  const handleOpenEmpty = () => {
    if (screen === 'main') {
      landingScrollYRef.current = window.scrollY;
    }
    const res = loadPlanFromStorage();
    if (res.ok) {
      setSavedPlan(res.data ?? null);
    }
    setScreen('empty');
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const isCurrentPlanSaved = Boolean(savedPlan && savedPlan.id === activePlan.id);

  const screenMotionProps = reducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.14 },
      }
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        exit: skipLandingExitRef.current
          ? { opacity: 0, transition: { duration: 0.01 } }
          : { opacity: 0, y: -10 },
        transition: { duration: DURATION.ui, ease: EASE_DAWN },
      };

  const themeVars = {
    '--dest-accent': activePalette.accent,
    '--dest-accent-hover': activePalette.accentHover,
    '--dest-accent-soft': activePalette.accentSoft,
    '--dest-bg-start': activePalette.bgStart,
    '--dest-bg-end': activePalette.bgEnd,
    '--dest-overlay': activePalette.overlayTint,
  } as CSSProperties;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col relative" style={themeVars}>
        <AtmosphereLayer
          screen={screen}
          wizardStep={wizardStep}
          palette={activePalette}
          hasDestinationTheme={Boolean(activeDestinationVisual)}
        />

        <Header
          t={t}
          lang={lang}
          isMainScreen={screen === 'main'}
          showPlanButton={screen !== 'wizard'}
          onChangeLang={setLang}
          onGoHome={() => {
            clearLoadingTimer();
            clearTransitionTimers();
            setTransitionState({ active: false, origin: null });
            if (screen === 'main') {
              window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
            } else {
              restoreScrollRef.current = false;
              setScreen('main');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }
          }}
          onStartWizard={handleStartWizard}
          onOpenSample={(key) => handleOpenDemo(key, true)}
          onOpenEmpty={handleOpenEmpty}
          onOpenError={() => {
            if (screen === 'main') {
              landingScrollYRef.current = window.scrollY;
            }
            setErrorInfo({ focus: 'route' });
            setScreen('error');
            window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
          }}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div key={screen} {...screenMotionProps}>
              {screen === 'main' && (
                <LandingView
                  t={t}
                  lang={lang}
                  selectedTeaserCityId={teaserCityId}
                  marqueePaused={Boolean(previewCityId)}
                  onChangeLang={setLang}
                  onStartPlanning={handleStartWizard}
                  onBuildTeaserPlan={handleBuildTeaserPlan}
                  onSelectTeaserCity={handleSelectTeaserCity}
                  onViewSample={() => handleOpenDemo('tbs-jfk', true)}
                  onViewEmptyState={handleOpenEmpty}
                  onSelectMarqueeDestination={(cityId) => {
                    setSelectedLandingCityId(cityId);
                    setPreviewCityId(cityId);
                  }}
                />
              )}

              {screen === 'wizard' && (
                <PlannerWizard
                  t={t}
                  lang={lang}
                  step={wizardStep}
                  input={input}
                  demoPresets={demoPresets}
                  autoFocusField={autoFocusField}
                  onChangeInput={(next) => {
                    setAutoFocusField(null);
                    setInput(next);
                  }}
                  onChangeStep={(nextStep) => {
                    setAutoFocusField(null);
                    setWizardStep(nextStep);
                  }}
                  onGoHome={handleReturnToLandingFromWizard}
                  onSubmitPlan={handleSubmitWizard}
                />
              )}

              {screen === 'loading' && (
                <LoadingView
                  t={t}
                  destinationVisual={activeDestinationVisual}
                  onSkipToPlan={handleSkipLoading}
                />
              )}

              {screen === 'results' && (
                <ResultsView
                  key={activePlan.id}
                  t={t}
                  lang={lang}
                  plan={activePlan}
                  customPlan={customPlan}
                  demoPresets={demoPresets}
                  isSaved={isCurrentPlanSaved}
                  onSelectDemo={(key) => handleOpenDemo(key, false)}
                  onSelectCustomPlan={() => {
                    if (customPlan) {
                      setActivePlan(customPlan);
                    }
                  }}
                  onSavePlan={handleSavePlan}
                  onExportCalendar={handleExportCalendar}
                  onPrintPlan={handlePrintPlan}
                  onEditRoute={handleEditRoute}
                />
              )}

              {screen === 'empty' && (
                <EmptyState
                  t={t}
                  lang={lang}
                  savedPlan={savedPlan}
                  demoPlan={fraBkkDemoPlan}
                  onStartPlanning={handleStartWizard}
                  onOpenSavedPlan={() => {
                    if (savedPlan) {
                      setInput({ ...savedPlan.input });
                      if (!savedPlan.isDemo) setCustomPlan(savedPlan);
                      setActivePlan(savedPlan);
                      setScreen('results');
                    }
                  }}
                  onClearSavedPlan={handleClearSavedPlan}
                  onOpenDemo={() => handleOpenDemo('fra-bkk', true)}
                />
              )}

              {screen === 'error' && (
                <ErrorView
                  t={t}
                  lang={lang}
                  errorInfo={errorInfo}
                  originCity={getCityById(input.originId)}
                  onReturnToForm={() => {
                    const stepMap = { route: 1, flight: 2, habits: 3, storage: 1 } as const;
                    setAutoFocusField(null);
                    setWizardStep(stepMap[errorInfo.focus]);
                    setScreen('wizard');
                  }}
                  onFixSameCity={() => {
                    setAutoFocusField('destination');
                    setWizardStep(1);
                    setScreen('wizard');
                  }}
                  onFixAdvanceArrival={() => {
                    setInput((prev) => ({
                      ...prev,
                      arrivalDate: addDaysToDateStr(prev.arrivalDate || prev.departureDate, 1),
                    }));
                    setAutoFocusField(null);
                    setWizardStep(2);
                    setScreen('wizard');
                  }}
                  onFixSleepTimes={() => {
                    setAutoFocusField('bedtime');
                    setWizardStep(3);
                    setScreen('wizard');
                  }}
                  onRetrySave={errorInfo.focus === 'storage' ? handleSavePlan : undefined}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <DestinationPreviewModal
          cityId={screen === 'main' ? previewCityId : null}
          lang={lang}
          t={t}
          onClose={() => setPreviewCityId(null)}
          onPlanDestination={handlePlanFromPreview}
        />

        <PlannerTransition
          active={transitionState.active}
          origin={transitionState.origin}
        />

        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </MotionConfig>
  );
}
