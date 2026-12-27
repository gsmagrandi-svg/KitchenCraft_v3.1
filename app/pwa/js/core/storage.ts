import type { KCStorageAPI } from '../types/shell';

const memoryFallback = new Map<string, string>();

const fallbackAdapter: KCStorageAPI = {
  get: (key) => memoryFallback.get(key) ?? null,
  set: (key, value) => {
    memoryFallback.set(key, String(value));
  },
  remove: (key) => {
    memoryFallback.delete(key);
  },
  clear: () => {
    Array.from(memoryFallback.keys()).forEach((key) => {
      if (key.startsWith('kc_')) {
        memoryFallback.delete(key);
      }
    });
  },
  keys: () => Array.from(memoryFallback.keys()).filter((key) => key.startsWith('kc_')),
};

function getKCStorage(): KCStorageAPI {
  if (typeof window !== 'undefined' && window.KCStorage) {
    return window.KCStorage;
  }
  return fallbackAdapter;
}

export const KC_KEYS = {
  LANG: 'kc_lang',
  CURRENCY: 'kc_currency',
  SOUND_ENABLED: 'kc_sound_enabled',
  FAVORITES: 'kc_favorite_recipes',
} as const;

export const kcStore = {
  get(key: string): string | null {
    return getKCStorage().get(key);
  },
  set(key: string, value: string): void {
    getKCStorage().set(key, value);
  },
  remove(key: string): void {
    getKCStorage().remove(key);
  },
  clear(): void {
    getKCStorage().clear();
  },
  keys(): string[] {
    return getKCStorage().keys();
  },
};
