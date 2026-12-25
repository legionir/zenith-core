# @zenith/cli

ابزار خط فرمان زنیت (`zenith`) برای ساخت پروژه، تولید کامپوننت/صفحه/اکشن، اجرای چرخهٔ توسعهٔ پروژه (`dev`/`build`/`test`)، عیب‌یابی (`doctor`)، مهاجرت ایمن (`upgrade`)، تحلیل استاتیک HTML (`check`)، prerender (`ssg`)، ممیزی PWA (`lighthouse`) و telemetry اختیاری.

## ویژگی‌ها

- **Scaffold یکپارچه:** `create` و `create-zenith-preview` هر دو از یک manifest داده‌محور در `@zenith/templates` استفاده می‌کنند؛ پنج قالب `spa`, `ssr`, `pwa`, `dashboard`, `minimal`.
- **بدون نصب خودکار وابستگی:** نه `create` و نه `dev/build/test` هیچ‌گاه `npm install` نمی‌کنند و fallback خودکار ندارند.
- **اجرای lifecycle پروژه:** ابتدا script هم‌نام پروژه را با npm اجرا می‌کند؛ در نبود script از Vite/Vitest **نصب‌شدهٔ همان پروژه** استفاده می‌کند.
- **خروجی JSON واحد:** `--json` دقیقاً یک envelope با `schemaVersion: 1` روی stdout می‌دهد (diagnosticها هم داخل همان ثبت می‌شوند).
- **کد خروج معنادار:** `0` موفق، `1` ورودی نامعتبر/شکست بررسی/وقفه، `2` خطای زیرساخت/spawn/deadline/serialization.
- **Doctor گراف فیزیکی:** realpath و نصب‌های هم‌زمان در `node_modules` را دنبال می‌کند و engines/range/peer/config/lockfile را گزارش می‌دهد.
- **Upgrade آگاه به binding:** فقط تبدیل‌های امن AST برای APIهای شناخته‌شده؛ تعارض‌ها به گزارش `MANUAL` می‌روند.
- **Telemetry اختیاری و پیش‌فرض خاموش:** بدون opt-in صریح و endpoint متعلق به کاربر، هیچ درخواست شبکه‌ای ندارد.

## نصب و اجرا

```bash
npm install -g @zenith/cli
# یا بدون نصب سراسری:
npx @zenith/cli create my-app
# یا از source در مخزن:
npx tsx packages/cli/src/index.ts --help
```

- Node موردنیاز خود CLI: `>=18.19`. کف Node **ابزارهای پروژهٔ تولیدی** (Vite/Vitest) `^20.19.0 || >=22.12.0` است (در `engines` قالب‌ها).
- وابستگی‌ها: `@zenith/expressions`، `@zenith/runtime`، `@zenith/logger`، `@zenith/templates`، `commander`، `semver`؛ peer: `@zenith/state`، `typescript`.
- ورودی‌های صادرشده در `package.json`: `.` (اجرایی/`getCliVersion`) و `./program` (کتابخانه‌ای؛ بدون autorun).
- اجرای `zenith` بدون آرگومان، help را چاپ می‌کند. `--version` نسخهٔ CLI را چاپ می‌کند.

## شروع سریع

```bash
zenith create my-shop --template spa
cd my-shop
npm install
npm run dev

zenith g component ProductCard
zenith g page Products
zenith g action addToCart
```

## دستورها

### `zenith create <project-name>`

ساخت پروژه در `./<project-name>` با قالب انتخاب‌شده.

| گزینه | پیش‌فرض | توضیح |
|---|---|---|
| `-t, --template <kind>` | `spa` | یکی از `spa`, `ssr`, `pwa`, `dashboard`, `minimal` |
| `--pwa` | — | alias برای `--template pwa`؛ با `--template` غیر از `spa`/`pwa` تعارض دارد و خطا می‌دهد |
| `--no-git` | (`git init` انجام می‌شود) | صرف‌نظر از git init؛ خطای git مانع ساخت فایل‌ها نمی‌شود |

- نام پروژه با `validateProjectName` (در `@zenith/templates`) و پس از `trim` و نرمال‌سازی `NFC` بررسی می‌شود؛ نام نامعتبر یا وجود پوشه ⇒ خطا (exit 1).
- پوشه به‌صورت **انحصاری** ساخته می‌شود (`mkdirSync` بدون recursive) و فایل‌ها با `flag: 'wx'` نوشته می‌شوند تا نویسندهٔ هم‌زمان بازنویسی نشود؛ در صورت خطا فایل‌ها/پوشه‌های ساخته‌شده در همان اجرا پاک می‌شوند (فقط همان‌هایی که خودش ساخته).
- مسیر هر فایل نسبت به مقصد بررسی می‌شود (جلوگیری از فرار از مسیر پروژه ⇒ `CliFailure` با کد ۲).
- مدیر بسته (`pnpm`/`yarn`/`npm`) از `npm_config_user_agent` یا وجود `pnpm-lock.yaml`/`yarn.lock` در cwd تشخیص داده می‌شود و دستور `install`/`dev` پیشنهادی چاپ می‌شود — **اجرا نمی‌شود**.
- وابستگی‌های نوشته‌شده در `package.json` از **نسخه‌های metadata خود workspace** پر می‌شوند (نه `workspace:*`). برای نصب خارجی، این پکیج‌ها باید منتشر/در دسترس باشند.
- در پایان، پوشه‌های `src/components` و `pages` تضمین می‌شوند (حتی اگر در قالب نبودند).
- `--json` خروجی `{ name, template, destination, files }` را در `data` می‌دهد.

#### فایل‌های ساخته‌شده

پایهٔ مشترک همهٔ قالب‌ها (`@zenith/templates`، به ترتیب manifest):

| فایل | توضیح |
|---|---|
| `package.json` | اسکریپت‌ها (`dev`, `build`, `preview`, `test`, `lint`) و وابستگی‌ها با نسخه‌های release |
| `tsconfig.json` | تنظیم TypeScript |
| `.gitignore` | `node_modules/`, `dist/`, `.env`, `.env.local`, `*.log`, `.DS_Store`, `.vite/` |
| `test/state.test.ts` | تست شروع پروژه (Vitest) |
| `index.html` | صفحهٔ اصلی با دایرکتیوهای Zenith |
| `src/main.ts` | نقطهٔ ورود مرورگر: state و actionها |
| `vite.config.ts` | Vite + پلاگین Zenith |
| `README.md` | راهنمای پروژه |
| `eslint.config.mjs` | پیکربندی ESLint 9 |

تفاوت قالب‌ها:

| قالب | تغییرات نسبت به پایه |
|---|---|
| `spa` | همان پایه + پوشه‌های `src/components` و `pages` |
| `minimal` | override `index.html` و `src/main.ts`؛ حذف `@zenith/logger` از `dependencies` |
| `pwa` | افزودن `public/manifest.json`، `public/sw.js`، `public/icons/app.svg` + override `src/main.ts`, `vite.config.ts`, `README.md`؛ `index.html` لینک manifest و theme-color می‌گیرد؛ devDeps `vite-plugin-pwa` و `workbox-window` |
| `dashboard` | تزریق nav و section خلاصه در `index.html` + افزودن یادداشت به `README.md` |
| `ssr` | افزودن `server/index.ts` و `src/vite-env.d.ts` + override `src/main.ts`؛ `index.html` جایگزین `<div id="app">` با `<!--zen-outlet-->`؛ deps `@zenith/adapter-node` و `jsdom` و devDeps `tsx`, `@types/node`؛ اسکریپت‌های `dev`: `tsx server/index.ts`، `build`: `tsc --noEmit && vite build`، `start`: `tsx server/index.ts --production` (HMR با Vite middleware در dev، سرو استاتیک production، متغیر `PORT`) |

> `create` فقط فایل می‌نویسد: نه نصب وابستگی انجام می‌دهد و نه build اجرا می‌کند. پذیرش نهایی نصب/typecheck/build/ممیزی مرورگر قالبی در این محیط اجرا نشده است.

### `zenith generate <type> <name>` (alias: `g`)

تولید `component`, `page` یا `action` **بدون بازنویسی** فایل موجود. `<type>` به حروف کوچک تبدیل می‌شود.

| گزینه | پیش‌فرض | توضیح |
|---|---|---|
| `-d, --dir <directory>` | `pages` برای page، `src/components` برای component، `src/actions` برای action | پوشهٔ خروجی را override می‌کند |

| نوع | قاعدهٔ نام | مسیر پیش‌فرض / نام فایل | محتوا |
|---|---|---|---|
| `component` | PascalCase (`^[A-Z][a-zA-Z0-9]*$`) | `src/components/<kebab-case>.html` مثل `UserCard` → `user-card.html` | `<zen-component name="user-card"><template>…<slot></slot></template></zen-component>` |
| `page` | PascalCase | `pages/<kebab-case>.html` مثل `About` → `about.html` | `<div class="page page-about">…` |
| `action` | camelCase (`^[a-z][a-zA-Z0-9]*$`) | `src/actions/<kebab-case>.ts` مثل `saveUser` → `save-user.ts` | `import { Zen } from '@zenith/runtime'` + `import { logger } from '@zenith/logger'` + `Zen.action('saveUser', ({ state, element, event }) => {…})` |

- نام kebab از الگوی `/([a-z0-9])([A-Z])/` ساخته می‌شود؛ نام پس از `trim` و `NFC` نرمال می‌شود.
- نوع ناشناخته یا نام با قالب اشتباه ⇒ خطا (exit 1). فایل موجود ⇒ `File already exists` (exit 1).
- `--json` خروجی `{ type, name, file }` می‌دهد.

### `zenith info`

نسخهٔ CLI، نسخهٔ Node و فهرست دستورهای ثبت‌شده را چاپ می‌کند (`data`: `{ version, node, commands }`).

### چرخهٔ توسعه: `dev` / `build` / `test`

```bash
zenith dev --cwd ./my-app
zenith build --cwd ./my-app --json
zenith test --cwd ./my-app --timeout 120000
zenith test --cwd ./my-app --watch
```

| گزینه | پیش‌فرض | توضیح |
|---|---|---|
| `--cwd <directory>` | `.` | پوشهٔ پروژه |
| `--config <file>` | — | فایل پیکربندی صریح ابزار |
| `--timeout <ms>` | `0` (بدون deadline) | مهلت کل فرایند فرزند؛ `0` یعنی بدون deadline |
| `[args...]` | — | آرگومان‌های اضافی ابزار که بعد از `--` به فرزند می‌روند |
| `--host <host>` (فقط `dev`) | fallback وابسته به Vite: `0.0.0.0` | آدرس bind |
| `--port <port>` (فقط `dev`) | — | پورت توسعه |
| `--watch` (فقط `test`) | خاموش | ورود صریح به حالت watch |

- ابتدا script هم‌نام پروژه (`dev`/`build`/`test`) را با npm اجرا می‌کند؛ در نبود script از Vite/Vitest نصب‌شدهٔ همان پروژه استفاده می‌کند. دانلود/install خودکار، fallback موفق یا shell interpolation روی آرگومان‌های کاربر وجود ندارد.
- به script سفارشی flag پیش‌فرض Vite تزریق نمی‌شود. script حاوی `vitest run` برای `--watch` باید توسط کاربر به script سازگار با watch تبدیل شود.
- scriptهای lifecycle می‌توانند کد دلخواه پروژه را اجرا کنند؛ فقط پروژهٔ مورداعتماد را اجرا کنید.
- روی POSIX، SIGINT/SIGTERM به process group منتقل و در deadline force-kill می‌شود؛ روی Windows برای جلوگیری از orphan از `taskkill /T /F` استفاده می‌شود (توقف forceful) و نیازمند شاهد OS-specific در اعتبارسنجی نهایی است.
- کد خروج خام runner در `data` نگه داشته می‌شود.

### `zenith doctor` (alias: `zenith check --cwd` → فقط `--cwd` برای doctor)

```bash
zenith doctor --cwd ./my-app --json
```

| گزینه | پیش‌فرض | توضیح |
|---|---|---|
| `--cwd <directory>` | `.` | پوشهٔ پروژه |

- گراف **فیزیکی** `node_modules` را با realpath دنبال می‌کند؛ دو نصب state حتی با نسخهٔ برابر خطاست.
- Node engines، rangeها، peerها، وابستگی غایب، config و lockfileهای متعارض را گزارش می‌کند.
- config پویا نیاز به بررسی دستی دارد؛ این نسخه inspector مخصوص `node_modules`/pnpm است، نه تأییدکنندهٔ Yarn PnP.
- خروجی `data`: گزارش با `findings` (هر آیتم `{ level, code, message, path? }`). وجود finding با سطح `error` ⇒ exit 1.

### `zenith upgrade`

```bash
zenith upgrade --cwd ./my-app --json        # فقط plan؛ هیچ فایلی تغییر نمی‌کند
zenith upgrade --cwd ./my-app --write       # اعمال با backup اختصاصی
```

| گزینه | پیش‌فرض | توضیح |
|---|---|---|
| `--cwd <directory>` | `.` | پوشهٔ پروژه |
| `--write` | `false` | اعمال plan؛ بدون آن فقط خواندنی (plan) است |

- تبدیل AST/binding-aware برای `const` نمونه‌های کلاس‌های شناخته‌شدهٔ Zenith از `destroy` به `dispose` و import/namespace قدیمی notifications.
- comment/string، local shadowed، object نامرتبط و متغیر mutable تغییر نمی‌کنند. migrationهای پرخطر/سایر majorها خودکار ادعا نمی‌شوند.
- rangeهای خاص، downgrade یا تغییر major به گزارش `manual` می‌روند و **exit 1** می‌دهند.
- `--write` backup با پسوند `.zenith.bak` را با ایجاد انحصاری می‌نویسد؛ backup قبلی overwrite نمی‌شود. در شکست جزئی rollback انجام می‌شود؛ ویرایش هم‌زمان overwrite نمی‌شود و در صورت نیاز backup برای بازیابی دستی حفظ می‌شود.
- lockfile و وابستگی نصب‌شده خودکار تغییر نمی‌کنند؛ پس از review جداگانه نصب کنید.
- خروجی `data`: `{ applied, changes: [{ path, migrations }], manual }`.

### `zenith check [path]`

تحلیل استاتیک فایل‌های HTML برای دایرکتیوها و expressionهای Zenith.

| گزینه | توضیح |
|---|---|
| `--strict` | warningها خطا محسوب می‌شوند (مناسب CI) |
| `--ci` | alias برای `--strict` |
| `--quiet` | فقط خلاصه، بدون نمایش تکی findingها |

- `path` می‌تواند پوشه (پیمایش بازگشتی HTML) یا یک فایل `.html`/`.htm` باشد؛ پیش‌فرض `.`.
- پیدا کردن خطاهای سینتکس expression، متغیر تعریف‌نشده، دایرکتیو نامعتبر/منسوخ، مسائل امنیتی (`compileAndRender` حذف‌شده)، و warningهای `zen-if` بدون `zen-else`/`zen-for` بدون `zen-key`؛ `zen-action` با handler تعریف‌نشده به‌عنوان info.
- مسیر ناموجود یا فایل غیر HTML ⇒ خروج 2 در `runCheck` (در دستور CLI به exit 1 نگاشت می‌شود). نبود HTML ⇒ 0.
- بدون `--strict`/`--ci`، وجود finding خطای خروجی غیرصفر ایجاد نمی‌کند (طبق قرارداد `runCheck` خروجی بر اساس خطا/`strict` است).

### `zenith lighthouse <path>`

ممیزی PWA با Lighthouse روی پروژهٔ buildشده (نیازمند `lighthouse` و Chrome).

| گزینه | پیش‌فرض | توضیح |
|---|---|---|
| `--port <port>` | random (`0`) | پورت سرور استاتیک موقت |
| `--ci` | — | حالت CI: خروج 1 اگر امتیاز PWA کمتر از آستانه باشد |
| `--min-score <score>` | `90` | حداقل امتیاز PWA برای CI |
| `--chrome-path <path>` | — | مسیر اجرایی Chrome/Chromium |
| `--verbose` | — | خروجی جزئی |

- خطای اجرا ⇒ exit 2. `data` نتیجهٔ ممیزی است و `passed` تعیین‌کنندهٔ exit 0/1 است.

### `zenith create-zenith-preview [name]`

پیش‌نمایش جادوگر `npm create zenith` بدون نوشتن روی دیسک (خروجی از همان manifest `@zenith/templates`). `name` پیش‌فرض `my-zenith-app`؛ `-t, --template <kind>` پیش‌فرض `spa` (پنج قالب). نام نامعتبر ⇒ exit 1. `data`: `{ name, template, files }`.

### `zenith telemetry [action]`

مدیریت telemetry اختیاری: `on`، `off` یا `status`.

- پیش‌فرض **کاملاً خاموش**؛ بدون `zenith telemetry on` یا `ZENITH_TELEMETRY=1` هیچ ارسال شبکه‌ای وجود ندارد.
- `ZENITH_TELEMETRY=0` بر هر کانفیگی غالب است (kill switch).
- بدون تعیین `ZENITH_TELEMETRY_ENDPOINT` (فقط `https://` پذیرفته می‌شود) حتی کاربر راضی نیز هیچ درخواستی خارج نمی‌شود؛ هیچ سرور پیش‌فرضی وجود ندارد.
- فایل کانفیگ: `<ZENITH_CONFIG_HOME یا ~/.zenith>/telemetry.json` با `{ enabled }`.
- فیلدهای ممکن رویداد: نام رویداد، نسخهٔ CLI، major نسخهٔ Node، platform، فلگ `ci`. مسیر فایل/نام پروژه/کاربر/PII هرگز ارسال نمی‌شود (sanitize کلیدهای حساس). خطای ارسال best-effort و بی‌صدا است.

### `zenith ssg`

prerender ایستای مسیرها با هستهٔ fs-free در `@zenith/ssr` (dynamic import) و نوشتن خروجی روی دیسک.

| گزینه | پیش‌فرض | توضیح |
|---|---|---|
| `-r, --routes <paths...>` | **الزامی** | مسیرهای prerender (فاصله‌جدا) |
| `--routes-file <file>` | — | فایل متنی مسیرها (هر خط یکی) که به `routes` اضافه می‌شود (اگر فایل موجود باشد) |
| `-t, --template <file>` | **الزامی** | فایل template پروژه (مثل `index.html`) |
| `-o, --out-dir <dir>` | `dist` | پوشهٔ خروجی |
| `-c, --concurrency <n>` | `4` | هم‌روندی رندر |
| `--trailing-slash` | `false` | خروجی به‌صورت `<route>/index.html` |
| `--sitemap-host <host>` | — | تولید `sitemap.xml` با hostname مشخص |
| `--robots` | `false` | تولید `robots.txt` |
| `--no-fail-on-error` | `failOnError = true` | ادامه در صورت شکست رندر یک مسیر |

- `<body>` قالب به‌عنوان template و `<head>` به‌عنوان head به `prerender` داده می‌شود؛ timeout پیش‌فرض ۱۵٬۰۰۰ms.
- نبود `@zenith/ssr` یا فایل template ⇒ خطا (exit 2).
- `data`: `{ written, rendered, failed: [{ route, error }], durationMs }`. اگر شکستی رخ داده و `failOnError` فعال است ⇒ exit 1.

## `--json` و قرارداد خروجی

- `--json` (گزینهٔ سراسری؛ قبل یا بعد از دستور) یک envelope می‌دهد:

```json
{
  "schemaVersion": 1,
  "command": "build",
  "ok": true,
  "exitCode": 0,
  "data": {},
  "messages": [],
  "errors": [],
  "truncated": false
}
```

- `messages`/`errors` متن‌های چاپ‌شدهٔ CLI/کودک را تا سقف **۲۵۶Ki کاراکتر** نگه می‌دارند؛ سرریز با `truncated: true` اعلام می‌شود.
- `--json` بعد از delimiter `--` متعلق به فرزند است، نه CLI.
- اگر `data` قابل serialize نباشد، exit 2 با envelope خطای serialization چاپ می‌شود.
- `ok` وقتی `true` است که `exitCode === 0` باشد. کدهای خروج: `0` موفق، `1` ورودی/شکست بررسی، `2` خطای زیرساخت.
- help/version با کد 0 بسته می‌شوند و اشتباه آرگومان با کد 1.

## استفادهٔ برنامه‌ای

```ts test
import { runCli, createProgram } from '@zenith/cli/program';
import { getCliVersion } from '@zenith/cli';

// ساخت program بدون parse یا اجرای subprocess (مناسب تست/ابزارها)
const program = createProgram();
void program.name();
void program.commands.length;

// اجرای همان CLI با کنترل کد خروج (بدون process.exit)
async function example(): Promise<void> {
  const code: 0 | 1 | 2 = await runCli(['info', '--json']);
  void code;
  const version: string = getCliVersion();
  void version;
}
void example;
```

- `runCli(argv = process.argv.slice(2))` خروجی `Promise<0 | 1 | 2>` می‌دهد و هرگز `process.exit` صدا نمی‌زند؛ `index.ts` (entry اجرایی) فقط `process.exitCode` را ست می‌کند و برای خطای غیرمنتظره ۲ برمی‌گرداند.
- `createProgram()` بدون side effect است و `output` را به session فعال متصل می‌کند؛ در صورت نبود session روی stdout/stderr می‌نویسد.
- `withOutputSession` از `./output` (داخلی) هر invocation را ایزوله نگه می‌دارد؛ library callerها `process.exitCode` را تغییر نمی‌دهند.
- `getCliVersion()` نسخه را از define زمان build (`__ZENITH_PKG_VERSION__`) یا `package.json` معتبر CLI می‌خواند (فایل consumer را به‌عنوان metadata CLI نمی‌پذیرد) و در نهایت fallback دارد.

## محدودیت‌ها و نکات

- هیچ‌کدام از دستورها وابستگی نصب نمی‌کنند؛ پس از `create` یا `upgrade` باید صراحتاً نصب/regenerate lockfile انجام دهید.
- قالبی که در `create` ساخته می‌شود از `@zenith/templates` می‌آید؛ تغییرات در قالب‌ها باید در آن پکیج انجام شود (فقط facadeها در CLI مانده‌اند).
- `doctor` ابزار Yarn PnP/بررسی کامل config پویا نیست؛ PnP/resolverهای غیرفیزیکی پشتیبانی نمی‌شوند.
- `check` فقط فایل‌های `.html`/`.htm` را بررسی می‌کند و static است (بدون typecheck زبان برنامه).
- `ssg` به `@zenith/ssr` نیاز دارد و template را به بدنه/head split می‌کند.
- `lighthouse` به نصب محلی `lighthouse` و Chrome نیاز دارد و در این محیط بدون آن‌ها قابل اجرا نیست.
- تست، build، pack/install و شاهد مصرف‌کنندهٔ نهایی این بخش در این محیط اجرا نشده‌اند؛ این README قرارداد پیاده‌سازی فعلی سورس است.

## مستندات مرتبط

- [`@zenith/templates`](../templates/README.md) — manifest قالب‌ها و `validateProjectName`
- [`@zenith/ssr`](../ssr/README.md) — `prerender` مورد استفادهٔ `zenith ssg`
- [`@zenith/create-zenith`](../create-zenith/README.md) — جادوگر `npm create zenith` (بستهٔ مستقل)
- [`@zenith/vite-plugin`](../vite-plugin/README.md) — پلاگین Vite قالب‌ها
- [`@zenith/eslint-plugin`](../eslint-plugin/README.md) — lint دایرکتیوهای Zenith
- [docs/GETTING-STARTED.md](../../docs/GETTING-STARTED.md)
- [docs/OPTIONS-REFERENCE.md](../../docs/OPTIONS-REFERENCE.md)
- [README ریشه](../../README.md)

## مجوز

MIT
