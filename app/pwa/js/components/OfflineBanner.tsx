import { WifiOff } from 'lucide-react';
import type { LangCode } from '../types/shell';
import { TRANSLATIONS } from '../core/i18n';
import { useOnlineStatus } from '../hooks/usePWAInstall';

interface OfflineBannerProps {
  lang: LangCode;
}

export function OfflineBanner({ lang }: OfflineBannerProps) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  const t = TRANSLATIONS[lang];

  return (
    <div
      role="status"
      className="fixed bottom-20 start-4 end-4 z-50 mx-auto flex max-w-md items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium shadow-lg lg:bottom-4"
      style={{
        backgroundColor: 'var(--kc-text)',
        color: 'var(--kc-bg)',
      }}
    >
      <WifiOff className="h-4 w-4 shrink-0" strokeWidth={2} />
      <span>{t.offlineLabel}</span>
    </div>
  );
}
