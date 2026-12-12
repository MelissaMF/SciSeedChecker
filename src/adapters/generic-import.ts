import type { QueryAST } from '../core/ast.ts';
import type { DatabaseAdapter, Task } from './adapter.ts';
import { notImplemented } from './adapter.ts';

/** Generic RIS / BibTeX / CSV import stub (Hito 4). */
export const genericImportAdapter: DatabaseAdapter = {
  id: 'import',
  mode: 'import',
  parse: () => notImplemented('import.parse'),
  serialize: (_ast: QueryAST) => notImplemented('import.serialize'),
  seedQuery: () => notImplemented('import.seedQuery'),
  and: (a, b) => `${a} AND ${b}`,
  count: async () => notImplemented('import.count'),
  fetchDois: async () => notImplemented('import.fetchDois'),
  estimateRequests: (_task: Task) => 0,
};
