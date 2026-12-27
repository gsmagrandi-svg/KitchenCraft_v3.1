import { KC_KEYS, kcStore } from './storage';

/**
 * Loads saved favorite recipe IDs strictly via isolated KCStorage (zero direct localStorage).
 */
export function loadFavorites(): string[] {
  const raw = kcStore.get(KC_KEYS.FAVORITES);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(new Set(parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)));
  } catch {
    return [];
  }
}

export function saveFavorites(ids: string[]): void {
  const unique = Array.from(new Set(ids.filter((id) => typeof id === 'string' && id.trim().length > 0)));
  kcStore.set(KC_KEYS.FAVORITES, JSON.stringify(unique));
}

export function toggleFavoriteId(current: string[], recipeId: string): string[] {
  if (current.includes(recipeId)) {
    return current.filter((id) => id !== recipeId);
  }
  return [recipeId, ...current];
}
