import { Download, Mic, RotateCcw, Square, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CurrencyCode, LangCode, SoundKey } from '../types/shell';
import { LOCKED_CURRENCIES } from '../core/currencies';
import { FLAG_LABELS, LANG_TO_THEME, THEME_LABELS, TRANSLATIONS } from '../core/i18n';
import { playSound } from '../core/audio';
import { stopSpeech, toggleRecipeSpeech, type TTSStatus } from '../core/tts';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface SettingsViewProps {
  lang: LangCode;
  currency: CurrencyCode;
  soundEnabled: boolean;
  onChangeLang: (lang: LangCode) => void;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onToggleSound: (enabled: boolean) => void;
  onResetStorage: () => void;
}

type SettingsSoundKey = Extract<SoundKey, 'prep' | 'oven' | 'done'>;
const LANG_OPTIONS: readonly LangCode[] = ['fr', 'ar', 'en'];
const SOUND_KEYS: readonly SettingsSoundKey[] = ['prep', 'oven', 'done'];

export function SettingsView({
  lang,
  currency,
  soundEnabled,
  onChangeLang,
  onChangeCurrency,
  onToggleSound,
  onResetStorage,
}: SettingsViewProps) {
  const t = TRANSLATIONS[lang];
  const s = t.settingsPage;
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const [audioFeedback, setAudioFeedback] = useState<{
    key: SettingsSoundKey;
    message: string;
  } | null>(null);
  const [ttsActive, setTtsActive] = useState(false);
  const [ttsFeedback, setTtsFeedback] = useState<string | null>(null);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  useEffect(() => {
    setTtsActive(false);
    setTtsFeedback(null);
    stopSpeech(false);
    return () => {
      stopSpeech(false);
    };
  }, [lang]);

  const handleTestSound = async (key: SettingsSoundKey) => {
    const ok = await playSound(key);
    setAudioFeedback({
      key,
      message: ok ? s.audioPlayed : s.audioSkipped,
    });
  };

  const handleToggleTTSTest = () => {
    void toggleRecipeSpeech({
      id: 'settings-tts-test',
      lang,
      textParts: [s.ttsSample],
      onStateChange: (activeId: string | null, status: TTSStatus) => {
        setTtsActive(activeId === 'settings-tts-test' && status === 'speaking');
        if (status === 'speaking') setTtsFeedback(s.ttsSpeaking);
        else if (status === 'stopped') setTtsFeedback(s.ttsStopped);
        else if (status === 'no-voice') setTtsFeedback(s.ttsNoVoice);
        else if (status === 'unavailable') setTtsFeedback(s.ttsUnavailable);
        else setTtsFeedback(null);
      },
    });
  };

  const handleConfirmReset = () => {
    onResetStorage();
    setShowResetModal(false);
    setResetMessage(s.resetDone);
  };

  return (
    <section
      aria-labelledby="settings-page-title"
      className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12"
    >
      <div className="space-y-6">
        <div className="kc-craft-frame rounded-3xl">
          <div className="kc-craft-header-strip p-5 sm:p-6">
            <div
              className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold"
              style={{ color: 'var(--kc-text-muted)' }}
            >
              <span className="kc-craft-badge rounded-md px-2 py-0.5 tabular-nums">
                {s.code}
              </span>
              <span aria-hidden="true">·</span>
              <span>{t.phaseBadge}</span>
            </div>

            <h1
              id="settings-page-title"
              className="kc-title-dominant text-balance text-2xl font-bold tracking-tight sm:text-3xl"
            >
              {s.title}
            </h1>
            <p className="kc-subtitle-dominant mt-2 max-w-2xl text-sm leading-relaxed">
              {s.subtitle}
            </p>
          </div>

          <div className="p-5 sm:p-7">
          {/* Language & Theme */}
          <div className="border-t-0 pt-0" style={{ borderColor: 'var(--kc-border)' }}>
            <h2 className="text-base font-semibold" style={{ color: 'var(--kc-text)' }}>
              {s.languageSection}
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--kc-text-muted)' }}>
              {s.languageHelp}
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {LANG_OPTIONS.map((code) => {
                const isSelected = lang === code;
                const themeName = LANG_TO_THEME[code];
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeLang(code)}
                    aria-pressed={isSelected}
                    className={`kc-focus-ring flex min-h-[60px] flex-col items-start justify-center rounded-2xl px-4 py-3 text-start transition-all ${
                      isSelected ? 'kc-surface-inset' : 'kc-surface-soft'
                    }`}
                    style={{
                      borderColor: isSelected ? 'var(--kc-accent)' : 'var(--kc-border)',
                      borderWidth: isSelected ? '1.5px' : '1px',
                    }}
                  >
                    <span
                      className="text-sm font-semibold"
                      style={{ color: isSelected ? 'var(--kc-accent)' : 'var(--kc-text)' }}
                      dir={code === 'ar' ? 'rtl' : 'ltr'}
                    >
                      {FLAG_LABELS[code]}
                    </span>
                    <span className="mt-0.5 text-xs" style={{ color: 'var(--kc-text-muted)' }}>
                      {THEME_LABELS[themeName][lang]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 13 Locked Currencies (Non-converted) */}
          <div className="mt-8 border-t pt-6" style={{ borderColor: 'var(--kc-border)' }}>
            <h2 className="text-base font-semibold" style={{ color: 'var(--kc-text)' }}>
              {s.currencySection}
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--kc-text-muted)' }}>
              {s.currencyHelp}
            </p>

            <div className="mt-4 max-w-sm">
              <label htmlFor="kc-currency-select" className="sr-only">
                {s.currencySection}
              </label>
              <select
                id="kc-currency-select"
                value={currency}
                onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
                className="kc-surface-inset kc-focus-ring h-12 w-full rounded-xl border px-4 text-sm font-medium"
                style={{
                  color: 'var(--kc-text)',
                  borderColor: 'var(--kc-border)',
                  backgroundColor: 'var(--kc-surface-inset)',
                }}
              >
                {LOCKED_CURRENCIES.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.code} ({item.symbol}) — {item.labels[lang]}
                  </option>
                ))}
              </select>
            </div>
            <p className="mt-2 text-xs" style={{ color: 'var(--kc-text-muted)' }}>
              {s.currencyNote}
            </p>
          </div>

          {/* Locked External Audio Engine */}
          <div className="mt-8 border-t pt-6" style={{ borderColor: 'var(--kc-border)' }}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold" style={{ color: 'var(--kc-text)' }}>
                  {s.audioSection}
                </h2>
                <p className="mt-1 text-sm" style={{ color: 'var(--kc-text-muted)' }}>
                  {s.audioHelp}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={soundEnabled}
                onClick={() => {
                  onToggleSound(!soundEnabled);
                  setAudioFeedback(null);
                }}
                className="kc-focus-ring inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-colors"
                style={{
                  backgroundColor: soundEnabled ? 'var(--kc-accent)' : 'var(--kc-surface-inset)',
                  color: soundEnabled ? 'var(--kc-accent-ink)' : 'var(--kc-text-muted)',
                }}
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4" strokeWidth={2} />
                ) : (
                  <VolumeX className="h-4 w-4" strokeWidth={2} />
                )}
                <span>{s.audioToggle}</span>
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {SOUND_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleTestSound(key)}
                  className="kc-btn-b2 kc-focus-ring min-h-[40px] px-4 py-2 text-xs"
                >
                  {s.audioTest}: {s.audioCueLabels[key]}
                </button>
              ))}
            </div>
            {audioFeedback && (
              <p className="mt-2 text-xs" style={{ color: 'var(--kc-text-muted)' }} role="status">
                {s.audioCueLabels[audioFeedback.key]} — {audioFeedback.message}
              </p>
            )}

            {/* Web Speech API TTS Toggle Test (stop on 2nd click) */}
            <div
              className="mt-5 rounded-2xl border p-4"
              style={{
                borderColor: 'var(--kc-border)',
                backgroundColor: 'var(--kc-surface-inset)',
                backgroundImage: 'none',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold" style={{ color: 'var(--kc-text)' }}>
                    {s.ttsTitle}
                  </div>
                  <p className="mt-0.5 text-xs" style={{ color: 'var(--kc-text-muted)' }}>
                    {s.ttsHelp}
                  </p>
                </div>
                <button
                  type="button"
                  aria-pressed={ttsActive}
                  onClick={handleToggleTTSTest}
                  className={`${ttsActive ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring min-h-[40px] shrink-0 px-4 py-2 text-xs`}
                >
                  {ttsActive ? (
                    <Square className="h-3.5 w-3.5 fill-current" strokeWidth={2} />
                  ) : (
                    <Mic className="h-3.5 w-3.5" strokeWidth={2} />
                  )}
                  <span>{ttsActive ? s.ttsStop : s.ttsPlay}</span>
                </button>
              </div>
              {ttsFeedback && (
                <p className="mt-2 text-xs font-medium" style={{ color: 'var(--kc-text-muted)' }} role="status">
                  {ttsFeedback}
                </p>
              )}
            </div>
          </div>

          {/* In-App PWA Install */}
          <div className="mt-8 border-t pt-6" style={{ borderColor: 'var(--kc-border)' }}>
            <h2 className="text-base font-semibold" style={{ color: 'var(--kc-text)' }}>
              {s.installSection}
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--kc-text-muted)' }}>
              {s.installHelp}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {isInstalled ? (
                <p className="text-sm font-medium" style={{ color: 'var(--kc-accent)' }}>
                  {s.installedLabel}
                </p>
              ) : isInstallable ? (
                <button
                  type="button"
                  onClick={() => void install()}
                  className="kc-focus-ring inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--kc-accent)',
                    color: 'var(--kc-accent-ink)',
                  }}
                >
                  <Download className="h-4 w-4" strokeWidth={2} />
                  <span>{s.installButton}</span>
                </button>
              ) : isIOS ? (
                <button
                  type="button"
                  onClick={() => setShowIOSGuide((prev) => !prev)}
                  className="kc-surface-soft kc-focus-ring inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium"
                  style={{ color: 'var(--kc-text)' }}
                >
                  <Download className="h-4 w-4" strokeWidth={2} />
                  <span>{s.installIOSButton}</span>
                </button>
              ) : null}
            </div>

            {showIOSGuide && (
              <p
                className="kc-surface-inset mt-3 rounded-xl p-4 text-sm leading-relaxed"
                style={{ color: 'var(--kc-text)' }}
              >
                {s.installIOSInstructions}
              </p>
            )}
          </div>

          {/* Isolated Storage Reset */}
          <div className="mt-8 border-t pt-6" style={{ borderColor: 'var(--kc-border)' }}>
            <h2 className="text-base font-semibold" style={{ color: 'var(--kc-text)' }}>
              {s.storageSection}
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--kc-text-muted)' }}>
              {s.storageHelp}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setResetMessage(null);
                  setShowResetModal(true);
                }}
                className="kc-surface-soft kc-focus-ring inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-opacity hover:opacity-85"
                style={{ color: 'var(--kc-accent)' }}
              >
                <RotateCcw className="h-4 w-4" strokeWidth={2} />
                <span>{s.resetButton}</span>
              </button>
              {resetMessage && (
                <span className="text-xs font-medium" style={{ color: 'var(--kc-text-muted)' }} role="status">
                  {resetMessage}
                </span>
              )}
            </div>
          </div>

          {/* About */}
          <div className="mt-8 border-t pt-6" style={{ borderColor: 'var(--kc-border)' }}>
            <h2 className="text-base font-semibold" style={{ color: 'var(--kc-text)' }}>
              {s.aboutSection}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm" style={{ color: 'var(--kc-text-muted)' }}>
              <span className="font-semibold" style={{ color: 'var(--kc-text)' }}>
                {s.aboutVersion}
              </span>
              <span aria-hidden="true">·</span>
              <span>{s.aboutDescription}</span>
            </div>
          </div>
          </div>
        </div>
      </div>

      {/* Inline confirmation modal (no window.confirm/alert) */}
      {showResetModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="kc-surface-raised w-full max-w-md rounded-3xl p-6 sm:p-8">
            <h3
              id="reset-dialog-title"
              className="kc-font-display text-xl font-bold"
              style={{ color: 'var(--kc-text)' }}
            >
              {s.resetConfirmTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--kc-text-muted)' }}>
              {s.resetConfirmBody}
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="kc-surface-soft kc-focus-ring min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium"
                style={{ color: 'var(--kc-text)' }}
              >
                {s.resetCancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="kc-focus-ring min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--kc-accent)',
                  color: 'var(--kc-accent-ink)',
                }}
              >
                {s.resetConfirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
