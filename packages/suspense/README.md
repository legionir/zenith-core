# @zenith/suspense

ردگیری Promise و boundary بارگذاری — `<zen-suspense>` تا حل‌شدن کارهای زیردرخت fallback نشان می‌دهد و کنترلر `createSuspense` برای کد برنامه وضعیت `loading`/`error`/`timeout` را مدیریت می‌کند.

- ردیابی promiseها با `trackPromise` و timeout با `withTimeout`.
- boundaryهای تودرتو (`<zen-suspense>` درون `<zen-suspense>`) به boundary بیرونی هم اطلاع می‌دهند.
- `minDelay` برای جلوگیری از flicker fallback؛ `reset()` برای تلاش دوباره پس از timeout/error.

## نصب و ورود

```bash
npm install @zenith/suspense
```

```ts
import {
  createSuspense,
  createSuspenseContext,
  trackPromise,
  withTimeout,
  processSuspense,
  DEFAULTS,
  type SuspenseController,
  type SuspenseContext,
  type SuspenseContextOptions,
  type SuspenseOptions,
  type SuspenseState,
  type TrackPromiseOptions,
  type WithTimeoutOptions,
  type SuspenseLoadingPhase,
} from '@zenith/suspense';
```

## شروع سریع

```ts test
import {
  createSuspense,
  createSuspenseContext,
  trackPromise,
  withTimeout,
  DEFAULTS,
} from '@zenith/suspense';

// boundary سبک برای بایند کردن مستقیم به promiseها
const ctx = createSuspenseContext({ timeoutMs: 1000, onSettle: (settled) => void settled });
const loading = ctx.signal.get(); // { loading, pendingCount, timedOut, error }

// کنترلر کامل با loading تأخیری و callbackهای ready/error
const ctrl = createSuspense({ timeout: 5000, minDelay: 150, onTimeout: () => {} });
const offReady = ctrl.onReady(() => {});
const offError = ctrl.onError((err) => void err.message);

const fetched = withTimeout(Promise.resolve(42), { ms: 2000, message: 'Request timed out' });
trackPromise(fetched, { suspense: ctx, key: 'request', timeout: 1000 });
ctrl.track(fetched);

offReady();
offError();
ctrl.dispose();
export const timeoutDefault = DEFAULTS.timeout; // 0
```

```html test
<zen-suspense timeout="5000">
  <div class="content" zen-text="$data.title"></div>
  <template zen-fallback><p>در حال بارگذاری...</p></template>
  <template zen-timeout><p>زمان پاسخ طولانی شد.</p></template>
  <template zen-error><p>خطا در دریافت داده</p></template>
</zen-suspense>
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `createSuspenseContext` | `(options?: SuspenseContextOptions) => SuspenseContext` | ساخت زمینهٔ سبک ردیابی؛ امضای positional `(timeoutMs, onSettle)` **منسوخ** (`ZEN-DEPR-065`) |
| `createSuspense` | `(options?: SuspenseOptions) => SuspenseController` | کنترلر Promise/loading با `minDelay`، `onTimeout`، `onReady`/`onError` |
| `trackPromise` | `(promise, options?: TrackPromiseOptions) => Promise<T>` | اتصال promise به boundary؛ امضای قدیمی `(promise, suspense, key, timeout)` منسوخ (`ZEN-DEPR-037`) |
| `withTimeout` | `(promise, options: WithTimeoutOptions) => Promise<T>` | reject با timeout؛ امضای قدیمی `(promise, ms, message)` منسوخ (`ZEN-DEPR-038`) |
| `processSuspense` | `(el, processChildren, context, disposes) => () => void` | پردازشگر دایرکتیو `<zen-suspense>` |
| `DEFAULTS` | `Readonly<{ timeout, minDelay }>` | پیش‌فرض‌های منجمد: `{ timeout: 0, minDelay: 0 }` (ms) |

### گزینه‌های `SuspenseOptions` (`createSuspense`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `timeout` | `number` (ms) | `0` | `0` ⇒ بدون timeout؛ پس از انقضا `onTimeout` یک بار صدا زده می‌شود و `loading` خاموش می‌ماند |
| `minDelay` | `number` (ms) | `0` | تأخیر پیش از `true` شدن `loading` برای جلوگیری از flicker |
| `onTimeout` | `() => void` | — | زمانی که timeout رخ می‌دهد، یک‌بار برای هر چرخهٔ بارگذاری |

### گزینه‌های `SuspenseContextOptions` (`createSuspenseContext`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `timeoutMs` | `number` (ms) | `0` | مهلت کل بارگذاری‌های فعال؛ `<= 0` ⇒ بدون تایمر |
| `onSettle` | `(settled: boolean) => void` | — | همگام و در گذارهای settled↔loading صدا زده می‌شود (برای boundary والد) |

### `SuspenseContext`

| عضو | توضیح |
|---|---|
| `signal: Signal<SuspenseState>` | `{ loading, pendingCount, timedOut, error }` |
| `startLoading(id)` / `stopLoading(id)` | ثبت شروع/پایان یک کار با شناسهٔ دلخواه |
| `reportError(message)` | ثبت خطا (متن) و توقف تایمر؛ اگر کار دیگری فعال باشد `loading` روشن می‌ماند |
| `reportTimeout()` | ثبت timeout بدون خطا |
| `reset()` | پاک‌سازی کامل loading/timeout/error و تایمر |

### `SuspenseController` (خروجی `createSuspense`)

| عضو | نوع | توضیح |
|---|---|---|
| `signal` | `Signal<SuspenseState>` | وضعیت خام زمینه |
| `loading` | `ReadonlySignal<boolean>` | با احترام به `minDelay` روشن می‌شود |
| `error` | `ReadonlySignal<Error \| null>` | آخرین خطای promiseهای ردیابی‌شده |
| `track(promise)` | `(promise: Promise<unknown>) => void` | ردیابی promise؛ پس از `reset()`، نتیجهٔ promiseهای نسل قبلی نادیده گرفته می‌شود |
| `onReady(cb)` / `onError(cb)` | `(cb) => () => void` | callback با تابع لغو ثبت؛ `onReady` وقتی هیچ کاری در جریان نیست و خطا/timeout نیست |
| `reset()` | `() => void` | شروع چرخهٔ جدید (نسل جدید) و پاک‌سازی خطا/loading |
| `dispose()` | `() => void` | توقف timers/effect و پاک‌کردن callbackها (idempotent) |

### `TrackPromiseOptions` و `WithTimeoutOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `suspense` | `SuspenseContext \| SuspenseController` | — | boundary هدف؛ نبودن آن ⇒ فقط (اختیاری) timeout اعمال می‌شود |
| `key` | `string` | `'zen-promise-…'` (شناسهٔ امن) | شناسهٔ کار در `startLoading`/`stopLoading` |
| `timeout` | `number` (ms) | — | پوشش promise با `withTimeout` (`> 0` فقط) |
| `ms` (`WithTimeoutOptions`) | `number` | — (اجباری) | مهلت؛ `<= 0` ⇒ promise بدون تغییر برگردانده می‌شود |
| `message` (`WithTimeoutOptions`) | `string` | `'Operation timed out after ${ms}ms'` | پیام خطای timeout |

> در `trackPromise` اگر خطای promise رخ دهد، `reportError(message)` روی context صدا زده و خطا دوباره throw می‌شود.

## دایرکتیو `<zen-suspense>`

| attribute / template | توضیح |
|---|---|
| `timeout` | مهلت به میلی‌ثانیه (`parseInt`)؛ پیش‌فرض `0` (بدون timeout) |
| `<template zen-fallback>` | محتوای حالت loading |
| `<template zen-timeout>` | محتوای حالت timeout (در نبودش، fallback با متن `Timeout: operation took too long.` و اگر آن هم نبود fallback خالی) |
| `<template zen-error>` | محتوای حالت خطا (در نبودش fallback با متن `Error: …`) |

- فرزندان اصلی درون `.zen-suspense-content` منتقل می‌شوند؛ fallbackها در `.zen-suspense-fallback` / `.zen-suspense-timeout` / `.zen-suspense-error` با `display:none` ساخته می‌شوند و با تغییر وضعیت فقط نمایش آن‌ها عوض می‌شود.
- در context فرزندان، `$suspense` (وضعیت `SuspenseState`) در دسترس است و `__zenith_suspense__` (غیرقابل‌شمارش) به پردازشگرهای داخلی (مثل `zen-fetch`/`zen-resource`) داده می‌شود.
- boundary تودرتو هنگام شروع، خود را در boundary والد `startLoading` و هنگام settle/cleanup `stopLoading` می‌کند تا والد پیش از پایان کارهای داخلی dispose نشود.
- `Cleanup` برگشتی idempotent است و effect و فرزندان را dispose می‌کند.

## مستندات مرتبط

- [ARCHITECTURE.md §۳](../../ARCHITECTURE.md)
- [README ریشه](../../README.md)

## مجوز

MIT
