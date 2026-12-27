import type { LangCode, RouteId } from '../types/shell';

const ROUTES: readonly RouteId[] = ['A', 'B', 'C', 'D', 'E', 'F', 'HF', 'P2', 'P4', 'P5'];
// Each language starts on a different colour, so neighbouring pages never repeat
const LANG_OFFSET: Record<LangCode, number> = { fr: 1, ar: 7, en: 4 };

const PHRASES: Record<LangCode, Partial<Record<RouteId, string>>> = {
  fr: { A: 'Qu’avons-nous au frigo ?', B: 'Feuilletons le catalogue.', C: 'Une idée pour aujourd’hui ?', D: 'Ton carnet est prêt.', E: 'On cuisine avec les petits ?', F: 'En route, chef !', HF: 'Je lis, tu cuisines.', P2: 'N’oublions rien.', P4: 'Bravo pour chaque geste anti-gaspi.', P5: 'Règle tout à ton goût.' },
  ar: { A: 'ماذا يوجد في الثلاجة؟', B: 'لنتصفح الوصفات.', C: 'ما رأيك في فكرة لليوم؟', D: 'دفترك جاهز.', E: 'هيا نطبخ مع الصغار.', F: 'هيا يا شيف!', HF: 'أنا أقرأ وأنت تطبخ.', P2: 'لا ننسى شيئًا.', P4: 'أحسنت في تقليل الهدر.', P5: 'اضبط كل شيء كما تحب.' },
  en: { A: 'What’s in the fridge?', B: 'Let’s browse the recipes.', C: 'An idea for today?', D: 'Your notebook is ready.', E: 'Cooking with the little ones?', F: 'Let’s go, chef!', HF: 'I read, you cook.', P2: 'Let’s not forget anything.', P4: 'Well done for wasting less.', P5: 'Set things up your way.' },
};

export function mascotSrc(lang: LangCode, route: RouteId): string {
  return `./assets/mascot/m${((ROUTES.indexOf(route) + LANG_OFFSET[lang]) % 9) + 1}.webp`;
}

export function Mascot({ lang, route }: { lang: LangCode; route: RouteId }) {
  return (
    <div className="kc-mascot kc-no-print">
      <img src={mascotSrc(lang, route)} alt="" width={64} height={64} />
      <p>{PHRASES[lang][route]}</p>
    </div>
  );
}
