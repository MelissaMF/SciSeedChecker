import { normalizeDoi } from '../core/metrics.ts';

/** PMID → DOI and Crossref metadata (Hito 2). */

export function looksLikePmid(value: string): boolean {
  return /^\d{1,8}$/.test(value.trim());
}

export function looksLikeDoi(value: string): boolean {
  const n = normalizeDoi(value);
  return /^10\.\d{4,9}\/\S+$/i.test(n);
}

export async function pmidToDoi(_pmid: string): Promise<string | null> {
  void _pmid;
  // Hito 2: NCBI PMC ID Converter or OpenAlex
  return null;
}

export async function fetchCrossrefMeta(_doi: string): Promise<{
  title?: string;
  year?: number;
} | null> {
  void _doi;
  return null;
}
