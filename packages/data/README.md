# @zenith/data

لایهٔ دادهٔ واکنشی — `zen-fetch`، کش fetch با TTL/stale-while-revalidate، mutationها و infinite query. لایهٔ L2، ESM.

## ویژگی‌ها

- **`zen-fetch`:** واکشی اعلانی با state واکنشی (`loading`/`error`/`data`)، پارامترهای query، body و TTL کش به‌صورت attribute.
- **کش fetch:** `processFetchWithCache` با stale-while-revalidate، tagگذاری (`setCachedData(url, data, { tags })`) و نامعتبرسازی هدفمند (`invalidateFetchCache(tags)` + hookها).
- **Race-safe:** هر fetch شناسه دارد و پاسخ‌های قدیمی‌تر کنار گذاشته می‌شوند؛ `AbortController` در cleanup لغو می‌شود.
- **Mutation کنترلر:** `createMutation({ fn, onSuccess, onError, onSettled })` با signalهای `data`/`error`/`loading` و `mutate`/`reset`.
- **Infinite query:** `createInfiniteQuery({ key, fn, initialPageParam, getNextPageParam })` با `pages`، `hasNextPage`، `fetchNextPage`.
- **پیش‌فرض‌های منجمد:** `DEFAULTS = { retryCount: 0, retryDelay: 1000, initialPage: 1, pageSize: 20 }`.
- **سازگاری با شکل‌های قدیمی:** overloadهای positional با هشدار `ZEN-DEPR-035/036/046/066/072/073`.

## نصب و ورود

```bash
npm install @zenith/data
```

```ts
import {
  processFetch,
  processFetchWithCache,
  getCachedData,
  setCachedData,
  clearFetchCache,
  invalidateFetchCache,
  invalidate,
  registerInvalidateHook,
  createMutation,
  createInfiniteQuery,
  DEFAULTS,
  type FetchCacheReadOptions,
  type FetchCacheWriteOptions,
  type ProcessFetchWithCacheOptions,
  type FetchState,
  type MutationOptions,
  type LegacyMutationCallbacks,
  type MutationController,
  type InfiniteQueryOptions,
  type LegacyInfiniteQueryRest,
  type InfiniteQueryController,
} from '@zenith/data';
```

## شروع سریع

```ts test
import {
  processFetch,
  processFetchWithCache,
  getCachedData,
  setCachedData,
  clearFetchCache,
  invalidateFetchCache,
  registerInvalidateHook,
  createMutation,
  createInfiniteQuery,
  DEFAULTS,
  type FetchCacheReadOptions,
  type FetchCacheWriteOptions,
  type ProcessFetchWithCacheOptions,
  type FetchState,
  type MutationOptions,
  type MutationController,
  type InfiniteQueryOptions,
  type InfiniteQueryController,
} from '@zenith/data';
import { signal } from '@zenith/state';
import type { Cleanup } from '@zenith/shared';

// دایرکتیو zen-fetch (مستقیماً از پردازشگر runtime):
const el = document.createElement('div');
el.setAttribute('zen-state', 'users');
el.setAttribute('zen-fetch-method', 'GET');
el.setAttribute('zen-fetch-cache', '30000');
const status = signal<FetchState<unknown>>({ loading: false, error: null, data: null });
const ctx: Record<string, unknown> = { $users: status, users: status };
const cleanup: Cleanup = processFetch(
  el,
  '/api/users',
  ctx,
  () => undefined,
  [] as Cleanup[],
);
cleanup();

// کش دستی:
const writeOptions: FetchCacheWriteOptions = { tags: ['users'] };
setCachedData('/api/users', [{ id: 1 }], writeOptions);
const readOptions: FetchCacheReadOptions = { ttl: 60_000 };
const cached: unknown | null = getCachedData('/api/users', readOptions);
const fetchOptions: ProcessFetchWithCacheOptions = { ttl: 30_000 };
const fresh: unknown = await processFetchWithCache('/api/users', fetchOptions);

// نامعتبرسازی:
const releaseHook = registerInvalidateHook((tags) => { void tags; });
invalidateFetchCache('users');
releaseHook();
invalidateFetchCache();
clearFetchCache();

// Mutation:
const mutationOptions: MutationOptions<{ id: string }, { name: string }> = {
  fn: async (variables) => ({ id: '1', name: variables.name }),
  onSuccess: (data, variables) => { void data; void variables; },
  onError: (error, variables) => { void error; void variables; },
  onSettled: (data, error, variables) => { void data; void error; void variables; },
};
const mutation: MutationController<{ id: string }, { name: string }> = createMutation(mutationOptions);
const saving: boolean = mutation.loading.get();
const saved = await mutation.mutate({ name: 'Ada' });
mutation.reset();

// Infinite query:
const infiniteOptions: InfiniteQueryOptions<{ items: string[] }, number> = {
  key: 'items',
  fn: async (pageParam) => ({ items: [`page-${String(pageParam)}`] }),
  initialPageParam: 0,
  getNextPageParam: (_lastPage, allPages) => (allPages.length < 2 ? allPages.length : undefined),
};
const query: InfiniteQueryController<{ items: string[] }> = createInfiniteQuery(infiniteOptions);
const firstPage = await query.fetchNextPage();
const hasMore: boolean = query.hasNextPage.get();
const loadedPages = query.pages.get();
query.reset();

export const summary = {
  cached,
  fresh,
  saving,
  saved,
  firstPage,
  hasMore,
  loadedPages,
  defaults: DEFAULTS,
};
```

## `zen-fetch` — `processFetch`

```ts
processFetch(
  el: HTMLElement,
  expr: string,
  context: Record<string, unknown>,
  processChildren: (el: HTMLElement, context: Record<string, unknown>) => void,
  disposes: Cleanup[],
): Cleanup
```

| attribute | پیش‌فرض | توضیح |
|---|---|---|
| `zen-state` | `"data"` | نام state؛ signal با نام `$${stateName}` در context فرزندان قرار می‌گیرد |
| `zen-fetch-method` | `GET` | متد HTTP |
| `zen-fetch-body` | — | expression بدنهٔ درخواست |
| `zen-fetch-cache` | `0` | TTL کش به میلی‌ثانیه |
| `zen-fetch-params` | — | expression شیء پارامترهای query |

`FetchState<T> = { loading: boolean; error: string | null; data: T | null }`. در cleanup، `AbortController` درخواست در حال اجرا لغو می‌شود.

> `zen-fetch` یک پردازشگر مستقیم است (نه دایرکتیو ثبت‌شده)؛ برای اتصال اعلانی آن را از طریق `registerLazyDirective({ name: 'fetch', match: { attribute: 'zen-fetch' }, load: ..., processExport: 'processFetch' })` یا فراخوانی مستقیم `processFetch` استفاده کنید.

## کش fetch

| نماد | امضا | توضیح |
|---|---|---|
| `processFetchWithCache` | `(url: string, options?: ProcessFetchWithCacheOptions) => Promise<unknown>` | `{ ttl?=30000 }`؛ stale-while-revalidate؛ شکل positional منسوخ `ZEN-DEPR-066` |
| `getCachedData` | `(url: string, options?: FetchCacheReadOptions) => unknown \| null` | `{ ttl: number }`؛ شکل positional منسوخ `ZEN-DEPR-072` |
| `setCachedData` | `(url: string, data: unknown, options?: FetchCacheWriteOptions) => void` | `{ tags? }`؛ بدون tags، بخش‌های URL به‌عنوان tag استفاده می‌شوند؛ positional منسوخ `ZEN-DEPR-073` |
| `clearFetchCache` | `() => void` | پاک‌سازی کامل کش |
| `invalidateFetchCache` | `(tags?: string \| string[]) => void` | بدون آرگومان: clear + صدا زدن hookها با `[]` |
| `invalidate` | `(tags?) => void` | **منسوخ** (`ZEN-DEPR-046`) — جانشین: `invalidateFetchCache` |
| `registerInvalidateHook` | `(fn: (tags: string[]) => void) => Cleanup` | ثبت hook نامعتبرسازی |

کش داخلی روی `@zenith/cache` است (`maxSize = 100`، `ttl = 'never'` و انقضا بر اساس timestamp/TTL هر ورودی).

## `createMutation`

```ts
createMutation<TData, TVariables = void, TError = Error>(options): MutationController<TData, TVariables, TError>
```

| گزینه | نوع | توضیح |
|---|---|---|
| `fn` | `(variables: TVariables) => Promise<TData>` | تابع mutation |
| `onSuccess` | `(data: TData, variables: TVariables) => void` | — |
| `onError` | `(error: TError, variables: TVariables) => void` | در خطا صدا زده می‌شود و خطا دوباره throw می‌شود |
| `onSettled` | `(data: TData \| undefined, error: TError \| undefined, variables: TVariables) => void` | در `finally` |

شکل positional قدیمی `createMutation(fn, options?)` منسوخ است (`ZEN-DEPR-035`).

`MutationController<TData, TVariables, TError>`:

| عضو | نوع | توضیح |
|---|---|---|
| `data` | `Signal<TData \| undefined>` | آخرین دادهٔ موفق |
| `error` | `Signal<TError \| null>` | آخرین خطا |
| `loading` | `Signal<boolean>` | در حال اجرا |
| `mutate` | `(variables: TVariables) => Promise<TData>` | اجرای mutation |
| `reset` | `() => void` | پاک‌کردن `data`/`error`/`loading` |

## `createInfiniteQuery`

```ts
createInfiniteQuery<TPage, TParam = number>(options: InfiniteQueryOptions<TPage, TParam>): InfiniteQueryController<TPage>
```

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `key` | `string` | — | کلید شناسایی query |
| `fn` | `(pageParam: TParam) => Promise<TPage>` | — | واکشی هر صفحه |
| `initialPageParam` | `TParam` | `0` | پارامتر صفحهٔ اول |
| `getNextPageParam` | `(lastPage: TPage, allPages: TPage[]) => TParam \| undefined \| null` | — | `undefined`/`null` ⇒ پایان صفحه‌ها |

شکل positional قدیمی `createInfiniteQuery(key, fn, options)` منسوخ است (`ZEN-DEPR-036`).

`InfiniteQueryController<TPage>`:

| عضو | نوع | توضیح |
|---|---|---|
| `pages` | `Signal<TPage[]>` | صفحه‌های بارگذاری‌شده |
| `loading` | `Signal<boolean>` | در حال واکشی |
| `error` | `Signal<Error \| null>` | خطای آخر |
| `hasNextPage` | `Signal<boolean>` | آیا صفحهٔ بعدی هست |
| `fetchNextPage` | `() => Promise<TPage \| undefined>` | واکشی صفحهٔ بعد؛ بدون صفحهٔ بعد `undefined` |
| `reset` | `() => void` | پاک‌کردن وضعیت |

## خطاها و هشدارها

| کد | معنا |
|---|---|
| `ZEN-DEPR-035` | شکل positional منسوخ `createMutation` |
| `ZEN-DEPR-036` | شکل positional منسوخ `createInfiniteQuery` |
| `ZEN-DEPR-046` | `invalidate` منسوخ (جانشین: `invalidateFetchCache`) |
| `ZEN-DEPR-066` | شکل positional منسوخ `processFetchWithCache` |
| `ZEN-DEPR-072` | شکل positional منسوخ `getCachedData` |
| `ZEN-DEPR-073` | شکل positional منسوخ `setCachedData` |

خطاهای شبکه در state (`error`) و `MutationController.error` بازتاب می‌یابند؛ `createMutation` خطا را پس از `onError`/`onSettled` دوباره throw می‌کند.

## مستندات مرتبط

- [`@zenith/cache`](../cache/README.md) — کش زیربنایی fetch
- [`@zenith/state`](../state/README.md) — signalهای state/mutation/query
- [`@zenith/runtime-core`](../runtime-core/README.md) — اتصال پردازشگر `zen-fetch`
- [`@zenith/mock`](../mock/README.md) — شبیه‌سازی fetch در تست‌ها
- [README ریشه](../../README.md)

## مجوز

MIT
