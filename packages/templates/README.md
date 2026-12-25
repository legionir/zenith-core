# @zenith/templates

قالب‌های پروژهٔ داده‌محور (`spa` / `ssr` / `pwa` / `dashboard` / `minimal`) و موتور اسکافولد پشت `zenith create` و `create-zenith` (`#158`).

محتوای قالب‌ها در فایل‌های واقعی زیر `templates/shared/` (پایه) و یک دایرکتوری overlay برای هر نوع (`templates/<kind>/`) نگهداری می‌شود؛ تنها استثنا `.gitignore` است که به‌صورت ثابت کوچک در کد آمده است.

## نصب و ورود

```bash
npm install @zenith/templates
```

```ts
import {
  TEMPLATE_KINDS, DEFAULTS, ScaffoldError,
  getTemplateManifest, scaffoldProject, listTemplateFiles, renderTemplateFile,
  validateProjectName, MAX_PROJECT_NAME_LENGTH,
  TEMPLATE_PACKAGE_VERSIONS, dependencyVersion,
  type ZenithTemplateKind, type ScaffoldOptions, type ScaffoldResult,
  type ScaffoldHost, type TemplateVars,
} from '@zenith/templates';
```

## شروع سریع

```ts test
import {
  TEMPLATE_KINDS,
  getTemplateManifest,
  scaffoldProject,
  validateProjectName,
  type ScaffoldResult,
} from '@zenith/templates';

// manifest در حافظه: مسیر نسبی → محتوا
const files = getTemplateManifest('my-app', 'spa');
export const hasMain = 'src/main.ts' in files;

// اعتبارسنجی نام پروژه: null یعنی معتبر، در غیر این صورت پیام خطا
export const nameError = validateProjectName('..'); // 'Project name may only contain ...'

// نوشتن پروژه؛ dryRun هیچ فایلی نمی‌نویسد
const result: ScaffoldResult = scaffoldProject({ name: 'my-app', kind: 'ssr', dryRun: true });
export const destination = result.destination;
export const writtenCount = result.written.length; // 0
export const kinds = TEMPLATE_KINDS.join(','); // 'spa,ssr,pwa,dashboard,minimal'
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `TEMPLATE_KINDS` | `readonly ZenithTemplateKind[]` | `['spa', 'ssr', 'pwa', 'dashboard', 'minimal']` |
| `getTemplateManifest` | `(projectName: string, kind?: ZenithTemplateKind) => Record<string, string>` | manifest کامل (مسیر نسبی → محتوا) با جایگزینی توکن‌ها و تغییرات مخصوص هر نوع؛ `kind` پیش‌فرض `'spa'` |
| `scaffoldProject` | `(options: ScaffoldOptions, host?: ScaffoldHost) => ScaffoldResult` | ساخت پروژه روی دیسک (یا محاسبه برای `dryRun`) |
| `listTemplateFiles` | `(kind: ZenithTemplateKind) => string[]` | فهرست مرتب مسیرهای نسبی فایل‌های یک نوع |
| `renderTemplateFile` | `(kind, { relative, vars }) => string` | رندر یک فایل قالب با overlay همان نوع و جایگزینی توکن‌ها (امضای positional `(kind, relative, vars)` منسوخ) |
| `validateProjectName` | `(name: string, cwd?: string) => string \| null` | `null` ⇒ معتبر؛ در غیر این صورت پیام خطای قابل‌نمایش |
| `dependencyVersion` | `(name: string) => string` | رنج caret برای پکیج Zenith (مثلاً `^2.0.0-rc.1`)؛ نام ناشناخته ⇒ `RangeError` |
| `TEMPLATE_PACKAGE_VERSIONS` | `Readonly<Record<string, string>>` | جدول نسخه‌های پین‌شدهٔ پکیج‌ها (همگام با نسخهٔ انتشار) |
| `MAX_PROJECT_NAME_LENGTH` | `number` | `100` |
| `ScaffoldError` | `Error` | `code` یکی از `INVALID_NAME` / `DEST_EXISTS` / `PATH_ESCAPE` / `WRITE_FAILED`؛ `exitCode`: `1` (اعتبارسنجی/کاربرد) یا `2` (خطای عملیاتی) |
| `DEFAULTS` | `Readonly<{ kind, force, dryRun }>` | `{ kind: 'spa', force: false, dryRun: false }` |

سازنده‌های قدیمی تک‌فایلی (facade سازگاری با `@zenith/cli`): `indexHtmlTemplate`, `mainTsTemplate`, `viteConfigTemplate`, `tsConfigTemplate`, `readmeTemplate`, `gitignoreTemplate`, `packageJsonTemplate`, `pwaManifestTemplate`, `pwaMainTsTemplate`, `pwaViteConfigTemplate`, `pwaReadmeTemplate`, `pwaServiceWorkerTemplate`.

### گزینه‌های `ScaffoldOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `name` | `string` | — (اجباری) | نام دایرکتوری پروژه (با `validateProjectName` بررسی می‌شود) |
| `kind` | `ZenithTemplateKind` | `'spa'` | نوع قالب |
| `cwd` | `string` | `process.cwd()` | دایرکتوری مرجعی که پروژه داخل آن ساخته می‌شود |
| `force` | `boolean` | `false` | نوشتن در دایرکتوری موجود و غیرخالی (بازنویسی فایل‌ها) |
| `dryRun` | `boolean` | `false` | محاسبهٔ manifest بدون نوشتن هیچ فایلی |

`ScaffoldResult`: `{ destination: string; files: Record<string, string>; written: string[] }` (در dry-run، `written` خالی است).

### نوع قالب‌ها

| نوع | تفاوت با `spa` |
|---|---|
| `spa` | پایه: `index.html`، `src/main.ts`، `vite.config.ts`، `tsconfig.json`، `eslint.config.mjs`، `test/state.test.ts`، `README.md`، `package.json`، `.gitignore` |
| `minimal` | حذف devDependency `@zenith/logger` از `package.json` |
| `pwa` | افزودن `<link rel="manifest" href="/manifest.json">` و `<meta name="theme-color">` به `index.html`؛ افزودن `vite-plugin-pwa` (`^0.21.2`) و `workbox-window` (`^7.3.0`) |
| `dashboard` | تزریق nav و بخش `#summary` در `index.html` و افزودن توضیح داشبورد به `README.md` |
| `ssr` | `index.html` با `<!--zen-outlet-->`؛ افزودن `@zenith/adapter-node` و `jsdom` (`^24.0.0`)؛ devDependencies `tsx` (`^4.23.0`) و `@types/node` (`^22.0.0`)؛ اسکریپت‌های `dev` (`tsx server/index.ts`)، `build` (`tsc --noEmit && vite build`) و `start` (`tsx server/index.ts --production`)؛ توضیح SSR در `README.md` |

### توکن‌های قالب (`TemplateVars`)

`__PROJECT_NAME__` (نام اصلی)، `__PROJECT_NAME_ESCAPED__` (امن برای HTML)، `__PROJECT_NAME_LOWER__`، `__SHORT_NAME__` (حداکثر ۱۲ کاراکتر). توکن‌های نسخه: `__ZENITH_STATE_VERSION__`، `__ZENITH_RUNTIME_VERSION__`، `__ZENITH_LOGGER_VERSION__`، `__ZENITH_VITE_PLUGIN_VERSION__`، `__ZENITH_ESLINT_PLUGIN_VERSION__`.

### اعتبارسنجی نام پروژه

`validateProjectName` قبل از هر عملیات روی نام اجرا می‌شود و نام زیر را رد می‌کند:

- خالی یا بلندتر از `100` کاراکتر (پس از نرمال‌سازی NFC)؛
- مسیر مطلق POSIX/Windows (`/x`، `C:\x`) یا هر نوع جداکنندهٔ مسیر (`/`، `\` و همتاهای Unicode)؛
- هر کاراکتری جز حروف/ارقام ASCII و `-`، `_`، `.`؛ یا شروع با غیر حرف/رقم (مثل `..` یا `.hidden`)؛
- نام‌های رزروشدهٔ Windows (`con`, `prn`, `aux`, `nul`, `com1..9`, `lpt1..9`) با یا بدون پسوند؛
- مسیر resolve شده‌ای که از `cwd` بیرون بزند.

### خطاهای `ScaffoldError`

| `code` | `exitCode` | معنی |
|---|---|---|
| `INVALID_NAME` | `1` | نام پروژه نامعتبر است |
| `DEST_EXISTS` | `1` | دایرکتوری مقصد موجود است و `force` روشن نیست |
| `PATH_ESCAPE` | `1` یا `2` | مسیر از `cwd`/مقصد بیرون می‌زند (`renderTemplateFile` با `..` یا `/` ابتدایی، یا مسیر فایل در scaffold) |
| `WRITE_FAILED` | `2` | خطای نوشتن فایل |

`scaffoldProject` پس از نوشتن، دایرکتوری‌های خالی `src/components` و `pages` را هم می‌سازد. بدون `force` فایل‌ها با flag `wx` نوشته می‌شوند؛ در صورت وجود دایرکتوری مقصد خطای `DEST_EXISTS` رخ می‌دهد. `host` تزریق‌پذیر (`ScaffoldHost`) برای تست است.

## مستندات مرتبط

- [README ریشه](../../README.md)
- [docs/GETTING-STARTED.md](../../docs/GETTING-STARTED.md)

## مجوز

MIT
