import {
  Baby,
  BarChart3,
  BookMarked,
  BookOpen,
  ChefHat,
  Home,
  Refrigerator,
  Settings,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { LangCode, RouteId, TabId } from '../types/shell';
import { formatNumber, TRANSLATIONS } from '../core/i18n';
import { NAV_TOOLTIPS } from '../core/navTooltips';
import { TAB_A_I18N } from '../core/tabAI18n';

export const TAB_ORDER: readonly TabId[] = ['A', 'B', 'C', 'D', 'E', 'F'];

const TAB_ICONS: Record<TabId, ComponentType<{ className?: string; strokeWidth?: number }>> = {
  A: Refrigerator,
  B: BookOpen,
  C: Sparkles,
  D: BookMarked,
  E: Baby,
  F: ChefHat,
};

interface ShellHeaderProps {
  lang: LangCode;
  activeRoute: RouteId;
  shoppingCount?: number;
  onNavigate: (route: RouteId) => void;
  onOpenSplash: () => void;
}

/**
 * Layout.jpg inspired navigation:
 * - Desktop (lg+): tactile Master_Style-bordered side rail + compact top bar
 * - Tablet/Mobile (< lg): compact top bar with P.2 shortcut always visible + bottom bar
 */
export function ShellHeader({
  lang,
  activeRoute,
  shoppingCount = 0,
  onNavigate,
  onOpenSplash,
}: ShellHeaderProps) {
  const t = TRANSLATIONS[lang];
  const formattedCount = formatNumber(shoppingCount, lang);
  const p2BaseLabel = TAB_A_I18N[lang].sectionNav.p2;
  const p2Label = shoppingCount > 0 ? `${p2BaseLabel} (${formattedCount})` : p2BaseLabel;

  return (
    <>
      {/* Desktop Tactile Side Rail (Layout.jpg) */}
      <aside
        aria-label={t.mainNavAria}
        className="kc-craft-rail kc-no-print fixed inset-y-0 start-0 z-40 hidden w-[232px] flex-col justify-between p-4 lg:flex"
      >
        <div>
          <button
            type="button"
            onClick={onOpenSplash}
            className="kc-focus-ring flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-start transition-opacity hover:opacity-85"
          >
            <span className="kc-clay-icon h-10 w-10">
              <ChefHat className="h-5 w-5" strokeWidth={2} />
            </span>
            <span className="kc-title-dominant text-lg font-bold tracking-tight whitespace-nowrap">
              {t.appName}
            </span>
          </button>

          <nav className="mt-6 space-y-1.5" aria-label={t.mainNavAria}>
            {TAB_ORDER.map((tabId) => {
              const tab = t.tabs[tabId];
              const Icon = TAB_ICONS[tabId];
              const isActive = activeRoute === tabId;

              return (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => onNavigate(tabId)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`kc-focus-ring flex min-h-[44px] w-full items-center gap-3 rounded-2xl px-3 py-2 text-start text-sm font-semibold transition-all ${
                    isActive ? 'kc-btn-b2' : 'hover:opacity-85'
                  }`}
                  style={{
                    color: isActive ? 'var(--kc-text)' : 'var(--kc-text-muted)',
                    backgroundColor: isActive ? undefined : 'transparent',
                  }}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                      isActive ? 'kc-clay-icon' : ''
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={isActive ? 2.2 : 1.9} />
                  </span>
                  <span className="truncate">{tab.navLabel}</span>
                </button>
              );
            })}
          </nav>

          {/* Direct P.2 bridge link inside sidebar */}
          <div className="mt-5 border-t pt-4" style={{ borderColor: 'var(--kc-border-strong)' }}>
            <button
              type="button"
              onClick={() => onNavigate('P2')}
              title={NAV_TOOLTIPS[lang].missing.tooltip}
              aria-label={`${p2Label} — ${NAV_TOOLTIPS[lang].missing.tooltip}`}
              aria-current={activeRoute === 'P2' ? 'page' : undefined}
              className={`kc-focus-ring flex min-h-[44px] w-full items-center gap-3 rounded-2xl px-3 py-2 text-start text-sm font-semibold ${
                activeRoute === 'P2' ? 'kc-btn-b2-primary' : 'kc-btn-b2'
              }`}
            >
              <ShoppingCart className="h-4 w-4 shrink-0" strokeWidth={2.1} />
              <span className="truncate">{p2BaseLabel}</span>
              {shoppingCount > 0 && (
                <span
                  dir="ltr"
                  className="ms-auto min-w-[20px] rounded-full px-1.5 py-0.5 text-center text-[10px] font-bold leading-none tabular-nums"
                  style={{
                    backgroundColor: activeRoute === 'P2' ? 'rgba(255,255,255,0.22)' : 'var(--kc-accent-soft)',
                    color: activeRoute === 'P2' ? 'var(--kc-accent-ink)' : 'var(--kc-accent)',
                  }}
                >
                  {formattedCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Utility shortcuts at rail foot */}
        <div className="flex items-center justify-between gap-2 border-t pt-4" style={{ borderColor: 'var(--kc-border-strong)' }}>
          <button
            type="button"
            onClick={onOpenSplash}
            title={t.shortcuts.home}
            aria-label={t.shortcuts.home}
            className="kc-btn-b2 kc-focus-ring h-10 flex-1"
          >
            <Home className="h-4 w-4" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('P4')}
            title={t.shortcuts.impact}
            aria-label={t.shortcuts.impact}
            aria-current={activeRoute === 'P4' ? 'page' : undefined}
            className={`${activeRoute === 'P4' ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring h-10 flex-1`}
          >
            <BarChart3 className="h-4 w-4" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('P5')}
            title={t.shortcuts.settings}
            aria-label={t.shortcuts.settings}
            aria-current={activeRoute === 'P5' ? 'page' : undefined}
            className={`${activeRoute === 'P5' ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring h-10 flex-1`}
          >
            <Settings className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>
      </aside>

      {/* Top Header Bar (compact on desktop next to rail, full on mobile/tablet) */}
      <header className="kc-header-bar kc-no-print fixed start-0 end-0 top-0 z-30 h-14 lg:start-[232px]">
        <div className="mx-auto flex h-full w-full items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6">
          <div className="flex min-w-0 shrink items-center gap-2 overflow-hidden lg:hidden">
            <button
              type="button"
              onClick={onOpenSplash}
              className="kc-clay-icon kc-focus-ring h-8 w-8 shrink-0 sm:h-9 sm:w-9"
              aria-label={t.shortcuts.home}
            >
              <ChefHat className="h-4 w-4" strokeWidth={2.1} />
            </button>
            <span className="kc-title-dominant truncate text-sm font-bold tracking-tight min-[390px]:text-base sm:text-lg">
              {t.appName}
            </span>
          </div>

          <div className="hidden min-w-0 items-center gap-2 text-xs font-semibold lg:flex" style={{ color: 'var(--kc-text-muted)' }}>
            <span className="kc-craft-badge truncate rounded-md px-2.5 py-1">
              {t.tagline}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Keep P.2 visible on < 768px / tablet header */}
            <button
              type="button"
              onClick={() => onNavigate('P2')}
              title={NAV_TOOLTIPS[lang].missing.tooltip}
              aria-label={`${p2Label} — ${NAV_TOOLTIPS[lang].missing.tooltip}`}
              aria-current={activeRoute === 'P2' ? 'page' : undefined}
              className={`${activeRoute === 'P2' ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring h-8 max-w-[116px] gap-1 px-2 text-xs sm:h-9 sm:max-w-none sm:gap-1.5 sm:px-3 lg:hidden`}
            >
              <ShoppingCart className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
              <span className="truncate">{t.p2ShortLabel}</span>
              {shoppingCount > 0 && (
                <span
                  dir="ltr"
                  className="min-w-[18px] shrink-0 rounded-full px-1 py-0.5 text-center text-[10px] font-bold leading-none tabular-nums"
                  style={{
                    backgroundColor: activeRoute === 'P2' ? 'rgba(255,255,255,0.24)' : 'var(--kc-accent-soft)',
                    color: activeRoute === 'P2' ? 'var(--kc-accent-ink)' : 'var(--kc-accent)',
                  }}
                >
                  {formattedCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenSplash}
              title={t.shortcuts.home}
              aria-label={t.shortcuts.home}
              className="kc-btn-b2 kc-focus-ring h-8 w-8 shrink-0 p-0 sm:h-9 sm:w-9"
            >
              <Home className="h-4 w-4" strokeWidth={2} />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('P4')}
              title={t.shortcuts.impact}
              aria-label={t.shortcuts.impact}
              aria-current={activeRoute === 'P4' ? 'page' : undefined}
              className={`${activeRoute === 'P4' ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring h-8 w-8 shrink-0 p-0 sm:h-9 sm:w-9`}
            >
              <BarChart3 className="h-4 w-4" strokeWidth={2} />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('P5')}
              title={t.shortcuts.settings}
              aria-label={t.shortcuts.settings}
              aria-current={activeRoute === 'P5' ? 'page' : undefined}
              className={`${activeRoute === 'P5' ? 'kc-btn-b2-primary' : 'kc-btn-b2'} kc-focus-ring h-8 w-8 shrink-0 p-0 sm:h-9 sm:w-9`}
            >
              <Settings className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
