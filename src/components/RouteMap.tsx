import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  geoCircle,
  geoDistance,
  geoGraticule10,
  geoInterpolate,
  geoNaturalEarth1,
  geoPath,
} from 'd3-geo';
import { FastForward } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { feature } from 'topojson-client';
import landAtlas from 'world-atlas/land-110m.json';
import { getCityById } from '../data/cities';
import { getCopy } from '../lib/i18n';
import {
  computeTimeShiftHours,
  formatShiftSigned,
  getDirection,
  getTodayDateStr,
} from '../lib/plan';
import { City, Language } from '../types';

export interface RouteMapProps {
  origin?: City;
  destination: City;
  departureDate?: string;
  lang?: Language;
  className?: string;
  compact?: boolean;
  /** 'follow' runs the ~5s follow camera once per animateKey; 'live' keeps fit view and smoothly redraws arc */
  cameraMode?: 'follow' | 'live';
  /** Change this key to replay the animation */
  animateKey?: string | number;
  /** Called once when the camera settles onto the final fit view (or immediately on Skip / reduced motion) */
  onSettled?: () => void;
}

interface ArcSample {
  x: number;
  y: number;
  angle: number;
  cumLen: number;
}

const LAND_GEOJSON = (() => {
  const atlas = landAtlas as unknown as {
    type: 'Topology';
    objects: { land: Parameters<typeof feature>[1] };
  };
  return feature(atlas as unknown as Parameters<typeof feature>[0], atlas.objects.land);
})();

const GRATICULE_GEOJSON = geoGraticule10();

const FOLLOW_DURATION_MS = 5000;
const LIVE_DURATION_MS = 1400;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutQuad(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

/**
 * Evaluates cubic-bezier(0.22, 1, 0.36, 1) at normalized progress t in [0, 1].
 */
function cubicBezierDawn(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const x1 = 0.22;
  const y1 = 1.0;
  const x2 = 0.36;
  const y2 = 1.0;

  let u = t;
  for (let i = 0; i < 6; i++) {
    const inv = 1 - u;
    const x = 3 * inv * inv * u * x1 + 3 * inv * u * u * x2 + u * u * u;
    const dx =
      3 * inv * inv * x1 + 6 * inv * u * (x2 - x1) + 3 * u * u * (1 - x2);
    if (Math.abs(dx) < 1e-6) break;
    const err = x - t;
    if (Math.abs(err) < 1e-5) break;
    u = Math.max(0, Math.min(1, u - err / dx));
  }

  const inv = 1 - u;
  return 3 * inv * inv * u * y1 + 3 * inv * u * u * y2 + u * u * u;
}

function formatCurrentLocalTime(timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

export const RouteMap: React.FC<RouteMapProps> = ({
  origin: originProp,
  destination,
  departureDate,
  lang = 'en',
  className = '',
  compact = false,
  cameraMode = 'live',
  animateKey = 'default',
  onSettled,
}) => {
  const reducedMotion = useReducedMotion();
  const origin = useMemo(
    () => originProp || getCityById('tbilisi')!,
    [originProp]
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const cameraGroupRef = useRef<SVGGElement>(null);
  const maskPathRef = useRef<SVGPathElement>(null);
  const origDotGroupRef = useRef<SVGGElement>(null);
  const destDotGroupRef = useRef<SVGGElement>(null);
  const planeRef = useRef<SVGGElement>(null);
  const origLabelRef = useRef<HTMLDivElement>(null);
  const destLabelRef = useRef<HTMLDivElement>(null);

  const rafRef = useRef<number>(0);
  const onSettledRef = useRef(onSettled);
  onSettledRef.current = onSettled;

  const [size, setSize] = useState<{ width: number; height: number }>({
    width: 720,
    height: compact ? 240 : 320,
  });
  const [arrived, setArrived] = useState<boolean>(
    Boolean(reducedMotion) || cameraMode === 'live'
  );
  const [settled, setSettled] = useState<boolean>(
    Boolean(reducedMotion) || cameraMode === 'live'
  );

  const t = useMemo(() => getCopy(lang), [lang]);
  const mapUid = useMemo(
    () => `route-${origin.id}-${destination.id}-${Math.random().toString(36).slice(2, 7)}`,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [origin.id, destination.id]
  );

  // Measure container cleanly so SVG coordinates match CSS pixels 1:1
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 40) {
        setSize((prev) =>
          Math.abs(prev.width - rect.width) < 1 && Math.abs(prev.height - rect.height) < 1
            ? prev
            : { width: Math.round(rect.width), height: Math.round(rect.height) }
        );
      }
    };

    updateSize();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const shiftInfo = useMemo(
    () =>
      computeTimeShiftHours(
        origin.timeZone,
        destination.timeZone,
        departureDate || getTodayDateStr()
      ),
    [origin.timeZone, destination.timeZone, departureDate]
  );

  const direction = getDirection(shiftInfo.shiftHours);
  const shiftFormatted = formatShiftSigned(shiftInfo.shiftHours);
  const shiftBadgeText =
    direction === 'same'
      ? `${shiftFormatted} · ${t.directions.same.toLowerCase()}`
      : `${shiftFormatted}, ${t.directions[direction].toLowerCase()}`;

  const originLocalTime = useMemo(
    () => formatCurrentLocalTime(origin.timeZone),
    [origin.timeZone]
  );
  const destLocalTime = useMemo(
    () => formatCurrentLocalTime(destination.timeZone),
    [destination.timeZone]
  );

  const originName = lang === 'ka' ? origin.nameKa : origin.name;
  const destName = lang === 'ka' ? destination.nameKa : destination.name;
  const ariaLabel = t.routeMapAria(originName, destName);

  // Build projection, landmasses, great-circle arc samples & label placement
  const geometry = useMemo(() => {
    const { width: w, height: h } = size;
    const isSameCity = origin.id === destination.id;

    const originCoord: [number, number] = [origin.lng, origin.lat];
    const destCoord: [number, number] = [destination.lng, destination.lat];

    const interp = geoInterpolate(originCoord, destCoord);
    const midCoord: [number, number] = isSameCity ? originCoord : interp(0.5);
    const angularRad = isSameCity ? 0 : geoDistance(originCoord, destCoord);
    const angularDeg = (angularRad * 180) / Math.PI;

    const STEPS = 96;
    const arcCoords: [number, number][] = [];
    for (let i = 0; i <= STEPS; i++) {
      arcCoords.push(isSameCity ? originCoord : interp(i / STEPS));
    }

    // Center projection longitude on route midpoint so trans-Pacific / date-line routes never split
    const projection = geoNaturalEarth1().rotate([-midCoord[0], 0]);

    const frameRadiusDeg = Math.max(18, Math.min(72, angularDeg * 0.62));
    const horizonCircle = geoCircle().center(midCoord).radius(frameRadiusDeg)();

    const fitCollection = {
      type: 'GeometryCollection' as const,
      geometries: [
        horizonCircle,
        {
          type: 'LineString' as const,
          coordinates: arcCoords,
        },
      ],
    };

    const padX = Math.max(46, Math.min(96, Math.round(w * 0.14)));
    const padTop = compact ? 42 : 48;
    const padBottom = compact ? 44 : 50;

    projection.fitExtent(
      [
        [padX, padTop],
        [Math.max(padX + 80, w - padX), Math.max(padTop + 60, h - padBottom)],
      ],
      fitCollection
    );

    const maxScale = Math.max(180, w * 0.65);
    if (projection.scale() > maxScale) {
      projection.scale(maxScale);
      const midPt = projection(midCoord);
      if (midPt) {
        const [tx, ty] = projection.translate();
        projection.translate([tx + (w / 2 - midPt[0]), ty + (h / 2 - midPt[1])]);
      }
    }

    const pathGen = geoPath(projection);
    const landPathD = pathGen(LAND_GEOJSON as Parameters<typeof pathGen>[0]) || '';
    const graticulePathD = pathGen(GRATICULE_GEOJSON) || '';

    const rawOrigXY = projection(originCoord) || [w * 0.3, h * 0.5];
    const rawDestXY = projection(destCoord) || [w * 0.7, h * 0.5];

    const projectedArc = arcCoords.map((c) => projection(c) || rawOrigXY);
    const chordDx = rawDestXY[0] - rawOrigXY[0];
    const chordDy = rawDestXY[1] - rawOrigXY[1];
    const chordLen = Math.hypot(chordDx, chordDy);

    const rawMid = projectedArc[Math.floor(STEPS / 2)];
    const chordMidX = (rawOrigXY[0] + rawDestXY[0]) / 2;
    const chordMidY = (rawOrigXY[1] + rawDestXY[1]) / 2;
    const existingSag = Math.hypot(rawMid[0] - chordMidX, rawMid[1] - chordMidY);

    let perpX = chordLen > 1 ? -chordDy / chordLen : 0;
    let perpY = chordLen > 1 ? chordDx / chordLen : -1;
    if (perpY > 0) {
      perpX = -perpX;
      perpY = -perpY;
    }

    const desiredMinSag = Math.min(44, chordLen * 0.16);
    const extraLift = !isSameCity && existingSag < desiredMinSag ? desiredMinSag - existingSag : 0;

    const curvedPts: [number, number][] = projectedArc.map(([px, py], i) => {
      const tNorm = i / STEPS;
      const lift = extraLift * Math.sin(Math.PI * tNorm);
      return [px + perpX * lift, py + perpY * lift];
    });

    const samples: ArcSample[] = [];
    let cumLen = 0;
    for (let i = 0; i < curvedPts.length; i++) {
      const [x, y] = curvedPts[i];
      if (i > 0) {
        cumLen += Math.hypot(x - curvedPts[i - 1][0], y - curvedPts[i - 1][1]);
      }
      const prev = curvedPts[Math.max(0, i - 1)];
      const next = curvedPts[Math.min(curvedPts.length - 1, i + 1)];
      const angle = (Math.atan2(next[1] - prev[1], next[0] - prev[0]) * 180) / Math.PI;
      samples.push({ x, y, angle, cumLen });
    }

    const arcPathD =
      samples.length > 0
        ? `M ${samples
            .map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
            .join(' L ')}`
        : '';

    const totalLen = samples.length > 0 ? samples[samples.length - 1].cumLen : 0;

    const origPlaceAbove = rawOrigXY[1] > h * 0.56;
    let destPlaceAbove = rawDestXY[1] > h * 0.56;
    if (
      Math.hypot(rawDestXY[0] - rawOrigXY[0], rawDestXY[1] - rawOrigXY[1]) < 150 &&
      origPlaceAbove === destPlaceAbove
    ) {
      destPlaceAbove = !origPlaceAbove;
    }

    return {
      width: w,
      height: h,
      isSameCity,
      landPathD,
      graticulePathD,
      arcPathD,
      samples,
      totalLen,
      origXY: rawOrigXY as [number, number],
      destXY: rawDestXY as [number, number],
      origPlaceAbove,
      destPlaceAbove,
    };
  }, [
    origin.id,
    origin.lat,
    origin.lng,
    destination.id,
    destination.lat,
    destination.lng,
    size,
    compact,
  ]);

  const applyLabelTransform = useCallback(
    (
      el: HTMLDivElement | null,
      worldX: number,
      worldY: number,
      cx: number,
      cy: number,
      zoom: number,
      placeAbove: boolean,
      w: number,
      h: number
    ) => {
      if (!el) return;
      const sx = (worldX - cx) * zoom + w / 2;
      const sy = (worldY - cy) * zoom + h / 2;

      const outOfBounds = sx < -36 || sx > w + 36 || sy < -36 || sy > h + 36;
      if (outOfBounds) {
        el.style.opacity = '0';
        return;
      }

      const ratio = sx / Math.max(1, w);
      let txPct = '-50%';
      let clampedX = sx;
      if (ratio < 0.28) {
        txPct = '0%';
        clampedX = Math.max(10, Math.min(w - 165, sx - 14));
      } else if (ratio > 0.72) {
        txPct = '-100%';
        clampedX = Math.min(w - 10, Math.max(165, sx + 14));
      }

      const offsetY = placeAbove ? Math.max(8, sy - 40) : Math.min(h - 38, sy + 12);
      el.style.opacity = '1';
      el.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0) translate3d(${txPct}, 0, 0)`;
    },
    []
  );

  const snapToFinalFit = useCallback(() => {
    window.cancelAnimationFrame(rafRef.current);
    const { samples, totalLen, origXY, destXY, width: w, height: h, isSameCity, origPlaceAbove, destPlaceAbove } =
      geometry;

    const maskEl = maskPathRef.current;
    const planeEl = planeRef.current;
    const camEl = cameraGroupRef.current;
    const origDotEl = origDotGroupRef.current;
    const destDotEl = destDotGroupRef.current;

    if (camEl) {
      camEl.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
    }
    if (origDotEl) {
      origDotEl.style.transform = `translate3d(${origXY[0]}px, ${origXY[1]}px, 0) scale(1)`;
    }
    if (destDotEl) {
      destDotEl.style.transform = `translate3d(${destXY[0]}px, ${destXY[1]}px, 0) scale(1)`;
    }
    if (maskEl) {
      maskEl.style.strokeDasharray = `${totalLen}`;
      maskEl.style.strokeDashoffset = '0';
    }

    const endSample = samples[samples.length - 1] || {
      x: destXY[0],
      y: destXY[1],
      angle: 0,
      cumLen: totalLen,
    };

    if (planeEl) {
      planeEl.style.opacity = isSameCity ? '0' : '1';
      planeEl.style.transform = `translate3d(${endSample.x.toFixed(2)}px, ${endSample.y.toFixed(2)}px, 0) rotate(${endSample.angle.toFixed(2)}deg) scale(1)`;
    }

    applyLabelTransform(
      origLabelRef.current,
      origXY[0],
      origXY[1],
      w / 2,
      h / 2,
      1,
      origPlaceAbove,
      w,
      h
    );
    applyLabelTransform(
      destLabelRef.current,
      destXY[0],
      destXY[1],
      w / 2,
      h / 2,
      1,
      destPlaceAbove,
      w,
      h
    );

    setArrived(true);
    setSettled(true);
    onSettledRef.current?.();
  }, [geometry, applyLabelTransform]);

  // Unified shared timeline for both Follow Camera (~5s) and Live Route (~1.4s)
  useEffect(() => {
    const {
      samples,
      totalLen,
      origXY,
      destXY,
      width: w,
      height: h,
      isSameCity,
      origPlaceAbove,
      destPlaceAbove,
    } = geometry;

    const maskEl = maskPathRef.current;
    const planeEl = planeRef.current;
    const camEl = cameraGroupRef.current;
    const origDotEl = origDotGroupRef.current;
    const destDotEl = destDotGroupRef.current;

    if (!maskEl || !planeEl || !camEl || samples.length === 0 || isSameCity || totalLen < 2) {
      snapToFinalFit();
      return;
    }

    if (reducedMotion) {
      snapToFinalFit();
      return;
    }

    const isFollow = cameraMode === 'follow';
    const totalDuration = isFollow ? FOLLOW_DURATION_MS : LIVE_DURATION_MS;

    let arrivalTriggered = !isFollow;
    let settledTriggered = !isFollow;
    setArrived(!isFollow);
    setSettled(!isFollow);

    maskEl.style.strokeDasharray = `${totalLen}`;
    maskEl.style.strokeDashoffset = `${totalLen}`;

    const sampleAtLength = (targetLen: number): ArcSample => {
      let lo = 0;
      let hi = samples.length - 1;
      while (lo < hi - 1) {
        const mid = (lo + hi) >> 1;
        if (samples[mid].cumLen <= targetLen) lo = mid;
        else hi = mid;
      }
      const a = samples[lo];
      const b = samples[hi];
      const seg = b.cumLen - a.cumLen;
      const frac = seg > 0.001 ? (targetLen - a.cumLen) / seg : 0;

      let dAngle = b.angle - a.angle;
      while (dAngle > 180) dAngle -= 360;
      while (dAngle < -180) dAngle += 360;

      return {
        x: a.x + (b.x - a.x) * frac,
        y: a.y + (b.y - a.y) * frac,
        angle: a.angle + dAngle * frac,
        cumLen: targetLen,
      };
    };

    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const u = clamp01(elapsed / totalDuration);

      // Arc + Plane progress
      const flightProgress = isFollow
        ? cubicBezierDawn(clamp01((u - 0.05) / 0.67))
        : cubicBezierDawn(u);

      const pt = sampleAtLength(totalLen * flightProgress);

      // Camera target (cx, cy, zoom)
      let cx = w / 2;
      let cy = h / 2;
      let zoom = 1;

      if (isFollow) {
        if (u < 0.12) {
          // Hold close-up at Tbilisi origin (3.85x)
          cx = origXY[0];
          cy = origXY[1];
          zoom = 3.85;
        } else if (u < 0.56) {
          // Follow plane while smoothly zooming out to fit the route mid-flight
          const p = (u - 0.12) / 0.44;
          const zoomOutEase = cubicBezierDawn(p);
          const panBlend = easeInOutQuad(p);
          zoom = lerp(3.85, 1.0, zoomOutEase);
          cx = lerp(pt.x, w / 2, panBlend);
          cy = lerp(pt.y, h / 2, panBlend);
        } else if (u < 0.78) {
          // Glide smoothly toward destination & slight zoom-in on arrival
          const p = easeInOutQuad((u - 0.56) / 0.22);
          zoom = lerp(1.0, 1.85, p);
          cx = lerp(w / 2, destXY[0], p);
          cy = lerp(h / 2, destXY[1], p);
        } else {
          // Settle gently onto the full-route fit view
          const p = easeInOutQuad((u - 0.78) / 0.22);
          zoom = lerp(1.85, 1.0, p);
          cx = lerp(destXY[0], w / 2, p);
          cy = lerp(destXY[1], h / 2, p);
        }
      }

      // Apply camera transform (transform only)
      const tx = w / 2 - cx * zoom;
      const ty = h / 2 - cy * zoom;
      camEl.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${zoom.toFixed(4)})`;

      // Inverse scale dots & plane so visual sizes remain constant across 1x..3.85x zoom
      const invScale = 1 / zoom;
      if (origDotEl) {
        origDotEl.style.transform = `translate3d(${origXY[0]}px, ${origXY[1]}px, 0) scale(${invScale.toFixed(4)})`;
      }
      if (destDotEl) {
        destDotEl.style.transform = `translate3d(${destXY[0]}px, ${destXY[1]}px, 0) scale(${invScale.toFixed(4)})`;
      }

      // Draw dashed arc + subtle trail behind plane (stroke-dashoffset only)
      maskEl.style.strokeDashoffset = `${(totalLen * (1 - flightProgress)).toFixed(2)}`;

      // Update plane transform + opacity
      const planeFade = u < 0.06 ? u / 0.06 : 1;
      planeEl.style.opacity = planeFade.toFixed(3);
      planeEl.style.transform = `translate3d(${pt.x.toFixed(2)}px, ${pt.y.toFixed(2)}px, 0) rotate(${pt.angle.toFixed(2)}deg) scale(${invScale.toFixed(4)})`;

      // Screen-tracked city labels (pure transform + opacity)
      applyLabelTransform(
        origLabelRef.current,
        origXY[0],
        origXY[1],
        cx,
        cy,
        zoom,
        origPlaceAbove,
        w,
        h
      );
      applyLabelTransform(
        destLabelRef.current,
        destXY[0],
        destXY[1],
        cx,
        cy,
        zoom,
        destPlaceAbove,
        w,
        h
      );

      // Arrival pulse trigger at destination arrival (~72%)
      if (isFollow && !arrivalTriggered && flightProgress >= 0.995) {
        arrivalTriggered = true;
        setArrived(true);
      }

      // Settled trigger as camera finishes landing on fit view (~90%)
      if (isFollow && !settledTriggered && u >= 0.9) {
        settledTriggered = true;
        setSettled(true);
        onSettledRef.current?.();
      }

      if (u < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        if (!settledTriggered) {
          setSettled(true);
          onSettledRef.current?.();
        }
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafRef.current);
  }, [geometry, reducedMotion, cameraMode, animateKey, applyLabelTransform, snapToFinalFit]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={ariaLabel}
      className={`relative w-full overflow-hidden rounded-[22px] select-none ${
        compact ? 'h-[220px] md:h-[250px]' : 'h-[220px] md:h-[320px]'
      } ${className}`}
      style={{
        background:
          'linear-gradient(155deg, color-mix(in srgb, var(--dest-bg-end) 38%, #FBF6EF) 0%, #FBF6EF 52%, color-mix(in srgb, var(--dest-bg-start) 44%, #FBF6EF) 100%)',
      }}
    >
      {/* World Map + Follow Camera SVG */}
      <svg
        viewBox={`0 0 ${geometry.width} ${geometry.height}`}
        width={geometry.width}
        height={geometry.height}
        className="w-full h-full block"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`${mapUid}-orig-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#8FA6D9" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#8FA6D9" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={`${mapUid}-dest-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--dest-accent)" stopOpacity="0.78" />
            <stop offset="100%" stopColor="var(--dest-accent)" stopOpacity="0" />
          </radialGradient>

          <mask id={`${mapUid}-reveal`}>
            <path
              ref={maskPathRef}
              d={geometry.arcPathD}
              fill="none"
              stroke="white"
              strokeWidth="22"
              strokeLinecap="round"
            />
          </mask>
        </defs>

        <g
          ref={cameraGroupRef}
          style={{ transformOrigin: '0px 0px', willChange: 'transform' }}
        >
          {/* Faint geographic graticule */}
          <path
            d={geometry.graticulePathD}
            fill="none"
            stroke="#1F2A44"
            strokeOpacity="0.045"
            strokeWidth="0.75"
            vectorEffect="non-scaling-stroke"
          />

          {/* Simplified world landmasses */}
          <path
            d={geometry.landPathD}
            fill="#E6DDD0"
            fillOpacity="0.78"
            stroke="#1F2A44"
            strokeOpacity="0.085"
            strokeWidth="0.75"
            vectorEffect="non-scaling-stroke"
          />

          {!geometry.isSameCity && geometry.arcPathD && (
            <>
              {/* Calm guide preview arc */}
              <path
                d={geometry.arcPathD}
                fill="none"
                stroke="#1F2A44"
                strokeOpacity="0.1"
                strokeWidth="1.25"
                strokeDasharray="3 6"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />

              {/* Animated trail & dashed flight arc revealed via mask stroke-dashoffset */}
              <g mask={`url(#${mapUid}-reveal)`}>
                <path
                  d={geometry.arcPathD}
                  fill="none"
                  stroke="var(--dest-accent)"
                  strokeOpacity="0.25"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={geometry.arcPathD}
                  fill="none"
                  stroke="var(--dest-accent)"
                  strokeWidth="2.2"
                  strokeDasharray="6 5"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            </>
          )}

          {/* Origin glowing dot (inverse scaled) */}
          <g
            ref={origDotGroupRef}
            style={{
              transform: `translate3d(${geometry.origXY[0]}px, ${geometry.origXY[1]}px, 0)`,
              transformOrigin: '0px 0px',
              willChange: 'transform',
            }}
          >
            <circle r="14" fill={`url(#${mapUid}-orig-glow)`} />
            <circle r="5" fill="#8FA6D9" stroke="#FFFDF9" strokeWidth="2" />
          </g>

          {/* Destination glowing dot (inverse scaled, pulses once + lights up theme accent on arrival) */}
          <g
            ref={destDotGroupRef}
            style={{
              transform: `translate3d(${geometry.destXY[0]}px, ${geometry.destXY[1]}px, 0)`,
              transformOrigin: '0px 0px',
              willChange: 'transform',
            }}
          >
            <circle
              r="19"
              fill={`url(#${mapUid}-dest-glow)`}
              className={arrived && !reducedMotion ? 'route-dest-halo' : undefined}
              style={{
                opacity: arrived ? 1 : 0.25,
                transition: 'opacity 500ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
            <circle
              r="5.5"
              fill={arrived ? 'var(--dest-accent)' : '#55627D'}
              stroke="#FFFDF9"
              strokeWidth="2"
              style={{
                transition: 'fill 500ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          </g>

          {/* Plane icon traveling along arc (transform + opacity only, inverse scaled) */}
          <g
            ref={planeRef}
            style={{
              opacity: geometry.isSameCity ? 0 : 1,
              transformOrigin: '0px 0px',
              willChange: 'transform, opacity',
            }}
          >
            <ellipse
              cx="-10"
              cy="0"
              rx="8"
              ry="2.6"
              fill="var(--dest-accent)"
              fillOpacity="0.35"
            />
            <path
              d="M 9 0 C 9 -0.85 6.8 -1.45 4 -1.45 L -0.4 -1.45 L -4.2 -8.2 L -6.1 -8.2 L -3.7 -1.45 L -7.4 -1.45 L -9.3 -4.1 L -10.7 -4.1 L -9.4 0 L -10.7 4.1 L -9.3 4.1 L -7.4 1.45 L -3.7 1.45 L -6.1 8.2 L -4.2 8.2 L -0.4 1.45 L 4 1.45 C 6.8 1.45 9 0.85 9 0 Z"
              fill="#1F2A44"
              stroke="#FFFDF9"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
          </g>
        </g>
      </svg>

      {/* Origin city label + local time (GPU transform tracked) */}
      <div
        ref={origLabelRef}
        className="pointer-events-none absolute top-0 left-0 z-10"
        style={{ willChange: 'transform, opacity' }}
      >
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF9]/92 backdrop-blur-sm px-2.5 py-1 shadow-[0_6px_16px_-6px_rgba(31,42,68,0.18)] whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-[#8FA6D9] shrink-0" aria-hidden="true" />
          <span className="text-[11px] sm:text-xs font-semibold text-[#1F2A44]">
            {originName}
          </span>
          <span className="text-[11px] font-medium text-[#55627D] tabular-nums">
            {originLocalTime}
          </span>
        </div>
      </div>

      {/* Destination city label + local time + settling time shift badge */}
      {!geometry.isSameCity && (
        <div
          ref={destLabelRef}
          className="pointer-events-none absolute top-0 left-0 z-10"
          style={{ willChange: 'transform, opacity' }}
        >
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF9]/94 backdrop-blur-sm px-2.5 py-1 shadow-[0_8px_18px_-6px_rgba(31,42,68,0.2)] whitespace-nowrap">
            <span
              className="w-2 h-2 rounded-full bg-[var(--dest-accent)] dest-theme-transition shrink-0"
              aria-hidden="true"
            />
            <span className="text-[11px] sm:text-xs font-semibold text-[#1F2A44]">
              {destName}
            </span>
            <span className="text-[11px] font-medium text-[#55627D] tabular-nums">
              {destLocalTime}
            </span>
            <span
              className={`px-1.5 py-0.5 rounded-full bg-[var(--dest-accent-soft)] dest-theme-transition text-[10px] sm:text-[11px] font-bold text-[#1F2A44] tabular-nums transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                settled ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {shiftBadgeText}
            </span>
          </div>
        </div>
      )}

      {/* Visible Skip control during Follow Camera sequence */}
      {cameraMode === 'follow' && !settled && !reducedMotion && (
        <button
          type="button"
          onClick={snapToFinalFit}
          className="absolute bottom-3 right-3 z-20 min-h-[44px] px-3.5 rounded-full bg-[#FFFDF9]/92 hover:bg-[#FFFDF9] text-[#1F2A44] text-xs font-semibold shadow-[0_10px_24px_-6px_rgba(20,29,49,0.24)] inline-flex items-center gap-1.5 transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/50 no-print"
        >
          <span>{t.skipIntro}</span>
          <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
