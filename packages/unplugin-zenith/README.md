# @zenith/unplugin-zenith

پلاگین build یکپارچهٔ زنیت (`#164`) — یک هستهٔ compile/options مشترک برای Vite، Rollup، Webpack، esbuild و Rspack بر پایهٔ [`unplugin`](https://unplugin.unjs.io).

- یک `ZenithUnpluginOptions`، یک پیاده‌سازی هوک (`createCoreHooks`) و یک جمع‌آور متادیتا برای هر پنج bundler.
- رفتار مخصوص dev در Vite (HMR، تزریق DevTools، `handleHotUpdate`) فقط در `./vite` است.
- `@zenith/vite-plugin` یک پوستهٔ نازک روی `@zenith/unplugin-zenith/vite` با همان گزینه‌ها و خروجی است.
- پکیج **ESM-only** است (`unplugin@3` خودش ESM-only است؛ DEC-027/DEC-034).

## نصب و ورود

```bash
npm install -D @zenith/unplugin-zenith
```

`unplugin` (`^3.4.0`) به‌عنوان dependency نصب می‌شود؛ `vite` (`^6.4.6 || ^7.3.8`) و `@zenith/state` peer هستند.

```ts
import {
  zenithVite, zenithRollup, zenithWebpack, zenithEsbuild, zenithRspack,
  zenithUnplugin,
  transformHtml, analyzeHtml, hasZenithDirectives, getModuleName,
  resolveUnpluginOptions, UNPLUGIN_OPTIONS_DEFAULTS, assertPortableOptions,
  createCoreHooks, globToRegex,
  clearCompileCache, getCompileCacheStats,
  compileOptions, COMPILE_OPTIONS_DEFAULTS, resolveCompileOptions,
  PLUGIN_VERSION,
  type ZenithUnpluginOptions, type CompileOptions, type VitePluginCompileOptions,
  type TransformResult, type TransformHtmlOptions, type HtmlSourceMap,
  type ZenithMetaRecord, type CoreHooks,
} from '@zenith/unplugin-zenith';
```

زیرمسیرها برای ایزولاسیون اندازه/وابستگی هر bundler:

| زیرمسیر | خروجی |
|---|---|
| `@zenith/unplugin-zenith/vite` | `zenithVite`, `PLUGIN_VERSION`, default |
| `@zenith/unplugin-zenith/rollup` | `zenithRollup`, default |
| `@zenith/unplugin-zenith/webpack` | `zenithWebpack`, default |
| `@zenith/unplugin-zenith/esbuild` | `zenithEsbuild`, default |
| `@zenith/unplugin-zenith/rspack` | `zenithRspack`, default |

## شروع سریع

```ts test
import {
  resolveUnpluginOptions,
  UNPLUGIN_OPTIONS_DEFAULTS,
  analyzeHtml,
  hasZenithDirectives,
  getModuleName,
  globToRegex,
  transformHtml,
  type TransformResult,
} from '@zenith/unplugin-zenith';

const options = resolveUnpluginOptions({ strict: true });
export const include = options.include; // ['**/*.html']
export const mode = options.compile.mode; // 'hydrate'

const html = '<div zen-text="$user.name"></div>';
export const hasDirectives = hasZenithDirectives(html); // true
export const moduleName = getModuleName('src/pages/home.html'); // 'home.zenith.js'
export const analysis = analyzeHtml(html, 'home.html'); // { directiveCount, warnings, errors }
export const watchRegex = globToRegex('**/pages/**/*.html');

export async function compile(htmlText: string): Promise<TransformResult> {
  return transformHtml(htmlText, { htmlPath: 'index.html', mode: 'hydrate', strict: false });
}

export const defaults = UNPLUGIN_OPTIONS_DEFAULTS;
```

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import { zenithVite } from '@zenith/unplugin-zenith/vite';

export default defineConfig({
  plugins: [zenithVite({ strict: false })],
});
```

```ts
// rollup.config.mjs / webpack.config.mjs / esbuild / rspack
import { zenithRollup } from '@zenith/unplugin-zenith/rollup';
import { zenithWebpack } from '@zenith/unplugin-zenith/webpack';
import { zenithEsbuild } from '@zenith/unplugin-zenith/esbuild';
import { zenithRspack } from '@zenith/unplugin-zenith/rspack';
```

## گزینه‌ها (`ZenithUnpluginOptions`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `include` | `string[]` | `['**/*.html']` | globهای compile‌شده توسط transform مشترک |
| `exclude` | `string[]` | `['node_modules/**']` | globهایی که هرگز compile نمی‌شوند |
| `strict` | `boolean` | `false` | تبدیل warningهای compile به خطا |
| `compile` | `CompileOptions` | پیش‌فرض‌های تودرتو | گزینه‌های compile تودرتو (سازگاری با `vite-plugin`) |
| `meta` | `boolean \| { file?: string }` | `false` | خروجی JSON manifest برای هر build؛ `true` ⇒ `./zenith-meta.json`، `{ file }` مسیر دلخواه |
| `watchPatterns` | `string[]` | `[]` | globهای HMR در dev **فقط Vite** |
| `autoInjectDevtools` | `boolean` | `true` | تزریق DevTools در dev **فقط Vite** |
| `enableHtmlHMR` | `boolean` | `true` | HMR فایل‌های HTML در dev **فقط Vite** |

### گزینه‌های `CompileOptions` (`compile`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `enabled` | `boolean` | `true` | فعال بودن compile در build |
| `include` | `string[]` | `['**/*.html']` | globهای ورودی compile |
| `exclude` | `string[]` | `['node_modules/**']` | globهای مستثنی |
| `strict` | `boolean` | `false` | سخت‌گیری روی warningها (`strict` سطح بالا هم OR می‌شود) |
| `mode` | `'hydrate' \| 'render'` | `'hydrate'` | روش تحویل خروجی صفحه (توضیح زیر) |

- **`hydrate`**: DOM نوشته‌شده دست‌نخورده می‌ماند و در جای خود bind می‌شود؛ directiveها در build اعتبارسنجی می‌شوند (سینتکس expression، `stateTypes`، `strict`) و حذف/رندر مجدد نمی‌شوند. صفحه‌ای که خودش module script دارد runtime را با `Zen.start(root, state)` در دست می‌گیرد و اسکریپت اضافه‌ای تزریق نمی‌شود؛ صفحهٔ بدون اسکریپت یک bootstrap کوچک روی `document.body` با `window.__ZENITH_STATE__` می‌گیرد.
- **`render`**: کامپایلر مالک صفحه است؛ markup بدنه با یک render module تولیدی جایگزین می‌شود. فقط برای صفحه‌هایی که module script خودشان را ندارند؛ در غیر این صورت با هشدار به `hydrate` برمی‌گردد.
- `stateTypes` (قرارداد `TemplateStateTypes` از `@zenith/compiler`) خارج از schema منجمد است و در `transformHtml` مستقیم پذیرفته می‌شود؛ با `strict` خطا و در غیر این صورت warning می‌دهد.

### گزینه‌های Vite-only و سازگاری بین bundlerها

`assertPortableOptions(raw, bundler)` کلیدهای Vite-onlyِ **صریح** را روی bundler غیر Vite رد می‌کند:

| وضعیت | خطا |
|---|---|
| `watchPatterns` با آرایهٔ ناته یا `autoInjectDevtools` (هر مقدار صریح) روی bundler غیر Vite | `ZEN-2520` |
| `enableHtmlHMR` (هر مقدار صریح) روی bundler غیر Vite | `ZEN-2521` |

کلیدهای **غایب** (مقدار پیش‌فرض) portable می‌مانند تا یک config روی همهٔ bundlerها build شود.

### رفتار مخصوص Vite (`zenithVite`)

- `enforce: 'pre'`؛ نام پلاگین `zenith-plugin` (در `zenithUnplugin` مشترک: `zenith-unplugin`).
- در **build**: `index.html` از مسیر `transformIndexHtml` (order `'pre'`) با همان `hooks.transform` مشترک compile می‌شود تا warning/meta/virtual-module یکی بماند و دوبار compile نشود.
- در **dev**: تزریق اسکریپت DevTools (`initDevTools()` از `@zenith/devtools`) وقتی `autoInjectDevtools` روشن است، و تزریق HMR client که رویداد `zenith:html-update` را به `window.__ZENITH_RELOAD__(path)` می‌رساند (در نبود آن full reload).
- `handleHotUpdate`: تغییر `.ts`/`.js` اگر companion `.html` داشته باشد رویداد HMR همان HTML را می‌فرستد؛ تغییر HTML منطبق با `watchPatterns` (پیش‌فرض `/pages/**/*.html` و `/components/**/*.html`) رویداد `zenith:html-update` می‌فرستد و `[]` برمی‌گرداند (بدون full reload). اگر `enableHtmlHMR: false` باشد `[]` برمی‌گرداند.
- `outputOptions`: chunk ماژول compile‌شده با نام مجازی‌اش (`<name>.zenith.js`) در ریشهٔ dist نوشته می‌شود؛ نام‌گذاری سایر chunkها حفظ می‌شود.
- `PLUGIN_VERSION = '2.0.0-rc.1'`.

## هوک‌های هستهٔ مشترک (`createCoreHooks`)

هوک‌های portable که هر پنج adapter استفاده می‌کنند: `transformInclude(id)`، `transform(code, id) → { code, map } | undefined`، `resolveId(source)`، `load(id)`، `buildStart()`، `buildEnd()` و `getMeta()`. state (ماژول‌های مجازی و متادیتا) per-instance است و در `buildStart` ریست می‌شود.

- ماژول مجازی با شناسهٔ `…zenith.js` (با یا بدون `\0` ابتدایی) از `load` سرو می‌شود و هرگز دوباره به‌عنوان HTML transform نمی‌شود.
- `resolveId` برای `@zenith*` در نبود `node_modules` (مثل monorepo) به `packages/<slug>/src/...` نگاشت می‌کند.
- در `buildEnd` اگر `meta` روشن باشد فایل JSON با شکل `{ version: 1, modules: ZenithMetaRecord[] }` نوشته می‌شود؛ هر رکورد `{ file, moduleName, directiveCount, warnings }`.
- کش compile با LRU سقف‌دار است: `clearCompileCache()` و `getCompileCacheStats() → { directiveEntries, transformEntries, hits, misses }`.

## API

| نماد | امضا | توضیح |
|---|---|---|
| `zenithUnplugin` / `unplugin` (default) | `UnpluginFactory` | نمونهٔ یکتای unplugin با نام `zenith-unplugin` و `enforce: 'pre'`؛ `.vite/.rollup/.webpack/.esbuild/.rspack` پایدار و برابر با facadeها |
| `zenithVite` / `zenithRollup` / `zenithWebpack` / `zenithEsbuild` / `zenithRspack` | `(options?: ZenithUnpluginOptions) => Plugin` | آداپتر هر bundler |
| `resolveUnpluginOptions` | `(opts?: unknown) => Required<ZenithUnpluginOptions>` | اعتبارسنجی با schema و اعمال پیش‌فرض‌ها |
| `unpluginOptions` / `unpluginOptionsSchema` / `UNPLUGIN_OPTIONS_DEFAULTS` | — | قرارداد `defineOptions`، schema و پیش‌فرض‌های منجمد |
| `assertPortableOptions` | `(raw, bundler: string) => void` | رد گزینه‌های Vite-only روی bundler غیر Vite |
| `createCoreHooks` | `(raw?: unknown) => { options, hooks: CoreHooks }` | ساخت هوک‌های portable + دسترسی متادیتا |
| `transformHtml` | `(html, { htmlPath, ...options }) => Promise<TransformResult>` | compile یک HTML با کش؛ امضای قدیمی `(html, htmlPath, options?)` منسوخ است |
| `analyzeHtml` | `(html, htmlPath?: string) => { directiveCount, warnings, errors }` | اعتبارسنجی expressionها بدون transform |
| `hasZenithDirectives` | `(html: string) => boolean` | آیا HTML دایرکتیو `zen-*` دارد (با کش) |
| `getModuleName` | `(htmlPath: string) => string` | نام ماژول مجازی مثل `home.zenith.js` |
| `globToRegex` | `(pattern: string) => RegExp` | glob ساده (`**`, `*`, `?`) به RegExp |
| `clearCompileCache` / `getCompileCacheStats` | — | مدیریت/آمار کش compile |
| `compileOptions` / `compileOptionsSchema` / `COMPILE_OPTIONS_DEFAULTS` / `resolveCompileOptions` | — | قرارداد و پیش‌فرض‌های `CompileOptions` |
| `PLUGIN_VERSION` | `'2.0.0-rc.1'` | نسخهٔ پلاگین |
| `TransformResult` / `TransformHtmlOptions` / `HtmlSourceMap` / `ZenithMetaRecord` / `CoreHooks` | `type` | قراردادهای عمومی |

## مستندات مرتبط

- [`@zenith/vite-plugin`](../vite-plugin/README.md) — پوستهٔ Vite
- [`@zenith/compiler`](../compiler/README.md)
- [README ریشه](../../README.md)

## مجوز

MIT
