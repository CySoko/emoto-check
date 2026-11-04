import type { CatalogEntry } from './types';

export const normalizeModelName = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

// Exact match on model or alias first; otherwise the longest name contained in the input
// (so "2023 Talaria Sting MX3 low miles" finds "Talaria Sting MX3").
export function findInCatalog(name: string, catalog: CatalogEntry[]): CatalogEntry | null {
  const n = normalizeModelName(name);
  if (!n) return null;
  let best: { entry: CatalogEntry; len: number } | null = null;
  for (const entry of catalog) {
    for (const alias of [entry.model, ...entry.aliases]) {
      const a = normalizeModelName(alias);
      if (!a) continue;
      if (a === n) return entry;
      if (a.length >= 6 && n.includes(a) && (!best || a.length > best.len)) best = { entry, len: a.length };
    }
  }
  return best?.entry ?? null;
}
