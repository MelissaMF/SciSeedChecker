/** Common query AST shared by all database parsers (Hito 6 will flesh this out). */

export type AstNode =
  | AndNode
  | OrNode
  | NotNode
  | TermNode
  | FieldNode
  | PhraseNode
  | ProximityNode;

export interface AndNode {
  type: 'and';
  children: AstNode[];
}

export interface OrNode {
  type: 'or';
  children: AstNode[];
}

export interface NotNode {
  type: 'not';
  child: AstNode;
}

export interface TermNode {
  type: 'term';
  value: string;
}

export interface FieldNode {
  type: 'field';
  field: string;
  child: AstNode;
}

export interface PhraseNode {
  type: 'phrase';
  value: string;
}

export interface ProximityNode {
  type: 'proximity';
  operator: string;
  distance: number;
  left: AstNode;
  right: AstNode;
}

export type QueryAST = AstNode;
