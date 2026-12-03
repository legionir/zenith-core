# @zenith/dependency-graph

استخراجگر گراف وابستگی (فاز ۱۲) — عبارت‌های قالب را parse می‌کند و signal‌های مصرفی هر directive/effect را بیرون می‌کشد؛ برای بهینه‌سازی، devtools و `@zenith/compiler` استفاده می‌شود.

## نصب

```bash
npm install @zenith/dependency-graph
```

## استفاده

```typescript
import { extractDependencies, buildDependencyGraph } from '@zenith/dependency-graph';

const deps = extractDependencies('$user.name + "!"');
// [{ signal: 'user', path: ['name'], computed: false }]
const graph = buildDependencyGraph({ 'el-1': '$count * 2' });
// { 'el-1': [{ signal: 'count', path: [], computed: false }] }
```

## گزینه‌ها

این پکیج آبجکت گزینه ندارد؛ توابع آرگومان مستقیم می‌گیرند:

| تابع | آرگومان | توضیح |
|---|---|---|
| `extractDependencies(expr)` | `expr: string` | رشتهٔ expression (مثل `'$user.name + $count'`)؛ در خطای parse آرایهٔ خالی برمی‌گردد |
| `buildDependencyGraph(expressions)` | `Record<string, string>` | نگاشت نام → expression؛ برای هر نام وابستگی‌هایش را برمی‌گرداند |

## مستندات مرتبط

- [ARCHITECTURE.md §۲](../../ARCHITECTURE.md)
- [README ریشه](../../README.md)

## مجوز

MIT
