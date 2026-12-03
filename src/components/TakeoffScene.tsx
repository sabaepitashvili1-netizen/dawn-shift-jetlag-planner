import React, { useEffect, useRef } from 'react';
import { FastForward } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { Translations } from '../lib/i18n';

export interface TakeoffSceneProps {
  t: Translations;
  destinationName: string;
  onComplete: () => void;
  onSkip: () => void;
}

const TOTAL_MS = 4000;

function easeDawn(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  // Smooth cubic-bezier(0.22, 1, 0.36, 1) approximation
  const inv = 1 - t;
  return 1 - inv * inv * inv;
}

function easeInOut(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export const TakeoffScene: React.FC<TakeoffSceneProps> = ({
  t,
  destinationName,
  onComplete,
  onSkip,
}) => {
  const reducedMotion = useReducedMotion();

  const stageRef = useRef<HTMLDivElement>(null);
  const destSkyRef = useRef<HTMLDivElement>(null);
  const sunRef = useRef<HTMLDivElement>(null);
  const cloudBackRef = useRef<SVGSVGElement>(null);
  const cloudMidRef = useRef<SVGSVGElement>(null);
  const cloudFrontRef = useRef<SVGSVGElement>(null);
  const groundRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<SVGGElement>(null);
  const trailRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (reducedMotion) {
      onComplete();
      return;
    }

    const startTime = performance.now();
    let rafId = 0;
    const trailLen = 420;
    if (trailRef.current) {
      trailRef.current.style.strokeDasharray = `${trailLen}`;
      trailRef.current.style.strokeDashoffset = `${trailLen}`;
    }

    const tick = (now: number) => {
      const elapsed = Math.min(TOTAL_MS, now - startTime);

      // Phase 1: Takeoff (0 -> 1800ms)
      const pTakeoff = Math.min(1, elapsed / 1800);
      // Phase 2: Climb (1800 -> 3000ms)
      const pClimb = Math.max(0, Math.min(1, (elapsed - 1800) / 1200));
      // Phase 3: Transition out (3000 -> 4000ms)
      const pTransition = Math.max(0, Math.min(1, (elapsed - 3000) / 1000));

      // Plane motion along runway (0..0.45) then smooth lift-off curve (0.45..1.0)
      let px = 122;
      let py = 204;
      let rot = 0;

      if (pTakeoff < 0.45) {
        const roll = easeInOut(pTakeoff / 0.45);
        px = 122 + roll * 175;
        py = 204;
        rot = roll > 0.72 ? -((roll - 0.72) / 0.28) * 6 : 0;
      } else {
        const lift = easeDawn((pTakeoff - 0.45) / 0.55);
        px = 297 + lift * 190;
        py = 204 - Math.pow(lift, 1.35) * 94;
        rot = -6 - lift * 12;
      }

      // During climb (1.8..3.0s), plane rises subtly higher & levels slightly into cruise
      if (pClimb > 0) {
        const climbEase = easeInOut(pClimb);
        px += climbEase * 60;
        py -= climbEase * 22;
        rot = -18 + climbEase * 8;
      }

      if (planeRef.current) {
        const pScale = 1 - pClimb * 0.14;
        planeRef.current.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${pScale.toFixed(3)})`;
      }

      // Soft takeoff motion trail revealed behind plane via stroke-dashoffset
      if (trailRef.current) {
        const trailProgress = Math.max(0, (pTakeoff - 0.12) / 0.88) * 0.82 + pClimb * 0.18;
        const clamped = Math.min(1, trailProgress);
        trailRef.current.style.strokeDashoffset = `${(trailLen * (1 - clamped)).toFixed(2)}`;
        trailRef.current.style.opacity = `${Math.max(0, 0.72 - pTransition * 0.72).toFixed(3)}`;
      }

      // Parallax drifting clouds (transform only)
      const drift = elapsed / TOTAL_MS;
      if (cloudBackRef.current) {
        cloudBackRef.current.style.transform = `translate3d(${(-drift * 48).toFixed(2)}px, ${(pClimb * 26).toFixed(2)}px, 0)`;
      }
      if (cloudMidRef.current) {
        cloudMidRef.current.style.transform = `translate3d(${(-drift * 92).toFixed(2)}px, ${(pClimb * 46).toFixed(2)}px, 0)`;
      }
      if (cloudFrontRef.current) {
        cloudFrontRef.current.style.transform = `translate3d(${(-drift * 140).toFixed(2)}px, ${(pClimb * 72).toFixed(2)}px, 0)`;
      }

      // Ground & perspective runway drop away during climb
      if (groundRef.current) {
        const dropEase = easeInOut(pClimb);
        const dropY = dropEase * 125;
        const gScale = 1 - dropEase * 0.14;
        groundRef.current.style.transform = `translate3d(0, ${dropY.toFixed(2)}px, 0) scale(${gScale.toFixed(3)})`;
        groundRef.current.style.opacity = `${(1 - dropEase).toFixed(3)}`;
      }

      // Sun glow softly scales and stays steady in sky
      if (sunRef.current) {
        const sY = pClimb * 14;
        const sScale = 1 + pTakeoff * 0.06 + pClimb * 0.1;
        sunRef.current.style.transform = `translate3d(-50%, ${sY.toFixed(2)}px, 0) scale(${sScale.toFixed(3)})`;
      }

      // Sky crossfades toward destination theme gradient during Climb (1.8..3.0s)
      if (destSkyRef.current) {
        destSkyRef.current.style.opacity = easeInOut(pClimb).toFixed(3);
      }

      // Transition (3.0..4.0s): crossfade and gentle scale into RouteMap
      if (stageRef.current) {
        const trEase = easeDawn(pTransition);
        stageRef.current.style.opacity = (1 - trEase).toFixed(3);
        stageRef.current.style.transform = `scale(${(1 + trEase * 0.04).toFixed(4)})`;
      }

      if (elapsed < TOTAL_MS) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        onComplete();
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion, onComplete]);

  return (
    <div
      ref={stageRef}
      role="img"
      aria-label={t.takeoffSceneAria(destinationName)}
      className="relative w-full h-[220px] md:h-[320px] rounded-[22px] overflow-hidden select-none bg-[#273A63]"
      style={{ willChange: 'transform, opacity' }}
    >
      {/* Warm dawn base sky + subtle sunrise runway atmosphere */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #273A63 0%, #5B719C 38%, #E8A24A 78%, #FFE3CC 100%)',
        }}
      />
      <img
        src="/assets/aistudio/runway_938014db.png"
        alt=""
        aria-hidden="true"
        width={1024}
        height={1024}
        loading="lazy"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-[50%_58%] opacity-30 mix-blend-luminosity pointer-events-none"
      />

      {/* Destination theme sky layer crossfading in during climb */}
      <div
        ref={destSkyRef}
        aria-hidden="true"
        className="absolute inset-0 opacity-0"
        style={{
          background:
            'linear-gradient(180deg, #1F2A44 0%, color-mix(in srgb, var(--dest-bg-end) 80%, #273A63) 44%, var(--dest-accent) 78%, var(--dest-bg-start) 100%)',
          willChange: 'opacity',
        }}
      />

      {/* Soft sun glow near horizon */}
      <div
        ref={sunRef}
        aria-hidden="true"
        className="absolute left-1/2 bottom-[32%] w-48 h-48 md:w-64 md:h-64 rounded-full pointer-events-none"
        style={{
          transform: 'translate3d(-50%, 0, 0)',
          background:
            'radial-gradient(circle, rgba(255, 244, 212, 0.92) 0%, rgba(242, 196, 109, 0.45) 40%, rgba(232, 162, 74, 0) 72%)',
          willChange: 'transform',
        }}
      />

      {/* Parallax clouds layer 1 (distant) */}
      <svg
        ref={cloudBackRef}
        viewBox="0 0 720 320"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ willChange: 'transform' }}
      >
        <path
          d="M 80 120 Q 120 96 170 112 Q 210 96 250 118 L 80 120 Z"
          fill="#FFFDF9"
          fillOpacity="0.24"
        />
        <path
          d="M 420 92 Q 468 68 525 84 Q 570 70 618 92 L 420 92 Z"
          fill="#FFFDF9"
          fillOpacity="0.2"
        />
      </svg>

      {/* Parallax clouds layer 2 (mid) */}
      <svg
        ref={cloudMidRef}
        viewBox="0 0 720 320"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ willChange: 'transform' }}
      >
        <path
          d="M 190 156 Q 238 130 296 146 Q 344 134 388 156 Z"
          fill="#FFFDF9"
          fillOpacity="0.32"
        />
        <path
          d="M 520 132 Q 575 104 636 122 Q 678 112 715 132 Z"
          fill="#FFFDF9"
          fillOpacity="0.28"
        />
      </svg>

      {/* Ground & perspective runway (drops away on climb) */}
      <div
        ref={groundRef}
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[38%] pointer-events-none origin-bottom"
        style={{ willChange: 'transform, opacity' }}
      >
        <svg
          viewBox="0 0 720 122"
          preserveAspectRatio="none"
          className="w-full h-full block"
        >
          {/* Calm horizon land */}
          <rect x="0" y="18" width="720" height="104" fill="#1F2A44" />
          {/* Soft horizon glow */}
          <rect x="0" y="16" width="720" height="4" fill="#FFE3CC" fillOpacity="0.45" />
          {/* Perspective runway strip */}
          <polygon points="0,78 720,42 720,86 0,118" fill="#151E33" />
          {/* Runway edge lines */}
          <line x1="0" y1="78" x2="720" y2="42" stroke="#F2C46D" strokeOpacity="0.32" strokeWidth="1.5" />
          <line x1="0" y1="118" x2="720" y2="86" stroke="#F2C46D" strokeOpacity="0.22" strokeWidth="1.5" />
          {/* Runway perspective centerline */}
          <line
            x1="12"
            y1="97"
            x2="708"
            y2="64"
            stroke="#FFFDF9"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeDasharray="16 14"
          />
        </svg>
      </div>

      {/* Takeoff Flight Arc Trail + Stylized Plane Silhouette */}
      <svg
        viewBox="0 0 720 320"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <linearGradient id="takeoff-trail-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFDF9" stopOpacity="0" />
            <stop offset="60%" stopColor="#FFE3CC" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FFFDF9" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Soft curved takeoff motion trail */}
        <path
          ref={trailRef}
          d="M 122 204 L 297 204 Q 406 198 547 88"
          fill="none"
          stroke="url(#takeoff-trail-grad)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Stylized aircraft silhouette */}
        <g
          ref={planeRef}
          style={{
            transform: 'translate3d(122px, 204px, 0)',
            transformOrigin: '0px 0px',
            willChange: 'transform',
          }}
        >
          {/* Soft speed wake behind tail */}
          <ellipse cx="-24" cy="1" rx="18" ry="3.2" fill="#FFFDF9" fillOpacity="0.38" />
          {/* Aircraft fuselage & wings */}
          <path
            d="M 22 0 C 22 -2 15.5 -3.6 7 -3.6 L -2 -3.6 L -10 -15.5 L -14.5 -15.5 L -9.5 -3.6 L -18 -3.6 L -23 -9.5 L -26.5 -9.5 L -23.5 -1.8 L -27 0 L -23.5 1.8 L -26.5 9.5 L -23 9.5 L -18 3.6 L -9.5 3.6 L -14.5 15.5 L -10 15.5 L -2 3.6 L 7 3.6 C 15.5 3.6 22 2 22 0 Z"
            fill="#FFFDF9"
            stroke="#1F2A44"
            strokeOpacity="0.35"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </g>
      </svg>

      {/* Parallax clouds layer 3 (foreground light wisps) */}
      <svg
        ref={cloudFrontRef}
        viewBox="0 0 720 320"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ willChange: 'transform' }}
      >
        <path
          d="M 620 220 Q 675 196 735 212 L 735 224 L 620 220 Z"
          fill="#FFFDF9"
          fillOpacity="0.22"
        />
      </svg>

      {/* Visible Skip button */}
      <button
        type="button"
        onClick={onSkip}
        className="absolute bottom-3.5 right-3.5 z-20 min-h-[44px] px-4 rounded-full bg-[#FFFDF9]/92 hover:bg-[#FFFDF9] text-[#1F2A44] text-xs font-semibold shadow-[0_10px_24px_-6px_rgba(20,29,49,0.34)] inline-flex items-center gap-1.5 transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/55"
      >
        <span>{t.skipIntro}</span>
        <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
};
