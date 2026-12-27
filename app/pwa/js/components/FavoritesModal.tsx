import { BookOpen, Clock, Heart, Mic, Trash2, X } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import type { LangCode } from '../types/shell';
import { STARTER_RECIPES } from '../data/tabAData';
import { formatNumber } from '../core/i18n';

interface FavoritesModalProps {
  open: boolean;
  lang: LangCode;
  favorites: string[];
  onClose: () => void;
  onToggleFavorite: (recipeId: string) => void;
  onOpenRecipeInCatalog: (recipeId: string) => void;
  onLaunchHandsFree: (recipeId: string) => void;
}

interface FavCopy {
  badge: string;
  title: string;
  subtitle: string;
  emptyTitle: string;
  emptyDesc: string;
  openCatalog: string;
  removeFav: string;
  viewRecipe: string;
  cookHandsFree: string;
  minutesShort: string;
  countLabel: (n: number) => string;
  close: string;
}

const COPY: Record<LangCode, FavCopy> = {
  fr: {
    badge: 'Favoris',
    title: 'Mes recettes coup de cœur',
    subtitle: 'Retrouvez vos recettes sauvegardées et lancez la cuisine mains libres en un geste.',
    emptyTitle: 'Aucun favori enregistré',
    emptyDesc: 'Touchez le cœur sur n’importe quelle carte du catalogue pour la garder ici.',
    openCatalog: 'Ouvrir le catalogue',
    removeFav: 'Retirer des favoris',
    viewRecipe: 'Voir la fiche',
    cookHandsFree: 'Mains libres',
    minutesShort: 'min',
    countLabel: (n) => `${formatNumber(n, 'fr')} ${n > 1 ? 'recettes sauvegardées' : 'recette sauvegardée'}`,
    close: 'Fermer',
  },
  ar: {
    badge: 'المفضلة',
    title: 'وصفاتي المفضلة',
    subtitle: 'اعثر بسرعة على وصفاتك المحفوظة وابدأ وضع الطهي بدون لمس بضغطة واحدة.',
    emptyTitle: 'لا توجد وصفات مفضلة بعد',
    emptyDesc: 'اضغط على أيقونة القلب في أي بطاقة وصفة داخل الدليل لحفظها هنا.',
    openCatalog: 'تصفح الدليل',
    removeFav: 'إزالة من المفضلة',
    viewRecipe: 'عرض الوصفة',
    cookHandsFree: 'بدون لمس',
    minutesShort: 'د',
    countLabel: (n) => `${formatNumber(n, 'ar')} ${n === 1 ? 'وصفة محفوظة' : 'وصفات محفوظة'}`,
    close: 'إغلاق',
  },
  en: {
    badge: 'Favorites',
    title: 'Saved favorite recipes',
    subtitle: 'Access your heart-saved dishes instantly or launch hands-free step-by-step cooking.',
    emptyTitle: 'No favorites saved yet',
    emptyDesc: 'Tap the heart icon on any recipe card in the catalog to keep it right here.',
    openCatalog: 'Browse catalog',
    removeFav: 'Remove from favorites',
    viewRecipe: 'Open recipe',
    cookHandsFree: 'Hands-free',
    minutesShort: 'min',
    countLabel: (n) => `${formatNumber(n, 'en')} saved ${n === 1 ? 'recipe' : 'recipes'}`,
    close: 'Close',
  },
};

export function FavoritesModal({
  open,
  lang,
  favorites,
  onClose,
  onToggleFavorite,
  onOpenRecipeInCatalog,
  onLaunchHandsFree,
}: FavoritesModalProps) {
  const c = COPY[lang];

  const savedRecipes = useMemo(() => {
    const map = new Map(STARTER_RECIPES.map((r) => [r.id, r]));
    return favorites.map((id) => map.get(id)).filter((r): r is NonNullable<typeof r> => Boolean(r));
  }, [favorites]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="kc-no-print fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(28, 22, 20, 0.56)', backdropFilter: 'blur(4px)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="kc-favorites-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="kc-craft-frame max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl">
        {/* Torn-paper header strip */}
        <div className="kc-craft-header-strip flex items-start justify-between gap-3 p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
              <Heart className="h-5 w-5 fill-red-500 text-red-500" strokeWidth={2.1} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="kc-craft-badge inline-block rounded-md px-2 py-0.5 text-[11px] font-bold">
                  {c.badge}
                </span>
                <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--kc-text-muted)' }}>
                  {c.countLabel(savedRecipes.length)}
                </span>
              </div>
              <h2
                id="kc-favorites-title"
                className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
              >
                {c.title}
              </h2>
              <p className="kc-subtitle-dominant mt-1 text-sm">{c.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={c.close}
            title={c.close}
            className="kc-btn-b2 kc-focus-ring h-9 w-9 shrink-0 p-0"
          >
            <X className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>

        {/* Clean untextured body */}
        <div className="p-5 sm:p-6" style={{ backgroundImage: 'none' }}>
          {savedRecipes.length === 0 ? (
            <div className="kc-surface-inset flex flex-col items-center rounded-2xl px-6 py-10 text-center">
              <Heart className="h-10 w-10 opacity-35" style={{ color: 'var(--kc-text-muted)' }} strokeWidth={1.7} />
              <div className="mt-3 text-base font-bold" style={{ color: 'var(--kc-text)' }}>
                {c.emptyTitle}
              </div>
              <p className="mt-1 max-w-md text-sm" style={{ color: 'var(--kc-text-muted)' }}>
                {c.emptyDesc}
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenRecipeInCatalog(STARTER_RECIPES[0].id);
                }}
                className="kc-btn-b2-primary kc-focus-ring mt-5 min-h-[42px] px-4 text-xs sm:text-sm"
              >
                <BookOpen className="h-4 w-4" />
                <span>{c.openCatalog}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {savedRecipes.map((recipe) => (
                <article
                  key={recipe.id}
                  className="kc-surface-inset flex flex-col justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <h3 className="kc-title-dominant truncate text-base font-bold">
                      {recipe.title[lang]}
                    </h3>
                    <div
                      className="mt-1 flex items-center gap-2 text-xs font-medium tabular-nums"
                      style={{ color: 'var(--kc-text-muted)' }}
                    >
                      <Clock className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {formatNumber(recipe.prepMinutes, lang)} {c.minutesShort}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLaunchHandsFree(recipe.id)}
                      className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3 text-xs"
                    >
                      <Mic className="h-3.5 w-3.5" style={{ color: 'var(--kc-accent)' }} />
                      <span>{c.cookHandsFree}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenRecipeInCatalog(recipe.id);
                      }}
                      className="kc-btn-b2-primary kc-focus-ring min-h-[38px] px-3 text-xs"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>{c.viewRecipe}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(recipe.id)}
                      title={c.removeFav}
                      aria-label={`${c.removeFav}: ${recipe.title[lang]}`}
                      className="kc-btn-b2 kc-focus-ring h-9 w-9 p-0"
                      style={{ color: 'var(--kc-danger)' }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
