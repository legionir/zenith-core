# zenith

بستهٔ چتری (umbrella) زنیت — یک ورودی واحد برای هستهٔ اپلیکیشن و واکنش‌پذیری، پریست‌های آماده (`minimal` / `spa` / `full`)، `watch`، بررسی سازگاری نسخه (lockstep) و namespaceهای تک‌منبع همهٔ قابلیت‌های فریم‌ورک (L5 — SPEC §2.9، `#149`).

- `createZenith(options?)` یک `App` با پریست انتخابی می‌سازد؛ پریست همیشه **پیش از** `plugins` کاربر نصب می‌شود.
- `assertCompatible()` ناهمگامی نسخه‌ها را با خطای `ZEN-2320` اعلام می‌کند (lockstep).
- `watch(source, callback, options?)` ردیاب واکنشی با cleanup خودکار.
- namespaceها (`http`, `router`, `store`, `form`, `i18n`, ...) تک‌منبع‌اند: نام‌های برخوردی مثل `clearCache` یا `alert` هرگز در top-level صادر نمی‌شوند (`Zen.http.*`، `Zen.notifications.*`).

## نصب و ورود

```bash
npm install zenith
```

```ts
import {
  createZenith, createApp, definePlugin, defineDirective,
  assertCompatible, watch,
  signal, computed, effect, batch, untrack,
  minimalPreset, spaPreset, fullPreset,
  ZENITH_VERSION, ZENITH_OPTIONS_DEFAULTS, LOCKSTEP_PACKAGES,
  type ZenithOptions, type ZenithPresetName,
} from 'zenith';
```

## ورودی‌ها (Entry Points)

| ورودی | محتوا |
|---|---|
| `zenith` | هسته (`createApp`, `defineDirective`, `definePlugin`, `signal`, `computed`, `effect`, `batch`, `watch`, ...) + `createZenith` + `assertCompatible` + namespaceهای تک‌منبع |
| `zenith/core` | `@zenith/runtime-core` + `@zenith/state` + `watch` + `flushSync`/`scheduleEffect` |
| `zenith/ssr` | بازصدور کامل `@zenith/ssr` |
| `zenith/testing` | بازصدور کامل `@zenith/testing` |
| `zenith/presets/minimal` | `minimalPreset`, `createMinimalApp`, `PRESET_MINIMAL_MODULES` |
| `zenith/presets/spa` | `spaPreset`, `createSpaApp`, `PRESET_SPA_MODULES` + ماژول‌های SPA |
| `zenith/presets/full` | `fullPreset`, `createFullApp`, `PRESET_FULL_MODULES` + ماژول‌های full |
| `zenith/browser` | `ZenithBrowser`, `installBrowserGlobal`؛ `dist/browser.global.js` با `window.Zenith` (همراه `.map` و `.sri`) |

## شروع سریع

```ts test
import {
  createZenith,
  assertCompatible,
  watch,
  signal,
  ZENITH_VERSION,
  ZENITH_OPTIONS_DEFAULTS,
  type ZenithOptions,
} from 'zenith';

const options: ZenithOptions = {
  preset: 'spa',
  state: { count: 0 },
  plugins: [],
};
const app = createZenith(options);
export const isApp = typeof app === 'object';

// پریست پیش‌فرض 'minimal' است
export const defaultPreset = ZENITH_OPTIONS_DEFAULTS.preset; // 'minimal'

// watch: callback در untrack اجرا می‌شود؛ Cleanup تابع توقف است
const count = signal(0);
const stop = watch(count, (next, prev) => {
  void next;
  void prev;
});
count.set(1);
stop();

// lockstep: همهٔ پکیج‌های LOCKSTEP با 2.0.0-rc.1 برابرند
assertCompatible();
export const version = ZENITH_VERSION; // '2.0.0-rc.1'
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `createZenith` | `(options?: ZenithOptions) => App` | ساخت `App` با نصب پریست (`preset`، پیش‌فرض `'minimal'`) و سپس `plugins` کاربر |
| `createApp` | `(options?: AppOptions) => App` | ساخت اپ خام بدون پریست (بازصدور `@zenith/runtime-core`) |
| `assertCompatible` | `(overrides?: Record<string, string>) => void` | بررسی lockstep نسخه‌ها؛ هر ناهمگامی ⇒ `ZEN-2320` |
| `watch` | `(source, callback(value, oldValue), options?) => Cleanup` | ردیابی `Signal`/`Computed`/`Readable`/getter؛ callback داخل `untrack` |
| `minimalPreset` / `spaPreset` / `fullPreset` | `Plugin` | پلاگین‌های پریست (`zenith:preset:minimal|spa|full`) |
| `ZENITH_VERSION` | `'2.0.0-rc.1'` | نسخهٔ بستهٔ چتری |
| `ZENITH_OPTIONS_DEFAULTS` | `Readonly<object>` | پیش‌فرض‌های `ZenithOptions` |
| `LOCKSTEP_PACKAGES` | `Readonly<Record<string, string>>` | نگاشت پکیج‌های هم‌نسخه (۱۷ پکیج هسته و L1) |
| `ZenithPresetName` | `'minimal' \| 'spa' \| 'full'` | نام پریست |
| `ZenithOptions` | `interface extends AppOptions` | `{ preset?: ZenithPresetName }` + گزینه‌های `AppOptions` |

### گزینه‌های `ZenithOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `preset` | `'minimal' \| 'spa' \| 'full'` | `'minimal'` | پریست نصب‌شده (با schema اعتبارسنجی می‌شود) |
| `state` | `Record<string, unknown>` | `{}` | state اولیهٔ اپ |
| `plugins` | `Plugin[]` | `[]` | پلاگین‌های کاربر؛ بعد از پریست نصب می‌شوند |
| `devtools` | `boolean` | `true` | فعال‌سازی devtools |
| `strictParity` | `boolean` | `false` | بررسی سخت‌گیرانهٔ parity |
| `idPrefix` | `string` | `'zen'` | پیشوند idهای تولیدی |
| `ssr.preloadState` | `boolean` | `true` | preload state در SSR |
| `ssr.validateHydration` | `boolean` | `false` | اعتبارسنجی hydration |

### گزینه‌های `WatchOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `immediate` | `boolean` | `false` | اجرای فوری callback با مقدار فعلی (`oldValue` = `undefined`) |

- اگر callback یک `Cleanup` برگرداند، پیش از اجرای callback بعدی و هنگام `stop()` صدا زده می‌شود.
- تغییر با `Object.is` مقایسه می‌شود؛ مقدار یکسان callback را صدا نمی‌زند.
- خطای cleanup نادیده گرفته می‌شود (نشت/کرش watcher نمی‌دهد).

### پریست‌ها

| پریست | نام پلاگین | ماژول‌ها | کلیدهای `provide` |
|---|---|---|---|
| `minimal` | `zenith:preset:minimal` | `runtime-core`, `events`, `security` | `zenith:preset`=`'minimal'`, `zenith:events`, `zenith:security` |
| `spa` | `zenith:preset:spa` | `minimal` + `router`, `http`, `resource`, `store`, `form`, `error-boundary`, `notifications`, `i18n` | `zenith:preset`=`'spa'` + `zenith:router`, `zenith:http`, `zenith:resource`, `zenith:store`, `zenith:form`, `zenith:errorBoundary`, `zenith:notifications`, `zenith:i18n` |
| `full` | `zenith:preset:full` | `spa` + `auth`, `cache`, `storage`, `jalali`, `components`, `suspense`, `transition`, `actions`, `a11y`, `head`, `ui` | `zenith:preset`=`'full'` + `zenith:auth`, `zenith:cache`, `zenith:storage`, `zenith:jalali`, `zenith:components`, `zenith:suspense`, `zenith:transition`, `zenith:actions` + نصب `a11yPlugin()`, `headPlugin()`, `uiPlugin()` |

`fullPreset` علاوه بر `provide`، پلاگین‌های `a11yPlugin()`، `headPlugin()` و `uiPlugin()` را هم روی اپ نصب می‌کند و `spaPreset` نیز `minimalPreset` را نصب می‌کند.

### namespaceهای تک‌منبع

`actions`، `auth`، `cache`، `components`، `errorBoundary`، `events`، `form`، `http`، `i18n`، `jalali`، `logger`، `notifications`، `resource`، `router`، `schema`، `security`، `storage`، `store`، `suspense`، `transition`، `a11y`، `head`، `ui`.

```ts test
import { http, notifications, logger, type App } from 'zenith';

export function greet(app: App): void {
  app.provide('myLogger', logger);
  void http;
  void notifications;
}
```

### `zenith/browser`

```ts test
import { ZenithBrowser, installBrowserGlobal } from 'zenith/browser';

const globalScope: Record<string, unknown> = {};
installBrowserGlobal(globalScope);
export const hasZenith = globalScope['Zenith'] === ZenithBrowser;
export const browserVersion = ZenithBrowser.version;
export const hasWatch = typeof ZenithBrowser.watch === 'function';
```

در مرورگر، ماژول هنگام import به‌صورت خودکار `Zenith` را روی `globalThis` نصب می‌کند.

### `assertCompatible` و lockstep

`LOCKSTEP_PACKAGES` شامل `zenith`، `@zenith/runtime-core`، `@zenith/state`، `@zenith/scheduler`، `@zenith/errors`، `@zenith/shared`، `@zenith/schema`، `@zenith/security`، `@zenith/events`، `@zenith/router`، `@zenith/http`، `@zenith/resource`، `@zenith/store`، `@zenith/form`، `@zenith/i18n`، `@zenith/error-boundary` و `@zenith/notifications` است. `overrides` برای جایگزینی نسخهٔ برخی پکیج‌ها در تست‌ها/بررسی استفاده می‌شود:

```ts test
import { assertCompatible } from 'zenith';

try {
  assertCompatible({ '@zenith/router': '1.9.0' });
} catch (error) {
  // ZenithError با code = 'ZEN-2320'
  void error;
}
```

## مستندات مرتبط

- [ARCHITECTURE.md](../../ARCHITECTURE.md)
- [README ریشه](../../README.md)
- [docs/GETTING-STARTED.md](../../docs/GETTING-STARTED.md)

## مجوز

MIT
