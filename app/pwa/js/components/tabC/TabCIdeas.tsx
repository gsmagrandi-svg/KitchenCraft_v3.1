import {
  Beef,
  Bookmark,
  BookmarkCheck,
  Carrot,
  Flame,
  Milk,
  Plus,
  Printer,
  Search,
  ShoppingCart,
  Shuffle,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { type ComponentType, useEffect, useMemo, useState } from 'react';
import { NAV_TOOLTIPS } from '../../core/navTooltips';
import type { LangCode, SoundKey } from '../../types/shell';
import type {
  FridgeItem,
  IngredientCategory,
  RecipeItem,
  ShoppingListItem,
} from '../../types/fridge';
import { STARTER_RECIPES } from '../../data/tabAData';
import { pickRotation } from '../../core/rotation';
import {
  computeMissingIngredientsForRecipes,
  matchStockToRecipe,
} from '../../core/fridgeUtils';
import { playSound } from '../../core/audio';
import { kcStore } from '../../core/storage';
import { stopSpeech, toggleRecipeSpeech, type TTSStatus } from '../../core/tts';
import { TAB_A_I18N } from '../../core/tabAI18n';
import { type IdeaMood, TAB_C_I18N } from '../../core/tabCI18n';
import type { TabASectionId } from '../tabB/TabBCatalogue';

const SAVED_IDEAS_KEY = 'kc_saved_ideas';
const IDEA_NOTES_KEY = 'kc_idea_notes';

interface IdeaNote {
  id: string;
  text: string;
  createdAt: string;
}

interface TabCIdeasProps {
  lang: LangCode;
  stock: FridgeItem[];
  servings: number;
  onMergeToShoppingList: (items: ShoppingListItem[]) => number;
  onJumpToTabA: (section: TabASectionId) => void;
  onOpenP2: () => void;
}

type SubTabCId = 'section-c1' | 'section-c2';

const CATEGORIES: readonly IngredientCategory[] = ['vegetables', 'meat', 'dairy', 'spices'];

const CATEGORY_ICONS: Record<
  IngredientCategory,
  ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  vegetables: Carrot,
  meat: Beef,
  dairy: Milk,
  spices: Flame,
};

const MOOD_LIST: readonly IdeaMood[] = [
  'all',
  'quick',
  'antiwaste',
  'budget',
  'protein',
  'spicy',
  'comfort',
];

function loadSavedIdeas(): string[] {
  const raw = kcStore.get(SAVED_IDEAS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

function saveSavedIdeas(ids: string[]): void {
  kcStore.set(SAVED_IDEAS_KEY, JSON.stringify(ids));
}

function loadIdeaNotes(): IdeaNote[] {
  const raw = kcStore.get(IDEA_NOTES_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (n): n is IdeaNote =>
        Boolean(n) &&
        typeof n === 'object' &&
        typeof (n as IdeaNote).id === 'string' &&
        typeof (n as IdeaNote).text === 'string'
    );
  } catch {
    return [];
  }
}

function saveIdeaNotes(notes: IdeaNote[]): void {
  kcStore.set(IDEA_NOTES_KEY, JSON.stringify(notes));
}

function getRecipeMoods(recipe: RecipeItem, matchPct: number): IdeaMood[] {
  const moods: IdeaMood[] = ['all'];
  if (recipe.prepMinutes <= 20) moods.push('quick');
  if (matchPct >= 50 || recipe.category === 'vegetables') moods.push('antiwaste');

  const avgCost =
    recipe.ingredients.reduce((sum, ing) => sum + ing.unitPrice * ing.qtyFor4, 0) /
    Math.max(1, recipe.ingredients.length);
  if (avgCost <= 1.2) moods.push('budget');

  const hasProtein =
    recipe.category === 'meat' ||
    recipe.ingredients.some((i) =>
      ['chicken', 'beef', 'eggs', 'tuna', 'salmon', 'chickpeas'].includes(i.catalogId)
    );
  if (hasProtein) moods.push('protein');

  const hasSpice =
    recipe.category === 'spices' ||
    recipe.ingredients.some((i) =>
      ['cumin', 'paprika', 'turmeric', 'ginger', 'black_pepper'].includes(i.catalogId)
    );
  if (hasSpice) moods.push('spicy');

  if (recipe.prepMinutes >= 25 || recipe.category === 'dairy') moods.push('comfort');
  return moods;
}

export function TabCIdeas({
  lang,
  stock,
  servings,
  onMergeToShoppingList,
  onJumpToTabA,
  onOpenP2,
}: TabCIdeasProps) {
  const c = TAB_C_I18N[lang];
  const catLabels = TAB_A_I18N[lang].categories;

  const [activeSubTab, setActiveSubTab] = useState<SubTabCId>('section-c1');
  const [mood, setMood] = useState<IdeaMood>('all');
  const [category, setCategory] = useState<IngredientCategory | 'all'>('all');
  const [maxTime, setMaxTime] = useState<number>(0);
  const [query, setQuery] = useState('');
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [surpriseCursor, setSurpriseCursor] = useState(0);
  const [rotation] = useState(() => pickRotation('ideas', STARTER_RECIPES, 8));

  const [savedIds, setSavedIds] = useState<string[]>(() => loadSavedIdeas());
  const [notes, setNotes] = useState<IdeaNote[]>(() => loadIdeaNotes());
  const [noteDraft, setNoteDraft] = useState('');

  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [audioNote, setAudioNote] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    saveSavedIdeas(savedIds);
  }, [savedIds]);

  useEffect(() => {
    saveIdeaNotes(notes);
  }, [notes]);

  useEffect(() => {
    stopSpeech(false);
    setSpeakingId(null);
    return () => {
      stopSpeech(false);
    };
  }, [lang]);

  const enrichedIdeas = useMemo(() => {
    return STARTER_RECIPES.map((recipe) => {
      const match = matchStockToRecipe(recipe, stock);
      return {
        recipe,
        match,
        moods: getRecipeMoods(recipe, match.matchPct),
      };
    });
  }, [stock]);

  const filteredIdeas = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedIdeas
      .filter(({ recipe, moods }) => {
        const browsing = !q && mood === 'all' && category === 'all' && maxTime === 0;
        if (browsing && !rotation.some((r) => r.id === recipe.id)) return false;
        if (mood !== 'all' && !moods.includes(mood)) return false;
        if (category !== 'all' && recipe.category !== category) return false;
        if (maxTime > 0 && recipe.prepMinutes > maxTime) return false;
        if (!q) return true;
        const haystack = [
          recipe.title.fr,
          recipe.title.ar,
          recipe.title.en,
          recipe.description.fr,
          recipe.description.ar,
          recipe.description.en,
          ...recipe.ingredients.flatMap((ing) => [ing.name.fr, ing.name.ar, ing.name.en]),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => b.match.matchPct - a.match.matchPct || a.recipe.prepMinutes - b.recipe.prepMinutes);
  }, [enrichedIdeas, mood, category, maxTime, query]);

  const savedIdeas = useMemo(() => {
    return enrichedIdeas.filter(({ recipe }) => savedIds.includes(recipe.id));
  }, [enrichedIdeas, savedIds]);

  const scrollTo = (id: SubTabCId) => {
    setActiveSubTab(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const resetFilters = () => {
    setMood('all');
    setCategory('all');
    setMaxTime(0);
    setQuery('');
    setHighlightedId(null);
  };

  const handleToggleSave = (recipe: RecipeItem) => {
    setSavedIds((prev) => {
      const exists = prev.includes(recipe.id);
      const next = exists ? prev.filter((id) => id !== recipe.id) : [recipe.id, ...prev];
      setFeedback(
        exists ? c.feedback.unsaved(recipe.title[lang]) : c.feedback.saved(recipe.title[lang])
      );
      return next;
    });
  };

  const handleSurprise = () => {
    const pool = filteredIdeas.length > 0 ? filteredIdeas : enrichedIdeas;
    if (pool.length === 0) return;
    const pick = pool[surpriseCursor % pool.length];
    setSurpriseCursor((n) => n + 1);
    setHighlightedId(pick.recipe.id);
    setFeedback(c.feedback.surprised(pick.recipe.title[lang]));
    const el = document.getElementById(`idea-card-${pick.recipe.id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleSendMissing = (recipe: RecipeItem) => {
    const missing = computeMissingIngredientsForRecipes([recipe], stock, servings, lang);
    if (missing.length === 0) {
      setFeedback(c.feedback.noMissing);
      return;
    }
    const count = onMergeToShoppingList(missing);
    setFeedback(c.feedback.sentMissing(count));
  };

  const handleSpeak = (recipe: RecipeItem) => {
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
      id: `c1-${recipe.id}`,
      textParts: [recipe.title[lang], recipe.description[lang], ...recipe.steps[lang]],
      lang,
      onStateChange: (activeId, status: TTSStatus) => {
        setSpeakingId(activeId);
        if (status === 'unavailable') {
          setFeedback(c.feedback.speechUnavailable);
        } else if (status === 'no-voice') {
          setFeedback(noVoiceMsg);
        } else if (status === 'error') {
          setFeedback(errorMsg);
        }
      },
    });
  };

  const handleAudioCue = async (cue: SoundKey) => {
    const filename = `${cue}.mp3`;
    const ok = await playSound(cue);
    setAudioNote(ok ? c.audioCues.played(filename) : c.audioCues.skipped(filename));
  };

  const handleAddNote = () => {
    const clean = noteDraft.trim();
    if (!clean) return;
    setNotes((prev) => [
      { id: `note-${Date.now()}`, text: clean, createdAt: new Date().toISOString() },
      ...prev,
    ]);
    setNoteDraft('');
    setFeedback(c.feedback.noteAdded);
  };

  const handleRemoveNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  const subTabs: ReadonlyArray<{ id: SubTabCId; label: string }> = [
    { id: 'section-c1', label: c.subTabs.c1 },
    { id: 'section-c2', label: c.subTabs.c2 },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header block — bounded Master_Style craft trim + S2–S5 clay header icon */}
      <div className="kc-craft-frame kc-no-print rounded-3xl">
        <div className="kc-craft-header-strip flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-4">
            <span className="kc-clay-icon h-12 w-12 sm:h-14 sm:w-14" aria-hidden="true">
              <Sparkles className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2} />
            </span>
            <div>
              <span className="kc-craft-badge inline-block rounded-md px-2 py-0.5 text-[11px] font-bold tabular-nums">
                {c.codeBadge}
              </span>
              <h1 className="kc-title-dominant mt-1.5 text-balance text-2xl font-bold tracking-tight sm:text-3xl">
                {c.title}
              </h1>
              <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">{c.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSurprise}
            className="kc-btn-b2-primary kc-focus-ring min-h-[44px] shrink-0 px-4 text-sm"
          >
            <Shuffle className="h-4 w-4 shrink-0" strokeWidth={2} />
            <span>{c.surpriseButton}</span>
          </button>
        </div>

        {/* S1_1.jpg / S1.jpg Stitched Tag Sub-tabs (P.2 always visible) */}
        <div className="px-4 py-3 sm:px-6" style={{ backgroundColor: 'var(--kc-surface-raised)' }}>
          <nav className="kc-subtab-strip" aria-label={c.subNavAria}>
            {subTabs.map((st) => {
              const tip = st.id === 'section-c1' ? NAV_TOOLTIPS[lang].ideas : NAV_TOOLTIPS[lang].studio;
              const StIcon = st.id === 'section-c1' ? Sparkles : Bookmark;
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

      {/* Non-blocking live status feedback */}
      {feedback && (
        <div
          role="status"
          className="kc-surface-soft kc-no-print flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs font-semibold sm:text-sm"
          style={{ color: 'var(--kc-text)' }}
        >
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label={c.resetFilters}
            className="kc-btn-b2 kc-focus-ring h-8 w-8 p-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* C.1 Mood Filters & Idea Cards */}
      <section
        id="section-c1"
        aria-labelledby="c1-title"
        className="kc-craft-frame scroll-mt-20 rounded-3xl"
      >
        <div className="kc-craft-header-strip flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
              <Sparkles className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="kc-craft-badge rounded-md px-2 py-0.5 tabular-nums">
                  {c.sectionCodes.c1}
                </span>
                <span style={{ color: 'var(--kc-text-muted)' }}>
                  {c.resultsCount(filteredIdeas.length)}
                </span>
              </div>
              <h2
                id="c1-title"
                className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
              >
                {c.c1Title}
              </h2>
              <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">{c.c1Subtitle}</p>
            </div>
          </div>

          <div className="kc-no-print flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onJumpToTabA('section-a1')}
              className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
            >
              {c.actions.goToA1}
            </button>
            <button
              type="button"
              onClick={() => onJumpToTabA('section-a3')}
              className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
            >
              {c.actions.goToA3}
            </button>
            <button
              type="button"
              onClick={() => onJumpToTabA('section-a4')}
              className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
            >
              {c.actions.goToA4}
            </button>
          </div>
        </div>

        {/* Clean untextured filters body */}
        <div className="space-y-5 p-5 sm:p-7">
          <div className="kc-no-print space-y-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="relative md:col-span-8">
                <Search
                  className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2"
                  style={{ color: 'var(--kc-text-muted)' }}
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={c.searchPlaceholder}
                  className="kc-focus-ring h-12 w-full rounded-xl border ps-10 pe-10 text-sm"
                  style={{
                    borderColor: 'var(--kc-border-strong)',
                    color: 'var(--kc-text)',
                    backgroundColor: 'var(--kc-surface-raised)',
                  }}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={c.resetFilters}
                    className="kc-focus-ring absolute top-1/2 end-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg"
                    style={{ color: 'var(--kc-text-muted)' }}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="md:col-span-4">
                <label htmlFor="c1-max-time" className="sr-only">
                  {c.maxTimeLabel}
                </label>
                <select
                  id="c1-max-time"
                  value={String(maxTime)}
                  onChange={(e) => setMaxTime(Number.parseInt(e.target.value, 10) || 0)}
                  className="kc-focus-ring h-12 w-full rounded-xl border px-3 text-sm font-medium"
                  style={{
                    borderColor: 'var(--kc-border-strong)',
                    color: 'var(--kc-text)',
                    backgroundColor: 'var(--kc-surface-raised)',
                  }}
                >
                  <option value="0">{c.maxTimeLabel}: {c.maxTimeAny}</option>
                  <option value="15">{c.maxTimeValue(15)}</option>
                  <option value="20">{c.maxTimeValue(20)}</option>
                  <option value="30">{c.maxTimeValue(30)}</option>
                  <option value="45">{c.maxTimeValue(45)}</option>
                </select>
              </div>
            </div>

            {/* Mood chips */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold" style={{ color: 'var(--kc-text)' }}>
                {c.moodsLabel}
              </span>
              {MOOD_LIST.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(m)}
                  aria-pressed={mood === m}
                  className={`${mood === m ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring min-h-[36px] px-3 text-xs`}
                >
                  {c.moods[m]}
                </button>
              ))}
            </div>

            {/* Category filter badges (S2–S5 icons strictly confined here) */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCategory('all')}
                aria-pressed={category === 'all'}
                className={`${category === 'all' ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring min-h-[34px] px-3 text-xs`}
              >
                {c.allCategories}
              </button>
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                const CatIcon = CATEGORY_ICONS[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    aria-pressed={active}
                    className={`${active ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring min-h-[34px] px-3 text-xs`}
                  >
                    <CatIcon className="h-3.5 w-3.5" strokeWidth={2.1} />
                    <span>{catLabels[cat]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Idea cards grid — Recettes.jpg stacked tactile cards, zero decorative clutter */}
          {filteredIdeas.length === 0 ? (
            <div className="kc-surface-inset flex flex-col items-center gap-3 rounded-2xl p-8 text-center">
              <p className="text-sm font-medium" style={{ color: 'var(--kc-text-muted)' }}>
                {c.emptyResults}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="kc-btn-b2 kc-focus-ring min-h-[40px] px-4 text-xs"
              >
                {c.resetFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {filteredIdeas.map(({ recipe, match }) => {
                const isSaved = savedIds.includes(recipe.id);
                const isHighlighted = highlightedId === recipe.id;
                const isSpeaking = speakingId === `c1-${recipe.id}`;
                const badgeClass =
                  match.matchPct >= 60
                    ? 'kc-badge-fresh'
                    : match.matchPct > 0
                    ? 'kc-badge-soon'
                    : 'kc-badge-expired';
                const badgeLabel =
                  match.matchPct >= 60
                    ? c.badges.ready
                    : match.matchPct > 0
                    ? c.badges.partial
                    : c.badges.toBuy;

                return (
                  <article
                    id={`idea-card-${recipe.id}`}
                    key={recipe.id}
                    className={`kc-recipe-card${isHighlighted ? ' ring-2 ring-[var(--kc-accent)]' : ''}`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                        <span style={{ color: 'var(--kc-text-muted)' }}>
                          {catLabels[recipe.category]}
                        </span>
                        <span
                          className={`${badgeClass} rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums`}
                        >
                          {badgeLabel} · {match.matchPct}%
                        </span>
                      </div>

                      <h3 className="kc-title-dominant mt-1.5 text-lg font-bold leading-snug">
                        {recipe.title[lang]}
                      </h3>
                      <p className="kc-subtitle-dominant mt-1 text-sm leading-relaxed">
                        {recipe.description[lang]}
                      </p>

                      {/* 3 recessed tactile mini-tiles */}
                      <div className="mt-4 grid grid-cols-3 gap-2">
                        <div className="kc-metric-tile">
                          <div className="text-[11px] font-medium" style={{ color: 'var(--kc-text-muted)' }}>
                            {c.tiles.time}
                          </div>
                          <div className="mt-0.5 text-sm font-bold tabular-nums" style={{ color: 'var(--kc-text)' }}>
                            {recipe.prepMinutes} {c.minutesShort}
                          </div>
                        </div>

                        <div className={`kc-metric-tile${match.matchPct >= 60 ? ' is-highlight' : ''}`}>
                          <div className="text-[11px] font-medium" style={{ color: 'var(--kc-text-muted)' }}>
                            {c.tiles.stock}
                          </div>
                          <div
                            className="mt-0.5 text-sm font-bold tabular-nums"
                            style={{ color: match.matchPct >= 60 ? '#2c4a26' : 'var(--kc-accent)' }}
                          >
                            {match.inStockCount}/{match.totalCount}
                          </div>
                        </div>

                        <div className="kc-metric-tile">
                          <div className="text-[11px] font-medium" style={{ color: 'var(--kc-text-muted)' }}>
                            {c.tiles.level}
                          </div>
                          <div className="mt-0.5 text-sm font-bold" style={{ color: 'var(--kc-text)' }}>
                            {recipe.difficulty === 'easy' ? c.difficulty.easy : c.difficulty.medium}
                          </div>
                        </div>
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
                          onClick={() => handleSpeak(recipe)}
                          aria-pressed={isSpeaking}
                          className="kc-btn-b2 kc-focus-ring min-h-[38px] px-2.5 text-xs"
                        >
                          {isSpeaking ? (
                            <VolumeX className="h-3.5 w-3.5" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" />
                          )}
                          <span>{isSpeaking ? c.actions.stopSpeak : c.actions.speak}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSendMissing(recipe)}
                          className="kc-btn-b2 kc-focus-ring min-h-[38px] px-2.5 text-xs"
                        >
                          <ShoppingCart className="h-3.5 w-3.5" />
                          <span>{c.actions.sendMissingToP2}</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleSave(recipe)}
                        aria-pressed={isSaved}
                        className={`${isSaved ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring min-h-[38px] px-3 text-xs`}
                      >
                        {isSaved ? (
                          <BookmarkCheck className="h-3.5 w-3.5" />
                        ) : (
                          <Bookmark className="h-3.5 w-3.5" />
                        )}
                        <span>{isSaved ? c.actions.savedIdea : c.actions.saveIdea}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* C.2 Studio: Saved Ideas, Notes, Print & Locked Audio Cues */}
      <section
        id="section-c2"
        aria-labelledby="c2-title"
        className="kc-craft-frame scroll-mt-20 rounded-3xl"
      >
        <div className="kc-craft-header-strip flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
              <BookmarkCheck className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="kc-craft-badge rounded-md px-2 py-0.5 tabular-nums">
                  {c.sectionCodes.c2}
                </span>
                <span style={{ color: 'var(--kc-text-muted)' }}>
                  {c.resultsCount(savedIdeas.length)}
                </span>
              </div>
              <h2
                id="c2-title"
                className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
              >
                {c.c2Title}
              </h2>
              <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">{c.c2Subtitle}</p>
            </div>
          </div>

          <div className="kc-no-print flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="kc-btn-b2 kc-focus-ring min-h-[42px] px-4 text-xs"
            >
              <Printer className="h-4 w-4" />
              <span>{c.actions.printCards}</span>
            </button>
            <button
              type="button"
              onClick={onOpenP2}
              className="kc-btn-b2-primary kc-focus-ring min-h-[42px] px-4 text-xs"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>{c.actions.goToP2}</span>
            </button>
          </div>
        </div>

        <div className="space-y-6 p-5 sm:p-7">
          {/* Saved cards */}
          {savedIdeas.length === 0 ? (
            <p
              className="kc-surface-inset rounded-2xl p-6 text-center text-sm"
              style={{ color: 'var(--kc-text-muted)' }}
            >
              {c.studio.emptySaved}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {savedIdeas.map(({ recipe, match }) => (
                <article
                  key={recipe.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border p-4"
                  style={{
                    backgroundColor: 'var(--kc-bg)',
                    borderColor: 'var(--kc-border)',
                  }}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                      <span style={{ color: 'var(--kc-text-muted)' }}>
                        {catLabels[recipe.category]} · {recipe.prepMinutes} {c.minutesShort}
                      </span>
                      <span className="kc-craft-badge rounded-md px-2 py-0.5 text-[11px] tabular-nums">
                        {match.matchPct}%
                      </span>
                    </div>
                    <h3 className="kc-title-dominant mt-1.5 text-base font-bold">
                      {recipe.title[lang]}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--kc-text-muted)' }}>
                      {recipe.description[lang]}
                    </p>
                  </div>

                  <div className="kc-no-print flex flex-wrap items-center justify-between gap-2 border-t pt-3" style={{ borderColor: 'var(--kc-border)' }}>
                    <button
                      type="button"
                      onClick={() => handleSendMissing(recipe)}
                      className="kc-btn-b2 kc-focus-ring min-h-[36px] px-3 text-xs"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" />
                      <span>{c.actions.sendMissingToP2}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleSave(recipe)}
                      className="kc-btn-b2-danger kc-focus-ring min-h-[36px] px-3 text-xs"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{c.actions.removeSaved}</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Personal inspiration notes */}
          <div className="border-t pt-6" style={{ borderColor: 'var(--kc-border)' }}>
            <label
              htmlFor="c2-note-input"
              className="kc-title-dominant block text-sm font-bold"
            >
              {c.studio.notesTitle}
            </label>
            <div className="kc-no-print mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                id="c2-note-input"
                type="text"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddNote();
                  }
                }}
                placeholder={c.studio.notePlaceholder}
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
                <span>{c.actions.addNote}</span>
              </button>
            </div>

            {notes.length > 0 && (
              <ul className="mt-4 space-y-2">
                {notes.map((note) => (
                  <li
                    key={note.id}
                    className="kc-surface-inset flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-sm"
                  >
                    <span style={{ color: 'var(--kc-text)' }}>{note.text}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveNote(note.id)}
                      aria-label={c.actions.removeSaved}
                      className="kc-btn-b2-danger kc-no-print kc-focus-ring h-8 w-8 shrink-0 p-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Locked audio cues */}
          <div
            className="kc-no-print border-t pt-5"
            style={{ borderColor: 'var(--kc-border)' }}
          >
            <span className="kc-title-dominant mb-2 block text-xs font-bold">
              {c.audioCues.title}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleAudioCue('prep')}
                className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
              >
                {c.audioCues.prep}
              </button>
              <button
                type="button"
                onClick={() => void handleAudioCue('oven')}
                className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
              >
                {c.audioCues.oven}
              </button>
              <button
                type="button"
                onClick={() => void handleAudioCue('done')}
                className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
              >
                {c.audioCues.done}
              </button>
            </div>
            {audioNote && (
              <p
                className="mt-2 text-xs font-medium"
                style={{ color: 'var(--kc-text-muted)' }}
                role="status"
              >
                {audioNote}
              </p>
            )}
          </div>

          <p className="text-xs" style={{ color: 'var(--kc-text-muted)' }}>
            {c.studio.storageNote}
          </p>
        </div>
      </section>
    </div>
  );
}
