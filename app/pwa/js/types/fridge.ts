import type { CurrencyCode, LangCode } from './shell';

export type IngredientCategory = 'vegetables' | 'meat' | 'dairy' | 'spices';

export type LocalizedText = Record<LangCode, string>;

export interface IngredientCatalogItem {
  id: string;
  category: IngredientCategory;
  name: LocalizedText;
  unit: LocalizedText;
  defaultQty: number;
  /** Reference unit price (strictly non-converted across the 13 locked currencies) */
  defaultUnitPrice: number;
  defaultShelfLifeDays: number;
}

export interface FridgeItem {
  id: string;
  catalogId?: string;
  name: string;
  category: IngredientCategory;
  quantity: number;
  unit: string;
  /** Optional manual purchase price per unit; falls back to catalog reference price when empty */
  manualUnitPrice: number | null;
  referenceUnitPrice: number;
  /** ISO date string YYYY-MM-DD */
  expiryDate: string;
  addedAt: string;
}

export type FreshnessStatus = 'fresh' | 'soon' | 'expired';

export interface FreshnessInfo {
  status: FreshnessStatus;
  daysLeft: number;
}

export interface RecipeIngredientReq {
  catalogId: string;
  name: LocalizedText;
  qtyFor4: number;
  unit: LocalizedText;
  unitPrice: number;
}

export interface RecipeItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  prepMinutes: number;
  difficulty: 'easy' | 'medium';
  category: IngredientCategory;
  ingredients: RecipeIngredientReq[];
  steps: Record<LangCode, string[]>;
}

export interface ShoppingListItem {
  id: string;
  catalogId?: string;
  name: string;
  category: IngredientCategory;
  quantity: number;
  unit: string;
  checked: boolean;
  source?: string;
}

export interface TabABudgetSummary {
  totalCost: number;
  costPerPerson: number;
  estimatedSavings: number;
  servings: number;
  currency: CurrencyCode;
  expiringCount: number;
  expiredCount: number;
  freshCount: number;
}
