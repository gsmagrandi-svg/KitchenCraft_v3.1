import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ChefHat,
  Copy,
  Download,
  FileDown,
  FileJson,
  Flame,
  Mail,
  Minus,
  Pause,
  Play,
  Plus,
  Printer,
  Refrigerator,
  RotateCcw,
  ShoppingCart,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { NAV_TOOLTIPS } from '../../core/navTooltips';
import type { LangCode, SoundKey } from '../../types/shell';
import type {
  FridgeItem,
  LocalizedText,
  ShoppingListItem,
} from '../../types/fridge';
import { STARTER_INGREDIENTS } from '../../data/tabAData';
import { pickRotation } from '../../core/rotation';
import { getFreshnessInfo, triggerFileDownload } from '../../core/fridgeUtils';
import { playSound } from '../../core/audio';
import { kcStore } from '../../core/storage';
import { stopSpeech, toggleRecipeSpeech, type TTSStatus } from '../../core/tts';
import { TAB_F_I18N } from '../../core/tabFI18n';
import { ElectronicTimer } from '../ElectronicTimer';
import type { TabASectionId } from '../tabB/TabBCatalogue';

const CHEF_FAVS_KEY = 'kc_chef_favorites';
const CHEF_NOTES_KEY = 'kc_chef_notes';

interface ChefTechnique {
  id: string;
  minutes: number;
  temp: LocalizedText;
  level: 'core' | 'pro';
  title: LocalizedText;
  description: LocalizedText;
  steps: Record<LangCode, string[]>;
}

interface ChefNote {
  id: string;
  text: string;
  createdAt: string;
}

const CHEF_TECHNIQUES: readonly ChefTechnique[] = [
  {
    id: 't1',
    minutes: 12,
    temp: { fr: 'Feu doux', ar: 'نار هادئة', en: 'Low heat' },
    level: 'core',
    title: {
      fr: 'Suer & compoter les oignons',
      ar: 'تذبيل البصل ببطء',
      en: 'Sweating & Softening Onions',
    },
    description: {
      fr: 'Base aromatique sucrée sans coloration brûlée pour soupes, sauces et poêlées.',
      ar: 'قاعدة عطرية حلوة المذاق دون احتراق للشوربات والصلصات.',
      en: 'Sweet aromatic base without harsh browning for soups, sauces, and pans.',
    },
    steps: {
      fr: [
        'Émincer finement et régulièrement les oignons.',
        'Chauffer l’huile d’olive à feu doux et ajouter une pincée de sel.',
        'Remuer 10 à 12 min jusqu’à transparence souple.',
      ],
      ar: [
        'قطّع البصل إلى شرائح رفيعة ومتساوية.',
        'سخّن زيت الزيتون على نار هادئة مع رشة ملح خفيفة.',
        'قلّب 10 إلى 12 دقيقة حتى يصبح البصل شفافاً وطرياً.',
      ],
      en: [
        'Slice onions evenly and finely.',
        'Warm olive oil on low heat with a pinch of salt.',
        'Stir gently for 10–12 minutes until silky and translucent.',
      ],
    },
  },
  {
    id: 't2',
    minutes: 18,
    temp: { fr: '200 °C', ar: '200 درجة', en: '200 °C' },
    level: 'core',
    title: {
      fr: 'Rôtissage haute chaleur des légumes',
      ar: 'شوي الخضروات على حرارة عالية',
      en: 'High-Heat Vegetable Roasting',
    },
    description: {
      fr: 'Caramélisation dorée à l’extérieur et cœur fondant pour sauver les légumes de fin de semaine.',
      ar: 'تحمير ذهبي من الخارج وطراوة من الداخل لاستغلال خضروات نهاية الأسبوع.',
      en: 'Golden caramelized edges and tender centers to rescue late-week veggies.',
    },
    steps: {
      fr: [
        'Couper les légumes en morceaux de taille identique et bien les espacer.',
        'Enrober d’huile d’olive, cumin ou paprika.',
        'Rôtir 18 min sans superposer pour favoriser le doré.',
      ],
      ar: [
        'قطّع الخضروات بأحجام متساوية ووزّعها متباعدة في الصينية.',
        'غلّفها بزيت الزيتون والكمون أو البابريكا.',
        'اشوِها 18 دقيقة دون تكديس للحصول على لون ذهبي.',
      ],
      en: [
        'Cut vegetables into uniform pieces and space them out on the tray.',
        'Toss with olive oil and cumin or paprika.',
        'Roast for 18 minutes without crowding for crisp browning.',
      ],
    },
  },
  {
    id: 't3',
    minutes: 15,
    temp: { fr: 'Frémissement', ar: 'غليان هادئ', en: 'Gentle simmer' },
    level: 'pro',
    title: {
      fr: 'Réduction & équilibre d’une sauce tomate',
      ar: 'تكثيف وتوازن صلصة الطماطم',
      en: 'Reducing & Balancing Tomato Sauce',
    },
    description: {
      fr: 'Concentrer naturellement les saveurs et corriger l’acidité sans excès de sucre.',
      ar: 'تركيز النكهات طبيعياً وموازنة الحموضة بدون سكر زائد.',
      en: 'Naturally concentrate flavors and soften acidity without heavy sugar.',
    },
    steps: {
      fr: [
        'Laisser frémir à découvert pendant 15 min.',
        'Goûter et équilibrer avec un filet d’huile d’olive ou une noix de beurre.',
        'Ajuster poivre noir et herbes fraîches hors du feu.',
      ],
      ar: [
        'اترك الصلصة على نار هادئة مكشوفة لمدة 15 دقيقة.',
        'تذوّق ووازن النكهة بقليل من زيت الزيتون أو قطعة زبدة.',
        'أضف الفلفل الأسود والأعشاب الطازجة بعد إطفاء النار.',
      ],
      en: [
        'Simmer uncovered for 15 minutes until glossy and thickened.',
        'Taste and round acidity with olive oil or a knob of butter.',
        'Finish with black pepper and fresh herbs off the heat.',
      ],
    },
  },
  {
    id: 't4',
    minutes: 8,
    temp: { fr: 'Hors du feu', ar: 'خارج النار', en: 'Off heat' },
    level: 'pro',
    title: {
      fr: 'Émulsion express citron & huile d’olive',
      ar: 'صلصة متجانسة سريعة بالليمون وزيت الزيتون',
      en: 'Quick Lemon & Olive Oil Emulsion',
    },
    description: {
      fr: 'Liaison brillante et parfumée pour relever instantanément légumes rôtis, poissons ou salades.',
      ar: 'صلصة لامعة ومنعشة لإبراز طعم الخضار المشوية والأسماك والسلطات.',
      en: 'Glossy bright dressing to lift roasted veggies, fish, or crisp salads.',
    },
    steps: {
      fr: [
        'Mélanger jus de citron, pincée de sel et poivre noir.',
        'Verser l’huile d’olive en filet continu tout en fouettant.',
        'Rectifier avec un peu de yaourt nature pour une texture crémeuse.',
      ],
      ar: [
        'اخلط عصير الليمون مع رشة ملح وفلفل أسود.',
        'اسكب زيت الزيتون بخيط رفيع مع الخفق المستمر.',
        'يمكن إضافة ملعقة زبادي طبيعي لقوام كريمي متوازن.',
      ],
      en: [
        'Whisk lemon juice with a pinch of salt and black pepper.',
        'Stream olive oil in slowly while whisking briskly.',
        'Swirl in a spoonful of yogurt for a creamier emulsion.',
      ],
    },
  },
];

interface SubstitutionEntry {
  id: string;
  base: LocalizedText;
  swap: LocalizedText;
  swapCatalogId: string;
  ratio: LocalizedText;
}

const SUBSTITUTIONS: readonly SubstitutionEntry[] = [
  {
    id: 's1',
    base: { fr: 'Crème fraîche', ar: 'كريمة الطبخ', en: 'Cooking cream' },
    swap: { fr: 'Yaourt nature + filet d’huile d’olive', ar: 'زبادي طبيعي مع زيت زيتون', en: 'Plain yogurt + olive oil' },
    swapCatalogId: 'yogurt',
    ratio: { fr: '1 pour 1', ar: 'نسبة 1 إلى 1', en: '1 : 1' },
  },
  {
    id: 's2',
    base: { fr: 'Beurre', ar: 'زبدة', en: 'Butter' },
    swap: { fr: 'Huile d’olive douce', ar: 'زيت زيتون', en: 'Olive oil' },
    swapCatalogId: 'olive_oil',
    ratio: { fr: '3/4 du volume', ar: 'ثلاثة أرباع الكمية', en: '3/4 volume' },
  },
  {
    id: 's3',
    base: { fr: 'Viande hachée', ar: 'لحم مفروم', en: 'Ground beef' },
    swap: { fr: 'Pois chiches écrasés au cumin', ar: 'حمص مطبوخ بالكمون', en: 'Crushed chickpeas + cumin' },
    swapCatalogId: 'chickpeas',
    ratio: { fr: '1 pour 1', ar: 'نسبة 1 إلى 1', en: '1 : 1' },
  },
  {
    id: 's4',
    base: { fr: 'Épinards frais', ar: 'سبانخ طازجة', en: 'Fresh spinach' },
    swap: { fr: 'Courgettes râpées pressées', ar: 'كوسة مبشورة', en: 'Grated zucchini' },
    swapCatalogId: 'zucchini',
    ratio: { fr: '1 pour 1', ar: 'نسبة 1 إلى 1', en: '1 : 1' },
  },
];

const PAIRINGS: ReadonlyArray<{ id: string; combo: LocalizedText }> = [
  {
    id: 'p1',
    combo: {
      fr: 'Carotte · Cumin · Yaourt · Citron',
      ar: 'جزر · كمون · زبادي · ليمون',
      en: 'Carrot · Cumin · Yogurt · Lemon',
    },
  },
  {
    id: 'p2',
    combo: {
      fr: 'Tomate · Poivron · Ail · Paprika',
      ar: 'طماطم · فلفل · ثوم · بابريكا',
      en: 'Tomato · Bell pepper · Garlic · Paprika',
    },
  },
  {
    id: 'p3',
    combo: {
      fr: 'Poulet · Curcuma · Citron · Gingembre',
      ar: 'دجاج · كركم · ليمون · زنجبيل',
      en: 'Chicken · Turmeric · Lemon · Ginger',
    },
  },
  {
    id: 'p4',
    combo: {
      fr: 'Aubergine · Huile d’olive · Persil · Ail',
      ar: 'باذنجان · زيت زيتون · بقدونس · ثوم',
      en: 'Eggplant · Olive oil · Parsley · Garlic',
    },
  },
];

const BASE_PREP_RATIOS: ReadonlyArray<{ catalogId: string; qtyFor4: number }> = [
  { catalogId: 'olive_oil', qtyFor4: 2 },
  { catalogId: 'onion', qtyFor4: 1 },
  { catalogId: 'garlic', qtyFor4: 2 },
  { catalogId: 'cumin', qtyFor4: 1 },
  { catalogId: 'tomato', qtyFor4: 4 },
];

function loadFavs(): string[] {
  const raw = kcStore.get(CHEF_FAVS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function loadChefNotes(): ChefNote[] {
  const raw = kcStore.get(CHEF_NOTES_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (n): n is ChefNote =>
        Boolean(n) &&
        typeof n === 'object' &&
        typeof (n as ChefNote).id === 'string' &&
        typeof (n as ChefNote).text === 'string'
    );
  } catch {
    return [];
  }
}

function formatMMSS(sec: number): string {
  const safe = Math.max(0, sec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function escapeCsv(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

interface TabFChefProps {
  lang: LangCode;
  stock: FridgeItem[];
  servings: number;
  onChangeServings: (servings: number) => void;
  onMergeToShoppingList: (items: ShoppingListItem[]) => number;
  onJumpToTabA: (section: TabASectionId) => void;
  onOpenP2: () => void;
}

type SubTabFId = 'section-f1' | 'section-f2' | 'section-f3';

export function TabFChef({
  lang,
  stock,
  servings,
  onChangeServings,
  onMergeToShoppingList,
  onJumpToTabA,
  onOpenP2,
}: TabFChefProps) {
  const f = TAB_F_I18N[lang];

  const [activeSubTab, setActiveSubTab] = useState<SubTabFId>('section-f1');
  const [rotation] = useState(() => pickRotation('chef', CHEF_TECHNIQUES, 2));
  const [favIds, setFavIds] = useState<string[]>(() => loadFavs());
  const [notes, setNotes] = useState<ChefNote[]>(() => loadChefNotes());
  const [noteDraft, setNoteDraft] = useState('');

  const [timerSec, setTimerSec] = useState(12 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);
  const [audioNote, setAudioNote] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    kcStore.set(CHEF_FAVS_KEY, JSON.stringify(favIds));
  }, [favIds]);

  useEffect(() => {
    kcStore.set(CHEF_NOTES_KEY, JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    stopSpeech(false);
    setSpeakingId(null);
    setTtsNotice(null);
    return () => {
      stopSpeech(false);
    };
  }, [lang]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          void playSound('done');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const inStockCatalogIds = useMemo(() => {
    return new Set(
      stock
        .filter((i) => i.quantity > 0 && getFreshnessInfo(i.expiryDate).status !== 'expired')
        .map((i) => i.catalogId)
        .filter((id): id is string => Boolean(id))
    );
  }, [stock]);

  const scrollTo = (id: SubTabFId) => {
    setActiveSubTab(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSpeakTechnique = (tech: ChefTechnique) => {
    setTtsNotice(null);
    void toggleRecipeSpeech({
      id: `f1-${tech.id}`,
      textParts: [tech.title[lang], tech.description[lang], ...tech.steps[lang]],
      lang,
      onStateChange: (activeId, status: TTSStatus) => {
        setSpeakingId(activeId);
        if (status === 'unavailable') setTtsNotice(f.ttsMessages.unavailable);
        else if (status === 'no-voice') setTtsNotice(f.ttsMessages.noArabicVoice);
        else if (status === 'error') setTtsNotice(f.ttsMessages.error);
      },
    });
  };

  const handleToggleFav = (tech: ChefTechnique) => {
    setFavIds((prev) => {
      const exists = prev.includes(tech.id);
      setFeedback(
        exists ? f.feedback.favRemoved(tech.title[lang]) : f.feedback.favAdded(tech.title[lang])
      );
      return exists ? prev.filter((id) => id !== tech.id) : [tech.id, ...prev];
    });
  };

  const handleAddSwapToP2 = (entry: SubstitutionEntry) => {
    const ref = STARTER_INGREDIENTS.find((i) => i.id === entry.swapCatalogId);
    if (!ref) return;
    onMergeToShoppingList([
      {
        id: `shop-${ref.id}`,
        catalogId: ref.id,
        name: ref.name[lang],
        category: ref.category,
        quantity: ref.defaultQty,
        unit: ref.unit[lang],
        checked: false,
        source: 'Tab F',
      },
    ]);
    setFeedback(f.feedback.swapSentP2(ref.name[lang]));
  };

  const handleAddNote = () => {
    const clean = noteDraft.trim();
    if (!clean) return;
    setNotes((prev) => [
      { id: `cn-${Date.now()}`, text: clean, createdAt: new Date().toISOString() },
      ...prev,
    ]);
    setNoteDraft('');
    setFeedback(f.feedback.noteAdded);
  };

  const handleRemoveNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleAudioCue = async (cue: SoundKey) => {
    const filename = `${cue}.mp3`;
    const ok = await playSound(cue);
    setAudioNote(ok ? f.audioCues.played(filename) : f.audioCues.skipped(filename));
  };

  const scale = servings / 4;

  const buildTextSummary = (): string => {
    return [
      `KitchenCraft_v3.1 — ${f.title}`,
      '================================',
      `${f.servingsLabel}: ${servings}`,
      '',
      `${f.f1Title}:`,
      ...CHEF_TECHNIQUES.map((t) => `- ${t.title[lang]} (${t.minutes} ${f.minutesShort}, ${t.temp[lang]})`),
      '',
      `${f.substitutionsTitle}:`,
      ...SUBSTITUTIONS.map((s) => `- ${s.base[lang]} -> ${s.swap[lang]} (${s.ratio[lang]})`),
      '',
      `${f.chefNotesTitle}:`,
      ...(notes.length ? notes.map((n) => `- ${n.text}`) : ['- (—)']),
    ].join('\n');
  };

  const handleExportCsv = () => {
    const header = ['Section', 'Title', 'Detail', 'Meta'];
    const rows: string[][] = [];
    for (const t of CHEF_TECHNIQUES) {
      rows.push(['Technique', escapeCsv(t.title[lang]), escapeCsv(t.temp[lang]), `${t.minutes}m`]);
    }
    for (const s of SUBSTITUTIONS) {
      rows.push(['Substitution', escapeCsv(s.base[lang]), escapeCsv(s.swap[lang]), escapeCsv(s.ratio[lang])]);
    }
    for (const n of notes) {
      rows.push(['Note', escapeCsv(n.text), '', n.createdAt.slice(0, 10)]);
    }
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    triggerFileDownload(csv, 'kitchencraft_chef.csv', 'text/csv;charset=utf-8;');
    setFeedback(f.feedback.downloaded);
  };

  const handleExportJson = () => {
    const payload = {
      app: 'KitchenCraft_v3.1',
      exportedAt: new Date().toISOString(),
      servings,
      favorites: favIds,
      notes,
      techniques: CHEF_TECHNIQUES.map((t) => t.id),
    };
    triggerFileDownload(
      JSON.stringify(payload, null, 2),
      'kitchencraft_chef_backup.json',
      'application/json;charset=utf-8;'
    );
    setFeedback(f.feedback.downloaded);
  };

  const handleCopyText = async () => {
    const text = buildTextSummary();
    try {
      await navigator.clipboard.writeText(text);
      setFeedback(f.feedback.copied);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setFeedback(f.feedback.copied);
      } catch {
        setFeedback(text.slice(0, 80) + '…');
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const handlePrintPdf = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  const emailSubject = encodeURIComponent(`KitchenCraft_v3.1 — ${f.title}`);
  const emailBody = encodeURIComponent(buildTextSummary());
  const mailtoHref = `mailto:?subject=${emailSubject}&body=${emailBody}`;

  const subTabs: ReadonlyArray<{ id: SubTabFId; label: string }> = [
    { id: 'section-f1', label: f.subTabs.f1 },
    { id: 'section-f2', label: f.subTabs.f2 },
    { id: 'section-f3', label: f.subTabs.f3 },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header block — bounded Master_Style craft trim + S2–S5 clay icon */}
      <div className="kc-craft-frame kc-no-print rounded-3xl">
        <div className="kc-craft-header-strip flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-4">
            <span className="kc-clay-icon h-12 w-12 sm:h-14 sm:w-14" aria-hidden="true">
              <ChefHat className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2} />
            </span>
            <div>
              <span className="kc-craft-badge inline-block rounded-md px-2 py-0.5 text-[11px] font-bold tabular-nums">
                {f.codeBadge}
              </span>
              <h1 className="kc-title-dominant mt-1.5 text-balance text-2xl font-bold tracking-tight sm:text-3xl">
                {f.title}
              </h1>
              <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">{f.subtitle}</p>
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
          <nav className="kc-subtab-strip" aria-label={f.subNavAria}>
            {subTabs.map((st) => {
              const tip =
                st.id === 'section-f1'
                  ? NAV_TOOLTIPS[lang].chefMode
                  : st.id === 'section-f2'
                  ? NAV_TOOLTIPS[lang].chefPairings
                  : NAV_TOOLTIPS[lang].chefPrep;
              const StIcon =
                st.id === 'section-f1' ? ChefHat : st.id === 'section-f2' ? Sparkles : Flame;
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
            aria-label={f.actions.remove}
            className="kc-btn-b2 kc-focus-ring h-8 w-8 p-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* F.1 Techniques */}
      <section
        id="section-f1"
        aria-labelledby="f1-title"
        className="kc-craft-frame scroll-mt-20 rounded-3xl"
      >
        <div className="kc-craft-header-strip flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
              <Flame className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <span className="kc-craft-badge rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums">
                {f.sectionCodes.f1}
              </span>
              <h2
                id="f1-title"
                className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
              >
                {f.f1Title}
              </h2>
              <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">{f.f1Subtitle}</p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {rotation.map((tech) => {
              const isFav = favIds.includes(tech.id);
              const isSpeaking = speakingId === `f1-${tech.id}`;
              return (
                <article key={tech.id} className="kc-recipe-card">
                  <div>
                    <h3 className="kc-title-dominant text-lg font-bold leading-snug">
                      {tech.title[lang]}
                    </h3>
                    <p className="kc-subtitle-dominant mt-1 text-sm leading-relaxed">
                      {tech.description[lang]}
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2">
                      <div className="kc-metric-tile">
                        <div className="text-[11px] font-medium" style={{ color: 'var(--kc-text-muted)' }}>
                          {f.tiles.time}
                        </div>
                        <div className="mt-0.5 text-sm font-bold tabular-nums" style={{ color: 'var(--kc-text)' }}>
                          {tech.minutes} {f.minutesShort}
                        </div>
                      </div>
                      <div className="kc-metric-tile">
                        <div className="text-[11px] font-medium" style={{ color: 'var(--kc-text-muted)' }}>
                          {f.tiles.temp}
                        </div>
                        <div className="mt-0.5 text-sm font-bold" style={{ color: 'var(--kc-text)' }}>
                          {tech.temp[lang]}
                        </div>
                      </div>
                      <div className="kc-metric-tile">
                        <div className="text-[11px] font-medium" style={{ color: 'var(--kc-text-muted)' }}>
                          {f.tiles.level}
                        </div>
                        <div className="mt-0.5 text-sm font-bold" style={{ color: 'var(--kc-text)' }}>
                          {f.levels[tech.level]}
                        </div>
                      </div>
                    </div>

                    <ol className="mt-4 space-y-1.5 text-xs leading-relaxed" style={{ color: 'var(--kc-text)' }}>
                      {tech.steps[lang].map((step, i) => (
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

                  <div
                    className="kc-no-print mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5"
                    style={{ borderColor: 'var(--kc-border)' }}
                  >
                    <button
                      type="button"
                      onClick={() => handleSpeakTechnique(tech)}
                      aria-pressed={isSpeaking}
                      className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
                    >
                      {isSpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                      <span>{isSpeaking ? f.actions.stopSpeak : f.actions.speak}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleFav(tech)}
                      aria-pressed={isFav}
                      className={`${isFav ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring min-h-[38px] px-3 text-xs`}
                    >
                      {isFav ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                      <span>{isFav ? f.actions.savedFav : f.actions.saveFav}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* F.2 Pairings & Smart Substitutions */}
      <section
        id="section-f2"
        aria-labelledby="f2-title"
        className="kc-craft-frame scroll-mt-20 rounded-3xl"
      >
        <div className="kc-craft-header-strip flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
              <Sparkles className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <span className="kc-craft-badge rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums">
                {f.sectionCodes.f2}
              </span>
              <h2
                id="f2-title"
                className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
              >
                {f.f2Title}
              </h2>
              <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">{f.f2Subtitle}</p>
            </div>
          </div>
        </div>

        <div className="space-y-6 p-5 sm:p-7">
          <div>
            <h3 className="kc-title-dominant text-sm font-bold">{f.pairingsTitle}</h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PAIRINGS.map((p) => (
                <div
                  key={p.id}
                  className="kc-surface-inset rounded-2xl px-4 py-3 text-sm font-semibold"
                  style={{ color: 'var(--kc-text)' }}
                >
                  {p.combo[lang]}
                </div>
              ))}
            </div>
          </div>

          <div className="border-t pt-6" style={{ borderColor: 'var(--kc-border)' }}>
            <h3 className="kc-title-dominant text-sm font-bold">{f.substitutionsTitle}</h3>
            <div className="mt-3 space-y-2.5">
              {SUBSTITUTIONS.map((s) => {
                const inStock = inStockCatalogIds.has(s.swapCatalogId);
                return (
                  <div
                    key={s.id}
                    className="flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between"
                    style={{ backgroundColor: 'var(--kc-bg)', borderColor: 'var(--kc-border)' }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-sm font-bold" style={{ color: 'var(--kc-text)' }}>
                        <span>{s.base[lang]}</span>
                        <span style={{ color: 'var(--kc-accent)' }}>→</span>
                        <span>{s.swap[lang]}</span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--kc-text-muted)' }}>
                        <span>{s.ratio[lang]}</span>
                        <span className={`${inStock ? 'kc-badge-fresh' : 'kc-badge-soon'} rounded-md px-2 py-0.5 text-[11px] font-semibold`}>
                          {inStock ? f.stockAvailable : f.stockMissing}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAddSwapToP2(s)}
                      className="kc-btn-b2 kc-no-print kc-focus-ring min-h-[38px] shrink-0 px-3 text-xs"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" />
                      <span>{f.actions.addSwapToP2}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Shared Electronic Timer (Chef precision variant) */}
      <ElectronicTimer lang={lang} variant="chef" sectionId="section-f-timer" />

      {/* F.3 Servings 1–12, Multi-cue Audio, Notes & Exports */}
      <section
        id="section-f3"
        aria-labelledby="f3-title"
        className="kc-craft-frame scroll-mt-20 rounded-3xl"
      >
        <div className="kc-craft-header-strip flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
              <ChefHat className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <span className="kc-craft-badge rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums">
                {f.sectionCodes.f3}
              </span>
              <h2
                id="f3-title"
                className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
              >
                {f.f3Title}
              </h2>
              <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">{f.f3Subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenP2}
            className="kc-btn-b2-primary kc-no-print kc-focus-ring min-h-[42px] px-4 text-xs"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>{f.actions.goToP2}</span>
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-7">
          {/* Servings 1–12 & Timer */}
          <div className="kc-no-print flex flex-wrap items-end justify-between gap-5">
            <div>
              <span className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--kc-text)' }}>
                {f.servingsLabel}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChangeServings(Math.max(1, servings - 1))}
                  disabled={servings <= 1}
                  aria-label="-"
                  className="kc-btn-b2 kc-focus-ring h-11 w-11 p-0"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span
                  className="kc-surface-inset flex h-11 min-w-[58px] items-center justify-center rounded-xl px-3 text-lg font-bold tabular-nums"
                  style={{ color: 'var(--kc-text)' }}
                >
                  {servings}
                </span>
                <button
                  type="button"
                  onClick={() => onChangeServings(Math.min(12, servings + 1))}
                  disabled={servings >= 12}
                  aria-label="+"
                  className="kc-btn-b2 kc-focus-ring h-11 w-11 p-0"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className="kc-surface-inset flex h-11 min-w-[84px] items-center justify-center rounded-xl px-3 font-mono text-base font-bold tabular-nums"
                style={{ color: 'var(--kc-text)' }}
              >
                {formatMMSS(timerSec)}
              </span>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => (timerSec === 0 ? (setTimerSec(12 * 60), true) : !r))}
                className="kc-btn-b2 kc-focus-ring min-h-[44px] px-3.5 text-xs"
              >
                {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{timerRunning ? f.actions.timerPause : f.actions.timerStart}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setTimerSec(12 * 60);
                }}
                aria-label={f.actions.timerReset}
                className="kc-btn-b2 kc-focus-ring h-11 w-11 p-0"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Scaled base prep ratios */}
          <div>
            <h3 className="kc-title-dominant text-sm font-bold">{f.scaledIngredientsTitle}</h3>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {BASE_PREP_RATIOS.map((row) => {
                const ref = STARTER_INGREDIENTS.find((i) => i.id === row.catalogId);
                if (!ref) return null;
                const scaled = Math.max(0.5, Math.round(row.qtyFor4 * scale * 10) / 10);
                return (
                  <div key={row.catalogId} className="kc-surface-inset rounded-xl px-3.5 py-2.5 text-xs">
                    <div className="font-semibold" style={{ color: 'var(--kc-text)' }}>
                      {ref.name[lang]}
                    </div>
                    <div className="mt-0.5 font-bold tabular-nums" style={{ color: 'var(--kc-accent)' }}>
                      {scaled} {ref.unit[lang]}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chef Notes */}
          <div className="border-t pt-6" style={{ borderColor: 'var(--kc-border)' }}>
            <h3 className="kc-title-dominant text-sm font-bold">{f.chefNotesTitle}</h3>
            <div className="kc-no-print mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddNote();
                  }
                }}
                placeholder={f.chefNotePlaceholder}
                className="kc-focus-ring h-12 flex-1 rounded-xl border px-4 text-sm"
                style={{
                  borderColor: 'var(--kc-border-strong)',
                  color: 'var(--kc-text)',
                  backgroundColor: 'var(--kc-surface-raised)',
                }}
              />
              <button
                type="button"
                onClick={handleAddNote}
                className="kc-btn-b2-primary kc-focus-ring min-h-[48px] shrink-0 px-4 text-sm"
              >
                <Plus className="h-4 w-4" />
                <span>{f.actions.addNote}</span>
              </button>
            </div>
            {notes.length === 0 ? (
              <p className="mt-3 text-sm" style={{ color: 'var(--kc-text-muted)' }}>
                {f.chefNotesEmpty}
              </p>
            ) : (
              <ul className="mt-4 space-y-2">
                {notes.map((n) => (
                  <li
                    key={n.id}
                    className="kc-surface-inset flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-sm"
                  >
                    <span className="min-w-0 break-words" style={{ color: 'var(--kc-text)' }}>
                      {n.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveNote(n.id)}
                      aria-label={f.actions.remove}
                      className="kc-btn-b2-danger kc-no-print kc-focus-ring h-8 w-8 shrink-0 p-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Multi-cue locked audio */}
          <div className="kc-no-print border-t pt-5" style={{ borderColor: 'var(--kc-border)' }}>
            <span className="kc-title-dominant mb-2 block text-xs font-bold">
              {f.audioCues.title}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleAudioCue('prep')}
                className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
              >
                {f.audioCues.prep}
              </button>
              <button
                type="button"
                onClick={() => void handleAudioCue('oven')}
                className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
              >
                {f.audioCues.oven}
              </button>
              <button
                type="button"
                onClick={() => void handleAudioCue('done')}
                className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
              >
                {f.audioCues.done}
              </button>
            </div>
            {audioNote && (
              <p className="mt-2 text-xs font-medium" style={{ color: 'var(--kc-text-muted)' }} role="status">
                {audioNote}
              </p>
            )}
          </div>

          {/* Complete Exports + mailto: */}
          <div className="kc-no-print border-t pt-5" style={{ borderColor: 'var(--kc-border)' }}>
            <h3 className="kc-title-dominant text-sm font-bold">{f.exportsTitle}</h3>
            <div className="mt-3 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleExportCsv}
                className="kc-btn-b2 kc-focus-ring min-h-[42px] px-4 text-xs"
              >
                <Download className="h-4 w-4" style={{ color: 'var(--kc-accent)' }} />
                <span>{f.actions.exportCsv}</span>
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="kc-btn-b2 kc-focus-ring min-h-[42px] px-4 text-xs"
              >
                <Printer className="h-4 w-4" style={{ color: 'var(--kc-accent)' }} />
                <span>{f.actions.exportPdf}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCopyText()}
                className="kc-btn-b2 kc-focus-ring min-h-[42px] px-4 text-xs"
              >
                <Copy className="h-4 w-4" style={{ color: 'var(--kc-accent)' }} />
                <span>{f.actions.exportText}</span>
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="kc-btn-b2 kc-focus-ring min-h-[42px] px-4 text-xs"
              >
                <FileJson className="h-4 w-4" style={{ color: 'var(--kc-accent)' }} />
                <span>{f.actions.exportJson}</span>
              </button>
              <a
                href={mailtoHref}
                className="kc-btn-b2 kc-focus-ring min-h-[42px] px-4 text-xs no-underline"
              >
                <Mail className="h-4 w-4" style={{ color: 'var(--kc-accent)' }} />
                <span>{f.actions.exportEmail}</span>
              </a>
            </div>
          </div>

          <p className="text-xs" style={{ color: 'var(--kc-text-muted)' }}>
            {f.storageNote}
          </p>
        </div>
      </section>
    </div>
  );
}
