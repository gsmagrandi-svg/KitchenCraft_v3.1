import type { CurrencyCode, LangCode } from '../types/shell';
import type {
  FreshnessInfo,
  FridgeItem,
  RecipeItem,
  ShoppingListItem,
  TabABudgetSummary,
} from '../types/fridge';
import { STARTER_INGREDIENTS, STARTER_RECIPES } from '../data/tabAData';
import { kcStore } from './storage';
import { LOCKED_CURRENCIES } from './currencies';

export const TAB_A_KEYS = {
  STOCK: 'kc_fridge_stock',
  SERVINGS: 'kc_servings',
  LAST_SEEN_RECIPES: 'kc_last_seen_recipes',
  SHOPPING_LIST: 'kc_shopping_list',
} as const;

export function addDaysISO(offsetDays: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getFreshnessInfo(expiryDate: string): FreshnessInfo {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${expiryDate}T00:00:00`);
  if (Number.isNaN(target.getTime())) {
    return { status: 'fresh', daysLeft: 7 };
  }
  const diffMs = target.getTime() - today.getTime();
  const daysLeft = Math.round(diffMs / 86_400_000);
  if (daysLeft < 0) return { status: 'expired', daysLeft };
  if (daysLeft <= 2) return { status: 'soon', daysLeft };
  return { status: 'fresh', daysLeft };
}

export function getEffectiveUnitPrice(item: FridgeItem): number {
  if (typeof item.manualUnitPrice === 'number' && Number.isFinite(item.manualUnitPrice) && item.manualUnitPrice >= 0) {
    return item.manualUnitPrice;
  }
  return item.referenceUnitPrice;
}

export function loadFridgeStock(lang: LangCode): FridgeItem[] {
  const raw = kcStore.get(TAB_A_KEYS.STOCK);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        return parsed as FridgeItem[];
      }
    } catch {
      // fall through to starter seed
    }
  }

  // Initial starter stock so Tab A feels alive on first visit
  const seeds: Array<{ id: string; qty: number; offsetDays: number }> = [
    { id: 'tomato', qty: 4, offsetDays: 4 },
    { id: 'zucchini', qty: 2, offsetDays: 1 },
    { id: 'chicken', qty: 2, offsetDays: 2 },
    { id: 'eggs', qty: 6, offsetDays: 9 },
    { id: 'spinach', qty: 2, offsetDays: 0 },
    { id: 'yogurt', qty: 2, offsetDays: -1 },
    { id: 'onion', qty: 2, offsetDays: 12 },
    { id: 'cumin', qty: 4, offsetDays: 180 },
  ];

  const seeded: FridgeItem[] = [];
  for (const s of seeds) {
    const ref = STARTER_INGREDIENTS.find((i) => i.id === s.id);
    if (!ref) continue;
    seeded.push({
      id: `seed-${ref.id}`,
      catalogId: ref.id,
      name: ref.name[lang],
      category: ref.category,
      quantity: s.qty,
      unit: ref.unit[lang],
      manualUnitPrice: null,
      referenceUnitPrice: ref.defaultUnitPrice,
      expiryDate: addDaysISO(s.offsetDays),
      addedAt: new Date().toISOString(),
    });
  }

  saveFridgeStock(seeded);
  return seeded;
}

export function saveFridgeStock(stock: FridgeItem[]): void {
  kcStore.set(TAB_A_KEYS.STOCK, JSON.stringify(stock));
}

export function loadServings(): number {
  const raw = kcStore.get(TAB_A_KEYS.SERVINGS);
  const parsed = Number.parseInt(raw ?? '4', 10);
  if (!Number.isFinite(parsed) || parsed < 1 || parsed > 12) return 4;
  return parsed;
}

export function saveServings(servings: number): void {
  const clamped = Math.min(12, Math.max(1, Math.round(servings)));
  kcStore.set(TAB_A_KEYS.SERVINGS, String(clamped));
}

export function loadShoppingList(): ShoppingListItem[] {
  const raw = kcStore.get(TAB_A_KEYS.SHOPPING_LIST);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as ShoppingListItem[]) : [];
  } catch {
    return [];
  }
}

export function saveShoppingList(items: ShoppingListItem[]): void {
  kcStore.set(TAB_A_KEYS.SHOPPING_LIST, JSON.stringify(items));
}

export function getCurrencySymbol(code: CurrencyCode): string {
  return LOCKED_CURRENCIES.find((c) => c.code === code)?.symbol ?? code;
}

/** Strict non-converted formatting — only updates the symbol, never FX rates. */
export function formatMoney(amount: number, currency: CurrencyCode): string {
  const symbol = getCurrencySymbol(currency);
  return `${amount.toFixed(2)} ${symbol}`;
}

export function calculateBudgetSummary(
  stock: FridgeItem[],
  servings: number,
  currency: CurrencyCode
): TabABudgetSummary {
  let freshCount = 0;
  let expiringCount = 0;
  let expiredCount = 0;
  let stockTotal = 0;
  let savings = 0;

  for (const item of stock) {
    const f = getFreshnessInfo(item.expiryDate);
    const value = item.quantity * getEffectiveUnitPrice(item);
    stockTotal += value;
    if (f.status === 'expired') {
      expiredCount += 1;
    } else if (f.status === 'soon') {
      expiringCount += 1;
      savings += value; // Priority items saved from waste
    } else {
      freshCount += 1;
      savings += value * 0.25; // Conservative home-cooking anti-waste estimate
    }
  }

  // Scale reference cost gently with servings relative to 4-person base
  const totalCost = stockTotal * (servings / 4);
  const costPerPerson = servings > 0 ? totalCost / servings : totalCost;

  return {
    totalCost,
    costPerPerson,
    estimatedSavings: savings * (servings / 4),
    servings,
    currency,
    expiringCount,
    expiredCount,
    freshCount,
  };
}

export function matchStockToRecipe(recipe: RecipeItem, stock: FridgeItem[]): {
  matchPct: number;
  inStockCount: number;
  totalCount: number;
  missingIds: string[];
} {
  const availableIds = new Set(
    stock
      .filter((item) => item.quantity > 0 && getFreshnessInfo(item.expiryDate).status !== 'expired')
      .map((item) => item.catalogId)
      .filter((id): id is string => Boolean(id))
  );

  const totalCount = recipe.ingredients.length;
  let inStockCount = 0;
  const missingIds: string[] = [];

  for (const req of recipe.ingredients) {
    if (availableIds.has(req.catalogId)) {
      inStockCount += 1;
    } else {
      missingIds.push(req.catalogId);
    }
  }

  const matchPct = totalCount === 0 ? 0 : Math.round((inStockCount / totalCount) * 100);
  return { matchPct, inStockCount, totalCount, missingIds };
}

/**
 * Selects 8 recipes and rotates away from kc_last_seen_recipes stored via window.KCStorage
 * so every new session/launch displays 8 different recipes when available.
 */
export function selectRotatedRecipes(forceRotate = false): RecipeItem[] {
  const pool = [...STARTER_RECIPES];
  let lastSeen: string[] = [];
  try {
    const raw = kcStore.get(TAB_A_KEYS.LAST_SEEN_RECIPES);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        lastSeen = parsed.filter((id): id is string => typeof id === 'string');
      }
    }
  } catch {
    lastSeen = [];
  }

  const unseen = pool.filter((r) => !lastSeen.includes(r.id));
  let chosen: RecipeItem[];

  if (unseen.length >= 8) {
    chosen = unseen.slice(0, 8);
  } else {
    const seen = pool.filter((r) => lastSeen.includes(r.id));
    chosen = [...unseen, ...seen].slice(0, 8);
  }

  if (forceRotate || unseen.length >= 8 || lastSeen.length === 0) {
    kcStore.set(
      TAB_A_KEYS.LAST_SEEN_RECIPES,
      JSON.stringify(chosen.map((r) => r.id))
    );
  }

  return chosen;
}

export function computeMissingIngredientsForRecipes(
  recipes: RecipeItem[],
  stock: FridgeItem[],
  servings: number,
  lang: LangCode
): ShoppingListItem[] {
  const scale = servings / 4;
  const stockByCatalog = new Map<string, number>();

  for (const item of stock) {
    if (!item.catalogId || item.quantity <= 0) continue;
    if (getFreshnessInfo(item.expiryDate).status === 'expired') continue;
    stockByCatalog.set(item.catalogId, (stockByCatalog.get(item.catalogId) ?? 0) + item.quantity);
  }

  const aggregated = new Map<string, { qty: number; name: string; unit: string; category: ShoppingListItem['category'] }>();

  for (const recipe of recipes) {
    for (const req of recipe.ingredients) {
      const needed = Math.max(0.5, Math.round(req.qtyFor4 * scale * 10) / 10);
      const ref = STARTER_INGREDIENTS.find((i) => i.id === req.catalogId);
      const prev = aggregated.get(req.catalogId);
      if (prev) {
        prev.qty = Math.round((prev.qty + needed) * 10) / 10;
      } else {
        aggregated.set(req.catalogId, {
          qty: needed,
          name: req.name[lang],
          unit: req.unit[lang],
          category: ref?.category ?? 'vegetables',
        });
      }
    }
  }

  const missing: ShoppingListItem[] = [];
  aggregated.forEach((entry, catalogId) => {
    const inStock = stockByCatalog.get(catalogId) ?? 0;
    const deficit = Math.round((entry.qty - inStock) * 10) / 10;
    if (deficit > 0) {
      missing.push({
        id: `shop-${catalogId}`,
        catalogId,
        name: entry.name,
        category: entry.category,
        quantity: deficit,
        unit: entry.unit,
        checked: false,
        source: 'Tab A',
      });
    }
  });

  return missing;
}

function escapeCsv(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildStockCSV(stock: FridgeItem[], budget: TabABudgetSummary): string {
  const header = ['Name', 'Category', 'Quantity', 'Unit', 'UnitPrice', 'Currency', 'ExpiryDate', 'Freshness'];
  const rows = stock.map((item) => [
    escapeCsv(item.name),
    escapeCsv(item.category),
    escapeCsv(item.quantity),
    escapeCsv(item.unit),
    escapeCsv(getEffectiveUnitPrice(item).toFixed(2)),
    escapeCsv(budget.currency),
    escapeCsv(item.expiryDate),
    escapeCsv(getFreshnessInfo(item.expiryDate).status),
  ]);
  rows.push([]);
  rows.push(['Servings', escapeCsv(budget.servings)]);
  rows.push(['TotalCost', escapeCsv(budget.totalCost.toFixed(2)), escapeCsv(budget.currency)]);
  rows.push(['CostPerPerson', escapeCsv(budget.costPerPerson.toFixed(2)), escapeCsv(budget.currency)]);
  rows.push(['EstimatedSavings', escapeCsv(budget.estimatedSavings.toFixed(2)), escapeCsv(budget.currency)]);

  return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export function buildFormattedTextSummary(
  stock: FridgeItem[],
  missing: ShoppingListItem[],
  budget: TabABudgetSummary,
  lang: LangCode
): string {
  const title =
    lang === 'fr'
      ? 'KitchenCraft_v3.1 — Résumé Frigo & Budget'
      : lang === 'ar'
      ? 'KitchenCraft_v3.1 — ملخص الثلاجة والميزانية'
      : 'KitchenCraft_v3.1 — Fridge & Budget Summary';

  const stockLines = stock.map(
    (item) => `- ${item.name}: ${item.quantity} ${item.unit} (${getFreshnessInfo(item.expiryDate).status}, ${item.expiryDate})`
  );
  const missingLines = missing.map(
    (item) => `- [ ] ${item.name}: ${item.quantity} ${item.unit}`
  );

  return [
    title,
    '================================',
    `Servings: ${budget.servings}`,
    `Total: ${formatMoney(budget.totalCost, budget.currency)}`,
    `Per person: ${formatMoney(budget.costPerPerson, budget.currency)}`,
    `Estimated savings: ${formatMoney(budget.estimatedSavings, budget.currency)}`,
    '',
    'Stock:',
    ...(stockLines.length ? stockLines : ['- (empty)']),
    '',
    'Missing ingredients:',
    ...(missingLines.length ? missingLines : ['- (none)']),
  ].join('\n');
}

export function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 500);
}
