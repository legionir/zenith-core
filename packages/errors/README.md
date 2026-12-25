# @zenith/errors

زیرساخت خطای Zenith — کلاس `ZenithError`، کاتالوگ کدها (`ZEN-NNN` سه‌رقمی کلاسیک + بازه‌های چهاررقمی پکیج‌ها + `ZEN-DEPR-NNN`)، factoryهای دامنه‌ای با پیشنهاد فارسی، چندزبانگی پیام‌ها (`fa`/`en`)، هشدارهای deprecation، hub سراسری خطا (`onError`/`emitError`/`reportError`) و رجیستری `onGlobalReset`. این پکیج در لایهٔ L0 است و **هیچ dependency ندارد** (نه حتی `@zenith/shared`) تا همهٔ پکیج‌ها بتوانند بدون چرخه به آن تکیه کنند. ESM، بدون دسترسی مستقیم به DOM.

## ویژگی‌ها

- **کلاس واحد خطا:** `ZenithError` با `code`، `category`، `message`، `suggestion`، `details`، `context`، `cause`، `docsUrl` (همیشه پر)، `severity`، `timestamp` و فیلدهای غنی‌سازی hub (`source`، `expression`، `element`).
- **خروجی آماده:** `toUserString()` با قالب کاربرپسند فارسی (`❌ [CODE] Category: message` + پیشنهاد + مستندات + جزئیات فقط در dev) و `toJSON()` برای پاسخ‌های API (بدون `details` در production).
- **کاتالوگ دوسطحی:** `ErrorCode` (کدهای سه‌رقمی کلاسیک، بدون renumber) و `RESERVED_ERROR_CODES` (کدهای چهاررقمی هر دامنه) با `ERROR_CODE_RANGES` و `ERROR_CODE_PATTERN`.
- **factoryهای دامنه:** متغیر تعریف‌نشده (با تصحیح املای Levenshtein)، `zen-for`، Resource، SSR، امنیت، HTTP، Expression، کامپایلر، JS/VM، Router و خطای programmer (`developerError`).
- **تشخیص خطا:** `isZenithError` با duck typing برای cross-realm؛ `toZenithError` برای تبدیل هر مقدار به `ZenithError` (`ZEN-901`).
- **چندزبانگی:** `setErrorLocale('en')` روی `getErrorMessage` و `createReservedError` اثر می‌گذارد؛ پکیج‌های دامنه‌محور (schema/storage/cache/i18n/a11y/...) از `createReservedError` استفاده می‌کنند.
- **hub سراسری:** `onError`، `emitError`، `reportError`، تاریخچهٔ حلقوی ۵۰تایی، `setErrorLogger`، `setDevMode`/`isDevMode`، `clearErrorHistory`، `clearErrorHandlers`؛ وضعیت روی `globalThis` با `Symbol.for('zenith.errors.hub.v1')` تا کپی‌های مختلف بسته یک hub ببینند.
- **انتشار بدون خطا:** هیچ مسیر log/listener تزریقی throw را به بیرون منتشر نمی‌کند؛ خطای یک listener بقیه را متوقف نمی‌کند.
- **deprecation:** `deprecate(code, oldName, replacement, hint?)` فقط در dev و یک‌بار به‌ازای هر کد؛ `resetDeprecationWarnings()` برای تست.
- **ریست سراسری:** `onGlobalReset(hook)` / `runGlobalResets()` — پاک‌سازی وضعیت ماژولی همهٔ پکیج‌ها بدون وابستگی معکوس.

## نصب و ورود

```bash
npm install @zenith/errors
```

```ts
import {
  ZenithError, ErrorCode, isZenithError, toZenithError,
  variableNotDefinedError, zenForNoZenKeyError, resourceDestroyedError,
  ssrEnvironmentError, securityError, resourceHttpError,
  expressionSyntaxError, zenForInvalidSyntaxError,
  compileSyntaxError, compileMissingImportError,
  jsVmRuntimeError, jsVmTimeoutError, routerNavigationAbortedError,
  developerError, findClosestMatch,
  setErrorLocale, getErrorLocale, getErrorMessage, createReservedError,
  RESERVED_ERROR_CODES, ERROR_MESSAGES_EN, LEGACY_ERROR_MESSAGES_EN,
  ERROR_CODE_PATTERN, ERROR_CODE_RANGES, errorDocsUrl,
  DEPRECATION_CODES, deprecate, resetDeprecationWarnings,
  onError, emitError, reportError, getErrorHistory, clearErrorHistory,
  clearErrorHandlers, setErrorLogger, setDevMode, isDevMode,
  onGlobalReset, runGlobalResets,
  type ErrorSeverity, type ErrorCategory, type ErrorLocale,
  type ErrorHandler, type ErrorLogSink, type EmitErrorInput,
  type ErrorCodeRange, type ReservedErrorMeta, type GlobalResetHook,
} from '@zenith/errors';
```

زیرمسیر `@zenith/errors/internal` فقط برای یکپارچه‌سازی‌های میزبان/تست: `setHostPrinter`، `type HostSeverity`، `type HostPrinter`، `errorHubGeneration`، `isErrorRouted`، `markErrorRouted`، `resetErrorHubForTesting` و `levenshteinDistance`. `core` هیچ import داخلی‌ای ندارد و مرز چاپ رسمی `./print` است.

## شروع سریع

```ts test
import {
  ZenithError,
  ErrorCode,
  isZenithError,
  toZenithError,
  variableNotDefinedError,
  zenForNoZenKeyError,
  resourceDestroyedError,
  ssrEnvironmentError,
  securityError,
  resourceHttpError,
  expressionSyntaxError,
  zenForInvalidSyntaxError,
  compileSyntaxError,
  compileMissingImportError,
  jsVmRuntimeError,
  jsVmTimeoutError,
  routerNavigationAbortedError,
  developerError,
  findClosestMatch,
  setErrorLocale,
  getErrorLocale,
  getErrorMessage,
  createReservedError,
  RESERVED_ERROR_CODES,
  ERROR_MESSAGES_EN,
  LEGACY_ERROR_MESSAGES_EN,
  ERROR_CODE_PATTERN,
  ERROR_CODE_RANGES,
  errorDocsUrl,
  DEPRECATION_CODES,
  deprecate,
  resetDeprecationWarnings,
  onError,
  emitError,
  reportError,
  getErrorHistory,
  clearErrorHistory,
  clearErrorHandlers,
  setErrorLogger,
  setDevMode,
  isDevMode,
  onGlobalReset,
  runGlobalResets,
  type ErrorSeverity,
  type ErrorCategory,
  type ErrorLocale,
  type ErrorHandler,
  type ErrorLogSink,
  type EmitErrorInput,
  type ErrorCodeRange,
  type ReservedErrorMeta,
  type GlobalResetHook,
} from '@zenith/errors';
import {
  setHostPrinter,
  errorHubGeneration,
  isErrorRouted,
  markErrorRouted,
  resetErrorHubForTesting,
  levenshteinDistance,
} from '@zenith/errors/internal';

// ── کلاس و خروجی ──
const severity: ErrorSeverity = 'error';
const category: ErrorCategory = 'Runtime';
const custom = new ZenithError({
  code: 'ZEN-907',
  category,
  message: 'پیش‌شرط نقض شد.',
  suggestion: 'آرگومان را بررسی کنید.',
  details: { field: 'name' },
  context: { phase: 'init' },
  cause: new Error('root cause'),
});
const userText: string = custom.toUserString();
const json: Record<string, unknown> = custom.toJSON();
const docs: string = custom.docsUrl;
const timestamp: number = custom.timestamp;
const devFlag: boolean = custom.isDevMode;

// ── گارد و تبدیل ──
const maybe: unknown = custom;
const isZ: boolean = isZenithError(maybe);
const z: ZenithError = toZenithError(maybe);
const guard: (err: unknown) => err is ZenithError = isZenithError;

// ── factoryها ──
const undefinedVar = variableNotDefinedError('$usr', ['$user', '$data']);
const noKey = zenForNoZenKeyError('item in $items');
const destroyed = resourceDestroyedError('users', 'refetch', 'at setup');
const ssrJsdom = ssrEnvironmentError('jsdom-missing');
const ssrAls = ssrEnvironmentError('als-unavailable', { node: '18' });
const secProperty = securityError('ZEN-002', '__proto__', true);
const secXss = securityError('ZEN-401', '<script>alert(1)</script>');
const http404 = resourceHttpError('/api/users/9', 404, 'Not Found');
const exprSyntax = expressionSyntaxError('$a +', 4, 'EOF');
const forSyntax = zenForInvalidSyntaxError('item of $items');
const compileSyntax = compileSyntaxError('list.html', 12, 4, { file: 'list.html' });
const missingImport = compileMissingImportError('foo', ['bar', 'baz']);
const vmRuntime = jsVmRuntimeError(new TypeError('x is not a function'), '$cb()');
const vmTimeout = jsVmTimeoutError('while(true){}', 100);
const navAborted = routerNavigationAbortedError('/a', '/b', 'guard');
const devErr = developerError(
  'آرگومان نامعتبر است.',
  ErrorCode.RUNTIME_ZEN_IF_NO_PARENT,
  { suggestion: 'والد را بررسی کنید.', details: { a: 1 } },
);
const defaultDevErr = developerError('misuse');

// ── تطبیق تقریبی ──
const typo: string | null = findClosestMatch('$usr', ['$user', '$data']);
const distance: number = levenshteinDistance('user', 'usr');

// ── کاتالوگ و زبان ──
const codePatternOk: boolean = ERROR_CODE_PATTERN.test('ZEN-907');
const fourDigitPatternOk: boolean = ERROR_CODE_PATTERN.test('ZEN-1001');
const deprPatternOk: boolean = ERROR_CODE_PATTERN.test('ZEN-DEPR-001');
const firstRange: ErrorCodeRange | undefined = ERROR_CODE_RANGES[0];
const docsUrl: string = errorDocsUrl('ZEN-1001');
const catalogMeta: ReservedErrorMeta | undefined = RESERVED_ERROR_CODES['ZEN-1001'];
const reserved = createReservedError('ZEN-1001', {
  details: { field: 'size' },
  context: { source: 'schema' },
});
const catalogMsg = getErrorMessage('ZEN-1001', { locale: 'en' });
const catalogMsgMessage: string | undefined = catalogMsg?.message;
const missingMsg = getErrorMessage('ZEN-999');
const previousLocale: ErrorLocale = getErrorLocale();
setErrorLocale('en');
const currentLocale: ErrorLocale = getErrorLocale();
setErrorLocale(previousLocale);
const legacyEnglish: string | undefined = LEGACY_ERROR_MESSAGES_EN['ZEN-001'];
const reservedEnglish: { message: string; suggestion: string } | undefined = ERROR_MESSAGES_EN['ZEN-1001'];

// ── deprecation ──
const deprecation = DEPRECATION_CODES['ZEN-DEPR-072'];
const deprecationReplacement: string | undefined = deprecation?.replacement;
deprecate('ZEN-DEPR-072', 'getCachedData(url, ttl)', 'getCachedData(url, { ttl })', 'بهینه‌تر');
deprecate('ZEN-DEPR-072', 'getCachedData(url, ttl)', 'getCachedData(url, { ttl })'); // یک‌بار
resetDeprecationWarnings();

// ── hub ──
const sink: ErrorLogSink = (level, title, payload) => {
  void level;
  void title;
  void payload;
};
setErrorLogger(sink);
setDevMode(true);
const devModeOn: boolean = isDevMode();
setDevMode(false);

const handler: ErrorHandler = (err) => {
  void err.code;
};
const off = onError(handler);

const emitInput: EmitErrorInput = {
  message: 'خطای سبک قدیمی',
  category: 'reactivity',
  severity: 'warning',
  hint: 'راهنمای قدیمی',
};
const emitted: ZenithError = emitError(emitInput);
const rawEmitted = emitError({ message: 'boom' });
const reported: ZenithError = reportError(new Error('جهش'), 'effect', {
  expression: '$x.y',
  element: null,
  extra: 1,
});
const history: ReadonlyArray<ZenithError> = getErrorHistory();
const count: number = history.length;
off();
clearErrorHistory();
clearErrorHandlers();
const generation: number = errorHubGeneration();

// علامت‌گذاری مسیر خطا (internal):
const raw = new Error('raw');
markErrorRouted(raw);
const routed: boolean = isErrorRouted(raw);

// printer میزبان (internal):
const releasePrinter = setHostPrinter((level, options) => {
  void level;
  void options.title;
  void options.payload;
});
releasePrinter();

// ── ریست سراسری ──
const resetHook: GlobalResetHook = () => {};
const removeReset = onGlobalReset(resetHook);
const succeeded: number = runGlobalResets();
removeReset();

resetErrorHubForTesting();
setErrorLogger(null);

export const summary = {
  severity,
  userText,
  json,
  docs,
  timestamp,
  devFlag,
  isZ,
  z,
  guard,
  undefinedVar,
  noKey,
  destroyed,
  ssrJsdom,
  ssrAls,
  secProperty,
  secXss,
  http404,
  exprSyntax,
  forSyntax,
  compileSyntax,
  missingImport,
  vmRuntime,
  vmTimeout,
  navAborted,
  devErr,
  defaultDevErr,
  typo,
  distance,
  codePatternOk,
  fourDigitPatternOk,
  deprPatternOk,
  firstRange,
  docsUrl,
  catalogMeta,
  reserved,
  catalogMsgMessage,
  missingMsg,
  currentLocale,
  legacyEnglish,
  reservedEnglish,
  deprecationReplacement,
  devModeOn,
  emitted,
  rawEmitted,
  reported,
  count,
  generation,
  routed,
  succeeded,
};
```

## API

### کلاس و کدها

| نماد | امضا | توضیح |
|---|---|---|
| `ZenithError` | `new (opts: { code; category; message; suggestion?; details?; context?; docsUrl?; cause? })` | کلاس خطا؛ `docsUrl` پیش‌فرض `errorDocsUrl(code)`؛ `isDevMode` از `globalThis.__ZENITH_DEV__ !== false` |
| `ErrorSeverity` | `'error' \| 'warning' \| 'info'` | شدت انتشار hub |
| `ErrorCategory` | `'Expression' \| 'Runtime' \| 'Resource' \| 'SSR' \| 'Security' \| 'Compiler' \| 'Router' \| 'Form' \| 'Component' \| 'Internal' \| 'Validation' \| 'Network'` | دستهٔ خطا |
| `ErrorCode` | شیء const + type | کدهای `ZEN-001..007`، `101..107`، `201..205`، `301..304`، `401..404`، `501..504`، `551..553`، `601..603`، `701..702`، `801..802`، `901/905/906/907/908` |
| `ERROR_CODE_PATTERN` | `RegExp` | `^ZEN-(?:\d{3}\|\d{4}\|DEPR-\d{3})$` |
| `errorDocsUrl` | `(code: string) => string` | `https://zenith.dev/errors/<code>` |
| `ERROR_CODE_RANGES` | `readonly ErrorCodeRange[]` | بازهٔ هر دامنه (`from`/`to`) |
| `RESERVED_ERROR_CODES` | `Readonly<Record<string, ReservedErrorMeta>>` | کاتالوگ کدهای چهاررقمی (`domain`, `category`, `message`, `suggestion`) |

#### فیلدهای `ZenithError`

| فیلد | نوع | توضیح |
|---|---|---|
| `code` | `string` | کد خطا |
| `category` | `ErrorCategory` | دسته |
| `message` | `string` | پیام اصلی |
| `suggestion` | `string \| undefined` | پیشنهاد رفع خطا |
| `details` | `Record<string, unknown> \| undefined` | جزئیات دیباگ |
| `context` | `Record<string, unknown> \| undefined` | زمینهٔ وقوع |
| `docsUrl` | `string` | لینک مستندات (همیشه پر) |
| `isDevMode` | `boolean` | آیا حالت توسعه فعال است |
| `severity` | `ErrorSeverity \| undefined` | مقداردهی hub هنگام emit |
| `hint` | `string \| undefined` | معادل قدیمی `suggestion` (سازگاری state) |
| `timestamp` | `number` | ms epoch زمان ساخت |
| `source` | `string \| undefined` | منبع زمان‌اجرا (`reportError`) |
| `expression` | `string \| undefined` | عبارت مرتبط |
| `element` | `unknown` | مرجع DOM مرتبط (عمداً `unknown` تا L0 DOM-free بماند) |

متدها: `toUserString()` و `toJSON()` (`{ error: true, code, category, message, suggestion, details?, docsUrl }`؛ `details` فقط وقتی `isDevMode` باشد).

#### بازه‌های کد (`ERROR_CODE_RANGES`)

| دامنه | بازه | دامنه | بازه |
|---|---|---|---|
| schema | `ZEN-1000..1099` | storage | `ZEN-1100..1199` |
| cache | `ZEN-1200..1299` | i18n | `ZEN-1300..1399` |
| a11y | `ZEN-1400..1499` | head | `ZEN-1500..1599` |
| ui | `ZEN-1600..1699` | realtime | `ZEN-1700..1799` |
| adapters | `ZEN-1800..1899` | analytics | `ZEN-1900..1999` |
| theme | `ZEN-2000..2099` | auth-oauth | `ZEN-2100..2199` |
| feature-flags | `ZEN-2200..2299` | runtime-core | `ZEN-2300..2399` |
| devtools-core | `ZEN-2400..2499` | tooling | `ZEN-2500..2599` |
| cli | `ZEN-9000..9099` | | |

کدهای سه‌رقمی قدیمی هرگز renumber نمی‌شوند. کد ثبت‌نشده در کاتالوگ هنگام `createReservedError` باعث پرتاب `ZEN-901` می‌شود.

### زبان پیام‌ها

| نماد | امضا | توضیح |
|---|---|---|
| `ErrorLocale` | `'fa' \| 'en'` | زبان پیام‌های کاتالوگ |
| `setErrorLocale` | `(locale: ErrorLocale) => void` | انتخاب زبان (اثر global، پیش‌فرض `fa`) |
| `getErrorLocale` | `() => ErrorLocale` | زبان جاری |
| `getErrorMessage` | `(code: string, opts?: { locale?: ErrorLocale }) => { message; suggestion } \| undefined` | پیام/پیشنهاد کد رزروشده؛ کد ناشناخته ⇒ `undefined` |
| `createReservedError` | `(code, opts?: { details?; context?; cause? }) => ZenithError` | خطای کد کاتالوگ با پیام `[CODE] message` و زبان جاری؛ کد ناشناخته ⇒ پرتاب `ZEN-901` |
| `LEGACY_ERROR_MESSAGES_EN` | `Readonly<Record<string, string>>` | توضیح انگلیسی استاتیک کدهای سه‌رقمی |
| `ERROR_MESSAGES_EN` | `Readonly<Record<string, { message; suggestion }>>` | ترجمهٔ انگلیسی کدهای چهاررقمی (fallback فارسی) |

### factoryهای خطا

| factory | امضا | کد | توضیح |
|---|---|---|---|
| `variableNotDefinedError` | `(varName, availableVars = []) => ZenithError` | `ZEN-001` | متغیر تعریف‌نشده + پیشنهاد نزدیک‌ترین نام |
| `zenForNoZenKeyError` | `(expr: string) => ZenithError` | `ZEN-101` | نبود `zen-key` در `zen-for` |
| `resourceDestroyedError` | `(resourceName, operation, destroyStack?) => ZenithError` | `ZEN-201` | استفاده از Resource dispose‌شده |
| `ssrEnvironmentError` | `(issue: 'jsdom-missing' \| 'als-unavailable' \| 'no-root', details?) => ZenithError` | `ZEN-301`/`303`/`302` | خطای محیط SSR با راهنمای محیط فعلی |
| `securityError` | `(code: 'ZEN-002' \| 'ZEN-003' \| 'ZEN-401', property, isRuntime = false) => ZenithError` | همان | دسترسی ممنوعه/XSS |
| `resourceHttpError` | `(url, status, statusText) => ZenithError` | `ZEN-202` | پیشنهاد بر اساس کد وضعیت (404/401/403/5xx/0) |
| `expressionSyntaxError` | `(expr, position, unexpectedToken) => ZenithError` | `ZEN-004` | خطای سینتکس Expression |
| `zenForInvalidSyntaxError` | `(expr) => ZenithError` | `ZEN-102` | سینتکس نامعتبر `zen-for` |
| `compileSyntaxError` | `(source, line, column?, details?) => ZenithError` | `ZEN-503` | خطای سینتکس کامپایلر |
| `compileMissingImportError` | `(importName, available?) => ZenithError` | `ZEN-504` | import گم‌شده |
| `jsVmRuntimeError` | `(originalError, expression?) => ZenithError` | `ZEN-551` | خطای اجرای Expression (با `cause`) |
| `jsVmTimeoutError` | `(expression, timeoutMs) => ZenithError` | `ZEN-552` | timeout اجرا |
| `routerNavigationAbortedError` | `(from, to, reason?) => ZenithError` | `ZEN-603` | لغو ناوبری |
| `developerError` | `(message, code = 'ZEN-907', opts?) => ZenithError` | پیش‌فرض `ZEN-907` | misuse برنامه‌نویس؛ پیام `${code}: ${message}`؛ `category` پیش‌فرض `'Runtime'` |

### ابزارها

| نماد | امضا | توضیح |
|---|---|---|
| `findClosestMatch` | `(input, candidates, maxDistance?) => string \| null` | حذف `$` در مقایسه؛ آستانهٔ پیش‌فرض `max(1, floor(len/3))`؛ نزدیک‌ترین یا `null` |
| `isZenithError` | `(err: unknown) => err is ZenithError` | `instanceof` + duck typing (`code` با `ZEN-`، `category` و `message` رشته) |
| `toZenithError` | `(err: unknown) => ZenithError` | غیر-Zenith ⇒ `ZEN-901` (با `cause` در صورت Error) |
| `deprecate` | `(code, oldName, replacement, hint?) => void` | تنها در dev؛ یک‌بار به‌ازای هر کد از مسیر `printToHost` |
| `resetDeprecationWarnings` | `() => void` | پاک‌سازی وضعیت «یک‌بار» (تست) |
| `DEPRECATION_CODES` | `Readonly<Record<string, { api; replacement; removedIn }>>` | رجیستری رسمی `ZEN-DEPR-NNN` |

### hub سراسری

| نماد | امضا | توضیح |
|---|---|---|
| `onError` | `(handler: ErrorHandler) => () => void` | ثبت listener؛ Cleanup idempotent (تنها API عمومی listener در اکوسیستم) |
| `emitError` | `<T extends ZenithError = ZenithError>(input: EmitErrorInput) => T` | نرمال‌سازی به `ZenithError`، افزودن به تاریخچه، فراخوانی listenerها و log |
| `reportError` | `(error: unknown, source: string, context?: { expression?; element?; [key]: unknown }) => ZenithError` | گزارش خطای خام از منبع؛ اگر از قبل `ZenithError` باشد همان instance غنی‌سازی و emit می‌شود |
| `getErrorHistory` | `() => ReadonlyArray<ZenithError>` | کپی آخرین ۵۰ خطا |
| `clearErrorHistory` | `() => void` | پاک‌سازی تاریخچه |
| `clearErrorHandlers` | `() => void` | حذف همهٔ listenerها و افزایش generation (تست) |
| `setErrorLogger` | `(sink: ErrorLogSink \| null) => void` | sink سفارشی؛ `null` ⇒ بازگشت به `globalThis.__zenithLog` یا `console` |
| `setDevMode` / `isDevMode` | `(enabled: boolean) => void` / `() => boolean` | لاگ غنی (category/code/hint/context/details/docsUrl) در dev؛ در غیر این صورت فقط error/warning |
| `onGlobalReset` | `(hook: GlobalResetHook) => () => void` | ثبت هوک ریست سراسری (idempotent) |
| `runGlobalResets` | `() => number` | اجرای همهٔ هوک‌ها در `try/catch`؛ برگشت تعداد موفق |

#### `EmitErrorInput`

- یا یک `ZenithError` کامل، یا آبجکت partial با `message` الزامی و `code?` (پیش‌فرض `'ZEN-905'`)، `category?` (پیش‌فرض `'Runtime'`؛ رشته‌های قدیمی `expression`/`runtime`/`reactivity`/`directive`/`ssr`/`security`/`resource`/`router`/`form`/`compiler` نگاشت می‌شوند)، `severity?` (پیش‌فرض `'error'`)، `hint?`، `suggestion?`، `details?`، `context?`، `stack?`، `cause?` و `recoverable?` (منسوخ، نادیده گرفته می‌شود).
- نگاشت `source` در `reportError`: `expression`/`directive`/`effect` ⇒ `Runtime`، `ssr` ⇒ `SSR`، `security` ⇒ `Security`، `resource` ⇒ `Resource`، `router` ⇒ `Router`، `form` ⇒ `Form`، `compiler` ⇒ `Compiler`، سایر ⇒ `Runtime`.
- اولویت sink لاگ: `setErrorLogger` ← `globalThis.__zenithLog` ← `printToHost` (سقوط به `console`). خطای sink یا listener خورده می‌شود و انتشار را متوقف نمی‌کند.

### زیرمسیر `@zenith/errors/internal`

| نماد | توضیح |
|---|---|
| `setHostPrinter(printer)` | نصب printer میزبان (lease chain؛ آخرین printer فعال است؛ Cleanup خارج از ترتیب چرخهٔ مرده را احیا نمی‌کند) |
| `HostSeverity` / `HostPrinter` | `'devgroup' \| 'info' \| 'warning' \| 'error'` و `(severity, { title, payload? }) => void` |
| `resetErrorHubForTesting()` | پاک‌سازی تاریخچه + listenerها (devMode و sink دست نمی‌خورند) |
| `errorHubGeneration()` | شمارهٔ نسل hub برای همگام‌سازی listenerهای داخلی |
| `markErrorRouted(err)` / `isErrorRouted(err)` | علامت «از hub عبور کرده» روی خطای خام (با `Symbol.for('zenith.error.routed')`) |
| `levenshteinDistance(a, b)` | فاصلهٔ ویرایشی (برای تصحیح املای factoryها) |

## خطاها و رفتارها

- `ZenithError` هیچ‌گاه با کد ثبت‌نشده در `createReservedError` ساخته نمی‌شود؛ کد نامعتبر ⇒ `ZEN-901` با پیام راهنما.
- `createReservedError` پیام را به‌صورت `[CODE] message` می‌سازد تا assertionهای متنی مصرف‌کننده‌ها پایدار بمانند.
- `deprecate` در production (`globalThis.__ZENITH_DEV__ === false`) کاملاً no-op است.
- تاریخچهٔ hub حلقوی است (ظرفیت ۵۰) و `clearErrorHandlers`/`resetErrorHubForTesting` generation را افزایش می‌دهند تا `@zenith/error-boundary` متوجه پاک‌شدن listener خود شود.
- `emitError` هر خطای listener را فقط یک‌بار از `defaultLog` لاگ می‌کند و دوباره وارد hub نمی‌کند (جلوگیری از حلقه).
- `onGlobalReset` روی `Symbol.for('zenith.globalReset')` در `globalThis` است تا چند نسخهٔ هم‌زمان پکیج یک رجیستری ببینند؛ ترتیب اجرای هوک‌ها تضمین نمی‌شود و هر هوک باید idempotent باشد.

## مستندات مرتبط

- [`@zenith/shared`](../shared/README.md) — `Cleanup`/`Disposable` (ساختاراً همسان با `() => void`) و `invariant`
- [`@zenith/logger`](../logger/README.md) — مقصد نهایی چاپ و هماهنگی با `setHostPrinter`
- [`@zenith/runtime-core`](../runtime-core/README.md) — گزارش خطای directive/effect به hub
- [`@zenith/error-boundary`](../error-boundary/README.md) — مصرف‌کنندهٔ `onError` و `onGlobalReset`
- کدهای مستندشده در `docs/errors/` — صفحهٔ هر `ZEN-*`
- [README ریشه](../../README.md)

## مجوز

MIT
