# @zenith/state

موتور واکنش‌گرای (Reactivity) زنیت — بدون وابستگی به DOM و مستقل از محیط (Node، مرورگر، Worker). هستهٔ آن `Signal` با ردیابی خودکار وابستگی، `effect`، `computed` تنبل، درخت مالکیت (`Owner`) برای آزادسازی خودکار، و زمان‌بندی اولویت‌دار از طریق `@zenith/scheduler` است. Batching به‌صورت خودکار در microtask انجام می‌شود.

> وضعیت: برخی fixtureهای هم‌زمانی/SSR/تایپ در مخزن نوشته شده‌اند اما در این محیط اجرا یا کامپایل نشده‌اند؛ این README قرارداد پیاده‌سازی فعلی است.

## ویژگی‌ها

- **Signal:** `get()` (ثبت وابستگی در effect فعال)، `peek()` (بدون ثبت)، `set()`/`update()` با مقایسهٔ `Object.is` و اطلاع به subscriberها بر اساس اولویت هر effect.
- **Effect:** اجرای فوری اولیه برای ثبت وابستگی، پاک‌سازی صف cleanup و فرزندان پیش از هر اجرای مجدد، بازگردانی Context در `finally`، اولویت قابل‌تنظیم و مدیریت خطا.
- **Computed تنبل:** محاسبه در اولین خواندن، وابستگی‌ها در effect اختصاصی خودش، مقدار کش‌شده و `owner` قابل‌کنترل.
- **Owner / Cleanup:** درخت مالکیت برای dispose گروهی و `onCleanup` برگشت‌پذیر؛ Cleanupها idempotent.
- **watch:** نظارت بر یک یا چند منبع، `immediate`/`flush`/`deep`/`once` و cleanup به‌ازای هر callback.
- **createAsync:** وضعیت ناهمگام `{ data, loading, error, refresh, abort, dispose }` با لغو درخواست قبلی و محافظت در برابر پاسخ‌های نامرتب.
- **نمونه‌بودن محیط (SSR concurrent):** Context واکنش‌گرا/owner از طریق providerی که میزبان با `@zenith/state/internal` نصب می‌کند، per-request می‌شود.
- **مشاهده‌گری (devtools):** `SignalObserver` به‌صورت lease-based و رجیستری میراث (منسوخ).
- **خطا:** ادغام با hub واحد `@zenith/errors` (`onError`/`emitError`) و `onEffectError` برای مدیریت خطای effectها.

## نصب و ورود

```bash
npm install @zenith/state
```

```ts
import {
  signal, Signal, untrack,
  createOwner, disposeOwner, getOwner, setOwner, onCleanup,
  effect, setCurrentPriority, getCurrentPriority, onEffectError,
  computed, Computed,
  watch,
  createAsync, asyncComputed,
  isReadable, isWritable, ZENITH_READABLE,
  createRoot,
  batch,
  onError, emitError, errorBoundary, getErrorHistory, clearErrorHistory,
  setErrorLogger, setDevMode, isDevMode,
  Priority,
  setSignalObserver, getSignalObserver,
  DEFAULTS,
  type ReadonlySignal,
  type EffectFn,
  type EffectOptions,
  type WatchSource,
  type WatchCallback,
  type WatchOptions,
  type WatchCleanupRegistrar,
  type AsyncComputeContext,
  type AsyncOptions,
  type AsyncSignal,
  type Owner,
  type Readable,
  type WritableCapability,
  type MaybeSignal,
  type SignalObserver,
  type SignalInfo,
  type InspectedSignal,
  type StateChange,
  type ZenithError,
  type ErrorHandler,
  type ErrorSeverity,
  type ErrorCategory,
} from '@zenith/state';
```

- ورودی اصلی `.` (ESM + CJS).
- **`@zenith/state/internal`** فقط برای میزبان/تست است (`entryLevels` آن `internal` است): `setEffectContextStore`، `isGlobalObservationEnabled`، `resetStateInstanceTrackingForTesting`، `getEffectPriority`، `registerStateInstance`، `resetErrorHubForTesting`، و تایپ‌های `EffectContext`، `Owner`، `EffectSubscriber`. در اپلیکیشن استفاده نکنید.
- `@zenith/state` خودش هیچ API مربوط به Node/DOM import نمی‌کند.

## شروع سریع

```ts test
import {
  signal,
  Signal,
  untrack,
  createOwner,
  disposeOwner,
  getOwner,
  setOwner,
  onCleanup,
  effect,
  setCurrentPriority,
  getCurrentPriority,
  onEffectError,
  computed,
  Computed,
  watch,
  createAsync,
  asyncComputed,
  isReadable,
  isWritable,
  ZENITH_READABLE,
  createRoot,
  batch,
  onError,
  emitError,
  errorBoundary,
  getErrorHistory,
  clearErrorHistory,
  setErrorLogger,
  setDevMode,
  isDevMode,
  Priority,
  setSignalObserver,
  getSignalObserver,
  registerSignal,
  recordStateChange,
  getAllSignals,
  getSignalInfo,
  getStateTimeline,
  onStateChange,
  nameSignal,
  clearRegistry,
  DEFAULTS,
  type ReadonlySignal,
  type EffectOptions,
  type WatchOptions,
  type AsyncSignal,
  type Owner,
  type Readable,
  type WritableCapability,
  type MaybeSignal,
  type SignalObserver,
  type InspectedSignal,
} from '@zenith/state';

// ── Signal ──
const count = signal(0);
const label = new Signal('سلام');
let current = count.get();
count.set(1);
count.update((n) => n + 1);
count.peek();
const untracked: number = untrack(() => count.get());
void current;
void untracked;
const readonlyView: ReadonlySignal<number> = count;
void readonlyView;
label.dispose();

// ── Effect و اولویت ──
const prevPriority = setCurrentPriority('urgent');
const nowPriority: Priority = getCurrentPriority();
void nowPriority;
setCurrentPriority(prevPriority);

const stopEffect = effect(
  () => {
    void count.get();
    onCleanup(() => {
      // آزادسازی هنگام اجرای مجدد یا dispose
    });
  },
  { priority: Priority.high, owner: null, onError: (err) => {
    void err;
  } } satisfies EffectOptions,
);
stopEffect();

const releaseErrorHandler = onEffectError((err, eff) => {
  void err;
  void eff;
});
releaseErrorHandler();

// ── Computed ──
const doubled: ReadonlySignal<number> = computed(() => count.get() * 2);
const doubledValue: number = doubled.get();
void doubledValue;
doubled.peek();
const computedNode: Computed<number> = new Computed(() => count.get() + 1, { owner: null });
computedNode.get();
void computedNode.subscriberCount;

// ── Owner و Cleanup ──
const owner: Owner = createOwner(null);
setOwner(owner);
const removeCleanup = onCleanup(() => {});
removeCleanup();
setOwner(null);
disposeOwner(owner);
const currentOwner: Owner | null = getOwner();
void currentOwner;

const rootResult: number = createRoot((dispose) => {
  const stop = effect(() => {
    void count.get();
  });
  stop();
  dispose();
  return 42;
});
void rootResult;

// ── watch ──
const watchOptions: WatchOptions = { immediate: true, flush: 'sync', deep: false, once: false };
const stopWatch = watch(
  count,
  (value, oldValue, registerCleanup) => {
    void value;
    void oldValue;
    registerCleanup(() => {});
  },
  watchOptions,
);
stopWatch();

const stopMultiWatch = watch(
  [count, label] as const,
  (values, oldValues) => {
    void values;
    void oldValues;
  },
  { flush: 'post' },
);
stopMultiWatch();

// ── createAsync ──
const asyncSignal: AsyncSignal<number> = createAsync(
  async ({ signal: abortSignal }) => {
    void abortSignal;
    return 10;
  },
  { initial: 0, keepPrevious: true, immediate: true, onError: (error) => {
    void error;
  } },
);
await asyncSignal.refresh();
const asyncData: number | undefined = asyncSignal.get();
void asyncData;
void asyncSignal.data.get();
void asyncSignal.loading.get();
void asyncSignal.error.get();
asyncSignal.abort();
asyncSignal.dispose();
const aliasAsync: AsyncSignal<number> = asyncComputed(async () => 1, { immediate: false });
aliasAsync.dispose();

// ── نوع‌ها و برند ──
const readable: Readable<number> = count;
const readableFlags: boolean[] = [isReadable(count), isWritable(count)];
void readableFlags;
const branded: boolean = (count as unknown as Record<symbol, unknown>)[ZENITH_READABLE] === true;
void branded;
const maybe: MaybeSignal<number> = count;
void maybe;
const writableCap: WritableCapability | null = isWritable(count) ? (count as WritableCapability) : null;
void writableCap;

// ── batch (منسوخ و no-op) ──
batch(() => {
  count.set(2);
});

// ── خطا ──
const offError = onError((err) => {
  void err;
});
const emitted = emitError({ message: 'نمونه', category: 'reactivity', severity: 'error' });
void emitted;
const safe = errorBoundary((n: number) => n * 2, 'runtime');
void safe(2);
setErrorLogger(null);
setDevMode(true);
const dev: boolean = isDevMode();
void dev;
getErrorHistory();
clearErrorHistory();
offError();

// ── مشاهده‌گر و رجیستری (منسوخ‌ها) ──
const observer: SignalObserver = {
  onCreate: (sig, name) => {
    void sig;
    void name;
  },
  onChange: (sig, oldValue, newValue) => {
    void sig;
    void oldValue;
    void newValue;
  },
};
const removeObserver = setSignalObserver(observer);
getSignalObserver();
removeObserver();

// رجیستری میراث منسوخ است (ZEN-DEPR-027..034) — فقط برای سازگاری می‌ماند.
const inspected: InspectedSignal = count;
void registerSignal;
void recordStateChange;
void getAllSignals;
void getSignalInfo;
void getStateTimeline;
void onStateChange;
void nameSignal;
void clearRegistry;
void inspected;

const defaults: { readonly immediate: boolean; readonly flush: 'sync' } = DEFAULTS;
void defaults;
```

## Signal

| نماد | امضا | توضیح |
|---|---|---|
| `signal<T>` | `(initialValue: T, options?: { readonly?: boolean }) => Signal<T>` | ساخت Signal. `readonly` پیش‌فرض `false`؛ `set` روی readonly با `developerError` و کد `ZEN-907` خطا می‌دهد. |
| `new Signal<T>` | `(initialValue: T, options?: { readonly?: boolean })` | همان سازنده؛ روی prototype برند `ZENITH_READABLE` را دارد. |
| `get()` | `() => T` | اگر effect فعالی وجود داشته باشد، این Signal را به subscriberهای آن اضافه و dependency ثبت می‌کند. |
| `peek()` | `() => T` | خواندن بدون ثبت وابستگی. |
| `set(value)` | `(newValue: T) => void` | اگر `Object.is(قدیم, جدید)` باشد کاری نمی‌کند؛ در غیر این صورت مقدار را عوض و subscriberها را با اولویت خودشان schedule می‌کند. |
| `update(fn)` | `(fn: (current: T) => T) => void` | مقدار جدید را از تابع می‌گیرد؛ در صورت برابری `Object.is` اطلاع نمی‌دهد. |
| `dispose()` | `() => void` | subscriberها را پاک و به observer `onDispose` اطلاع می‌دهد. مقادیر Signal خام پس از dispose همچنان قابل `set` هستند (خواندن/نوشتن native حفظ می‌شود). |
| `removeSubscriber(eff)` | `(eff: EffectSubscriber) => void` | حذف دستی یک subscriber. |
| `subscriberCount` | getter `number` | تعداد subscriberها (`@internal`؛ برای دیباگ/DevTools). |
| `untrack<T>` | `(fn: () => T) => T` | اجرای `fn` بدون ثبت وابستگی؛ Context قبلی در `finally` بازگردانده می‌شود. |
| `ReadonlySignal<T>` | `Pick<Signal<T>, 'get' \| 'peek' \| 'subscriberCount' \| 'removeSubscriber' \| 'dispose'>` | نمای فقط‌خواندنی واقعی (شامل `update` نیست). |

## Effect

```ts
effect(fn: () => void, options?: Priority | string | EffectOptions): () => void
```

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `priority` | `Priority \| string` | اولویت Context فعلی (`normal`) | نام‌های `'urgent'`, `'high'`, `'normal'`, `'low'`, `'idle'` یا عدد `Priority` (شامل `0` به‌عنوان urgent) |
| `owner` | `Owner \| null` | ارث‌بری از Context فعلی | `null` = جدا از owner محیط؛ owner disposeشده ⇒ effect بی‌اثر (Cleanup no-op) |
| `onError` | `(err: Error) => void` | — | در خطای اجرا (پس از `emitError`) صدا زده می‌شود |

- `EffectFn` همان `() => void` است؛ مقدار برگشتی callback نادیده گرفته می‌شود (Cleanup را از `onCleanup` یا تابع برگشتی `effect` بگیرید).
- بلافاصله یک‌بار اجرا می‌شود؛ پیش از هر اجرای مجدد ownerهای فرزند اجرای قبلی dispose و صف cleanup خالی می‌شود.
- در خطا: cleanupهای جزئی اجرا، owner این effect dispose، `emitError` با دستهٔ `'reactivity'` ثبت، سپس `onError` و در صورت وجود `onEffectError` handler صدا زده می‌شود؛ بدون handler خطا rethrow می‌شود.
- `effect(...)` تابع Cleanup idempotent برمی‌گرداند (dispose owner).
- `setCurrentPriority(priority)` اولویت پیش‌فرض را در Context فعلی تنظیم و اولویت قبلی را برمی‌گرداند (مستقل بین درخواست‌های هم‌زمان). `getCurrentPriority()` مقدار فعلی را می‌دهد.
- `onEffectError(handler | null)` یک Cleanup idempotent برمی‌گرداند؛ handler فقط اگر هنوز همان handler ثبت باشد پاک می‌شود. با فعال بودن handler، effect خطادار از گراف خارج و خطا تحویل داده می‌شود (بدون crash).

## Computed

```ts
computed<T>(computation: () => T, options?: { owner?: Owner | null }): ReadonlySignal<T>
```

- **تنبل:** تا اولین `get()`/`peek()` محاسبه نمی‌شود؛ محاسبه داخل effect اختصاصی خودش وابستگی‌ها را دنبال می‌کند.
- **مالکیت:** به‌طور پیش‌فرض از owner فعلی ارث می‌برد؛ بنابراین computedی که داخل یک effect ساخته شود با اجرای مجدد آن effect dispose می‌شود. برای longevity مستقل `{ owner: null }` بدهید (در dev یک‌بار هشدار خواندن snapshot کهنه می‌دهد).
- **خطای اولیه:** خطای اولین محاسبه بدون تغییر بازپرتاب و وابستگی‌های جزئی آزاد می‌شوند و در صورت زنده بودن قابل تلاش مجدد است. مقدار `undefined` پرتاب‌شده نیز حفظ می‌شود.
- **مقداردهی بازگشتی:** `developerError`.
- **dispose نهایی:** مقدار محاسبه‌شدهٔ قبلی به‌صورت snapshot بدون اشتراک خوانده می‌شود؛ خواندن computed disposeشده‌ای که هرگز مقدار نگرفته خطا می‌دهد.
- کلاس `Computed<T>` پیاده‌ساز `ReadonlySignal<T>` است: `get()`، `peek()`، `subscriberCount`، `removeSubscriber()`.

## Owner و Cleanup

`Owner = { id?: string; parent?: Owner | null; children: Set<Owner>; cleanup: Set<() => void>; disposed: boolean }`

| نماد | امضا | توضیح |
|---|---|---|
| `createOwner` | `(parent?: Owner \| null) => Owner` | حذف/`undefined` = ارث‌بری از owner فعلی؛ `null` = ریشهٔ جدا. owner والد disposeشده ⇒ owner جدا و disposeشده برمی‌گردد. |
| `disposeOwner` | `(owner: Owner) => void` | idempotent؛ ابتدا فرزندان و سپس cleanupها (best-effort، خطاهای cleanup بلعیده می‌شوند) در Context ساخت اجرا می‌شوند. |
| `getOwner` / `setOwner` | `() => Owner \| null` / `(owner: Owner \| null) => void` | خواندن/تنظیم owner فعلی در Context. |
| `onCleanup` | `(fn: () => void) => () => void` | ثبت `fn` روی owner فعلی؛ Cleanup برگشتی فقط همین ثبت را حذف می‌کند. اگر owner Disposeشده باشد `fn` فوراً اجرا و Cleanup no-op برمی‌گردد؛ بدون owner نیز Cleanup no-op. |
| `createRoot` | `<T>(fn: (dispose: () => void) => T) => T` | ریشهٔ detached و همگام؛ پس از `await` مالکیت خودکار ایجاد نمی‌شود. در خطا root dispose و خطا rethrow می‌شود؛ owner محیط در `finally` بازمی‌گردد. |

> `onCleanup` به owner وابسته است نه per-execution؛ برای cleanup به‌ازای هر اجرا از رجیستری سوم callback در `watch` استفاده کنید.

## watch

| امضا | توضیح |
|---|---|
| `watch<T>(source: WatchSource<T>, cb: WatchCallback<T, T \| undefined>, options?: WatchOptions): () => void` | نظارت بر یک منبع. `WatchSource<T> = Readable<T> \| (() => T)`. |
| `watch<T extends readonly WatchSource<unknown>[]>(sources: [...T], cb, options?): () => void` | نظارت بر چند منبع؛ callback تاپل مقادیر و تاپل قبلی (`undefined` در اجرای اول) می‌گیرد. |

`WatchCallback<V, OV> = (newValue: V, oldValue: OV, onCleanup: WatchCleanupRegistrar) => void`؛ `WatchCleanupRegistrar = (cleanupFn: () => void) => void`.

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `immediate` | `boolean` | `false` | اجرای فوری callback با مقدار اولیه و `oldValue = undefined` |
| `flush` | `'pre' \| 'post' \| 'sync'` | `'pre'` | `'pre'` → `Priority.normal`، `'post'` → `Priority.low`، `'sync'` → `Priority.high` |
| `deep` | `boolean` | `false` | پیمایش عمیق برای تغییرات درونی |
| `once` | `boolean` | `false` | توقف خودکار پس از اولین فراخوانی callback |

- بدنهٔ callback `untrack` شده است (خواندن Signal داخل callback وابستگی نمی‌سازد).
- cleanup ثبت‌شده با آرگومان سوم پیش از callback بعدی و هنگام stop اجرا می‌شود؛ تابع برگشتی idempotent است.
- مقایسهٔ ساده با `Object.is` (برای چند منبع، مقایسهٔ عنصر‌به‌عنصر)؛ `deep` از گراف مشاهدهٔ приватی استفاده می‌کند.
- **deep:** چرخه‌ها، `bigint`، تابع‌ها و نمادها را بدون `toJSON` هندل می‌کند و هویت کلاس/بومی را حفظ می‌کند؛ سقف ۱۰٬۰۰۰ گره/مقدار دارد و جایگزین اعتبارسنجی mutating روی `Proxy`/`Map`/`Set` دلخواه نیست. برای تغییر درجای تودرتو ممکن است `oldValue` همان آبجکت `newValue` باشد. اگر getter یا cleanup قبلی watch را dispose کند، پیمایش/فراخوانی بعدی متوقف می‌شود.
- cleanup callback و stop با dispose والد هماهنگ‌اند؛ watch `immediate` + `once` اشتراک اولیه را آزاد می‌کند.

## createAsync / asyncComputed

```ts
createAsync<T>(
  fn: (ctx: { signal: AbortSignal }) => Promise<T> | T,
  options?: AsyncOptions<T>,
): AsyncSignal<T>
```

`asyncComputed` نام مستعار `createAsync` است.

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `initial` | `T` | `undefined` | مقدار اولیهٔ `data` پیش از اولین resolve |
| `keepPrevious` | `boolean` | `true` | حفظ `data` قبلی هنگام بارگذاری مجدد؛ `false` ⇒ بازگشت به `initial` در اجراهای بعد از اولی |
| `immediate` | `boolean` | `true` | اجرای فوری در ساخت؛ `false` ⇒ تا `refresh()` اجرا نمی‌شود |
| `onError` | `(error: unknown) => void` | — | callback خطا (به‌جز `AbortError`) |

`AsyncSignal<T>` شامل: `[ZENITH_READABLE]: true`، `data: ReadonlySignal<T | undefined>`، `loading: ReadonlySignal<boolean>`، `error: ReadonlySignal<unknown>` (شروع `null`)، `get(): T | undefined`، `refresh(): Promise<T | undefined>`، `abort(): void`، `dispose(): void`. در صورت وجود `Symbol.dispose` در runtime، `[Symbol.dispose] = dispose` نیز **در runtime** ست می‌شود (در تایپ عمومی نیست).

رفتار:

- خواندن Signalها داخل `fn` وابستگی ایجاد می‌کند؛ تغییر وابستگی درخواست قبلی را `abort()` و اجرای جدید را آغاز می‌کند.
- هر اجرا نسخه (version) و `AbortController` مخصوص دارد؛ نتیجهٔ دیررس/قدیمی نادیده گرفته می‌شود.
- `loading` در شروع `true` و در پایان `false`؛ `error` در شروع `null` و در خطا مقدار می‌گیرد.
- `AbortError` خطا محسوب نمی‌شود؛ فقط `loading` را `false` می‌کند و `data`/`error` را تغییر نمی‌دهد.
- پرتاب همگام `fn` در `error` ذخیره و `onError` صدا زده می‌شود؛ promise برگشتی `refresh` با دادهٔ فعلی resolve می‌شود.
- `dispose`/dispose شدن owner والد: درخواست فعال abort، `loading` false و نوشتن‌های بعدی سرکوب می‌شوند. ساخت زیر owner Disposeشده `developerError` می‌دهد.
- `refresh()` اثر قبلی را متوقف و effect جدیدی با owner خودش اجرا می‌کند؛ Promise نتیجه را برمی‌گرداند.
- کار async پس از `await` به‌طور خودکار owner محیط را نمی‌گیرد؛ برای lifetime صریح از یک owner/درخواست مشخص استفاده کنید.

## کمکی‌های قابلیت واکنش‌گرا

| نماد | امضا | توضیح |
|---|---|---|
| `ZENITH_READABLE` | `symbol` (`Symbol.for('zenith.readable')`) | برند روی prototype `Signal`/`Computed` برای تشخیص بین‌بیلدی |
| `Readable<T>` | `{ get(): T }` | حداقل قرارداد خواندنی |
| `isReadable(v)` | `(v: unknown) => v is Readable<unknown>` | تابع `get` دارد و یا برند readable دارد یا (سازگاری قدیمی) تابع `set` |
| `isWritable(v)` | `(v: unknown) => v is WritableCapability` | فقط وجود تابع `set` را بررسی می‌کند؛ وجود `get` یا نوع مقدار پذیرفته‌شده را اثبات نمی‌کند |
| `WritableCapability` | `{ set(value: never): unknown }` | قابلیت نوشتن نامعلوم؛ برای مقدارهای ناشناخته نباید مقدار دلخواه فرستاد |
| `MaybeSignal<T>` | `T \| Readable<T>` | alias محلی برابر ساختاری `MaybeReactive` در `@zenith/shared` (DEC-021: import از shared نداریم) |

## batch (منسوخ)

`batch(fn: () => void): void` — از فاز ۷ به بعد **no-op** است و فقط `fn` را اجرا می‌کند (Scheduler خودکار در microtask batch می‌کند). استفاده از آن منسوخ است و در dev یک‌بار با `logger.warnOnce` هشدار می‌دهد. `isBatching`/`addEffectToBatch` داخلی‌اند و از ورودی اصلی صادر نمی‌شوند. برای اجرای همگام effectها از `flushSync()` در `@zenith/scheduler` استفاده کنید.

## خطا و مشاهده‌گر

### مدل خطای واحد (`@zenith/errors`)

| نماد | امضا | توضیح |
|---|---|---|
| `onError` | `(handler: ErrorHandler) => () => void` | ثبت handler روی hub؛ Cleanup حذف می‌کند. `ErrorHandler = (error: ZenithError) => void`. |
| `emitError` | `(input) => ZenithError` | ثبت خطا در history و ارسال به handlerها/logger. |
| `getErrorHistory` / `clearErrorHistory` | `() => ReadonlyArray<ZenithError>` / `() => void` | تاریخچهٔ خطاهای hub. |
| `setErrorLogger` | `(sink \| null) => void` | تعیین sink خروجی خطاها. |
| `setDevMode` / `isDevMode` | `(enabled: boolean) => void` / `() => boolean` | حالت توسعهٔ hub. |
| `ZenithError` (type)، `ErrorHandler`، `ErrorSeverity` (`'error' \| 'warning' \| 'info'`)، `ErrorCategory` | — | نوع‌ها؛ `ZenithError` در state فقط alias منسوخ برای کلاس `@zenith/errors` است. |
| `errorBoundary(fn, category, context?)` | wrapper | **منسوخ (#115)**: `try/catch` + `emitError`؛ categoryهای قدیمی lowercase (`'expression'`, `'runtime'`, `'reactivity'`, `'directive'`, `'ssr'`, `'security'`, `'resource'`, `'router'`, `'form'`, `'compiler'`) به دسته‌های PascalCase نگاشت می‌شوند؛ در خطا `undefined` برمی‌گرداند. |

خطاهای effect به hub با `category: 'reactivity'`، `severity: 'error'` و `context.effectOwnerId` فرستاده می‌شوند.

### SignalObserver

```ts
interface SignalObserver {
  onCreate?<T>(sig: Signal<T>, name?: string): void;
  onChange?<T>(sig: Signal<T>, oldValue: T, newValue: T): void;
  onDispose?<T>(sig: Signal<T>): void;
  onName?<T>(sig: ReadonlySignal<T>, name: string): void;
}
```

- `setSignalObserver(observer | null)` یک Cleanup idempotent برای **همان نصب** برمی‌گرداند (نه برابری شیء). نصب‌های هم‌زمان همان شیء مستقل‌اند؛ حذف خارج از ترتیب فقط نصب خودش را برمی‌دارد؛ `null` موقتاً بی‌صدا می‌کند. هر نصب باید Cleanup خود را آزاد کند.
- `getSignalObserver()` observer فعلی را برمی‌گرداند.
- `isGlobalObservationEnabled()` (داخلی) سیاست میزبان را به observerها منتقل می‌کند؛ Node SSR پیش از ساخت Signalها اطلاع‌رسانی سراسری را خاموش می‌کند.
- `__ZENITH_DEVTOOLS__ = false` می‌تواند رجیستری میراث را حتی در dev خاموش کند.

### رجیستری میراث (همه منسوخ — #147، حذف در ۲.۰)

جانشین: APIهای `@zenith/devtools-core`.

| نماد | کد منسوخ‌سازی | معادل در devtools-core |
|---|---|---|
| `registerSignal(sig, name?)` | `ZEN-DEPR-027` | `registerSignal` / `installDevtoolsCore` |
| `recordStateChange(...)` | `ZEN-DEPR-028` | `recordStateChange` |
| `getAllSignals()` | `ZEN-DEPR-029` | `getAllSignals` |
| `getSignalInfo(id)` | `ZEN-DEPR-030` | `getSignalInfo` |
| `getStateTimeline(limit = 100)` | `ZEN-DEPR-031` | `getTimeline` |
| `onStateChange(cb)` | `ZEN-DEPR-032` | `onStateChange` |
| `nameSignal(sig, name)` | `ZEN-DEPR-033` | `nameSignal` |
| `clearRegistry()` | `ZEN-DEPR-034` | `clearRegistry` |

- تایپ‌های `SignalInfo` و `StateChange` نیز منسوخ‌اند (به ترتیب `ZEN-DEPR-029` و `ZEN-DEPR-031`). `InspectedSignal = Pick<Signal<unknown>, 'get' \| 'peek' \| 'subscriberCount' \| 'removeSubscriber' \| 'dispose'>`.
- رجیستری یک **نمای Context-محور** است نه process-wide؛ Signal مشترک بین Contextها در weak association نگه داشته می‌شود و نوشتن‌ها به viewهای زندهٔ ثبت‌شده اطلاع می‌دهند. `recordStateChange` دستی در view انتخاب‌شده ثبت می‌کند.
- IDها در کل process افزایشی‌اند و با clear به عقب برنمی‌گردند؛ حداکثر timeline ۱۰۰۰ رکورد است؛ پاک‌سازی Signalهای disposeشده هر ۶۰ ثانیه؛ خواندن‌های تشخیصی untrack هستند. handlerهای listener با token ثبت می‌شوند؛ reset/حذف در حین dispatch snapshot اثر می‌کند و افزوده‌ها از رویداد بعدی فعال می‌شوند.
- میزبان‌ها می‌توانند `EffectContext.registerDisposal` را برای کل عمر میزبان تأمین کنند؛ بازنشستگی رکوردها/timeline/listenerها را پاک و فعال‌سازی مجدد را رد می‌کند.

## DEFAULTS

```ts
DEFAULTS = Object.freeze({ immediate: true, flush: 'sync' })
```

> **مغایرت شناخته‌شده:** این آبجکت صادر می‌شود اما پیش‌فرض واقعی توابع متفاوت است:
> - `watch`: `{ immediate: false, flush: 'pre', deep: false, once: false }` (نه `immediate: true` و نه `flush: 'sync'`).
> - `createAsync`: `{ keepPrevious: true, immediate: true }` (`immediate: true` مطابقت دارد).
>
> مقدار `DEFAULTS` را به‌عنوان قرارداد اجرایی فرض نکنید؛ از جدول‌های بالا استفاده کنید.

## Context میزبان (`@zenith/state/internal`)

`EffectContext` شامل `{ owner, activeEffect, priority?, globalObservation?, registerDisposal?, bind?, activeCleanupRegistration }` است. میزبان می‌تواند با `setEffectContextStore(provider)` برای هر درخواست/دامنه Context جدا بدهد (به‌خصوص SSR هم‌زمان). `bind` در صورت نیاز Context اجرایی native را در زمان **ثبت** می‌گیرد و باید تابع همگامی برگرداند که callback را همگام با همان نتیجه/استثنا اجرا کند. State خودش هیچ API مربوط به Node/DOM import نمی‌کند.

## خطاها و کدها

| کد | نماد | توضیح |
|---|---|---|
| `ZEN-907` | `INTERNAL_DEVELOPER_ERROR` | `set` روی Signal فقط‌خواندنی، مقداردهی computed disposeشده، مقداردهی بازگشتی computed، ساخت async زیر owner disposeشده، خواندن/ارزیابی computed disposeشده |
| `ZEN-0301` | هشدار runtime | بارگذاری بیش از یک نسخهٔ `@zenith/state` در یک process (از `registerStateInstance` داخلی) |

## محدودیت‌ها و نکات

- `onCleanup` به owner وابسته است، نه اجرای مجدد effect؛ برای cleanup هر اجرای callback در `watch` از آرگومان سوم استفاده کنید.
- `createRoot(async () => { await …; effect(...) })` مالکیت خودکار بعد از `await` ایجاد نمی‌کند؛ owner را صریح مدیریت کنید.
- `Signal` خام پس از `dispose()` همچنان قابل `set` است؛ فقط subscriberها پاک می‌شوند. `Computed` پس از dispose نهایی است.
- `batch()` منسوخ و no-op است؛ برای اجرای همگام از `flushSync()` استفاده کنید.
- رجیستری میراث و observer hooks قدیمی برای سازگاری‌اند؛ برای ابزار توسعه از `@zenith/devtools-core` استفاده کنید.
- fixtureهای هم‌زمانی/SSR/تایپ و consumer integration در مخزن نوشته شده‌اند اما در این محیط اجرا/کامپایل نشده‌اند؛ رفتار نهایی نیازمند اعتبارسنجی است.

## مستندات مرتبط

- [`@zenith/scheduler`](../scheduler/README.md) — `Priority`، `scheduleEffect`، `flushSync`
- [`@zenith/errors`](../errors/README.md) — hub خطا و `developerError`
- [`@zenith/logger`](../logger/README.md) — `warnOnce` و هشدارهای dev
- [`@zenith/shared`](../shared/README.md) — `MaybeReactive`/`Cleanup` (از نظر ساختاری هم‌معنا)
- [`@zenith/devtools-core`](../devtools-core/README.md) — جانشین رجیستری میراث
- [`@zenith/runtime-core`](../runtime-core/README.md) — استفاده از state در رندر و effectها
- [docs/OPTIONS-REFERENCE.md](../../docs/OPTIONS-REFERENCE.md)
- [README ریشه](../../README.md)

## مجوز

MIT
