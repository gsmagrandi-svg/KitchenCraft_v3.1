import {
  CheckCircle2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ShoppingCart,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { LangCode } from '../../types/shell';
import type { FridgeItem, RecipeItem } from '../../types/fridge';
import { playSound } from '../../core/audio';
import { matchStockToRecipe } from '../../core/fridgeUtils';
import { stopSpeech, toggleRecipeSpeech, type TTSStatus } from '../../core/tts';
import { TAB_A_I18N } from '../../core/tabAI18n';

interface RecipeTimersA3Props {
  lang: LangCode;
  recipes: RecipeItem[];
  stock: FridgeItem[];
  servings: number;
  onRotate: () => void;
  onSendSingleRecipeMissing: (recipe: RecipeItem) => void;
}

interface TimerState {
  remainingSec: number;
  running: boolean;
  finished: boolean;
}

function formatMMSS(totalSec: number): string {
  const safe = Math.max(0, totalSec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function RecipeTimersA3({
  lang,
  recipes,
  stock,
  servings,
  onRotate,
  onSendSingleRecipeMissing,
}: RecipeTimersA3Props) {
  const t = TAB_A_I18N[lang];
  const a3 = t.a3;

  const [timers, setTimers] = useState<Record<string, TimerState>>({});
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speechNote, setSpeechNote] = useState<string | null>(null);
  const [activeRecipe, setActiveRecipe] = useState<RecipeItem | null>(null);

  useEffect(() => {
    const hasRunning = Object.values(timers).some((st) => st.running);
    if (!hasRunning) return;

    const interval = window.setInterval(() => {
      setTimers((prev) => {
        let changed = false;
        const next: Record<string, TimerState> = { ...prev };
        for (const [id, st] of Object.entries(prev)) {
          if (!st.running) continue;
          changed = true;
          if (st.remainingSec <= 1) {
            next[id] = { remainingSec: 0, running: false, finished: true };
            void playSound('done');
          } else {
            next[id] = { ...st, remainingSec: st.remainingSec - 1, finished: false };
          }
        }
        return changed ? next : prev;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [timers]);

  useEffect(() => {
    stopSpeech(false);
    setSpeakingId(null);
    setSpeechNote(null);
    return () => {
      stopSpeech(false);
    };
  }, [lang]);

  const getTimer = (recipe: RecipeItem): TimerState =>
    timers[recipe.id] ?? {
      remainingSec: recipe.prepMinutes * 60,
      running: false,
      finished: false,
    };

  const toggleTimer = (recipe: RecipeItem) => {
    setTimers((prev) => {
      const current = prev[recipe.id] ?? {
        remainingSec: recipe.prepMinutes * 60,
        running: false,
        finished: false,
      };
      if (current.remainingSec === 0) {
        return {
          ...prev,
          [recipe.id]: {
            remainingSec: recipe.prepMinutes * 60,
            running: true,
            finished: false,
          },
        };
      }
      return {
        ...prev,
        [recipe.id]: {
          ...current,
          running: !current.running,
          finished: false,
        },
      };
    });
  };

  const resetTimer = (recipe: RecipeItem) => {
    setTimers((prev) => ({
      ...prev,
      [recipe.id]: {
        remainingSec: recipe.prepMinutes * 60,
        running: false,
        finished: false,
      },
    }));
  };

  const handleSpeak = (recipe: RecipeItem) => {
    setSpeechNote(null);
    const noVoiceMsg =
      lang === 'ar'
        ? 'لا يوجد صوت عربي مثبت على هذا الجهاز حالياً.'
        : lang === 'fr'
        ? 'Aucune voix adaptée installée sur cet appareil.'
        : 'No matching voice is installed on this device.';
    const errorMsg =
      lang === 'ar'
        ? 'تعذر إكمال القراءة الصوتية على هذا المتصفح.'
        : lang === 'fr'
        ? 'Lecture vocale interrompue sur ce navigateur.'
        : 'Speech playback could not complete in this browser.';

    void toggleRecipeSpeech({
      id: `a3-${recipe.id}`,
      textParts: [recipe.title[lang], recipe.description[lang], ...recipe.steps[lang]],
      lang,
      onStateChange: (activeId, status: TTSStatus) => {
        setSpeakingId(activeId);
        if (status === 'unavailable') {
          setSpeechNote(a3.speechUnavailable);
        } else if (status === 'no-voice') {
          setSpeechNote(noVoiceMsg);
        } else if (status === 'error') {
          setSpeechNote(errorMsg);
        }
      },
    });
  };

  const scale = servings / 4;

  return (
    <section
      id="section-a3"
      aria-labelledby="a3-title"
      className="kc-craft-frame scroll-mt-20 rounded-3xl"
    >
      {/* Bounded Master_Style craft header strip + S2–S5 clay icon (confined to header only) */}
      <div className="kc-craft-header-strip flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
            <UtensilsCrossed className="h-5 w-5" strokeWidth={2} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="kc-craft-badge rounded-md px-2 py-0.5 tabular-nums">{t.sectionCodes.a3}</span>
              <span style={{ color: 'var(--kc-text-muted)' }}>{recipes.length} / 16</span>
            </div>
            <h2
              id="a3-title"
              className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
            >
              {a3.title}
            </h2>
            <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">{a3.subtitle}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            stopSpeech(true);
            setSpeakingId(null);
            onRotate();
          }}
          className="kc-btn-b2 kc-no-print kc-focus-ring min-h-[44px] px-4 text-sm"
        >
          <RefreshCw className="h-4 w-4" strokeWidth={2} />
          <span>{a3.rotateButton}</span>
        </button>
      </div>

      <div className="p-5 sm:p-7">
        {speechNote && (
          <p className="mb-3 text-xs font-semibold" style={{ color: 'var(--kc-accent)' }} role="status">
            {speechNote}
          </p>
        )}

        {/* Recettes.jpg stacked tactile cards — ZERO Impact/Risk/Effort, ZERO S2–S5 decorative clutter */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {recipes.map((recipe) => {
            const match = matchStockToRecipe(recipe, stock);
            const timer = getTimer(recipe);
            const isSpeaking = speakingId === `a3-${recipe.id}`;

            return (
              <article key={recipe.id} className="kc-recipe-card">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span style={{ color: 'var(--kc-text-muted)' }}>
                      {t.categories[recipe.category]} ·{' '}
                      {recipe.difficulty === 'easy' ? a3.easy : a3.medium}
                    </span>
                    {timer.finished && (
                      <span className="kc-badge-fresh inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold">
                        <CheckCircle2 className="h-3 w-3" />
                        {a3.timerDone}
                      </span>
                    )}
                  </div>

                  <h3 className="kc-title-dominant mt-1.5 text-lg font-bold leading-snug">
                    {recipe.title[lang]}
                  </h3>
                  <p className="kc-subtitle-dominant mt-1 text-sm leading-relaxed">
                    {recipe.description[lang]}
                  </p>

                  {/* 3 recessed tactile mini-tiles (Temps / % Stock / Minuteur) */}
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="kc-metric-tile">
                      <div className="text-[11px] font-medium" style={{ color: 'var(--kc-text-muted)' }}>
                        {a3.timeTile}
                      </div>
                      <div className="mt-0.5 text-sm font-bold tabular-nums" style={{ color: 'var(--kc-text)' }}>
                        {a3.prepTime(recipe.prepMinutes)}
                      </div>
                    </div>

                    <div className={`kc-metric-tile${match.matchPct >= 60 ? ' is-highlight' : ''}`}>
                      <div className="text-[11px] font-medium" style={{ color: 'var(--kc-text-muted)' }}>
                        {a3.stockTile}
                      </div>
                      <div
                        className="mt-0.5 text-sm font-bold tabular-nums"
                        style={{ color: match.matchPct >= 60 ? '#2c4a26' : 'var(--kc-accent)' }}
                      >
                        {match.matchPct}%
                      </div>
                    </div>

                    <div className="kc-metric-tile">
                      <div className="text-[11px] font-medium" style={{ color: 'var(--kc-text-muted)' }}>
                        {a3.timerTile}
                      </div>
                      <div
                        className="mt-0.5 font-mono text-sm font-bold tabular-nums"
                        style={{ color: timer.finished ? '#2c4a26' : 'var(--kc-text)' }}
                      >
                        {formatMMSS(timer.remainingSec)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* B2 beveled controls */}
                <div
                  className="kc-no-print mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5"
                  style={{ borderColor: 'var(--kc-border)' }}
                >
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleTimer(recipe)}
                      className="kc-btn-b2 kc-focus-ring min-h-[38px] px-2.5 text-xs"
                    >
                      {timer.running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      <span>{timer.running ? a3.timerPause : a3.timerStart}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => resetTimer(recipe)}
                      aria-label={a3.timerReset}
                      className="kc-btn-b2 kc-focus-ring h-[38px] w-[38px] p-0"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSpeak(recipe)}
                      aria-label={isSpeaking ? a3.stopSpeak : a3.speak}
                      aria-pressed={isSpeaking}
                      className="kc-btn-b2 kc-focus-ring min-h-[38px] px-2.5 text-xs"
                    >
                      {isSpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                      <span className="hidden sm:inline">{isSpeaking ? a3.stopSpeak : a3.speak}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveRecipe(recipe)}
                    className="kc-btn-b2-primary kc-focus-ring min-h-[38px] px-3.5 text-xs"
                  >
                    {a3.launchRecipe}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-5 text-xs" style={{ color: 'var(--kc-text-muted)' }}>
          {a3.rotationNote}
        </p>
      </div>

      {/* Launch Recipe Detail Modal */}
      {activeRecipe && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="recipe-modal-title"
        >
          <div className="kc-craft-frame max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl">
            <div className="kc-craft-header-strip flex items-start justify-between gap-3 p-5 sm:p-6">
              <div>
                <div className="text-xs font-semibold" style={{ color: 'var(--kc-text-muted)' }}>
                  {t.categories[activeRecipe.category]} · {a3.prepTime(activeRecipe.prepMinutes)} ·{' '}
                  {servings} {t.a2.servingsLabel.toLowerCase()}
                </div>
                <h3 id="recipe-modal-title" className="kc-title-dominant mt-1 text-2xl font-bold">
                  {activeRecipe.title[lang]}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveRecipe(null)}
                aria-label={a3.close}
                className="kc-btn-b2 kc-focus-ring h-10 w-10 p-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 sm:p-7">
              <p className="text-sm" style={{ color: 'var(--kc-text-muted)' }}>
                {activeRecipe.description[lang]}
              </p>

              <div className="mt-5">
                <h4 className="text-sm font-bold" style={{ color: 'var(--kc-text)' }}>
                  {a3.modalIngredients}
                </h4>
                <ul className="mt-2.5 space-y-2">
                  {activeRecipe.ingredients.map((req) => {
                    const scaled = Math.max(0.5, Math.round(req.qtyFor4 * scale * 10) / 10);
                    const hasIt =
                      matchStockToRecipe(activeRecipe, stock).missingIds.includes(req.catalogId) ===
                      false;
                    return (
                      <li
                        key={req.catalogId}
                        className="flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-sm"
                        style={{
                          backgroundColor: 'var(--kc-bg)',
                          borderColor: 'var(--kc-border)',
                        }}
                      >
                        <span style={{ color: 'var(--kc-text)' }}>
                          {req.name[lang]} —{' '}
                          <strong className="tabular-nums">
                            {scaled} {req.unit[lang]}
                          </strong>
                        </span>
                        <span
                          className={`${
                            hasIt ? 'kc-badge-fresh' : 'kc-badge-soon'
                          } rounded-md px-2 py-0.5 text-[11px] font-semibold`}
                        >
                          {hasIt ? a3.inStock : a3.missing}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="mt-5">
                <h4 className="text-sm font-bold" style={{ color: 'var(--kc-text)' }}>
                  {a3.modalSteps}
                </h4>
                <ol className="mt-2.5 space-y-2.5 text-sm" style={{ color: 'var(--kc-text)' }}>
                  {activeRecipe.steps[lang].map((step, i) => (
                    <li key={step} className="flex items-start gap-2.5 leading-relaxed">
                      <span
                        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums"
                        style={{
                          backgroundColor: 'var(--kc-accent-soft)',
                          color: 'var(--kc-text)',
                        }}
                      >
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div
                className="mt-6 flex flex-wrap justify-end gap-2.5 border-t pt-4"
                style={{ borderColor: 'var(--kc-border)' }}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSendSingleRecipeMissing(activeRecipe);
                    setActiveRecipe(null);
                  }}
                  className="kc-btn-b2 kc-focus-ring min-h-[44px] px-4 text-sm"
                >
                  <ShoppingCart className="h-4 w-4" />
                  <span>{a3.sendRecipeMissing}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveRecipe(null)}
                  className="kc-btn-b2-primary kc-focus-ring min-h-[44px] px-5 text-sm"
                >
                  {a3.close}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
