# @zenith/dependency-graph

استخراج‌گر گراف وابستگی — عبارت‌های قالب را با `@zenith/expressions` به AST تبدیل می‌کند و signal‌های `$...` مصرفی را بیرون می‌کشد (فاز ۱۲).

- خروجی برای هر وابستگی: `{ signal, path, computed }`.
- مبنای بهینه‌سازی مسیرهای به‌روزرسانی، devtools، visualization و `@zenith/compiler`.
- بدون حالت سراسری و بدون DOM؛ هر تابع pure است.

## نصب و ورود

```bash
npm install @zenith/dependency-graph
```

```ts
import {
  extractDependencies,
  extractAllDependencies,
  buildDependencyGraph,
  hasOverlap,
  type Dependency,
} from '@zenith/dependency-graph';
```

## شروع سریع

```ts test
import {
  extractDependencies,
  extractAllDependencies,
  buildDependencyGraph,
  hasOverlap,
  type Dependency,
} from '@zenith/dependency-graph';

const deps: Dependency[] = extractDependencies('$user.name + "!" + $count');
// [{ signal: 'user', path: ['name'], computed: false },
//  { signal: 'count', path: [], computed: false }]

const all = extractAllDependencies(['$user.name', '$user.email', '$count * 2']);
// وابستگی‌های یکتای هر سه عبارت
const graph = buildDependencyGraph({ 'el-1': '$count * 2', 'el-2': '$user.name' });
// { 'el-1': [{ signal: 'count', path: [], computed: false }], ... }
const shared = hasOverlap(graph['el-1']!, deps); // true (روی count)
export const ok = deps.length === 2 && all.length === 3 && shared;
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `extractDependencies` | `(expr: string) => Dependency[]` | وابستگی‌های یک expression؛ در خطای parse آرایهٔ خالی `[]` برمی‌گردد |
| `extractAllDependencies` | `(expressions: string[]) => Dependency[]` | وابستگی‌های یکتای چند expression (بر اساس `signal.path`) |
| `buildDependencyGraph` | `(expressions: Record<string, string>) => Record<string, Dependency[]>` | نگاشت نام → expression به نگاشت نام → وابستگی‌ها |
| `hasOverlap` | `(deps1: Dependency[], deps2: Dependency[]) => boolean` | آیا دو مجموعه حداقل یک وابستگی مشترک (همان `signal` و `path`) دارند |
| `Dependency` | `interface` | `{ signal: string; path: string[]; computed: boolean }` |

### `Dependency`

| فیلد | نوع | توضیح |
|---|---|---|
| `signal` | `string` | نام signal در state بدون `$` |
| `path` | `string[]` | مسیر پراپرتی‌ها **بدون** نام root؛ `$user.name` ⇒ `['name']`، `$items[0].name` ⇒ `['0', 'name']`، `$a.b.c` ⇒ `['b', 'c']` |
| `computed` | `boolean` | آیا دسترسی با bracket notation بوده است (`$a[b]`) |

- در bracket پویا (`$a[b]` که `b` literal نیست) به‌جای مقدار property، `'*'` در `path` قرار می‌گیرد و خود `b` (در صورت داشتن `$`) به‌عنوان وابستگی جدا استخراج می‌شود.
- همهٔ اشکال AST پیمایش می‌شوند: `CallExpression`، `BinaryExpression`، `LogicalExpression`، `UnaryExpression`، `ConditionalExpression` و `ObjectExpression`.
- کلید یکتایی وابستگی‌ها `signal + '.' + path.join('.')` است؛ بنابراین `$user` و `$user.name` دو وابستگی جدا هستند.

## مستندات مرتبط

- [ARCHITECTURE.md §۲](../../ARCHITECTURE.md)
- [README ریشه](../../README.md)

## مجوز

MIT
