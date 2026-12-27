import {
  Baby,
  BookMarked,
  BookOpen,
  ChefHat,
  Hand,
  Refrigerator,
  Sparkles,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { LangCode, RouteId, TabId } from '../types/shell';
import { TRANSLATIONS } from '../core/i18n';
import { TAB_ORDER } from './ShellHeader';
import { HANDS_LABEL } from './HandsFreePage';

const TAB_ICONS: Record<TabId, ComponentType<{ className?: string; strokeWidth?: number }>> = {
  A: Refrigerator,
  B: BookOpen,
  C: Sparkles,
  D: BookMarked,
  E: Baby,
  F: ChefHat,
};

interface MobileBottomNavProps {
  lang: LangCode;
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
}

export function MobileBottomNav({ lang, activeRoute, onNavigate }: MobileBottomNavProps) {
  const t = TRANSLATIONS[lang];

  return (
    <nav
      aria-label={t.mobileNavAria}
      className="kc-bottom-bar kc-no-print fixed inset-x-0 bottom-0 z-40 lg:hidden"
    >
      <div className="mx-auto grid h-[60px] max-w-2xl grid-cols-7 items-center px-1">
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
              className="kc-focus-ring relative flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-0 transition-colors"
              style={{
                color: isActive ? 'var(--kc-accent)' : 'var(--kc-text-muted)',
              }}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-0.5 w-7 rounded-full"
                  style={{ backgroundColor: 'var(--kc-accent)' }}
                />
              )}
              <Icon className="h-[19px] w-[19px] shrink-0" strokeWidth={isActive ? 2.3 : 1.85} />
              <span className="max-w-full truncate text-[9px] font-semibold leading-tight tracking-tight">
                {tab.mobileLabel}
              </span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onNavigate('HF')}
          aria-current={activeRoute === 'HF' ? 'page' : undefined}
          className="kc-focus-ring flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-0"
          style={{ color: activeRoute === 'HF' ? 'var(--kc-accent)' : 'var(--kc-text-muted)' }}
        >
          <Hand className="h-[19px] w-[19px] shrink-0" />
          <span className="max-w-full truncate text-[9px] font-semibold leading-tight tracking-tight">
            {{ fr: 'Mains', ar: HANDS_LABEL.ar, en: 'Hands' }[lang]}
          </span>
        </button>
      </div>
    </nav>
  );
}
