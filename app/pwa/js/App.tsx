import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CurrencyCode, LangCode, RouteId } from './types/shell';
import type { FridgeItem, RecipeItem, ShoppingListItem } from './types/fridge';
import {
  applyLanguageToDocument,
  resolveInitialLanguage,
} from './core/i18n';
import {
  DEFAULT_CURRENCY,
  getSavedCurrency,
  saveCurrency,
} from './core/currencies';
import {
  attachKCAudioToWindow,
  isSoundEnabled,
  setSoundEnabled,
} from './core/audio';
import {
  calculateBudgetSummary,
  loadFridgeStock,
  loadServings,
  loadShoppingList,
  saveFridgeStock,
  saveServings,
  saveShoppingList,
  selectRotatedRecipes,
} from './core/fridgeUtils';
import { KC_KEYS, kcStore } from './core/storage';
import { loadFavorites, saveFavorites, toggleFavoriteId } from './core/favorites';
import { stopSpeech } from './core/tts';
import { SplashScreen } from './components/SplashScreen';
import { ShellHeader } from './components/ShellHeader';
import { HandsFreeModal } from './components/HandsFreeModal';
import { HandsFreePage } from './components/HandsFreePage';
import { LaunchSplash } from './components/LaunchSplash';
import { Mascot } from './components/Mascot';
import { AdminPage } from './components/AdminPage';
import { FavoritesModal } from './components/FavoritesModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { TabAFrigo } from './components/tabA/TabAFrigo';
import { TabBCatalogue, type TabASectionId } from './components/tabB/TabBCatalogue';
import { TabCIdeas } from './components/tabC/TabCIdeas';
import { TabDCarnet } from './components/tabD/TabDCarnet';
import { TabEKids } from './components/tabE/TabEKids';
import { TabFChef } from './components/tabF/TabFChef';
import { ShoppingListP2 } from './components/ShoppingListP2';
import { TabPlaceholder } from './components/TabPlaceholder';
import { ImpactPlaceholder } from './components/ImpactPlaceholder';
import { SettingsView } from './components/SettingsView';
import { OfflineBanner } from './components/OfflineBanner';

function Shell() {
  const [lang, setLang] = useState<LangCode>(() => resolveInitialLanguage());
  const [currency, setCurrency] = useState<CurrencyCode>(() => getSavedCurrency());
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => isSoundEnabled());
  const [activeRoute, setActiveRoute] = useState<RouteId>('A');
  const [pendingTabASection, setPendingTabASection] = useState<TabASectionId | null>(null);
  const [splashState, setSplashState] = useState<{ open: boolean; autoLaunch: boolean }>({
    open: true,
    autoLaunch: false,
  });
  // Set by a flag click just before the page reloads in the chosen language
  const [launching, setLaunching] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem('kc_launch') === '1';
    } catch {
      return false;
    }
  });
  const handleLaunchDone = useCallback(() => {
    try {
      window.sessionStorage.removeItem('kc_launch');
    } catch {
      // ignore
    }
    setLaunching(false);
    setSplashState({ open: false, autoLaunch: false });
  }, []);

  // Tab A & P.2 persisted state (strictly via window.KCStorage)
  const [stock, setStock] = useState<FridgeItem[]>(() => loadFridgeStock(resolveInitialLanguage()));
  const [servings, setServingsState] = useState<number>(() => loadServings());
  const [recipes, setRecipes] = useState<RecipeItem[]>(() => selectRotatedRecipes(false));
  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>(() => loadShoppingList());
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [handsFreeOpen, setHandsFreeOpen] = useState(false);
  const [handsFreeRecipeId, setHandsFreeRecipeId] = useState<string | null>(null);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [pendingTabBRecipeId, setPendingTabBRecipeId] = useState<string | null>(null);

  useEffect(() => {
    attachKCAudioToWindow();
  }, []);

  useEffect(() => {
    applyLanguageToDocument(lang);
  }, [lang]);

  useEffect(() => {
    saveFridgeStock(stock);
  }, [stock]);

  useEffect(() => {
    saveShoppingList(shoppingList);
  }, [shoppingList]);

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  // Stop any running Web Speech synthesis when switching tabs or language
  useEffect(() => {
    stopSpeech(true);
  }, [lang, activeRoute]);

  const budget = useMemo(
    () => calculateBudgetSummary(stock, servings, currency),
    [stock, servings, currency]
  );

  const uncheckedShoppingCount = useMemo(
    () => shoppingList.filter((item) => !item.checked).length,
    [shoppingList]
  );

  const handleEnterApp = useCallback(() => {
    setSplashState({ open: false, autoLaunch: false });
  }, []);

  const handleOpenSplash = useCallback(() => {
    setSplashState({ open: true, autoLaunch: false });
  }, []);

  const handleChangeLang = useCallback((nextLang: LangCode) => {
    kcStore.set(KC_KEYS.LANG, nextLang);
    setLang(nextLang);
    applyLanguageToDocument(nextLang);
  }, []);

  const handleChangeCurrency = useCallback((nextCurrency: CurrencyCode) => {
    saveCurrency(nextCurrency);
    setCurrency(nextCurrency);
  }, []);

  const handleChangeServings = useCallback((nextServings: number) => {
    saveServings(nextServings);
    setServingsState(nextServings);
  }, []);

  const handleToggleSound = useCallback((enabled: boolean) => {
    setSoundEnabled(enabled);
    setSoundEnabledState(enabled);
  }, []);

  // A.1 Stock Handlers
  const handleAddStockItem = useCallback((item: FridgeItem) => {
    setStock((prev) => [item, ...prev]);
  }, []);

  const handleAddMultipleStockItems = useCallback((items: FridgeItem[]) => {
    setStock((prev) => [...items, ...prev]);
  }, []);

  const handleUpdateQty = useCallback((id: string, delta: number) => {
    setStock((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
      )
    );
  }, []);

  const handleUpdateExpiry = useCallback((id: string, expiryDate: string) => {
    setStock((prev) =>
      prev.map((item) => (item.id === id ? { ...item, expiryDate } : item))
    );
  }, []);

  const handleUpdatePrice = useCallback((id: string, manualUnitPrice: number | null) => {
    setStock((prev) =>
      prev.map((item) => (item.id === id ? { ...item, manualUnitPrice } : item))
    );
  }, []);

  const handleRemoveStockItem = useCallback((id: string) => {
    setStock((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // A.3 Rotation Handler
  const handleRotateRecipes = useCallback(() => {
    setRecipes(selectRotatedRecipes(true));
  }, []);

  // A.4 -> P.2 Shopping List Bridge
  const handleMergeToShoppingList = useCallback((incoming: ShoppingListItem[]): number => {
    if (incoming.length === 0) return 0;
    setShoppingList((prev) => {
      const map = new Map<string, ShoppingListItem>();
      prev.forEach((item) => map.set(item.catalogId ?? item.id, item));
      for (const next of incoming) {
        const key = next.catalogId ?? next.id;
        const existing = map.get(key);
        if (existing) {
          map.set(key, {
            ...existing,
            quantity: next.quantity,
            checked: false,
          });
        } else {
          map.set(key, next);
        }
      }
      return Array.from(map.values());
    });
    return incoming.length;
  }, []);

  const handleToggleShoppingItem = useCallback((id: string) => {
    setShoppingList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  }, []);

  const handleAddManualShoppingItem = useCallback((name: string) => {
    setShoppingList((prev) => [
      {
        id: `manual-${Date.now()}`,
        name,
        category: 'vegetables',
        quantity: 1,
        unit: 'pcs',
        checked: false,
        source: 'Manual',
      },
      ...prev,
    ]);
  }, []);

  const handleRemoveShoppingItem = useCallback((id: string) => {
    setShoppingList((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearCheckedShopping = useCallback(() => {
    setShoppingList((prev) => prev.filter((item) => !item.checked));
  }, []);

  const handleJumpToTabA = useCallback((section: TabASectionId) => {
    setPendingTabASection(section);
    setActiveRoute('A');
  }, []);

  const handleTabASectionConsumed = useCallback(() => {
    setPendingTabASection(null);
  }, []);

  const handleToggleFavorite = useCallback((recipeId: string) => {
    setFavorites((prev) => toggleFavoriteId(prev, recipeId));
  }, []);

  const handleOpenRecipeInCatalog = useCallback((recipeId: string) => {
    setPendingTabBRecipeId(recipeId);
    setActiveRoute('B');
  }, []);

  const handleTabBRecipeConsumed = useCallback(() => {
    setPendingTabBRecipeId(null);
  }, []);

  const handleLaunchHandsFree = useCallback((recipeId?: string) => {
    setHandsFreeRecipeId(recipeId ?? null);
    setFavoritesOpen(false);
    setHandsFreeOpen(true);
  }, []);

  const handleResetStorage = useCallback(() => {
    kcStore.clear();
    const fallbackLang = resolveInitialLanguage();
    setLang(fallbackLang);
    applyLanguageToDocument(fallbackLang);
    setCurrency(DEFAULT_CURRENCY);
    setSoundEnabledState(true);
    setServingsState(4);
    setStock(loadFridgeStock(fallbackLang));
    setShoppingList([]);
    setFavorites([]);
    setRecipes(selectRotatedRecipes(false));
  }, []);

  return (
    <div className="min-h-screen w-full" style={{ backgroundColor: 'var(--kc-bg)' }}>
      {launching && <LaunchSplash lang={lang} onDone={handleLaunchDone} />}

      {!launching && splashState.open && (
        <SplashScreen
          lang={lang}
          autoLaunch={splashState.autoLaunch}
          onEnter={handleEnterApp}
        />
      )}

      <div
        className="flex min-h-screen flex-col lg:ps-[232px] print:ps-0"
        aria-hidden={splashState.open || undefined}
      >
        <ShellHeader
          lang={lang}
          currency={currency}
          activeRoute={activeRoute}
          shoppingCount={uncheckedShoppingCount}
          favoriteCount={favorites.length}
          handsFreeOpen={handsFreeOpen}
          onChangeCurrency={handleChangeCurrency}
          onNavigate={setActiveRoute}
          onOpenSplash={handleOpenSplash}
          onOpenHandsFree={() => setActiveRoute('HF')}
          onOpenFavorites={() => setFavoritesOpen(true)}
        />

        <main className="flex-1 pt-14 pb-20 lg:pb-10">
          <Mascot lang={lang} route={activeRoute} />
          {activeRoute === 'A' ? (
            <TabAFrigo
              lang={lang}
              currency={currency}
              stock={stock}
              servings={servings}
              budget={budget}
              recipes={recipes}
              shoppingCount={uncheckedShoppingCount}
              onChangeCurrency={handleChangeCurrency}
              onChangeServings={handleChangeServings}
              onAddStockItem={handleAddStockItem}
              onAddMultipleStockItems={handleAddMultipleStockItems}
              onUpdateQty={handleUpdateQty}
              onUpdateExpiry={handleUpdateExpiry}
              onUpdatePrice={handleUpdatePrice}
              onRemoveStockItem={handleRemoveStockItem}
              onRotateRecipes={handleRotateRecipes}
              onMergeToShoppingList={handleMergeToShoppingList}
              onOpenP2={() => setActiveRoute('P2')}
              initialSection={pendingTabASection}
              onInitialSectionConsumed={handleTabASectionConsumed}
            />
          ) : activeRoute === 'B' ? (
            <TabBCatalogue
              lang={lang}
              currency={currency}
              stock={stock}
              servings={servings}
              onChangeServings={handleChangeServings}
              onAddStockItem={handleAddStockItem}
              onMergeToShoppingList={handleMergeToShoppingList}
              onJumpToTabA={handleJumpToTabA}
              onOpenP2={() => setActiveRoute('P2')}
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
              initialRecipeId={pendingTabBRecipeId}
              onInitialRecipeConsumed={handleTabBRecipeConsumed}
            />
          ) : activeRoute === 'C' ? (
            <TabCIdeas
              lang={lang}
              stock={stock}
              servings={servings}
              onMergeToShoppingList={handleMergeToShoppingList}
              onJumpToTabA={handleJumpToTabA}
              onOpenP2={() => setActiveRoute('P2')}
            />
          ) : activeRoute === 'D' ? (
            <TabDCarnet
              lang={lang}
              stock={stock}
              servings={servings}
              onMergeToShoppingList={handleMergeToShoppingList}
              onJumpToTabA={handleJumpToTabA}
              onOpenP2={() => setActiveRoute('P2')}
            />
          ) : activeRoute === 'E' ? (
            <TabEKids
              lang={lang}
              stock={stock}
              onMergeToShoppingList={handleMergeToShoppingList}
              onJumpToTabA={handleJumpToTabA}
              onOpenP2={() => setActiveRoute('P2')}
            />
          ) : activeRoute === 'F' ? (
            <TabFChef
              lang={lang}
              stock={stock}
              servings={servings}
              onChangeServings={handleChangeServings}
              onMergeToShoppingList={handleMergeToShoppingList}
              onJumpToTabA={handleJumpToTabA}
              onOpenP2={() => setActiveRoute('P2')}
            />
          ) : activeRoute === 'HF' ? (
            <HandsFreePage lang={lang} onStart={() => handleLaunchHandsFree()} />
          ) : activeRoute === 'P2' ? (
            <ShoppingListP2
              lang={lang}
              items={shoppingList}
              onToggleItem={handleToggleShoppingItem}
              onAddManual={handleAddManualShoppingItem}
              onRemoveItem={handleRemoveShoppingItem}
              onClearChecked={handleClearCheckedShopping}
              onBackToFridge={() => setActiveRoute('A')}
            />
          ) : activeRoute === 'P4' ? (
            <ImpactPlaceholder
              lang={lang}
              currency={currency}
              budget={budget}
              recipesCount={recipes.length}
              shoppingCount={uncheckedShoppingCount}
              onNavigate={setActiveRoute}
              onJumpToTabA={handleJumpToTabA}
            />
          ) : activeRoute === 'P5' ? (
            <SettingsView
              lang={lang}
              currency={currency}
              soundEnabled={soundEnabled}
              onChangeLang={handleChangeLang}
              onChangeCurrency={handleChangeCurrency}
              onToggleSound={handleToggleSound}
              onResetStorage={handleResetStorage}
            />
          ) : (
            <TabPlaceholder lang={lang} tabId={activeRoute} />
          )}
        </main>

        <MobileBottomNav
          lang={lang}
          activeRoute={activeRoute}
          onNavigate={setActiveRoute}
        />

        <OfflineBanner lang={lang} />
      </div>

      <HandsFreeModal
        open={handsFreeOpen}
        lang={lang}
        favorites={favorites}
        initialRecipeId={handsFreeRecipeId}
        onClose={() => setHandsFreeOpen(false)}
      />

      <FavoritesModal
        open={favoritesOpen}
        lang={lang}
        favorites={favorites}
        onClose={() => setFavoritesOpen(false)}
        onToggleFavorite={handleToggleFavorite}
        onOpenRecipeInCatalog={handleOpenRecipeInCatalog}
        onLaunchHandsFree={(id) => handleLaunchHandsFree(id)}
      />
    </div>
  );
}

/** The hidden admin page opens with index.html#admin */
export default function App() {
  return window.location.hash === '#admin' ? <AdminPage /> : <Shell />;
}
