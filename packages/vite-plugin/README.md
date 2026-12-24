# @zenith/vite-plugin

پلاگین Vite برای فریم‌ورک Zenith — HMR برای HTML و تزریق خودکار DevTools در dev.

> **یادداشت معماری (#164):** این پکیج یک facade نازک روی [`@zenith/unplugin-zenith`](../unplugin-zenith/README.md) است. کل پیاده‌سازی (هستهٔ compile + آداپتر Vite با HMR/DevTools) در `@zenith/unplugin-zenith` است و این ورودی فقط نام‌های قدیمی را با همان رفتار صادر می‌کند؛ بدون warning جعلی deprecation.

## نصب و ورود

```bash
npm install -D @zenith/vite-plugin
```

```ts
import {
  // پلاگین Vite
  zenithPlugin, // همان zenithVite
  default,      // همان zenithVite
  PLUGIN_VERSION,
  // قرارداد گزینه‌ها
  zenithPluginOptions, ZENITH_PLUGIN_OPTIONS_DEFAULTS,
  zenithPluginOptionsSchema, resolveZenithPluginOptions,
  // قرارداد compile
  compileOptions, COMPILE_OPTIONS_DEFAULTS,
  compileOptionsSchema, resolveCompileOptions,
  transformHtml, hasZenithDirectives,
  clearCompileCache, getCompileCacheStats,
  type ZenithPluginOptions, // = ZenithUnpluginOptions
  type VitePluginCompileOptions, type CompileOptions,
} from '@zenith/vite-plugin';
```

## شروع سریع

در `vite.config.ts` پروژه:

```ts
import { defineConfig } from 'vite';
import { zenithPlugin } from '@zenith/vite-plugin';

export default defineConfig({
  plugins: [zenithPlugin()],
});
```

```ts test
import {
  zenithPlugin,
  PLUGIN_VERSION,
  ZENITH_PLUGIN_OPTIONS_DEFAULTS,
  resolveZenithPluginOptions,
  hasZenithDirectives,
  type ZenithPluginOptions,
} from '@zenith/vite-plugin';

const options: ZenithPluginOptions = {
  include: ['**/*.html'],
  exclude: ['node_modules/**'],
  strict: false,
  meta: { file: 'zenith-meta.json' },
  watchPatterns: ['pages/**/*.html', 'components/**/*.html'],
  autoInjectDevtools: true,
  enableHtmlHMR: true,
};

const plugin = zenithPlugin(options);

export const info = {
  plugin,
  version: PLUGIN_VERSION,
  defaults: ZENITH_PLUGIN_OPTIONS_DEFAULTS,
  resolved: resolveZenithPluginOptions(options),
  hasDirectives: hasZenithDirectives('<div zen-text="count"></div>'),
};
```

## پشتیبانی Vite و مهاجرت امنیتی (#13)

- نسخه‌های peer پشتیبانی‌شده: **Vite `^6.4.6 || ^7.3.8`**. Vite 5 و پچ‌های قدیمی‌تر 6/7 پشتیبانی نمی‌شوند؛ قبل از نصب پلاگین Vite را ارتقا دهید و peer check را با `--force` یا `--legacy-peer-deps` دور نزنید.
- Vite 7 به Node 20.19+ یا 22.12+ نیاز دارد (DEC-040)؛ `engines >=18.19` پکیج به معنای اجرای همهٔ ابزارهای dev روی آن نیست.
- پس از build این checkout، `node scripts/vite-plugin-integration.mjs` تست‌های واقعی production compile/bundle و dev-server HTTP را روی هر دو major اجرا می‌کند.
- **Vite 8 و قرارداد کامل HMR با حفظ state/sourcemap هنوز پشتیبانی نمی‌شوند (#110).**

## گزینه‌ها (`ZenithPluginOptions`)

`ZenithPluginOptions` معادل `ZenithUnpluginOptions` است (فهرست کامل در [README `unplugin-zenith`](../unplugin-zenith/README.md)).

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `include` | `string[]` | `['**/*.html']` | globهای compileشده |
| `exclude` | `string[]` | `['node_modules/**']` | globهایی که هرگز compile نمی‌شوند |
| `strict` | `boolean` | `false` | تبدیل warningهای compile به خطا |
| `compile` | `CompileOptions` | پیش‌فرض‌های تودرتو | گزینه‌های compile تودرتو |
| `meta` | `boolean \| { file?: string }` | `false` | خروجی JSON manifest برای هر build؛ `true` ⇒ `./zenith-meta.json` |
| `watchPatterns` | `string[]` | `[]` | globهای HMR در dev (**فقط Vite**)؛ خالی ⇒ پیش‌فرض `/pages/**/*.html` و `/components/**/*.html` |
| `autoInjectDevtools` | `boolean` | `true` | تزریق DevTools در dev (**فقط Vite**) |
| `enableHtmlHMR` | `boolean` | `true` | HMR فایل‌های HTML در dev (**فقط Vite**) |

### گزینه‌های `compile` (`CompileOptions`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `enabled` | `boolean` | `true` | فعال بودن compile در build |
| `include` | `string[]` | `['**/*.html']` | globهای ورودی compile |
| `exclude` | `string[]` | `['node_modules/**']` | globهای مستثنی |
| `strict` | `boolean` | `false` | سخت‌گیری روی warningها (`strict` سطح بالا هم OR می‌شود) |
| `mode` | `'hydrate' \| 'render'` | `'hydrate'` | روش تحویل خروجی صفحه |

### خطاهای گزینه‌های Vite-only روی bundler غیر Vite

| وضعیت | خطا |
|---|---|
| `watchPatterns` ناته یا `autoInjectDevtools` (هر مقدار صریح) روی bundler غیر Vite | `ZEN-2520` |
| `enableHtmlHMR` (هر مقدار صریح) روی bundler غیر Vite | `ZEN-2521` |

## سازگاری با نسخهٔ 1.4.0

- `DEFAULTS`/resolve حالا superset یکپارچه‌اند (کلیدهای `include`/`exclude`/`strict`/`meta` اضافه شده‌اند)؛ هر config قدیمی بدون تغییر معتبر است.
- `PLUGIN_VERSION` هم‌گام با `@zenith/unplugin-zenith` است.

## HMR چگونه کار می‌کند؟

1. وقتی فایل HTML تغییر کند، Vite `handleHotUpdate` را صدا می‌زند.
2. پلاگین بررسی می‌کند فایل `.html` است و با `watchPatterns` (یا الگوهای پیش‌فرض) مطابقت دارد.
3. رویداد custom با نام `zenith:html-update` به مرورگر فرستاده می‌شود.
4. کلاینت HMR تزریق‌شده رویداد را می‌گیرد:
   - اگر `window.__ZENITH_RELOAD__` موجود باشد، آن را با مسیر فایل صدا می‌زند؛
   - در غیر این صورت full reload می‌کند.
5. تغییر فایل `.ts`/`.js` که companion `.html` دارد هم رویداد HMR همان HTML را می‌فرستد.
6. با `enableHtmlHMR: false`، پلاگین `[]` برمی‌گرداند (بدون full reload).

```ts
// window.__ZENITH_RELOAD__ توسط Zen.start ثبت می‌شود:
Zen.start(document.getElementById('app'), state);
```

## تزریق خودکار DevTools

در حالت dev، وقتی `autoInjectDevtools` روشن است، اسکریپت `initDevTools()` از `@zenith/devtools` به HTML تزریق می‌شود:

- `window.__ZENITH__` در دسترس است؛
- افزونهٔ Chrome می‌تواند state و کامپوننت‌ها را بازرسی کند؛
- timeline تغییرات state ضبط می‌شود.

برای غیرفعال کردن: `zenithPlugin({ autoInjectDevtools: false })`.

## Production

پلاگین در `vite build` **no-op نیست**: هوک‌های transform/compile هستهٔ `unplugin-zenith` در build هم HTML دارای دایرکتیو `zen-*` را compile می‌کنند (و در صورت `meta`، manifest می‌سازند). فقط بخش‌های dev (HMR و تزریق DevTools) مخصوص dev server هستند. برای غیرفعال کردن compile در build از `compile: { enabled: false }` استفاده کنید.

## API

| نماد | توضیح |
|---|---|
| `zenithPlugin` / `default` | `(options?: ZenithPluginOptions) => Vite Plugin` |
| `PLUGIN_VERSION` | نسخهٔ پلاگین (`'2.0.0-rc.1'`) |
| `zenithPluginOptions` / `zenithPluginOptionsSchema` / `ZENITH_PLUGIN_OPTIONS_DEFAULTS` / `resolveZenithPluginOptions` | قرارداد، schema، پیش‌فرض‌های منجمد و اعتبارسنجی گزینه‌ها |
| `compileOptions` / `compileOptionsSchema` / `COMPILE_OPTIONS_DEFAULTS` / `resolveCompileOptions` | قرارداد و پیش‌فرض‌های `CompileOptions` |
| `transformHtml` | `(html, { htmlPath, ...options }) => Promise<TransformResult>` (امضای قدیمی `(html, htmlPath, options?)` منسوخ است) |
| `hasZenithDirectives` | `(html: string) => boolean` |
| `clearCompileCache` / `getCompileCacheStats` | مدیریت و آمار کش compile |
| `VitePluginCompileOptions` / `CompileOptions` / `ZenithPluginOptions` | `type` |

## مستندات مرتبط

- [`@zenith/unplugin-zenith`](../unplugin-zenith/README.md) — پیاده‌سازی و آداپترهای Rollup/webpack/esbuild/Rspack
- [`@zenith/compiler`](../compiler/README.md) — موتور compile
- [`@zenith/devtools`](../devtools/README.md) — `initDevTools`
- [README ریشه](../../README.md)

## مجوز

MIT
