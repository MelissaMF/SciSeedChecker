import type { QueryAST } from '../core/ast.ts';

export type AdapterId = 'scopus' | 'wos' | 'acm' | 'import';
export type AdapterMode = 'api' | 'import';

export interface Task {
  kind: 'count' | 'seeds' | 'recall' | 'ablation';
  seedCount?: number;
  termCount?: number;
}

export interface DatabaseAdapter {
  id: AdapterId;
  mode: AdapterMode;
  parse(query: string): QueryAST;
  serialize(ast: QueryAST): string;
  seedQuery(dois: string[]): string[];
  and(a: string, b: string): string;
  count(query: string): Promise<number>;
  fetchDois(query: string, max: number): Promise<string[]>;
  estimateRequests(task: Task): number;
}

export function notImplemented(name: string): never {
  throw new Error(`${name} not implemented yet`);
}
