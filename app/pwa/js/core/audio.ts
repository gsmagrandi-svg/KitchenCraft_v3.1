import type { KCAudioAPI, SoundKey } from '../types/shell';
import { KC_KEYS, kcStore } from './storage';

/**
 * Locked external audio filenames in assets/sounds/ (exact casing preserved).
 * Resolved relative to Vite's BASE_URL so playback works cleanly under any subpath in FR/AR/EN.
 */
const SOUND_FILENAMES: Record<SoundKey, string> = {
  prep: 'prep.mp3',
  oven: 'oven.mp3',
  done: 'done.mp3',
  timerStart: 'Minuterie.mp3',
  timerStop: 'Stop_chrono.mp3',
  timerReset: 'Reinitialiser_Miniteur.mp3',
  timerDone: 'Minuterie_finale.mp3',
};

function resolveSoundUrl(filename: string): string {
  const relPath = `assets/sounds/${filename}`;
  if (typeof window === 'undefined') {
    return `./${relPath}`;
  }
  try {
    const rawBase =
      (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || './';
    const baseHref = new URL(rawBase, window.location.href).toString();
    const normalizedBase = baseHref.endsWith('/') ? baseHref : `${baseHref}/`;
    return new URL(relPath, normalizedBase).toString();
  } catch {
    return `./${relPath}`;
  }
}

export const SOUND_FILES: Record<SoundKey, string> = {
  prep: `./assets/sounds/${SOUND_FILENAMES.prep}`,
  oven: `./assets/sounds/${SOUND_FILENAMES.oven}`,
  done: `./assets/sounds/${SOUND_FILENAMES.done}`,
  timerStart: `./assets/sounds/${SOUND_FILENAMES.timerStart}`,
  timerStop: `./assets/sounds/${SOUND_FILENAMES.timerStop}`,
  timerReset: `./assets/sounds/${SOUND_FILENAMES.timerReset}`,
  timerDone: `./assets/sounds/${SOUND_FILENAMES.timerDone}`,
};

const audioElements = new Map<SoundKey, HTMLAudioElement>();
let activeAudioEl: HTMLAudioElement | null = null;
let audioUnlocked = false;
let unlockListenersAttached = false;

export function isSoundEnabled(): boolean {
  const raw = kcStore.get(KC_KEYS.SOUND_ENABLED);
  if (raw === null) return true;
  return raw === 'true';
}

export function setSoundEnabled(enabled: boolean): void {
  kcStore.set(KC_KEYS.SOUND_ENABLED, enabled ? 'true' : 'false');
}

function getOrCreateAudio(sound: SoundKey): HTMLAudioElement {
  const existing = audioElements.get(sound);
  if (existing) {
    return existing;
  }
  const src = resolveSoundUrl(SOUND_FILENAMES[sound]);
  const el = new Audio();
  el.src = src;
  el.preload = 'auto';
  el.volume = 0.7;
  el.setAttribute('playsinline', 'true');
  audioElements.set(sound, el);
  return el;
}

/**
 * Unlocks Web/HTML5 Audio on first user interaction (iOS Safari, Android Chrome, Desktop autoplay rules).
 */
export function unlockAudioEngine(): void {
  if (audioUnlocked || typeof window === 'undefined' || typeof Audio === 'undefined') return;
  audioUnlocked = true;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {
          // ignore
        });
      }
      void ctx.close?.().catch(() => {
        // ignore
      });
    }
  } catch {
    // ignore
  }
}

function attachUnlockListeners(): void {
  if (unlockListenersAttached || typeof window === 'undefined') return;
  unlockListenersAttached = true;
  const onGesture = () => {
    unlockAudioEngine();
    window.removeEventListener('pointerdown', onGesture);
    window.removeEventListener('touchstart', onGesture);
    window.removeEventListener('keydown', onGesture);
  };
  window.addEventListener('pointerdown', onGesture, { passive: true, once: true });
  window.addEventListener('touchstart', onGesture, { passive: true, once: true });
  window.addEventListener('keydown', onGesture, { passive: true, once: true });
}

/**
 * Stops any currently playing sound effect so cues never overlap.
 */
export function stopActiveSound(): void {
  if (!activeAudioEl) return;
  try {
    activeAudioEl.pause();
    activeAudioEl.currentTime = 0;
  } catch {
    // ignore media reset errors
  }
  activeAudioEl = null;
}

export async function playSound(sound: SoundKey): Promise<boolean> {
  // Always cut any previous cue before playing a new one
  stopActiveSound();

  if (!isSoundEnabled() || typeof window === 'undefined' || typeof Audio === 'undefined') {
    return false;
  }

  unlockAudioEngine();

  try {
    const audio = getOrCreateAudio(sound);
    const resolvedSrc = resolveSoundUrl(SOUND_FILENAMES[sound]);
    if (audio.src !== resolvedSrc) {
      audio.src = resolvedSrc;
    }
    audio.volume = 0.7;
    try {
      audio.currentTime = 0;
    } catch {
      // ignore if metadata not yet loaded
    }

    activeAudioEl = audio;

    return await new Promise<boolean>((resolve) => {
      let settled = false;
      const done = (ok: boolean) => {
        if (settled) return;
        settled = true;
        resolve(ok);
      };

      const onEnded = () => {
        if (activeAudioEl === audio) activeAudioEl = null;
      };

      const onError = () => {
        if (activeAudioEl === audio) activeAudioEl = null;
        // Recreate cleanly on next attempt instead of permanently blacklisting
        audioElements.delete(sound);
        done(false);
      };

      audio.addEventListener('ended', onEnded, { once: true });
      audio.addEventListener('error', onError, { once: true });

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            done(true);
          })
          .catch(() => {
            if (activeAudioEl === audio) activeAudioEl = null;
            done(false);
          });
      } else {
        done(true);
      }
    });
  } catch {
    activeAudioEl = null;
    return false;
  }
}

export function attachKCAudioToWindow(): void {
  if (typeof window === 'undefined') return;
  attachUnlockListeners();
  const api: KCAudioAPI = {
    play: playSound,
    isEnabled: isSoundEnabled,
    setEnabled: setSoundEnabled,
    files: SOUND_FILES,
  };
  window.KCAudio = api;
}

if (typeof window !== 'undefined') {
  attachUnlockListeners();
}
