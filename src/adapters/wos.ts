import type { QueryAST } from '../core/ast.ts';
import type { DatabaseAdapter, Task } from './adapter.ts';
import { notImplemented } from './adapter.ts';

/**
 * Web of Science Starter API stub (Hito 5).
 * Endpoint verified: https://api.clarivate.com/apis/wos-starter/v1/documents
 * Header: X-ApiKey. CORS: not documented as browser-safe — diagnostics + optional proxy.
 */
export const wosAdapter: DatabaseAdapter = {
  id: 'wos',
  mode: 'api',
  parse: () => notImplemented('wos.parse'),
  serialize: (_ast: QueryAST) => notImplemented('wos.serialize'),
  seedQuery: (dois) => {
    if (dois.length === 0) return [];
    const inner = dois.map((d) => `"${d}"`).join(' OR ');
    return [`DO=(${inner})`];
  },
  and: (a, b) => `(${a}) AND (${b})`,
  count: async () => notImplemented('wos.count'),
  fetchDois: async () => notImplemented('wos.fetchDois'),
  estimateRequests: (task: Task) => {
    if (task.kind === 'ablation') return (task.termCount ?? 1) + 1;
    return 1;
  },
};

export const WOS_DOCUMENTS_URL =
  'https://api.clarivate.com/apis/wos-starter/v1/documents';

/** Free trial plan ~50/day; institutional ~5000/day (Clarivate docs). */
export const WOS_FREE_DAILY_LIMIT = 50;
export const WOS_INSTITUTIONAL_DAILY_LIMIT = 5000;
