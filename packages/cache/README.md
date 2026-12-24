# @zenith/cache

کش مرکزی Zenith (SPEC §۲.۴) — TTL، انقضای lazy (بدون timer ⇒ SSR-safe)، سیاست LRU/FIFO، بودجهٔ بایت (`maxBytes` + `sizeOf`)، برچسب‌ها (`tags`) با `invalidate`، `getOrLoad` با dedupe برای درخواست‌های هم‌زمان، `staleWhileRevalidate`، آمار، رجیستری نام‌دار برای devtools و `signal(key)` از طریق تزریق آداپتور. لایهٔ L0، ESM. جایگزین مشترک شش کش مستقل قبلی (http/data/resource/components/expressions/router).

## ویژگی‌ها

- **انقضای lazy بدون timer:** تازگی در خواندن/trim/آمار بررسی می‌شود؛ هیچ تایمری ثبت نمی‌شود و import به DOM/تایمر دسترسی ندارد.
- **ttl و SWR:** `ttl` عددی (ms) یا `'never'`؛ `0` هم بدون انقضا است؛ `staleWhileRevalidate` پنجرهٔ سرو دادهٔ قدیمی پس از ttl است.
- **LRU/FIFO:** با ترتیب Map؛ `get` در LRU ورودی را تازه می‌کند (در FIFO نه)؛ `peek` هیچ‌گاه recency/آمار را تغییر نمی‌دهد.
- **بودجهٔ تعداد و بایت:** `maxSize` (پیش‌فرض ۵۰۰) و `maxBytes` (نیازمند `sizeOf`)؛ حذف از قدیمی‌ترین ورودی‌ها با دلیل `'size'`.
- **برچسب‌ها:** `set(key, value, { tags })` و `invalidate(tag | tags | predicate)` با گزارش کلیدهای حذف‌شده.
- **`getOrLoad`:** dedupe هم‌زمانی (N فراخوان ⇒ یک loader)، سرو فوری دادهٔ stale + revalidate پس‌زمینه، و رد کردن commit دیررس پس از تغییر/حذف همان کلید.
- **خطاهای loader:** هر خطا به `ZEN-1202` بسته‌بندی می‌شود و به‌صورت rejection برمی‌گردد (هرگز sync throw نمی‌کند)؛ خطای revalidate پس‌زمینه بلعیده می‌شود.
- **آمار:** `hits`، `misses`، `staleHits`، `evictions`، `hitRatio`، `bytes` (در صورت `sizeOf`)، `pending` و `tagKeys`.
- **رجیستری نام‌دار:** `name` در ساخت ⇒ ثبت خودکار؛ `registerCache`/`unregisterCache`/`getCache`/`hasCache`/`listCaches`.
- **`signal(key)`:** بدون import از `state`؛ آداپتور ساخت `Readable` را در زمان اجرا با `setSignalAdapter` تزریق می‌کنید.
- **`onEvict`:** callback خروج با دلیل `'ttl' | 'size' | 'manual'`.
- **`dispose` idempotent:** حذف همهٔ ورودی‌ها، آزادسازی شنوندگان و حذف از رجیستری نام‌دار.

## نصب و ورود

```bash
npm install @zenith/cache
```

```ts
import {
  createCache, parseCacheAttr,
  registerCache, unregisterCache, listCaches, getCache, hasCache, setSignalAdapter,
  DEFAULTS,
  type Cache, type CacheOptions, type CacheLoadOptions, type CacheStats,
  type CachePolicy, type CachePredicate, type EntryOptions, type EntryTtl,
  type EvictReason, type SignalAdapter,
} from '@zenith/cache';
import { resetCachesInternal } from '@zenith/cache/internal';
```

زیرمسیر `./internal` فقط `resetCachesInternal` (پاک‌سازی رجیستری نام‌دار بدون دست‌زدن به آداپتور) را برای هوک‌های ریست سراسری/تست ارائه می‌دهد. `@zenith/cache` همچنین به `onGlobalReset` از `@zenith/errors` هوک شده است.

## شروع سریع

```ts test
import {
  createCache,
  parseCacheAttr,
  registerCache,
  unregisterCache,
  listCaches,
  getCache,
  hasCache,
  setSignalAdapter,
  DEFAULTS,
  type Cache,
  type CacheOptions,
  type CacheLoadOptions,
  type CacheStats,
  type CachePolicy,
  type CachePredicate,
  type EntryOptions,
  type EntryTtl,
  type EvictReason,
  type SignalAdapter,
} from '@zenith/cache';
import { resetCachesInternal } from '@zenith/cache/internal';
import type { Readable } from '@zenith/shared';

let now = 1_000;
const policy: CachePolicy = parseCacheAttr('30s,swr=2m,tag=users,v2');

const entryTtl: EntryTtl = null; // بدون انقضا
const entryOptions: EntryOptions = { ttl: 5000, tags: ['users'] };
const evictReason: EvictReason = 'manual';

const options: CacheOptions<unknown, string> = {
  ttl: 30_000,
  staleWhileRevalidate: 120_000,
  maxSize: 100,
  maxBytes: 10_000,
  sizeOf: (value) => String(value).length,
  policy: 'lru',
  clock: () => now,
  name: 'users',
  onEvict: (key, value, reason) => {
    void key;
    void value;
    void reason;
  },
};
const cache: Cache<unknown, string> = createCache<unknown, string>(options);

cache.set('a', 'alpha', entryOptions);
const value: unknown = cache.get('a');
const peeked: unknown = cache.peek('a');
const exists: boolean = cache.has('a');
const stale: boolean = cache.isStale('a');
const revalidated: boolean = cache.revalidate('a', 'alpha-2');
const keys: string[] = cache.keys();
const deleted: boolean = cache.delete('missing');

const byTag: string[] = cache.invalidate('users');
const predicate: CachePredicate<unknown, string> = (key, current) => key === 'a' && current === undefined;
const byPredicate: string[] = cache.invalidate(predicate);

const loadOptions: CacheLoadOptions<unknown> = {
  loader: async () => 'beta',
  ttl: 5000,
  tags: ['users'],
};
const loaded: Promise<unknown> = cache.getOrLoad('b', loadOptions);

const stats: CacheStats = cache.stats();
const size: number = cache.size;
const stopEvict = cache.onEvict((key, oldValue, reason) => {
  void key;
  void oldValue;
  void reason;
});
stopEvict();

// تزریق آداپتور signal (بدون وابستگی cache به state):
const adapter: SignalAdapter<unknown, string> = (key, c) => ({ get: () => c.get(key) });
const restoreAdapter = setSignalAdapter(adapter);
const signal: Readable<unknown> = cache.signal('a');
signal.get();
restoreAdapter();

// رجیستری نام‌دار:
const manual = createCache<unknown, string>({ ttl: 'never', maxSize: 10 });
const release = registerCache('manual', manual);
const found: Cache<unknown, string> | undefined = getCache('manual');
const registered: boolean = hasCache('manual');
const list: Array<{ name: string; stats: CacheStats }> = listCaches();
release();
const unregistered: boolean = unregisterCache('manual');

// پاک‌سازی رجیستری (هوک تست/سراسری):
resetCachesInternal();

cache.clear();
cache.dispose();
cache.dispose(); // idempotent

export const summary = {
  policy,
  entryTtl,
  value,
  peeked,
  exists,
  stale,
  revalidated,
  keys,
  deleted,
  byTag,
  byPredicate,
  loaded,
  stats,
  size,
  found,
  registered,
  list,
  unregistered,
  defaults: DEFAULTS,
};
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `createCache` | `<V = unknown, K = string>(options?: CacheOptions<V, K>) => Cache<V, K>` | ساخت کش مستقل؛ گزینه‌های نامعتبر ⇒ `ZEN-1201`؛ `name` ⇒ ثبت خودکار |
| `parseCacheAttr` | `(value: string) => CachePolicy` | پارس گرامر صفت کش؛ ورودی نامعتبر ⇒ `{ ttl: NaN }` |
| `registerCache` | `(name: string, cache) => Cleanup` | ثبت دستی برای devtools؛ نام تکراری ⇒ `ZEN-1090`؛ Cleanup idempotent فقط اگر همان cache ثبت باشد حذف می‌کند |
| `unregisterCache` | `(name: string) => boolean` | حذف رکورد رجیستری |
| `getCache` | `(name: string) => Cache<unknown, string> \| undefined` | خواندن کش ثبت‌شده |
| `hasCache` | `(name: string) => boolean` | بررسی وجود نام |
| `listCaches` | `() => Array<{ name: string; stats: CacheStats }>` | نام و آمار لحظه‌ای همهٔ کش‌ها |
| `setSignalAdapter` | `(adapter: SignalAdapter<unknown, string>) => Cleanup` | تزریق آداپتور `signal`؛ Cleanup آداپتور قبلی را فقط اگر همان باشد برمی‌گرداند |
| `DEFAULTS` | `Readonly<{ maxEntries: 500; defaultTtl: 300000; policy: 'lru'; staleWhileRevalidate: false }>` | پیش‌فرض‌های منجمد (توجه: نام‌ها با گزینه‌های `CacheOptions` یکسان نیست؛ پایین را ببینید) |

> **توجه به نام‌گذاری:** `DEFAULTS` کلیدهای `maxEntries` و `defaultTtl` را دارد، اما `CacheOptions` از `maxSize` و `ttl` استفاده می‌کند؛ همچنین `ttl` پیش‌فرض در `createCache` برابر `'never'` است نه `DEFAULTS.defaultTtl`. در عمل `DEFAULTS` مرجع منجمد/مستندسازی است.

### رابط `Cache<V, K>`

| عضو | امضا | توضیح |
|---|---|---|
| `size` | `number` (getter) | تعداد ورودی‌های غیرمنقضی (ابتدا sweep) |
| `name` | `string \| undefined` | نام ثبت‌شده در رجیستری |
| `get` | `(key: K) => V \| undefined` | fresh ⇒ `hit` + لمس LRU؛ stale داخل پنجرهٔ SWR ⇒ `staleHit` + مقدار؛ منقضی ⇒ حذف + `miss`؛ ناموجود ⇒ `miss` |
| `peek` | `(key: K) => V \| undefined` | بدون لمس recency و بدون تغییر آمار؛ منقضی ⇒ حذف و `undefined` |
| `set` | `(key: K, value: V, opts?: EntryOptions) => V` | جایگزینی/درج؛ `opts.ttl` نامعتبر ⇒ `ZEN-1201`؛ سپس trim |
| `has` | `(key: K) => boolean` | وجود ورودی غیرمنقضی (منقضی را حذف می‌کند؛ آمار/recency را تغییر نمی‌دهد) |
| `delete` | `(key: K) => boolean` | حذف با دلیل `'manual'` |
| `clear` | `() => void` | حذف همهٔ ورودی‌ها (و ابطال commitهای معلق) |
| `revalidate` | `(key: K, value: V) => boolean` | فقط روی ورودی موجود و غیرمنقضی: مقدار جدید، reset زمان (ttl) و لمس؛ در غیر این صورت `false` |
| `isStale` | `(key: K) => boolean` | آیا ورودی در پنجرهٔ stale است؟ (بدون تغییر آمار) |
| `invalidate` | `(tagsOrPredicate: string \| string[] \| CachePredicate<V, K>) => K[]` | حذف بر اساس tag یا predicate و برگرداندن کلیدهای هدف؛ predicate بارگذاری‌های in-flight را هم با `value === undefined` هدف می‌گیرد |
| `getOrLoad` | `(key: K, options: CacheLoadOptions<V>) => Promise<V>` | نسخهٔ جدید؛ شکل positional `(key, loader, opts?)` منسوخ است |
| `keys` | `() => K[]` | کلیدهای غیرمنقضی (پس از sweep) |
| `stats` | `() => CacheStats` | آمار (پس از sweep) |
| `onEvict` | `(cb) => Cleanup` | اشتراک خروج؛ Cleanup idempotent |
| `signal` | `(key: K) => Readable<V \| undefined>` | از آداپتور تزریق‌شده؛ بدون آداپتور ⇒ `ZEN-1090` |
| `dispose` | `() => void` | حذف همه با دلیل `'manual'`، حذف `name` از رجیستری، خالی‌کردن `pending`/`bumps`/`evictCbs`؛ idempotent |

## گزینه‌ها (`CacheOptions<V, K>`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `ttl` | `number \| 'never'` | `'never'` | ttl پیش‌فرض ورودی‌ها (ms)؛ `'never'` یا `0` ⇒ بدون انقضا؛ منفی/غیرمتناهی ⇒ `ZEN-1201` |
| `staleWhileRevalidate` | `number` (ms) | `0` | پنجرهٔ stale پس از ttl؛ منفی/غیرمتناهی ⇒ `ZEN-1201` |
| `maxSize` | `number` | `500` | سقف تعداد ورودی؛ `0`، منفی یا غیرمتناهی ⇒ `ZEN-1201` |
| `maxBytes` | `number` | — | بودجهٔ بایت؛ فقط با `sizeOf` اثر دارد؛ منفی/غیرمتناهی ⇒ `ZEN-1201` |
| `sizeOf` | `(value: V) => number` | — | اندازه‌گیر value؛ مقادیر غیرمثبت/نامعتبر صفر حساب می‌شوند |
| `policy` | `'lru' \| 'fifo'` | `'lru'` | سیاست خروج |
| `clock` | `() => number` | `Date.now` | منبع زمان تزریقی |
| `name` | `string` | — | ثبت خودکار در رجیستری (نام تکراری ⇒ `ZEN-1090` از `registerCache`) |
| `onEvict` | `(key: K, value: V \| undefined, reason: EvictReason) => void` | — | callback خروج (علاوه بر `onEvict()`های بعدی) |

### `EntryOptions` و `CacheLoadOptions`

```ts
interface EntryOptions { ttl?: number | 'never'; tags?: string[] }
interface CacheLoadOptions<V> extends EntryOptions { loader: () => V | Promise<V> }
```

### `CacheStats`

```ts
interface CacheStats {
  size: number;
  maxSize: number;
  hits: number;
  misses: number;
  staleHits: number;
  evictions: number;
  hitRatio: number;   // (hits + staleHits) / (hits + misses + staleHits)، یا ۰ در نبود خواندن
  bytes?: number;     // فقط وقتی sizeOf داده شده باشد
  pending: number;    // تعداد loaderهای در جریان
  tagKeys: number;    // تعداد سطل‌های tag فعال
}
```

### `parseCacheAttr` — گرامر صفت کش

گرامر: `"30s"`، `"30s,swr=2m"`، `"never"`، `"false"`، `"30s,tag=users,v2"`.

| ورودی | خروجی |
|---|---|
| `'30s'` | `{ ttl: 30000 }` |
| `'30s,swr=2m,tag=users,v2'` | `{ ttl: 30000, staleWhileRevalidate: 120000, tags: ['users', 'v2'] }` |
| `'never'` | `{ ttl: 'never' }` |
| `'false'` | `{ disabled: true }` (بدون کلید `ttl`) |
| `''`، `','`، کلید ناشناخته، `swr` تکراری، `tag=` خالی، `swr=never`، یا location بعد از کلید دیگر | `{ ttl: NaN }` |

- توکن **location** (بدون `=`) باید نخستین توکن باشد؛ `false` فقط به‌عنوان نخستین توکن معتبر است.
- واحد زمان از `parseDuration` (`ms`/`s`/`m`/`h`؛ عدد خالی = ms) می‌آید و مقدار `never` برای `swr` مجاز نیست.
- `tag=a,b` لیست را می‌سازد و توکن‌های bare بعدی (مثل `v2`) به همان لیست اضافه می‌شوند (فقط وقتی location قبلاً دیده شده باشد).
- `parseCacheAttr` خطا پرتاب نمی‌کند؛ تشخیص/گزارش خطای UI با directive است.

## رفتارها

- **انقضا:** ورودی وقتی `age > ttl + staleWhileRevalidate` باشد expired است؛ `ttl = null` (`'never'` یا `0`) هرگز منقضی نمی‌شود. `sliding` نیست: `t` فقط در `set`/`revalidate`/commit loader به‌روز می‌شود.
- **SWR در `getOrLoad`:** ورودی stale فوراً برمی‌گردد (`staleHits++`) و اگر loader در جریان نباشد یک revalidate پس‌زمینه اجرا می‌شود؛ خطای آن خورده می‌شود تا unhandled rejection نسازد.
- **dedupe:** فراخوان‌های هم‌زمان `getOrLoad` برای یک کلید یک promise مشترک می‌گیرند. نتیجهٔ sync loader در microtask بعدی commit می‌شود تا پنجرهٔ dedupe شکل بگیرد.
- **ضدنشت:** هر `delete`/`clear`/`set`/`invalidate`/`revalidate` روی کلید در حال بارگذاری، شمارندهٔ تغییر را بالا می‌برد؛ commit دیررس بی‌اثر می‌شود (آخرین نوشتن برنده).
- **تغییر نوع/ترتیب:** `set` روی کلید موجود، tagهای قبلی را جدا و ورودی را به انتهای ترتیب منتقل می‌کند؛ `trim` ابتدا منقضی‌ها را با `'ttl'` و سپس مازاد `maxSize`/`maxBytes` را با `'size'` حذف می‌کند.
- **`invalidate` با predicate:** ورودی‌های موجود با `(key, value)` آزموده می‌شوند و بارگذاری‌های in-flight با `(key, undefined)`؛ commitهای معلق هدف‌گرفته‌شده باطل می‌شوند.
- **پس از `dispose`:** متدهای `get`، `set`، `revalidate`، `invalidate`، `getOrLoad`، `onEvict` و `signal` خطای `ZEN-1090` می‌دهند؛ `peek`/`has`/`delete`/`isStale`/`keys`/`stats` نتیجهٔ خالی/`false`/صفر برمی‌گردانند و `dispose` دوباره no-op است.
- **`signal`:** کش خودش `setSignalAdapter` را صدا نمی‌زند؛ اگر آداپتوری تزریق نشده باشد `signal(key)` با `ZEN-1090` و پیامی حاوی «adapter» خطا می‌دهد. `@zenith/state`/پکیج‌های بالاتر در زمان راه‌اندازی آداپتور را تزریق می‌کنند.
- **آداپتور و ریست:** `resetCachesInternal()` (و `onGlobalReset`) فقط رجیستری نام‌دار را پاک می‌کند نه آداپتور را.

## خطاها

| کد | معنا |
|---|---|
| `ZEN-1201` | ttl یا گزینهٔ عددی نامعتبر (`ttl`، `staleWhileRevalidate`، `maxSize`، `maxBytes` یا `opts.ttl`) |
| `ZEN-1202` | شکست loader در `getOrLoad` (پوشش‌دهندهٔ خطای اصلی با `cause` و `context.key`) |
| `ZEN-1090` | استفاده پس از `dispose`، نام تکراری در `registerCache`، نبود آداپتور در `signal` |

## مستندات مرتبط

- [`@zenith/state`](../state/README.md) — `signal` و آداپتوری که `Readable` می‌سازد
- [`@zenith/shared`](../shared/README.md) — `Cleanup`، `Disposable`، `Readable` و `parseDuration`
- [`@zenith/errors`](../errors/README.md) — `ZenithError` و `onGlobalReset`
- [`@zenith/http`](../http/README.md) — مصرف‌کنندهٔ کش HTTP/`getOrLoad`
- [README ریشه](../../README.md)

## مجوز

MIT
