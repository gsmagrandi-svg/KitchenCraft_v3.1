export type LangCode = 'fr' | 'ar' | 'en';

export type ThemeName = 'cameleon' | 'noi' | 'just-peachy';

export type CurrencyCode =
  | 'EUR'
  | 'USD'
  | 'DZD'
  | 'TND'
  | 'MAD'
  | 'GBP'
  | 'CHF'
  | 'CAD'
  | 'SAR'
  | 'AED'
  | 'EGP'
  | 'QAR'
  | 'KWD';

export type TabId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export type UtilityPageId = 'P2' | 'P4' | 'P5' | 'HF';

export type RouteId = TabId | UtilityPageId;

export type SoundKey = 'prep' | 'oven' | 'done' | 'timerStart' | 'timerStop' | 'timerReset' | 'timerDone';

export interface KCStorageAPI {
  get: (key: string) => string | null;
  set: (key: string, value: string) => void;
  remove: (key: string) => void;
  clear: () => void;
  keys: () => string[];
}

export interface KCAudioAPI {
  play: (sound: SoundKey) => Promise<boolean>;
  isEnabled: () => boolean;
  setEnabled: (enabled: boolean) => void;
  files: Record<SoundKey, string>;
}

declare global {
  interface Window {
    KCStorage: KCStorageAPI;
    KCAudio?: KCAudioAPI;
  }
}
