# @zenith/error-boundary

مرز خطای محلی (`zen-error`) و لایهٔ گزارش خطا — خطاهای زمان اجرا را در محدودهٔ یک عنصر می‌گیرد، UI جانشین (fallback) نشان می‌دهد، تلاش مجدد با backoff انجام می‌دهد و گزارش‌ها را با حذف PII به reporterهای بیرونی می‌فرستد.

> `#115 (DEC-031)`: مدل خطا یکپارچه است — این پکیج listener/history موازی ندارد؛ `onError`/`reportError`/`getErrorHistory`/`ZenithError` wrapper روی hub واحد در `@zenith/errors` هستند و `errorSignal` فقط سیگنال واکنشی «آخرین خطا» را فراهم می‌کند.

## نصب و ورود

```bash
npm install @zenith/error-boundary
```

```ts
import {
  // hub و signal
  errorSignal, onError, reportError, clearError, clearErrorBoundary, getErrorHistory,
  // گزارش‌گر بیرونی
  addReporter, redactPIIValue, ZenithError, DEFAULTS,
  // مرز محلی
  processErrorBoundary, showFallback, recoverFromError, resetErrorBoundary,
  type ZenithErrorInfo, type ExternalErrorReport, type ExternalErrorReporter,
  type ErrorReporterOptions, type ErrorBoundaryOptions, type ErrorBoundaryRetryOptions,
} from '@zenith/error-boundary';
```

## شروع سریع

```ts test
import {
  onError,
  reportError,
  errorSignal,
  clearError,
  addReporter,
  redactPIIValue,
  DEFAULTS,
} from '@zenith/error-boundary';

const off = onError((err) => void err.code);
reportError(new Error('boom'), 'manual', { expression: '$user.name' });

const last = errorSignal.get(); // ZenithError | null
clearError(); // signal را null می‌کند (history دست‌نخورده می‌ماند)

const stopReporter = addReporter(
  (report) => void report.code, // ExternalErrorReporter (sync یا async)
  { redactPII: true, enrichContext: () => ({ route: '/checkout' }) },
);
stopReporter(); // Cleanup idempotent
off();

const safe = redactPIIValue({ token: 'abc', email: 'user@example.com' });
export const ok = DEFAULTS.redactPII === true && last !== null && typeof safe === 'object';
```

```html test
<div zen-error
     zen-error-fallback="<p>مشکل پیش آمد</p>"
     zen-error-retry='{"attempts": 2, "delay": 200, "factor": 2}'>
  <span zen-text="$user.name"></span>
  <template zen-fallback>
    <p>مشکل پیش آمد</p>
    <button type="button" onclick="this.closest('[zen-error]') && (this.closest('[zen-error]').dispatchEvent(new CustomEvent('zen-error-recover')))">تلاش دوباره</button>
  </template>
</div>
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `errorSignal` | `Signal<ZenithErrorInfo \| null>` | آخرین خطای hub؛ هر خطای directive/effect/scheduler/reportError آن را به‌روز می‌کند |
| `onError` | `(handler: (err: ZenithError) => void) => () => void` | ثبت listener روی hub؛ `Cleanup` idempotent |
| `reportError` | `(error: unknown, source: string, context?: { expression?: string; element?: HTMLElement }) => void` | گزارش خطا با غنی‌سازی `source`/`expression`/`element` به hub واحد |
| `clearError` | `() => void` | `errorSignal` را `null` می‌کند (history پاک نمی‌شود) |
| `clearErrorBoundary` | `() => void` | پاک‌سازی کامل برای تست‌ها: history، listenerهای hub و signal |
| `getErrorHistory` | `() => ZenithError[]` | تاریخچهٔ خطاهای hub |
| `addReporter` | `(reporter: ExternalErrorReporter, options?: ErrorReporterOptions) => () => void` | ثبت گزارش‌گر بیرونی (Sentry/OpenTelemetry/…) با حذف PII و fault isolation؛ `Cleanup` idempotent |
| `redactPIIValue` | `(value: unknown, extraKeys?: ReadonlySet<string>, seen?: WeakSet<object>) => unknown` | حذف بازگشتی فیلدهای حساس، ایمیل‌ها و `Bearer …` از یک مقدار |
| `ZenithError` | کلاس | همان کلاس `ZenithError` از `@zenith/errors` |
| `DEFAULTS` | `Readonly<{ redactPII: boolean }>` | `{ redactPII: true }` |
| `processErrorBoundary` | `(el, { processChildren, disposes, ...options }) => () => void` | پردازشگر دایرکتیو `zen-error`؛ امضای positional `(el, processChildren, disposes, options?)` منسوخ (`#55`) |
| `showFallback` | `(el: HTMLElement, fallback: string) => void` | جایگزینی `innerHTML` عنصر با fallback |
| `recoverFromError` | `(el: HTMLElement) => void` | پاک‌کردن خطای فعلی، بازگردانی HTML اولیه، پردازش دوبارهٔ فرزندان و ارسال رویداد `zen-error-recover` (bubbles) |
| `resetErrorBoundary` | `(el: HTMLElement) => void` | صفر کردن شمارندهٔ تلاش مجدد + `recoverFromError` |

### گزینه‌های `ErrorBoundaryOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `retry.attempts` | `number` | `0` | تعداد تلاش مجدد خودکار (`#134`) |
| `retry.delay` | `number` (ms) | `200` | فاصلهٔ پایهٔ تلاش مجدد |
| `retry.factor` | `number` | `2` | ضریب backoff؛ انتظار تلاش n اُم = `delay * factor ^ n` |
| `fallback` | `string \| ((error: unknown) => string)` | تمپلیت `zen-fallback` یا ویژگی `zen-error-fallback` یا `<div…>⚠️ خطایی رخ داد</div>` | محتوای HTML جایگزین؛ تابع، خطا را می‌گیرد و رشته برمی‌گرداند |

### گزینه‌های `ErrorReporterOptions` (`addReporter`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `redactPII` | `boolean` | `true` | حذف کلیدهای حساس و الگوهای ایمیل/`Bearer` از context و message |
| `redactKeys` | `string[]` | — | نام کلیدهای حساس اضافه (مقایسهٔ case-insensitive، بدون `-`/`_`) |
| `enrichContext` | `Record<string, unknown> \| (() => Record<string, unknown>)` | — | context ثابت یا پویا برای افزودن به گزارش (مثل `route`، `release`) |

کلیدهای حساس پیش‌فرض شامل `password`، `passwd`، `pwd`، `token`، `accesstoken`، `refreshtoken`، `idtoken`، `secret`، `clientsecret`، `authorization`، `cookie`، `set-cookie`، `apikey`، `api_key`، `ssn`، `creditcard`، `cardnumber` است. مقدار حساس ⇒ `'[REDACTED]'`، ایمیل ⇒ `'[REDACTED_EMAIL]'`، `Bearer …` ⇒ `'Bearer [REDACTED]'`، مرجع چرخه‌ای ⇒ `'[Circular]'` و گره DOM ⇒ `'[DOMElement:TAG]'`.

`ExternalErrorReport`: `{ code, category, message, source?, expression?, context, timestamp, error }`. خطای sync یا reject شدن reporter هرگز به برنامه نشت نمی‌کند (fault-isolated).

## دایرکتیو `zen-error`

```html test
<div zen-error zen-error-retry="3">
  <span zen-text="$user.name"></span>
  <template zen-fallback><p>خطا در نمایش</p></template>
</div>
```

| attribute / template | توضیح |
|---|---|
| `zen-error` | فعال‌سازی مرز خطای محلی (در `walk-tree` به `processErrorBoundary` dispatch می‌شود) |
| `<template zen-fallback>` | محتوای fallback (پس از برداشت از DOM حذف می‌شود) |
| `zen-error-fallback="html"` | fallback جایگزین وقتی template نباشد |
| `zen-error-retry` | عدد ⇒ تعداد تلاش مجدد؛ یا JSON `{"attempts","delay","factor"}` (خوانده‌شده با `parseJsonAttr`؛ JSON خراب فقط هشدار می‌دهد) |

رفتار: با خطای عضوی از زیردرخت، فرزندان dispose می‌شوند؛ اگر شمارندهٔ تلاش کمتر از `attempts` باشد `recoverFromError` پس از backoff زمان‌بندی می‌شود، در غیر این صورت fallback نمایش داده می‌شود. `Cleanup` برگشتی (idempotent) unsubscribe و تایمرها و فرزندان را پاک می‌کند. برای بازیابی دستی، در fallback دکمه‌ای بسازید که `recoverFromError(el)` را صدا بزند یا `resetErrorBoundary(el)` برای شروع مجدد تلاش‌ها.

## مستندات مرتبط

- [docs/api/error-management.md](../../docs/api/error-management.md)
- [README ریشه](../../README.md)

## مجوز

MIT
