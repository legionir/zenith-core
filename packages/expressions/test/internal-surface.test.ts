import { expect, it } from 'vitest';
import * as root from '../src/index';
import * as internal from '../src/internal';
import { compile } from '../src/index';
import { Parser } from '../src/internal';
import type { Token } from '../src/internal';

it('#56 `@zenith/expressions/internal` exposes the same lexer/parser symbols as the root (one token graph)', () => {
  const names = ['lex', 'TokenType', 'Parser'] as const;
  // #56: the lexer/parser surface moved OUT of the root entirely — the
  // internal entry is canonical now, and the root no longer exports it.
  // (`ASTNode` is a type only, so it never appears in `Object.keys`.)
  for (const name of names) {
    expect((root as Record<string, unknown>)[name], name).toBeUndefined();
    expect((internal as Record<string, unknown>)[name], name).toBeDefined();
  }
  expect(Object.keys(internal).sort()).toEqual([...names].sort());
  // One token graph: the public compile path parses with the same Parser
  // the internal entry exposes (same AST for the same source).
  expect(new Parser('1 + 2').parse()).toEqual(compile('1 + 2'));
});

// Type surface rides the same self-specifier facade (erased at runtime).
const _token: Token | null = null;
void _token;
