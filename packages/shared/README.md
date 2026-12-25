# @zenith/shared

نوع‌ها و ابزارهای خالص و مشترک لایهٔ L0 — قرارداد آزادسازی (`Disposable`/`Cleanup`)، واکنش‌گری ساختاری (`Readable`/`MaybeReactive`/`toValue`)، ادغام امن گزینه‌ها، پارسرهای attribute، تشخیص محیط، شناسه‌ها، assertion ساختارمند و رجیستری مرجع. صفر اثر جانبی، isomorphic، وابستگی فقط به `@zenith/errors` (ESM). هیچ exportی در سطح ماژول به `window`/`document` دست نمی‌زند.

## ویژگی‌ها

- **واکنش‌گری ساختاری:** `Readable<T>` فقط `{ get(): T }` است تا چرخهٔ `shared ↔ state` ساخته نشود؛ `Signal`/`Computed` آن را برآورده می‌کنند.
- **ادغام امن گزینه‌ها:** `mergeOptions` فقط کلیدهای شناخته‌شده و own را کپی می‌کند، `__proto__`/`constructor`/`prototype` را هرگز کپی نمی‌کند و شیءهای ساده را بازگشتی ادغام می‌کند.
- **`defineDefaults` فریز عمیق:** DEFAULTS هر پکیج را غیرقابل‌تغییر می‌کند.
- **پارسرهای attribute:** `parseDuration` (ms/s/m/h/`never`)، `parseBooleanAttr` و `parseNumberAttr` طبق گرامر §۰.۳.
- **تشخیص محیط در زمان فراخوانی:** `isServer`، `hasWindow`، `hasDOM` بدون دسترسی در import.
- **شناسه‌ها:** `createId` قطعی و غیرامنیتی (`zen-1`, `zen-2`, ...) با `resetIdCounter()` برای SSR؛ `secureId` با `crypto.getRandomValues` (hex) و بدون fallback ناامن.
- **`invariant`:** assertion با `ZenithError` کد `ZEN-1090` و پیام فارسی اختصاصی.
- **`prefersReducedMotion`:** با `matchMedia` هنگام فراخوانی؛ در SSR `false`.
- **رجیستری مرجع:** `createReferenceRegistry<T>` با مالکیت توکنی (register تکراری/جایگزینی) و اشتراک تغییرات؛ `createScopedRegistry<T>` برای اتصال به owner برنامه/SSR.
- **واکشی‌کنندهٔ cleanup:** `createDisposer` با ترتیب LIFO و `dispose` idempotent.

## نصب و ورود

```bash
npm install @zenith/shared
```

```ts
import {
  isReadable, toValue, createDisposer,
  mergeOptions, defineDefaults, parseDuration, parseBooleanAttr, parseNumberAttr,
  isServer, hasDOM, hasWindow,
  createId, resetIdCounter, secureId,
  invariant, prefersReducedMotion,
  createReferenceRegistry, createScopedRegistry,
  type Disposable, type Cleanup, type Readable, type MaybeReactive,
  type ZenithGlobals, type Disposer, type InvariantFn, type ReferenceRegistry,
} from '@zenith/shared';
```

زیرمسیر `@zenith/shared/internal` فقط برای آداپتورهای لایه‌های پایین‌تر: `registerRegistryOwnerProvider`، `type RegistryOwner` و re-export نوع‌های `ReferenceRegistry`، `Cleanup`، `Disposable`.

## شروع سریع

```ts test
import {
  isReadable,
  toValue,
  createDisposer,
  mergeOptions,
  defineDefaults,
  parseDuration,
  parseBooleanAttr,
  parseNumberAttr,
  isServer,
  hasDOM,
  hasWindow,
  createId,
  resetIdCounter,
  secureId,
  invariant,
  prefersReducedMotion,
  createReferenceRegistry,
  createScopedRegistry,
  type Disposable,
  type Cleanup,
  type Readable,
  type MaybeReactive,
  type ZenithGlobals,
  type Disposer,
  type InvariantFn,
  type ReferenceRegistry,
} from '@zenith/shared';

// واکنش‌گری ساختاری:
const count: Readable<number> = { get: () => 2 };
const maybe: MaybeReactive<number> = Math.random() > 0.5 ? 1 : count;
const value: number = toValue(maybe);
const readable: boolean = isReadable(count);

// disposer:
const disposer: Disposer = createDisposer();
const cleanups: Array<Cleanup | Disposable> = [
  () => {},
  { dispose: () => {} },
];
for (const cleanup of cleanups) disposer.add(cleanup);
disposer.remove?.(cleanups[0]!);
const disposed: boolean | undefined = disposer.isDisposed?.();
disposer.run();
disposer.dispose(); // idempotent

// گزینه‌ها و attributeها:
const base = defineDefaults({ level: 'warn' as const, nested: { a: 1 }, list: [1, 2] });
const merged = mergeOptions(base, { level: 'debug', nested: { a: 2 }, unknown: true });
const mergedLevel: 'warn' | 'debug' = merged.level;
const mergedNestedA: number = merged.nested.a;

const durations: Array<number | 'never'> = [
  parseDuration('500ms'),
  parseDuration('30s'),
  parseDuration('5m'),
  parseDuration('1h'),
  parseDuration('never'),
  parseDuration(250),
];
const flag: boolean = parseBooleanAttr('', false);
const num: number = parseNumberAttr('42', 0);

// محیط:
const server: boolean = isServer();
const windowAvailable: boolean = hasWindow();
const dom: boolean = hasDOM();

// شناسه‌ها:
resetIdCounter();
const domId: string = createId(); // zen-1
const customId: string = createId('dialog'); // dialog-2
const token: string = secureId(16);

// assertion:
const input: unknown = 'ok';
invariant(typeof input === 'string', { message: 'ورودی باید رشته باشد', details: { type: typeof input } });
const text: string = input;
const assertFn: InvariantFn = invariant;

// رسانه:
const reduceMotion: boolean = prefersReducedMotion();

// رجیستری مرجع:
const registry: ReferenceRegistry<string> = createReferenceRegistry<string>({
  onObserverError: () => {},
});
const stopWatch = registry.subscribe((name) => {
  void name;
});
const unregister = registry.register('theme', 'dark');
const exists: boolean = registry.has('theme');
const current: string | undefined = registry.get('theme');
const names: string[] = registry.list();
const pairs: Array<[string, string]> = registry.entries();
const removed: boolean = registry.unregister('theme');
stopWatch();
unregister();
registry.dispose();

// رجیستری scoped:
const scoped = createScopedRegistry<string>('demo', {
  fallback: () => createReferenceRegistry<string>(),
});
scoped.set('locale', 'fa');
const locale: string | undefined = scoped.get('locale');
scoped.register('dir', 'rtl');
const scopedKeys: IterableIterator<string> = scoped.keys();
const hasLocale: boolean = scoped.has('locale');
const deleted: boolean = scoped.delete('dir');
const captured: ReferenceRegistry<string> = scoped.capture();
scoped.own(() => {});
for (const [key] of scoped) void key;
scoped.clear();

const disposeContract: Disposable = registry;
const globals: ZenithGlobals = { __ZENITH_DEV__: true };

export const summary = {
  value,
  readable,
  disposed,
  mergedLevel,
  mergedNestedA,
  durations,
  flag,
  num,
  server,
  windowAvailable,
  dom,
  domId,
  customId,
  token,
  text,
  assertFn,
  reduceMotion,
  exists,
  current,
  names,
  pairs,
  removed,
  locale,
  scopedKeys,
  hasLocale,
  deleted,
  captured,
  disposeContract,
  globals,
};
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `Disposable` | `{ dispose(): void }` | قرارداد آزادسازی (باید idempotent باشد) |
| `Cleanup` | `() => void` | خروجی `registerX`/`onX`/`bindX` |
| `Readable<T>` | `{ get(): T }` | ظرف ساختاری قابل‌خواندن |
| `MaybeReactive<T>` | `T \| Readable<T>` | مقدار ساده یا قابل‌خواندن |
| `isReadable` | `(value: unknown) => value is Readable<unknown>` | گارد: آبجکت/تابع دارای متد `get` |
| `toValue` | `<T>(value: MaybeReactive<T>) => T` | `get()` اگر Readable باشد، وگرنه خود مقدار |
| `createDisposer` | `() => Disposer` | جمع‌کنندهٔ cleanup؛ `add`، `run`/`dispose`، `remove?`، `isDisposed?` |
| `mergeOptions` | `<T extends object>(defaults: T, user?: unknown) => T` | ادغام امن (جزئیات ниже) |
| `defineDefaults` | `<T extends object>(defaults: T) => Readonly<T>` | فریز عمیق؛ ورودی غیرآبجکت‌صاف ⇒ `ZEN-1090` |
| `parseDuration` | `(value: string \| number) => number \| 'never'` | میلی‌ثانیه، `'never'` یا `NaN` |
| `parseBooleanAttr` | `(value: string \| null, def: boolean) => boolean` | گرامر boolean attribute |
| `parseNumberAttr` | `(value: string \| null, def: number) => number` | عدد literal؛ expression/نامعتبر ⇒ `def` |
| `isServer` / `hasWindow` / `hasDOM` | `() => boolean` | بررسی در زمان فراخوانی |
| `createId` | `(prefix = 'zen') => string` | شناسهٔ ترتیبی قطعی (غیرامنیتی) |
| `resetIdCounter` | `() => void` | صفر کردن شمارنده (شروع SSR قطعی) |
| `secureId` | `(bytes = 16) => string` | hex امن با `crypto.getRandomValues` |
| `invariant` | `(cond, options: { message; details?; cause? }) => asserts cond` | خطای `ZEN-1090` اگر `cond` falsy؛ شکل positional `(cond, message, opts?)` منسوخ (`#55`) |
| `prefersReducedMotion` | `(doc?: Document) => boolean` | تشخیص `prefers-reduced-motion: reduce`؛ SSR ⇒ `false` |
| `createReferenceRegistry` | `<T>(options?) => ReferenceRegistry<T>` | رجیستری مرجع با مالکیت توکنی |
| `createScopedRegistry` | `<T>(namespace, { fallback? }?) => ...` | نمای Mapمانند روی رجیستری owner فعلی (App/SSR) |

### `Disposer`

| عضو | امضا | توضیح |
|---|---|---|
| `add` | `(cleanup: Cleanup \| Disposable) => void` | ثبت cleanup؛ پس از dispose بی‌اثر و `null` نادیده گرفته می‌شود |
| `remove` | `(cleanup) => boolean` | جدا کردن یک ثبت دقیق بدون اجرای آن (اختیاری برای آداپتورهای legacy) |
| `isDisposed` | `() => boolean` | آیا scope برای همیشه بسته شده |
| `run` / `dispose` | `() => void` | اجرای LIFO همهٔ ثبت‌ها و خالی‌کردن فهرست؛ خطای یک cleanup بقیه را متوقف نمی‌کند؛ یک خطا همان خطا و چند خطا `AggregateError` پرتاب می‌شود |

### `mergeOptions` و `defineDefaults`

- نتیجهٔ `mergeOptions` شیء تازه است و `defaults` دست‌نخورده می‌ماند.
- فقط کلیدهای **own** و **موجود در `defaults`** اعمال می‌شوند؛ کلید ناشناخته و property ارث‌رسیده حذف می‌شود.
- مقدار `undefined` یعنی «پیش‌فرض بماند».
- `__proto__`، `constructor` و `prototype` هرگز کپی نمی‌شوند.
- اگر هم مقدار پیش‌فرض و هم مقدار کاربر آبجکت صاف باشند، ادغام بازگشتی انجام می‌شود؛ در غیر این صورت مقدار کاربر جایگزین می‌شود.
- اگر `user` آبجکت صاف نباشد، کپی سطحی از `defaults` برمی‌گردد.
- `defineDefaults` با `Object.freeze` بازگشتی روی آبجکت‌ها و آرایه‌های تودرتو فریز می‌کند؛ ورودی آرایه یا غیرآبجکت ⇒ `ZEN-1090`.

### گرامر attributeها

| تابع | ورودی | خروجی |
|---|---|---|
| `parseDuration` | عدد متناهی ≥ 0 | همان عدد (ms) |
| `parseDuration` | `'never'` (case-insensitive، trim) | `'never'` |
| `parseDuration` | `'500ms'`، `'30s'`، `'5m'`، `'1h'`، `'30'` (واحد پیش‌فرض ms) | میلی‌ثانیه |
| `parseDuration` | منفی، غیرمتناهی، نامعتبر (`'abc'`, `'-1'`) | `NaN` |
| `parseBooleanAttr` | `null` (نبود attribute) | `def` |
| `parseBooleanAttr` | `''` یا `'true'` | `true` |
| `parseBooleanAttr` | `'false'` | `false` |
| `parseBooleanAttr` | هر مقدار دیگر | `def` |
| `parseNumberAttr` | `null`، خالی، `':expr'`، غیرعددی/غیرمتناهی | `def` |
| `parseNumberAttr` | عدد معتبر | همان عدد |

### شناسه‌ها

- `createId(prefix='zen')` شمارندهٔ ماژولی را افزایش می‌دهد و `` `${prefix}-${n}` `` برمی‌گرداند (از `1` شروع می‌شود). **امنیتی نیست**؛ برای id/ARIA/label استفاده کنید.
- برای SSR پایدار، در ابتدای هر درخواست `resetIdCounter()` صدا بزنید تا خروجی سرور و hydration مرورگر یکسان باشد.
- `secureId(bytes=16)`: فقط `crypto.getRandomValues`؛ `bytes` باید عدد صحیح ۱ تا ۱۰۲۴ باشد؛ خروجی hex کوچک با طول `bytes * 2`. طول نامعتبر یا نبود crypto ⇒ `ZEN-403` (بدون fallback با `Math.random`).

### `invariant`

```ts
invariant(cond, { message: 'پیام فارسی غیرخالی', details: { ... }, cause: err });
```

- اگر `cond` truthy باشد کاری نمی‌کند.
- در غیر این صورت `ZenithError` با کد `ZEN-1090`، دستهٔ catalog، متن `` `[ZEN-1090] ${message}` ``، `suggestion` و `docsUrl` catalog، به‌همراه `details`/`cause` پرتاب می‌شود.
- اگر `message` رشتهٔ خالی/فقط‌فاصله باشد، پیام catalog به‌همراه توضیح «پیام اختصاصی ... داده نشد» پرتاب می‌شود.
- شکل قدیمی positional `invariant(cond, message, opts?)` منسوخ است (`#55`).

### رجیستری مرجع

```ts
createReferenceRegistry<T>(options?: {
  onObserverError?: () => void;
  legacyMap?: Map<string, T>;
}): ReferenceRegistry<T>
```

| عضو | امضا | توضیح |
|---|---|---|
| `register` | `(name: string, value: T) => Cleanup` | ثبت مقدار (مالکیت چرخهٔ عمر منتقل نمی‌شود)؛ نام باید رشتهٔ غیرخالی باشد؛ روی رجیستری disposeشده ⇒ `ZEN-1090` |
| `get` / `has` | `(name) => T \| undefined` / `boolean` | خواندن |
| `list` | `() => string[]` | کپی نام‌ها |
| `entries` | `() => Array<[string, T]>` | کپی جفت‌ها |
| `unregister` | `(name: string) => boolean` | حذف و اعلام تغییر (`true` اگر وجود داشت) |
| `subscribe` | `(listener: (name: string \| null) => void) => Cleanup` | اشتراک تغییرات (`null` هنگام dispose)؛ پس از dispose no-op |
| `dispose` | `() => void` | پاک‌سازی مقادیر/توکن‌ها، اعلام `null` و حذف شنوندگان |

- هر `register` یک توکن اختصاصی دارد: ثبت مجدد همان نام، مقدار را جایگزین می‌کند و `Cleanup` ثبت قدیمی مقدار جدید را حذف نمی‌کند.
- `Cleanup` هر ثبت idempotent است و فقط اگر توکن و مقدار همچنان همان باشند حذف می‌کند.
- خطای شنونده خورده می‌شود و در صورت وجود، `onObserverError` فراخوانی می‌شود (خطای آن هم خورده می‌شود).
- `legacyMap` برای سازگاری با Map موجود؛ `onObserverError` برای گزارش خطای observer.

### `createScopedRegistry`

`createScopedRegistry<T>(namespace, { fallback? })` نمای Mapمانند روی رجیستری owner فعلی (programmatic/SSR) می‌سازد:

| عضو | توضیح |
|---|---|
| `capture()` | رجیستری owner فعلی را حل می‌کند؛ اگر owner نبود `fallback` یا رجیستری محلی سراسری؛ namespace ناشناخته در owner ⇒ `ZEN-1090` |
| `own(cleanup)` | ثبت cleanup در owner فعلی (اگر owner نباشد no-op) |
| `register(name, value)` | ثبت و برگرداندن Cleanup |
| `set(name, value)` | ثبت بدون نگه‌داشتن Cleanup |
| `get`، `has`، `delete`، `keys`، `values`، `entries`، `clear`، `[Symbol.iterator]` | عملیات Mapمانند؛ `delete` همان `unregister` است |

`@zenith/shared/internal` تابع `registerRegistryOwnerProvider(provider, { priority? })` را ارائه می‌دهد که `Cleanup` برمی‌گرداند؛ providerها روی `globalThis` (با `Symbol.for('zenith.shared.registry-owners.v1')`) نگه‌داری می‌شوند تا ورودی ریشه و internal یک فهرست واحد ببینند. `resolveOwner` از آخرین provider (بالاترین `priority`) شروع می‌کند.

## خطاها

| کد | معنا |
|---|---|
| `ZEN-1090` | آرگومان/وضعیت نامعتبر: `invariant` falsy، ورودی غیرآبجکت `defineDefaults`، ثبت روی رجیستری disposeشده، نام خالی رجیستری، namespace ناشناختهٔ scoped registry |
| `ZEN-403` | خطای امنیتی `secureId`: طول بایت نامعتبر یا نبود `crypto.getRandomValues` |

## مستندات مرتبط

- [`@zenith/errors`](../errors/README.md) — `ZenithError` و catalog کدهای رزروشده
- [`@zenith/state`](../state/README.md) — `Signal`/`Computed` که `Readable` را برآورده می‌کنند
- [`@zenith/runtime-core`](../runtime-core/README.md) — رجیستری‌ها و `ReferenceRegistry` در App
- [README ریشه](../../README.md)

## مجوز

MIT
