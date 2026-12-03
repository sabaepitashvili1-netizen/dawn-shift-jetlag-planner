import React, { useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { EASE_DAWN } from '../lib/motion';

export interface PlannerTransitionProps {
  active: boolean;
  origin: { x: number; y: number } | null;
}

export const PlannerTransition: React.FC<PlannerTransitionProps> = ({
  active,
  origin,
}) => {
  const reducedMotion = useReducedMotion();

  const geometry = useMemo(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
    const ox = origin?.x ?? vw / 2;
    const oy = origin?.y ?? vh / 2;
    const maxDist = Math.hypot(
      Math.max(ox, vw - ox),
      Math.max(oy, vh - oy)
    );
    const radius = Math.ceil(maxDist * 1.12);
    return { vw, vh, ox, oy, radius };
  }, [origin]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="planner-dawn-transition"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.16 : 0.24, ease: EASE_DAWN }}
          className="fixed inset-0 z-50 pointer-events-auto overflow-hidden select-none"
        >
          {reducedMotion ? (
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(155deg, var(--dest-bg-end, #DCE9F5) 0%, #FBF6EF 52%, var(--dest-bg-start, #FFE3CC) 100%)',
              }}
            />
          ) : (
            <>
              {/* Expanding dawn gradient circle originating from button */}
              <motion.div
                initial={{ scale: 0.02, opacity: 0.85 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.48, ease: EASE_DAWN }}
                style={{
                  position: 'absolute',
                  left: geometry.ox - geometry.radius,
                  top: geometry.oy - geometry.radius,
                  width: geometry.radius * 2,
                  height: geometry.radius * 2,
                  borderRadius: '9999px',
                  transformOrigin: 'center center',
                  willChange: 'transform, opacity',
                  background:
                    'radial-gradient(circle at center, var(--dest-accent-soft, #FFE3CC) 0%, color-mix(in srgb, var(--dest-accent, #E8A24A) 58%, #FFE3CC) 36%, color-mix(in srgb, var(--dest-bg-end, #DCE9F5) 65%, #273A63) 76%, #1F2A44 100%)',
                }}
              />

              {/* Subtle sunrise runway horizon blend */}
              <motion.img
                src="/assets/aistudio/runway_938014db.png"
                alt=""
                width={1024}
                height={1024}
                referrerPolicy="no-referrer"
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 0.24, scale: 1 }}
                transition={{ duration: 0.55, ease: EASE_DAWN }}
                className="absolute inset-0 w-full h-full object-cover object-[50%_52%] mix-blend-soft-light pointer-events-none"
              />

              {/* Small plane silhouette crossing the screen */}
              <motion.div
                initial={{
                  x: -80,
                  y: geometry.vh * 0.66,
                  opacity: 0,
                  rotate: -18,
                  scale: 0.9,
                }}
                animate={{
                  x: geometry.vw + 90,
                  y: geometry.vh * 0.2,
                  opacity: [0, 1, 1, 0],
                  rotate: -14,
                  scale: 1.05,
                }}
                transition={{ duration: 0.72, delay: 0.08, ease: EASE_DAWN }}
                className="absolute top-0 left-0 will-change-transform pointer-events-none"
              >
                <svg
                  width="64"
                  height="40"
                  viewBox="-32 -20 64 40"
                  fill="none"
                  className="overflow-visible"
                >
                  <ellipse
                    cx="-22"
                    cy="0"
                    rx="18"
                    ry="3.2"
                    fill="#FFFDF9"
                    fillOpacity="0.45"
                  />
                  <path
                    d="M 16 0 C 16 -1.5 11.5 -2.6 5.5 -2.6 L -1.5 -2.6 L -8 -12.5 L -11.5 -12.5 L -7.5 -2.6 L -14 -2.6 L -18 -7.5 L -21 -7.5 L -18.5 -1.4 L -21.5 0 L -18.5 1.4 L -21 7.5 L -18 7.5 L -14 2.6 L -7.5 2.6 L -11.5 12.5 L -8 12.5 L -1.5 2.6 L 5.5 2.6 C 11.5 2.6 16 1.5 16 0 Z"
                    fill="#1F2A44"
                    stroke="#FFFDF9"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                </svg>
              </motion.div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
