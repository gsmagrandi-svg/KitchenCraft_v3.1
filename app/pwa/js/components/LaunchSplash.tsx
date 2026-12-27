import { useEffect, useState } from 'react';
import type { LangCode } from '../types/shell';

const COPY: Record<LangCode, { subtitle: string; skip: string }> = {
  fr: { subtitle: 'Ton assistant culinaire', skip: 'Passer' },
  ar: { subtitle: 'مساعدك في الطبخ', skip: 'تخطي' },
  en: { subtitle: 'Your culinary assistant', skip: 'Skip' },
};

// The three Caméléon colours, in the order of the artwork
const SCENES = [
  { bg: '#eaeef2', ink: '#23344f', img: './assets/launch/chef-1.webp' },
  { bg: '#5e7ea5', ink: '#ffffff', img: './assets/launch/chef-2.webp' },
  { bg: '#a194ad', ink: '#1f2c48', img: './assets/launch/chef-3.webp' },
];
const TOTAL_MS = 5000;

export function LaunchSplash({ lang, onDone }: { lang: LangCode; onDone: () => void }) {
  const [scene, setScene] = useState(0);

  useEffect(() => {
    const step = TOTAL_MS / SCENES.length;
    const timers = [
      window.setTimeout(() => setScene(1), step),
      window.setTimeout(() => setScene(2), step * 2),
      window.setTimeout(onDone, TOTAL_MS),
    ];
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [onDone]);

  const current = SCENES[scene];

  return (
    <div
      className="launch-splash"
      style={{ backgroundColor: current.bg, color: current.ink }}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-label="KitchenCraft_v3.1"
    >
      <div className="launch-art" aria-hidden="true">
        {SCENES.map((s, i) => (
          <img key={s.img} src={s.img} alt="" className={i === scene ? 'is-on' : ''} />
        ))}
      </div>
      <h1 dir="ltr">KitchenCraft_v3.1</h1>
      <p>{COPY[lang].subtitle}</p>
      <button type="button" onClick={onDone}>{COPY[lang].skip}</button>
    </div>
  );
}
