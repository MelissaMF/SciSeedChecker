import type { QueryAST } from '../core/ast.ts';
import type { DatabaseAdapter, Task } from './adapter.ts';
import { notImplemented } from './adapter.ts';

/** Scopus API adapter stub (Hito 3). Endpoint verified: api.elsevier.com/content/search/scopus */
export const scopusAdapter: DatabaseAdapter = {
  id: 'scopus',
  mode: 'api',
  parse: () => notImplemented('scopus.parse'),
  serialize: (_ast: QueryAST) => notImplemented('scopus.serialize'),
  seedQuery: (dois) => {
    const chunkSize = 25;
    const chunks: string[] = [];
    for (let i = 0; i < dois.length; i += chunkSize) {
      const part = dois
        .slice(i, i + chunkSize)
        .map((d) => `DOI("${d}")`)
        .join(' OR ');
      chunks.push(part);
    }
    return chunks;
  },
  and: (a, b) => `(${a}) AND (${b})`,
  count: async () => notImplemented('scopus.count'),
  fetchDois: async () => notImplemented('scopus.fetchDois'),
  estimateRequests: (task: Task) => {
    if (task.kind === 'count') return 1;
    if (task.kind === 'seeds') return Math.ceil((task.seedCount ?? 0) / 25);
    return 1;
  },
};

export const SCOPUS_SEARCH_URL = 'https://api.elsevier.com/content/search/scopus';
