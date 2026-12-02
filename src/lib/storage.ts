import { RecoveryPlan } from '../types';

const STORAGE_KEY = 'dawn_shift_saved_plan_v1';

export interface StorageResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export function savePlanToStorage(plan: RecoveryPlan): StorageResult<void> {
  try {
    const serialized = JSON.stringify(plan);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to save plan to browser storage.',
    };
  }
}

export function loadPlanFromStorage(): StorageResult<RecoveryPlan | null> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ok: true, data: null };
    const parsed = JSON.parse(raw) as RecoveryPlan;
    if (!parsed || !parsed.origin || !parsed.destination || !Array.isArray(parsed.days)) {
      return { ok: true, data: null };
    }
    return { ok: true, data: parsed };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to read saved plan.',
    };
  }
}

export function clearPlanFromStorage(): StorageResult<void> {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to clear saved plan.',
    };
  }
}
