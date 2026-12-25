# @zenith/testing

ابزارهای تست زنیت برای signalها، effectها، کامپوننت‌ها و دایرکتیوها — harness ریشه‌دار، شمارندهٔ اجرای effect، mock resource/signal، رندر DOM، ممیزی WCAG 2.2 AA، تایمرهای مصنوعی، mock شبکه و مسیریاب، و reset سراسری بین تست‌ها.

- همهٔ ابزارها بدون وابستگی به test runner خاصی کار می‌کنند؛ `zenithMatchers` برای `expect.extend` در Vitest/Jest/Bun است.
- `resetForTesting()` رجیستری‌های سراسری (store، مسیریاب، زمان‌بند، اعلان‌ها…)، هشدارهای deprecation و تاریخچهٔ خطاها را یکجا پاک می‌کند.
- ابزارهای DOM (`render`، `testDirective`، `auditAccessibility`، `expectAccessible`) نیازمند محیط DOM هستند (jsdom/happy-dom/مرورگر).

## نصب و ورود

```bash
npm install -D @zenith/testing
```

```ts
import {
  createTestHarness, trackEffect, waitFor,
  createMockSignal, expectSignal, createMockResource,
  render, zenithMatchers,
  auditAccessibility, expectAccessible,
  registerTestingReset, resetForTesting,
  useFakeTimers, mockFetch, mockHttp, mockRouter,
  testDirective, DEFAULTS,
} from '@zenith/testing';
```

## شروع سریع

```ts test
import {
  createTestHarness,
  trackEffect,
  waitFor,
  createMockSignal,
  expectSignal,
  createMockResource,
  render,
  auditAccessibility,
  expectAccessible,
  registerTestingReset,
  resetForTesting,
  useFakeTimers,
  mockFetch,
  mockRouter,
  testDirective,
  DEFAULTS,
  type RenderResult,
} from '@zenith/testing';

// ۱) harness ریشه‌دار: هر signal/effect/computed داخل آن با dispose پاک می‌شود
const test = createTestHarness();
const count = test.signal(0);
const double = test.computed(() => count.get() * 2);
const tracked = trackEffect(() => count.get());
count.set(5);
test.flush(); // = flushSync
const runs: number = tracked.runCount; // 2
const value: number = double.get(); // 10
tracked.dispose();
test.dispose();

// ۲) mock signal و resource
const mock = createMockSignal(0);
mock.signal.set(1);
const history: number[] = mock.history; // [0, 1]
const sets: number = mock.setCount; // 1
mock.reset();

const user = createMockResource<{ name: string }>();
user.resolve({ name: 'Ali' });
const name: string | undefined = user.data.get()?.name;
user.reject(new Error('network'));
const requests: number = user.requestCount; // 2
user.reset();

// ۳) رندر قالب در DOM
export async function renderView(): Promise<RenderResult> {
  const view = render({ template: '<div zen-text="$name"></div>', state: { name: 'Ali' } });
  view.flush();
  const text: string = view.text();
  void text;
  const audit = auditAccessibility(view.container);
  const passes: number = audit.passes;
  void passes;
  const checked = expectAccessible(view.container, { minImpact: 'serious' });
  void checked;
  view.unmount();
  return view;
}

// ۴) تایمر مصنوعی، شبکه و مسیریاب
const timers = useFakeTimers();
timers.advanceTimersByTime(100);
const now: number = timers.now();
timers.runAllTimers();
timers.restore();

const http = mockFetch(() => ({ status: 200, data: { ok: true } }));
const calls: number = http.calls.length;
http.dispose();

const router = mockRouter('/home');
router.navigate('/users', { replace: true });
const path: string = router.currentPath.get();
router.reset();
router.dispose();

// ۵) تست ایزولهٔ یک دایرکتیو
const bound = testDirective(
  {
    name: 'zen-example',
    bind(el, ctx) {
      el.textContent = String(ctx.eval() ?? ctx.expression);
      return () => {};
    },
  },
  { html: '<div zen-example="name"></div>', state: { name: 'Ali' } },
);
bound.flush();
bound.dispose();

// ۶) reset سراسری بین تست‌ها
const removeHook = registerTestingReset(() => {});
removeHook();
resetForTesting();

export const defaults = DEFAULTS; // { maxViolations: 0, includeWarnings: false, level: 'AA' }
export { runs, value, sets, history, name, requests, calls, path };
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `createTestHarness` | `() => TestHarness & Disposable` | ریشهٔ ایزوله با `dispose()`, `flush()` (= `flushSync`), `tick()` (Promise بعد از `nextTick`)، `signal`, `effect`, `computed`؛ در `dispose` همهٔ اثرات داخل ریشه آزاد می‌شوند |
| `trackEffect` | `<T>(fn: () => T) => { runCount, lastValue, values, dispose }` | effect را اجرا و تعداد اجرا/مقادیر را ثبت می‌کند |
| `waitFor` | `(condition: () => boolean, options?: { timeout?: number; interval?: number }) => Promise<void>` | هر بار `flushSync()` و بررسی شرط؛ timeout پیش‌فرض `1000`ms و interval پیش‌فرض `10`ms؛ در انقضا خطا می‌دهد |
| `createMockSignal` | `<T>(initial: T) => { signal, history, setCount, reset }` | signal با ثبت همهٔ مقادیر در `history` (شروع با مقدار اولیه) و شمارش `set` |
| `expectSignal` | `<T>(sig: Signal<T> \\| ReadonlySignal<T>, matcher: (value: T) => boolean, options?: { timeout?: number }) => Promise<void>` | پوشش `waitFor` روی مقدار signal |
| `createMockResource` | `<T = unknown>(initialData?: T) => MockResource<T>` | resource شبیه‌سازی‌شده با `data`, `loading`, `error` (همگی Signal)، `resolve(data)`, `reject(err)`, `reset()`, `requestCount` |
| `render` | `(options: TestRenderOptions) => RenderResult` | رندر قالب در `<div>` ایزوله؛ اگر `window.Zen.start` موجود باشد آن را صدا می‌زند؛ امضای positional قدیمی `render(template, state?, options?)` با `ZEN-DEPR-093` منسوخ است |
| `zenithMatchers` | `object` | matcherهای `toHaveValue` (خواندن با `.get()`) و `toBeReadonly` (نبود `.set`) برای `expect.extend` |
| `auditAccessibility` | `(root: ParentNode, options?: A11yAuditOptions) => A11yAuditResult` | ممیزی WCAG 2.2 AA روی DOM؛ خروجی `{ passes, violations }` |
| `expectAccessible` | `(root: ParentNode, options?: A11yAuditOptions) => A11yAuditResult` | اگر `violations` غیرخالی باشد `ZenithError` با کد `ZEN-1403` و جزئیات پرتاب می‌کند |
| `registerTestingReset` | `(fn: () => void) => () => void` | ثبت هوک پاک‌سازی سفارشی در `resetForTesting`؛ برمی‌گرداند تابع حذف (idempotent) |
| `resetForTesting` | `() => void` | پاک‌سازی رجیستری‌های سراسری، هشدارهای منسوخ‌شده و تاریخچهٔ خطاها و اجرای هوک‌های ثبت‌شده |
| `useFakeTimers` | `(initialNow = 1_700_000_000_000) => FakeTimersController` | جایگزینی سراسری `setTimeout`/`clearTimeout` با صف مصنوعی همگام با `flushSync()` |
| `mockFetch` | `(handler: (url, init) => Response \\| Promise<Response> \\| { status?, headers?, data? }) => MockHttpController` | نصب fetch ساختگی روی mock server (`@zenith/mock`)؛ خروجی `{ calls: { url, init }[], restore, dispose }` |
| `mockHttp` | `(handler) => MockHttpController` | **منسوخ** (`ZEN-DEPR-051`) → `mockFetch` |
| `mockRouter` | `(initialPath = '/') => MockRouterController` | مسیریاب در حافظه با `currentPath: Signal<string>`, `history: string[]`, `navigate(to, { replace? })`, `reset`, `dispose` (نصب `flushSync` پس از تغییر) |
| `testDirective` | `<S>(directive: TestDirectiveDefinition<S>, options: DirectiveTestOptions<S>) => DirectiveTestResult<S>` | اجرای ایزولهٔ یک دایرکتیو روی HTML؛ امضای positional قدیمی `testDirective(directive, html, state?)` با `ZEN-DEPR-094` منسوخ است |
| `DEFAULTS` | `Readonly<{ maxViolations: 0, includeWarnings: false, level: 'AA' }>` | پیش‌فرض‌های منجمد (`A11yAuditOptions` — جدول پایین) |

### گزینه‌های `TestRenderOptions` (`render`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `template` | `string` | — (اجباری) | markup قالب |
| `state` | `Record<string, unknown>` | `{}` | state اولیه‌ای که به `Zen.start` داده می‌شود |
| `attachToBody` | `boolean` | `false` | افزودن container به `document.body` (برای focus/trap/رویدادهای سراسری) |

`RenderResult`: `{ container: HTMLElement; unmount(): void; flush(): void; query<T>(selector): T | null; queryAll<T>(selector): T[]; text(): string }`. `unmount()` ریشهٔ reactive را dispose و container را از DOM حذف می‌کند.

### گزینه‌های `A11yAuditOptions` (`auditAccessibility` / `expectAccessible`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `minImpact` | `'minor' \\| 'moderate' \\| 'serious' \\| 'critical'` | `'serious'` | حداقل شدتی که به‌عنوان violation گزارش می‌شود |
| `allowlist` | `readonly string[]` | `[]` | شناسهٔ قوانینی که نادیده گرفته می‌شوند |

`A11yViolation`: `{ id, impact, description, selector }`. قوانین بررسی‌شده: `image-alt` (critical)، `button-name` (critical)، `label` (critical)، `link-name` (serious)، `aria-dialog-name` (serious)، `duplicate-id-aria` (critical).

> `DEFAULTS` این پکیج (`maxViolations: 0`, `includeWarnings: false`, `level: 'AA'`) قرارداد منجمد `#53` برای گزینه‌های ممیزی است؛ در امضای فعلی `A11yAuditOptions` فقط `minImpact` و `allowlist` خوانده می‌شوند.

### `FakeTimersController` (`useFakeTimers`)

| عضو | امضا | توضیح |
|---|---|---|
| `now` | `() => number` | زمان فعلی مصنوعی (میلی‌ثانیه) |
| `advanceTimersByTime` | `(ms: number) => void` | اجرای تایمرهای سررسیدشده تا `now + ms` و `flushSync()` |
| `runAllTimers` | `() => void` | اجرای همهٔ تایمرهای صف (با سقف ایمنی) |
| `restore` / `dispose` | `() => void` | بازگرداندن `setTimeout`/`clearTimeout` اصلی (idempotent) |

> هندل‌های برگشتی از `setTimeout` عددی هستند؛ این helper `ref`/`unref`/`refresh` یا `timers/promises` را فراهم نمی‌کند. در صورت شکست جایگزینی `clearTimeout`، `setTimeout` قبلی برمی‌گردد و خطا دوباره پرتاب می‌شود.

### `testDirective` و `TestDirectiveDefinition`

| فیلد | نوع | توضیح |
|---|---|---|
| `name` | `string` | نام دایرکتیو (پیشوند `zen-` در صورت نبود اضافه می‌شود)؛ attributeهای `name`, `name:arg`, `name:arg.mod` و `name.mod` شناسایی می‌شوند |
| `bind` | `(el, ctx) => (() => void) \\| void` | `ctx` شامل `expression`, `arg?`, `modifiers`, `state` و `eval(expr?)` است (اگر مقدار state یک signal باشد `.get()` می‌شود)؛ تابع برگشتی در `dispose()` صدا زده می‌شود |

`DirectiveTestResult<S>`: `{ container, el, state, flush, dispose }` — `el` اولین عنصر دارای attribute دایرکتیو است (یا اولین فرزند container). بدون DOM خطای توسعه‌دهنده می‌دهد و container به `document.body` اضافه می‌شود.

```ts test
import { mockFetch, mockRouter, useFakeTimers, type MockHttpCall } from '@zenith/testing';

export async function withMocks(): Promise<void> {
  const http = mockFetch((url) => {
    if (url.endsWith('/me')) return { status: 200, data: { name: 'Ali' } };
    return new Response('not found', { status: 404 });
  });
  await fetch('/api/me');
  const seen: MockHttpCall[] = http.calls;
  void seen;
  http.restore();

  const timers = useFakeTimers(0);
  let fired = false;
  setTimeout(() => { fired = true; }, 50);
  timers.advanceTimersByTime(50);
  timers.dispose();

  const router = mockRouter('/');
  router.navigate('/about');
  router.dispose();
}
```

## دایرکتیوها / markup

اپراتورهای `html` در تست‌ها از `render` یا `testDirective` استفاده می‌کنند؛ مثال markup:

```html test
<div id="app">
  <div zen-text="$name"></div>
  <button zen-bind:disabled="count === 0">ادامه</button>
</div>
```

## مستندات مرتبط

- [ARCHITECTURE.md §۶](../../ARCHITECTURE.md)
- [`@zenith/mock`](../mock/README.md)
- [`@zenith/a11y`](../a11y/README.md)
- [README ریشه](../../README.md)

## مجوز

MIT
