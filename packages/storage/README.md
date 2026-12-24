# @zenith/storage

لایهٔ واحد ذخیره‌سازی همه‌جا (مرورگر و سرور) — لایهٔ L0، SPEC §۲.۵ (#145).

## چرا؟

`auth` (توکن)، `store` (persist) و دموها هرکدام `localStorage` را دستی می‌زدند. این پکیج یک API واحد با درایور، TTL، نسخه‌بندی/مهاجرت، همگام‌سازی بین‌تب، حالت حساس و مدیریت quota می‌دهد.

## نصب و ورود

```bash
npm install @zenith/storage
```

```ts
import {
  createStorage,
  persistStore,
  parsePersistAttr,
  getDefaultStorage,
  resetDefaultStorage,
  isStorageAvailable,
  driverByName,
  localDriver, sessionDriver, memoryDriver, cookieDriver, indexedDBDriver,
  buildCookieString,
  DEFAULTS,
  type StorageOptions,
  type SetOptions,
  type ZenithStorage,
  type StorageSignal,
  type StorageEventPayload,
  type PersistOptions,
  type PersistTarget,
  type PersistConfig,
  type DriverName,
  type QuotaPolicy,
  type DataValidator,
  type Serializer,
  type StorageDriver,
  type StorageRecord,
  type SyncBus,
  type CookieOptions,
  type IDBOptions,
} from '@zenith/storage';

// سیگنال ذخیره‌سازی از زیرمسیر جداگانه صادر می‌شود:
import { signal, createStorageSignal, type StoredSignalOptions } from '@zenith/storage/signal';
```

> `signal` و `createStorageSignal` از ورودی اصلی `@zenith/storage` صادر **نمی‌شوند**؛ آن‌ها را از `@zenith/storage/signal` وارد کنید.

## شروع سریع

```ts test
import {
  createStorage,
  persistStore,
  parsePersistAttr,
  isStorageAvailable,
  DEFAULTS,
  type PersistTarget,
} from '@zenith/storage';
import { signal } from '@zenith/storage/signal';

const storage = createStorage({
  namespace: 'cart',
  version: 2,
  ttl: 'never',
  sync: true,
  sensitive: false,
  onQuotaExceeded: 'evict-oldest',
  migrate: (old, from) => (from < 2 ? { items: old, updatedAt: 0 } : old),
});

await storage.ready; // در indexeddb معنادار است؛ سایر درایورها فوری resolve می‌شوند
storage.set('items', { value: [1, 2, 3], opts: { ttl: 30_000 } });
const items = storage.get<number[]>('items', []);
const exists = storage.has('items');
const keys = storage.keys();

const off = storage.subscribe<number[]>('items', (payload) => {
  void payload.origin; // 'local' | 'tab' | 'remove'
});
off();

const cartSignal = storage.signal('items', [0]);
cartSignal.set([4, 5]);
const stopSignal = cartSignal.subscribe((value) => void value.length);
stopSignal();
cartSignal.dispose();

// سیگنال متصل به نمونهٔ پیش‌فرض storage:
const counter = signal('counter', 0);
counter.set(1);
counter.dispose();

interface DemoTarget {
  count: number;
}
const target: PersistTarget<DemoTarget> = {
  state: { count: 0 },
  $subscribe: () => () => {},
  $patch: (partial) => void partial,
};
const stopPersist = persistStore(target, { storage, key: 'demo', debounce: 100 });
stopPersist();

const persisted = parsePersistAttr('cart.note', {
  driver: 'local',
  ttl: '30s',
  version: '1',
  debounce: '300ms',
});

export const summary = {
  items,
  exists,
  keys,
  persisted,
  local: isStorageAvailable('local'),
  namespace: DEFAULTS.namespace,
};
```

## API

### `ZenithStorage` (خروجی `createStorage`)

| عضو | امضا | توضیح |
|---|---|---|
| `get` | `<T>(key: string, def?: T) => T \| undefined` | خواندن مقدار؛ در نبود/انقضا `def` برمی‌گردد |
| `set` | `<T>(key: string, options: { value: T; opts?: SetOptions }) => void` | نوشتن مقدار (شکل قدیمی positional `set(key, value, opts?)` منسوخ `#55` است) |
| `remove` | `(key: string) => boolean` | حذف کلید؛ آیا چیزی حذف شد؟ |
| `has` | `(key: string) => boolean` | وجود کلید معتبر (با در نظر گرفتن TTL) |
| `keys` | `() => string[]` | کلیدهای معتبر بدون namespace |
| `clear` | `() => void` | پاک‌سازی همهٔ کلیدهای همین namespace |
| `subscribe` | `<T>(key, cb: (payload: StorageEventPayload<T>) => void) => Cleanup` | اشتراک تغییرات (`origin: 'local' \| 'tab' \| 'remove'`) |
| `signal` | `<T>(key: string, initial: T) => StorageSignal<T>` | سیگنال همگام با ذخیره و تب‌های دیگر |
| `ready` | `Promise<void>` | آماده‌سازی async (indexeddb) |
| `driverName` | `readonly string` | نام درایور مؤثر پس از fallback |
| `dispose` | `() => void` | آزادسازی منابع (`Disposable`) |

### `StorageSignal<T>` (سیگنال ذخیره‌سازی)

ساختاری `Readable<T>` است (بدون وابستگی به `@zenith/state`): `get()`, `set(value)`, `subscribe(cb) => Cleanup`, `dispose()`.

### توابع

| نماد | امضا | توضیح |
|---|---|---|
| `createStorage` | `(options?: StorageOptions) => ZenithStorage` | نمونهٔ جدید storage |
| `persistStore` | `<S extends object>(store: PersistTarget<S>, options: PersistOptions<S>) => Cleanup` | hydrate اولیه با `$patch` و ذخیرهٔ خودکار با debounce (پیش‌فرض ۳۰۰ms) |
| `parsePersistAttr` | `(key: string, attrs?: { driver?, ttl?, version?, debounce? }) => PersistConfig` | پارس گرامر attributeهای `zen-persist`؛ ورودی نامعتبر ⇒ `invalid: true` |
| `getDefaultStorage` / `resetDefaultStorage` | `() => ZenithStorage` / `() => void` | نمونهٔ پیش‌فرض (برای `signal` و `persistStore`)؛ reset برای تست |
| `isStorageAvailable` | `(driver: DriverName \| StorageDriver) => boolean` | سنجش دسترس‌پذیری درایور بدون throw |
| `driverByName` | `(name: DriverName, options?: { cookie?, indexedDB? }) => StorageDriver` | ساخت درایور نام‌دار (شکل positional منسوخ `ZEN-DEPR-106`) |
| `localDriver` / `sessionDriver` / `memoryDriver` / `cookieDriver` / `indexedDBDriver` | `() => StorageDriver` | درایورهای آماده |
| `buildCookieString` | — | ساخت رشتهٔ کوکی (برای تست/سرور) |
| `signal` (زیرمسیر `/signal`) | `<T>(key: string, initial: T, options?: SetOptions) => StorageSignal<T>` | سیگنال روی نمونهٔ پیش‌فرض |
| `createStorageSignal` (زیرمسیر `/signal`) | `(storage, { key, initial, ttl? }) => StorageSignal<T>` | سیگنال روی نمونهٔ دلخواه (شکل positional منسوخ) |
| `DEFAULTS` | — | پیش‌فرض‌های منجمد (جدول زیر) |

## گزینه‌ها (`StorageOptions`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `driver` | `DriverName \| StorageDriver` | در مرورگر `'local'`، در سرور `'memory'` | درایور؛ نام‌های مجاز: `local`، `session`، `memory`، `indexeddb`، `cookie` |
| `namespace` | `string` | `'zen'` | پیشوند کلیدها (`ns:key`) |
| `version` | `number` | `1` | نسخهٔ اسکیما |
| `migrate` | `(old: unknown, fromVersion: number) => unknown` | — | تبدیل دادهٔ نسخهٔ قدیمی؛ بدون آن دادهٔ کهنه دور ریخته می‌شود |
| `serializer` | `Serializer` (`stringify`/`parse`) | `JSON` | سریال‌ساز قابل‌تزریق |
| `ttl` | `number \| 'never'` | `'never'` | TTL پیش‌فرض (ms) |
| `sync` | `boolean` | `true` | همگام‌سازی بین تب‌ها |
| `sensitive` | `boolean` | `false` | نوشتن در `local`/`session`/`indexeddb` ممنوع ⇒ fallback به `memory` (`ZEN-1101`) |
| `onQuotaExceeded` | `'throw' \| 'evict-oldest' \| 'ignore'` | `'evict-oldest'` | سیاست مدیریت quota |
| `cookie` | `CookieOptions` (`path`, `domain`, `sameSite`, `secure`, `maxAge`) | `{ path: '/', sameSite: 'Strict', secure: true }` | فقط برای درایور `cookie` |
| `indexedDB` | `{ db?: string; store?: string }` | `{ db: 'zenith-storage', store: 'kv' }` | فقط برای درایور `indexeddb` |
| `clock` | `() => number` | `Date.now` | ساعت تزریقی (TTL قطعی/تست) |
| `seed` | `Record<string, unknown>` | — | مقادیر اولیه (مثلاً تزریق از کوکی درخواست در SSR) |
| `validate` | `DataValidator` (`(v) => v` یا `{ validate(v) }`) | — | اعتبارسنجی داده هنگام خواندن |
| `syncBus` | `() => SyncBus` | رویداد `storage` مرورگر | باس همگام‌سازی تزریقی (fake در تست) |

### `DEFAULTS`

`namespace: 'zen'`، `version: 1`، `ttl: 'never'`، `sync: true`، `sensitive: false`، `onQuotaExceeded: 'evict-oldest'`، `serializer: JSON`، `cookie: { path: '/', sameSite: 'Strict', secure: true }`.

### `SetOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `ttl` | `number \| 'never'` | `'never'` | TTL این کلید بر حسب ms؛ `0` یا `'never'` ⇒ بدون انقضا |

### `PersistOptions` (برای `persistStore`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `storage` | `ZenithStorage` | `getDefaultStorage()` | نمونهٔ هدف |
| `key` | `string` | — (اجباری) | کلید ذخیره |
| `selector` | `(state: S) => unknown` | همهٔ state | زیرمجموعهٔ state برای ذخیره |
| `debounce` | `number` | `300` (ms) | تأخیر نوشتن؛ `<= 0` ⇒ نوشتن هم‌زمان |

`PersistTarget<S>` فقط سه عضو ساختاری می‌خواهد: `state`، `$subscribe(cb) => Cleanup`، `$patch(partial)` — همان قرارداد `@zenith/store`.

## گرامر `zen-persist`

`parsePersistAttr` این attributeها را می‌خواند (پیاده‌سازی دایرکتیو در `@zenith/runtime` است؛ خود storage به DOM وابسته نیست):

| attribute | معنا |
|---|---|
| `zen-persist` | کلید ذخیره (اجباری) |
| `zen-persist-driver` | `local` \| `session` \| `indexeddb` (پیش‌فرض `local`) |
| `zen-persist-ttl` | مدت با گرامر §۰.۲ (مثل `30s`) یا `never` |
| `zen-persist-version` | عدد صحیح ≥ ۱ |
| `zen-persist-debounce` | مدت (مثل `300ms`)؛ `never` مجاز نیست |

ورودی نامعتبر خطا پرتاب نمی‌کند؛ خروجی `{ invalid: true }` است.

```html test
<input zen-model="$cart.note" zen-persist="cart.note"
       zen-persist-driver="local" zen-persist-ttl="never"
       zen-persist-version="1" zen-persist-debounce="300ms" />
```

## امنیت

- `sensitive: true` نوشتن در `local`/`session`/`indexeddb` را ممنوع می‌کند و به `memory` برمی‌گردد (`ZEN-1101`). برای توکن‌ها همین را تنظیم کنید، مگر عمداً (مثل remember-me در `auth`) localStorage بخواهید که ریسکش در `packages/auth` مستند است.
- کوکی سمت کلاینت نمی‌تواند HttpOnly باشد؛ برای sessionها از کوکی HttpOnly سمت سرور استفاده کنید (`docs/security/auth.md`).
- دادهٔ بازخوانی‌شده با `validate` (schema اختیاری) بررسی می‌شود تا دادهٔ دست‌کاری‌شده پذیرفته نشود.

## خطاها

| کد | معنا |
|---|---|
| `ZEN-1101` | ذخیره‌گاه در دسترس نیست یا درایور مجاز نیست ⇒ fallback به `memory` با هشدار |
| `ZEN-1102` | quota پر شده است (طبق `onQuotaExceeded`) |
| `ZEN-1103` | شکست `migrate` |
| `ZEN-1104` | دادهٔ خراب/JSON نامعتبر ⇒ پاک‌سازی و ادامه |
| `ZEN-1201` | TTL نامعتبر |

## قالب رکورد (`StorageRecord`)

هر مقدار در درایور رشته‌ای به شکل `{ v, t, e, d }` ذخیره می‌شود: `v` نسخه، `t` زمان نوشتن (ms؛ مبنای `evict-oldest`)، `e` زمان انقضا (`null` ⇒ never)، `d` داده. TTL به‌صورت lazy (هنگام خواندن) بررسی می‌شود و timer ندارد.

## مستندات مرتبط

- [`@zenith/store`](../store/README.md) — `persistStore` و persist خودکار store
- [`@zenith/runtime`](../runtime/README.md) — دایرکتیو `zen-persist`
- [`@zenith/auth`](../auth/README.md) — ذخیرهٔ توکن
- [README ریشه](../../README.md)

## مجوز

MIT
