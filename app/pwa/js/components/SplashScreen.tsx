import { useEffect, useRef, useState } from 'react';
import type { LangCode } from '../types/shell';
import { FLAG_LABELS, persistAndReloadLanguage, TRANSLATIONS } from '../core/i18n';

interface SplashScreenProps {
  lang: LangCode;
  /** True during initial boot auto-launch (~1.2s + 0.4s fade); false when manually opened from Header */
  autoLaunch: boolean;
  onEnter: () => void;
}

const SPLASH_IMAGE_SRC = './assets/splash-bg.webp';
const DECOR_IMAGE_SRC = './assets/decor-bg.jpg';
// Empty pixel: phones never download the decor
const EMPTY_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const HOTSPOTS: ReadonlyArray<{ code: LangCode; className: string; aria: string }> = [
  { code: 'fr', className: 'flag-hotspot fr', aria: 'Français — Thème Caméléon' },
  { code: 'ar', className: 'flag-hotspot ar', aria: 'العربية — نوي (يمين إلى يسار)' },
  { code: 'en', className: 'flag-hotspot uk', aria: 'English — Just Peachy theme' },
];

export function SplashScreen({ lang, autoLaunch, onEnter }: SplashScreenProps) {
  const t = TRANSLATIONS[lang];
  const [hoveredLang, setHoveredLang] = useState<LangCode | null>(null);
  const [isFading, setIsFading] = useState(false);
  const manualTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!autoLaunch) {
      setIsFading(false);
      return;
    }

    const fadeTimer = window.setTimeout(() => {
      setIsFading(true);
    }, 1200);

    const enterTimer = window.setTimeout(() => {
      onEnter();
    }, 1600);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(enterTimer);
    };
  }, [autoLaunch, onEnter]);

  useEffect(() => {
    return () => {
      if (manualTimerRef.current !== null) {
        window.clearTimeout(manualTimerRef.current);
      }
    };
  }, []);

  const handleFlagClick = (code: LangCode) => {
    // Locked behavior: save kc_lang via window.KCStorage and reload ./index.html?lang=<code>
    try {
      window.sessionStorage.setItem('kc_launch', '1');
    } catch {
      // storage blocked: the app simply opens without the launch splash
    }
    persistAndReloadLanguage(code);
  };

  const handleManualEnter = () => {
    setIsFading(true);
    if (manualTimerRef.current !== null) {
      window.clearTimeout(manualTimerRef.current);
    }
    manualTimerRef.current = window.setTimeout(() => {
      onEnter();
    }, 400);
  };

  useEffect(() => {
    if (autoLaunch) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleManualEnter();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      className={`splash-overlay${isFading ? ' is-fading' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="KitchenCraft_v3.1"
      dir="ltr"
    >
      {/* Decor behind the splash, tablet and desktop only (kraft gradient as fallback) */}
      <picture className="splash-decor" aria-hidden="true">
        <source media="(min-width: 768px)" srcSet={DECOR_IMAGE_SRC} />
        <img src={EMPTY_PIXEL} alt="" draggable={false} />
      </picture>

      <div className="hero-bag-wrapper">
        <img
          src={SPLASH_IMAGE_SRC}
          alt={t.splashAlt}
          className="hero-bag-img"
          referrerPolicy="no-referrer"
          draggable={false}
        />

        {/* 3 100% invisible circular hotspots positioned directly over the baked-in flags */}
        {HOTSPOTS.map((spot) => (
          <button
            key={spot.code}
            type="button"
            className={spot.className}
            data-lang-btn={spot.code}
            aria-label={spot.aria}
            onMouseEnter={() => setHoveredLang(spot.code)}
            onMouseLeave={() => setHoveredLang(null)}
            onFocus={() => setHoveredLang(spot.code)}
            onBlur={() => setHoveredLang(null)}
            onClick={() => handleFlagClick(spot.code)}
          />
        ))}

        {/* Floating hover/focus pill centered below the flag row */}
        <span
          id="flag-hover-label"
          className={`flag-hover-label${hoveredLang ? ' is-visible' : ''}`}
          dir={hoveredLang === 'ar' ? 'rtl' : 'ltr'}
          aria-live="polite"
        >
          {hoveredLang ? FLAG_LABELS[hoveredLang] : ''}
        </span>

        {autoLaunch ? (
          <div className="splash-toast" dir={lang === 'ar' ? 'rtl' : 'ltr'} role="status">
            {t.splashToast}
          </div>
        ) : (
          <button
            type="button"
            className="splash-enter-btn"
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            onClick={handleManualEnter}
          >
            {t.splashEnterLabel}
          </button>
        )}
      </div>
    </div>
  );
}
