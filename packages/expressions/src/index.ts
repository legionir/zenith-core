/* eslint-disable */
export const FORBIDDEN_IDENTIFIERS = new Set([
  'window',
  'document',
  'globalThis',
  'self',
  'global',
  'process',
  'eval',
  'Function',
  'constructor',
  '__proto__',
  'prototype',
]);

export const FORBIDDEN_PROPERTIES = new Set([
  '__proto__',
  'constructor',
  'prototype',
]);

export function isForbiddenIdentifier(name: string): boolean {
  return FORBIDDEN_IDENTIFIERS.has(name);
}

export enum TokenType {
  Number = 'Number',
  String = 'String',
  Template = 'Template',
  Boolean = 'Boolean',
  Null = 'Null',
  Undefined = 'Undefined',
  Identifier = 'Identifier',
  Operator = 'Operator',
  Punctuation = 'Punctuation',
  EOF = 'EOF',
}

export interface Token {
  type: TokenType;
  value: unknown;
  raw?: string;
}

export type ASTNode = Record<string, any>;

const exprCache = new Map<string, ASTNode>();
let maxCacheSize = 500;
let cacheHits = 0;
let cacheMisses = 0;

export function clearCache(): void {
  exprCache.clear();
  cacheHits = 0;
  cacheMisses = 0;
}

export function configureCache(opts: { maxSize?: number }): void {
  if (typeof opts?.maxSize === 'number') maxCacheSize = opts.maxSize;
}

export function getCacheSize(): number {
  return exprCache.size;
}

export function getCacheStats() {
  return { size: exprCache.size, hits: cacheHits, misses: cacheMisses };
}

export function sanitizeExpression(expr: string): string {
  return String(expr ?? '').trim();
}

export function lex(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const len = input.length;

  while (i < len) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(input[i + 1] || ''))) {
      let num = '';
      let hasDot = false;
      while (i < len && (/[0-9]/.test(input[i]) || (!hasDot && input[i] === '.'))) {
        if (input[i] === '.') hasDot = true;
        num += input[i++];
      }
      tokens.push({ type: TokenType.Number, value: Number(num), raw: num });
      continue;
    }

    // Strings
    if (ch === "'" || ch === '"') {
      const quote = ch;
      i++;
      let str = '';
      while (i < len && input[i] !== quote) {
        if (input[i] === '\\' && i + 1 < len) {
          i++;
          const esc = input[i];
          if (esc === 'n') str += '\n';
          else if (esc === 't') str += '\t';
          else if (esc === 'r') str += '\r';
          else str += esc;
          i++;
        } else {
          str += input[i++];
        }
      }
      if (input[i] !== quote) throw new SyntaxError('Unterminated string literal');
      i++;
      tokens.push({ type: TokenType.String, value: str });
      continue;
    }

    // Template literals: parse into parts of strings and sub-expression strings
    if (ch === '`') {
      i++;
      const parts: Array<{ kind: 'str' | 'expr'; value: string }> = [];
      let currentStr = '';
      while (i < len && input[i] !== '`') {
        if (input[i] === '\\' && i + 1 < len) {
          i++;
          currentStr += input[i++];
        } else if (input[i] === '$' && input[i + 1] === '{') {
          if (currentStr.length > 0) {
            parts.push({ kind: 'str', value: currentStr });
            currentStr = '';
          }
          i += 2;
          let depth = 1;
          let subExpr = '';
          while (i < len && depth > 0) {
            const c = input[i];
            if (c === "'" || c === '"' || c === '`') {
              const q = c;
              subExpr += input[i++];
              while (i < len && input[i] !== q) {
                if (input[i] === '\\' && i + 1 < len) {
                  subExpr += input[i++] + input[i++];
                } else {
                  if (q === '`' && input[i] === '$' && input[i + 1] === '{') depth++;
                  subExpr += input[i++];
                }
              }
              if (i < len) subExpr += input[i++];
              continue;
            }
            if (c === '{') depth++;
            else if (c === '}') {
              depth--;
              if (depth === 0) {
                i++;
                break;
              }
            }
            subExpr += input[i++];
          }
          if (depth !== 0) throw new SyntaxError('Unterminated template expression');
          parts.push({ kind: 'expr', value: subExpr });
        } else {
          currentStr += input[i++];
        }
      }
      if (input[i] !== '`') throw new SyntaxError('Unterminated template literal');
      i++;
      if (currentStr.length > 0 || parts.length === 0) {
        parts.push({ kind: 'str', value: currentStr });
      }
      tokens.push({ type: TokenType.Template, value: parts });
      continue;
    }

    // Identifiers / Keywords
    if (/[a-zA-Z_$]/.test(ch)) {
      let id = '';
      while (i < len && /[a-zA-Z0-9_$]/.test(input[i])) {
        id += input[i++];
      }
      if (id === 'true') tokens.push({ type: TokenType.Boolean, value: true });
      else if (id === 'false') tokens.push({ type: TokenType.Boolean, value: false });
      else if (id === 'null') tokens.push({ type: TokenType.Null, value: null });
      else if (id === 'undefined') tokens.push({ type: TokenType.Undefined, value: undefined });
      else if (id === 'typeof' || id === 'in') tokens.push({ type: TokenType.Operator, value: id });
      else tokens.push({ type: TokenType.Identifier, value: id });
      continue;
    }

    // Multi-char operators
    const three = input.slice(i, i + 3);
    if (three === '===' || three === '!==' || three === '...') {
      tokens.push({ type: three === '...' ? TokenType.Punctuation : TokenType.Operator, value: three });
      i += 3;
      continue;
    }

    const two = input.slice(i, i + 2);
    if (['=>', '?.', '??', '&&', '||', '==', '!=', '<=', '>='].includes(two)) {
      tokens.push({
        type: two === '?.' ? TokenType.Punctuation : TokenType.Operator,
        value: two,
      });
      i += 2;
      continue;
    }

    // Single-char operators & punctuation
    if ('+-*/%<>!='.includes(ch)) {
      tokens.push({ type: TokenType.Operator, value: ch });
      i++;
      continue;
    }
    if ('()[]{}.?:,'.includes(ch)) {
      tokens.push({ type: TokenType.Punctuation, value: ch });
      i++;
      continue;
    }

    throw new SyntaxError(`Unexpected character "${ch}" at position ${i}`);
  }

  tokens.push({ type: TokenType.EOF, value: '' });
  return tokens;
}

export class Parser {
  private pos = 0;

  constructor(private readonly tokens: Token[]) {}

  private peek(offset = 0): Token {
    return this.tokens[this.pos + offset] || { type: TokenType.EOF, value: '' };
  }

  private next(): Token {
    return this.tokens[this.pos++];
  }

  private match(type: TokenType, value?: unknown): boolean {
    const t = this.peek();
    if (t.type !== type) return false;
    if (value !== undefined && t.value !== value) return false;
    this.pos++;
    return true;
  }

  parse(): ASTNode {
    const node = this.parseExpression();
    if (this.peek().type !== TokenType.EOF) {
      throw new SyntaxError(`Unexpected token "${String(this.peek().value)}"`);
    }
    return node;
  }

  private parseExpression(): ASTNode {
    return this.parseArrowOrTernary();
  }

  private parseArrowOrTernary(): ASTNode {
    // Check single-arg arrow: ident => expr
    if (
      this.peek().type === TokenType.Identifier &&
      this.peek(1).type === TokenType.Operator &&
      this.peek(1).value === '=>'
    ) {
      const param = String(this.next().value);
      this.next(); // =>
      const body = this.parseExpression();
      return { type: 'ArrowFunction', params: [param], body };
    }

    // Check multi/zero-arg arrow: (a, b) => expr
    if (this.peek().type === TokenType.Punctuation && this.peek().value === '(') {
      const savePos = this.pos;
      this.next(); // (
      const params: string[] = [];
      let isParams = true;
      if (!this.match(TokenType.Punctuation, ')')) {
        while (true) {
          if (this.peek().type !== TokenType.Identifier) {
            isParams = false;
            break;
          }
          params.push(String(this.next().value));
          if (this.match(TokenType.Punctuation, ')')) break;
          if (!this.match(TokenType.Punctuation, ',')) {
            isParams = false;
            break;
          }
        }
      }
      if (isParams && this.peek().type === TokenType.Operator && this.peek().value === '=>') {
        this.next(); // =>
        const body = this.parseExpression();
        return { type: 'ArrowFunction', params, body };
      }
      this.pos = savePos;
    }

    const test = this.parseNullish();
    if (this.match(TokenType.Punctuation, '?')) {
      const consequent = this.parseExpression();
      if (!this.match(TokenType.Punctuation, ':')) {
        throw new SyntaxError('Expected ":" in conditional expression');
      }
      const alternate = this.parseExpression();
      return { type: 'Conditional', test, consequent, alternate };
    }
    return test;
  }

  private parseNullish(): ASTNode {
    let left = this.parseOr();
    while (this.match(TokenType.Operator, '??')) {
      const right = this.parseOr();
      left = { type: 'Logical', operator: '??', left, right };
    }
    return left;
  }

  private parseOr(): ASTNode {
    let left = this.parseAnd();
    while (this.match(TokenType.Operator, '||')) {
      const right = this.parseAnd();
      left = { type: 'Logical', operator: '||', left, right };
    }
    return left;
  }

  private parseAnd(): ASTNode {
    let left = this.parseEquality();
    while (this.match(TokenType.Operator, '&&')) {
      const right = this.parseEquality();
      left = { type: 'Logical', operator: '&&', left, right };
    }
    return left;
  }

  private parseEquality(): ASTNode {
    let left = this.parseRelational();
    while (
      this.peek().type === TokenType.Operator &&
      ['==', '!=', '===', '!=='].includes(String(this.peek().value))
    ) {
      const op = String(this.next().value);
      const right = this.parseRelational();
      left = { type: 'Binary', operator: op, left, right };
    }
    return left;
  }

  private parseRelational(): ASTNode {
    let left = this.parseAdditive();
    while (
      this.peek().type === TokenType.Operator &&
      ['<', '<=', '>', '>=', 'in'].includes(String(this.peek().value))
    ) {
      const op = String(this.next().value);
      const right = this.parseAdditive();
      left = { type: 'Binary', operator: op, left, right };
    }
    return left;
  }

  private parseAdditive(): ASTNode {
    let left = this.parseMultiplicative();
    while (
      this.peek().type === TokenType.Operator &&
      (this.peek().value === '+' || this.peek().value === '-')
    ) {
      const op = String(this.next().value);
      const right = this.parseMultiplicative();
      left = { type: 'Binary', operator: op, left, right };
    }
    return left;
  }

  private parseMultiplicative(): ASTNode {
    let left = this.parseUnary();
    while (
      this.peek().type === TokenType.Operator &&
      (this.peek().value === '*' || this.peek().value === '/' || this.peek().value === '%')
    ) {
      const op = String(this.next().value);
      const right = this.parseUnary();
      left = { type: 'Binary', operator: op, left, right };
    }
    return left;
  }

  private parseUnary(): ASTNode {
    if (
      this.peek().type === TokenType.Operator &&
      ['!', '-', '+', 'typeof'].includes(String(this.peek().value))
    ) {
      const op = String(this.next().value);
      const argument = this.parseUnary();
      return { type: 'Unary', operator: op, argument };
    }
    return this.parsePostfix();
  }

  private parsePostfix(): ASTNode {
    let expr = this.parsePrimary();
    while (true) {
      if (this.match(TokenType.Punctuation, '.')) {
        const t = this.next();
        if (t.type !== TokenType.Identifier && t.type !== TokenType.Boolean && t.type !== TokenType.Null && t.type !== TokenType.Undefined && t.type !== TokenType.Operator) {
          throw new SyntaxError('Expected property name after "."');
        }
        expr = { type: 'Member', object: expr, property: String(t.value), computed: false, optional: false };
      } else if (this.match(TokenType.Punctuation, '?.')) {
        if (this.match(TokenType.Punctuation, '[')) {
          const prop = this.parseExpression();
          if (!this.match(TokenType.Punctuation, ']')) throw new SyntaxError('Expected "]"');
          expr = { type: 'Member', object: expr, property: prop, computed: true, optional: true };
        } else if (this.match(TokenType.Punctuation, '(')) {
          const args = this.parseArgs();
          expr = { type: 'Call', callee: expr, args, optional: true };
        } else {
          const t = this.next();
          expr = { type: 'Member', object: expr, property: String(t.value), computed: false, optional: true };
        }
      } else if (this.match(TokenType.Punctuation, '[')) {
        const prop = this.parseExpression();
        if (!this.match(TokenType.Punctuation, ']')) throw new SyntaxError('Expected "]"');
        expr = { type: 'Member', object: expr, property: prop, computed: true, optional: false };
      } else if (this.match(TokenType.Punctuation, '(')) {
        const args = this.parseArgs();
        expr = { type: 'Call', callee: expr, args, optional: false };
      } else {
        break;
      }
    }
    return expr;
  }

  private parseArgs(): ASTNode[] {
    const args: ASTNode[] = [];
    if (!this.match(TokenType.Punctuation, ')')) {
      do {
        if (this.match(TokenType.Punctuation, '...')) {
          args.push({ type: 'Spread', argument: this.parseExpression() });
        } else {
          args.push(this.parseExpression());
        }
      } while (this.match(TokenType.Punctuation, ','));
      if (!this.match(TokenType.Punctuation, ')')) {
        throw new SyntaxError('Expected ")" after arguments');
      }
    }
    return args;
  }

  private parsePrimary(): ASTNode {
    const t = this.peek();

    if (
      t.type === TokenType.Number ||
      t.type === TokenType.String ||
      t.type === TokenType.Boolean ||
      t.type === TokenType.Null ||
      t.type === TokenType.Undefined
    ) {
      this.next();
      return { type: 'Literal', value: t.value };
    }

    if (t.type === TokenType.Template) {
      this.next();
      const rawParts = t.value as Array<{ kind: 'str' | 'expr'; value: string }>;
      const parsedParts = rawParts.map((part) =>
        part.kind === 'str'
          ? { kind: 'str', value: part.value }
          : { kind: 'expr', ast: parseExpr(part.value) },
      );
      return { type: 'TemplateLiteral', parts: parsedParts };
    }

    if (t.type === TokenType.Identifier) {
      this.next();
      const name = String(t.value);
      if (isForbiddenIdentifier(name)) {
        throw new Error(`Forbidden identifier: ${name}`);
      }
      return { type: 'Identifier', name };
    }

    if (this.match(TokenType.Punctuation, '(')) {
      const expr = this.parseExpression();
      if (!this.match(TokenType.Punctuation, ')')) {
        throw new SyntaxError('Expected ")"');
      }
      return expr;
    }

    if (this.match(TokenType.Punctuation, '[')) {
      const elements: ASTNode[] = [];
      if (!this.match(TokenType.Punctuation, ']')) {
        do {
          if (this.peek().type === TokenType.Punctuation && this.peek().value === ']') break;
          if (this.match(TokenType.Punctuation, '...')) {
            elements.push({ type: 'Spread', argument: this.parseExpression() });
          } else {
            elements.push(this.parseExpression());
          }
        } while (this.match(TokenType.Punctuation, ','));
        if (!this.match(TokenType.Punctuation, ']')) {
          throw new SyntaxError('Expected "]"');
        }
      }
      return { type: 'ArrayLiteral', elements };
    }

    if (this.match(TokenType.Punctuation, '{')) {
      const properties: Array<{ key: string; value: ASTNode; spread?: boolean }> = [];
      if (!this.match(TokenType.Punctuation, '}')) {
        do {
          if (this.peek().type === TokenType.Punctuation && this.peek().value === '}') break;
          if (this.match(TokenType.Punctuation, '...')) {
            properties.push({ key: '', value: this.parseExpression(), spread: true });
            continue;
          }
          const keyToken = this.next();
          let key: string;
          if (
            keyToken.type === TokenType.Identifier ||
            keyToken.type === TokenType.String ||
            keyToken.type === TokenType.Number
          ) {
            key = String(keyToken.value);
          } else {
            throw new SyntaxError('Expected property key in object literal');
          }
          if (this.match(TokenType.Punctuation, ':')) {
            const val = this.parseExpression();
            properties.push({ key, value: val });
          } else if (keyToken.type === TokenType.Identifier) {
            properties.push({ key, value: { type: 'Identifier', name: key } });
          } else {
            throw new SyntaxError('Expected ":" in object literal');
          }
        } while (this.match(TokenType.Punctuation, ','));
        if (!this.match(TokenType.Punctuation, '}')) {
          throw new SyntaxError('Expected "}"');
        }
      }
      return { type: 'ObjectLiteral', properties };
    }

    throw new SyntaxError(`Unexpected token "${String(t.value)}"`);
  }
}

function parseExpr(expr: string): ASTNode {
  const key = expr.trim();
  const cached = exprCache.get(key);
  if (cached) {
    cacheHits++;
    return cached;
  }
  cacheMisses++;
  const tokens = lex(key);
  const ast = new Parser(tokens).parse();
  if (exprCache.size < maxCacheSize) {
    exprCache.set(key, ast);
  }
  return ast;
}

const SAFE_GLOBALS: Record<string, unknown> = {
  Math,
  JSON,
  Number,
  String,
  Boolean,
  Array,
  Object,
  Date,
  isNaN,
  isFinite,
  parseInt,
  parseFloat,
  encodeURIComponent,
  decodeURIComponent,
};

function resolveIdentifier(name: string, context: Record<string, any>): any {
  if (isForbiddenIdentifier(name)) {
    throw new Error(`Forbidden identifier: ${name}`);
  }
  if (context && name in context) {
    const val = context[name];
    return val && typeof val === 'object' && typeof val.get === 'function' && typeof val.set === 'function'
      ? val.get()
      : val;
  }
  if (name.startsWith('$') && context && name.slice(1) in context) {
    const val = context[name.slice(1)];
    return val && typeof val === 'object' && typeof val.get === 'function' && typeof val.set === 'function'
      ? val.get()
      : val;
  }
  if (!name.startsWith('$') && context && `$${name}` in context) {
    const val = context[`$${name}`];
    return val && typeof val === 'object' && typeof val.get === 'function' && typeof val.set === 'function'
      ? val.get()
      : val;
  }
  if (name in SAFE_GLOBALS) {
    return SAFE_GLOBALS[name];
  }
  return undefined;
}

function evalNode(node: ASTNode, context: Record<string, any>): any {
  switch (node.type) {
    case 'Literal':
      return node.value;

    case 'Identifier':
      return resolveIdentifier(node.name, context);

    case 'TemplateLiteral': {
      let out = '';
      for (const part of node.parts) {
        if (part.kind === 'str') {
          out += part.value;
        } else {
          const v = evalNode(part.ast, context);
          out += v === undefined ? 'undefined' : v === null ? 'null' : String(v);
        }
      }
      return out;
    }

    case 'ArrayLiteral': {
      const arr: any[] = [];
      for (const el of node.elements) {
        if (el.type === 'Spread') {
          arr.push(...(evalNode(el.argument, context) || []));
        } else {
          arr.push(evalNode(el, context));
        }
      }
      return arr;
    }

    case 'ObjectLiteral': {
      const obj: Record<string, any> = {};
      for (const prop of node.properties) {
        if (prop.spread) {
          Object.assign(obj, evalNode(prop.value, context) || {});
        } else {
          if (FORBIDDEN_PROPERTIES.has(prop.key)) continue;
          obj[prop.key] = evalNode(prop.value, context);
        }
      }
      return obj;
    }

    case 'Unary': {
      const arg = evalNode(node.argument, context);
      switch (node.operator) {
        case '!': return !arg;
        case '-': return -arg;
        case '+': return +arg;
        case 'typeof': return typeof arg;
      }
      return undefined;
    }

    case 'Logical': {
      const left = evalNode(node.left, context);
      if (node.operator === '&&') return left ? evalNode(node.right, context) : left;
      if (node.operator === '||') return left ? left : evalNode(node.right, context);
      if (node.operator === '??') return left !== null && left !== undefined ? left : evalNode(node.right, context);
      return undefined;
    }

    case 'Binary': {
      const left = evalNode(node.left, context);
      const right = evalNode(node.right, context);
      switch (node.operator) {
        case '+': return left + right;
        case '-': return left - right;
        case '*': return left * right;
        case '/': return left / right;
        case '%': return left % right;
        case '<': return left < right;
        case '<=': return left <= right;
        case '>': return left > right;
        case '>=': return left >= right;
        case '==': return left == right;
        case '!=': return left != right;
        case '===': return left === right;
        case '!==': return left !== right;
        case 'in': return right != null && typeof right === 'object' ? left in right : false;
      }
      return undefined;
    }

    case 'Conditional':
      return evalNode(node.test, context)
        ? evalNode(node.consequent, context)
        : evalNode(node.alternate, context);

    case 'Member': {
      const obj = evalNode(node.object, context);
      const propName = node.computed ? evalNode(node.property, context) : node.property;
      if (FORBIDDEN_PROPERTIES.has(String(propName))) {
        throw new Error(`Forbidden property access: ${String(propName)}`);
      }
      if (obj === null || obj === undefined) {
        if (node.optional) return undefined;
        throw new TypeError(`Cannot read properties of ${String(obj)} (reading '${String(propName)}')`);
      }
      return obj[propName];
    }

    case 'Call': {
      let thisArg: any = undefined;
      let fn: any;
      if (node.callee.type === 'Member') {
        thisArg = evalNode(node.callee.object, context);
        const propName = node.callee.computed
          ? evalNode(node.callee.property, context)
          : node.callee.property;
        if (FORBIDDEN_PROPERTIES.has(String(propName))) {
          throw new Error(`Forbidden property access: ${String(propName)}`);
        }
        if (thisArg === null || thisArg === undefined) {
          if (node.callee.optional || node.optional) return undefined;
          throw new TypeError(`Cannot read properties of ${String(thisArg)} (reading '${String(propName)}')`);
        }
        fn = thisArg[propName];
      } else {
        fn = evalNode(node.callee, context);
      }

      if (fn === null || fn === undefined) {
        if (node.optional) return undefined;
        throw new TypeError(`${String(fn)} is not a function`);
      }
      if (typeof fn !== 'function') {
        throw new TypeError('Target is not a function');
      }
      const args: any[] = [];
      for (const a of node.args) {
        if (a.type === 'Spread') {
          args.push(...(evalNode(a.argument, context) || []));
        } else {
          args.push(evalNode(a, context));
        }
      }
      return fn.apply(thisArg, args);
    }

    case 'ArrowFunction': {
      const params: string[] = node.params;
      const bodyAst: ASTNode = node.body;
      return (...callArgs: any[]) => {
        const childCtx = Object.create(context || null);
        for (let idx = 0; idx < params.length; idx++) {
          childCtx[params[idx]] = callArgs[idx];
        }
        return evalNode(bodyAst, childCtx);
      };
    }

    default:
      return undefined;
  }
}

export function createBindingContext(stateObj: Record<string, any> = {}): Record<string, any> {
  const ctx: Record<string, any> = {};
  for (const key of Object.keys(stateObj || {})) {
    const val = stateObj[key];
    const isSig = Boolean(val && typeof val === 'object' && typeof val.get === 'function' && typeof val.set === 'function');
    const propName = key.startsWith('$') ? key : `$${key}`;
    if (isSig) {
      Object.defineProperty(ctx, propName, {
        get: () => val.get(),
        enumerable: true,
        configurable: true,
      });
    } else {
      ctx[propName] = val;
    }
  }
  return ctx;
}

export function compileExpression(expr: string): (ctx?: Record<string, any>) => any {
  const ast = parseExpr(expr);
  return (ctx: Record<string, any> = {}) => evalNode(ast, ctx);
}

export const compile = compileExpression;

export function evaluateExpression(expr: string, context: Record<string, any> = {}): any {
  const trimmed = String(expr ?? '').trim();
  if (!trimmed) return undefined;
  const ast = parseExpr(trimmed);
  return evalNode(ast, context);
}

export const evaluate = evaluateExpression;

export function validate(expr: string): { valid: boolean; error?: string } {
  try {
    parseExpr(expr);
    return { valid: true };
  } catch (err: any) {
    return { valid: false, error: err?.message || 'Invalid expression' };
  }
}

export default {
  evaluateExpression,
  evaluate,
  compileExpression,
  compile,
  createBindingContext,
  lex,
  Parser,
  validate,
  clearCache,
  configureCache,
  getCacheSize,
  getCacheStats,
  sanitizeExpression,
  isForbiddenIdentifier,
  FORBIDDEN_IDENTIFIERS,
  FORBIDDEN_PROPERTIES,
  TokenType,
};
