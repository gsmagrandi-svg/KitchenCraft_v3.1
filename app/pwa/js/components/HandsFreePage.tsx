import { Hand } from 'lucide-react';
import type { LangCode } from '../types/shell';

export const HANDS_LABEL: Record<LangCode, string> = {
  fr: 'Mains libres',
  ar: 'بدون يدين',
  en: 'Hands-free',
};

const COPY: Record<LangCode, { what: string; where: string; how: string; steps: string[]; start: string; note: string }> = {
  fr: {
    what: 'Suis une recette sans toucher l’écran : l’application lit les étapes et obéit à ta voix.',
    where: 'Utile quand tu as les mains dans la farine, mouillées ou occupées à cuisiner.',
    how: 'Comment s’en servir',
    steps: ['Appuie sur « Démarrer » et choisis une recette.', 'Autorise le micro.', 'Dis « Étape suivante », « Précédent » ou « Répéter ».'],
    start: 'Démarrer',
    note: 'Dans le bruit, utilise les gros boutons à l’écran. La reconnaissance vocale fonctionne avec Chrome ou Edge et peut demander Internet.',
  },
  ar: {
    what: 'اتبع الوصفة دون لمس الشاشة: يقرأ التطبيق الخطوات ويستجيب لصوتك.',
    where: 'مفيد عندما تكون يداك مبللتين أو في العجين أو مشغولتين بالطبخ.',
    how: 'طريقة الاستعمال',
    steps: ['اضغط على «ابدأ» واختر وصفة.', 'اسمح باستعمال الميكروفون.', 'قل «التالي» أو «السابق» أو «أعد».'],
    start: 'ابدأ',
    note: 'في الضجيج استعمل الأزرار على الشاشة. يعمل التعرف على الصوت في Chrome أو Edge وقد يحتاج إلى الإنترنت.',
  },
  en: {
    what: 'Follow a recipe without touching the screen: the app reads the steps and obeys your voice.',
    where: 'Handy when your hands are floury, wet or busy cooking.',
    how: 'How to use it',
    steps: ['Tap “Start” and choose a recipe.', 'Allow the microphone.', 'Say “Next step”, “Previous” or “Repeat”.'],
    start: 'Start',
    note: 'In a noisy kitchen, use the large on-screen buttons. Voice recognition works in Chrome or Edge and may need the internet.',
  },
};

export function HandsFreePage({ lang, onStart }: { lang: LangCode; onStart: () => void }) {
  const c = COPY[lang];
  return (
    <section className="mx-auto max-w-xl px-4 py-6" style={{ color: 'var(--kc-text)' }}>
      <h1 className="flex items-center gap-3 text-2xl font-bold">
        <Hand className="h-7 w-7" style={{ color: 'var(--kc-accent)' }} />
        {HANDS_LABEL[lang]}
      </h1>
      <p className="mt-4 text-base leading-relaxed">{c.what}</p>
      <p className="mt-2 text-base leading-relaxed">{c.where}</p>
      <h2 className="mt-6 text-lg font-bold">{c.how}</h2>
      <ol className="mt-2 list-decimal space-y-1.5 ps-5">
        {c.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <button type="button" onClick={onStart} className="kc-btn-b2-primary kc-focus-ring mt-6 min-h-[48px] w-full text-base">
        {c.start}
      </button>
      <p className="mt-4 text-sm" style={{ color: 'var(--kc-text-muted)' }}>{c.note}</p>
    </section>
  );
}
