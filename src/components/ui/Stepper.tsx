import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { DURATION, EASE_DAWN } from '../../lib/motion';
import { WizardStep } from '../../types';

export interface StepperProps {
  currentStep: WizardStep;
  maxReachableStep: WizardStep;
  onSelectStep?: (step: WizardStep) => void;
}

export const Stepper: React.FC<StepperProps> = ({
  currentStep,
  maxReachableStep,
  onSelectStep,
}) => {
  const reducedMotion = useReducedMotion();
  const steps: WizardStep[] = [1, 2, 3];

  return (
    <nav aria-label="Planner progress" className="flex items-center gap-2">
      {steps.map((step) => {
        const isActive = step === currentStep;
        const isCompleted = step < currentStep;
        const isClickable =
          Boolean(onSelectStep) && step <= maxReachableStep && step !== currentStep;

        return (
          <button
            key={step}
            type="button"
            disabled={!isClickable}
            onClick={() => isClickable && onSelectStep?.(step)}
            aria-label={`Step ${step}`}
            aria-current={isActive ? 'step' : undefined}
            className={`relative min-h-[44px] min-w-[44px] px-1 flex items-center justify-center rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF6EF] ${
              isClickable ? 'cursor-pointer' : 'cursor-default'
            }`}
          >
            <span
              className={`relative h-2.5 flex items-center justify-center rounded-full transition-all duration-200 ${
                isActive ? 'w-8' : 'w-2.5'
              }`}
            >
              <span
                className={`w-full h-full rounded-full transition-colors duration-500 ${
                  isCompleted ? 'bg-[var(--dest-accent)]/50 hover:bg-[var(--dest-accent)]/75' : 'bg-[#DDD5CA]'
                }`}
              />
              {isActive && (
                <motion.span
                  layoutId={reducedMotion ? undefined : 'wizard-active-step'}
                  transition={{ duration: DURATION.ui, ease: EASE_DAWN }}
                  className="absolute inset-0 rounded-full bg-[var(--dest-accent)] dest-theme-transition"
                />
              )}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
