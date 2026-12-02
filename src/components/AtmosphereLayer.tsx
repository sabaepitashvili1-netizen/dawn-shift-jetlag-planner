import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { DestinationPalette } from '../lib/destinations';
import { DURATION, EASE_DAWN } from '../lib/motion';
import { Screen, WizardStep } from '../types';

export type AtmosphereStage = 'night' | 'twilight' | 'predawn' | 'dawn' | 'daylight';

export interface AtmosphereLayerProps {
  screen: Screen;
  wizardStep: WizardStep;
  palette: DestinationPalette;
  hasDestinationTheme: boolean;
}

function resolveStage(screen: Screen, wizardStep: WizardStep): AtmosphereStage {
  if (screen === 'main') return 'night';
  if (screen === 'wizard') {
    if (wizardStep === 1) return 'twilight';
    if (wizardStep === 2) return 'predawn';
    return 'dawn';
  }
  if (screen === 'loading') return 'dawn';
  if (screen === 'results') return 'daylight';
  if (screen === 'empty') return 'twilight';
  return 'predawn';
}

export const AtmosphereLayer: React.FC<AtmosphereLayerProps> = ({
  screen,
  wizardStep,
  palette,
  hasDestinationTheme,
}) => {
  const reducedMotion = useReducedMotion();
  const stage = resolveStage(screen, wizardStep);

  const transition = {
    duration: reducedMotion ? 0.15 : DURATION.scene,
    ease: EASE_DAWN,
  };

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden no-print"
    >
      {/* Base warm cream canvas */}
      <div className="absolute inset-0 bg-[#FBF6EF]" />

      {/* Stage 1: Night-blue twilight (Landing & Step 1) */}
      <motion.div
        initial={false}
        animate={{ opacity: stage === 'night' ? 1 : stage === 'twilight' ? 0.55 : 0.1 }}
        transition={transition}
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 60% at 15% 8%, rgba(203, 219, 240, 0.85) 0%, rgba(220, 233, 245, 0) 70%), radial-gradient(ellipse 75% 65% at 88% 14%, rgba(31, 42, 68, 0.085) 0%, rgba(31, 42, 68, 0) 68%), radial-gradient(ellipse 60% 50% at 50% 95%, rgba(255, 227, 204, 0.35) 0%, rgba(255, 227, 204, 0) 70%)',
        }}
      />

      {/* Stage 2: Pre-dawn indigo-to-peach horizon */}
      <motion.div
        initial={false}
        animate={{ opacity: stage === 'predawn' ? 0.85 : 0 }}
        transition={transition}
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 18% 15%, rgba(255, 227, 204, 0.72) 0%, rgba(255, 227, 204, 0) 70%), radial-gradient(ellipse 75% 60% at 86% 18%, rgba(220, 233, 245, 0.88) 0%, rgba(220, 233, 245, 0) 72%)',
        }}
      />

      {/* Stage 3: Soft apricot dawn glow (Step 3 & Loading) */}
      <motion.div
        initial={false}
        animate={{ opacity: stage === 'dawn' ? 0.9 : 0 }}
        transition={transition}
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 58% at 20% 18%, rgba(255, 227, 204, 0.9) 0%, rgba(255, 227, 204, 0) 72%), radial-gradient(ellipse 70% 55% at 50% 85%, rgba(242, 196, 109, 0.22) 0%, rgba(242, 196, 109, 0) 70%), radial-gradient(ellipse 75% 55% at 88% 12%, rgba(220, 233, 245, 0.7) 0%, rgba(220, 233, 245, 0) 70%)',
        }}
      />

      {/* Stage 4: Morning daylight (Results) */}
      <motion.div
        initial={false}
        animate={{ opacity: stage === 'daylight' ? 0.9 : 0 }}
        transition={transition}
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 60% at 12% 16%, rgba(255, 227, 204, 0.88) 0%, rgba(255, 227, 204, 0) 72%), radial-gradient(ellipse 75% 58% at 90% 14%, rgba(220, 233, 245, 0.92) 0%, rgba(220, 233, 245, 0) 72%)',
        }}
      />

      {/* Live Destination Theme Atmospheric Tint Layer */}
      <motion.div
        initial={false}
        animate={{
          opacity: hasDestinationTheme ? 0.92 : 0,
        }}
        transition={transition}
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 80% 62% at 14% 16%, ${palette.bgStart} 0%, transparent 72%), radial-gradient(ellipse 78% 60% at 88% 16%, ${palette.bgEnd} 0%, transparent 74%)`,
        }}
      />
    </div>
  );
};
