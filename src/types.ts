export type Language = 'en' | 'ka';

export type Screen = 'main' | 'wizard' | 'loading' | 'results' | 'empty' | 'error';

export type WizardStep = 1 | 2 | 3;

export type Severity = 'light' | 'moderate' | 'high';

export type Direction = 'eastbound' | 'westbound' | 'same';

export interface City {
  id: string;
  code: string;
  name: string;
  nameKa: string;
  country: string;
  countryKa: string;
  timeZone: string;
  lat: number;
  lng: number;
}

export interface PlannerInput {
  originId: string;
  destinationId: string;
  departureDate: string; // YYYY-MM-DD
  departureTime: string; // HH:mm
  arrivalDate: string; // YYYY-MM-DD
  arrivalTime: string; // HH:mm
  usualBedtime: string; // HH:mm
  usualWakeTime: string; // HH:mm
  includeCaffeine: boolean;
  preFlightAdjustment: boolean;
}

export interface TimeSegment {
  startMin: number; // 0..1440
  endMin: number; // 0..1440
}

export interface PlanDay {
  id: string;
  dayOffset: number; // -3, -2, -1, 0 (flight), 1..N
  dateStr: string; // YYYY-MM-DD in local context
  isFlightDay: boolean;
  isToday: boolean;
  sleepSegments: TimeSegment[];
  sleepLabel: string; // e.g. "21:00–05:00"
  lightSegments: TimeSegment[];
  lightLabel: string; // e.g. "06:30–07:15"
  lightInstructionKey: 'morningLight' | 'eveningLight' | 'steadyLight';
  lightStartFormatted: string;
  caffeineCutoffMin: number | null;
  caffeineLabel: string | null; // e.g. "Before 13:00"
  caffeineTimeFormatted: string | null;
  flightSegments: TimeSegment[];
  flightLabel: string | null;
  bedtimeFormatted: string;
}

export interface RecoveryPlan {
  id: string;
  isDemo: boolean;
  demoKey?: 'fra-bkk' | 'tbs-jfk';
  createdAt: string;
  input: PlannerInput;
  origin: City;
  destination: City;
  originUtcOffset: string;
  destinationUtcOffset: string;
  shiftHours: number; // signed, e.g. +5 or -8
  direction: Direction;
  severity: Severity;
  recoveryDays: number;
  flightDurationMinutes: number;
  days: PlanDay[];
}

export type ErrorFocus = 'route' | 'flight' | 'habits' | 'storage';

export interface AppErrorInfo {
  focus: ErrorFocus;
  message?: string;
}

export interface ToastMessage {
  id: string;
  tone: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
