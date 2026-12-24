# @zenith/create-zenith

اسکافولدر مستقل پروژه‌های زنیت (`#158`) — بر پایهٔ موتور `@zenith/templates`، همان موتوری که `zenith create` استفاده می‌کند.

```bash
npx @zenith/create-zenith my-app --template ssr
cd my-app
npm run dev
```

## نصب و ورود

```bash
npm install -D @zenith/create-zenith
```

```ts
import {
  parseCreateArgs,
  runCreate,
  getCreateVersion,
  CreateCLIError,
  DEFAULTS,
  detectPackageManager,
  buildInstallArgs,
  runInstall,
  runGitInit,
  CREATE_PACKAGE_MANAGERS,
  type CreatePlan,
  type CreateResult,
  type CreateHost,
  type CreatePackageManager,
  type SpawnHost,
} from '@zenith/create-zenith';
```

> ورودی اصلی `@zenith/create-zenith` هنگام import، CLI را با `process.argv` اجرا می‌کند (مثل `@zenith/cli`). برای استفادهٔ کتابخانه‌ای بدون side-effect از `./program` (یا `parseCreateArgs`/`runCreate`) استفاده کنید.

## شروع سریع (کتابخانه‌ای)

```ts test
import {
  parseCreateArgs,
  runCreate,
  DEFAULTS,
  type CreatePlan,
  type CreateResult,
  type SpawnHost,
} from '@zenith/create-zenith';

const plan: CreatePlan = parseCreateArgs(['my-app', '--template', 'ssr', '--no-install', '--no-git'], process.cwd());
export const kind = plan.kind; // 'ssr'
export const pm = plan.pm; // 'npm' | 'pnpm' | 'yarn' | 'bun' (تشخیص خودکار)

// اجرای کامل با host تزریق‌شده (بدون نوشتن واقعی روی دیسک در dry-run):
const out: string[] = [];
const err: string[] = [];
const spawn: SpawnHost = {
  run: (_cmd, _options) => ({ status: 0 }),
};
const result: CreateResult | null = null;
const exitCode: number = runCreate(['my-app', '--dry-run', '--json'], {
  cwd: process.cwd(),
  out: (line) => out.push(line),
  err: (line) => err.push(line),
  spawn,
});
void result;
export const defaults = DEFAULTS; // { template: 'spa', install: true, git: true, ... }
export const code = exitCode; // 0
```

## CLI

```bash
create-zenith <name> [options]
```

| گزینه | پیش‌فرض | توضیح |
|---|---|---|
| `-t, --template <kind>` | `spa` | `spa` \| `ssr` \| `pwa` \| `dashboard` \| `minimal` |
| `--pwa` | — | alias برای `--template pwa` (با هر `--template` دیگر ناسازگار است) |
| `--pm <npm\|pnpm\|yarn\|bun>` | تشخیص خودکار | package manager برای `--install` |
| `--install` / `--no-install` | `true` | اجرای `<pm> install` پس از اسکافولد |
| `--git` / `--no-git` | `true` | اجرای `git init` پس از اسکافولد |
| `--force` | `false` | نوشتن در دایرکتوری موجود و غیرخالی (بازنویسی) |
| `--dry-run` | `false` | فقط چاپ پلن؛ هیچ نوشتن/نصب/git |
| `--yes`, `-y` | `false` | پذیرش همهٔ پیش‌فرض‌ها (رزرو برای promptهای آینده) |
| `--json` | `false` | چاپ نتیجهٔ ماشین‌خوان روی stdout |
| `--ts` | — | قالب‌های TypeScript (تنها نوع موجود) |
| `-V, --version` | — | چاپ نسخه |
| `-h, --help` | — | چاپ راهنما |

- `--js` با خطای «JavaScript templates are not available; only TypeScript (--ts).» رد می‌شود.
- گزینه‌های `--template=` و `--pm=` (با `=`) هم پشتیبانی می‌شوند.
- خروجی داده‌ها (`--json`، راهنما، نسخه، پیام موفقیت) روی stdout و تشخیص‌ها/خطاها روی stderr می‌روند.

### کدهای خروج

| کد | معنی |
|---|---|
| `0` | موفقیت |
| `1` | خطای استفاده/اعتبارسنجی (نام نامعتبر، گزینهٔ ناشناخته، قالب ناشناخته، تعارض `--pwa`) |
| `2` | خطای عملیاتی (شکست نوشتن/نصب؛ فایل‌های نوشته‌شده حفظ و گزارش می‌شوند) |

`--help` و `--version` روی stdout با کد خروج `0` چاپ می‌شوند. در شکست `install`، پروژه نوشته‌شده حفظ می‌شود و خروجی `2` است.

### نام پروژه

نام ورودی `trim` و `NFC` نرمال‌سازی و با `validateProjectName` از `@zenith/templates` اعتبارسنجی می‌شود (حروف/ارقام ASCII و `-`، `_`، `.`؛ بدون جداکنندهٔ مسیر؛ بدون نام‌های رزروشدهٔ Windows؛ بدون خروج از `cwd`).

## API

| نماد | امضا | توضیح |
|---|---|---|
| `parseCreateArgs` | `(argv: readonly string[], cwd?: string) => CreatePlan` | پارس argv (بدون node/bin)؛ خطای استفاده ⇒ `CreateCLIError` (exit 1) |
| `runCreate` | `(argv: readonly string[], host?: Partial<CreateHost> & { cwd?: string }) => number` | اجرای کامل و برگرداندن کد خروج (0/1/2) |
| `getCreateVersion` | `() => string` | نسخهٔ اسکافولدر از `package.json` (fallback: `'2.0.0-rc.1'`) |
| `CreateCLIError` | `class extends Error` | `exitCode: 1 \| 2` |
| `DEFAULTS` | `Readonly<object>` | `{ template: 'spa', install: true, git: true, force: false, dryRun: false, yes: false, json: false }` |
| `detectPackageManager` | `(options?: { pm?: CreatePackageManager; cwd?: string; userAgent?: string }) => CreatePackageManager` | اولویت: `--pm` ← `npm_config_user_agent` ← lockfile کنار `cwd` (`pnpm-lock.yaml`، `yarn.lock`، `bun.lockb`/`bun.lock`) ← `npm` |
| `buildInstallArgs` | `(pm: CreatePackageManager) => readonly string[]` | `['install']` (آرایهٔ argv، هرگز رشتهٔ shell) |
| `runInstall` | `(pm, { cwd, spawn? }) => number` | اجرای نصب؛ خروجی exit status. امضای قدیمی `(pm, cwd, spawn?)` منسوخ است |
| `runGitInit` | `(cwd: string, spawn?: SpawnHost) => boolean` | `git init --quiet`؛ نبودن git ⇒ `false` (هرگز throw نمی‌کند) |
| `CREATE_PACKAGE_MANAGERS` | `readonly CreatePackageManager[]` | `['npm', 'pnpm', 'yarn', 'bun']` |

### `CreatePlan`

`{ name, kind, pm, pmExplicit, install, git, force, dryRun, yes, json, cwd }`

### `CreateResult` (خروجی `--json`)

`{ name, template, destination, files: string[], pm, installed, git, dryRun }`

### `CreateHost`

`{ spawn: SpawnHost; out: (line: string) => void; err: (line: string) => void }` — همه اختیاری/تزریق‌پذیر برای تست.

### `SpawnHost`

```ts
interface SpawnHost {
  run(cmd: string, options: { args: readonly string[]; cwd: string }): { status: number };
  run(cmd: string, args: readonly string[], cwd: string): { status: number }; // منسوخ
}
```

نصب‌ها از `execFileSync` با آرایهٔ argv (بدون shell، timeout ۵ دقیقه) استفاده می‌کنند.

## قالب‌ها

شرح کامل نوع قالب‌ها (`spa`، `ssr`، `pwa`، `dashboard`، `minimal`) و اسکافولد در [README پکیج `@zenith/templates`](../templates/README.md) آمده است.

## مستندات مرتبط

- [README ریشه](../../README.md)
- [docs/GETTING-STARTED.md](../../docs/GETTING-STARTED.md)
- [`@zenith/templates`](../templates/README.md)

## مجوز

MIT
