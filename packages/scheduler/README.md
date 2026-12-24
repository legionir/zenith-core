# @zenith/scheduler

زمان‌بند Effectها با اولویت و اجرای دسته‌ای — `@zenith/state` و `@zenith/runtime-core` از همین صف استفاده می‌کنند. لایهٔ L1، ESM.

## ویژگی‌ها

- **اولویت‌دار:** `Priority.urgent` (0) تا `Priority.idle` (4) — `'urgent' | 'high' | 'normal' | 'low' | 'idle'` هم پذیرفته می‌شود.
- **اجرای microtask و flush دستی:** `scheduleEffect(fn, priority=normal, disposed?)`، `flushSync()` و `nextTick(fn)`.
- **ضد گرسنگی:** مکانیزم aging داخلی (`AGING_THRESHOLD` / `PRIORITY_AGING_RATE`).
- **hookهای قابل تنظیم:** `onEffectScheduled`، `onEffectExecuted`، `onFlushStart`، `onFlushEnd`، `onError`.
- **آداپتور تزریقی:** `configureScheduler(adapter)` برای جایگزینی صف microtask (مثلاً در تست‌ها یا renderer سرور).
- **مهار حلقهٔ بی‌نهایت:** سقف `MAX_FLUSH_ITERATIONS = 100` و گزارش `ZEN-905` از مسیر hub خطا.
- **پاک‌سازی و شمارش:** `hasPendingEffects`، `pendingEffectCount`، `pendingEffectsByPriority`، `afterFlush`.
- **منسوخ‌ها با راهنمای جانشین:** `schedule` (`ZEN-DEPR-025`)، `clearScheduler` (`ZEN-DEPR-063` ⇒ `resetForTesting()` در `@zenith/testing`).

## نصب و ورود

```bash
npm install @zenith/scheduler
```

```ts
import {
  scheduleEffect,
  schedule,
  setEffectDisposal,
  flushSync,
  nextTick,
  hasPendingEffects,
  pendingEffectCount,
  pendingEffectsByPriority,
  clearScheduler,
  afterFlush,
  scheduleMicrotask,
  configureScheduler,
  setSchedulerHooks,
  getSchedulerHooks,
  registerSchedulerInstance,
  Priority,
  type PriorityInput,
  type SchedulerAdapter,
  type SchedulerHooks,
} from '@zenith/scheduler';
```

زیرمسیر `@zenith/scheduler/internal` برای مصرف داخلی فریم‌ورک صادر می‌شود.

## شروع سریع

```ts test
import {
  scheduleEffect,
  setEffectDisposal,
  flushSync,
  nextTick,
  hasPendingEffects,
  pendingEffectCount,
  pendingEffectsByPriority,
  afterFlush,
  scheduleMicrotask,
  configureScheduler,
  setSchedulerHooks,
  getSchedulerHooks,
  registerSchedulerInstance,
  Priority,
  type PriorityInput,
  type SchedulerAdapter,
  type SchedulerHooks,
} from '@zenith/scheduler';

const order: string[] = [];

// زمان‌بندی effect با اولویت:
const fn = () => { order.push('ran'); };
scheduleEffect(fn, Priority.high);
const disposed = () => false;
setEffectDisposal(fn, disposed);

// شمارش و وضعیت صف:
const pending: boolean = hasPendingEffects();
const count: number = pendingEffectCount();
const highCount: number = pendingEffectsByPriority(Priority.high);

// flush همگام:
flushSync();

// afterFlush (Cleanup برمی‌گرداند):
const unfollow = afterFlush(() => { order.push('flushed'); });
unfollow();

// nextTick با اولویت idle:
await nextTick(() => { order.push('tick'); });

// microtask:
await scheduleMicrotask(() => undefined);

// hookها:
const hooks: SchedulerHooks = {
  onEffectScheduled: (effect, priority) => { void effect; void priority; },
  onEffectExecuted: (effect, info) => { void effect; void info; },
  onFlushStart: () => undefined,
  onFlushEnd: () => undefined,
  onError: (error, phase) => { void error; void phase; },
};
setSchedulerHooks(hooks);
const current: SchedulerHooks | null = getSchedulerHooks();
setSchedulerHooks(null);

// آداپتور سفارشی:
const adapter: SchedulerAdapter = {
  schedule: (cb) => { cb(); },
  flush: () => undefined,
};
configureScheduler(adapter);
configureScheduler(null);

// ثبت نسخه (برای هشدار ناسازگاری چند نسخه):
const token = registerSchedulerInstance();

const input: PriorityInput = 'urgent';
void input;

export const summary = {
  order,
  pending,
  count,
  highCount,
  current,
  token,
  idle: Priority.idle,
};
```

## API

### Priority

```ts
enum Priority {
  urgent = 0,
  high = 1,
  normal = 2,
  low = 3,
  idle = 4,
}
type PriorityInput = Priority | 'urgent' | 'high' | 'normal' | 'low' | 'idle';
```

### زمان‌بندی و flush

| نماد | امضا | توضیح |
|---|---|---|
| `scheduleEffect` | `(fn: () => void, priority?: PriorityInput, disposed?: () => boolean) => void` | افزودن effect به صف (به‌ازای fn یکتا) و زمان‌بندی flush microtask؛ اگر fn قبلاً با اولویت کمتر در صف باشد، اولویت بالاتر حفظ می‌شود؛ `disposed()` true ⇒ اجرا نمی‌شود |
| `schedule` | `(fn, priority?) => void` | **منسوخ** (`ZEN-DEPR-025`) — جانشین: `scheduleEffect` |
| `setEffectDisposal` | `(fn: () => void, disposed: () => boolean) => void` | تنظیم بررسیگر disposed برای یک fn |
| `flushSync` | `() => void` | اجرای همگام صف؛ اگر در حال flush باشد بی‌اثر است؛ اگر آداپتور فعال باشد `adapter.flush()` را صدا می‌زند |
| `nextTick` | `(fn: () => void) => void` | برابر `scheduleEffect(fn, Priority.idle)` |
| `hasPendingEffects` | `() => boolean` | آیا اثر معلقی در صف است |
| `pendingEffectCount` | `() => number` | تعداد کل اثرهای معلق |
| `pendingEffectsByPriority` | `(priority: PriorityInput) => number` | تعداد اثرهای معلق یک اولویت |
| `afterFlush` | `(cb: () => void) => Cleanup` | ثبت callback پس از پایان flush؛ Cleanup آن را قبل از اجرا حذف می‌کند |
| `scheduleMicrotask` | `(fn: () => void) => Promise<void>` | اجرای fn در microtask و resolve پس از آن |
| `clearScheduler` | `() => void` | **منسوخ** (`ZEN-DEPR-063`) — جانشین: `resetForTesting()` از `@zenith/testing` |
| `registerSchedulerInstance` | `(token?: object) => number` | ثبت نمونه؛ برای بیش از یک نسخه هشدار یک‌بارهٔ `ZEN-0201` می‌دهد |

### hooks و آداپتور

| نماد | امضا | توضیح |
|---|---|---|
| `setSchedulerHooks` | `(hooks: SchedulerHooks \| null) => void` | ثبت/پاک‌کردن hookها |
| `getSchedulerHooks` | `() => SchedulerHooks \| null` | hookهای فعلی |
| `configureScheduler` | `(adapter: SchedulerAdapter \| null) => void` | جایگزینی/حذف آداپتور |
| `SchedulerAdapter` | `{ schedule(fn: () => void): void; flush(): void }` | قرارداد آداپتور |
| `SchedulerHooks` | `{ onEffectScheduled?; onEffectExecuted?; onFlushStart?; onFlushEnd?; onError? }` | `onEffectExecuted(effect, { priority, durationMs })` یا امضای منسوخ positional |

## رفتار صف

- در هر flush تا `MAX_FLUSH_ITERATIONS` (۱۰۰) تکرار اجرا می‌شود؛ عبور از سقف ⇒ `ZEN-905` از hub خطا و تخلیهٔ صف.
- خطای یک effect با `ZEN-906` گزارش می‌شود و flush متوقف نمی‌شود.
- خطای `afterFlush` هم با `ZEN-905` گزارش می‌شود.
- اولویت‌ها با گذشت زمان (aging) تعدیل می‌شوند تا اولویت‌های پایین گرسنه نمانند.

## خطاها

| کد | معنا |
|---|---|
| `ZEN-905` | حلقهٔ بی‌نهایت در flush (عبور از سقف تکرار) یا خطای `afterFlush` |
| `ZEN-906` | خطای اجرای یک effect |
| `ZEN-0201` | هشدار بارگذاری بیش از یک نسخه از scheduler |
| `ZEN-DEPR-025` | هشدار منسوخ‌بودن `schedule` |
| `ZEN-DEPR-063` | هشدار منسوخ‌بودن `clearScheduler` |

## مستندات مرتبط

- [`@zenith/state`](../state/README.md) — effectها و signalها روی این صف
- [`@zenith/errors`](../errors/README.md) — `emitError` و hub خطا
- [`@zenith/testing`](../testing/README.md) — `resetForTesting()` و flush در تست
- [`@zenith/runtime-core`](../runtime-core/README.md) — flush پس از به‌روزرسانی DOM
- [README ریشه](../../README.md)

## مجوز

MIT
