import { getCityById } from '../data/cities';
import {
  City,
  Direction,
  PlanDay,
  PlannerInput,
  RecoveryPlan,
  Severity,
  TimeSegment,
} from '../types';

export function pad2(n: number): string {
  return String(Math.floor(n)).padStart(2, '0');
}

export function formatMinutesAsHHmm(totalMinutes: number): string {
  const norm = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(norm / 60);
  const m = norm % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

export function parseHHmmToMinutes(hhmm: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return NaN;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return NaN;
  return h * 60 + m;
}

/**
 * Computes the UTC offset in minutes for an IANA timeZone at a given Date instant
 * using Intl.DateTimeFormat so daylight saving time is accurately respected.
 */
export function getTimeZoneOffsetMinutes(timeZone: string, date: Date): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  const parts = dtf.formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = part.value;
    }
  }

  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);
  const hour = Number(map.hour) % 24;
  const minute = Number(map.minute);
  const second = Number(map.second);

  const asUtc = Date.UTC(year, month - 1, day, hour, minute, second);
  return Math.round((asUtc - date.getTime()) / 60000);
}

export function formatUtcOffset(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const hours = Math.floor(abs / 60);
  const mins = abs % 60;
  if (mins === 0) return `UTC${sign}${hours}`;
  return `UTC${sign}${hours}:${pad2(mins)}`;
}

/**
 * Converts a local wall-clock date ("YYYY-MM-DD") and time ("HH:mm") in a specific
 * IANA timeZone into UTC epoch milliseconds (2-pass refinement handles DST transitions).
 */
export function localDateTimeToUtcMs(
  dateStr: string,
  timeStr: string,
  timeZone: string
): number {
  const dMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  const tMatch = /^(\d{1,2}):(\d{2})$/.exec(timeStr);
  if (!dMatch || !tMatch) return NaN;

  const year = Number(dMatch[1]);
  const month = Number(dMatch[2]);
  const day = Number(dMatch[3]);
  const hour = Number(tMatch[1]);
  const minute = Number(tMatch[2]);

  const wallUtcGuess = Date.UTC(year, month - 1, day, hour, minute, 0);
  const offset1 = getTimeZoneOffsetMinutes(timeZone, new Date(wallUtcGuess));
  const candidate1 = wallUtcGuess - offset1 * 60000;
  const offset2 = getTimeZoneOffsetMinutes(timeZone, new Date(candidate1));
  return wallUtcGuess - offset2 * 60000;
}

/**
 * Computes signed time shift in hours from originTz to destTz on departureDateStr.
 * Wraps into (-12, +12] so trans-oceanic routes resolve to the shortest circadian shift.
 */
export function computeTimeShiftHours(
  originTz: string,
  destTz: string,
  departureDateStr: string
): {
  shiftHours: number;
  originOffsetMinutes: number;
  destOffsetMinutes: number;
} {
  const refUtc = localDateTimeToUtcMs(
    departureDateStr || getTodayDateStr(),
    '12:00',
    originTz
  );
  const refDate = Number.isNaN(refUtc) ? new Date() : new Date(refUtc);

  const originOffsetMinutes = getTimeZoneOffsetMinutes(originTz, refDate);
  const destOffsetMinutes = getTimeZoneOffsetMinutes(destTz, refDate);

  let diffHours = (destOffsetMinutes - originOffsetMinutes) / 60;
  while (diffHours > 12) diffHours -= 24;
  while (diffHours <= -12) diffHours += 24;

  // Round to nearest 0.5h for clean display (supports India +5:30 etc.)
  diffHours = Math.round(diffHours * 2) / 2;

  return {
    shiftHours: Object.is(diffHours, -0) ? 0 : diffHours,
    originOffsetMinutes,
    destOffsetMinutes,
  };
}

export function getTodayDateStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function addDaysToDateStr(dateStr: string, deltaDays: number): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!m) return dateStr;
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
}

export function formatShiftSigned(shiftHours: number): string {
  if (shiftHours === 0) return '0 h';
  const sign = shiftHours > 0 ? '+' : '';
  return `${sign}${shiftHours} h`;
}

export function getDirection(shiftHours: number): Direction {
  if (shiftHours > 0) return 'eastbound';
  if (shiftHours < 0) return 'westbound';
  return 'same';
}

export function getSeverity(shiftHours: number): Severity {
  const abs = Math.abs(shiftHours);
  if (abs <= 2) return 'light';
  if (abs <= 5) return 'moderate';
  return 'high';
}

export function computeFlightDurationMinutes(input: PlannerInput): number | null {
  const origin = getCityById(input.originId);
  const dest = getCityById(input.destinationId);
  if (!origin || !dest) return null;
  if (!input.departureDate || !input.departureTime || !input.arrivalDate || !input.arrivalTime) {
    return null;
  }
  const depMs = localDateTimeToUtcMs(input.departureDate, input.departureTime, origin.timeZone);
  const arrMs = localDateTimeToUtcMs(input.arrivalDate, input.arrivalTime, dest.timeZone);
  if (Number.isNaN(depMs) || Number.isNaN(arrMs)) return null;
  return Math.round((arrMs - depMs) / 60000);
}

export function formatDurationMinutes(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h}h ${pad2(m)}m`;
}

export interface StepValidationResult {
  valid: boolean;
  errorCode?:
    | 'missingCities'
    | 'sameCity'
    | 'missingFlightTimes'
    | 'arrivalBeforeDeparture'
    | 'durationTooShort'
    | 'durationTooLong'
    | 'missingSleepTimes'
    | 'invalidSleepTimes';
}

export function validateRouteStep(input: PlannerInput): StepValidationResult {
  const origin = getCityById(input.originId);
  const dest = getCityById(input.destinationId);
  if (!origin || !dest) {
    return { valid: false, errorCode: 'missingCities' };
  }
  if (origin.id === dest.id) {
    return { valid: false, errorCode: 'sameCity' };
  }
  return { valid: true };
}

export function validateFlightStep(input: PlannerInput): StepValidationResult {
  if (!input.departureDate || !input.departureTime || !input.arrivalDate || !input.arrivalTime) {
    return { valid: false, errorCode: 'missingFlightTimes' };
  }
  const duration = computeFlightDurationMinutes(input);
  if (duration === null || duration <= 0) {
    return { valid: false, errorCode: 'arrivalBeforeDeparture' };
  }
  if (duration < 30) {
    return { valid: false, errorCode: 'durationTooShort' };
  }
  if (duration > 36 * 60) {
    return { valid: false, errorCode: 'durationTooLong' };
  }
  return { valid: true };
}

export function validateHabitsStep(input: PlannerInput): StepValidationResult {
  const bed = parseHHmmToMinutes(input.usualBedtime);
  const wake = parseHHmmToMinutes(input.usualWakeTime);
  if (Number.isNaN(bed) || Number.isNaN(wake)) {
    return { valid: false, errorCode: 'missingSleepTimes' };
  }
  const sleepDuration = (wake - bed + 1440) % 1440;
  if (sleepDuration < 180 || sleepDuration > 16 * 60) {
    return { valid: false, errorCode: 'invalidSleepTimes' };
  }
  return { valid: true };
}

export function validateAllSteps(input: PlannerInput): {
  valid: boolean;
  step: 1 | 2 | 3;
  errorCode?: StepValidationResult['errorCode'];
} {
  const r1 = validateRouteStep(input);
  if (!r1.valid) return { valid: false, step: 1, errorCode: r1.errorCode };
  const r2 = validateFlightStep(input);
  if (!r2.valid) return { valid: false, step: 2, errorCode: r2.errorCode };
  const r3 = validateHabitsStep(input);
  if (!r3.valid) return { valid: false, step: 3, errorCode: r3.errorCode };
  return { valid: true, step: 3 };
}

/**
 * Generates a simulated circadian recovery plan using general wellness heuristics:
 * - Eastbound: advance bedtime ~1 h/day pre-flight (up to 3 days), morning bright light, ~1 day/zone recovery.
 * - Westbound: delay bedtime ~1 h/day pre-flight (up to 3 days), evening bright light, ~0.5-0.75 day/zone recovery.
 * - Caffeine cutoff: ~8 hours before target bedtime.
 */
export function generateRecoveryPlan(
  input: PlannerInput,
  options?: { isDemo?: boolean; demoKey?: 'fra-bkk' | 'tbs-jfk' }
): RecoveryPlan {
  const origin = getCityById(input.originId) as City;
  const destination = getCityById(input.destinationId) as City;

  const { shiftHours, originOffsetMinutes, destOffsetMinutes } = computeTimeShiftHours(
    origin.timeZone,
    destination.timeZone,
    input.departureDate
  );

  const direction = getDirection(shiftHours);
  const severity = getSeverity(shiftHours);
  const absZones = Math.abs(shiftHours);

  const recoveryDays =
    direction === 'same'
      ? 0
      : direction === 'eastbound'
        ? Math.max(1, Math.round(absZones * 1.0))
        : Math.max(1, Math.round(absZones * 0.65));

  const postDays = Math.max(5, Math.min(8, recoveryDays || 5));
  const flightDurationMinutes = computeFlightDurationMinutes(input) ?? 0;

  const usualBedMin = parseHHmmToMinutes(input.usualBedtime);
  const usualWakeMin = parseHHmmToMinutes(input.usualWakeTime);
  const sleepDuration = (usualWakeMin - usualBedMin + 1440) % 1440 || 480;

  const depMin = parseHHmmToMinutes(input.departureTime);
  const arrMin = parseHHmmToMinutes(input.arrivalTime);

  const maxPreShiftMin = input.preFlightAdjustment
    ? Math.min(180, Math.round(absZones * 60))
    : 0;

  const days: PlanDay[] = [];

  for (let offset = -3; offset <= postDays; offset++) {
    const isFlightDay = offset === 0;
    const isToday = offset === -1;
    const dateStr = addDaysToDateStr(input.departureDate, offset);

    // Determine target bedtime (minutes in 0..1440) in local day context
    let targetBedMin = usualBedMin;
    let lightStart = usualWakeMin + 30;
    let lightLength = 180; // visual bar span (3h)
    let lightInstructionKey: PlanDay['lightInstructionKey'] = 'steadyLight';

    if (direction === 'eastbound') {
      lightInstructionKey = 'morningLight';
      if (offset < 0) {
        // Pre-flight: advance 1h/day (Day -3: 0h, Day -2: -1h, Day -1: -2h up to maxPreShiftMin)
        const preIndex = offset + 3; // 0, 1, 2
        const advanceMin = input.preFlightAdjustment
          ? Math.min(maxPreShiftMin, preIndex * 60)
          : 0;
        targetBedMin = (usualBedMin - advanceMin + 1440) % 1440;
      } else if (offset === 0) {
        // Flight day: bridged between origin pre-flight and destination target
        const advanceMin = input.preFlightAdjustment ? Math.min(maxPreShiftMin, 120) : 0;
        targetBedMin = (usualBedMin - advanceMin + 1440) % 1440;
      } else {
        // Post-arrival in destination local time:
        // Body clock starts slightly later than usual destination bedtime and advances ~45-60m/day
        const remainingAtArrival = Math.max(
          0,
          Math.round(absZones * 60) - (input.preFlightAdjustment ? Math.min(maxPreShiftMin, 120) : 0)
        );
        const startDelay = Math.min(120, Math.round(remainingAtArrival * 0.45));
        const dailyStep = Math.round(startDelay / Math.max(1, Math.min(4, recoveryDays)));
        const currentDelay = Math.max(0, startDelay - (offset - 1) * dailyStep);
        targetBedMin = (usualBedMin + currentDelay) % 1440;
      }

      const targetWake = (targetBedMin + sleepDuration) % 1440;
      // Morning bright light: after wake-up (around 06:30–10:30 local)
      lightStart = offset <= 0 ? Math.max(330, Math.min(480, targetWake + 45)) : Math.max(390, Math.min(540, targetWake - 15));
      lightLength = 180;
    } else if (direction === 'westbound') {
      lightInstructionKey = 'eveningLight';
      if (offset < 0) {
        // Pre-flight: delay 1h/day (Day -3: 0, Day -2: +1h, Day -1: +2h)
        const preIndex = offset + 3;
        const delayMin = input.preFlightAdjustment
          ? Math.min(maxPreShiftMin, preIndex * 60)
          : 0;
        targetBedMin = (usualBedMin + delayMin) % 1440;
      } else if (offset === 0) {
        const delayMin = input.preFlightAdjustment ? Math.min(maxPreShiftMin, 120) : 0;
        targetBedMin = (usualBedMin + delayMin) % 1440;
      } else {
        // Post-arrival in destination local time:
        // Body clock feels sleepy early in destination evening; delay ~60m/day toward usualBedMin
        const earlyStart = Math.min(180, Math.round(absZones * 25));
        const dailyStep = Math.round(earlyStart / Math.max(1, Math.min(4, recoveryDays)));
        const remainingEarly = Math.max(0, earlyStart - (offset - 1) * dailyStep);
        targetBedMin = (usualBedMin - remainingEarly + 1440) % 1440;
      }

      // Evening bright light: late afternoon / early evening (around 16:30–19:30 local)
      lightStart = Math.max(960, Math.min(1140, (targetBedMin - 240 + 1440) % 1440));
      lightLength = 165;
    } else {
      lightInstructionKey = 'steadyLight';
      targetBedMin = usualBedMin;
      lightStart = (usualWakeMin + 30) % 1440;
      lightLength = 150;
    }

    const targetWakeMin = (targetBedMin + sleepDuration) % 1440;
    const sleepLabel = `${formatMinutesAsHHmm(targetBedMin)}–${formatMinutesAsHHmm(targetWakeMin)}`;

    // Build visual 24h sleep segment on the 00:00..24:00 bar
    let sleepSegments: TimeSegment[] = [];
    let flightSegments: TimeSegment[] = [];
    let flightLabel: string | null = null;

    if (isFlightDay) {
      // Map flight onto the 24h bar from departureTime to departure + duration (capped at 1440)
      const fStart = Math.max(0, Math.min(1380, depMin));
      const fEnd = Math.min(1440, fStart + Math.max(120, Math.min(flightDurationMinutes, 1440 - fStart)));
      // If flight leaves very late (e.g., > 21:00), or arrives next day, show clean block
      const effectiveEnd = fEnd - fStart < 150 ? Math.min(1440, fStart + 240) : fEnd;
      flightSegments = [{ startMin: fStart, endMin: effectiveEnd }];
      flightLabel = `${formatMinutesAsHHmm(depMin)} → ${formatMinutesAsHHmm(arrMin)}`;

      // Place in-flight sleep segment inside the flight pill if flight >= 4 hours
      if (flightDurationMinutes >= 240) {
        const sStart = Math.min(effectiveEnd - 90, fStart + Math.round((effectiveEnd - fStart) * 0.25));
        const sEnd = Math.min(effectiveEnd - 25, sStart + Math.round((effectiveEnd - fStart) * 0.58));
        if (sEnd > sStart + 30) {
          sleepSegments = [{ startMin: sStart, endMin: sEnd }];
        }
      } else {
        sleepSegments =
          targetBedMin >= 0 && targetBedMin < 720
            ? [{ startMin: targetBedMin, endMin: Math.min(1440, targetBedMin + sleepDuration) }]
            : [{ startMin: targetBedMin, endMin: 1440 }];
      }
    } else if (targetBedMin >= 0 && targetBedMin < 720) {
      // Post-midnight bedtime (e.g. 00:30–08:30)
      sleepSegments = [
        { startMin: targetBedMin, endMin: Math.min(1440, targetBedMin + sleepDuration) },
      ];
    } else if (offset < -1 && targetBedMin >= 22 * 60) {
      // Pre-flight early days (Day -3, Day -2): align left-side morning sleep completion (00:00..wake)
      sleepSegments = [{ startMin: 0, endMin: Math.max(60, targetWakeMin) }];
    } else {
      // Evening bedtime on Day -1 & Post-arrival: show evening onset on right side (bedtime..24:00)
      const visualStart = Math.min(targetBedMin, 23 * 60 + 15);
      sleepSegments = [{ startMin: visualStart, endMin: 1440 }];
    }

    // Ensure light doesn't collide awkwardly with flight block on flight day
    if (isFlightDay && flightSegments.length > 0) {
      const f = flightSegments[0];
      if (lightStart + lightLength > f.startMin && lightStart < f.endMin) {
        if (f.startMin >= 360) {
          lightStart = Math.max(180, f.startMin - lightLength - 90);
        } else {
          lightStart = Math.min(1260, f.endMin + 45);
        }
      }
    }

    const lightEnd = Math.min(1440, lightStart + lightLength);
    const lightSegments: TimeSegment[] = [{ startMin: lightStart, endMin: lightEnd }];
    const actionLightEnd = (lightStart + 45) % 1440;
    const lightLabel = `${formatMinutesAsHHmm(lightStart)}–${formatMinutesAsHHmm(actionLightEnd)}`;

    // Caffeine cutoff ~8 hours before target bedtime
    let caffeineCutoffMin: number | null = null;
    let caffeineLabel: string | null = null;
    let caffeineTimeFormatted: string | null = null;

    if (input.includeCaffeine) {
      const rawCutoff = (targetBedMin - 8 * 60 + 1440) % 1440;
      caffeineCutoffMin = Math.max(540, Math.min(1140, rawCutoff));
      // On flight day, keep cutoff before or early in flight
      if (isFlightDay && flightSegments.length > 0 && caffeineCutoffMin > flightSegments[0].startMin) {
        caffeineCutoffMin = Math.max(480, flightSegments[0].startMin - 90);
      }
      caffeineTimeFormatted = formatMinutesAsHHmm(caffeineCutoffMin);
      caffeineLabel = `Before ${caffeineTimeFormatted}`;
    }

    days.push({
      id: `day-${offset}`,
      dayOffset: offset,
      dateStr,
      isFlightDay,
      isToday,
      sleepSegments,
      sleepLabel,
      lightSegments,
      lightLabel,
      lightInstructionKey,
      lightStartFormatted: formatMinutesAsHHmm(lightStart),
      caffeineCutoffMin,
      caffeineLabel,
      caffeineTimeFormatted,
      flightSegments,
      flightLabel,
      bedtimeFormatted: formatMinutesAsHHmm(targetBedMin),
    });
  }

  return {
    id: `plan-${Date.now()}`,
    isDemo: Boolean(options?.isDemo),
    demoKey: options?.demoKey,
    createdAt: new Date().toISOString(),
    input: { ...input },
    origin,
    destination,
    originUtcOffset: formatUtcOffset(originOffsetMinutes),
    destinationUtcOffset: formatUtcOffset(destOffsetMinutes),
    shiftHours,
    direction,
    severity,
    recoveryDays,
    flightDurationMinutes,
    days,
  };
}

function toIcsDateTime(dateStr: string, timeMin: number): string {
  const cleanDate = dateStr.replace(/-/g, '');
  const hhmm = formatMinutesAsHHmm(timeMin).replace(':', '');
  return `${cleanDate}T${hhmm}00`;
}

/**
 * Generates an RFC 5545 .ics calendar file containing Sleep, Light, Caffeine cutoff,
 * and Flight events for the entire recovery plan.
 */
export function buildPlanIcs(plan: RecoveryPlan): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Earth Voyage Hub//Dawn Shift Jetlag Planner//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:Dawn Shift: ${plan.origin.code} to ${plan.destination.code}`,
  ];

  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

  for (const day of plan.days) {
    const tzId = day.dayOffset <= 0 ? plan.origin.timeZone : plan.destination.timeZone;
    const dayTag =
      day.dayOffset === 0
        ? 'Flight Day'
        : day.dayOffset > 0
          ? `Day +${day.dayOffset}`
          : `Day ${day.dayOffset}`;

    // Light exposure event (45 min core cue)
    const lightStart = day.lightSegments[0]?.startMin ?? 420;
    const lightEnd = (lightStart + 45) % 1440;
    const lightEndDate = lightEnd < lightStart ? addDaysToDateStr(day.dateStr, 1) : day.dateStr;

    lines.push(
      'BEGIN:VEVENT',
      `UID:${plan.id}-${day.id}-light@dawnshift.app`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=${tzId}:${toIcsDateTime(day.dateStr, lightStart)}`,
      `DTEND;TZID=${tzId}:${toIcsDateTime(lightEndDate, lightEnd)}`,
      `SUMMARY:${dayTag}: Bright ${day.lightInstructionKey === 'eveningLight' ? 'evening' : 'morning'} light`,
      `DESCRIPTION:Step into outdoor daylight for 45 minutes (${plan.origin.code} -> ${plan.destination.code}). General wellness guidance, not medical advice.`,
      'END:VEVENT'
    );

    // Caffeine cutoff reminder
    if (day.caffeineCutoffMin !== null) {
      const cStart = day.caffeineCutoffMin;
      const cEnd = (cStart + 15) % 1440;
      lines.push(
        'BEGIN:VEVENT',
        `UID:${plan.id}-${day.id}-caffeine@dawnshift.app`,
        `DTSTAMP:${stamp}`,
        `DTSTART;TZID=${tzId}:${toIcsDateTime(day.dateStr, cStart)}`,
        `DTEND;TZID=${tzId}:${toIcsDateTime(day.dateStr, cEnd)}`,
        `SUMMARY:${dayTag}: Caffeine cutoff`,
        'DESCRIPTION:Switch to decaf or water about 8 hours before target bedtime.',
        'END:VEVENT'
      );
    }

    // Sleep window event
    const bedMin = parseHHmmToMinutes(day.bedtimeFormatted);
    const wakeParts = day.sleepLabel.split('–');
    const wakeMin = parseHHmmToMinutes(wakeParts[1] || '07:00');
    const wakeDate = wakeMin <= bedMin ? addDaysToDateStr(day.dateStr, 1) : day.dateStr;

    lines.push(
      'BEGIN:VEVENT',
      `UID:${plan.id}-${day.id}-sleep@dawnshift.app`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=${tzId}:${toIcsDateTime(day.dateStr, bedMin)}`,
      `DTEND;TZID=${tzId}:${toIcsDateTime(wakeDate, wakeMin)}`,
      `SUMMARY:${dayTag}: Target sleep window`,
      'DESCRIPTION:Wind down and protect this rest window to ease your circadian shift.',
      'END:VEVENT'
    );
  }

  // Flight block
  lines.push(
    'BEGIN:VEVENT',
    `UID:${plan.id}-flight@dawnshift.app`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=${plan.origin.timeZone}:${toIcsDateTime(plan.input.departureDate, parseHHmmToMinutes(plan.input.departureTime))}`,
    `DTEND;TZID=${plan.destination.timeZone}:${toIcsDateTime(plan.input.arrivalDate, parseHHmmToMinutes(plan.input.arrivalTime))}`,
    `SUMMARY:Flight ${plan.origin.code} -> ${plan.destination.code}`,
    `DESCRIPTION:Duration ${formatDurationMinutes(plan.flightDurationMinutes)}.`,
    'END:VEVENT'
  );

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
