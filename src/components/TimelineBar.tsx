import React from 'react';
import { Moon, Plane, Sun } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { DURATION, EASE_DAWN } from '../lib/motion';
import { PlanDay } from '../types';

export interface TimelineBarProps {
  day: PlanDay;
  variant?: 'full' | 'compact';
  animateDraw?: boolean;
  staggerIndex?: number;
  className?: string;
}

function pct(minutes: number): string {
  const clamped = Math.max(0, Math.min(1440, minutes));
  return `${(clamped / 1440) * 100}%`;
}

function widthPct(startMin: number, endMin: number, minPct = 2.5): string {
  const span = Math.max(0, endMin - startMin);
  return `${Math.max(minPct, (span / 1440) * 100)}%`;
}

export const TimelineBar: React.FC<TimelineBarProps> = ({
  day,
  variant = 'full',
  animateDraw = false,
  staggerIndex = 0,
  className = '',
}) => {
  const reducedMotion = useReducedMotion();
  const shouldAnimate = animateDraw && !reducedMotion;

  const isCompact = variant === 'compact';
  const trackHeight = isCompact ? 'h-5' : 'h-9';
  const barTop = isCompact ? 'top-1 bottom-1' : 'top-1.5 bottom-1.5';
  const baseDelay = staggerIndex * 0.055;

  return (
    <div
      className={`relative w-full ${trackHeight} rounded-full bg-[#F4EDE3] overflow-hidden print-color ${className}`}
      aria-label={`Sleep ${day.sleepLabel}, Light ${day.lightLabel}${
        day.caffeineLabel ? `, Caffeine ${day.caffeineLabel}` : ''
      }`}
    >
      {/* Flight outer outline */}
      {day.flightSegments.map((seg, i) => (
        <motion.div
          key={`flight-${i}`}
          initial={shouldAnimate ? { scaleX: 0, opacity: 0 } : false}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{
            duration: DURATION.ui,
            delay: baseDelay + 0.04,
            ease: EASE_DAWN,
          }}
          style={{
            left: pct(seg.startMin),
            width: widthPct(seg.startMin, seg.endMin, isCompact ? 14 : 8),
            transformOrigin: 'left center',
          }}
          className={`absolute ${
            isCompact ? 'top-0.5 bottom-0.5 border-[1.5px]' : 'top-1 bottom-1 border-[1.5px]'
          } rounded-full border-[#1F2A44] bg-[#1F2A44]/[0.03] flex items-center pointer-events-none z-10`}
          title={day.flightLabel ? `Flight ${day.flightLabel}` : 'Flight'}
        >
          {!isCompact && (
            <Plane
              className="w-3.5 h-3.5 text-[#1F2A44] ml-2 shrink-0"
              aria-hidden="true"
            />
          )}
        </motion.div>
      ))}

      {/* Sleep windows (#8FA6D9) */}
      {day.sleepSegments.map((seg, i) => {
        const insideFlight = day.isFlightDay && day.flightSegments.length > 0;
        return (
          <motion.div
            key={`sleep-${i}`}
            initial={shouldAnimate ? { scaleX: 0, opacity: 0.4 } : false}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{
              duration: 0.45,
              delay: baseDelay + 0.06,
              ease: EASE_DAWN,
            }}
            style={{
              left: pct(seg.startMin),
              width: widthPct(seg.startMin, seg.endMin, isCompact ? 10 : 4),
              transformOrigin: 'left center',
            }}
            className={`absolute ${
              insideFlight
                ? isCompact
                  ? 'top-1 bottom-1 bg-[#A7BBE6]'
                  : 'top-1.5 bottom-1.5 bg-[#A7BBE6]'
                : `${barTop} bg-[#8FA6D9]`
            } rounded-full flex items-center ${
              insideFlight ? 'z-20' : 'z-10'
            }`}
            title={`Sleep: ${day.sleepLabel}`}
          >
            {!isCompact && seg.endMin - seg.startMin >= 55 && (
              <Moon
                className="w-3.5 h-3.5 text-white/95 ml-2 shrink-0"
                aria-hidden="true"
              />
            )}
          </motion.div>
        );
      })}

      {/* Daylight windows (#F2C46D) */}
      {day.lightSegments.map((seg, i) => (
        <motion.div
          key={`light-${i}`}
          initial={shouldAnimate ? { scaleX: 0, opacity: 0.4 } : false}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{
            duration: 0.45,
            delay: baseDelay + 0.14,
            ease: EASE_DAWN,
          }}
          style={{
            left: pct(seg.startMin),
            width: widthPct(seg.startMin, seg.endMin, isCompact ? 10 : 5),
            transformOrigin: 'left center',
          }}
          className={`absolute ${barTop} rounded-full bg-[#F2C46D] flex items-center z-10`}
          title={`Daylight: ${day.lightLabel}`}
        >
          {!isCompact && (
            <Sun
              className="w-3.5 h-3.5 text-[#754809] ml-2 shrink-0"
              aria-hidden="true"
            />
          )}
        </motion.div>
      ))}

      {/* Caffeine cutoff marker (#EE9B7A) */}
      {day.caffeineCutoffMin !== null && (
        <motion.div
          initial={shouldAnimate ? { scaleY: 0, opacity: 0 } : false}
          animate={{ scaleY: 1, opacity: 1 }}
          transition={{
            duration: 0.3,
            delay: baseDelay + 0.22,
            ease: EASE_DAWN,
          }}
          style={{
            left: pct(day.caffeineCutoffMin),
            transformOrigin: 'center center',
          }}
          className={`absolute ${
            isCompact ? 'top-1 bottom-1 w-1.5' : 'top-1.5 bottom-1.5 w-2'
          } -translate-x-1/2 rounded-full bg-[#EE9B7A] z-20`}
          title={day.caffeineLabel || 'Caffeine cutoff'}
        />
      )}
    </div>
  );
};
