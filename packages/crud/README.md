# @zenith/crud

اکشن‌های آمادهٔ CRUD (فاز ۳) — create/read/update/delete روی `@zenith/resource` با رجیستری در `@zenith/actions`.

## نصب

```bash
npm install @zenith/crud
```

## استفاده

```typescript
import { registerCrudActions, getResource } from '@zenith/crud';

registerCrudActions(); // اکشن‌ها را با نام‌های crud-* ثبت می‌کند
const users = getResource('users');
```

در قالب، دکمه‌ها با `zen-action="crud-create"` و جدول با `@zenith/data-table` ترکیب می‌شود. برای دید کلیدواژه‌های سطح‌بالاتر `@zenith/stateful` را ببینید.

## گزینه‌ها (CrudEngineConfig — `new CrudEngine(config, host)`)

| گزینه | پیش‌فرض | توضیح |
|---|---|---|
| `resource` | — (اجباری) | نام Resource ثبت‌شده با `createResource` |
| `columns` | — (اجباری) | ستون‌ها: `{ field, label?, sortable? }` |
| `searchFields` | همهٔ فیلدهای `columns` | فیلدهای قابل‌جستجو |
| `filters` | — | فیلترها: `{ field, label?, options: [{ value, label }] }` |
| `pageSize` | `10` | اندازهٔ صفحه |
| `searchable` | `true` | نمایش search box |
| `rowActions` | — | اکشن‌های هر ردیف: `{ name, label, action, permission?, confirm?, danger? }` |
| `tableActions` | — | اکشن‌های سطح جدول: `{ name, label, action, permission? }` |
| `permission` | — | مجوز لازم برای دیدن جدول |
| `autoFetch` | `false` | واکشی خودکار داده در رندر اولیه (#15) |
| `maxRetries` | `3` (سقف `10`) | سقف تلاش مجدد در خطای شبکه (#15) |

## مستندات مرتبط

- [ARCHITECTURE.md §۴](../../ARCHITECTURE.md)
- [README ریشه](../../README.md)

## مجوز

MIT

## Lifecycle (cleanup protocol — #116 / DEC-032)

`CrudEngine` implements `Disposable` (`@zenith/shared`): `dispose()` tears down
its resource effects and dynamic actions; idempotent. `destroy()` is a
deprecated alias (warns once with **ZEN-DEPR-021**, removed in 2.0 per DEC-026).
