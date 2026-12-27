import type { LangCode } from '../types/shell';

export type TTSStatus = 'idle' | 'speaking' | 'stopped' | 'unavailable' | 'no-voice' | 'error';

export interface TTSSpeakOptions {
  id: string;
  textParts: string[];
  lang: LangCode;
  onStateChange?: (activeId: string | null, status: TTSStatus) => void;
}

const ARABIC_VOICE_PRIORITY = ['ar-sa', 'ar-dz', 'ar-tn', 'ar-ma', 'ar-eg', 'ar-ae', 'ar-lb', 'ar-jo'];
const TOGGLE_DEBOUNCE_MS = 220;
const MAX_SEGMENT_CHARS = 140;

let activeRecipeId: string | null = null;
let activeSessionToken = 0;
let lastActionAt = 0;
let lastActionId: string | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;
let currentListener: ((activeId: string | null, status: TTSStatus) => void) | null = null;
let segmentQueue: string[] = [];
let segmentIndex = 0;
let watchdogTimer: number | null = null;

function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function clearWatchdog(): void {
  if (watchdogTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(watchdogTimer);
    watchdogTimer = null;
  }
}

function refreshVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  try {
    const list = window.speechSynthesis.getVoices();
    if (Array.isArray(list) && list.length > 0) {
      cachedVoices = list;
    }
  } catch {
    // ignore browser quirks
  }
  return cachedVoices;
}

function attachVoicesChangedListener(): void {
  if (!isSpeechSupported() || voicesListenerAttached) return;
  try {
    const synth = window.speechSynthesis;
    const handler = () => {
      refreshVoices();
    };
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', handler);
    } else {
      synth.onvoiceschanged = handler;
    }
    voicesListenerAttached = true;
  } catch {
    // ignore
  }
}

const normalizeLang = (tag: string): string => tag.toLowerCase().replace(/_/g, '-');

function pickVoiceForLang(
  lang: LangCode,
  voices: SpeechSynthesisVoice[]
): { voice: SpeechSynthesisVoice | null; bcp47: string; missingArabicVoice: boolean } {
  const targetBcp47 = lang === 'fr' ? 'fr-FR' : lang === 'ar' ? 'ar-SA' : 'en-US';

  // If browser has not enumerated voices yet (common on mobile Safari / Android Chrome / first click),
  // keep voice=null and explicitly pass bcp47 ('ar-SA') synchronously inside the click gesture
  // so OS-level TTS still speaks Arabic instead of aborting or silently falling back to FR/EN.
  if (voices.length === 0) {
    return { voice: null, bcp47: targetBcp47, missingArabicVoice: false };
  }

  if (lang === 'ar') {
    const arabicVoices = voices.filter((v) => normalizeLang(v.lang).startsWith('ar'));
    if (arabicVoices.length === 0) {
      // Voices are loaded and explicitly contain zero Arabic voices — refuse silent FR/EN fallback.
      return { voice: null, bcp47: 'ar-SA', missingArabicVoice: true };
    }
    for (const pref of ARABIC_VOICE_PRIORITY) {
      const exact = arabicVoices.find((v) => normalizeLang(v.lang) === pref);
      if (exact) return { voice: exact, bcp47: normalizeLang(exact.lang), missingArabicVoice: false };
    }
    const chosen = arabicVoices[0];
    return { voice: chosen, bcp47: normalizeLang(chosen.lang || 'ar-SA'), missingArabicVoice: false };
  }

  const prefix = lang === 'fr' ? 'fr' : 'en';
  const matched =
    voices.find((v) => normalizeLang(v.lang) === targetBcp47.toLowerCase()) ??
    voices.find((v) => normalizeLang(v.lang).startsWith(`${prefix}-`)) ??
    voices.find((v) => normalizeLang(v.lang).startsWith(prefix)) ??
    null;

  return {
    voice: matched,
    bcp47: matched ? normalizeLang(matched.lang) : targetBcp47,
    missingArabicVoice: false,
  };
}

function sanitizeSpeechText(raw: string): string {
  return raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/[*_`#~|]+/g, ' ')
    .replace(/\p{Extended_Pictographic}/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Splits long text into short natural segments so Web Speech API does not
 * silently stall or truncate (especially noticeable in Arabic RTL on Chromium/Safari).
 */
function splitIntoSegments(parts: string[]): string[] {
  const output: string[] = [];
  for (const rawPart of parts) {
    const clean = sanitizeSpeechText(rawPart);
    if (!clean) continue;

    // Split on sentence punctuation (Latin and Arabic)
    const sentences = clean.split(/(?<=[.!?؟؛।])\s+/u);
    for (const sentence of sentences) {
      const s = sentence.trim();
      if (!s) continue;
      if (s.length <= MAX_SEGMENT_CHARS) {
        output.push(s);
        continue;
      }

      // Further split long sentences on commas/colons or word boundaries
      const clauses = s.split(/(?<=[,،:])\s+/u);
      let buffer = '';
      for (const clause of clauses) {
        const candidate = buffer ? `${buffer} ${clause}` : clause;
        if (candidate.length <= MAX_SEGMENT_CHARS) {
          buffer = candidate;
        } else {
          if (buffer) output.push(buffer);
          if (clause.length <= MAX_SEGMENT_CHARS) {
            buffer = clause;
          } else {
            const words = clause.split(' ');
            let line = '';
            for (const w of words) {
              const next = line ? `${line} ${w}` : w;
              if (next.length > MAX_SEGMENT_CHARS && line) {
                output.push(line);
                line = w;
              } else {
                line = next;
              }
            }
            buffer = line;
          }
        }
      }
      if (buffer) output.push(buffer);
    }
  }
  return output;
}

function notifyListener(
  listener: ((activeId: string | null, status: TTSStatus) => void) | null,
  id: string | null,
  status: TTSStatus
): void {
  if (listener) {
    try {
      listener(id, status);
    } catch {
      // ignore subscriber errors
    }
  }
}

export function getActiveTTSId(): string | null {
  return activeRecipeId;
}

/**
 * Immediately stops any active speech synthesis, advances the session token
 * so late onend/onerror callbacks from cancelled utterances are ignored,
 * and resets visual state cleanly.
 */
export function stopSpeech(notify = true): void {
  activeSessionToken += 1;
  clearWatchdog();
  segmentQueue = [];
  segmentIndex = 0;

  const prevListener = currentListener;
  activeRecipeId = null;

  if (isSpeechSupported()) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore
    }
  }

  if (notify) {
    notifyListener(prevListener, null, 'stopped');
  }
}

/**
 * Strict synchronous-activation toggle TTS controller:
 * - Second click on the currently active recipeId ALWAYS stops and resets WITHOUT restarting.
 * - Click on a different recipeId cancels current playback, then starts the new one.
 * - Calls `speechSynthesis.speak()` synchronously inside the user gesture (no `await` before speak)
 *   so Arabic « استماع » works reliably on iOS Safari, Android Chrome, and Desktop Edge/Chrome.
 * - Never silently falls back to FR/EN when loaded voices contain no `ar-*` voice.
 */
export function toggleRecipeSpeech(options: TTSSpeakOptions): Promise<TTSStatus> {
  const { id, textParts, lang, onStateChange } = options;
  const now = Date.now();

  if (lastActionId === id && now - lastActionAt < TOGGLE_DEBOUNCE_MS) {
    return Promise.resolve(activeRecipeId === id ? 'speaking' : 'idle');
  }
  lastActionId = id;
  lastActionAt = now;

  if (!isSpeechSupported()) {
    stopSpeech(false);
    currentListener = onStateChange ?? null;
    notifyListener(currentListener, null, 'unavailable');
    return Promise.resolve('unavailable');
  }

  // STRICT TOGGLE STOP: clicking the currently active recipe stops immediately and never restarts
  if (activeRecipeId === id) {
    currentListener = onStateChange ?? currentListener;
    stopSpeech(true);
    return Promise.resolve('stopped');
  }

  // Cancel any other active reading before starting the new recipe
  const hadOtherActive = activeRecipeId !== null;
  stopSpeech(false);
  if (hadOtherActive && currentListener && currentListener !== onStateChange) {
    notifyListener(currentListener, null, 'idle');
  }

  const sessionToken = activeSessionToken;
  currentListener = onStateChange ?? null;

  attachVoicesChangedListener();
  const voices = refreshVoices();
  const { voice, bcp47, missingArabicVoice } = pickVoiceForLang(lang, voices);

  if (missingArabicVoice) {
    activeRecipeId = null;
    notifyListener(currentListener, null, 'no-voice');
    return Promise.resolve('no-voice');
  }

  const segments = splitIntoSegments(textParts);
  if (segments.length === 0) {
    activeRecipeId = null;
    notifyListener(currentListener, null, 'idle');
    return Promise.resolve('idle');
  }

  activeRecipeId = id;
  segmentQueue = segments;
  segmentIndex = 0;
  notifyListener(currentListener, id, 'speaking');

  const speakNext = (): void => {
    if (sessionToken !== activeSessionToken) return;
    if (segmentIndex >= segmentQueue.length) {
      clearWatchdog();
      activeRecipeId = null;
      notifyListener(currentListener, null, 'idle');
      return;
    }

    const segmentText = segmentQueue[segmentIndex];
    segmentIndex += 1;

    let utterance: SpeechSynthesisUtterance;
    try {
      utterance = new SpeechSynthesisUtterance(segmentText);
    } catch {
      clearWatchdog();
      activeRecipeId = null;
      notifyListener(currentListener, null, 'error');
      return;
    }

    utterance.lang = bcp47;
    if (voice) {
      utterance.voice = voice;
    }
    utterance.rate = lang === 'ar' ? 0.96 : 1;

    const resetWatchdog = () => {
      clearWatchdog();
      const timeoutMs = Math.max(12_000, segmentText.length * 180);
      watchdogTimer = window.setTimeout(() => {
        if (sessionToken !== activeSessionToken) return;
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
        speakNext();
      }, timeoutMs);
    };

    utterance.onboundary = () => {
      if (sessionToken !== activeSessionToken) return;
      resetWatchdog();
    };

    utterance.onend = () => {
      if (sessionToken !== activeSessionToken) return;
      clearWatchdog();
      speakNext();
    };

    utterance.onerror = (event) => {
      if (sessionToken !== activeSessionToken) return;
      clearWatchdog();
      const errType = (event as SpeechSynthesisErrorEvent | undefined)?.error ?? '';
      if (errType === 'interrupted' || errType === 'canceled') {
        activeRecipeId = null;
        notifyListener(currentListener, null, 'stopped');
        return;
      }
      if (errType === 'language-unavailable' || errType === 'voice-unavailable') {
        activeRecipeId = null;
        notifyListener(currentListener, null, 'no-voice');
        return;
      }
      activeRecipeId = null;
      notifyListener(currentListener, null, 'error');
    };

    try {
      resetWatchdog();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.speak(utterance);
    } catch {
      clearWatchdog();
      activeRecipeId = null;
      notifyListener(currentListener, null, 'error');
    }
  };

  speakNext();
  return Promise.resolve('speaking');
}

// Pre-attach listener when loaded in browser so Arabic voices are ready promptly
if (typeof window !== 'undefined') {
  attachVoicesChangedListener();
  refreshVoices();
  window.addEventListener('pagehide', () => stopSpeech(false));
}
