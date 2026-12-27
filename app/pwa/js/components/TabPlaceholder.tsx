import type { LangCode, TabId } from '../types/shell';
import { TRANSLATIONS } from '../core/i18n';

interface TabPlaceholderProps {
  lang: LangCode;
  tabId: TabId;
}

export function TabPlaceholder({ lang, tabId }: TabPlaceholderProps) {
  const t = TRANSLATIONS[lang];
  const tab = t.tabs[tabId];

  return (
    <section
      aria-labelledby={`tab-title-${tabId}`}
      className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12"
    >
      <div className="kc-craft-frame rounded-3xl">
        <div className="kc-craft-header-strip p-5 sm:p-6">
          <div
            className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold"
            style={{ color: 'var(--kc-text-muted)' }}
          >
            <span className="kc-craft-badge rounded-md px-2 py-0.5">{t.phaseBadge}</span>
          </div>

          <h1
            id={`tab-title-${tabId}`}
            className="kc-title-dominant text-balance text-2xl font-bold tracking-tight sm:text-3xl"
          >
            {tab.title}
          </h1>

          <p className="kc-subtitle-dominant mt-2 max-w-2xl text-sm leading-relaxed">
            {tab.subtitle}
          </p>
        </div>

        <div className="p-5 sm:p-7">
          <p className="text-sm font-medium" style={{ color: 'var(--kc-text)' }}>
            {t.placeholderNotice}
          </p>

          <ul
            className="mt-4 flex flex-wrap items-center gap-2 text-xs sm:text-sm"
            style={{ color: 'var(--kc-text-muted)' }}
          >
            {tab.plannedModules.map((moduleName) => (
              <li
                key={moduleName}
                className="kc-surface-inset rounded-xl px-3 py-1.5 font-medium"
                style={{ color: 'var(--kc-text)' }}
              >
                {moduleName}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
