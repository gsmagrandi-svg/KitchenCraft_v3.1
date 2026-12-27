import {
  BookOpen,
  FileDown,
  Refrigerator,
  ShoppingCart,
  Timer,
  Wallet,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ComponentType } from 'react';
import type { CurrencyCode, LangCode } from '../../types/shell';
import type {
  FridgeItem,
  RecipeItem,
  ShoppingListItem,
  TabABudgetSummary,
} from '../../types/fridge';
import { computeMissingIngredientsForRecipes } from '../../core/fridgeUtils';
import { formatNumber } from '../../core/i18n';
import { TAB_A_I18N } from '../../core/tabAI18n';
import { ElectronicTimer } from '../ElectronicTimer';
import { FridgeInventoryA1 } from './FridgeInventoryA1';
import { BudgetCalculatorA2 } from './BudgetCalculatorA2';
import { RecipeTimersA3 } from './RecipeTimersA3';
import { ExportsBridgeA4 } from './ExportsBridgeA4';

interface TabAFrigoProps {
  lang: LangCode;
  currency: CurrencyCode;
  stock: FridgeItem[];
  servings: number;
  budget: TabABudgetSummary;
  recipes: RecipeItem[];
  shoppingCount?: number;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onChangeServings: (servings: number) => void;
  onAddStockItem: (item: FridgeItem) => void;
  onAddMultipleStockItems: (items: FridgeItem[]) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onUpdateExpiry: (id: string, expiryDate: string) => void;
  onUpdatePrice: (id: string, price: number | null) => void;
  onRemoveStockItem: (id: string) => void;
  onRotateRecipes: () => void;
  onMergeToShoppingList: (items: ShoppingListItem[]) => number;
  onOpenP2: () => void;
  initialSection?: SubTabId | null;
  onInitialSectionConsumed?: () => void;
}

type SubTabId = 'section-a1' | 'section-a2' | 'section-a3' | 'section-a4';
type NavTargetId = SubTabId | 'section-a-timer' | 'p2';

interface IconNavEntry {
  id: NavTargetId;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  tooltip: string;
  isPrimary?: boolean;
}

export function TabAFrigo({
  lang,
  currency,
  stock,
  servings,
  budget,
  recipes,
  shoppingCount = 0,
  onChangeCurrency,
  onChangeServings,
  onAddStockItem,
  onAddMultipleStockItems,
  onUpdateQty,
  onUpdateExpiry,
  onUpdatePrice,
  onRemoveStockItem,
  onRotateRecipes,
  onMergeToShoppingList,
  onOpenP2,
  initialSection,
  onInitialSectionConsumed,
}: TabAFrigoProps) {
  const t = TAB_A_I18N[lang];
  const [activeSubTab, setActiveSubTab] = useState<NavTargetId>('section-a1');

  useEffect(() => {
    if (!initialSection) return;
    setActiveSubTab(initialSection);
    const timer = window.setTimeout(() => {
      const el = document.getElementById(initialSection);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      onInitialSectionConsumed?.();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [initialSection, onInitialSectionConsumed]);

  const missingItems = useMemo(
    () => computeMissingIngredientsForRecipes(recipes, stock, servings, lang),
    [recipes, stock, servings, lang]
  );

  const handleSendSingleRecipeMissing = (recipe: RecipeItem) => {
    const missing = computeMissingIngredientsForRecipes([recipe], stock, servings, lang);
    if (missing.length > 0) {
      onMergeToShoppingList(missing);
    }
    onOpenP2();
  };

  const handleIconClick = (id: NavTargetId) => {
    if (id === 'p2') {
      onOpenP2();
      return;
    }
    setActiveSubTab(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const iconNav: ReadonlyArray<IconNavEntry> =
    lang === 'fr'
      ? [
          {
            id: 'section-a1',
            icon: Refrigerator,
            label: 'Frigo',
            tooltip: "Qu'est ce qu'il y a dans ton frigo ?",
          },
          {
            id: 'section-a2',
            icon: Wallet,
            label: 'Budget',
            tooltip: 'Calcule ton plat',
          },
          {
            id: 'section-a3',
            icon: BookOpen,
            label: 'Recettes',
            tooltip: 'Recettes phares',
          },
          {
            id: 'section-a4',
            icon: FileDown,
            label: 'Export',
            tooltip: 'liste de courses',
          },
          {
            id: 'p2',
            icon: ShoppingCart,
            label: 'Ingrédients manquants',
            tooltip: 'Planifier vos achats',
            isPrimary: true,
          },
          {
            id: 'section-a-timer',
            icon: Timer,
            label: 'Minuterie',
            tooltip: 'Chrono Cuisine',
          },
        ]
      : lang === 'ar'
      ? [
          {
            id: 'section-a1',
            icon: Refrigerator,
            label: 'الثلاجة',
            tooltip: 'ماذا يوجد في ثلاجتك؟',
          },
          {
            id: 'section-a2',
            icon: Wallet,
            label: 'الميزانية',
            tooltip: 'احسب تكلفة طبقك',
          },
          {
            id: 'section-a3',
            icon: BookOpen,
            label: 'الوصفات',
            tooltip: 'الوصفات المميزة',
          },
          {
            id: 'section-a4',
            icon: FileDown,
            label: 'التصدير',
            tooltip: 'قائمة التسوق',
          },
          {
            id: 'p2',
            icon: ShoppingCart,
            label: 'المكونات الناقصة',
            tooltip: 'خطّط لمشترياتك',
            isPrimary: true,
          },
          {
            id: 'section-a-timer',
            icon: Timer,
            label: 'المؤقت',
            tooltip: 'مؤقت المطبخ',
          },
        ]
      : [
          {
            id: 'section-a1',
            icon: Refrigerator,
            label: 'Fridge',
            tooltip: 'What is in your fridge?',
          },
          {
            id: 'section-a2',
            icon: Wallet,
            label: 'Budget',
            tooltip: 'Calculate your dish',
          },
          {
            id: 'section-a3',
            icon: BookOpen,
            label: 'Recipes',
            tooltip: 'Featured recipes',
          },
          {
            id: 'section-a4',
            icon: FileDown,
            label: 'Export',
            tooltip: 'Shopping list',
          },
          {
            id: 'p2',
            icon: ShoppingCart,
            label: 'Missing ingredients',
            tooltip: 'Plan your shopping',
            isPrimary: true,
          },
          {
            id: 'section-a-timer',
            icon: Timer,
            label: 'Timer',
            tooltip: 'Kitchen timer',
          },
        ];

  const formattedCount = formatNumber(shoppingCount, lang);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header block with bounded Master_Style craft trim + S2–S5 clay header icon */}
      <div className="kc-craft-frame kc-no-print rounded-3xl">
        <div className="kc-craft-header-strip flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-4">
            <span className="kc-clay-icon h-12 w-12 sm:h-14 sm:w-14" aria-hidden="true">
              <Refrigerator className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2} />
            </span>
            <div>
              <h1 className="kc-title-dominant text-balance text-2xl font-bold tracking-tight sm:text-3xl">
                {t.headerTitle}
              </h1>
              <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">
                {t.headerSubtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Horizontal tactile icon bar replacing "01 · A.1 – A.4" with exact tooltips */}
        <div className="px-4 py-3 sm:px-6" style={{ backgroundColor: 'var(--kc-surface-raised)' }}>
          <nav className="kc-subtab-strip" aria-label={t.subNavAria}>
            {iconNav.map((entry) => {
              const Icon = entry.icon;
              const isActive = !entry.isPrimary && activeSubTab === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  title={entry.tooltip}
                  aria-label={`${entry.label} — ${entry.tooltip}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => handleIconClick(entry.id)}
                  className={`kc-subtab-tag kc-focus-ring${
                    entry.isPrimary ? ' is-p2' : isActive ? ' is-active' : ''
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={2.1} />
                  <span>{entry.label}</span>
                  {entry.id === 'p2' && shoppingCount > 0 && (
                    <span
                      dir="ltr"
                      className="min-w-[18px] rounded-full px-1.5 py-0.5 text-center text-[10px] font-bold leading-none tabular-nums"
                      style={{
                        backgroundColor: 'rgba(255,255,255,0.22)',
                        color: 'var(--kc-band-ink)',
                      }}
                    >
                      {formattedCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* A.1 Inventory */}
      <FridgeInventoryA1
        lang={lang}
        currency={currency}
        stock={stock}
        onAddItem={onAddStockItem}
        onAddMultiple={onAddMultipleStockItems}
        onUpdateQty={onUpdateQty}
        onUpdateExpiry={onUpdateExpiry}
        onUpdatePrice={onUpdatePrice}
        onRemoveItem={onRemoveStockItem}
      />

      {/* A.2 Budget & Servings */}
      <BudgetCalculatorA2
        lang={lang}
        currency={currency}
        servings={servings}
        budget={budget}
        onChangeCurrency={onChangeCurrency}
        onChangeServings={onChangeServings}
      />

      {/* A.3 8 Rotated Recipes & Timers */}
      <RecipeTimersA3
        lang={lang}
        recipes={recipes}
        stock={stock}
        servings={servings}
        onRotate={onRotateRecipes}
        onSendSingleRecipeMissing={handleSendSingleRecipeMissing}
      />

      {/* A.4 Exports & Ingrédients manquants Bridge */}
      <ExportsBridgeA4
        lang={lang}
        stock={stock}
        missingItems={missingItems}
        budget={budget}
        onSendMissingToP2={() => onMergeToShoppingList(missingItems)}
        onOpenP2={onOpenP2}
      />

      {/* Shared Electronic Timer (HH:MM:SS) synchronized with Kids & Chef */}
      <ElectronicTimer lang={lang} variant="default" sectionId="section-a-timer" />
    </div>
  );
}
