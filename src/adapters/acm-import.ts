import type { QueryAST } from '../core/ast.ts';
import type { DatabaseAdapter, Task } from './adapter.ts';
import { notImplemented } from './adapter.ts';

/** ACM DL assisted-import adapter stub (Hito 4). No scraping of dl.acm.org. */
export const acmImportAdapter: DatabaseAdapter = {
  id: 'acm',
  mode: 'import',
  parse: () => notImplemented('acm.parse'),
  serialize: (_ast: QueryAST) => notImplemented('acm.serialize'),
  seedQuery: () => notImplemented('acm.seedQuery'),
  and: (a, b) => `(${a}) AND (${b})`,
  count: async () => notImplemented('acm.count'),
  fetchDois: async () => notImplemented('acm.fetchDois'),
  estimateRequests: (_task: Task) => 0,
};
