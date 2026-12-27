import {
  Baby,
  BookOpen,
  CheckCircle2,
  FileDown,
  Gamepad2,
  Pause,
  Play,
  Refrigerator,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { NAV_TOOLTIPS } from '../../core/navTooltips';
import type { LangCode, SoundKey } from '../../types/shell';
import type {
  FridgeItem,
  LocalizedText,
  ShoppingListItem,
} from '../../types/fridge';
import { STARTER_INGREDIENTS } from '../../data/tabAData';
import { pickRotation } from '../../core/rotation';
import { getFreshnessInfo } from '../../core/fridgeUtils';
import { playSound } from '../../core/audio';
import { kcStore } from '../../core/storage';
import { stopSpeech, toggleRecipeSpeech, type TTSStatus } from '../../core/tts';
import { TRANSLATIONS } from '../../core/i18n';
import { TAB_E_I18N } from '../../core/tabEI18n';
import { ElectronicTimer } from '../ElectronicTimer';
import type { TabASectionId } from '../tabB/TabBCatalogue';

const KIDS_COMPLETED_KEY = 'kc_kids_completed';
const KIDS_QUIZ_SCORE_KEY = 'kc_kids_quiz_score';
const KIDS_PARENTAL_KEY = 'kc_kids_parental_mode';

interface KidsWorkshop {
  id: string;
  ageRange: string;
  level: 'little' | 'junior';
  minutes: number;
  title: LocalizedText;
  description: LocalizedText;
  ingredientIds: string[];
  steps: Record<LangCode, string[]>;
}

const KIDS_WORKSHOPS: readonly KidsWorkshop[] = [
  {
    id: 'k1',
    ageRange: '4–7',
    level: 'little',
    minutes: 10,
    title: {
      fr: 'Bols de yaourt arc-en-ciel',
      ar: 'أطباق الزبادي الملونة',
      en: 'Rainbow Yogurt Bowls',
    },
    description: {
      fr: 'Mélange frais sans cuisson pour apprendre à assembler les couleurs et les textures.',
      ar: 'تحضير بارد بدون فرن ليتعلم الأطفال تنسيق الألوان والنكهات بسهولة.',
      en: 'No-cook fresh bowl to practice mixing colors and textures safely.',
    },
    ingredientIds: ['yogurt', 'carrot', 'lemon'],
    steps: {
      fr: [
        'Déposer le yaourt nature dans deux petits bols.',
        'Ajouter des rubans de carotte râpée préparés par un adulte.',
        'Presser quelques gouttes de citron et mélanger doucement.',
      ],
      ar: [
        'ضع الزبادي الطبيعي في طبقين صغيرين.',
        'أضف الجزر المبشور الذي جهّزه أحد الكبار.',
        'اعصر قطرات قليلة من الليمون وحرّك برفق.',
      ],
      en: [
        'Spoon plain yogurt into two small bowls.',
        'Top with grated carrot ribbons prepared by an adult.',
        'Squeeze a few drops of lemon and stir gently.',
      ],
    },
  },
  {
    id: 'k2',
    ageRange: '6–10',
    level: 'junior',
    minutes: 15,
    title: {
      fr: 'Mini-brochettes tomates & fromage',
      ar: 'أعواد الطماطم والجبن الصغيرة',
      en: 'Mini Tomato & Cheese Skewers',
    },
    description: {
      fr: 'Atelier de motricité amusant sans couteau tranchant ni cuisson chaude.',
      ar: 'نشاط ممتع لترتيب المكونات بدون سكين حاد أو حرارة.',
      en: 'Fun hands-on assembly activity with no sharp knives or hot stove.',
    },
    ingredientIds: ['tomato', 'cheese', 'olive_oil', 'parsley'],
    steps: {
      fr: [
        'Rincer délicatement les tomates et le persil frais.',
        'Alterner cubes de fromage et tomates sur des bâtonnets à bout rond.',
        'Décorer avec un filet d’huile d’olive et quelques feuilles de persil.',
      ],
      ar: [
        'اغسل الطماطم والبقدونس الطازج بلطف.',
        'رتب مكعبات الجبن والطماطم بالتناوب على أعواد آمنة غير حادة.',
        'أضف لمسة خفيفة من زيت الزيتون وأوراق البقدونس.',
      ],
      en: [
        'Gently rinse the tomatoes and fresh parsley.',
        'Alternate cheese cubes and tomatoes on blunt skewers.',
        'Finish with a light drizzle of olive oil and parsley leaves.',
      ],
    },
  },
  {
    id: 'k3',
    ageRange: '7–12',
    level: 'junior',
    minutes: 20,
    title: {
      fr: 'Tartines rigolotes aux œufs & épinards',
      ar: 'شرائح الخبز المرحة بالبيض والسبانخ',
      en: 'Happy Egg & Spinach Toasts',
    },
    description: {
      fr: 'Premiers gestes d’assaisonnement doux avec accompagnement d’un adulte pour la cuisson.',
      ar: 'تجربة أولى للتتبيل اللطيف بمشاركة أحد الكبار أثناء الطهي.',
      en: 'First gentle seasoning practice with an adult supervising the warm pan.',
    },
    ingredientIds: ['eggs', 'spinach', 'butter', 'cheese'],
    steps: {
      fr: [
        'Casser les œufs dans un bol et les battre à la fourchette.',
        'L’adulte fait fondre le beurre et les épinards à feu doux.',
        'Assembler sur les tartines et saupoudrer un peu de fromage râpé.',
      ],
      ar: [
        'اكسر البيض في وعاء واخفقه بالشوكة بلطف.',
        'يتولى أحد الكبار تذويب الزبدة وتذبيل السبانخ على نار هادئة.',
        'وزّع الخليط على الشرائح ورش قليلاً من الجبن المبشور.',
      ],
      en: [
        'Crack the eggs into a bowl and whisk gently with a fork.',
        'An adult melts the butter and wilts spinach over low heat.',
        'Spoon onto warm toast and sprinkle a little grated cheese.',
      ],
    },
  },
  {
    id: 'k4',
    ageRange: '5–9',
    level: 'little',
    minutes: 12,
    title: {
      fr: 'Sourie-assiette de légumes croquants',
      ar: 'طبق الخضروات المقرمشة المبتسم',
      en: 'Smiley Crunchy Veggie Plate',
    },
    description: {
      fr: 'Idéal pour découvrir les légumes frais de saison et éviter le gaspillage.',
      ar: 'طريقة مرحة لتذوق الخضروات الطازجة وتجنب هدر الطعام.',
      en: 'Playful way to explore fresh veggies and prevent fridge waste.',
    },
    ingredientIds: ['carrot', 'bell_pepper', 'zucchini', 'yogurt', 'cumin'],
    steps: {
      fr: [
        'Mélanger le yaourt avec une petite pincée de cumin pour la sauce.',
        'Disposer les bâtonnets de légumes pour former un visage souriant.',
        'Tremper les légumes croquants dans la sauce au yaourt.',
      ],
      ar: [
        'امزج الزبادي مع رشة صغيرة من الكمون لتحضير صلصة الغمس.',
        'رتّب أصابع الخضروات على الطبق بشكل وجه مبتسم.',
        'اغمس الخضروات المقرمشة في الصلصة اللذيذة.',
      ],
      en: [
        'Stir plain yogurt with a tiny pinch of cumin for a dip.',
        'Arrange veggie sticks on a plate to build a smiling face.',
        'Dip the crunchy veggies into your homemade yogurt sauce.',
      ],
    },
  },
];

interface QuizQuestion {
  id: string;
  question: LocalizedText;
  options: Record<LangCode, string[]>;
  correctIndex: number;
  tip: LocalizedText;
}

const QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 'q1',
    question: {
      fr: 'Que faut-il faire avant de commencer un atelier de cuisine ?',
      ar: 'ما هي أول خطوة قبل البدء في الطبخ؟',
      en: 'What is the very first step before starting to cook?',
    },
    options: {
      fr: ['Se laver les mains au savon', 'Allumer le four très fort', 'Goûter le sel'],
      ar: ['غسل اليدين بالماء والصابون', 'تشغيل الفرن على أعلى حرارة', 'تذوق الملح'],
      en: ['Wash hands with soap', 'Turn the oven up high', 'Taste raw salt'],
    },
    correctIndex: 0,
    tip: {
      fr: 'Des mains propres gardent tous les aliments sains !',
      ar: 'الأيدي النظيفة تحافظ على سلامة الطعام دائماً!',
      en: 'Clean hands keep every dish safe and healthy!',
    },
  },
  {
    id: 'q2',
    question: {
      fr: 'Quel geste aide le plus à éviter le gaspillage alimentaire ?',
      ar: 'أي تصرف يساعد أكثر في منع هدر الطعام؟',
      en: 'Which habit helps the most to avoid food waste?',
    },
    options: {
      fr: ['Jeter dès le premier pli', 'Cuisiner d’abord les légumes urgents', 'Acheter sans regarder le frigo'],
      ar: ['رمي الخضار فوراً', 'استخدام الخضار القريبة انتهاءً أولاً', 'الشراء دون تفقد الثلاجة'],
      en: ['Throw away slightly soft veggies', 'Cook expiring veggies first', 'Shop without checking the fridge'],
    },
    correctIndex: 1,
    tip: {
      fr: 'Les légumes pressés font de délicieuses soupes et omelettes !',
      ar: 'الخضروات الطازجة القريبة الانتهاء مثالية للشوربات والأومليت!',
      en: 'Use-soon veggies taste awesome in soups and omelettes!',
    },
  },
  {
    id: 'q3',
    question: {
      fr: 'Qui doit manipuler les couteaux pointus et le four chaud ?',
      ar: 'من الذي يجب أن يستخدم السكاكين الحادة والفرن الساخن؟',
      en: 'Who should handle sharp knives and the hot oven?',
    },
    options: {
      fr: ['Un adulte', 'Le plus pressé', 'Personne ne surveille'],
      ar: ['أحد الكبار / الوالدين', 'الأكثر استعجالاً', 'أي طفل بمفرده'],
      en: ['An adult', 'Whoever finishes fastest', 'No supervision needed'],
    },
    correctIndex: 0,
    tip: {
      fr: 'Les grands gèrent la chaleur, les juniors préparent la créativité !',
      ar: 'الكبار يتعاملون مع الحرارة، والصغار يبدعون في التحضير!',
      en: 'Adults handle the heat while junior chefs handle creativity!',
    },
  },
];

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

function loadCompleted(): string[] {
  const raw = kcStore.get(KIDS_COMPLETED_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

interface TabEKidsProps {
  lang: LangCode;
  stock: FridgeItem[];
  onMergeToShoppingList: (items: ShoppingListItem[]) => number;
  onJumpToTabA: (section: TabASectionId) => void;
  onOpenP2: () => void;
}

type SubTabEId = 'section-e1' | 'section-e2' | 'section-e3';

export function TabEKids({
  lang,
  stock,
  onMergeToShoppingList,
  onJumpToTabA,
  onOpenP2,
}: TabEKidsProps) {
  const e = TAB_E_I18N[lang];

  const [activeSubTab, setActiveSubTab] = useState<SubTabEId>('section-e1');
  const [rotation] = useState(() => pickRotation('kids', KIDS_WORKSHOPS, 2));
  const [completedIds, setCompletedIds] = useState<string[]>(() => loadCompleted());
  const [parentalMode, setParentalMode] = useState<boolean>(() => {
    const raw = kcStore.get(KIDS_PARENTAL_KEY);
    return raw === null ? true : raw === 'true';
  });
  const [timers, setTimers] = useState<Record<string, TimerState>>({});

  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    const raw = Number.parseInt(kcStore.get(KIDS_QUIZ_SCORE_KEY) ?? '0', 10);
    return Number.isFinite(raw) ? raw : 0;
  });
  const [quizFinished, setQuizFinished] = useState(false);

  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);
  const [audioNote, setAudioNote] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    kcStore.set(KIDS_COMPLETED_KEY, JSON.stringify(completedIds));
  }, [completedIds]);

  useEffect(() => {
    kcStore.set(KIDS_PARENTAL_KEY, parentalMode ? 'true' : 'false');
  }, [parentalMode]);

  useEffect(() => {
    stopSpeech(false);
    setSpeakingId(null);
    setTtsNotice(null);
    return () => {
      stopSpeech(false);
    };
  }, [lang]);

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

  const scrollTo = (id: SubTabEId) => {
    setActiveSubTab(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const getTimer = (w: KidsWorkshop): TimerState =>
    timers[w.id] ?? { remainingSec: w.minutes * 60, running: false, finished: false };

  const toggleTimer = (w: KidsWorkshop) => {
    setTimers((prev) => {
      const cur = prev[w.id] ?? { remainingSec: w.minutes * 60, running: false, finished: false };
      if (cur.remainingSec === 0) {
        return { ...prev, [w.id]: { remainingSec: w.minutes * 60, running: true, finished: false } };
      }
      return { ...prev, [w.id]: { ...cur, running: !cur.running, finished: false } };
    });
  };

  const resetTimer = (w: KidsWorkshop) => {
    setTimers((prev) => ({
      ...prev,
      [w.id]: { remainingSec: w.minutes * 60, running: false, finished: false },
    }));
  };

  const handleMarkDone = (w: KidsWorkshop) => {
    setCompletedIds((prev) => {
      if (prev.includes(w.id)) return prev.filter((id) => id !== w.id);
      setFeedback(e.feedback.workshopDone(w.title[lang]));
      return [w.id, ...prev];
    });
  };

  const handleSpeak = (w: KidsWorkshop) => {
    setTtsNotice(null);
    void toggleRecipeSpeech({
      id: `e1-${w.id}`,
      textParts: [w.title[lang], w.description[lang], ...w.steps[lang]],
      lang,
      onStateChange: (activeId, status: TTSStatus) => {
        setSpeakingId(activeId);
        if (status === 'unavailable') setTtsNotice(e.ttsMessages.unavailable);
        else if (status === 'no-voice') setTtsNotice(e.ttsMessages.noArabicVoice);
        else if (status === 'error') setTtsNotice(e.ttsMessages.error);
      },
    });
  };

  const handleAudioCue = async (cue: SoundKey) => {
    const filename = `${cue}.mp3`;
    const ok = await playSound(cue);
    setAudioNote(ok ? e.audioCues.played(filename) : e.audioCues.skipped(filename));
  };

  const handleSendMissing = (w: KidsWorkshop) => {
    const available = new Set(
      stock
        .filter((i) => i.quantity > 0 && getFreshnessInfo(i.expiryDate).status !== 'expired')
        .map((i) => i.catalogId)
        .filter((id): id is string => Boolean(id))
    );
    const missing: ShoppingListItem[] = [];
    for (const id of w.ingredientIds) {
      if (available.has(id)) continue;
      const ref = STARTER_INGREDIENTS.find((item) => item.id === id);
      if (!ref) continue;
      missing.push({
        id: `shop-${ref.id}`,
        catalogId: ref.id,
        name: ref.name[lang],
        category: ref.category,
        quantity: ref.defaultQty,
        unit: ref.unit[lang],
        checked: false,
        source: 'Tab E',
      });
    }
    if (missing.length === 0) {
      setFeedback(e.feedback.noMissing);
      return;
    }
    const count = onMergeToShoppingList(missing);
    setFeedback(e.feedback.sentToP2(count));
  };

  const currentQuestion = QUIZ_QUESTIONS[quizIndex];

  const handleAnswer = (optionIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionIdx);
    if (optionIdx === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 >= QUIZ_QUESTIONS.length) {
      setQuizFinished(true);
      if (score > bestScore) {
        setBestScore(score);
        kcStore.set(KIDS_QUIZ_SCORE_KEY, String(score));
      }
      void playSound('done');
    } else {
      setQuizIndex((i) => i + 1);
      setSelectedOption(null);
    }
  };

  const handleResetQuiz = () => {
    setQuizIndex(0);
    setSelectedOption(null);
    setScore(0);
    setQuizFinished(false);
  };

  const subTabs: ReadonlyArray<{ id: SubTabEId; label: string }> = [
    { id: 'section-e1', label: e.subTabs.e1 },
    { id: 'section-e2', label: e.subTabs.e2 },
    { id: 'section-e3', label: e.subTabs.e3 },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header block — bounded Master_Style craft trim + S2–S5 clay icon */}
      <div className="kc-craft-frame kc-no-print rounded-3xl">
        <div className="kc-craft-header-strip flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-4">
            <span className="kc-clay-icon h-12 w-12 sm:h-14 sm:w-14" aria-hidden="true">
              <Baby className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2} />
            </span>
            <div>
              <span className="kc-craft-badge inline-block rounded-md px-2 py-0.5 text-[11px] font-bold tabular-nums">
                {e.codeBadge}
              </span>
              <h1 className="kc-title-dominant mt-1.5 text-balance text-2xl font-bold tracking-tight sm:text-3xl">
                {e.title}
              </h1>
              <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">{e.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { target: 'section-a1' as const, icon: Refrigerator, tip: NAV_TOOLTIPS[lang].fridge },
                { target: 'section-a3' as const, icon: BookOpen, tip: NAV_TOOLTIPS[lang].recipes },
                { target: 'section-a4' as const, icon: FileDown, tip: NAV_TOOLTIPS[lang].export },
              ]
            ).map(({ target, icon: GwIcon, tip }) => (
              <button
                key={target}
                type="button"
                title={tip.tooltip}
                aria-label={`${tip.label} — ${tip.tooltip}`}
                onClick={() => onJumpToTabA(target)}
                className="kc-subtab-tag kc-focus-ring !min-h-[40px] !px-3 !pe-6 text-xs"
              >
                <GwIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={2.1} />
                <span>{tip.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* S1_1.jpg / S1.jpg Stitched Tag Sub-tabs (Missing ingredients always visible) */}
        <div className="px-4 py-3 sm:px-6" style={{ backgroundColor: 'var(--kc-surface-raised)' }}>
          <nav className="kc-subtab-strip" aria-label={e.subNavAria}>
            {subTabs.map((st) => {
              const tip =
                st.id === 'section-e1'
                  ? NAV_TOOLTIPS[lang].kidsWorkshop
                  : st.id === 'section-e2'
                  ? NAV_TOOLTIPS[lang].kidsGuided
                  : NAV_TOOLTIPS[lang].kidsSafety;
              const StIcon =
                st.id === 'section-e1' ? Baby : st.id === 'section-e2' ? Gamepad2 : ShieldCheck;
              return (
                <button
                  key={st.id}
                  type="button"
                  title={tip.tooltip}
                  aria-label={`${tip.label} — ${tip.tooltip}`}
                  onClick={() => scrollTo(st.id)}
                  aria-current={activeSubTab === st.id ? 'true' : undefined}
                  className={`kc-subtab-tag kc-focus-ring${activeSubTab === st.id ? ' is-active' : ''}`}
                >
                  <StIcon className="h-4 w-4 shrink-0" strokeWidth={2.1} />
                  <span>{tip.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              title={NAV_TOOLTIPS[lang].missing.tooltip}
              aria-label={`${NAV_TOOLTIPS[lang].missing.label} — ${NAV_TOOLTIPS[lang].missing.tooltip}`}
              onClick={onOpenP2}
              className="kc-subtab-tag is-p2 kc-focus-ring"
            >
              <ShoppingCart className="h-4 w-4 shrink-0" strokeWidth={2.1} />
              <span>{NAV_TOOLTIPS[lang].missing.label}</span>
            </button>
          </nav>
        </div>
      </div>

      {/* Non-blocking live feedback / TTS notice */}
      {(feedback || ttsNotice) && (
        <div
          role="status"
          className="kc-surface-soft kc-no-print flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs font-semibold sm:text-sm"
          style={{ color: 'var(--kc-text)' }}
        >
          <span>{ttsNotice ?? feedback}</span>
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              setTtsNotice(null);
            }}
            aria-label={TRANSLATIONS[lang].closeLabel}
            className="kc-btn-b2 kc-focus-ring h-8 w-8 p-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* E.1 Junior Workshops & Visual Timers */}
      <section
        id="section-e1"
        aria-labelledby="e1-title"
        className="kc-craft-frame scroll-mt-20 rounded-3xl"
      >
        <div className="kc-craft-header-strip flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
              <Baby className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <span className="kc-craft-badge rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums">
                {e.sectionCodes.e1}
              </span>
              <h2
                id="e1-title"
                className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
              >
                {e.e1Title}
              </h2>
              <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">{e.e1Subtitle}</p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {rotation.map((w) => {
              const timer = getTimer(w);
              const totalSec = w.minutes * 60;
              const pct = Math.min(100, Math.max(0, Math.round(((totalSec - timer.remainingSec) / totalSec) * 100)));
              const isDone = completedIds.includes(w.id);
              const isSpeaking = speakingId === `e1-${w.id}`;

              return (
                <article key={w.id} className="kc-recipe-card">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                      <span className="kc-craft-badge rounded-md px-2 py-0.5 text-[11px] tabular-nums">
                        {e.ageBadge(w.ageRange)}
                      </span>
                      {isDone && (
                        <span className="kc-badge-fresh inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold">
                          <CheckCircle2 className="h-3 w-3" />
                          {e.completedBadge}
                        </span>
                      )}
                    </div>

                    <h3 className="kc-title-dominant mt-2 text-lg font-bold leading-snug">
                      {w.title[lang]}
                    </h3>
                    <p className="kc-subtitle-dominant mt-1 text-sm leading-relaxed">
                      {w.description[lang]}
                    </p>

                    {/* 3 recessed metric tiles */}
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      <div className="kc-metric-tile">
                        <div className="text-[11px] font-medium" style={{ color: 'var(--kc-text-muted)' }}>
                          {e.tiles.time}
                        </div>
                        <div className="mt-0.5 text-sm font-bold tabular-nums" style={{ color: 'var(--kc-text)' }}>
                          {w.minutes} {e.minutesShort}
                        </div>
                      </div>
                      <div className="kc-metric-tile">
                        <div className="text-[11px] font-medium" style={{ color: 'var(--kc-text-muted)' }}>
                          {e.tiles.level}
                        </div>
                        <div className="mt-0.5 text-sm font-bold" style={{ color: 'var(--kc-text)' }}>
                          {e.levels[w.level]}
                        </div>
                      </div>
                      <div className={`kc-metric-tile${timer.finished ? ' is-highlight' : ''}`}>
                        <div className="text-[11px] font-medium" style={{ color: 'var(--kc-text-muted)' }}>
                          {e.tiles.timer}
                        </div>
                        <div
                          className="mt-0.5 font-mono text-sm font-bold tabular-nums"
                          style={{ color: timer.finished ? '#2c4a26' : 'var(--kc-text)' }}
                        >
                          {formatMMSS(timer.remainingSec)}
                        </div>
                      </div>
                    </div>

                    {/* Visual progress bar for kids timer */}
                    <div
                      className="mt-3 h-2 w-full overflow-hidden rounded-full"
                      style={{ backgroundColor: 'var(--kc-surface-inset)' }}
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: 'var(--kc-accent)',
                        }}
                      />
                    </div>

                    <div className="mt-4">
                      <h4 className="text-xs font-bold" style={{ color: 'var(--kc-text)' }}>
                        {e.stepsLabel}
                      </h4>
                      <ol className="mt-2 space-y-1.5 text-xs leading-relaxed" style={{ color: 'var(--kc-text)' }}>
                        {w.steps[lang].map((step, i) => (
                          <li key={step} className="flex items-start gap-2">
                            <span
                              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums"
                              style={{ backgroundColor: 'var(--kc-accent-soft)', color: 'var(--kc-text)' }}
                            >
                              {i + 1}
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  {/* B2 beveled controls */}
                  <div
                    className="kc-no-print mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5"
                    style={{ borderColor: 'var(--kc-border)' }}
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleTimer(w)}
                        className="kc-btn-b2 kc-focus-ring min-h-[38px] px-2.5 text-xs"
                      >
                        {timer.running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        <span>{timer.running ? e.actions.timerPause : e.actions.timerStart}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => resetTimer(w)}
                        aria-label={e.actions.timerReset}
                        className="kc-btn-b2 kc-focus-ring h-[38px] w-[38px] p-0"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSpeak(w)}
                        aria-pressed={isSpeaking}
                        className="kc-btn-b2 kc-focus-ring min-h-[38px] px-2.5 text-xs"
                      >
                        {isSpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                        <span>{isSpeaking ? e.actions.stopSpeak : e.actions.speak}</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSendMissing(w)}
                        className="kc-btn-b2 kc-focus-ring min-h-[38px] px-2.5 text-xs"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        <span>{e.actions.sendIngredientsP2}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMarkDone(w)}
                        aria-pressed={isDone}
                        className={`${isDone ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring min-h-[38px] px-3 text-xs`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{isDone ? e.actions.doneSaved : e.actions.markDone}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Shared Electronic Timer (Kids friendly variant) */}
      <ElectronicTimer lang={lang} variant="kids" sectionId="section-e-timer" />

      {/* E.2 Educational Culinary Quiz */}
      <section
        id="section-e2"
        aria-labelledby="e2-title"
        className="kc-craft-frame scroll-mt-20 rounded-3xl"
      >
        <div className="kc-craft-header-strip flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
              <Gamepad2 className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="kc-craft-badge rounded-md px-2 py-0.5 tabular-nums">
                  {e.sectionCodes.e2}
                </span>
                <span style={{ color: 'var(--kc-text-muted)' }}>
                  {e.quiz.scoreLabel(bestScore, QUIZ_QUESTIONS.length)}
                </span>
              </div>
              <h2
                id="e2-title"
                className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
              >
                {e.e2Title}
              </h2>
              <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">{e.e2Subtitle}</p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          {quizFinished ? (
            <div className="kc-surface-inset flex flex-col items-center gap-4 rounded-2xl p-8 text-center">
              <h3 className="kc-title-dominant text-xl font-bold">{e.quiz.finishedTitle}</h3>
              <p className="text-sm" style={{ color: 'var(--kc-text-muted)' }}>
                {e.quiz.finishedText(score, QUIZ_QUESTIONS.length)}
              </p>
              <button
                type="button"
                onClick={handleResetQuiz}
                className="kc-btn-b2-primary kc-focus-ring min-h-[44px] px-5 text-sm"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{e.actions.resetQuiz}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-semibold" style={{ color: 'var(--kc-text-muted)' }}>
                <span>{e.quiz.progress(quizIndex + 1, QUIZ_QUESTIONS.length)}</span>
                <span>{e.quiz.scoreLabel(score, QUIZ_QUESTIONS.length)}</span>
              </div>

              <h3 className="kc-title-dominant text-lg font-bold">
                {currentQuestion.question[lang]}
              </h3>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {currentQuestion.options[lang].map((opt, idx) => {
                  const chosen = selectedOption === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  const highlightClass =
                    selectedOption === null
                      ? 'kc-btn-b2'
                      : isCorrect
                      ? 'kc-btn-b2-primary'
                      : chosen
                      ? 'kc-btn-b2-danger'
                      : 'kc-btn-b2';
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleAnswer(idx)}
                      disabled={selectedOption !== null}
                      className={`${highlightClass} kc-focus-ring min-h-[52px] px-4 py-3 text-start text-sm`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="kc-surface-inset flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
                  <div className="text-sm">
                    <span className="font-bold" style={{ color: 'var(--kc-text)' }}>
                      {selectedOption === currentQuestion.correctIndex ? e.quiz.correct : e.quiz.wrong}
                    </span>{' '}
                    <span style={{ color: 'var(--kc-text-muted)' }}>
                      {currentQuestion.tip[lang]}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="kc-btn-b2-primary kc-focus-ring min-h-[40px] px-4 text-xs"
                  >
                    {e.actions.nextQuestion}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* E.3 Parental Safety & Locked Audio Cues */}
      <section
        id="section-e3"
        aria-labelledby="e3-title"
        className="kc-craft-frame scroll-mt-20 rounded-3xl"
      >
        <div className="kc-craft-header-strip flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
              <ShieldCheck className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <span className="kc-craft-badge rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums">
                {e.sectionCodes.e3}
              </span>
              <h2
                id="e3-title"
                className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
              >
                {e.e3Title}
              </h2>
              <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">{e.e3Subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={parentalMode}
            onClick={() => setParentalMode((p) => !p)}
            className={`${parentalMode ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring min-h-[44px] px-4 text-xs`}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{e.safety.parentalLockLabel}</span>
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-7">
          <p className="kc-surface-inset rounded-2xl p-4 text-sm font-medium" style={{ color: 'var(--kc-text)' }}>
            {parentalMode ? e.safety.parentalLockOn : e.safety.parentalLockOff}
          </p>

          <div>
            <h3 className="kc-title-dominant text-sm font-bold">{e.safety.rulesTitle}</h3>
            <ul className="mt-3 space-y-2 text-sm" style={{ color: 'var(--kc-text)' }}>
              {e.safety.rules.map((rule) => (
                <li
                  key={rule}
                  className="flex items-start gap-2.5 rounded-xl border px-4 py-2.5"
                  style={{ backgroundColor: 'var(--kc-bg)', borderColor: 'var(--kc-border)' }}
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--kc-accent)' }} />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="kc-no-print border-t pt-5" style={{ borderColor: 'var(--kc-border)' }}>
            <span className="kc-title-dominant mb-2 block text-xs font-bold">
              {e.audioCues.title}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleAudioCue('prep')}
                className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
              >
                {e.audioCues.prep}
              </button>
              <button
                type="button"
                onClick={() => void handleAudioCue('oven')}
                className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
              >
                {e.audioCues.oven}
              </button>
              <button
                type="button"
                onClick={() => void handleAudioCue('done')}
                className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
              >
                {e.audioCues.done}
              </button>
            </div>
            {audioNote && (
              <p className="mt-2 text-xs font-medium" style={{ color: 'var(--kc-text-muted)' }} role="status">
                {audioNote}
              </p>
            )}
          </div>

          <p className="text-xs" style={{ color: 'var(--kc-text-muted)' }}>
            {e.storageNote}
          </p>
        </div>
      </section>
    </div>
  );
}
