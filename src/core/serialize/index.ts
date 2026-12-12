import type { QueryAST } from '../ast.ts';

/** AST → native query string (Hito 6). */
export function serialize(_syntax: 'scopus' | 'wos' | 'acm', _ast: QueryAST): string {
  void _syntax;
  void _ast;
  throw new Error('Serializer not implemented yet (Hito 6)');
}
