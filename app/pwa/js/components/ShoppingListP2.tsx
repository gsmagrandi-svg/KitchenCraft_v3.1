import { ArrowLeft, ArrowRight, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { LangCode } from '../types/shell';
import type { IngredientCategory, ShoppingListItem } from '../types/fridge';
import { formatNumber, TRANSLATIONS } from '../core/i18n';
import { TAB_A_I18N } from '../core/tabAI18n';

interface ShoppingListP2Props {
  lang: LangCode;
  items: ShoppingListItem[];
  onToggleItem: (id: string) => void;
  onAddManual: (name: string) => void;
  onRemoveItem: (id: string) => void;
  onClearChecked: () => void;
  onBackToFridge: () => void;
}

const AISLE_ORDER: readonly IngredientCategory[] = ['vegetables', 'meat', 'dairy', 'spices'];

export function ShoppingListP2({
  lang,
  items,
  onToggleItem,
  onAddManual,
  onRemoveItem,
  onClearChecked,
  onBackToFridge,
}: ShoppingListP2Props) {
  const t = TAB_A_I18N[lang];
  const p2 = t.p2;
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  const [newItemName, setNewItemName] = useState('');

  const remaining = items.filter((i) => !i.checked);
  const checked = items.filter((i) => i.checked);

  const groupedRemaining = useMemo(() => {
    return AISLE_ORDER.map((cat) => ({
      category: cat,
      rows: remaining.filter((item) => item.category === cat),
    })).filter((g) => g.rows.length > 0);
  }, [remaining]);

  const handleAdd = () => {
    const clean = newItemName.trim();
    if (!clean) return;
    onAddManual(clean);
    setNewItemName('');
  };

  return (
    <section
      aria-labelledby="p2-title"
      className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-10"
    >
      <div className="kc-craft-frame rounded-3xl">
        {/* Bounded Master_Style craft header strip */}
        <div className="kc-craft-header-strip flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
              <ShoppingCart className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="kc-craft-badge rounded-md px-2 py-0.5 tabular-nums">
                  {p2.code}
                </span>
                <span dir="ltr" style={{ color: 'var(--kc-text-muted)' }}>
                  {p2.remaining(Number(remaining.length))}
                </span>
              </div>
              <h1
                id="p2-title"
                className="kc-title-dominant mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl"
              >
                {p2.title}
              </h1>
              <p className="kc-subtitle-dominant mt-1 max-w-xl text-sm">
                {p2.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToFridge}
            className="kc-btn-b2 kc-focus-ring min-h-[44px] shrink-0 px-4 text-sm"
          >
            <BackIcon className="h-4 w-4" />
            <span>{p2.backToFridge}</span>
          </button>
        </div>

        {/* Clean untextured body */}
        <div className="p-5 sm:p-7">
          {/* Manual Quick-Add */}
          <div className="flex gap-2.5">
            <input
              type="text"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAdd();
                }
              }}
              placeholder={p2.addPlaceholder}
              className="kc-focus-ring h-12 flex-1 rounded-xl border px-4 text-sm"
              style={{
                borderColor: 'var(--kc-border-strong)',
                color: 'var(--kc-text)',
                backgroundColor: 'var(--kc-surface-raised)',
              }}
            />
            <button
              type="button"
              onClick={handleAdd}
              className="kc-btn-b2-primary kc-focus-ring min-h-[48px] shrink-0 px-4 text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>{p2.addButton}</span>
            </button>
          </div>

          {/* Items grouped by aisle */}
          <div className="mt-6 space-y-5">
            {items.length === 0 ? (
              <div className="kc-surface-inset rounded-2xl p-8 text-center text-sm" style={{ color: 'var(--kc-text-muted)' }}>
                {p2.empty}
              </div>
            ) : (
              <>
                {groupedRemaining.map((group) => (
                  <div key={group.category}>
                    <h2 className="mb-2 text-xs font-bold" style={{ color: 'var(--kc-text)' }}>
                      {t.categories[group.category]}
                    </h2>
                    <div className="space-y-2">
                      {group.rows.map((item) => (
                        <div
                          key={item.id}
                          className="kc-surface-inset flex min-h-[52px] items-center justify-between gap-3 rounded-2xl px-4 py-2.5"
                        >
                          <label className="flex flex-1 cursor-pointer items-center gap-3">
                            <input
                              type="checkbox"
                              checked={item.checked}
                              onChange={() => onToggleItem(item.id)}
                              className="h-5 w-5 accent-[var(--kc-accent)]"
                            />
                            <span className="text-sm font-medium" style={{ color: 'var(--kc-text)' }}>
                              {item.name}
                            </span>
                          </label>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--kc-accent)' }}>
                              {item.quantity} {item.unit}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.id)}
                              aria-label={TRANSLATIONS[lang].removeLabel}
                              className="kc-btn-b2 kc-focus-ring h-9 w-9 p-0"
                              style={{ color: 'var(--kc-danger)' }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {checked.length > 0 && (
                  <div className="border-t pt-5" style={{ borderColor: 'var(--kc-border)' }}>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <h2 className="text-xs font-bold" style={{ color: 'var(--kc-text)' }}>
                        {p2.checkedTitle} ({formatNumber(checked.length, lang)})
                      </h2>
                      <button
                        type="button"
                        onClick={onClearChecked}
                        className="kc-btn-b2 kc-focus-ring min-h-[34px] px-3 text-xs"
                        style={{ color: 'var(--kc-danger)' }}
                      >
                        {p2.clearChecked}
                      </button>
                    </div>
                    <div className="space-y-2">
                      {checked.map((item) => (
                        <label
                          key={item.id}
                          className="kc-surface-inset flex min-h-[48px] cursor-pointer items-center gap-3 rounded-2xl px-4 py-2 opacity-65"
                        >
                          <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={() => onToggleItem(item.id)}
                            className="h-5 w-5 accent-[var(--kc-accent)]"
                          />
                          <span className="text-sm line-through" style={{ color: 'var(--kc-text-muted)' }}>
                            {item.name} ({item.quantity} {item.unit})
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
