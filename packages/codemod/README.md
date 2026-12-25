# @zenith/codemod

کدمادهای AST برای مهاجرت Zenith 1.x → 2.0 (`#167`) — نه transform جداگانه‌اجراشونده با dry-run، حالت `--check` (از طریق `checkFailed`) و گزارش JSON-serializable.

- هر transform مستقل اجرا می‌شود (`transformText` زیرمجموعه را می‌گیرد).
- هر چیزی که ماشین نتواند امن اثبات کند به‌جای بازنویسی خاموش، `ManualItem` با فایل، شمارهٔ خط و دستورالعمل می‌شود.
- سینتکس نامعتبر فایل مهلک نیست: متن بدون تغییر می‌ماند و برای هر transform یک مورد manual ثبت می‌شود.
- پیش‌فرض dry-run است (`write: false`).

## نصب و ورود

```bash
npm install -D @zenith/codemod
```

```ts
import {
  runCodemods,
  transformText,
  resolveTransforms,
  transformById,
  isTestFile,
  FORM_CREATORS,
  TRANSFORMS,
  DEFAULTS,
  CodemodError,
  type CodemodReport,
  type FileResult,
  type ManualItem,
  type RunCodemodsOptions,
  type TextResult,
  type TransformId,
  type Transform,
  type TransformContext,
  type TransformOutput,
  type TextEdit,
} from '@zenith/codemod';
```

## شروع سریع

```ts test
import {
  runCodemods,
  transformText,
  resolveTransforms,
  isTestFile,
  TRANSFORMS,
  DEFAULTS,
  CodemodError,
  type CodemodReport,
  type ManualItem,
  type TextResult,
  type TransformId,
} from '@zenith/codemod';

// یک فایل، در حافظه (بدون fs)
const result: TextResult = transformText('src/form.ts', {
  text: "const form = createReactiveForm({ name: '' });\n",
  transforms: ['form-unify'],
});
export const rewritten = result.text; // createForm({ name: '' })
export const applied: readonly TransformId[] = result.applied;

// اجرای دیسکی: dry-run (پیش‌فرض) — چیزی نوشته نمی‌شود
const report: CodemodReport = runCodemods({
  root: 'src',
  transforms: ['console-to-logger'],
  write: false,
});
export const checkFailed: boolean = report.checkFailed;
export const changedCount: number = report.changedCount;
export const manual: readonly ManualItem[] = report.manual;

export const ids: readonly TransformId[] = TRANSFORMS.map((transform) => transform.id);
export const exampleTestFile = isTestFile('src/form.test.ts'); // true
export const defaults = DEFAULTS; // { root: '.', write: false }

export function describeTransform(id: TransformId): string {
  const found = resolveTransforms([id]);
  if (found.length === 0) return '';
  try {
    return found[0]!.description;
  } catch (error) {
    return error instanceof CodemodError ? error.message : '';
  }
}
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `runCodemods` | `(options?: RunCodemodsOptions) => CodemodReport` | اجرای دیسکی: خواندن، transform و (فقط با `write: true`) نوشتن |
| `transformText` | `(path: string, options: { text: string; transforms?: readonly TransformId[] }) => TextResult` | اعمال خالص transformها روی متن؛ امضای positional قدیمی `(path, text, ids?)` منسوخ است (`#55`) |
| `resolveTransforms` | `(ids?: readonly TransformId[]) => readonly Transform[]` | حل شناسه‌ها به transform؛ شناسهٔ ناشناخته ⇒ `CodemodError` |
| `transformById` | `(id: TransformId) => Transform \| undefined` | یافتن transform با شناسه |
| `TRANSFORMS` | `readonly Transform[]` | نه transform به ترتیب SPEC §۴.۷ |
| `isTestFile` | `(path: string) => boolean` | آیا مسیر فایل تست است (برای `clear-to-reset`) |
| `FORM_CREATORS` | `readonly string[]` | نام سازنده‌های قدیمی فرم که `form-unify` جایگزین می‌کند |
| `DEFAULTS` | `Readonly<{ root: '.', write: false }>` | پیش‌فرض‌های `RunCodemodsOptions` |
| `CodemodError` | `class extends Error` | خطای مهلک I/O یا پیکربندی؛ `file?: string` |
| `Transform` / `TransformContext` / `TransformOutput` / `TextEdit` | `type` | قرارداد transform (`id`, `description`, `run(ctx)` → `{ edits, manual, changes }`) |

### گزینه‌های `RunCodemodsOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `root` | `string` | `'.'` | ریشهٔ اسکن (نسبی/پیش‌فرض cwd) |
| `files` | `readonly string[]` | — (اسکن `root`) | فایل‌های صریح نسبی به `root`؛ فایل ناموجود ⇒ `CodemodError` |
| `transforms` | `readonly TransformId[]` | همهٔ نه transform | زیرمجموعهٔ transformها |
| `write` | `boolean` | `false` | نوشتن روی دیسک؛ `false` = dry-run |

### ساختار گزارش

- `CodemodReport`: `{ files: readonly FileResult[]; manual: readonly ManualItem[]; changedCount: number; checkFailed: boolean }` — همان شکلی که `zenith upgrade --report json` چاپ می‌کند (`#109` در CLI مصرف می‌کند).
- `FileResult`: `{ path; changed; applied: readonly TransformId[]; manual: readonly ManualItem[] }` (مسیر نسبی به root، `/`-نرمال).
- `TextResult`: `{ text: string; applied: readonly TransformId[]; manual: readonly ManualItem[] }`.
- `ManualItem`: `{ file: string; line: number; transform: TransformId; message: string }` (خط ۱-مبنا).
- `checkFailed` برابر `changedCount > 0` است (برای حالت `--check` در CLI).
- `manual` و `files` مرتب‌اند (فایل الفبا، سپس خط).

### محدودیت‌های اسکن

- پسوندهای منبع: `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs`, `.mts`, `.cts` (فایل‌های `.d.ts`/`.d.mts`/`.d.cts` نه).
- پوشه‌های مستثنی: `node_modules`, `.git`, `dist`, `build`, `coverage`, `.next`, `.cache`؛ symlinkها دنبال نمی‌شوند و فایل‌های بزرگ‌تر از ۱MB نادیده گرفته می‌شوند.
- سقف امنیتی: بیش از ۲۰٬۰۰۰ ورودی در اسکن ⇒ `CodemodError` (فایل‌های صریح بدهید). فایل‌های `.zenith-upgrade-*` نادیده گرفته می‌شوند.
- ویرایش‌های هم‌پوشان skipped و به‌صورت یک `ManualItem` گزارش می‌شوند.

## نه transform (SPEC §4.7)

| id | کاری که می‌کند |
|---|---|
| `destroy-to-dispose` | `.destroy()` ⇒ `.dispose()` روی نمونه‌های owned زنیت (binding-aware؛ `cancel()` عمداً خارج از دامنه است) |
| `process-to-bind` | فقط manual: `processTrack` ⇒ `bindTrack` نیاز به نمونهٔ `analytics` دارد |
| `clear-to-reset` | `clearX()`های منسوخ ⇒ `resetForTesting()` در فایل‌های تست؛ در غیر تست manual |
| `form-unify` | `createReactiveForm`/`createAdvancedForm`/`createWizardForm` ⇒ `createForm` (با همان آرگومان‌ها) |
| `error-class` | `throw new Error(msg)` ⇒ `ZenithError` (بازبین یک کد واقعی `ZEN-xxxx` انتخاب می‌کند) |
| `console-to-logger` | `console.*` تک‌آرگومانی ⇒ `logger.*`؛ بقیه manual |
| `cache-unify` | `registerCache` ⇒ `registerDevtoolsCache`؛ کش‌های دست‌ساز برای `createCache` علامت می‌خورند |
| `i18n-jalali` | توابع جلالی از `@zenith/i18n` به `@zenith/jalali` منتقل می‌شوند (نکات رفتار manual می‌مانند) |
| `runtime-imports` | importهای `@zenith/runtime` به پکیج‌های اصلی تقسیم می‌شوند؛ نام‌های متعلق به runtime manual می‌مانند |

- `throw new Error` هم `message` و هم `{ cause }` را منتقل می‌کند و import مربوط به `ZenithError` را تزریق می‌کند؛ `code: ''` موقت همیشه با یک مورد manual همراه است.
- `console.log`/`console.info` تک‌آرگومانی به `logger.info` نگاشت می‌شوند؛ `warn`/`error`/`debug` سطح خود را حفظ می‌کنند.
- specifierهای import که پس از حذف استفاده دیگر ندارند پاک‌سازی می‌شوند.

## نمونهٔ استفادهٔ CLI

```bash
# پیش‌نمایش تغییرات بدون نوشتن (dry-run)
zenith upgrade --report json

# بررسی CI: خروج غیرصفر اگر تغییری لازم باشد
zenith upgrade --check

# اعمال
zenith upgrade --write
```

پرچم‌ها و رفتار CLI در پکیج [`@zenith/cli`](../cli/README.md) است؛ این پکیج فقط موتور و گزارش را فراهم می‌کند.

## مستندات مرتبط

- [README ریشه](../../README.md)
- [`@zenith/cli`](../cli/README.md)

## مجوز

MIT
