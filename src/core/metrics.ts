/** Recall and seed classification helpers (stub — Hito 3+). */

export function normalizeDoi(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\/(dx\.)?doi\.org\//, '')
    .replace(/\s+/g, '');
}

export function relativeRecall(recovered: number, indexed: number): number | null {
  if (indexed <= 0) return null;
  return recovered / indexed;
}

export type SeedStatus = 'recovered' | 'missed_by_query' | 'not_indexed';

export function classifySeed(
  doi: string,
  indexed: Set<string>,
  recovered: Set<string>,
): SeedStatus {
  const n = normalizeDoi(doi);
  if (!indexed.has(n)) return 'not_indexed';
  if (!recovered.has(n)) return 'missed_by_query';
  return 'recovered';
}
