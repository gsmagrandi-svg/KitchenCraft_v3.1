import {
  Bookmark,
  BookMarked,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Copy,
  Download,
  FileDown,
  FileJson,
  History,
  Mail,
  Pin,
  PinOff,
  Plus,
  Printer,
  Refrigerator,
  ShoppingCart,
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
  RecipeItem,
  ShoppingListItem,
} from '../../types/fridge';
import { STARTER_RECIPES } from '../../data/tabAData';
import {
  computeMissingIngredientsForRecipes,
  matchStockToRecipe,
  triggerFileDownload,
} from '../../core/fridgeUtils';
import { playSound } from '../../core/audio';
import { kcStore } from '../../core/storage';
import { stopSpeech, toggleRecipeSpeech, type TTSStatus } from '../../core/tts';
import { TAB_A_I18N } from '../../core/tabAI18n';
import { type DaySlotKey, TAB_D_I18N } from '../../core/tabDI18n';
import type { TabASectionId } from '../tabB/TabBCatalogue';

const SAVED_IDEAS_KEY = 'kc_saved_ideas';
const IDEA_NOTES_KEY = 'kc_idea_notes';
const HISTORY_KEY = 'kc_cooking_history';
const PLANNER_KEY = 'kc_shared_table_plan';

type NoteCategory = 'tip' | 'twist' | 'guest';

interface StoredNote {
  id: string;
  text: string;
  createdAt: string;
  category?: NoteCategory;
  pinned?: boolean;
}

interface HistoryEntry {
  id: string;
  recipeId: string;
  cookedAt: string;
  servings: number;
}

interface DayPlanSlot {
  recipeId: string;
  servings: number;
  note: string;
}

type WeeklyPlan = Record<DaySlotKey, DayPlanSlot>;

const DAY_KEYS: readonly DaySlotKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

interface TabDCarnetProps {
  lang: LangCode;
  stock: FridgeItem[];
  servings: number;
  onMergeToShoppingList: (items: ShoppingListItem[]) => number;
  onJumpToTabA: (section: TabASectionId) => void;
  onOpenP2: () => void;
}

type SubTabDId = 'section-d1' | 'section-d2';

function loadSavedIds(): string[] {
  const raw = kcStore.get(SAVED_IDEAS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function loadNotes(): StoredNote[] {
  const raw = kcStore.get(IDEA_NOTES_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (n): n is StoredNote =>
        Boolean(n) &&
        typeof n === 'object' &&
        typeof (n as StoredNote).id === 'string' &&
        typeof (n as StoredNote).text === 'string'
    );
  } catch {
    return [];
  }
}

function loadHistory(): HistoryEntry[] {
  const raw = kcStore.get(HISTORY_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (h): h is HistoryEntry =>
        Boolean(h) &&
        typeof h === 'object' &&
        typeof (h as HistoryEntry).id === 'string' &&
        typeof (h as HistoryEntry).recipeId === 'string'
    );
  } catch {
    return [];
  }
}

function createEmptyPlan(defaultServings: number): WeeklyPlan {
  return {
    mon: { recipeId: '', servings: defaultServings, note: '' },
    tue: { recipeId: '', servings: defaultServings, note: '' },
    wed: { recipeId: '', servings: defaultServings, note: '' },
    thu: { recipeId: '', servings: defaultServings, note: '' },
    fri: { recipeId: '', servings: defaultServings, note: '' },
    sat: { recipeId: '', servings: defaultServings, note: '' },
    sun: { recipeId: '', servings: defaultServings, note: '' },
  };
}

function loadPlan(defaultServings: number): WeeklyPlan {
  const base = createEmptyPlan(defaultServings);
  const raw = kcStore.get(PLANNER_KEY);
  if (!raw) return base;
  try {
    const parsed = JSON.parse(raw) as Partial<WeeklyPlan>;
    if (!parsed || typeof parsed !== 'object') return base;
    for (const day of DAY_KEYS) {
      const slot = parsed[day];
      if (slot && typeof slot === 'object') {
        base[day] = {
          recipeId: typeof slot.recipeId === 'string' ? slot.recipeId : '',
          servings:
            typeof slot.servings === 'number' && slot.servings >= 1 && slot.servings <= 12
              ? slot.servings
              : defaultServings,
          note: typeof slot.note === 'string' ? slot.note : '',
        };
      }
    }
    return base;
  } catch {
    return base;
  }
}

function escapeCsv(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function TabDCarnet({
  lang,
  stock,
  servings,
  onMergeToShoppingList,
  onJumpToTabA,
  onOpenP2,
}: TabDCarnetProps) {
  const d = TAB_D_I18N[lang];
  const catLabels = TAB_A_I18N[lang].categories;

  const [activeSubTab, setActiveSubTab] = useState<SubTabDId>('section-d1');
  const [savedIds, setSavedIds] = useState<string[]>(() => loadSavedIds());
  const [notes, setNotes] = useState<StoredNote[]>(() => loadNotes());
  const [noteDraft, setNoteDraft] = useState('');
  const [noteCategory, setNoteCategory] = useState<NoteCategory>('tip');

  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [historyRecipePick, setHistoryRecipePick] = useState<string>(STARTER_RECIPES[0]?.id ?? '');

  const [plan, setPlan] = useState<WeeklyPlan>(() => loadPlan(servings));

  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);
  const [audioNote, setAudioNote] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    kcStore.set(SAVED_IDEAS_KEY, JSON.stringify(savedIds));
  }, [savedIds]);

  useEffect(() => {
    kcStore.set(IDEA_NOTES_KEY, JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    kcStore.set(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    kcStore.set(PLANNER_KEY, JSON.stringify(plan));
  }, [plan]);

  useEffect(() => {
    stopSpeech(false);
    setSpeakingId(null);
    setTtsNotice(null);
    return () => {
      stopSpeech(false);
    };
  }, [lang]);

  const recipeById = useMemo(() => {
    const map = new Map<string, RecipeItem>();
    for (const r of STARTER_RECIPES) map.set(r.id, r);
    return map;
  }, []);

  const favoriteRecipes = useMemo(() => {
    return savedIds
      .map((id) => recipeById.get(id))
      .filter((r): r is RecipeItem => Boolean(r));
  }, [savedIds, recipeById]);

  const sortedNotes = useMemo(() => {
    return [...notes].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [notes]);

  const plannedRecipes = useMemo(() => {
    const list: RecipeItem[] = [];
    for (const day of DAY_KEYS) {
      const r = recipeById.get(plan[day].recipeId);
      if (r) list.push(r);
    }
    return list;
  }, [plan, recipeById]);

  const scrollTo = (id: SubTabDId) => {
    setActiveSubTab(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSpeak = (recipe: RecipeItem) => {
    setTtsNotice(null);
    void toggleRecipeSpeech({
      id: `d-${recipe.id}`,
      textParts: [recipe.title[lang], recipe.description[lang], ...recipe.steps[lang]],
      lang,
      onStateChange: (activeId, status: TTSStatus) => {
        setSpeakingId(activeId);
        if (status === 'unavailable') {
          setTtsNotice(d.ttsMessages.unavailable);
        } else if (status === 'no-voice') {
          setTtsNotice(d.ttsMessages.noArabicVoice);
        } else if (status === 'error') {
          setTtsNotice(d.ttsMessages.error);
        }
      },
    });
  };

  const handleAudioCue = async (cue: SoundKey) => {
    const filename = `${cue}.mp3`;
    const ok = await playSound(cue);
    setAudioNote(ok ? d.audioCues.played(filename) : d.audioCues.skipped(filename));
  };

  const handleRemoveFavorite = (recipe: RecipeItem) => {
    setSavedIds((prev) => prev.filter((id) => id !== recipe.id));
    setFeedback(d.feedback.favoriteRemoved(recipe.title[lang]));
  };

  const handleAddNote = () => {
    const clean = noteDraft.trim();
    if (!clean) return;
    setNotes((prev) => [
      {
        id: `note-${Date.now()}`,
        text: clean,
        createdAt: new Date().toISOString(),
        category: noteCategory,
        pinned: false,
      },
      ...prev,
    ]);
    setNoteDraft('');
    setFeedback(d.feedback.noteAdded);
  };

  const handleTogglePin = (id: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n))
    );
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    setFeedback(d.feedback.noteDeleted);
  };

  const handleLogCooked = (recipeId: string) => {
    const recipe = recipeById.get(recipeId);
    if (!recipe) return;
    setHistory((prev) => [
      {
        id: `hist-${Date.now()}`,
        recipeId,
        cookedAt: new Date().toISOString().slice(0, 10),
        servings,
      },
      ...prev,
    ]);
    setFeedback(d.feedback.historyAdded(recipe.title[lang]));
  };

  const handleRemoveHistory = (id: string) => {
    setHistory((prev) => prev.filter((h) => h.id !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
    setFeedback(d.feedback.historyCleared);
  };

  const handleUpdatePlanSlot = (day: DaySlotKey, patch: Partial<DayPlanSlot>) => {
    setPlan((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        ...patch,
      },
    }));
  };

  const handleSendRecipeMissing = (recipe: RecipeItem, customServings?: number) => {
    const missing = computeMissingIngredientsForRecipes(
      [recipe],
      stock,
      customServings ?? servings,
      lang
    );
    if (missing.length === 0) {
      setFeedback(d.feedback.noMissing);
      return;
    }
    const count = onMergeToShoppingList(missing);
    setFeedback(d.feedback.sentMissing(count));
  };

  const handleSendWeeklyPlanMissing = () => {
    if (plannedRecipes.length === 0) {
      setFeedback(d.feedback.noMissing);
      return;
    }
    const missing = computeMissingIngredientsForRecipes(plannedRecipes, stock, servings, lang);
    if (missing.length === 0) {
      setFeedback(d.feedback.noMissing);
      return;
    }
    const count = onMergeToShoppingList(missing);
    setFeedback(d.feedback.sentMissing(count));
  };

  const buildTextSummary = (): string => {
    const lines: string[] = [
      `KitchenCraft_v3.1 — ${d.title}`,
      '================================',
      '',
      `${d.favoritesTitle} (${favoriteRecipes.length}):`,
      ...(favoriteRecipes.length
        ? favoriteRecipes.map((r) => `- ${r.title[lang]} (${r.prepMinutes} ${d.minutesShort})`)
        : ['- (—)']),
      '',
      `${d.notesTitle} (${sortedNotes.length}):`,
      ...(sortedNotes.length
        ? sortedNotes.map((n) => `- ${n.pinned ? '★ ' : ''}${n.text}`)
        : ['- (—)']),
      '',
      `${d.historyTitle} (${history.length}):`,
      ...(history.length
        ? history.map((h) => {
            const r = recipeById.get(h.recipeId);
            return `- ${h.cookedAt}: ${r ? r.title[lang] : h.recipeId} (${h.servings})`;
          })
        : ['- (—)']),
      '',
      `${d.plannerTitle}:`,
      ...DAY_KEYS.map((day) => {
        const slot = plan[day];
        const r = recipeById.get(slot.recipeId);
        return `- ${d.dayLabels[day]}: ${r ? r.title[lang] : '—'} (${slot.servings})${
          slot.note ? ` · ${slot.note}` : ''
        }`;
      }),
    ];
    return lines.join('\n');
  };

  const handleExportCsv = () => {
    const header = ['Section', 'Label', 'Detail', 'DateOrServings'];
    const rows: string[][] = [];
    for (const r of favoriteRecipes) {
      rows.push(['Favorite', escapeCsv(r.title[lang]), escapeCsv(catLabels[r.category]), `${r.prepMinutes}m`]);
    }
    for (const n of sortedNotes) {
      rows.push([
        'Note',
        escapeCsv(n.category ? d.noteCategories[n.category] : d.noteCategories.tip),
        escapeCsv(n.text),
        n.createdAt.slice(0, 10),
      ]);
    }
    for (const h of history) {
      const r = recipeById.get(h.recipeId);
      rows.push(['History', escapeCsv(r ? r.title[lang] : h.recipeId), `${h.servings}`, h.cookedAt]);
    }
    for (const day of DAY_KEYS) {
      const slot = plan[day];
      const r = recipeById.get(slot.recipeId);
      rows.push([
        'Planner',
        escapeCsv(d.dayLabels[day]),
        escapeCsv(`${r ? r.title[lang] : ''}${slot.note ? ` | ${slot.note}` : ''}`),
        String(slot.servings),
      ]);
    }
    const csv = [header.join(','), ...rows.map((row) => row.join(','))].join('\n');
    triggerFileDownload(csv, 'kitchencraft_carnet.csv', 'text/csv;charset=utf-8;');
    setFeedback(d.feedback.downloaded);
  };

  const handleExportJson = () => {
    const payload = {
      app: 'KitchenCraft_v3.1',
      exportedAt: new Date().toISOString(),
      favorites: savedIds,
      notes,
      history,
      weeklyPlan: plan,
    };
    triggerFileDownload(
      JSON.stringify(payload, null, 2),
      'kitchencraft_carnet_backup.json',
      'application/json;charset=utf-8;'
    );
    setFeedback(d.feedback.downloaded);
  };

  const handleCopyText = async () => {
    const text = buildTextSummary();
    try {
      await navigator.clipboard.writeText(text);
      setFeedback(d.feedback.copied);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setFeedback(d.feedback.copied);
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

  const emailSubject = encodeURIComponent(`KitchenCraft_v3.1 — ${d.title}`);
  const emailBody = encodeURIComponent(buildTextSummary());
  const mailtoHref = `mailto:?subject=${emailSubject}&body=${emailBody}`;

  const subTabs: ReadonlyArray<{ id: SubTabDId; label: string }> = [
    { id: 'section-d1', label: d.subTabs.d1 },
    { id: 'section-d2', label: d.subTabs.d2 },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header block — bounded Master_Style craft trim + S2–S5 clay header icon */}
      <div className="kc-craft-frame kc-no-print rounded-3xl">
        <div className="kc-craft-header-strip flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-4">
            <span className="kc-clay-icon h-12 w-12 sm:h-14 sm:w-14" aria-hidden="true">
              <BookMarked className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2} />
            </span>
            <div>
              <span className="kc-craft-badge inline-block rounded-md px-2 py-0.5 text-[11px] font-bold tabular-nums">
                {d.codeBadge}
              </span>
              <h1 className="kc-title-dominant mt-1.5 text-balance text-2xl font-bold tracking-tight sm:text-3xl">
                {d.title}
              </h1>
              <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">{d.subtitle}</p>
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
          <nav className="kc-subtab-strip" aria-label={d.subNavAria}>
            {subTabs.map((st) => {
              const tip =
                st.id === 'section-d1'
                  ? NAV_TOOLTIPS[lang].notebook
                  : NAV_TOOLTIPS[lang].sharedTable;
              const StIcon = st.id === 'section-d1' ? BookMarked : CalendarDays;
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
            aria-label={d.actions.remove}
            className="kc-btn-b2 kc-focus-ring h-8 w-8 p-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* D.1 Personal Notebook: Favorites, Notes & History */}
      <section
        id="section-d1"
        aria-labelledby="d1-title"
        className="kc-craft-frame scroll-mt-20 rounded-3xl"
      >
        <div className="kc-craft-header-strip flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
              <Bookmark className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="kc-craft-badge rounded-md px-2 py-0.5 tabular-nums">
                  {d.sectionCodes.d1}
                </span>
                <span style={{ color: 'var(--kc-text-muted)' }}>
                  {d.historyCount(history.length)}
                </span>
              </div>
              <h2
                id="d1-title"
                className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
              >
                {d.d1Title}
              </h2>
              <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">{d.d1Subtitle}</p>
            </div>
          </div>
        </div>

        {/* Clean untextured body */}
        <div className="space-y-8 p-5 sm:p-7">
          {/* Favorites */}
          <div>
            <h3 className="kc-title-dominant text-sm font-bold">{d.favoritesTitle}</h3>
            {favoriteRecipes.length === 0 ? (
              <p
                className="kc-surface-inset mt-3 rounded-2xl p-6 text-center text-sm"
                style={{ color: 'var(--kc-text-muted)' }}
              >
                {d.favoritesEmpty}
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                {favoriteRecipes.map((recipe) => {
                  const match = matchStockToRecipe(recipe, stock);
                  const isSpeaking = speakingId === `d-${recipe.id}`;
                  return (
                    <article key={recipe.id} className="kc-recipe-card">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                          <span style={{ color: 'var(--kc-text-muted)' }}>
                            {catLabels[recipe.category]} · {recipe.prepMinutes} {d.minutesShort}
                          </span>
                          <span className="kc-craft-badge rounded-md px-2 py-0.5 text-[11px] tabular-nums">
                            {match.matchPct}%
                          </span>
                        </div>
                        <h4 className="kc-title-dominant mt-1.5 text-base font-bold">
                          {recipe.title[lang]}
                        </h4>
                        <p className="kc-subtitle-dominant mt-1 text-xs leading-relaxed">
                          {recipe.description[lang]}
                        </p>
                      </div>

                      <div
                        className="kc-no-print mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3"
                        style={{ borderColor: 'var(--kc-border)' }}
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSpeak(recipe)}
                            aria-pressed={isSpeaking}
                            className="kc-btn-b2 kc-focus-ring min-h-[36px] px-2.5 text-xs"
                          >
                            {isSpeaking ? (
                              <VolumeX className="h-3.5 w-3.5" />
                            ) : (
                              <Volume2 className="h-3.5 w-3.5" />
                            )}
                            <span>{isSpeaking ? d.actions.stopSpeak : d.actions.speak}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleLogCooked(recipe.id)}
                            className="kc-btn-b2 kc-focus-ring min-h-[36px] px-2.5 text-xs"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{d.actions.markCooked}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSendRecipeMissing(recipe)}
                            className="kc-btn-b2 kc-focus-ring min-h-[36px] px-2.5 text-xs"
                          >
                            <ShoppingCart className="h-3.5 w-3.5" />
                            <span>{d.actions.sendMissingToP2}</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveFavorite(recipe)}
                          aria-label={d.actions.remove}
                          className="kc-btn-b2-danger kc-focus-ring h-9 w-9 p-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Culinary Notes */}
          <div className="border-t pt-6" style={{ borderColor: 'var(--kc-border)' }}>
            <h3 className="kc-title-dominant text-sm font-bold">{d.notesTitle}</h3>
            <div className="kc-no-print mt-3 flex flex-col gap-2 sm:flex-row">
              <select
                aria-label={d.noteCategoryLabel}
                value={noteCategory}
                onChange={(e) => setNoteCategory(e.target.value as NoteCategory)}
                className="kc-focus-ring h-12 rounded-xl border px-3 text-sm font-medium sm:w-40"
                style={{
                  borderColor: 'var(--kc-border-strong)',
                  color: 'var(--kc-text)',
                  backgroundColor: 'var(--kc-surface-raised)',
                }}
              >
                <option value="tip">{d.noteCategories.tip}</option>
                <option value="twist">{d.noteCategories.twist}</option>
                <option value="guest">{d.noteCategories.guest}</option>
              </select>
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
                placeholder={d.notePlaceholder}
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
                <span>{d.actions.addNote}</span>
              </button>
            </div>

            {sortedNotes.length === 0 ? (
              <p className="mt-3 text-sm" style={{ color: 'var(--kc-text-muted)' }}>
                {d.notesEmpty}
              </p>
            ) : (
              <ul className="mt-4 space-y-2">
                {sortedNotes.map((note) => (
                  <li
                    key={note.id}
                    className="kc-surface-inset flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-sm"
                  >
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                      <span className="kc-craft-badge shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold">
                        {d.noteCategories[note.category ?? 'tip']}
                      </span>
                      <span className="min-w-0 break-words" style={{ color: 'var(--kc-text)' }}>
                        {note.text}
                      </span>
                    </div>
                    <div className="kc-no-print flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleTogglePin(note.id)}
                        aria-label={note.pinned ? d.actions.unpin : d.actions.pin}
                        aria-pressed={Boolean(note.pinned)}
                        className={`${note.pinned ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring h-8 w-8 p-0`}
                      >
                        {note.pinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteNote(note.id)}
                        aria-label={d.actions.remove}
                        className="kc-btn-b2-danger kc-focus-ring h-8 w-8 p-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Cooking History */}
          <div className="border-t pt-6" style={{ borderColor: 'var(--kc-border)' }}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4" style={{ color: 'var(--kc-accent)' }} />
                <h3 className="kc-title-dominant text-sm font-bold">{d.historyTitle}</h3>
              </div>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="kc-btn-b2-danger kc-no-print kc-focus-ring min-h-[34px] px-3 text-xs"
                >
                  {d.clearHistory}
                </button>
              )}
            </div>

            <div className="kc-no-print mt-3 flex flex-col gap-2 sm:flex-row">
              <select
                aria-label={d.logRecipePlaceholder}
                value={historyRecipePick}
                onChange={(e) => setHistoryRecipePick(e.target.value)}
                className="kc-focus-ring h-11 flex-1 rounded-xl border px-3 text-sm font-medium"
                style={{
                  borderColor: 'var(--kc-border-strong)',
                  color: 'var(--kc-text)',
                  backgroundColor: 'var(--kc-surface-raised)',
                }}
              >
                {STARTER_RECIPES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title[lang]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => handleLogCooked(historyRecipePick)}
                className="kc-btn-b2 kc-focus-ring min-h-[44px] shrink-0 px-4 text-sm"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{d.logRecipeButton}</span>
              </button>
            </div>

            {history.length === 0 ? (
              <p className="mt-3 text-sm" style={{ color: 'var(--kc-text-muted)' }}>
                {d.historyEmpty}
              </p>
            ) : (
              <ul className="mt-4 space-y-2">
                {history.map((entry) => {
                  const r = recipeById.get(entry.recipeId);
                  return (
                    <li
                      key={entry.id}
                      className="flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-sm"
                      style={{
                        backgroundColor: 'var(--kc-bg)',
                        borderColor: 'var(--kc-border)',
                      }}
                    >
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold" style={{ color: 'var(--kc-text)' }}>
                          {r ? r.title[lang] : entry.recipeId}
                        </span>
                        <span
                          className="ms-2 text-xs tabular-nums"
                          style={{ color: 'var(--kc-text-muted)' }}
                        >
                          {entry.cookedAt} · {entry.servings}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveHistory(entry.id)}
                        aria-label={d.actions.remove}
                        className="kc-btn-b2-danger kc-no-print kc-focus-ring h-8 w-8 shrink-0 p-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* D.2 Shared Table Planner, Exports & Audio Cues */}
      <section
        id="section-d2"
        aria-labelledby="d2-title"
        className="kc-craft-frame scroll-mt-20 rounded-3xl"
      >
        <div className="kc-craft-header-strip flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
              <CalendarDays className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="kc-craft-badge rounded-md px-2 py-0.5 tabular-nums">
                  {d.sectionCodes.d2}
                </span>
              </div>
              <h2
                id="d2-title"
                className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
              >
                {d.d2Title}
              </h2>
              <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">{d.d2Subtitle}</p>
            </div>
          </div>

          <div className="kc-no-print flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSendWeeklyPlanMissing}
              className="kc-btn-b2-primary kc-focus-ring min-h-[42px] px-4 text-xs"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>{d.actions.sendPlanMissingToP2}</span>
            </button>
            <button
              type="button"
              onClick={onOpenP2}
              className="kc-btn-b2 kc-focus-ring min-h-[42px] px-4 text-xs"
            >
              <span>{d.actions.goToP2}</span>
            </button>
          </div>
        </div>

        <div className="space-y-6 p-5 sm:p-7">
          <div className="grid grid-cols-1 gap-3">
            {DAY_KEYS.map((day) => {
              const slot = plan[day];
              const chosenRecipe = recipeById.get(slot.recipeId);
              const isSpeaking = chosenRecipe ? speakingId === `d-plan-${day}` : false;
              return (
                <div
                  key={day}
                  className="flex flex-col gap-3 rounded-2xl border p-4 lg:flex-row lg:items-center"
                  style={{
                    backgroundColor: 'var(--kc-bg)',
                    borderColor: 'var(--kc-border)',
                  }}
                >
                  <span
                    className="kc-title-dominant w-28 shrink-0 text-sm font-bold"
                  >
                    {d.dayLabels[day]}
                  </span>

                  <select
                    aria-label={d.dayLabels[day]}
                    value={slot.recipeId}
                    onChange={(e) => handleUpdatePlanSlot(day, { recipeId: e.target.value })}
                    className="kc-focus-ring h-11 flex-1 rounded-xl border px-3 text-sm font-medium"
                    style={{
                      borderColor: 'var(--kc-border-strong)',
                      color: 'var(--kc-text)',
                      backgroundColor: 'var(--kc-surface-raised)',
                    }}
                  >
                    <option value="">{d.plannerRecipeNone}</option>
                    {STARTER_RECIPES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title[lang]} ({r.prepMinutes} {d.minutesShort})
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={slot.note}
                    onChange={(e) => handleUpdatePlanSlot(day, { note: e.target.value })}
                    placeholder={d.plannerNotePlaceholder}
                    className="kc-focus-ring h-11 flex-1 rounded-xl border px-3 text-sm"
                    style={{
                      borderColor: 'var(--kc-border-strong)',
                      color: 'var(--kc-text)',
                      backgroundColor: 'var(--kc-surface-raised)',
                    }}
                  />

                  <div className="flex shrink-0 items-center gap-2">
                    <label
                      className="flex items-center gap-1.5 text-xs font-semibold"
                      style={{ color: 'var(--kc-text-muted)' }}
                    >
                      <span>{d.plannerServingsLabel}</span>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={slot.servings}
                        onChange={(e) => {
                          const v = Number.parseInt(e.target.value, 10);
                          if (Number.isFinite(v)) {
                            handleUpdatePlanSlot(day, { servings: Math.min(12, Math.max(1, v)) });
                          }
                        }}
                        className="kc-focus-ring h-10 w-16 rounded-xl border px-2 text-center text-sm font-bold tabular-nums"
                        style={{
                          borderColor: 'var(--kc-border-strong)',
                          color: 'var(--kc-text)',
                          backgroundColor: 'var(--kc-surface-raised)',
                        }}
                      />
                    </label>

                    {chosenRecipe && (
                      <button
                        type="button"
                        onClick={() => {
                          setTtsNotice(null);
                          void toggleRecipeSpeech({
                            id: `d-plan-${day}`,
                            textParts: [
                              chosenRecipe.title[lang],
                              chosenRecipe.description[lang],
                              ...chosenRecipe.steps[lang],
                            ],
                            lang,
                            onStateChange: (activeId, status: TTSStatus) => {
                              setSpeakingId(activeId);
                              if (status === 'unavailable') setTtsNotice(d.ttsMessages.unavailable);
                              else if (status === 'no-voice') setTtsNotice(d.ttsMessages.noArabicVoice);
                              else if (status === 'error') setTtsNotice(d.ttsMessages.error);
                            },
                          });
                        }}
                        aria-label={isSpeaking ? d.actions.stopSpeak : d.actions.speak}
                        aria-pressed={isSpeaking}
                        className="kc-btn-b2 kc-no-print kc-focus-ring h-10 w-10 p-0"
                      >
                        {isSpeaking ? (
                          <VolumeX className="h-4 w-4" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Multi-format Exports + mailto: */}
          <div className="kc-no-print border-t pt-6" style={{ borderColor: 'var(--kc-border)' }}>
            <h3 className="kc-title-dominant text-sm font-bold">{d.exportsTitle}</h3>
            <div className="mt-3 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleExportCsv}
                className="kc-btn-b2 kc-focus-ring min-h-[42px] px-4 text-xs"
              >
                <Download className="h-4 w-4" style={{ color: 'var(--kc-accent)' }} />
                <span>{d.actions.exportCsv}</span>
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="kc-btn-b2 kc-focus-ring min-h-[42px] px-4 text-xs"
              >
                <Printer className="h-4 w-4" style={{ color: 'var(--kc-accent)' }} />
                <span>{d.actions.exportPdf}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCopyText()}
                className="kc-btn-b2 kc-focus-ring min-h-[42px] px-4 text-xs"
              >
                <Copy className="h-4 w-4" style={{ color: 'var(--kc-accent)' }} />
                <span>{d.actions.exportText}</span>
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="kc-btn-b2 kc-focus-ring min-h-[42px] px-4 text-xs"
              >
                <FileJson className="h-4 w-4" style={{ color: 'var(--kc-accent)' }} />
                <span>{d.actions.exportJson}</span>
              </button>
              <a
                href={mailtoHref}
                className="kc-btn-b2 kc-focus-ring min-h-[42px] px-4 text-xs no-underline"
              >
                <Mail className="h-4 w-4" style={{ color: 'var(--kc-accent)' }} />
                <span>{d.actions.exportEmail}</span>
              </a>
            </div>
          </div>

          {/* Locked external audio cues */}
          <div className="kc-no-print border-t pt-5" style={{ borderColor: 'var(--kc-border)' }}>
            <span className="kc-title-dominant mb-2 block text-xs font-bold">
              {d.audioCues.title}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleAudioCue('prep')}
                className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
              >
                {d.audioCues.prep}
              </button>
              <button
                type="button"
                onClick={() => void handleAudioCue('oven')}
                className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
              >
                {d.audioCues.oven}
              </button>
              <button
                type="button"
                onClick={() => void handleAudioCue('done')}
                className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
              >
                {d.audioCues.done}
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
            {d.storageNote}
          </p>
        </div>
      </section>
    </div>
  );
}
