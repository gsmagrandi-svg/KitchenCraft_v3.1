import { ChevronLeft, ChevronRight, Mic, MicOff, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { LangCode } from '../types/shell';
import type { RecipeItem } from '../types/fridge';
import { STARTER_RECIPES } from '../data/tabAData';
import { formatNumber } from '../core/i18n';
import { stopSpeech, toggleRecipeSpeech, type TTSStatus } from '../core/tts';

interface HandsFreeModalProps {
  open: boolean;
  lang: LangCode;
  favorites: string[];
  initialRecipeId?: string | null;
  onClose: () => void;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((ev: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

interface HandsFreeCopy {
  title: string;
  subtitle: string;
  badge: string;
  listening: string;
  paused: string;
  unsupported: string;
  micDenied: string;
  startMic: string;
  stopMic: string;
  close: string;
  recipeLabel: string;
  stepOf: (cur: number, total: number) => string;
  commandsTitle: string;
  cmdNext: string;
  cmdPrev: string;
  cmdRepeat: string;
  lastHeard: string;
  readStep: string;
  stopRead: string;
  actionTriggered: string;
  favStar: string;
  noVoice: string;
}

const COPY: Record<LangCode, HandsFreeCopy> = {
  fr: {
    badge: 'Mains Libres',
    title: 'Navigation vocale en cuisine',
    subtitle: 'Pilotez vos étapes sans toucher l’écran. Prononcez une commande claire à tout moment.',
    listening: 'Écoute active — prêt pour vos commandes',
    paused: 'Micro en pause',
    unsupported: 'La reconnaissance vocale n’est pas disponible sur ce navigateur — utilisez les boutons tactiles ci-dessous.',
    micDenied: 'Accès au micro refusé — vous pouvez piloter les étapes avec les boutons ci-dessous.',
    startMic: 'Activer le micro',
    stopMic: 'Couper le micro',
    close: 'Fermer',
    recipeLabel: 'Recette active',
    stepOf: (cur, total) => `Étape ${formatNumber(cur, 'fr')} sur ${formatNumber(total, 'fr')}`,
    commandsTitle: 'Commandes vocales reconnues',
    cmdNext: 'Étape suivante',
    cmdPrev: 'Précédent',
    cmdRepeat: 'Répéter',
    lastHeard: 'Dernière commande détectée',
    readStep: 'Écouter',
    stopRead: 'Arrêter',
    actionTriggered: 'Commande exécutée',
    favStar: 'Favori',
    noVoice: 'Aucune voix française disponible sur cet appareil.',
  },
  ar: {
    badge: 'التحكم الصوتي',
    title: 'وضع الطهي بدون لمس',
    subtitle: 'تنقّل بين خطوات الوصفة بصوتك دون لمس الشاشة. انطق أحد الأوامر التالية في أي وقت.',
    listening: 'الاستماع نشط — جاهز لأوامرك الصوتية',
    paused: 'الميكروفون متوقف مؤقتاً',
    unsupported: 'ميزة التعرف على الصوت غير مدعومة في هذا المتصفح — يمكنك استخدام الأزرار بالأسفل.',
    micDenied: 'تم رفض الإذن للميكروفون — يمكنك التنقل بين الخطوات بالأزرار بالأسفل.',
    startMic: 'تفعيل الميكروفون',
    stopMic: 'إيقاف الميكروفون',
    close: 'إغلاق',
    recipeLabel: 'الوصفة الحالية',
    stepOf: (cur, total) => `الخطوة ${formatNumber(cur, 'ar')} من ${formatNumber(total, 'ar')}`,
    commandsTitle: 'الأوامر الصوتية المدعومة',
    cmdNext: 'الخطوة التالية',
    cmdPrev: 'السابق',
    cmdRepeat: 'إعادة',
    lastHeard: 'آخر أمر مسموع',
    readStep: 'استماع',
    stopRead: 'إيقاف',
    actionTriggered: 'تم تنفيذ الأمر',
    favStar: 'مفضلة',
    noVoice: 'لا يوجد صوت عربي على هذا الجهاز. في أندرويد ثبّت الصوت العربي من إعدادات «تحويل النص إلى كلام»، وفي ويندوز جرّب متصفح Edge ثم أعد المحاولة.',
  },
  en: {
    badge: 'Hands-Free',
    title: 'Voice kitchen navigation',
    subtitle: 'Move through recipe steps without touching the screen. Speak any command clearly.',
    listening: 'Listening actively — ready for voice commands',
    paused: 'Microphone paused',
    unsupported: 'Speech recognition is unavailable in this browser — use the tactile controls below.',
    micDenied: 'Microphone permission denied — you can step through recipes with the controls below.',
    startMic: 'Enable mic',
    stopMic: 'Mute mic',
    close: 'Close',
    recipeLabel: 'Active recipe',
    stepOf: (cur, total) => `Step ${formatNumber(cur, 'en')} of ${formatNumber(total, 'en')}`,
    commandsTitle: 'Recognized voice commands',
    cmdNext: 'Next step',
    cmdPrev: 'Previous',
    cmdRepeat: 'Repeat',
    lastHeard: 'Last detected command',
    readStep: 'Read',
    stopRead: 'Stop',
    actionTriggered: 'Command executed',
    favStar: 'Favorite',
    noVoice: 'No English voice available on this device.',
  },
};

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function HandsFreeModal({
  open,
  lang,
  favorites,
  initialRecipeId,
  onClose,
}: HandsFreeModalProps) {
  const c = COPY[lang];
  const isRtl = lang === 'ar';
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  // Put favorited recipes first so cooks reach them immediately
  const orderedRecipes = useMemo<RecipeItem[]>(() => {
    const favSet = new Set(favorites);
    return [...STARTER_RECIPES].sort((a, b) => Number(favSet.has(b.id)) - Number(favSet.has(a.id)));
  }, [favorites]);

  const [recipeId, setRecipeId] = useState<string>(() => initialRecipeId ?? orderedRecipes[0]?.id ?? '');
  const [stepIndex, setStepIndex] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [micSupported, setMicSupported] = useState(true);
  const [micError, setMicError] = useState<string | null>(null);
  const [lastTranscript, setLastTranscript] = useState<string | null>(null);
  const [lastAction, setLastAction] = useState<'next' | 'prev' | 'repeat' | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const shouldKeepListeningRef = useRef(false);
  const stepIndexRef = useRef(0);

  const activeRecipe = useMemo(
    () => orderedRecipes.find((r) => r.id === recipeId) ?? orderedRecipes[0],
    [orderedRecipes, recipeId]
  );

  const steps = activeRecipe?.steps[lang] ?? [];
  const safeStepIndex = steps.length > 0 ? Math.min(stepIndex, steps.length - 1) : 0;
  stepIndexRef.current = safeStepIndex;

  useEffect(() => {
    if (open && initialRecipeId) {
      setRecipeId(initialRecipeId);
      setStepIndex(0);
    }
  }, [open, initialRecipeId]);

  const stopRecognition = useCallback(() => {
    shouldKeepListeningRef.current = false;
    setIsListening(false);
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) {
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.abort();
      } catch {
        // ignore
      }
    }
  }, []);

  const speakStep = useCallback(
    (index: number) => {
      const text = steps[index];
      if (!text || !activeRecipe) return;
      setTtsNotice(null);
      void toggleRecipeSpeech({
        id: `hf-${activeRecipe.id}-${index}`,
        lang,
        textParts: [text],
        onStateChange: (_activeId, status: TTSStatus) => {
          setIsSpeaking(status === 'speaking');
          if (status === 'no-voice') {
            setTtsNotice(c.noVoice);
          }
        },
      });
    },
    [steps, activeRecipe, lang, c.noVoice]
  );

  const runCommand = useCallback(
    (cmd: 'next' | 'prev' | 'repeat') => {
      if (steps.length === 0) return;
      setLastAction(cmd);
      let nextIdx = stepIndexRef.current;
      if (cmd === 'next') {
        nextIdx = Math.min(steps.length - 1, stepIndexRef.current + 1);
      } else if (cmd === 'prev') {
        nextIdx = Math.max(0, stepIndexRef.current - 1);
      }
      setStepIndex(nextIdx);
      stopSpeech(false);
      const text = steps[nextIdx];
      if (text && activeRecipe) {
        void toggleRecipeSpeech({
          id: `hf-${activeRecipe.id}-${nextIdx}`,
          lang,
          textParts: [text],
          onStateChange: (_id, status: TTSStatus) => {
            setIsSpeaking(status === 'speaking');
            if (status === 'no-voice') {
              setTtsNotice(c.noVoice);
            }
          },
        });
      }
    },
    [steps, activeRecipe, lang, c.noVoice]
  );

  const matchVoiceCommand = useCallback((raw: string): 'next' | 'prev' | 'repeat' | null => {
    const q = raw.toLowerCase().trim();
    if (/(suivant|suivante|prochain|next|forward|التالي|التالية|بعده|بعد)/.test(q)) {
      return 'next';
    }
    if (/(précédent|precedent|précédente|retour|previous|prev|back|السابق|السابقة|رجوع)/.test(q)) {
      return 'prev';
    }
    if (/(répéter|repeter|répète|repete|encore|repeat|again|إعادة|اعادة|كرر|أعد|اعد)/.test(q)) {
      return 'repeat';
    }
    return null;
  }, []);

  const runCommandRef = useRef(runCommand);
  runCommandRef.current = runCommand;

  const startRecognition = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicSupported(false);
      setIsListening(false);
      return;
    }

    stopRecognition();
    setMicSupported(true);
    setMicError(null);
    shouldKeepListeningRef.current = true;

    try {
      const rec = new Ctor();
      rec.lang = lang === 'fr' ? 'fr-FR' : lang === 'ar' ? 'ar-SA' : 'en-US';
      rec.continuous = true;
      rec.interimResults = false;

      rec.onresult = (event) => {
        const lastIdx = event.results.length - 1;
        const result = event.results[lastIdx];
        if (!result || !result.isFinal) return;
        const transcript = result[0]?.transcript?.trim() ?? '';
        if (!transcript) return;
        setLastTranscript(transcript);
        const cmd = matchVoiceCommand(transcript);
        if (cmd) {
          runCommandRef.current(cmd);
        }
      };

      rec.onerror = (ev) => {
        const err = ev?.error ?? '';
        if (err === 'not-allowed' || err === 'service-not-allowed') {
          setMicError(c.micDenied);
          shouldKeepListeningRef.current = false;
          setIsListening(false);
        }
      };

      rec.onend = () => {
        if (shouldKeepListeningRef.current && recognitionRef.current === rec) {
          try {
            rec.start();
          } catch {
            setIsListening(false);
          }
        } else {
          setIsListening(false);
        }
      };

      recognitionRef.current = rec;
      rec.start();
      setIsListening(true);
    } catch {
      setMicError(c.micDenied);
      setIsListening(false);
    }
  }, [lang, stopRecognition, matchVoiceCommand, c.micDenied]);

  useEffect(() => {
    if (!open) {
      stopRecognition();
      stopSpeech(false);
      setIsSpeaking(false);
      setLastAction(null);
      setTtsNotice(null);
      return;
    }

    startRecognition();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      stopRecognition();
      stopSpeech(false);
    };
  }, [open, startRecognition, stopRecognition, onClose]);

  if (!open) return null;

  const currentStepText = steps[safeStepIndex] ?? '';

  return (
    <div
      className="kc-no-print fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(28, 22, 20, 0.56)', backdropFilter: 'blur(4px)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="kc-handsfree-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="kc-craft-frame max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl">
        {/* Torn-paper header strip */}
        <div className="kc-craft-header-strip flex items-start justify-between gap-3 p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span
              className={`kc-clay-icon h-11 w-11 ${isListening ? 'ring-2 ring-[var(--kc-accent)]' : ''}`}
              aria-hidden="true"
            >
              <Mic className={`h-5 w-5 ${isListening ? 'animate-pulse' : ''}`} strokeWidth={2.2} />
            </span>
            <div>
              <span className="kc-craft-badge inline-block rounded-md px-2 py-0.5 text-[11px] font-bold">
                {c.badge}
              </span>
              <h2
                id="kc-handsfree-title"
                className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
              >
                {c.title}
              </h2>
              <p className="kc-subtitle-dominant mt-1 text-sm">{c.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={c.close}
            title={c.close}
            className="kc-btn-b2 kc-focus-ring h-9 w-9 shrink-0 p-0"
          >
            <X className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>

        {/* Clean untextured body */}
        <div className="space-y-5 p-5 sm:p-6" style={{ backgroundImage: 'none' }}>
          {/* Listening status banner */}
          <div
            className="kc-surface-inset flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
            role="status"
            aria-live="polite"
          >
            <div className="flex items-center gap-3">
              <span className="relative flex h-3.5 w-3.5 shrink-0">
                {isListening && (
                  <span
                    className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
                    style={{ backgroundColor: 'var(--kc-accent)' }}
                  />
                )}
                <span
                  className="relative inline-flex h-3.5 w-3.5 rounded-full"
                  style={{
                    backgroundColor: isListening ? 'var(--kc-accent)' : 'var(--kc-text-muted)',
                  }}
                />
              </span>
              <span className="text-sm font-semibold" style={{ color: 'var(--kc-text)' }}>
                {!micSupported ? c.unsupported : micError ? micError : isListening ? c.listening : c.paused}
              </span>
            </div>

            {micSupported && (
              <button
                type="button"
                onClick={() => (isListening ? stopRecognition() : startRecognition())}
                className={`${isListening ? 'kc-btn-b2-danger' : 'kc-btn-b2-primary'} kc-focus-ring min-h-[38px] px-3.5 text-xs`}
              >
                {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                <span>{isListening ? c.stopMic : c.startMic}</span>
              </button>
            )}
          </div>

          {/* 3 Recognized voice commands (also tactile fallback buttons) */}
          <div>
            <div className="mb-2 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--kc-text-muted)' }}>
              {c.commandsTitle}
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => runCommand('prev')}
                disabled={safeStepIndex <= 0}
                className={`${lastAction === 'prev' ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring min-h-[46px] px-3 text-xs sm:text-sm`}
              >
                <PrevIcon className="h-4 w-4 shrink-0" />
                <span>“{c.cmdPrev}”</span>
              </button>
              <button
                type="button"
                onClick={() => runCommand('repeat')}
                className={`${lastAction === 'repeat' ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring min-h-[46px] px-3 text-xs sm:text-sm`}
              >
                <RotateCcw className="h-4 w-4 shrink-0" />
                <span>“{c.cmdRepeat}”</span>
              </button>
              <button
                type="button"
                onClick={() => runCommand('next')}
                disabled={safeStepIndex >= steps.length - 1}
                className={`${lastAction === 'next' ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring min-h-[46px] px-3 text-xs sm:text-sm`}
              >
                <span>“{c.cmdNext}”</span>
                <NextIcon className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>

          {lastTranscript && (
            <div className="text-xs font-medium" style={{ color: 'var(--kc-text-muted)' }}>
              {c.lastHeard} :{' '}
              <span className="font-bold" style={{ color: 'var(--kc-text)' }}>
                « {lastTranscript} »
              </span>
              {lastAction && (
                <span className="ms-2 font-semibold" style={{ color: 'var(--kc-accent)' }}>
                  · {c.actionTriggered}
                </span>
              )}
            </div>
          )}

          {/* Active recipe picker & current step card */}
          <div className="border-t pt-4" style={{ borderColor: 'var(--kc-border)' }}>
            <label
              htmlFor="kc-hf-recipe"
              className="mb-1.5 block text-xs font-bold"
              style={{ color: 'var(--kc-text-muted)' }}
            >
              {c.recipeLabel}
            </label>
            <select
              id="kc-hf-recipe"
              value={activeRecipe?.id ?? ''}
              onChange={(e) => {
                setRecipeId(e.target.value);
                setStepIndex(0);
                stopSpeech(false);
                setIsSpeaking(false);
              }}
              className="kc-focus-ring h-11 w-full rounded-xl border px-3 text-sm font-medium"
              style={{
                borderColor: 'var(--kc-border-strong)',
                backgroundColor: 'var(--kc-surface-raised)',
                color: 'var(--kc-text)',
              }}
            >
              {orderedRecipes.map((r) => (
                <option key={r.id} value={r.id}>
                  {favorites.includes(r.id) ? `♥ ${r.title[lang]}` : r.title[lang]}
                </option>
              ))}
            </select>

            {activeRecipe && steps.length > 0 && (
              <div className="kc-surface-inset mt-4 rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="text-xs font-bold tabular-nums"
                    style={{ color: 'var(--kc-accent)' }}
                  >
                    {c.stepOf(safeStepIndex + 1, steps.length)}
                  </span>

                  <button
                    type="button"
                    onClick={() => speakStep(safeStepIndex)}
                    aria-pressed={isSpeaking}
                    className={`${isSpeaking ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring min-h-[36px] px-3 text-xs`}
                  >
                    {isSpeaking ? (
                      <VolumeX className="h-3.5 w-3.5" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" />
                    )}
                    <span>{isSpeaking ? c.stopRead : c.readStep}</span>
                  </button>
                </div>

                <p className="mt-3 text-base font-medium leading-relaxed" style={{ color: 'var(--kc-text)' }}>
                  {currentStepText}
                </p>

                {ttsNotice && (
                  <p className="mt-2 text-xs font-medium" style={{ color: 'var(--kc-danger)' }}>
                    {ttsNotice}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
