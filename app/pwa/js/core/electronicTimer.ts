import { playSound } from './audio';
import { kcStore } from './storage';

export const ELECTRONIC_TIMER_STORAGE_KEY = 'kc_electronic_timer';

export interface ElectronicTimerSnapshot {
  /** Configured total duration in whole seconds (used by Reset) */
  configuredSec: number;
  /** Remaining duration in milliseconds */
  remainingMs: number;
  /** True while actively counting down */
  running: boolean;
  /** Target wall-clock timestamp when running (Date.now() basis) */
  endTime: number | null;
  /** True once countdown naturally reached zero */
  finished: boolean;
}

const DEFAULT_DURATION_SEC = 5 * 60; // 00:05:00
const MAX_DURATION_SEC = 99 * 3600 + 59 * 60 + 59; // 99:59:59
const TICK_MS = 250;

type Listener = (snap: ElectronicTimerSnapshot) => void;

const listeners = new Set<Listener>();
let intervalId: number | null = null;
let initialized = false;

let state: ElectronicTimerSnapshot = {
  configuredSec: DEFAULT_DURATION_SEC,
  remainingMs: DEFAULT_DURATION_SEC * 1000,
  running: false,
  endTime: null,
  finished: false,
};

function clampDurationSec(totalSec: number): number {
  if (!Number.isFinite(totalSec)) return 0;
  return Math.min(MAX_DURATION_SEC, Math.max(0, Math.floor(totalSec)));
}

export function splitHMS(remainingMs: number): { hours: number; minutes: number; seconds: number } {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const hours = Math.min(99, Math.floor(totalSec / 3600));
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { hours, minutes, seconds };
}

export function joinHMS(hours: number, minutes: number, seconds: number): number {
  const h = Math.min(99, Math.max(0, Math.floor(Number.isFinite(hours) ? hours : 0)));
  const m = Math.min(59, Math.max(0, Math.floor(Number.isFinite(minutes) ? minutes : 0)));
  const s = Math.min(59, Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0)));
  return clampDurationSec(h * 3600 + m * 60 + s);
}

function persistState(): void {
  try {
    kcStore.set(ELECTRONIC_TIMER_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota quirks
  }
}

function notify(): void {
  const copy: ElectronicTimerSnapshot = { ...state };
  listeners.forEach((fn) => {
    try {
      fn(copy);
    } catch {
      // ignore subscriber errors
    }
  });
}

function clearTicker(): void {
  if (intervalId !== null && typeof window !== 'undefined') {
    window.clearInterval(intervalId);
    intervalId = null;
  }
}

function handleTick(): void {
  if (!state.running || state.endTime === null) {
    clearTicker();
    return;
  }

  const nextRemaining = Math.max(0, state.endTime - Date.now());
  if (nextRemaining <= 0) {
    clearTicker();
    state = {
      ...state,
      remainingMs: 0,
      running: false,
      endTime: null,
      finished: true,
    };
    persistState();
    notify();
    // Play final alert strictly once (playSound cancels any previous audio first)
    void playSound('timerDone');
    return;
  }

  const prevWholeSec = Math.ceil(state.remainingMs / 1000);
  const nextWholeSec = Math.ceil(nextRemaining / 1000);
  state = { ...state, remainingMs: nextRemaining };
  if (nextWholeSec !== prevWholeSec) {
    notify();
  }
}

function ensureTicker(): void {
  if (typeof window === 'undefined' || intervalId !== null) return;
  intervalId = window.setInterval(handleTick, TICK_MS);
}

function initFromStorage(): void {
  if (initialized) return;
  initialized = true;

  const raw = kcStore.get(ELECTRONIC_TIMER_STORAGE_KEY);
  if (!raw) return;

  try {
    const parsed = JSON.parse(raw) as Partial<ElectronicTimerSnapshot>;
    const configuredSec = clampDurationSec(
      typeof parsed.configuredSec === 'number' ? parsed.configuredSec : DEFAULT_DURATION_SEC
    );
    const running = Boolean(parsed.running);
    const endTime = typeof parsed.endTime === 'number' ? parsed.endTime : null;

    if (running && endTime !== null) {
      const remainingMs = Math.max(0, endTime - Date.now());
      if (remainingMs > 0) {
        state = {
          configuredSec,
          remainingMs,
          running: true,
          endTime,
          finished: false,
        };
        ensureTicker();
        return;
      }
      state = {
        configuredSec,
        remainingMs: 0,
        running: false,
        endTime: null,
        finished: true,
      };
      persistState();
      return;
    }

    const remainingMs =
      typeof parsed.remainingMs === 'number' && Number.isFinite(parsed.remainingMs)
        ? Math.max(0, Math.min(MAX_DURATION_SEC * 1000, parsed.remainingMs))
        : configuredSec * 1000;

    state = {
      configuredSec,
      remainingMs,
      running: false,
      endTime: null,
      finished: Boolean(parsed.finished),
    };
  } catch {
    // keep default state
  }
}

export function getElectronicTimerSnapshot(): ElectronicTimerSnapshot {
  initFromStorage();
  if (state.running && state.endTime !== null) {
    return {
      ...state,
      remainingMs: Math.max(0, state.endTime - Date.now()),
    };
  }
  return { ...state };
}

export function subscribeElectronicTimer(listener: Listener): () => void {
  initFromStorage();
  listeners.add(listener);
  listener(getElectronicTimerSnapshot());
  return () => {
    listeners.delete(listener);
  };
}

export function setElectronicTimerDuration(hours: number, minutes: number, seconds: number): void {
  initFromStorage();
  clearTicker();
  const totalSec = joinHMS(hours, minutes, seconds);
  state = {
    configuredSec: totalSec,
    remainingMs: totalSec * 1000,
    running: false,
    endTime: null,
    finished: false,
  };
  persistState();
  notify();
}

export function startElectronicTimer(): void {
  initFromStorage();
  if (state.running) return;

  // If already at 00:00:00, restart from configured duration when > 0
  let baseMs = state.remainingMs;
  if (baseMs <= 0) {
    if (state.configuredSec <= 0) return;
    baseMs = state.configuredSec * 1000;
  }

  state = {
    ...state,
    remainingMs: baseMs,
    running: true,
    endTime: Date.now() + baseMs,
    finished: false,
  };
  persistState();
  ensureTicker();
  notify();
  void playSound('timerStart');
}

export function stopElectronicTimer(): void {
  initFromStorage();
  const currentRemaining =
    state.running && state.endTime !== null
      ? Math.max(0, state.endTime - Date.now())
      : state.remainingMs;
  clearTicker();
  state = {
    ...state,
    remainingMs: currentRemaining,
    running: false,
    endTime: null,
  };
  persistState();
  notify();
  void playSound('timerReset');
}

export function resetElectronicTimer(): void {
  initFromStorage();
  clearTicker();
  state = {
    ...state,
    remainingMs: state.configuredSec * 1000,
    running: false,
    endTime: null,
    finished: false,
  };
  persistState();
  notify();
  void playSound('timerReset');
}
