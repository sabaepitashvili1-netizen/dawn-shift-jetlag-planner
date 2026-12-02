import { animate } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

export const EASE_DAWN = [0.22, 1, 0.36, 1] as const;

export const DURATION = {
  micro: 0.18,
  ui: 0.35,
  scene: 0.7,
} as const;

export const SPRING_TOGGLE = {
  type: 'spring' as const,
  stiffness: 460,
  damping: 32,
};

/**
 * Smoothly interpolates a numeric value for live counters (time-shift preview & results summary).
 * Respects reduced motion by snapping directly to target.
 */
export function useAnimatedNumber(
  target: number,
  options?: { duration?: number; reducedMotion?: boolean; decimals?: number }
): number {
  const { duration = 0.65, reducedMotion = false, decimals = 1 } = options || {};
  const [display, setDisplay] = useState<number>(target);
  const prevRef = useRef<number>(target);

  useEffect(() => {
    if (reducedMotion) {
      prevRef.current = target;
      setDisplay(target);
      return;
    }

    const from = prevRef.current;
    prevRef.current = target;
    if (from === target) {
      setDisplay(target);
      return;
    }

    const controls = animate(from, target, {
      duration,
      ease: EASE_DAWN,
      onUpdate: (latest) => {
        const factor = Math.pow(10, decimals);
        setDisplay(Math.round(latest * factor) / factor);
      },
    });

    return () => controls.stop();
  }, [target, duration, reducedMotion, decimals]);

  return display;
}
