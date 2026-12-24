# @zenith/expressions

موتور Expression امن برای قالب‌ها — Lexer، Parser، Evaluator و کش LRU، همراه با اعتبارسنجی AST، بررسی نوع و محدودسازی دسترسی به property/identifierهای خطرناک. لایهٔ L1، ESM.

## ویژگی‌ها

- **امنیت پیش‌فرض:** مسدودسازی `constructor`، `__proto__`، `prototype`، `caller`، `callee`، `arguments` و ... و شناسه‌های `eval`، `Function`، `window`، `process`، `require` و ...
- **پاک‌سازی:** `sanitizeExpression` الگوهای arrow بلافاصله‌اجرا و `constructor(` را پیش از parse حذف می‌کند.
- **کش LRU** با سقف پیش‌فرض ۵۰۰ ورودی؛ خطاهای parse/validation کش نمی‌شوند؛ قابل تنظیم و قابل آمارگیری (`getCacheStats`).
- **دو سطح API:** `evaluateExpression(expr, ctx)` برای سادگی و `compileExpression(expr)` برای hot pathها (بدون overhead جستجوی کش در هر فراخوانی).
- **AST و اعتبارسنجی:** `compile` قبل از کش `validateAst` و `sanitizeExpression` را اجرا می‌کند؛ خطای lexer/parser `ZenithError` با کد `ZEN-004` و موقعیت است و خطای امنیتی evaluator `ZEN-002`.
- **بررسی نوع سبک:** `inferType`، `isAssignableTo`، `validateType`، `createTypeContext`، `assertType`، `TypeGuards`.
- **Context اتصال تنبل:** `createBindingContext(state, locals?)` یک Proxy فقط‌خواندنی می‌سازد که signalها را unwrap می‌کند و هر دو شکل `name` و `$name` را یکسان می‌بیند.

## نصب و ورود

```bash
npm install @zenith/expressions
```

```ts
import {
  createBindingContext,
  evaluateExpression,
  compileExpression,
  compile,
  evaluate,
  clearCache,
  clearExpressionCache,
  getCacheSize,
  configureCache,
  getCacheStats,
  validateAst,
  validate,
  FORBIDDEN_PROPERTIES,
  FORBIDDEN_IDENTIFIERS,
  isForbiddenIdentifier,
  sanitizeExpression,
  inferType,
  isAssignableTo,
  validateType,
  createTypeContext,
  assertType,
  TypeGuards,
  type ASTNode,
  type ExpressionType,
  type TypeCheckResult,
  type TypeContext,
} from '@zenith/expressions';
```

زیرمسیر `@zenith/expressions/internal` برای استفادهٔ پیشرفتهٔ داخلی فریم‌ورک صادر می‌شود.

## شروع سریع

```ts test
import {
  createBindingContext,
  evaluateExpression,
  compileExpression,
  compile,
  evaluate,
  clearCache,
  clearExpressionCache,
  getCacheSize,
  configureCache,
  getCacheStats,
  validateAst,
  validate,
  FORBIDDEN_PROPERTIES,
  FORBIDDEN_IDENTIFIERS,
  isForbiddenIdentifier,
  sanitizeExpression,
  inferType,
  isAssignableTo,
  validateType,
  createTypeContext,
  assertType,
  TypeGuards,
  type ASTNode,
  type ExpressionType,
  type TypeCheckResult,
  type TypeContext,
} from '@zenith/expressions';
import { signal } from '@zenith/state';

// ارزیابی ساده:
const adult: unknown = evaluateExpression('$user.age > 18', { $user: { age: 25 } });

// کامپایل یک‌بار و ارزیابی مکرر:
const check = compileExpression('$user.age > 18');
const yes: unknown = check({ $user: { age: 25 } });
const no: unknown = check({ $user: { age: 15 } });

// AST سطح پایین:
const ast: ASTNode = compile('$user.name');
const name: unknown = evaluate(ast, { $user: { name: 'Ada' } });

// Context اتصال با signalها (get نام signal را unwrap می‌کند):
const count = signal(3);
const ctx = createBindingContext({ count }, { local: 'x' });
const next: unknown = evaluateExpression('$count + 1', ctx);
const localVal: unknown = evaluateExpression('local', ctx);

// اعتبارسنجی و پاک‌سازی (validateAst در صورت نامعتبر بودن throw می‌کند):
validateAst(ast);
const safe: string = sanitizeExpression('$x.constructor(1)');
const blocked: boolean = isForbiddenIdentifier('window');

// کش:
configureCache({ maxSize: 200 });
const size: number = getCacheSize();
const stats: { size: number; maxSize: number; hits: number; misses: number; hitRatio: number } = getCacheStats();
clearCache();
clearExpressionCache();

// بررسی نوع:
const t: ExpressionType = inferType([1, 2]);
const assignable: boolean = isAssignableTo('hi', 'string');
const checkResult: TypeCheckResult = validateType(42, 'number', 'age');
const typeCtx: TypeContext = createTypeContext({ user: 'object' });
const isStr: boolean = TypeGuards.isString('a');
if (TypeGuards.isNumber(next)) {
  const total: number = next + 1;
  void total;
}
export const summary = {
  adult,
  yes,
  no,
  name,
  localVal,
  safe,
  blocked,
  size,
  stats,
  t,
  assignable,
  checkResult,
  typeCtx,
  isStr,
  forbiddenProps: FORBIDDEN_PROPERTIES,
  forbiddenIds: FORBIDDEN_IDENTIFIERS,
};
```

## API

### ارزیابی

| نماد | امضا | توضیح |
|---|---|---|
| `evaluateExpression` | `(expr: string, context: object) => unknown` | compile (parse + validate + cache) سپس evaluate؛ ساده‌ترین مسیر |
| `compileExpression` | `(expr: string) => (context: object) => unknown` | یک‌بار compile و برگرداندن closure آماده؛ در hot pathها صفر عملیات Map دارد |
| `compile` | `(expr: string) => ASTNode` | parse با کش LRU؛ قبل از کش `sanitizeExpression` و `validateAst` اجرا می‌شوند |
| `evaluate` | `(ast: ASTNode, context: object) => unknown` | ارزیابی AST از پیش ساخته‌شده روی Context |

خطاهای lexer/parser به‌صورت `ZenithError` با کد `ZEN-004` و موقعیت پرتاب می‌شوند؛ خطاهای امنیتی evaluator کد `ZEN-002` دارند. خطاها کش نمی‌شوند.

### `createBindingContext(state, locals?)`

```ts
createBindingContext(state: Record<string, unknown>, locals: Record<string, unknown> = {}): Record<string, unknown>
```

Proxy تنبل/فقط‌خواندنی می‌سازد که:
- `name` و `$name` یکسان‌اند، مگر کلید `$name` صریحاً در `state`/`locals` وجود داشته باشد.
- مقدارهایی که متد `get()` دارند (signalها) خوانده و unwrap می‌شوند.
- ترکیب `locals` روی `state` اولویت دارد.

### کش

| نماد | امضا | توضیح |
|---|---|---|
| `configureCache` | `(options: { maxSize?: number }) => void` | تغییر سقف LRU |
| `getCacheSize` | `() => number` | تعداد ورودی‌های فعلی |
| `getCacheStats` | `() => { size; maxSize; hits; misses; hitRatio }` | آمار کش |
| `clearCache` / `clearExpressionCache` | `() => void` | پاک‌سازی کامل کش (نام دوم alias است) |

پیش‌فرض `maxSize = 500`.

### اعتبارسنجی و امنیت

| نماد | امضا | توضیح |
|---|---|---|
| `validateAst` | `(ast: ASTNode) => void` | اعتبارسنجی ساختاری/امنیتی AST؛ در صورت نامعتبر بودن throw می‌کند |
| `validate` | `(ast: ASTNode) => void` | **منسوخ** (`ZEN-DEPR-049`) — به‌جای آن `validateAst` |
| `sanitizeExpression` | `(expr: string) => string` | حذف الگوهای arrow بلافاصله‌اجرا و `constructor(` |
| `isForbiddenIdentifier` | `(name: string) => boolean` | آیا شناسه در فهرست ممنوعه است |
| `FORBIDDEN_PROPERTIES` | `readonly string[]` | `constructor`, `__proto__`, `prototype`, `__defineGetter__`, `__defineSetter__`, `__lookupGetter__`, `__lookupSetter__`, `caller`, `callee`, `arguments` |
| `FORBIDDEN_IDENTIFIERS` | `readonly string[]` | `eval`, `Function`, `Proxy`, `Reflect`, `window`, `document`, `globalThis`, `global`, `process`, `require`, `module`, `exports` |

### بررسی نوع

| نماد | امضا | توضیح |
|---|---|---|
| `inferType` | `(value: unknown) => ExpressionType` | `'string' \| 'number' \| 'boolean' \| 'null' \| 'undefined' \| 'object' \| 'array' \| 'function' \| 'unknown'` |
| `isAssignableTo` | `(value: unknown, expected: ExpressionType) => boolean` | `array` به `object` قابل انتساب است؛ `expected === 'unknown'` همیشه true؛ `null`/`undefined` همیشه true |
| `validateType` | `(value: unknown, expected: ExpressionType, expression: string) => TypeCheckResult` | `{ type, valid, errors, warnings }` |
| `createTypeContext` | `(variables?: Record<string, ExpressionType>) => TypeContext` | Context نوع متغیرها (`{ variables }`) |
| `assertType` | `<T>(value: unknown, guard: (v: unknown) => v is T) => assertion` | assertion type guard |
| `TypeGuards` | `{ isString, isNumber, isBoolean, isObject, isArray, isFunction }` | مجموعهٔ guardهای آماده |

## خطاها

| کد | معنا |
|---|---|
| `ZEN-002` | دسترسی امنیتی ممنوع (property/identifier ممنوعه) در evaluator |
| `ZEN-004` | خطای Lexer/Parser (Expression نامعتبر یا ناقص) با موقعیت |
| `ZEN-DEPR-049` | هشدار منسوخ‌بودن `validate` |

## مستندات مرتبط

- [`@zenith/errors`](../errors/README.md) — `ZenithError` و کدهای `ZEN-0xx`
- [`@zenith/compiler`](../compiler/README.md) — کامپایل قالب‌ها با همین موتور
- [`@zenith/state`](../state/README.md) — signalهایی که `createBindingContext` unwrap می‌کند
- [`@zenith/runtime-core`](../runtime-core/README.md) — مصرف در پردازشگر دایرکتیوها
- [README ریشه](../../README.md)

## مجوز

MIT
