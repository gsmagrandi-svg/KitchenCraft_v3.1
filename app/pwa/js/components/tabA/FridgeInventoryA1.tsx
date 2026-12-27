import {
  Beef,
  Camera,
  Carrot,
  Check,
  Flame,
  Milk,
  Minus,
  Plus,
  Refrigerator,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { type ChangeEvent, type ComponentType, useMemo, useRef, useState } from 'react';
import type { CurrencyCode, LangCode } from '../../types/shell';
import type {
  FridgeItem,
  IngredientCatalogItem,
  IngredientCategory,
} from '../../types/fridge';
import { STARTER_INGREDIENTS } from '../../data/tabAData';
import { addDaysISO, getCurrencySymbol, getFreshnessInfo } from '../../core/fridgeUtils';
import { TAB_A_I18N } from '../../core/tabAI18n';

interface FridgeInventoryA1Props {
  lang: LangCode;
  currency: CurrencyCode;
  stock: FridgeItem[];
  onAddItem: (item: FridgeItem) => void;
  onAddMultiple: (items: FridgeItem[]) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onUpdateExpiry: (id: string, expiryDate: string) => void;
  onUpdatePrice: (id: string, price: number | null) => void;
  onRemoveItem: (id: string) => void;
}

const CATEGORIES: readonly IngredientCategory[] = ['vegetables', 'meat', 'dairy', 'spices'];

// S2–S5 inspired decorative icons strictly confined to category badges & headers
const CATEGORY_ICONS: Record<
  IngredientCategory,
  ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  vegetables: Carrot,
  meat: Beef,
  dairy: Milk,
  spices: Flame,
};

export function FridgeInventoryA1({
  lang,
  currency,
  stock,
  onAddItem,
  onAddMultiple,
  onUpdateQty,
  onUpdateExpiry,
  onUpdatePrice,
  onRemoveItem,
}: FridgeInventoryA1Props) {
  const t = TAB_A_I18N[lang];
  const a1 = t.a1;
  const symbol = getCurrencySymbol(currency);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<IngredientCategory | 'all'>('all');
  const [searchFocused, setSearchFocused] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [scanPreviewUrl, setScanPreviewUrl] = useState<string | null>(null);
  const [scanCandidates, setScanCandidates] = useState<
    Array<{
      id: string;
      catalogId?: string;
      name: string;
      category: IngredientCategory;
      unit: string;
      qty: number;
      refPrice: number;
      shelfDays: number;
      checked: boolean;
    }>
  >([]);
  const [scanCustomName, setScanCustomName] = useState('');

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return STARTER_INGREDIENTS.slice(0, 6);
    return STARTER_INGREDIENTS.filter(
      (item) =>
        item.name[lang].toLowerCase().includes(q) ||
        item.name.fr.toLowerCase().includes(q) ||
        item.name.en.toLowerCase().includes(q) ||
        item.name.ar.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [query, lang]);

  const chipPool = useMemo(() => {
    if (selectedCategory === 'all') {
      return STARTER_INGREDIENTS.slice(0, 12);
    }
    return STARTER_INGREDIENTS.filter((i) => i.category === selectedCategory);
  }, [selectedCategory]);

  const makeFromCatalog = (cat: IngredientCatalogItem): FridgeItem => ({
    id: `${cat.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    catalogId: cat.id,
    name: cat.name[lang],
    category: cat.category,
    quantity: cat.defaultQty,
    unit: cat.unit[lang],
    manualUnitPrice: null,
    referenceUnitPrice: cat.defaultUnitPrice,
    expiryDate: addDaysISO(cat.defaultShelfLifeDays),
    addedAt: new Date().toISOString(),
  });

  const handleAddCatalogItem = (cat: IngredientCatalogItem) => {
    onAddItem(makeFromCatalog(cat));
    setQuery('');
    setSearchFocused(false);
  };

  const handleAddCustom = () => {
    const clean = query.trim();
    if (!clean) return;
    const matched = STARTER_INGREDIENTS.find(
      (i) => i.name[lang].toLowerCase() === clean.toLowerCase()
    );
    if (matched) {
      handleAddCatalogItem(matched);
      return;
    }
    const category: IngredientCategory = selectedCategory === 'all' ? 'vegetables' : selectedCategory;
    onAddItem({
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: clean,
      category,
      quantity: 1,
      unit: 'pcs',
      manualUnitPrice: null,
      referenceUnitPrice: 1.0,
      expiryDate: addDaysISO(5),
      addedAt: new Date().toISOString(),
    });
    setQuery('');
    setSearchFocused(false);
  };

  const handlePhotoSelected = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (scanPreviewUrl) {
      URL.revokeObjectURL(scanPreviewUrl);
    }
    const url = URL.createObjectURL(file);
    setScanPreviewUrl(url);

    const suggestedIds = ['tomato', 'carrot', 'chicken', 'milk', 'bell_pepper'];
    setScanCandidates(
      suggestedIds
        .map((id) => STARTER_INGREDIENTS.find((i) => i.id === id))
        .filter((x): x is IngredientCatalogItem => Boolean(x))
        .map((cat) => ({
          id: `scan-${cat.id}`,
          catalogId: cat.id,
          name: cat.name[lang],
          category: cat.category,
          unit: cat.unit[lang],
          qty: cat.defaultQty,
          refPrice: cat.defaultUnitPrice,
          shelfDays: cat.defaultShelfLifeDays,
          checked: false,
        }))
    );
    event.target.value = '';
  };

  const handleAddScanCustom = () => {
    const clean = scanCustomName.trim();
    if (!clean) return;
    setScanCandidates((prev) => [
      ...prev,
      {
        id: `scan-custom-${Date.now()}`,
        name: clean,
        category: 'vegetables',
        unit: 'pcs',
        qty: 1,
        refPrice: 1.0,
        shelfDays: 5,
        checked: true,
      },
    ]);
    setScanCustomName('');
  };

  const closeScanModal = () => {
    if (scanPreviewUrl) {
      URL.revokeObjectURL(scanPreviewUrl);
    }
    setScanPreviewUrl(null);
    setScanCandidates([]);
    setScanCustomName('');
  };

  const handleConfirmScan = () => {
    const chosen = scanCandidates.filter((c) => c.checked);
    if (chosen.length === 0) return;
    const newItems: FridgeItem[] = chosen.map((c) => ({
      id: `${c.catalogId ?? 'scan'}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      catalogId: c.catalogId,
      name: c.name,
      category: c.category,
      quantity: c.qty,
      unit: c.unit,
      manualUnitPrice: null,
      referenceUnitPrice: c.refPrice,
      expiryDate: addDaysISO(c.shelfDays),
      addedAt: new Date().toISOString(),
    }));
    onAddMultiple(newItems);
    closeScanModal();
  };

  return (
    <section
      id="section-a1"
      aria-labelledby="a1-title"
      className="kc-craft-frame scroll-mt-20 rounded-3xl"
    >
      {/* Bounded Master_Style craft header strip */}
      <div className="kc-craft-header-strip flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
            <Refrigerator className="h-5 w-5" strokeWidth={2} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="kc-craft-badge rounded-md px-2 py-0.5 tabular-nums">{t.sectionCodes.a1}</span>
              <span style={{ color: 'var(--kc-text-muted)' }}>{a1.itemCount(stock.length)}</span>
            </div>
            <h2
              id="a1-title"
              className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
            >
              {a1.title}
            </h2>
            <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">{a1.subtitle}</p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handlePhotoSelected}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="kc-btn-b2-primary kc-no-print kc-focus-ring min-h-[44px] px-4 text-sm"
        >
          <Camera className="h-4 w-4 shrink-0" strokeWidth={2} />
          <span>{a1.scanButton}</span>
        </button>
      </div>

      {/* Strictly flat, clean, untextured body & inputs */}
      <div className="p-5 sm:p-7">
        <div className="kc-no-print relative">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2"
                style={{ color: 'var(--kc-text-muted)' }}
              />
              <input
                type="text"
                value={query}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => window.setTimeout(() => setSearchFocused(false), 160)}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustom();
                  }
                }}
                placeholder={a1.searchPlaceholder}
                className="kc-surface-inset kc-focus-ring h-12 w-full rounded-xl border ps-10 pe-4 text-sm"
                style={{
                  borderColor: 'var(--kc-border-strong)',
                  color: 'var(--kc-text)',
                  backgroundColor: 'var(--kc-surface-raised)',
                }}
              />

              {searchFocused && suggestions.length > 0 && (
                <ul
                  role="listbox"
                  className="kc-surface-raised absolute inset-x-0 top-14 z-30 max-h-60 overflow-y-auto rounded-2xl p-1.5"
                >
                  {suggestions.map((sug) => (
                    <li key={sug.id}>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleAddCatalogItem(sug);
                        }}
                        className="kc-focus-ring flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-start text-sm transition-colors hover:opacity-85"
                        style={{ color: 'var(--kc-text)' }}
                      >
                        <span className="font-semibold">{sug.name[lang]}</span>
                        <span className="text-xs tabular-nums" style={{ color: 'var(--kc-text-muted)' }}>
                          {t.categories[sug.category]} · {sug.defaultQty} {sug.unit[lang]}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button
              type="button"
              onClick={handleAddCustom}
              className="kc-btn-b2 kc-focus-ring min-h-[48px] px-5 text-sm"
            >
              <Plus className="h-4 w-4" strokeWidth={2.3} />
              <span>{a1.addCustom}</span>
            </button>
          </div>
        </div>

        {/* Category Filter Badges (S2–S5 icons strictly confined here) & Quick-add Chips */}
        <div className="kc-no-print mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold" style={{ color: 'var(--kc-text)' }}>
              {a1.quickAddLabel}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                aria-pressed={selectedCategory === 'all'}
                className={`${
                  selectedCategory === 'all' ? 'kc-btn-b2-primary' : 'kc-btn-b2'
                } kc-focus-ring min-h-[34px] px-3 text-xs`}
              >
                {a1.allCategories}
              </button>
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                const CatIcon = CATEGORY_ICONS[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    aria-pressed={active}
                    className={`${active ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring min-h-[34px] px-3 text-xs`}
                  >
                    <CatIcon className="h-3.5 w-3.5" strokeWidth={2.1} />
                    <span>{t.categories[cat]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {chipPool.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleAddCatalogItem(item)}
                className="kc-btn-b2 kc-focus-ring min-h-[38px] px-3.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" style={{ color: 'var(--kc-accent)' }} strokeWidth={2.4} />
                <span>{item.name[lang]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Clean untextured stock rows */}
        <div className="mt-7 border-t pt-6" style={{ borderColor: 'var(--kc-border)' }}>
          {stock.length === 0 ? (
            <div className="kc-surface-inset rounded-2xl p-8 text-center text-sm" style={{ color: 'var(--kc-text-muted)' }}>
              {a1.emptyStock}
            </div>
          ) : (
            <div className="space-y-3">
              {stock.map((item) => {
                const freshness = getFreshnessInfo(item.expiryDate);
                const badgeClass =
                  freshness.status === 'expired'
                    ? 'kc-badge-expired'
                    : freshness.status === 'soon'
                    ? 'kc-badge-soon'
                    : 'kc-badge-fresh';
                const badgeLabel =
                  freshness.status === 'expired'
                    ? a1.expiredLabel
                    : freshness.status === 'soon'
                    ? a1.soonLabel(freshness.daysLeft)
                    : a1.freshLabel;

                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 rounded-2xl border p-4 lg:flex-row lg:items-center lg:justify-between"
                    style={{
                      backgroundColor: 'var(--kc-bg)',
                      borderColor: 'var(--kc-border)',
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold" style={{ color: 'var(--kc-text)' }}>
                          {item.name}
                        </span>
                        <span className="kc-craft-badge rounded-md px-1.5 py-0.5 text-[11px] font-medium">
                          {t.categories[item.category]}
                        </span>
                        <span
                          className={`${badgeClass} inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums`}
                        >
                          {badgeLabel}
                        </span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs">
                        <label className="flex items-center gap-1.5" style={{ color: 'var(--kc-text-muted)' }}>
                          <span>{a1.expiryLabel}:</span>
                          <input
                            type="date"
                            value={item.expiryDate}
                            onChange={(e) => onUpdateExpiry(item.id, e.target.value)}
                            className="kc-focus-ring rounded-lg border px-2 py-1 text-xs font-medium tabular-nums"
                            style={{
                              borderColor: 'var(--kc-border-strong)',
                              backgroundColor: 'var(--kc-surface-raised)',
                              color: 'var(--kc-text)',
                            }}
                          />
                        </label>

                        <label className="flex items-center gap-1.5" style={{ color: 'var(--kc-text-muted)' }}>
                          <span>
                            {a1.priceLabel} ({symbol}):
                          </span>
                          <input
                            type="number"
                            min="0"
                            step="0.05"
                            placeholder={`${a1.autoRefLabel} ${item.referenceUnitPrice.toFixed(2)}`}
                            value={item.manualUnitPrice === null ? '' : String(item.manualUnitPrice)}
                            onChange={(e) => {
                              const raw = e.target.value;
                              if (raw === '') {
                                onUpdatePrice(item.id, null);
                              } else {
                                const parsed = Number.parseFloat(raw);
                                onUpdatePrice(
                                  item.id,
                                  Number.isFinite(parsed) && parsed >= 0 ? parsed : null
                                );
                              }
                            }}
                            className="kc-focus-ring w-24 rounded-lg border px-2 py-1 text-xs font-medium tabular-nums"
                            style={{
                              borderColor: 'var(--kc-border-strong)',
                              backgroundColor: 'var(--kc-surface-raised)',
                              color: 'var(--kc-text)',
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-2.5 sm:justify-end">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label="-"
                          className="kc-btn-b2 kc-focus-ring h-10 w-10 p-0"
                        >
                          <Minus className="h-4 w-4" strokeWidth={2.2} />
                        </button>
                        <span
                          className="min-w-[68px] text-center text-sm font-bold tabular-nums"
                          style={{ color: 'var(--kc-text)' }}
                        >
                          {item.quantity} {item.unit}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label="+"
                          className="kc-btn-b2 kc-focus-ring h-10 w-10 p-0"
                        >
                          <Plus className="h-4 w-4" strokeWidth={2.2} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={a1.removeAria}
                        className="kc-btn-b2-danger kc-no-print kc-focus-ring h-10 w-10 p-0"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={2} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Photo Scan Manual Confirmation Modal */}
      {scanPreviewUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="scan-modal-title"
        >
          <div className="kc-craft-frame max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl">
            <div className="kc-craft-header-strip flex items-start justify-between gap-3 p-5">
              <div>
                <h3 id="scan-modal-title" className="kc-title-dominant text-xl font-bold">
                  {a1.scanTitle}
                </h3>
                <p className="kc-subtitle-dominant mt-1 text-xs">{a1.scanHelp}</p>
              </div>
              <button
                type="button"
                onClick={closeScanModal}
                aria-label={a1.scanCancel}
                className="kc-btn-b2 kc-focus-ring h-9 w-9 p-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              <div className="overflow-hidden rounded-2xl border" style={{ borderColor: 'var(--kc-border-strong)' }}>
                <img
                  src={scanPreviewUrl}
                  alt={a1.scanTitle}
                  className="max-h-48 w-full object-contain"
                  style={{ backgroundColor: 'var(--kc-surface-inset)' }}
                />
              </div>

              <div className="mt-4 space-y-2">
                {scanCandidates.map((cand) => (
                  <label
                    key={cand.id}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm"
                    style={{
                      backgroundColor: 'var(--kc-bg)',
                      borderColor: 'var(--kc-border)',
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={cand.checked}
                        onChange={() =>
                          setScanCandidates((prev) =>
                            prev.map((row) =>
                              row.id === cand.id ? { ...row, checked: !row.checked } : row
                            )
                          )
                        }
                        className="h-4 w-4 accent-[var(--kc-accent)]"
                      />
                      <span className="font-medium" style={{ color: 'var(--kc-text)' }}>
                        {cand.name}
                      </span>
                    </div>
                    <span className="text-xs tabular-nums" style={{ color: 'var(--kc-text-muted)' }}>
                      {cand.qty} {cand.unit}
                    </span>
                  </label>
                ))}
              </div>

              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={scanCustomName}
                  onChange={(e) => setScanCustomName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddScanCustom();
                    }
                  }}
                  placeholder={a1.scanAddCustomPlaceholder}
                  className="kc-focus-ring h-11 flex-1 rounded-xl border px-3 text-xs"
                  style={{
                    borderColor: 'var(--kc-border-strong)',
                    backgroundColor: 'var(--kc-surface-raised)',
                    color: 'var(--kc-text)',
                  }}
                />
                <button
                  type="button"
                  onClick={handleAddScanCustom}
                  className="kc-btn-b2 kc-focus-ring h-11 px-3.5"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 flex flex-wrap justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeScanModal}
                  className="kc-btn-b2 kc-focus-ring min-h-[44px] px-4 text-sm"
                >
                  {a1.scanCancel}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmScan}
                  disabled={scanCandidates.every((c) => !c.checked)}
                  className="kc-btn-b2-primary kc-focus-ring min-h-[44px] px-5 text-sm"
                >
                  <Check className="h-4 w-4" strokeWidth={2.2} />
                  <span>{a1.scanConfirm}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
