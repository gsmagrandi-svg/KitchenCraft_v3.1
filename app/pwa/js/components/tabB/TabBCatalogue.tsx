import {
  Beef,
  BookOpen,
  Carrot,
  Filter,
  Flame,
  Heart,
  LayoutGrid,
  List,
  Milk,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { type ComponentType, useEffect, useMemo, useState } from 'react';
import { NAV_TOOLTIPS } from '../../core/navTooltips';
import type { CurrencyCode, LangCode, SoundKey } from '../../types/shell';
import type {
  FridgeItem,
  IngredientCatalogItem,
  IngredientCategory,
  RecipeItem,
  ShoppingListItem,
} from '../../types/fridge';
import { STARTER_INGREDIENTS, STARTER_RECIPES } from '../../data/tabAData';
import { pickRotation } from '../../core/rotation';
import {
  addDaysISO,
  computeMissingIngredientsForRecipes,
  formatMoney,
  getFreshnessInfo,
  matchStockToRecipe,
} from '../../core/fridgeUtils';
import { playSound } from '../../core/audio';
import { stopSpeech, toggleRecipeSpeech, type TTSStatus } from '../../core/tts';
import { TAB_A_I18N } from '../../core/tabAI18n';
import { TAB_B_I18N } from '../../core/tabBI18n';

export type TabASectionId = 'section-a1' | 'section-a2' | 'section-a3' | 'section-a4';

interface TabBCatalogueProps {
  lang: LangCode;
  currency: CurrencyCode;
  stock: FridgeItem[];
  servings: number;
  onChangeServings: (servings: number) => void;
  onAddStockItem: (item: FridgeItem) => void;
  onMergeToShoppingList: (items: ShoppingListItem[]) => number;
  onJumpToTabA: (section: TabASectionId) => void;
  onOpenP2: () => void;
  favorites: string[];
  onToggleFavorite: (recipeId: string) => void;
  initialRecipeId?: string | null;
  onInitialRecipeConsumed?: () => void;
}

type SubTabBId = 'section-b1' | 'section-b2' | 'section-b3';
type CatalogMode = 'recipes' | 'ingredients';
type AvailabilityFilter = 'all' | 'ready' | 'partial';
type SortOption = 'stock' | 'time' | 'name';
type LayoutMode = 'grid' | 'list';

const CATEGORIES: readonly IngredientCategory[] = ['vegetables', 'meat', 'dairy', 'spices'];

// S2–S5 inspired decorative icons strictly confined to section headers & category badges
const CATEGORY_ICONS: Record<
  IngredientCategory,
  ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  vegetables: Carrot,
  meat: Beef,
  dairy: Milk,
  spices: Flame,
};

export function TabBCatalogue({
  lang,
  currency,
  stock,
  servings,
  onChangeServings,
  onAddStockItem,
  onMergeToShoppingList,
  onJumpToTabA,
  onOpenP2,
  favorites,
  onToggleFavorite,
  initialRecipeId,
  onInitialRecipeConsumed,
}: TabBCatalogueProps) {
  const b = TAB_B_I18N[lang];
  const catLabels = TAB_A_I18N[lang].categories;
  const favToggleLabel =
    lang === 'fr'
      ? { add: 'Ajouter aux favoris', remove: 'Retirer des favoris' }
      : lang === 'ar'
      ? { add: 'إضافة إلى المفضلة', remove: 'إزالة من المفضلة' }
      : { add: 'Add to favorites', remove: 'Remove from favorites' };

  const [activeSubTab, setActiveSubTab] = useState<SubTabBId>('section-b1');
  const [mode, setMode] = useState<CatalogMode>('recipes');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<IngredientCategory | 'all'>('all');
  const [availability, setAvailability] = useState<AvailabilityFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('stock');
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('grid');
  const [rotation] = useState(() => pickRotation('catalogue', STARTER_RECIPES, 8));
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(rotation[0].id);

  useEffect(() => {
    if (!initialRecipeId) return;
    setSelectedRecipeId(initialRecipeId);
    setActiveSubTab('section-b3');
    const timer = window.setTimeout(() => {
      document.getElementById('section-b3')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      onInitialRecipeConsumed?.();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [initialRecipeId, onInitialRecipeConsumed]);

  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speechNote, setSpeechNote] = useState<string | null>(null);
  const [audioNote, setAudioNote] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    stopSpeech(false);
    setSpeakingId(null);
    setSpeechNote(null);
    return () => {
      stopSpeech(false);
    };
  }, [lang]);

  const inStockCatalogIds = useMemo(() => {
    return new Set(
      stock
        .filter((item) => item.quantity > 0 && getFreshnessInfo(item.expiryDate).status !== 'expired')
        .map((item) => item.catalogId)
        .filter((id): id is string => Boolean(id))
    );
  }, [stock]);

  const enrichedRecipes = useMemo(() => {
    return STARTER_RECIPES.map((recipe) => ({
      recipe,
      match: matchStockToRecipe(recipe, stock),
    }));
  }, [stock]);

  const filteredRecipes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const browsing = !q && category === 'all' && availability === 'all';
    const list = enrichedRecipes.filter(({ recipe, match }) => {
      if (browsing && !rotation.some((r) => r.id === recipe.id)) return false;
      if (category !== 'all' && recipe.category !== category) return false;
      if (availability === 'ready' && match.matchPct < 60) return false;
      if (availability === 'partial' && match.matchPct >= 60) return false;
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
    });

    const sorted = [...list];
    sorted.sort((a, c) => {
      if (sortBy === 'stock') {
        if (c.match.matchPct !== a.match.matchPct) return c.match.matchPct - a.match.matchPct;
        return a.recipe.prepMinutes - c.recipe.prepMinutes;
      }
      if (sortBy === 'time') {
        return a.recipe.prepMinutes - c.recipe.prepMinutes;
      }
      return a.recipe.title[lang].localeCompare(c.recipe.title[lang], lang);
    });
    return sorted;
  }, [enrichedRecipes, query, category, availability, sortBy, lang]);

  const filteredIngredients = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = STARTER_INGREDIENTS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      const stocked = inStockCatalogIds.has(item.id);
      if (availability === 'ready' && !stocked) return false;
      if (availability === 'partial' && stocked) return false;
      if (!q) return true;
      const haystack = [item.name.fr, item.name.ar, item.name.en, item.unit.fr, item.unit.ar, item.unit.en]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    const sorted = [...list];
    sorted.sort((a, c) => {
      if (sortBy === 'stock') {
        const sa = inStockCatalogIds.has(a.id) ? 1 : 0;
        const sc = inStockCatalogIds.has(c.id) ? 1 : 0;
        if (sc !== sa) return sc - sa;
        return a.name[lang].localeCompare(c.name[lang], lang);
      }
      if (sortBy === 'time') {
        return a.defaultShelfLifeDays - c.defaultShelfLifeDays;
      }
      return a.name[lang].localeCompare(c.name[lang], lang);
    });
    return sorted;
  }, [query, category, availability, sortBy, lang, inStockCatalogIds]);

  const selectedRecipe: RecipeItem | null = useMemo(() => {
    return STARTER_RECIPES.find((r) => r.id === selectedRecipeId) ?? STARTER_RECIPES[0] ?? null;
  }, [selectedRecipeId]);

  const scrollTo = (id: SubTabBId) => {
    setActiveSubTab(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setAvailability('all');
    setSortBy('stock');
  };

  const showFeedback = (msg: string) => {
    setFeedback(msg);
  };

  const handleAddIngredientToFridge = (item: IngredientCatalogItem) => {
    onAddStockItem({
      id: `${item.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      catalogId: item.id,
      name: item.name[lang],
      category: item.category,
      quantity: item.defaultQty,
      unit: item.unit[lang],
      manualUnitPrice: null,
      referenceUnitPrice: item.defaultUnitPrice,
      expiryDate: addDaysISO(item.defaultShelfLifeDays),
      addedAt: new Date().toISOString(),
    });
    showFeedback(b.feedback.addedToFridge(item.name[lang]));
  };

  const handleAddIngredientToP2 = (item: IngredientCatalogItem) => {
    onMergeToShoppingList([
      {
        id: `shop-${item.id}`,
        catalogId: item.id,
        name: item.name[lang],
        category: item.category,
        quantity: item.defaultQty,
        unit: item.unit[lang],
        checked: false,
        source: 'Tab B',
      },
    ]);
    showFeedback(b.feedback.addedToP2(item.name[lang]));
  };

  const handleSendRecipeMissing = (recipe: RecipeItem) => {
    const missing = computeMissingIngredientsForRecipes([recipe], stock, servings, lang);
    if (missing.length === 0) {
      showFeedback(b.feedback.noMissing);
      return;
    }
    const count = onMergeToShoppingList(missing);
    showFeedback(b.feedback.sentMissing(count));
  };

  const handleOpenRecipeSheet = (recipeId: string) => {
    setSelectedRecipeId(recipeId);
    setSpeechNote(null);
    setAudioNote(null);
    stopSpeech(true);
    setSpeakingId(null);
    scrollTo('section-b3');
  };

  const handleSpeakRecipe = (recipe: RecipeItem) => {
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
      id: `b3-${recipe.id}`,
      textParts: [recipe.title[lang], recipe.description[lang], ...recipe.steps[lang]],
      lang,
      onStateChange: (activeId, status: TTSStatus) => {
        setSpeakingId(activeId);
        if (status === 'unavailable') {
          setSpeechNote(b.detail.speechUnavailable);
        } else if (status === 'no-voice') {
          setSpeechNote(noVoiceMsg);
        } else if (status === 'error') {
          setSpeechNote(errorMsg);
        }
      },
    });
  };

  const handleAudioCue = async (cue: SoundKey) => {
    const filename = `${cue}.mp3`;
    const ok = await playSound(cue);
    setAudioNote(ok ? b.detail.audioPlayed(filename) : b.detail.audioSkipped(filename));
  };

  const scale = servings / 4;
  const activeCount = mode === 'recipes' ? filteredRecipes.length : filteredIngredients.length;

  const subTabs: ReadonlyArray<{ id: SubTabBId; label: string }> = [
    { id: 'section-b1', label: b.subTabs.b1 },
    { id: 'section-b2', label: b.subTabs.b2 },
    { id: 'section-b3', label: b.subTabs.b3 },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header block — bounded Master_Style craft trim + S2–S5 clay header icon */}
      <div className="kc-craft-frame kc-no-print rounded-3xl">
        <div className="kc-craft-header-strip flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-4">
            <span className="kc-clay-icon h-12 w-12 sm:h-14 sm:w-14" aria-hidden="true">
              <BookOpen className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2} />
            </span>
            <div>
              <span className="kc-craft-badge inline-block rounded-md px-2 py-0.5 text-[11px] font-bold tabular-nums">
                {b.codeBadge}
              </span>
              <h1 className="kc-title-dominant mt-1.5 text-balance text-2xl font-bold tracking-tight sm:text-3xl">
                {b.title}
              </h1>
              <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">
                {b.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* S1_1.jpg / S1.jpg Stitched Tag Sub-tabs (RTL-safe eyelet, P.2 always visible) */}
        <div className="px-4 py-3 sm:px-6" style={{ backgroundColor: 'var(--kc-surface-raised)' }}>
          <nav className="kc-subtab-strip" aria-label={b.subNavAria}>
            {subTabs.map((st) => {
              const tip =
                st.id === 'section-b1'
                  ? NAV_TOOLTIPS[lang].search
                  : st.id === 'section-b2'
                  ? NAV_TOOLTIPS[lang].directory
                  : NAV_TOOLTIPS[lang].recipeSheet;
              const StIcon =
                st.id === 'section-b1' ? Search : st.id === 'section-b2' ? LayoutGrid : BookOpen;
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

      {/* Live non-blocking action feedback */}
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
            aria-label={b.actions.closeSheet}
            className="kc-btn-b2 kc-focus-ring h-8 w-8 p-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* B.1 Search & Multi-criteria Filters */}
      <section
        id="section-b1"
        aria-labelledby="b1-title"
        className="kc-craft-frame scroll-mt-20 rounded-3xl"
      >
        <div className="kc-craft-header-strip flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
              <Filter className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="kc-craft-badge rounded-md px-2 py-0.5 tabular-nums">{b.sectionCodes.b1}</span>
                <span style={{ color: 'var(--kc-text-muted)' }}>{b.resultsCount(activeCount)}</span>
              </div>
              <h2
                id="b1-title"
                className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
              >
                {b.b1Title}
              </h2>
            </div>
          </div>

          {/* Mode toggle: Recipes vs Ingredients */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMode('recipes')}
              aria-pressed={mode === 'recipes'}
              className={`${mode === 'recipes' ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring min-h-[40px] px-3.5 text-xs`}
            >
              {b.viewMode.recipes} ({STARTER_RECIPES.length})
            </button>
            <button
              type="button"
              onClick={() => setMode('ingredients')}
              aria-pressed={mode === 'ingredients'}
              className={`${mode === 'ingredients' ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring min-h-[40px] px-3.5 text-xs`}
            >
              {b.viewMode.ingredients}
            </button>
          </div>
        </div>

        {/* Clean untextured controls body */}
        <div className="space-y-4 p-5 sm:p-7">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <Search
                className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2"
                style={{ color: 'var(--kc-text-muted)' }}
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={b.searchPlaceholder}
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
                  aria-label={b.resetFilters}
                  className="kc-focus-ring absolute top-1/2 end-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg"
                  style={{ color: 'var(--kc-text-muted)' }}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="md:col-span-3">
              <label htmlFor="b1-availability" className="sr-only">
                {b.availabilityLabel}
              </label>
              <select
                id="b1-availability"
                value={availability}
                onChange={(e) => setAvailability(e.target.value as AvailabilityFilter)}
                className="kc-focus-ring h-12 w-full rounded-xl border px-3 text-sm font-medium"
                style={{
                  borderColor: 'var(--kc-border-strong)',
                  color: 'var(--kc-text)',
                  backgroundColor: 'var(--kc-surface-raised)',
                }}
              >
                <option value="all">{b.availabilityLabel}: {b.availability.all}</option>
                <option value="ready">{b.availability.ready}</option>
                <option value="partial">{b.availability.partial}</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="b1-sort" className="sr-only">
                {b.sortLabel}
              </label>
              <select
                id="b1-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="kc-focus-ring h-12 w-full rounded-xl border px-3 text-sm font-medium"
                style={{
                  borderColor: 'var(--kc-border-strong)',
                  color: 'var(--kc-text)',
                  backgroundColor: 'var(--kc-surface-raised)',
                }}
              >
                <option value="stock">{b.sortLabel}: {b.sort.stock}</option>
                <option value="time">{b.sort.time}</option>
                <option value="name">{b.sort.name}</option>
              </select>
            </div>
          </div>

          {/* Category filter badges (S2–S5 icons strictly confined here) + Grid/List switch */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCategory('all')}
                aria-pressed={category === 'all'}
                className={`${category === 'all' ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring min-h-[36px] px-3 text-xs`}
              >
                {b.allCategories}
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
                    className={`${active ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring min-h-[36px] px-3 text-xs`}
                  >
                    <CatIcon className="h-3.5 w-3.5" strokeWidth={2.1} />
                    <span>{catLabels[cat]}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLayoutMode('grid')}
                aria-pressed={layoutMode === 'grid'}
                aria-label={b.layout.grid}
                className={`${layoutMode === 'grid' ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring h-9 px-3 text-xs`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{b.layout.grid}</span>
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('list')}
                aria-pressed={layoutMode === 'list'}
                aria-label={b.layout.list}
                className={`${layoutMode === 'list' ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring h-9 px-3 text-xs`}
              >
                <List className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{b.layout.list}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* B.2 Directory Grid / List */}
      <section
        id="section-b2"
        aria-labelledby="b2-title"
        className="kc-craft-frame scroll-mt-20 rounded-3xl"
      >
        <div className="kc-craft-header-strip flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="kc-craft-badge rounded-md px-2 py-0.5 tabular-nums">{b.sectionCodes.b2}</span>
              <span style={{ color: 'var(--kc-text-muted)' }}>
                {mode === 'recipes' ? b.viewMode.recipes : b.viewMode.ingredients} · {b.resultsCount(activeCount)}
              </span>
            </div>
            <h2
              id="b2-title"
              className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
            >
              {b.b2Title}
            </h2>
          </div>

          <div className="kc-no-print flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onJumpToTabA('section-a1')}
              className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
            >
              {b.actions.goToA1}
            </button>
            <button
              type="button"
              onClick={() => onJumpToTabA('section-a3')}
              className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
            >
              {b.actions.goToA3}
            </button>
            <button
              type="button"
              onClick={() => onJumpToTabA('section-a4')}
              className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
            >
              {b.actions.goToA4}
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          {activeCount === 0 ? (
            <div className="kc-surface-inset flex flex-col items-center gap-3 rounded-2xl p-8 text-center">
              <p className="text-sm font-medium" style={{ color: 'var(--kc-text-muted)' }}>
                {b.emptyResults}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="kc-btn-b2 kc-focus-ring min-h-[40px] px-4 text-xs"
              >
                {b.resetFilters}
              </button>
            </div>
          ) : mode === 'recipes' ? (
            <div
              className={
                layoutMode === 'grid'
                  ? 'grid grid-cols-1 gap-5 md:grid-cols-2'
                  : 'flex flex-col gap-4'
              }
            >
              {filteredRecipes.map(({ recipe, match }) => {
                const isSelected = selectedRecipe?.id === recipe.id;
                const isFav = favorites.includes(recipe.id);
                const badgeClass =
                  match.matchPct >= 60
                    ? 'kc-badge-fresh'
                    : match.matchPct > 0
                    ? 'kc-badge-soon'
                    : 'kc-badge-expired';
                const badgeLabel =
                  match.matchPct >= 60
                    ? b.stockReady
                    : match.matchPct > 0
                    ? b.stockPartial
                    : b.stockMissing;

                return (
                  <article
                    key={recipe.id}
                    className={`kc-recipe-card${isSelected ? ' ring-2 ring-[var(--kc-accent)]' : ''}`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                        <span style={{ color: 'var(--kc-text-muted)' }}>
                          {catLabels[recipe.category]}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className={`${badgeClass} rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums`}>
                            {badgeLabel} · {match.matchPct}%
                          </span>
                          <button
                            type="button"
                            onClick={() => onToggleFavorite(recipe.id)}
                            aria-pressed={isFav}
                            title={isFav ? favToggleLabel.remove : favToggleLabel.add}
                            aria-label={`${isFav ? favToggleLabel.remove : favToggleLabel.add}: ${recipe.title[lang]}`}
                            className="kc-btn-b2 kc-focus-ring kc-no-print h-8 w-8 shrink-0 p-0"
                          >
                            <Heart
                              className={`h-4 w-4 transition-transform ${
                                isFav ? 'fill-red-500 text-red-500 scale-105' : ''
                              }`}
                              strokeWidth={2.1}
                            />
                          </button>
                        </div>
                      </div>

                      <h3 className="kc-title-dominant mt-1.5 text-lg font-bold leading-snug">
                        {recipe.title[lang]}
                      </h3>
                      <p className="kc-subtitle-dominant mt-1 text-sm leading-relaxed">
                        {recipe.description[lang]}
                      </p>

                      {/* 3 recessed metric tiles — zero decorative icon clutter */}
                      <div className="mt-4 grid grid-cols-3 gap-2">
                        <div className="kc-metric-tile">
                          <div className="text-[11px] font-medium" style={{ color: 'var(--kc-text-muted)' }}>
                            {b.tiles.time}
                          </div>
                          <div className="mt-0.5 text-sm font-bold tabular-nums" style={{ color: 'var(--kc-text)' }}>
                            {recipe.prepMinutes} {b.minutesShort}
                          </div>
                        </div>

                        <div className={`kc-metric-tile${match.matchPct >= 60 ? ' is-highlight' : ''}`}>
                          <div className="text-[11px] font-medium" style={{ color: 'var(--kc-text-muted)' }}>
                            {b.tiles.stock}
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
                            {b.tiles.difficulty}
                          </div>
                          <div className="mt-0.5 text-sm font-bold" style={{ color: 'var(--kc-text)' }}>
                            {recipe.difficulty === 'easy' ? b.difficulty.easy : b.difficulty.medium}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div
                      className="kc-no-print mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5"
                      style={{ borderColor: 'var(--kc-border)' }}
                    >
                      <button
                        type="button"
                        onClick={() => handleSendRecipeMissing(recipe)}
                        className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        <span>{b.actions.sendMissingToP2}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenRecipeSheet(recipe.id)}
                        className="kc-btn-b2-primary kc-focus-ring min-h-[38px] px-3.5 text-xs"
                      >
                        {b.actions.openSheet}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <>
              <div
                className={
                  layoutMode === 'grid'
                    ? 'grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3'
                    : 'flex flex-col gap-2.5'
                }
              >
                {filteredIngredients.map((item) => {
                  const stocked = inStockCatalogIds.has(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border p-4 ${
                        layoutMode === 'list'
                          ? 'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'
                          : 'flex flex-col justify-between gap-3'
                      }`}
                      style={{
                        backgroundColor: 'var(--kc-bg)',
                        borderColor: 'var(--kc-border)',
                      }}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-bold" style={{ color: 'var(--kc-text)' }}>
                            {item.name[lang]}
                          </span>
                          <span
                            className={`${
                              stocked ? 'kc-badge-fresh' : 'kc-badge-soon'
                            } rounded-md px-2 py-0.5 text-[11px] font-semibold`}
                          >
                            {stocked ? b.inFridgeBadge : b.notInFridgeBadge}
                          </span>
                        </div>
                        <div
                          className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums"
                          style={{ color: 'var(--kc-text-muted)' }}
                        >
                          <span>{catLabels[item.category]}</span>
                          <span>·</span>
                          <span>
                            {item.defaultQty} {item.unit[lang]}
                          </span>
                          <span>·</span>
                          <span>{formatMoney(item.defaultUnitPrice, currency)}</span>
                          <span>·</span>
                          <span>{b.daysUnit(item.defaultShelfLifeDays)}</span>
                        </div>
                      </div>

                      <div className="kc-no-print flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddIngredientToFridge(item)}
                          className="kc-btn-b2-primary kc-focus-ring min-h-[36px] px-3 text-xs"
                        >
                          {b.actions.addToFridge}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddIngredientToP2(item)}
                          className="kc-btn-b2 kc-focus-ring min-h-[36px] px-3 text-xs"
                        >
                          {b.actions.addToP2}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-4 text-xs" style={{ color: 'var(--kc-text-muted)' }}>
                {b.priceNote}
              </p>
            </>
          )}
        </div>
      </section>

      {/* B.3 Detailed Recipe Sheet (portions 1–12, Web Speech, locked audio cues) */}
      <section
        id="section-b3"
        aria-labelledby="b3-title"
        className="kc-craft-frame scroll-mt-20 rounded-3xl"
      >
        <div className="kc-craft-header-strip flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
              <BookOpen className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="kc-craft-badge rounded-md px-2 py-0.5 tabular-nums">{b.sectionCodes.b3}</span>
                {selectedRecipe && (
                  <span style={{ color: 'var(--kc-text-muted)' }}>
                    {catLabels[selectedRecipe.category]} · {selectedRecipe.prepMinutes} {b.minutesShort}
                  </span>
                )}
              </div>
              <h2
                id="b3-title"
                className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
              >
                {selectedRecipe ? selectedRecipe.title[lang] : b.b3Title}
              </h2>
              <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">
                {selectedRecipe ? selectedRecipe.description[lang] : b.b3Subtitle}
              </p>
            </div>
          </div>

          {selectedRecipe && (
            <div className="kc-no-print flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleFavorite(selectedRecipe.id)}
                aria-pressed={favorites.includes(selectedRecipe.id)}
                title={favorites.includes(selectedRecipe.id) ? favToggleLabel.remove : favToggleLabel.add}
                aria-label={`${favorites.includes(selectedRecipe.id) ? favToggleLabel.remove : favToggleLabel.add}: ${selectedRecipe.title[lang]}`}
                className="kc-btn-b2 kc-focus-ring min-h-[42px] px-3 text-xs"
              >
                <Heart
                  className={`h-4 w-4 ${
                    favorites.includes(selectedRecipe.id) ? 'fill-red-500 text-red-500' : ''
                  }`}
                  strokeWidth={2.1}
                />
              </button>
              <button
                type="button"
                onClick={() => handleSpeakRecipe(selectedRecipe)}
                aria-pressed={speakingId === `b3-${selectedRecipe.id}`}
                className={`${speakingId === `b3-${selectedRecipe.id}` ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring min-h-[42px] px-3.5 text-xs`}
              >
                {speakingId === `b3-${selectedRecipe.id}` ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
                <span>
                  {speakingId === `b3-${selectedRecipe.id}` ? b.detail.stopSpeak : b.detail.speak}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSendRecipeMissing(selectedRecipe)}
                className="kc-btn-b2-primary kc-focus-ring min-h-[42px] px-4 text-xs"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>{b.actions.sendMissingToP2}</span>
              </button>
            </div>
          )}
        </div>

        <div className="p-5 sm:p-7">
          {!selectedRecipe ? (
            <p className="kc-surface-inset rounded-2xl p-6 text-sm" style={{ color: 'var(--kc-text-muted)' }}>
              {b.detail.noSelection}
            </p>
          ) : (
            <div className="space-y-6">
              {speechNote && (
                <p className="text-xs font-semibold" style={{ color: 'var(--kc-accent)' }} role="status">
                  {speechNote}
                </p>
              )}

              {/* Adjustable servings 1–12 (synced to kc_servings via KCStorage) */}
              <div className="kc-no-print flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--kc-text)' }}>
                    {b.detail.servingsLabel}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onChangeServings(Math.max(1, servings - 1))}
                      disabled={servings <= 1}
                      aria-label="-"
                      className="kc-btn-b2 kc-focus-ring h-10 w-10 p-0"
                    >
                      <Minus className="h-4 w-4" strokeWidth={2.3} />
                    </button>
                    <span
                      className="kc-surface-inset flex h-10 min-w-[54px] items-center justify-center rounded-xl px-3 text-base font-bold tabular-nums"
                      style={{ color: 'var(--kc-text)' }}
                    >
                      {servings}
                    </span>
                    <button
                      type="button"
                      onClick={() => onChangeServings(Math.min(12, servings + 1))}
                      disabled={servings >= 12}
                      aria-label="+"
                      className="kc-btn-b2 kc-focus-ring h-10 w-10 p-0"
                    >
                      <Plus className="h-4 w-4" strokeWidth={2.3} />
                    </button>
                  </div>
                </div>

                {/* Locked external audio cues: prep.mp3 / oven.mp3 / done.mp3 */}
                <div>
                  <span className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--kc-text)' }}>
                    {b.detail.audioCuesTitle}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void handleAudioCue('prep')}
                      className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
                    >
                      {b.detail.audioPrep}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleAudioCue('oven')}
                      className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
                    >
                      {b.detail.audioOven}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleAudioCue('done')}
                      className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
                    >
                      {b.detail.audioDone}
                    </button>
                  </div>
                  {audioNote && (
                    <p className="mt-1.5 text-[11px] font-medium" style={{ color: 'var(--kc-text-muted)' }} role="status">
                      {audioNote}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Scaled ingredients list (flat untextured rows) */}
                <div>
                  <h3 className="kc-title-dominant text-sm font-bold">
                    {b.detail.ingredientsTitle}
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {selectedRecipe.ingredients.map((req) => {
                      const scaled = Math.max(0.5, Math.round(req.qtyFor4 * scale * 10) / 10);
                      const hasIt = inStockCatalogIds.has(req.catalogId);
                      return (
                        <li
                          key={req.catalogId}
                          className="flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm"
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
                            } shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold`}
                          >
                            {hasIt ? b.detail.inStock : b.detail.missing}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Preparation steps */}
                <div>
                  <h3 className="kc-title-dominant text-sm font-bold">
                    {b.detail.stepsTitle}
                  </h3>
                  <ol className="mt-3 space-y-2.5 text-sm" style={{ color: 'var(--kc-text)' }}>
                    {selectedRecipe.steps[lang].map((step, i) => (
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
              </div>

              {/* Quick cross-tab bridge bar */}
              <div
                className="kc-no-print flex flex-wrap items-center justify-between gap-2.5 border-t pt-5"
                style={{ borderColor: 'var(--kc-border)' }}
              >
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onJumpToTabA('section-a1')}
                    className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
                  >
                    {b.actions.goToA1}
                  </button>
                  <button
                    type="button"
                    onClick={() => onJumpToTabA('section-a3')}
                    className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
                  >
                    {b.actions.goToA3}
                  </button>
                  <button
                    type="button"
                    onClick={() => onJumpToTabA('section-a4')}
                    className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
                  >
                    {b.actions.goToA4}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onOpenP2}
                  className="kc-btn-b2-primary kc-focus-ring min-h-[40px] px-4 text-xs"
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  <span>{b.actions.goToP2}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
