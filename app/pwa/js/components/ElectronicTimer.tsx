import { ChevronDown, ChevronUp, Play, RotateCcw, Square, Timer } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { LangCode } from '../types/shell';
import {
  getElectronicTimerSnapshot,
  joinHMS,
  resetElectronicTimer,
  setElectronicTimerDuration,
  splitHMS,
  startElectronicTimer,
  stopElectronicTimer,
  subscribeElectronicTimer,
  type ElectronicTimerSnapshot,
} from '../core/electronicTimer';

interface ElectronicTimerProps {
  lang: LangCode;
  variant?: 'default' | 'kids' | 'chef';
  sectionId?: string;
}

interface TimerCopy {
  badge: string;
  title: string;
  subtitle: string;
  kidsSubtitle: string;
  chefSubtitle: string;
  hours: string;
  minutes: string;
  seconds: string;
  start: string;
  stop: string;
  reset: string;
  running: string;
  paused: string;
  finished: string;
  presetsLabel: string;
  syncNote: string;
  audioHint: string;
  inc: (unit: string) => string;
  dec: (unit: string) => string;
}

const TIMER_COPY: Record<LangCode, TimerCopy> = {
  fr: {
    badge: 'Chrono',
    title: 'Chrono Cuisine',
    subtitle: 'Réglage indépendant des heures, minutes et secondes — synchronisée entre Frigo, Kids et Chef.',
    kidsSubtitle: 'Un grand cadran simple pour surveiller tes ateliers cuisine en toute sécurité.',
    chefSubtitle: 'Contrôle précis de vos cuissons et repos, partagé en temps réel avec les autres onglets.',
    hours: 'Heures',
    minutes: 'Minutes',
    seconds: 'Secondes',
    start: 'Lancer',
    stop: 'Arrêt',
    reset: 'Réinitialiser',
    running: 'En cours',
    paused: 'En pause',
    finished: 'Temps écoulé !',
    presetsLabel: 'Raccourcis rapides',
    syncNote: 'Compteur partagé en temps réel (Frigo · Kids · Chef) via window.KCStorage.',
    audioHint: 'Sons : Minuterie.mp3 (Lancer), Stop_chrono.mp3 (Arrêt), Reinitialiser_Miniteur.mp3 (Réinitialiser), Minuterie_finale.mp3 (Fin).',
    inc: (u) => `Augmenter ${u}`,
    dec: (u) => `Diminuer ${u}`,
  },
  ar: {
    badge: 'المؤقت',
    title: 'مؤقت المطبخ',
    subtitle: 'ضبط مستقل للساعات والدقائق والثواني — متزامن مباشرةً بين الثلاجة والأطفال والشيف.',
    kidsSubtitle: 'شاشة كبيرة وواضحة لمتابعة وقت الطبخ بسهولة وأمان.',
    chefSubtitle: 'تحكم دقيق في أوقات الطهي والراحة، متزامن مع جميع الأقسام.',
    hours: 'ساعات',
    minutes: 'دقائق',
    seconds: 'ثوانٍ',
    start: 'تشغيل',
    stop: 'إيقاف',
    reset: 'إعادة ضبط',
    running: 'قيد التشغيل',
    paused: 'متوقف مؤقتاً',
    finished: 'انتهى الوقت!',
    presetsLabel: 'اختصارات سريعة',
    syncNote: 'مؤقت موحّد ومتزامن بين الأقسام عبر الذاكرة المعزولة للتطبيق.',
    audioHint: 'تنبيهات صوتية تلقائية عند التشغيل والإيقاف والانتهاء.',
    inc: (u) => `زيادة ${u}`,
    dec: (u) => `إنقاص ${u}`,
  },
  en: {
    badge: 'Timer',
    title: 'Kitchen timer',
    subtitle: 'Independent hours, minutes, and seconds — synced live across Fridge, Kids, and Chef.',
    kidsSubtitle: 'A big, clear countdown dial to track your junior kitchen workshops safely.',
    chefSubtitle: 'Precision cook & rest timing synced in real time with every cooking tab.',
    hours: 'Hours',
    minutes: 'Minutes',
    seconds: 'Seconds',
    start: 'Start',
    stop: 'Stop',
    reset: 'Reset',
    running: 'Running',
    paused: 'Paused',
    finished: 'Time is up!',
    presetsLabel: 'Quick presets',
    syncNote: 'Single live countdown shared across Fridge · Kids · Chef via window.KCStorage.',
    audioHint: 'Sounds: Minuterie.mp3 (Start), Stop_chrono.mp3 (Stop), Reinitialiser_Miniteur.mp3 (Reset), Minuterie_finale.mp3 (Finish).',
    inc: (u) => `Increase ${u}`,
    dec: (u) => `Decrease ${u}`,
  },
};

const QUICK_PRESETS_SEC = [60, 5 * 60, 10 * 60, 15 * 60, 30 * 60] as const;

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function RollingDigitGroup({
  value,
  label,
  running,
  finished,
  large,
}: {
  value: number;
  label: string;
  running: boolean;
  finished: boolean;
  large: boolean;
}) {
  const digits = pad2(value).split('');
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="flex items-center gap-1">
        {digits.map((ch, idx) => (
          <div
            key={`${label}-${idx}`}
            className={`kc-digit-slot ${large ? 'is-large' : ''} ${finished ? 'is-finished' : running ? 'is-running' : ''}`}
          >
            <span key={`${label}-${idx}-${ch}`} className="kc-digit-char">
              {ch}
            </span>
          </div>
        ))}
      </div>
      <span
        className="text-[10px] font-bold uppercase tracking-wider"
        style={{ color: 'var(--kc-text-muted)' }}
      >
        {label}
      </span>
    </div>
  );
}

export function ElectronicTimer({
  lang,
  variant = 'default',
  sectionId,
}: ElectronicTimerProps) {
  const copy = TIMER_COPY[lang];
  const [snap, setSnap] = useState<ElectronicTimerSnapshot>(() => getElectronicTimerSnapshot());

  useEffect(() => {
    return subscribeElectronicTimer(setSnap);
  }, []);

  const displayHMS = splitHMS(snap.remainingMs);
  const configHMS = splitHMS(snap.configuredSec * 1000);
  const activeHMS = snap.running || snap.remainingMs !== snap.configuredSec * 1000 ? displayHMS : configHMS;

  const isKids = variant === 'kids';
  const isChef = variant === 'chef';
  const subtitle = isKids ? copy.kidsSubtitle : isChef ? copy.chefSubtitle : copy.subtitle;

  const progressPct =
    snap.configuredSec > 0
      ? Math.min(
          100,
          Math.max(0, ((snap.configuredSec * 1000 - snap.remainingMs) / (snap.configuredSec * 1000)) * 100)
        )
      : 0;

  const stepUnit = (unit: 'h' | 'm' | 's', delta: number) => {
    const base = splitHMS(snap.configuredSec * 1000);
    let nextH = base.hours;
    let nextM = base.minutes;
    let nextS = base.seconds;
    if (unit === 'h') nextH = (base.hours + delta + 100) % 100;
    if (unit === 'm') nextM = (base.minutes + delta + 60) % 60;
    if (unit === 's') nextS = (base.seconds + delta + 60) % 60;
    setElectronicTimerDuration(nextH, nextM, nextS);
  };

  const setUnitDirect = (unit: 'h' | 'm' | 's', raw: string) => {
    const parsed = Number.parseInt(raw, 10);
    const val = Number.isFinite(parsed) ? parsed : 0;
    const base = splitHMS(snap.configuredSec * 1000);
    const nextH = unit === 'h' ? val : base.hours;
    const nextM = unit === 'm' ? val : base.minutes;
    const nextS = unit === 's' ? val : base.seconds;
    const total = joinHMS(nextH, nextM, nextS);
    const clamped = splitHMS(total * 1000);
    setElectronicTimerDuration(clamped.hours, clamped.minutes, clamped.seconds);
  };

  const statusText = snap.finished
    ? copy.finished
    : snap.running
    ? copy.running
    : copy.paused;

  const unitControls: ReadonlyArray<{
    key: 'h' | 'm' | 's';
    label: string;
    value: number;
    max: number;
  }> = [
    { key: 'h', label: copy.hours, value: configHMS.hours, max: 99 },
    { key: 'm', label: copy.minutes, value: configHMS.minutes, max: 59 },
    { key: 's', label: copy.seconds, value: configHMS.seconds, max: 59 },
  ];

  const canStart = !snap.running && (snap.remainingMs > 0 || snap.configuredSec > 0);

  return (
    <section
      id={sectionId}
      aria-label={copy.title}
      className="kc-craft-frame scroll-mt-20 rounded-3xl"
    >
      <div className="kc-craft-header-strip flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
            <Timer className="h-5 w-5" strokeWidth={2.1} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="kc-craft-badge rounded-md px-2 py-0.5 text-xs font-semibold">
                {copy.badge}
              </span>
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                  snap.finished
                    ? 'kc-badge-expired'
                    : snap.running
                    ? 'kc-badge-fresh'
                    : 'kc-badge-soon'
                }`}
                role="status"
              >
                {statusText}
              </span>
            </div>
            <h2 className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl">
              {copy.title}
            </h2>
            <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">{subtitle}</p>
          </div>
        </div>
      </div>

      {/* Clean untextured timer body */}
      <div className="space-y-6 p-5 sm:p-7" style={{ backgroundImage: 'none' }}>
        {/* Digital rolling HH:MM:SS dial (strictly LTR + Latin 0-9) */}
        <div
          dir="ltr"
          className="kc-surface-inset flex flex-col items-center justify-center rounded-2xl px-4 py-6 sm:py-7"
          style={{ backgroundImage: 'none' }}
        >
          <div className="flex items-start justify-center gap-2 sm:gap-4" aria-live="polite">
            <RollingDigitGroup
              value={activeHMS.hours}
              label={copy.hours}
              running={snap.running}
              finished={snap.finished}
              large={isKids}
            />
            <span
              className={`kc-digit-colon ${isKids ? 'is-large' : ''} ${snap.running ? 'is-blinking' : ''}`}
              aria-hidden="true"
            >
              :
            </span>
            <RollingDigitGroup
              value={activeHMS.minutes}
              label={copy.minutes}
              running={snap.running}
              finished={snap.finished}
              large={isKids}
            />
            <span
              className={`kc-digit-colon ${isKids ? 'is-large' : ''} ${snap.running ? 'is-blinking' : ''}`}
              aria-hidden="true"
            >
              :
            </span>
            <RollingDigitGroup
              value={activeHMS.seconds}
              label={copy.seconds}
              running={snap.running}
              finished={snap.finished}
              large={isKids}
            />
          </div>

          <div
            className="mt-5 h-2 w-full max-w-md overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--kc-bg)' }}
          >
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${progressPct}%`,
                backgroundColor: snap.finished ? 'var(--kc-danger)' : 'var(--kc-accent)',
              }}
            />
          </div>
        </div>

        {/* Independent H / M / S controls */}
        <div className="flex flex-col items-center gap-4">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
            {unitControls.map((u) => (
              <div key={u.key} className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  disabled={snap.running}
                  aria-label={copy.inc(u.label)}
                  onClick={() => stepUnit(u.key, 1)}
                  className="kc-btn-b2 kc-focus-ring h-9 w-16 p-0"
                >
                  <ChevronUp className="h-4 w-4" strokeWidth={2.3} />
                </button>
                <input
                  type="number"
                  min={0}
                  max={u.max}
                  dir="ltr"
                  disabled={snap.running}
                  aria-label={u.label}
                  value={pad2(u.value)}
                  onChange={(e) => setUnitDirect(u.key, e.target.value)}
                  className="kc-focus-ring h-11 w-16 rounded-xl border text-center font-mono text-base font-bold tabular-nums disabled:opacity-60"
                  style={{
                    backgroundColor: 'var(--kc-surface-raised)',
                    borderColor: 'var(--kc-border-strong)',
                    color: 'var(--kc-text)',
                  }}
                />
                <button
                  type="button"
                  disabled={snap.running}
                  aria-label={copy.dec(u.label)}
                  onClick={() => stepUnit(u.key, -1)}
                  className="kc-btn-b2 kc-focus-ring h-9 w-16 p-0"
                >
                  <ChevronDown className="h-4 w-4" strokeWidth={2.3} />
                </button>
                <span className="text-[11px] font-semibold" style={{ color: 'var(--kc-text-muted)' }}>
                  {u.label}
                </span>
              </div>
            ))}
          </div>

          {/* Quick presets */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--kc-text-muted)' }}>
              {copy.presetsLabel}
            </span>
            {QUICK_PRESETS_SEC.map((sec) => {
              const mins = Math.round(sec / 60);
              const isSelected = snap.configuredSec === sec && !snap.running;
              return (
                <button
                  key={sec}
                  type="button"
                  disabled={snap.running}
                  onClick={() => setElectronicTimerDuration(0, mins, 0)}
                  className={`kc-subtab-tag kc-focus-ring !min-h-[34px] !px-3 !pe-6 text-xs${
                    isSelected ? ' is-active' : ''
                  }`}
                >
                  <span dir="ltr" className="tabular-nums">
                    {`${mins} min`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 mandatory buttons: Lancer / Arrêt / Réinitialiser */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={!canStart}
            onClick={startElectronicTimer}
            className={`kc-btn-b2-primary kc-focus-ring ${
              isKids ? 'min-h-[52px] px-7 text-base' : 'min-h-[46px] px-6 text-sm'
            }`}
          >
            <Play className="h-4 w-4 fill-current" strokeWidth={2} />
            <span>{copy.start}</span>
          </button>

          <button
            type="button"
            disabled={!snap.running}
            onClick={stopElectronicTimer}
            className={`kc-btn-b2-danger kc-focus-ring ${
              isKids ? 'min-h-[52px] px-7 text-base' : 'min-h-[46px] px-6 text-sm'
            }`}
          >
            <Square className="h-4 w-4 fill-current" strokeWidth={2} />
            <span>{copy.stop}</span>
          </button>

          <button
            type="button"
            onClick={resetElectronicTimer}
            className={`kc-btn-b2 kc-focus-ring ${
              isKids ? 'min-h-[52px] px-6 text-base' : 'min-h-[46px] px-5 text-sm'
            }`}
          >
            <RotateCcw className="h-4 w-4" strokeWidth={2.2} />
            <span>{copy.reset}</span>
          </button>
        </div>

        <div
          className="flex flex-col gap-1 border-t pt-4 text-center text-xs"
          style={{ borderColor: 'var(--kc-border)', color: 'var(--kc-text-muted)' }}
        >
          <p>{copy.syncNote}</p>
          <p>{copy.audioHint}</p>
        </div>
      </div>
    </section>
  );
}
