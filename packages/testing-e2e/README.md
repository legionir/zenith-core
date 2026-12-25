# @zenith/testing-e2e

فیکسچرهای Playwright مخصوص تست Zenith (#166). ورودی اصلی (`@zenith/testing-e2e`) یک ورودی **Node** است؛ ورودی جداگانهٔ `@zenith/testing-e2e/browser` برای مرورگر ساخته شده است. peerهای اختیاری runtime-core، state و scheduler فقط برای میزبان mount مرورگر نیاز هستند.

## نصب و ورود

```bash
npm install -D @zenith/testing-e2e @playwright/test @axe-core/playwright
```

```ts
// سمت تست (Node):
import {
  test, expect,
  captureConsole, waitForHydration,
  mountApp, unmountApp,
  getSignal, setSignal, snapshotDevtools,
  expectNoConsoleErrors, expectNoA11yViolations,
  DEFAULTS, e2eOptionsSchema, validateE2eOptions,
  type E2eOptions, type ConsoleCapture,
  type BrowserMountOptions, type TestPluginModule, type TestMountController,
} from '@zenith/testing-e2e';

// سمت مرورگر (فقط در میزبان تستی):
import { installTestBridge, installTestMount } from '@zenith/testing-e2e/browser';
```

> `@zenith/testing-e2e` را هرگز در باندل production قرار ندهید؛ میزبان تستی و پل تغییر signal آن فقط برای تست است.

## شروع سریع

```ts test
import {
  test,
  expect,
  mountApp,
  unmountApp,
  getSignal,
  setSignal,
  captureConsole,
  waitForHydration,
  expectNoConsoleErrors,
  expectNoA11yViolations,
  snapshotDevtools,
  DEFAULTS,
  validateE2eOptions,
  type E2eOptions,
} from '@zenith/testing-e2e';

const options: E2eOptions = {
  baseURL: '/test-host.html',
  hydrationTimeout: 5000,
  failOnConsoleError: true,
  a11y: { rules: ['color-contrast'], exclude: ['.legacy'], impact: 'serious' },
};
test.use({ zenithOptions: options });

test('counter', async ({ page }) => {
  await mountApp(page, {
    html: '<h1>Counter</h1><input aria-label="Count" zen-model="count"><p zen-text="count"></p>',
    state: { count: 'one' },
  });
  await page.getByRole('textbox', { name: 'Count' }).fill('two');
  await setSignal(page, { name: 'count', value: 'three' });
  const value = await getSignal<string>(page, 'count');
  expect(value).toBe('three');
  expect(await snapshotDevtools(page)).toBeDefined();
  await expectNoA11yViolations(page, { impact: 'serious' });
  await unmountApp(page);
});

test('console capture', async ({ page }) => {
  const capture = captureConsole(page);
  await waitForHydration(page);
  expectNoConsoleErrors(page);
  capture.dispose();
  expect(validateE2eOptions(options)).toBe(true);
  expect(DEFAULTS.failOnConsoleError).toBe(true);
});
```

### میزبان تستی (ورودی مرورگر)

```ts test
import { installTestBridge, installTestMount } from '@zenith/testing-e2e/browser';

const bridge = installTestBridge({
  signals: {
    count: { get: () => 0, set: () => undefined },
  },
  ready: () => true,
  snapshot: () => ({ signals: ['count'] }),
});
const host = installTestMount();
bridge.dispose();
host.dispose();
```

میزبان تستی `installTestMount` را از ورودی مرورگر import می‌کند و پس از وجود یافتن `document.body` آن را صدا می‌زند. باید peerهای Zenith را از طریق bundler یا import map resolve کند؛ `e2e/app-harness.html` نمونهٔ واقعی مخزن است. **این میزبان و پل تغییر signal را در production منتشر نکنید.** HTML، منبع fixture مورداعتماد است، نه sanitizer یا امکان آپلود کاربر.

## API

### فیکسچر `test`

- `test` همان `test` از `@playwright/test` است که گزینهٔ `zenithOptions: E2eOptions` و یک fixture خودکار `_zenithDiagnostics` را اضافه می‌کند.
- گزینه‌ها با `test.use({ zenithOptions: { ... } })` قابل بازنویسی‌اند.
- fixture خودکار پیش از ناوبری، ضبط console/pageerror را نصب می‌کند؛ در پایان `unmountApp` را صدا می‌زند، در صورت وجود خطا آن‌ها را به‌صورت ضمیمهٔ `zenith-console-errors` ذخیره می‌کند و اگر `failOnConsoleError` روشن باشد، `expectNoConsoleErrors` را اجرا می‌کند.
- خطاهای console با محدودیت ۵۰۰ خطا و برش ۴۰۹۶ کاراکتر ذخیره می‌شوند و توکن‌ها/رمزها redact می‌شوند (`Bearer …`، `token=…`، `password=…`، `cookie=…`، `authorization=…`).

### توابع

| نماد | امضا | توضیح |
|---|---|---|
| `captureConsole` | `(page: Page) => ConsoleCapture` | شروع ضبط خطاهای console و pageerror **پیش از** ناوبری؛ یک capture فعال برای هر page |
| `waitForHydration` | `(page: Page, options?: E2eOptions) => Promise<void>` | انتظار برای آماده‌شدن واقعی اپ (callback مالکیت‌دار اپ، نه sleep ثابت) |
| `mountApp` | `(page: Page, options: { url?: string } & E2eOptions & Partial<BrowserMountOptions>) => Promise<void>` | باز کردن `url` (اولویت بر `baseURL`) یا mount کردن HTML روی میزبان بارگذاری‌شده |
| `unmountApp` | `(page: Page) => Promise<void>` | پاک‌سازی صریح برای میزبان‌هایی که بین mountها روی یک صفحه باقی می‌مانند |
| `getSignal` | `<T = unknown>(page: Page, name: string) => Promise<T>` | خواندن مقدار سیگنال واقعیِ اپ mountشده (نه mock موازی) |
| `setSignal` | `(page: Page, { name, value }) => Promise<void>` | تغییر مقدار سیگنال؛ شکل positional `setSignal(page, name, value)` منسوخ `#55` است |
| `snapshotDevtools` | `(page: Page) => Promise<unknown>` | snapshot ارائه‌شده توسط اپ/میزبان (مقادیر واقعی سیگنال و نام‌های registry)؛ این هنوز کل ترنسپورت devtools را اجرا نمی‌کند |
| `expectNoConsoleErrors` | `(page: Page) => void` | نبود خطای console؛ بدون capture فعال **خطا می‌دهد** تا نتیجهٔ pass توخالی تولید نشود |
| `expectNoA11yViolations` | `(page: Page, options?: E2eOptions['a11y']) => Promise<void>` | تحلیل axe و شکست در صورت وجود نقض با impact حداقل مشخص |
| `validateE2eOptions` | `(value: unknown) => value is E2eOptions` | اعتبارسنجی بدون اجرای مرورگر و بدون لاگ کردن تنظیمات کاربر |
| `e2eOptionsSchema` | `s.custom<E2eOptions>` | schema اعتبارسنجی `E2eOptions` (برای `@zenith/schema`) |
| `DEFAULTS` | `{ hydrationTimeout: 5000, failOnConsoleError: true, a11yImpact: 'serious' }` | پیش‌فرض‌های منجمد |

`ConsoleCapture`: `{ readonly errors: readonly string[]; dispose(): void }`.

### ورودی مرورگر (`@zenith/testing-e2e/browser`)

| نماد | امضا | توضیح |
|---|---|---|
| `installTestBridge` | `(options: TestBridgeOptions, target?: object) => { dispose(): void }` | نصب پل تست با signalهای واقعی و callback آمادگی؛ dispose توصیفگر اصلی property را برمی‌گرداند، نوشتن сигналهای ناشناخته/readonly را رد می‌کند و مالک جدیدتر را پاک نمی‌کند |
| `installTestMount` | `(options?: { document?: Document; target?: object }) => { dispose(): void }` | نصب میزبان mount تستی (فقط یک بار برای هر target)؛ از HTML/state/pluginهای سریال‌پذیر یک App واقعی می‌سازد |
| `TEST_BRIDGE_KEY` / `TEST_MOUNT_KEY` | `'__ZENITH_TEST_BRIDGE__'` / `'__ZENITH_TEST_MOUNT__'` | کلیدهای handshake تست (جدا از پیاده‌سازی runtime) |
| `TestBridgeOptions` | `{ signals, ready(), snapshot?() }` | `signals: Record<string, { get(): unknown; set?(value: never): void }>` |
| `TestBridge` / `TestMountController` / `BrowserMountOptions` / `TestPluginModule` | `type` | قراردادهای میزبان/پل |

## گزینه‌ها (`E2eOptions`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `baseURL` | `string` | — | URL میزبان تستی؛ `url` در `mountApp` بر آن اولویت دارد |
| `hydrationTimeout` | `number` | `5000` (ms) | مهلت آماده‌شدن hydration؛ باید مثبت و متناهی باشد |
| `failOnConsoleError` | `boolean` | `true` | خطای console باعث شکست تست شود؛ `false` فقط برای fixtureهای منفی |
| `a11y` | `{ rules?: string[]; exclude?: string[]; impact?: 'minor' \| 'moderate' \| 'serious' \| 'critical' }` | `{}` (impact: `'serious'`) | گزینه‌های `expectNoA11yViolations` |

### `BrowserMountOptions` (برای `mountApp`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `html` | `string` | — | HTML میزبان تستی (مورداعتماد) |
| `mountTimeout` | `number` | `5000` (ms) | مهلت بارگذاری ماژول‌های plugin؛ مرتبط با sleep ثابت نیست |
| `state` | `Record<string, unknown>` | — | دادهٔ اولیهٔ سریال‌پذیر که به signal واقعی تبدیل می‌شود |
| `plugins` | `TestPluginModule[]` | — | توصیفگرهای ماژول سریال‌پذیر `{ module, exportName?, options? }` (توابع از مرز Playwright عبور نمی‌کنند)؛ خروجی export باید plugin قابل‌نصب باشد |
| `idPrefix` | `string` | `'zen-test'` | پیشوند ID قطعی برای هر mount |

## رفتار mount و cleanup

- `mountApp` یا `url` را باز می‌کند یا HTML را روی میزبان بارگذاری‌شده mount می‌کند؛ اگر هیچ‌کدام نباشد یا میزبان/آمادگی موجود نباشد، **خطا می‌دهد** (pass توخالی نمی‌دهد). اگر `state`/`plugins` بدون `html` داده شود هم خطا می‌دهد.
- خطای import یا timeout باعث reject می‌شود؛ import لغوشده یا superseded نمی‌تواند App دیرهنگام بسازد.
- هر remount، App قبلی، listenerها، signalها، bridge و DOM را dispose می‌کند.
- میزبان disposeشدهٔ نگه‌داشته‌شده نمی‌تواند دوباره باز شود.
- `mountTimeout` و `hydrationTimeout` هر دو پیش‌فرض ۵۰۰۰ms دارند و هیچ sleep ثابتی برای boot وجود ندارد.

## خطاها

| کد | معنا |
|---|---|
| `ZEN-1090` | تنظیمات `E2eOptions` نامعتبر، نبود میزبان/آمادگی، نبود bridge/console capture یا نصب/حالت نامعتبر میزبان تستی |

## مستندات مرتبط

- [`@zenith/testing`](../testing/README.md) — تست واحد (غیر E2E)
- [`@zenith/devtools`](../devtools/README.md) — DevTools و `snapshotDevtools`
- [`@zenith/runtime`](../runtime/README.md) — App و hydration
- [README ریشه](../../README.md)

## مجوز

MIT
