import { ArrowLeft, ArrowRight, BookOpen, Refrigerator, ShoppingCart } from 'lucide-react';
import type { CurrencyCode, LangCode, RouteId } from '../types/shell';
import type { TabABudgetSummary } from '../types/fridge';
import type { TabASectionId } from './tabB/TabBCatalogue';
import { formatMoney } from '../core/fridgeUtils';
import { formatNumber, TRANSLATIONS } from '../core/i18n';
import { NAV_TOOLTIPS } from '../core/navTooltips';

interface ImpactPlaceholderProps {
  lang: LangCode;
  currency: CurrencyCode;
  budget?: TabABudgetSummary;
  recipesCount?: number;
  shoppingCount?: number;
  onNavigate: (route: RouteId) => void;
  onJumpToTabA?: (section: TabASectionId) => void;
}

export function ImpactPlaceholder({
  lang,
  currency,
  budget,
  recipesCount = 0,
  shoppingCount = 0,
  onNavigate,
  onJumpToTabA,
}: ImpactPlaceholderProps) {
  const t = TRANSLATIONS[lang];
  const ip = t.impactPage;
  const BackArrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  const freshCount = budget?.freshCount ?? 0;
  const expiringCount = budget?.expiringCount ?? 0;
  const expiredCount = budget?.expiredCount ?? 0;
  const totalItems = freshCount + expiringCount + expiredCount;
  const hasStock = freshCount + expiringCount > 0;

  // Conservative estimate purely from live A.1 stock count (never fake hardcoded figures)
  const estKgSaved = hasStock ? (freshCount * 0.2 + expiringCount * 0.35).toFixed(1) : '0.0';
  const estCo2 = hasStock ? (Number(estKgSaved) * 2.5).toFixed(1) : '0.0';

  const freshPct = totalItems > 0 ? Math.round((freshCount / totalItems) * 100) : 0;
  const soonPct = totalItems > 0 ? Math.round((expiringCount / totalItems) * 100) : 0;
  const expiredPct = totalItems > 0 ? Math.round((expiredCount / totalItems) * 100) : 0;

  const handleOpenSection = (section: TabASectionId) => {
    if (onJumpToTabA) {
      onJumpToTabA(section);
    } else {
      onNavigate('A');
    }
  };

  return (
    <section
      aria-labelledby="impact-page-title"
      className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12"
    >
      <div className="kc-craft-frame rounded-3xl">
        <div className="kc-craft-header-strip p-5 sm:p-6">
          <div
            className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold"
            style={{ color: 'var(--kc-text-muted)' }}
          >
            <span className="kc-craft-badge rounded-md px-2 py-0.5 tabular-nums">
              {ip.code}
            </span>
            <span aria-hidden="true">·</span>
            <span>{t.phaseBadge}</span>
          </div>

          <h1
            id="impact-page-title"
            className="kc-title-dominant text-balance text-2xl font-bold tracking-tight sm:text-3xl"
          >
            {ip.title}
          </h1>

          <p className="kc-subtitle-dominant mt-2 max-w-2xl text-sm leading-relaxed">
            {ip.subtitle}
          </p>
        </div>

        {/* Strictly flat untextured body, charts & counters (NO Master_Style texture) */}
        <div className="p-5 sm:p-7" style={{ backgroundImage: 'none' }}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="kc-surface-inset rounded-2xl p-5" style={{ backgroundImage: 'none' }}>
              <div className="text-xs font-medium" style={{ color: 'var(--kc-text-muted)' }}>
                {ip.cards.savedKg}
              </div>
              <div
                className="mt-2 text-2xl font-semibold tabular-nums"
                style={{ color: 'var(--kc-text)' }}
              >
                {`${estKgSaved} ${lang === 'ar' ? 'كغ' : 'kg'}`}
              </div>
            </div>

            <div className="kc-surface-band rounded-2xl p-5" style={{ backgroundImage: 'none' }}>
              <div className="text-xs font-medium opacity-85">
                {ip.cards.savings}
              </div>
              <div className="mt-2 text-2xl font-semibold tabular-nums">
                {formatMoney(budget?.estimatedSavings ?? 0, currency)}
              </div>
            </div>

            <div className="kc-surface-inset rounded-2xl p-5" style={{ backgroundImage: 'none' }}>
              <div className="text-xs font-medium" style={{ color: 'var(--kc-text-muted)' }}>
                {ip.cards.co2}
              </div>
              <div
                className="mt-2 text-2xl font-semibold tabular-nums"
                style={{ color: 'var(--kc-text)' }}
              >
                {`${estCo2} ${lang === 'ar' ? 'كغ' : 'kg CO₂'}`}
              </div>
            </div>
          </div>

          {/* Live alignment with A.1 / A.2 / A.3 (flat untextured panels & chart bar) */}
          <div className="mt-6 border-t pt-6" style={{ borderColor: 'var(--kc-border)' }}>
            <h2 className="kc-title-dominant text-sm font-bold">{ip.alignedTitle}</h2>

            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {/* A.1 Stock Freshness */}
              <div className="kc-surface-inset rounded-2xl p-4" style={{ backgroundImage: 'none' }}>
                <div className="text-xs font-semibold" style={{ color: 'var(--kc-text)' }}>
                  {ip.a1Label}
                </div>
                <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--kc-bg)' }}>
                  {freshPct > 0 && (
                    <div
                      className="h-full"
                      style={{ width: `${freshPct}%`, backgroundColor: '#5f7b58' }}
                      aria-hidden="true"
                    />
                  )}
                  {soonPct > 0 && (
                    <div
                      className="h-full"
                      style={{ width: `${soonPct}%`, backgroundColor: '#d98a19' }}
                      aria-hidden="true"
                    />
                  )}
                  {expiredPct > 0 && (
                    <div
                      className="h-full"
                      style={{ width: `${expiredPct}%`, backgroundColor: '#b03e41' }}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="mt-2.5 space-y-1 text-xs tabular-nums" style={{ color: 'var(--kc-text-muted)' }}>
                  <div className="flex justify-between">
                    <span>{ip.fresh}</span>
                    <span className="font-semibold" style={{ color: '#2c4a26' }}>{freshCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{ip.soon}</span>
                    <span className="font-semibold" style={{ color: '#704104' }}>{expiringCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{ip.expired}</span>
                    <span className="font-semibold" style={{ color: '#721c20' }}>{expiredCount}</span>
                  </div>
                </div>
              </div>

              {/* A.2 Budget & Servings (declarative currency, zero FX conversion) */}
              <div className="kc-surface-inset rounded-2xl p-4" style={{ backgroundImage: 'none' }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold" style={{ color: 'var(--kc-text)' }}>
                    {ip.a2Label}
                  </span>
                  <span className="text-[11px] font-bold tabular-nums" style={{ color: 'var(--kc-accent)' }}>
                    {currency}
                  </span>
                </div>
                <div className="mt-2.5 space-y-1.5 text-xs tabular-nums" style={{ color: 'var(--kc-text-muted)' }}>
                  <div className="flex justify-between">
                    <span>{ip.totalCost}</span>
                    <span className="font-semibold" style={{ color: 'var(--kc-text)' }}>
                      {formatMoney(budget?.totalCost ?? 0, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{ip.perPerson}</span>
                    <span className="font-semibold" style={{ color: 'var(--kc-text)' }}>
                      {formatMoney(budget?.costPerPerson ?? 0, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{ip.servingsLabel(budget?.servings ?? 4)}</span>
                    <span className="font-semibold" style={{ color: 'var(--kc-text)' }}>1–12</span>
                  </div>
                </div>
              </div>

              {/* A.3 Rotation */}
              <div className="kc-surface-inset flex flex-col justify-between rounded-2xl p-4" style={{ backgroundImage: 'none' }}>
                <div>
                  <div className="text-xs font-semibold" style={{ color: 'var(--kc-text)' }}>
                    {ip.a3Label}
                  </div>
                  <div className="mt-2 text-lg font-bold tabular-nums" style={{ color: 'var(--kc-text)' }}>
                    {ip.activeRecipes(recipesCount)}
                  </div>
                </div>
                <p className="mt-2 text-[11px] leading-snug" style={{ color: 'var(--kc-text-muted)' }}>
                  {ip.currencyNote}
                </p>
              </div>
            </div>
          </div>

          <div
            className="mt-8 flex flex-col items-start justify-between gap-4 border-t pt-6 sm:flex-row sm:items-center"
            style={{ borderColor: 'var(--kc-border)' }}
          >
            <p className="max-w-xl text-sm leading-relaxed" style={{ color: 'var(--kc-text-muted)' }}>
              {hasStock ? ip.liveNotice : ip.emptyNotice}
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleOpenSection('section-a1')}
                title={NAV_TOOLTIPS[lang].fridge.tooltip}
                aria-label={`${NAV_TOOLTIPS[lang].fridge.label} — ${NAV_TOOLTIPS[lang].fridge.tooltip}`}
                className="kc-subtab-tag kc-focus-ring !min-h-[40px] !px-3.5 !pe-6 text-xs"
              >
                <Refrigerator className="h-3.5 w-3.5 shrink-0" strokeWidth={2.1} />
                <span>{NAV_TOOLTIPS[lang].fridge.label}</span>
              </button>
              <button
                type="button"
                onClick={() => handleOpenSection('section-a3')}
                title={NAV_TOOLTIPS[lang].recipes.tooltip}
                aria-label={`${NAV_TOOLTIPS[lang].recipes.label} — ${NAV_TOOLTIPS[lang].recipes.tooltip}`}
                className="kc-subtab-tag kc-focus-ring !min-h-[40px] !px-3.5 !pe-6 text-xs"
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" strokeWidth={2.1} />
                <span>{NAV_TOOLTIPS[lang].recipes.label}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('P2')}
                title={NAV_TOOLTIPS[lang].missing.tooltip}
                aria-label={`${NAV_TOOLTIPS[lang].missing.label} — ${NAV_TOOLTIPS[lang].missing.tooltip}`}
                className="kc-subtab-tag is-p2 kc-focus-ring !min-h-[40px] !px-3.5 !pe-6 text-xs"
              >
                <ShoppingCart className="h-3.5 w-3.5 shrink-0" strokeWidth={2.1} />
                <span>{NAV_TOOLTIPS[lang].missing.label}</span>
                {shoppingCount > 0 && (
                  <span
                    dir="ltr"
                    className="min-w-[18px] rounded-full px-1.5 py-0.5 text-center text-[10px] font-bold leading-none tabular-nums"
                    style={{ backgroundColor: 'rgba(255,255,255,0.22)', color: 'var(--kc-band-ink)' }}
                  >
                    {formatNumber(shoppingCount, lang)}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('A')}
                title={NAV_TOOLTIPS[lang].fridge.tooltip}
                aria-label={`${t.backToFridge} — ${NAV_TOOLTIPS[lang].fridge.tooltip}`}
                className="kc-btn-b2 kc-focus-ring min-h-[40px] px-3.5 text-xs"
              >
                <span>{t.backToFridge}</span>
                <BackArrow className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
