import React from 'react';
import { motion, MotionValue, useReducedMotion, useTransform } from 'motion/react';

export interface SunMoonArcProps {
  scrollProgress: MotionValue<number>;
}

/**
 * Thin curved horizon arc where a golden dawn orb travels gracefully from
 * twilight left to morning right as the user scrolls down the landing page.
 */
export const SunMoonArc: React.FC<SunMoonArcProps> = ({ scrollProgress }) => {
  const reducedMotion = useReducedMotion();

  const pathLength = useTransform(scrollProgress, [0, 0.75], [0.22, 1]);
  const orbX = useTransform(scrollProgress, [0, 0.85], [38, 562]);
  const orbY = useTransform(scrollProgress, [0, 0.42, 0.85], [58, 18, 58]);
  const moonOpacity = useTransform(scrollProgress, [0, 0.38], [0.95, 0]);
  const sunOpacity = useTransform(scrollProgress, [0.22, 0.65], [0.2, 1]);

  return (
    <div
      aria-hidden="true"
      className="w-full max-w-[620px] mx-auto my-6 sm:my-8 px-4 pointer-events-none select-none"
    >
      <svg
        viewBox="0 0 600 76"
        fill="none"
        className="w-full h-14 sm:h-[72px] overflow-visible"
      >
        <defs>
          <linearGradient id="dawn-arc-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8FA6D9" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#E8A24A" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#F2C46D" stopOpacity="0.85" />
          </linearGradient>
          <radialGradient id="orb-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F2C46D" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#F2C46D" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle dashed horizon */}
        <line
          x1="28"
          y1="58"
          x2="572"
          y2="58"
          stroke="#1F2A44"
          strokeOpacity="0.08"
          strokeWidth="1"
          strokeDasharray="3 5"
        />

        {/* Faint base curve */}
        <path
          d="M 38 58 Q 300 -18 562 58"
          stroke="#1F2A44"
          strokeOpacity="0.08"
          strokeWidth="1.25"
          strokeLinecap="round"
        />

        {/* Animated dawn curve */}
        {reducedMotion ? (
          <path
            d="M 38 58 Q 300 -18 562 58"
            stroke="url(#dawn-arc-grad)"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        ) : (
          <motion.path
            d="M 38 58 Q 300 -18 562 58"
            stroke="url(#dawn-arc-grad)"
            strokeWidth="1.75"
            strokeLinecap="round"
            style={{ pathLength }}
          />
        )}

        {/* Travelling orb */}
        {reducedMotion ? (
          <g transform="translate(300, 20)">
            <circle r="14" fill="url(#orb-glow)" />
            <circle r="5" fill="#E8A24A" />
          </g>
        ) : (
          <motion.g style={{ x: orbX, y: orbY }}>
            <circle r="16" fill="url(#orb-glow)" />
            <motion.circle r="5.5" fill="#8FA6D9" style={{ opacity: moonOpacity }} />
            <motion.circle r="5.5" fill="#E8A24A" style={{ opacity: sunOpacity }} />
          </motion.g>
        )}
      </svg>
    </div>
  );
};
