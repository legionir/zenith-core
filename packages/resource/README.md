# @zenith/resource

دریافت دادهٔ اعلانی (فاز ۳) — شبیه TanStack Query ولی HTML-first: dedup درخواست‌های هم‌زمان، cache با عمر (stale time)، retry و به‌روزرسانی optimistic، متصل به signalهای `@zenith/state`.

## نصب و ورود

```bash
npm install @zenith/resource
```

```ts
import {
  Resource, createResource,
  registerResource, getResource, hasResource, listResources,
  unregisterResource, clearResources, resetResourceRegistry,
  invalidateAllResources, invalidate,
  processResource,
  type ResourceState, type ResourceConfig, type CrudResult, type CrudOperation,
  type ResourceBindContext,
} from '@zenith/resource';
```

## شروع سریع

```ts test
import {
  createResource,
  getResource,
  hasResource,
  listResources,
  registerResource,
  unregisterResource,
  invalidate,
  invalidateAllResources,
  processResource,
  type ResourceState,
} from '@zenith/resource';

interface User {
  id: string;
  name: string;
}

const users = createResource<User>('users', {
  url: '/api/users',
  staleTime: 30_000,
  retryCount: 2,
  retryDelay: 500,
  optimistic: true,
  headers: { Accept: 'application/json' },
  credentials: 'same-origin',
  swCacheName: 'users-cache',
});

await users.list(); // fetch اولیه (درخواست‌های هم‌زمان dedup می‌شوند)
await users.read('u1');
await users.create({ name: 'Ada' });
await users.update('u1', { name: 'Ada L.' });
await users.delete('u1');

await users.createOptimistic({ name: 'Grace' });
await users.updateOptimistic('u1', { name: 'Grace H.' });
await users.deleteOptimistic('u1');

const snapshot: ResourceState<User> = users.signal.get();
const current: User | null = users.data;
const loading: boolean = users.loading;
const error: string | null = users.error;

users.setData((old) => old);
users.invalidate();

users.startAutoRefresh(10_000);
users.stopAutoRefresh();

const domCleanup = () => undefined;
const release = users.registerDOMCleanup(domCleanup);
release();
users.unregisterDOMCleanup(domCleanup);

invalidate('users');
invalidate(['users', '/api']);
invalidateAllResources();

const found = getResource<User>('users');
const exists = hasResource('users');
const names = listResources();
const unregisterCopy = registerResource('users-copy', users);
unregisterCopy();

// اتصال دایرکتیو (شکل ترجیحی با BindContext ساختاری):
const el = document.createElement('div');
const cleanup = processResource(el, {
  expr: "'/api/items'",
  context: {},
  state: {},
  processChildren: () => () => undefined,
  disposes: { add: () => undefined },
});
cleanup();

users.reset();
users.dispose();

export const summary = { snapshot, current, loading, error, found, exists, names };
```

## گزینه‌ها (`ResourceConfig — createResource(name, config)`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `url` | `string` | — (اجباری) | URL پایه (مثل `'/api/users'`) |
| `staleTime` | `number` | `60000` (ms) | مدت stale شدن داده (۱ دقیقه) |
| `retryCount` | `number` | `3` | تعداد تلاش مجدد در صورت خطا |
| `retryDelay` | `number` | `1000` (ms) | فاصلهٔ بین تلاش‌های مجدد |
| `optimistic` | `boolean` | `true` | به‌روزرسانی optimistic فعال باشد |
| `headers` | `Record<string, string>` | `{}` | هدرهای اضافی |
| `credentials` | `RequestCredentials` | `'same-origin'` | ارسال credentials |
| `swCacheName` | `string` | `''` | نام cache در Service Worker (اختیاری، v0.4.0)؛ **فقط documentation-level** — خود Resource از آن استفاده نمی‌کند و باید SW با `urlPattern` و `cacheName` هم‌نام پیکربندی شود |

## API — کلاس `Resource<T>`

| عضو | امضا | توضیح |
|---|---|---|
| `signal` | `readonly Signal<ResourceState<T>>` | سیگنال وضعیت؛ `ResourceState<T> = { data, loading, error, lastUpdated, isStale }` |
| `data` | `readonly T \| null` | دادهٔ فعلی |
| `loading` | `readonly boolean` | در حال بارگذاری؟ |
| `error` | `readonly string \| null` | پیام خطا |
| `list` | `(force = false) => Promise<CrudResult<T>>` | `GET` روی `url` (درخواست‌های هم‌زمان dedup می‌شوند) |
| `read` | `(id: string \| number, force = false) => Promise<CrudResult<T>>` | `GET` روی `url/:id` |
| `create` | `(body: unknown) => Promise<CrudResult<T>>` | `POST` روی `url` |
| `update` | `(id, body: unknown) => Promise<CrudResult<T>>` | `PUT/PATCH` روی `url/:id` |
| `delete` | `(id: string \| number) => Promise<CrudResult<T>>` | `DELETE` روی `url/:id` |
| `createOptimistic` | `(body: Record<string, unknown>) => Promise<CrudResult<T>>` | ایجاد optimistic با rollback در صورت خطا |
| `updateOptimistic` | `(id, body: Record<string, unknown>) => Promise<CrudResult<T>>` | به‌روزرسانی optimistic با rollback |
| `deleteOptimistic` | `(id: string \| number) => Promise<CrudResult<T>>` | حذف optimistic با rollback |
| `invalidate` | `() => void` | علامت‌گذاری stale و اجبار به refresh بعدی |
| `setData` | `(updater: (old: T \| null) => T \| null) => void` | تغییر دستی داده (خروجی updater `T \| null` است) |
| `startAutoRefresh` | `(intervalMs?: number) => void` | شروع refresh دوره‌ای |
| `stopAutoRefresh` | `() => void` | توقف refresh دوره‌ای |
| `enqueueMutation` | `(op, rollback?) => void` | افزودن mutation به صف ترتیبی (جلوگیری از race) |
| `registerDOMCleanup` | `(cb: () => void) => () => void` | ثبت cleanup وابسته به DOM با توکن آزادسازی مستقل |
| `unregisterDOMCleanup` | `(cb: () => void) => void` | حذف یک cleanup ثبت‌شده |
| `dispose` | `() => void` | توقف auto-refresh، abort درخواست‌های جاری و حذف از رجیستری؛ idempotent (`Disposable`) |
| `reset` | `() => void` | reset وضعیت و نسل‌های لغو؛ می‌تواند Resource disposeشده را با Signal تازه احیا کند |
| `destroy` | `() => void` | نام مستعار منسوخ `dispose` (`ZEN-DEPR-023`) |

`CrudResult<T> = { success: boolean; data?: T; error?: string }` و `CrudOperation = 'list' | 'create' | 'read' | 'update' | 'delete'`.

## API — رجیستری

| نماد | امضا | توضیح |
|---|---|---|
| `createResource` | `<T>(name: string, config: ResourceConfig) => Resource<T>` | ساخت Resource، ثبت در رجیستری و اتصال عمر آن به teardown رجیستری |
| `registerResource` | `<T>(name: string, resource: Resource<T>) => Cleanup` | ثبت مستقیم Resource موجود (`#118`)؛ Cleanup idempotent |
| `getResource` | `<T>(name: string) => Resource<T> \| undefined` | دریافت با نام |
| `hasResource` | `(name: string) => boolean` | وجود؟ |
| `listResources` | `() => string[]` | نام همهٔ Resourceها |
| `unregisterResource` | `(name: string) => boolean` | حذف از رجیستری (عمر Resource را آزاد می‌کند) |
| `clearResources` | `() => void` | پاک‌سازی رجیستری |
| `resetResourceRegistry` | `() => void` | reset کامل (در `Zen.stop` صدا زده می‌شود) |
| `invalidateAllResources` | `() => void` | invalidate همهٔ Resourceها (مثلاً بعد از login/logout) |
| `invalidate` | `(tags?: string \| string[]) => void` | invalidate بر اساس نام/زیررشتهٔ نام (`#130`)؛ بدون آرگومان ⇒ همه |

## دایرکتیو `zen-resource`

```ts
processResource(el: HTMLElement, ctx: ResourceBindContext): Cleanup;
```

`ResourceBindContext` زیرمجموعهٔ ساختاری `BindContext` در Core است (بدون وابستگی لایهٔ پایین به Core):

```ts
interface ResourceBindContext {
  expr: string;
  context: Record<string, unknown>;
  state?: Record<string, unknown>;
  processChildren(node: HTMLElement, extraContext?: Record<string, unknown>): Cleanup | void;
  disposes: { add(cleanup: Cleanup): void; isDisposed?(): boolean };
}
```

- شکل positional قدیمی `processResource(el, expr, context, processChildren, disposes)` منسوخ است.
- اگر ارزیابی expression شکست بخورد یا به رشتهٔ غیرخالی نرسد، خطای `ZEN-1001` فقط log می‌شود (throw نمی‌شود تا walker نشکند) و Cleanup خالی برمی‌گردد.
- Resource ساخته‌شده به نام سیگنال `$${zen-state || 'data'}` در context فرزندان در دسترس است؛ فرزندان با context پروتوتایپی bind می‌شوند و cleanup همهٔ آن‌ها مدیریت می‌شود.
- Cleanup برگشتی idempotent است و در `disposes` هم ثبت می‌شود (سازگاری با نسخه‌های قبل).

در قالب با دایرکتیو `zen-resource` / `@zenith/data` (`zen-fetch`) و کامپوننت‌های `@zenith/stateful` (`zen-resource-view`) مصرف می‌شود.

> یادآوری: `zen-resource` به‌طور خودکار در runtime walker dispatch نمی‌شود؛ در اپ باید با `registerLazyDirective({ name: 'resource', match: { attribute: 'zen-resource' }, load: () => import('@zenith/resource'), processExport: 'processResource' })` وصل شود.

## قراردادهای در دست اجرا

- پاسخ بدون نوع، `unknown` است. برای مشخص‌کردن قرارداد payload از `Resource<T>`/`getResource<T>()` استفاده کنید؛ همهٔ افعال CRUD همچنان `CrudResult<T>` برمی‌گردانند و پاسخ list به‌طور خودکار `T[]` تفسیر نمی‌شود.
- `setData` مقدار `T | null` برمی‌گرداند و patchهای optimistic فقط record می‌پذیرند. body درخواست یک بار سریال می‌شود؛ JSON نامعتبر/حلقه‌دار پیش از transport به شکست منتهی می‌شود.
- rollbackهای صف از یک عمر dispose/resetشده نمی‌توانند عمر جدید را تغییر دهند. پس از احیای Resource با `reset()`، مشترکین باید به Signal جدید subscribe کنند.
- ثبت‌های cleanup DOM توکن آزادسازی مستقل دارند (حتی برای استفادهٔ مکرر از یک callback)؛ disposal همهٔ مسیرهای آزادسازی را اجرا می‌کند حتی اگر callback خطا بدهد.

## Lifecycle (cleanup protocol — #116 / DEC-032)

`Resource` پیاده‌سازی `Disposable` (`@zenith/shared`) است: `dispose()` تایمر auto-refresh را متوقف، درخواست‌های در جریان را abort و نمونه را از رجیستری سراسری حذف می‌کند؛ idempotent است. `destroy()` نام مستعار منسوخ است (یک بار با `ZEN-DEPR-023` هشدار می‌دهد؛ حذف در 2.0 طبق DEC-026). دایرکتیو `zen-resource` (`processResource`) یک `Cleanup` idempotent برمی‌گرداند.

## مستندات مرتبط

- [`@zenith/state`](../state/README.md)، [`@zenith/stateful`](../stateful/README.md) — `zen-resource-view`
- [`@zenith/service-worker`](../service-worker/README.md) — پیکربندی `swCacheName`
- [`@zenith/data`](../data/README.md) / [`@zenith/http`](../http/README.md) — لایه‌های داده و HTTP
- [ARCHITECTURE.md §۴](../../ARCHITECTURE.md)
- [README ریشه](../../README.md)

## مجوز

MIT
