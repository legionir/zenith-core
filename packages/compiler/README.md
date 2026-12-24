# @zenith/compiler

پیش‌کامپایلر قالب‌های Zenith — قالب HTML را به تابع `render` جاوااسکریپت بهینه تبدیل می‌کند تا در زمان اجرا walker و parse دوباره انجام نشود؛ به‌علاوهٔ type-check اختیاری قالب (`stateTypes`) و چارچوب تست parity بین runtime و compiler.

- دایرکتیوهای قابل‌کامپایل در زمان build به کد مستقیم تبدیل می‌شوند و بقیه (`RUNTIME_DIRECTIVES`) روی عنصر حفظ و به runtime walker سپرده می‌شوند.
- خروجی `code` تابع `render(...)` با ABI ثابت است (پارامترهای تزریقی `effect`, `signal`, `sanitizeHTML`, `state`, `processChildren`, `sanitizeHTMLTrusted`, `evalExpr`, `diagnostics`) و dispose سراسری را روی `root.__zenDispose` می‌گذارد.
- type-check قالب opt-in است: بدون `stateTypes` هیچ تحلیلی انجام نمی‌شود؛ با `stateTypes` یافته‌های `ZEN-502` گزارش می‌شوند.

## نصب و ورود

```bash
npm install @zenith/compiler
```

```ts
import {
  compileTemplate,
  COMPILABLE_DIRECTIVES,
  RUNTIME_DIRECTIVES,
  DEFAULTS,
  analyzeTemplateTypes,
  runParityTest,
  runAllParityTests,
  generateParityReport,
  STANDARD_TEST_SUITES,
  CORE_DIRECTIVES,
  type CompiledTemplate,
  type CompilerOptions,
  type TemplateStateTypes,
  type TemplateTypeDiagnostic,
  type ParityRunnerOptions,
  type ParityReport,
} from '@zenith/compiler';
```

**پارسر DOM:** در مرورگر از `DOMParser` بومی استفاده می‌شود؛ در Node باید peer اختیاری `jsdom@^24` نصب باشد (`npm install jsdom`) وگرنه `compileTemplate` با خطای راهنما (`SSR_JSDOM_REQUIRED`) reject می‌شود.

## شروع سریع

```ts test
import {
  compileTemplate,
  analyzeTemplateTypes,
  COMPILABLE_DIRECTIVES,
  RUNTIME_DIRECTIVES,
  STANDARD_TEST_SUITES,
  runParityTest,
  generateParityReport,
  DEFAULTS,
  type CompiledTemplate,
  type TemplateStateTypes,
  type TemplateTypeDiagnostic,
  type ParityRunnerOptions,
  type ParityReport,
} from '@zenith/compiler';

const stateTypes: TemplateStateTypes = { user: 'object', count: 'number', title: 'string' };

export const diagnostics: TemplateTypeDiagnostic[] = analyzeTemplateTypes(
  '<h1 zen-text="$title"></h1><span zen-text="$count"></span>',
  stateTypes,
);

export async function compile(html: string): Promise<CompiledTemplate> {
  return compileTemplate(html, { strict: false, stateTypes });
}

const runners: ParityRunnerOptions = {
  runtimeRunner: ({ html }) => html,
  compilerRunner: ({ html }) => html,
};

export const results = runParityTest(STANDARD_TEST_SUITES[0]!, runners);
const passed = results.filter((r) => r.match).length;
export const report: ParityReport = {
  total: results.length,
  passed,
  failed: results.length - passed,
  results,
};
export const text = generateParityReport(report);

export const compilable: string[] = [...COMPILABLE_DIRECTIVES];
export const runtimeOnly: string[] = [...RUNTIME_DIRECTIVES];
export const defaults = DEFAULTS; // { minify: false, sourceMap: false, mode: 'spa' }
```

```html test
<div zen-if="$user">
  <h1 zen-text="$user.name"></h1>
  <ul>
    <li zen-for="item in $items" zen-text="$item"></li>
  </ul>
</div>
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `compileTemplate` | `(html: string, options?: CompilerOptions) => Promise<CompiledTemplate>` | کامپایل یک قالب HTML در یک session ایزوله |
| `analyzeTemplateTypes` | `(html: string, stateTypes?: TemplateStateTypes) => TemplateTypeDiagnostic[]` | موتور مشترک type-check قالب (compiler و language-server)؛ بدون `stateTypes` خروجی خالی است |
| `COMPILABLE_DIRECTIVES` | `Set<string>` | دایرکتیوهایی که به کد مستقیم تبدیل می‌شوند (جدول زیر) |
| `RUNTIME_DIRECTIVES` | `Set<string>` | دایرکتیوهایی که روی عنصر حفظ و به runtime walker سپرده می‌شوند (جدول زیر) |
| `runParityTest` | `(suite: ParityTestSuite, options: ParityRunnerOptions) => ParityResult[]` | مقایسهٔ خروجی runtime و compiler برای یک suite؛ امضای positional قدیمی (`ZEN-DEPR-090`) منسوخ است |
| `runAllParityTests` | `(options: ParityRunnerOptions) => ParityReport` | اجرای همهٔ `STANDARD_TEST_SUITES`؛ امضای positional قدیمی (`ZEN-DEPR-091`) منسوخ است |
| `generateParityReport` | `(report: ParityReport) => string` | گزارش متنی خوانا از نتیجهٔ parity |
| `STANDARD_TEST_SUITES` | `ParityTestSuite[]` | suiteهای استاندارد برای دایرکتیوهای اصلی |
| `CORE_DIRECTIVES` | `readonly string[]` | ۲۴ دایرکتیوی اصلی که باید در هر دو حالت رفتار یکسان داشته باشند |
| `DEFAULTS` | `Readonly<{ minify: false, sourceMap: false, mode: 'spa' }>` | پیش‌فرض‌های منجمد (جدول پایین) |

### گزینه‌های `CompilerOptions` (`compileTemplate(html, options?)`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `strict` | `boolean` | `false` | `true` = دایرکتیو پشتیبانی‌نشده یا یافتهٔ type-check خطا پرتاب می‌کند؛ `false` = warning و واگذاری به runtime |
| `stateTypes` | `TemplateStateTypes` | — (غایب = legacy) | قرارداد نوع state برای type-check قالب (#111)؛ یافته‌ها به `warnings` می‌روند و در `strict` خطا می‌شوند |

`CompileOptions` نام قدیمی/منسوخ (`@deprecated Use CompilerOptions`) است.

### `DEFAULTS`

| کلید | پیش‌فرض | توضیح |
|---|---|---|
| `minify` | `false` | پیش‌فرض منجمد (در `CompilerOptions` فعلی تعریف نشده) |
| `sourceMap` | `false` | پیش‌فرض منجمد (در `CompilerOptions` فعلی تعریف نشده) |
| `mode` | `'spa'` | پیش‌فرض منجمد (در `CompilerOptions` فعلی تعریف نشده) |

> `compileTemplate` در پیاده‌سازی فعلی فقط `strict` و `stateTypes` را می‌خواند؛ این سه کلید صرفاً قرارداد منجمد `DEFAULTS` (گیت `#53`) هستند.

### خروجی `CompiledTemplate`

| فیلد | نوع | توضیح |
|---|---|---|
| `code` | `string` | کد JavaScript تولیدشده (تعریف تابع `render` با ABI ثابت) |
| `dependencies` | `Dependency[]` | وابستگی‌های استخراج‌شده از expressionها |
| `elementCount` | `number` | تعداد عناصر کامپایل‌شده |
| `effectCount` | `number` | تعداد Effectهای تولیدشده |
| `isStatic` | `boolean` | آیا قالب static است (هیچ Effectی ندارد) |
| `runtimeDirectives` | `Array<{ directive: string; value: string; elementPath: string }>` | دایرکتیوهایی که به runtime سپرده شده‌اند؛ اگر خالی نباشد، ماژول تولیدی باید پس از `render()` runtime walker را صدا بزند |
| `warnings` | `string[]` | هشدارهای compile (مثلاً خطای سینتکس expression یا یافته‌های `ZEN-502`) |

## نوع‌دهی قالب (`stateTypes` / `analyzeTemplateTypes`)

- `TemplateStateTypes = Record<string, ExpressionType>`؛ مقدارها یکی از `'string' | 'number' | 'boolean' | 'null' | 'undefined' | 'object' | 'array' | 'function' | 'unknown'` (از `@zenith/expressions`) هستند. کلیدها با یا بدون `$` پذیرفته می‌شوند.
- `TemplateTypeIssueKind`: `'unknown-identifier' | 'incompatible-type'`.
- `TemplateTypeDiagnostic`: `{ code: 'ZEN-502', kind, name, expression, expected?, actual?, suggestion?, line, character, endLine, endCharacter, message }` — موقعیت‌ها ۰-مبنا (UTF-16) هستند؛ `suggestion` فقط برای `unknown-identifier` وقتی فاصلهٔ ویرایشی ≤ ۲ باشد.
- در `compileTemplate`، یافته‌ها با پیشوند `[Zenith Compiler]` به `warnings` اضافه می‌شوند و در حالت `strict: true` با `developerError` (کد `COMPILE_EXPRESSION_ERROR`) همهٔ پیام‌ها throw می‌شوند.

```ts test
import { analyzeTemplateTypes, type TemplateStateTypes } from '@zenith/compiler';

const types: TemplateStateTypes = { user: 'object', count: 'number' };
export const issues = analyzeTemplateTypes(
  '<button zen-bind:disabled="count > 0" zen-text="usr"></button>',
  types,
);
// issues[0] → { code: 'ZEN-502', kind: 'unknown-identifier', name: 'usr', suggestion: 'user', ... }
```

## چارچوب Parity (Runtime ↔ Compiler)

| نوع/تابع | شکل | توضیح |
|---|---|---|
| `ParityTestContext` | `{ state: Record<string, unknown>; html: string }` | ورودی هر کیس (مقادیر state دست مصرف‌کننده باید narrow شوند) |
| `ParityRunner` | `(ctx: ParityTestContext) => string` | خروجی HTML/متنی هر موتور |
| `ParityRunnerOptions` | `{ runtimeRunner: ParityRunner; compilerRunner: ParityRunner }` | با schema مشترک اعتبارسنجی می‌شود (فقط callable بودن callbackها) |
| `ParityResult` | `{ directive; runtimeOutput; compilerOutput; match; details? }` | خروجی‌ها پس از نرمال‌سازی فاصله‌ها مقایسه می‌شوند |
| `ParityReport` | `{ total; passed; failed; results: ParityResult[] }` | خروجی `runAllParityTests` |
| `ParityTestSuite` | `{ name; directive; cases: ParityTestContext[] }` | یک مجموعهٔ کیس برای یک دایرکتیو |

## تقسیم‌بندی دایرکتیوها

| `COMPILABLE_DIRECTIVES` (به کد مستقیم تبدیل می‌شوند) | توضیح |
|---|---|
| `zen-text`, `zen-if`, `zen-show`, `zen-bind`, `zen-html`, `zen-html-trusted`, `zen-model`, `zen-for` | `zen-html` از `sanitizeHTML` و `zen-html-trusted` از `sanitizeHTMLTrusted` استفاده می‌کند؛ `zen-for` keyed-diffing کامپایل‌شده دارد و پردازش دایرکتیوهای فرزند را به `processChildren` می‌سپارد |

`RUNTIME_DIRECTIVES` (روی عنصر حفظ و به runtime سپرده می‌شوند): `zen-action`, `zen-fetch`, `zen-resource`, `zen-link`, `zen-permission`, `zen-role`, `zen-error`, `zen-suspense`, `zen-virtual-list`, `zen-component`, `zen-validate`, `zen-transition`, `zen-animate`, `zen-cloak`, `zen-ref`, `zen-portal`, `zen-intersection`, `zen-props`, `zen-key`, `zen-static`, `zen-item-height`, `zen-buffer`, `zen-dynamic-heights`, `zen-html-slot`, `zen-route`, `zen-outlet`, `zen-form`, `zen-field`, `zen-submit`, `zen-store`, `zen-auth`, `zen-login`, `zen-logout`, `zen-else`, `zen-else-if`, `zen-track`, `zen-date-picker`, `zen-optimistic`, `zen-island`, `zen-memo`, `zen-virtual`, `zen-resource-view`, `zen-action-button`, `zen-auth-view`, `zen-router`, `zen-button`, `zen-if-chain`.

> `CORE_DIRECTIVES` (برای parity) مجموعه‌ای ۲۴ عضوی شامل `zen-bind`, `zen-text`, `zen-html`, `zen-if`, `zen-else`, `zen-else-if`, `zen-for`, `zen-key`, `zen-on`, `zen-model`, `zen-show`, `zen-hide`, `zen-class`, `zen-style`, `zen-attr`, `zen-prop`, `zen-ref`, `zen-effect`, `zen-error`, `zen-loading`, `zen-fetch`, `zen-resource`, `zen-component`, `zen-slot` است.

## مستندات مرتبط

- [ARCHITECTURE.md §۳ و §۴](../../ARCHITECTURE.md)
- [`@zenith/unplugin-zenith`](../unplugin-zenith/README.md)
- [`@zenith/language-server`](../language-server/README.md)
- [README ریشه](../../README.md)

## مجوز

MIT
