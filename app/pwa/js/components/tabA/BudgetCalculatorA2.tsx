import { Minus, Plus, Wallet } from 'lucide-react';
import type { CurrencyCode, LangCode } from '../../types/shell';
import type { TabABudgetSummary } from '../../types/fridge';
import { LOCKED_CURRENCIES } from '../../core/currencies';
import { formatMoney } from '../../core/fridgeUtils';
import { TAB_A_I18N } from '../../core/tabAI18n';

interface BudgetCalculatorA2Props {
  lang: LangCode;
  currency: CurrencyCode;
  servings: number;
  budget: TabABudgetSummary;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onChangeServings: (servings: number) => void;
}

export function BudgetCalculatorA2({
  lang,
  currency,
  servings,
  budget,
  onChangeCurrency,
  onChangeServings,
}: BudgetCalculatorA2Props) {
  const t = TAB_A_I18N[lang];
  const a2 = t.a2;

  return (
    <section
      id="section-a2"
      aria-labelledby="a2-title"
      className="kc-craft-frame scroll-mt-20 rounded-3xl"
    >
      {/* Bounded Master_Style craft header strip */}
      <div className="kc-craft-header-strip flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex items-start gap-3.5">
          <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
            <Wallet className="h-5 w-5" strokeWidth={2} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="kc-craft-badge rounded-md px-2 py-0.5 tabular-nums">{t.sectionCodes.a2}</span>
              <span style={{ color: 'var(--kc-text-muted)' }}>
                {a2.stockBreakdown(budget.freshCount, budget.expiringCount, budget.expiredCount)}
              </span>
            </div>
            <h2
              id="a2-title"
              className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
            >
              {a2.title}
            </h2>
            <p className="kc-subtitle-dominant mt-1 max-w-xl text-sm">{a2.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Clean untextured controls & summary tiles */}
      <div className="p-5 sm:p-7">
        <div className="kc-no-print flex flex-wrap items-end gap-5">
          <div>
            <span className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--kc-text)' }}>
              {a2.servingsBadge}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeServings(Math.max(1, servings - 1))}
                disabled={servings <= 1}
                aria-label="-"
                className="kc-btn-b2 kc-focus-ring h-11 w-11 p-0"
              >
                <Minus className="h-4 w-4" strokeWidth={2.4} />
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
                <Plus className="h-4 w-4" strokeWidth={2.4} />
              </button>
            </div>
          </div>

          <div className="min-w-[220px] flex-1 sm:flex-none">
            <label
              htmlFor="a2-currency-select"
              className="mb-1.5 block text-xs font-bold"
              style={{ color: 'var(--kc-text)' }}
            >
              {a2.currencyLabel}
            </label>
            <select
              id="a2-currency-select"
              value={currency}
              onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
              className="kc-focus-ring h-11 w-full rounded-xl border px-3 text-sm font-medium"
              style={{
                borderColor: 'var(--kc-border-strong)',
                color: 'var(--kc-text)',
                backgroundColor: 'var(--kc-surface-raised)',
              }}
            >
              {LOCKED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol}) — {c.labels[lang]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="kc-surface-inset rounded-2xl p-5">
            <div className="text-xs font-semibold" style={{ color: 'var(--kc-text-muted)' }}>
              {a2.totalCost}
            </div>
            <div className="mt-2 text-2xl font-bold tabular-nums" style={{ color: 'var(--kc-text)' }}>
              {formatMoney(budget.totalCost, currency)}
            </div>
          </div>

          <div className="kc-surface-inset rounded-2xl p-5">
            <div className="text-xs font-semibold" style={{ color: 'var(--kc-text-muted)' }}>
              {a2.costPerPerson}
            </div>
            <div className="mt-2 text-2xl font-bold tabular-nums" style={{ color: 'var(--kc-accent)' }}>
              {formatMoney(budget.costPerPerson, currency)}
            </div>
          </div>

          <div className="kc-surface-band rounded-2xl p-5">
            <div className="text-xs font-semibold opacity-90">{a2.estimatedSavings}</div>
            <div className="mt-2 text-2xl font-bold tabular-nums">
              {formatMoney(budget.estimatedSavings, currency)}
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs" style={{ color: 'var(--kc-text-muted)' }}>
          {a2.currencyNote}
        </p>
      </div>
    </section>
  );
}
