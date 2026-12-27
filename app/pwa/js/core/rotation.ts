import { kcStore } from './storage';

/** Picks `count` items in random order, taking first those not shown at the previous visit. */
export function pickRotation<T extends { id: string }>(key: string, items: readonly T[], count: number): T[] {
  const storageKey = `kc_rotation_${key}`;
  let last: string[] = [];
  try {
    const parsed: unknown = JSON.parse(kcStore.get(storageKey) ?? '[]');
    if (Array.isArray(parsed)) last = parsed as string[];
  } catch {
    last = [];
  }
  const shuffle = (list: T[]): T[] => {
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const fresh = shuffle(items.filter((item) => !last.includes(item.id)));
  const seen = shuffle(items.filter((item) => last.includes(item.id)));
  const chosen = [...fresh, ...seen].slice(0, count);
  kcStore.set(storageKey, JSON.stringify(chosen.map((item) => item.id)));
  return chosen;
}
