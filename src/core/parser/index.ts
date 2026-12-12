import type { QueryAST } from '../ast.ts';

/**
 * Per-syntax parsers land in Hito 6.
 * For now, refuse to guess and return null so callers can disable ablation.
 */
export function parse(_syntax: 'scopus' | 'wos' | 'acm', _query: string): QueryAST | null {
  void _syntax;
  void _query;
  return null;
}
