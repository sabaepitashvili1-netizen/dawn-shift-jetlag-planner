import React, { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { EASE_DAWN } from '../lib/motion';

export interface LogoProps {
  size?: number;
  className?: string;
  animate?: boolean;
  ariaLabel?: string;
  decorative?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  size = 40,
  className = '',
  animate = true,
  ariaLabel = 'Dawn Shift logo',
  decorative = false,
}) => {
  const reducedMotion = useReducedMotion();
  const clipId = useId();
  const shouldAnimate = animate && !reducedMotion;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : ariaLabel}
      aria-hidden={decorative ? true : undefined}
      className={`shrink-0 ${className}`}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="6" y="6" width="28" height="20" />
        </clipPath>
      </defs>

      {/* Soft peach / destination-tinted circular badge */}
      <circle
        cx="20"
        cy="20"
        r="20"
        fill="var(--dest-accent-soft, #FFE3CC)"
        className="dest-theme-transition"
      />

      {/* Rising apricot half-sun clipped cleanly at horizon y=26 */}
      <g clipPath={`url(#${clipId})`}>
        {shouldAnimate ? (
          <motion.path
            d="M 13 26 A 7 7 0 0 1 27 26 Z"
            fill="var(--dest-accent, #E8A24A)"
            className="dest-theme-transition"
            initial={{ y: 4, opacity: 0.35 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.95, ease: EASE_DAWN }}
          />
        ) : (
          <path
            d="M 13 26 A 7 7 0 0 1 27 26 Z"
            fill="var(--dest-accent, #E8A24A)"
            className="dest-theme-transition"
          />
        )}
      </g>

      {/* Short apricot horizon line */}
      <line
        x1="10"
        y1="26"
        x2="30"
        y2="26"
        stroke="var(--dest-accent, #E8A24A)"
        strokeWidth="2"
        strokeLinecap="round"
        className="dest-theme-transition"
      />

      {/* Curved twilight-navy flight arc sweeping up and over the sun */}
      {shouldAnimate ? (
        <motion.path
          d="M 9.5 22.5 Q 19 9.5 29.5 14"
          stroke="#1F2A44"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0, opacity: 0.25 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.0, ease: EASE_DAWN }}
        />
      ) : (
        <path
          d="M 9.5 22.5 Q 19 9.5 29.5 14"
          stroke="#1F2A44"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Tiny geometric plane silhouette at arc tip */}
      {shouldAnimate ? (
        <motion.g
          transform="translate(29.8 14.2) rotate(18)"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, delay: 0.65, ease: EASE_DAWN }}
          style={{ transformOrigin: '0px 0px' }}
        >
          <path
            d="M 3.6 0 L -2.6 -2.6 L -1.3 0 L -2.6 2.6 Z"
            fill="#1F2A44"
            stroke="#1F2A44"
            strokeWidth="0.7"
            strokeLinejoin="round"
          />
        </motion.g>
      ) : (
        <g transform="translate(29.8 14.2) rotate(18)">
          <path
            d="M 3.6 0 L -2.6 -2.6 L -1.3 0 L -2.6 2.6 Z"
            fill="#1F2A44"
            stroke="#1F2A44"
            strokeWidth="0.7"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
};
