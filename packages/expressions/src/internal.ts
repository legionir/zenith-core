// packages/expressions/src/internal.ts
//
// Low-level lexer/parser surface (`@zenith/expressions/internal`, #56).
// Canonical home of `lex`, `TokenType`, `Token` and `Parser`.
// Direct relative imports: the root no longer exports these names, so a
// self-specifier facade over `@zenith/expressions` cannot resolve them.
// The lexer/parser graph is stateless (Parser instances are single-use;
// `TokenType` compares by value), so the root bundle's internal copy and
// this entry cannot diverge on shared state.
/** @internal */
export { lex, TokenType, type Token } from './lexer';
/** @internal */
export { Parser } from './parser';
/**
 * Re-exported (GH#56) so the internal entry's signatures can name it;
 * `ASTNode` itself is public API (see `./parser`).
 * @public
 */
export type { ASTNode } from './parser';
