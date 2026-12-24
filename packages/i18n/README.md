# @zenith/i18n

موتور چندزبانگی زنیت — پیام‌ها با زیرمجموعه‌ای از ICU MessageFormat (`plural`/`select`/`number`/`date`/لینک `@:`)، locale و جهت واکنشی (`dir`)، تشخیص خودکار locale، بارگذاری تنبل، همگام‌سازی `lang`/`dir` روی `<html>`، دایرکتیوها و expressionهای `zen-t*`/`$t…`، به‌همراه ابزارهای RTL/CSS منطقی و aliasهای سازگاری جلالی/فارسی. وابستگی‌ها: `@zenith/cache`، `@zenith/errors`، `@zenith/jalali`، `@zenith/logger`، `@zenith/schema`، `@zenith/shared`؛ peer: `@zenith/state ^2.0.0-rc.1`.

> ⚠️ **مهاجرت:** تابع‌های تقویم جلالی به `@zenith/jalali` منتقل شده‌اند؛ aliasهای این پکیج با deprecation (`ZEN-DEPR-006..015`) تا نسخهٔ 2.0 کار می‌کنند. موتور جدید (`createI18n`) جایگزین توصیه‌شده است.

## ویژگی‌ها

- **State واکنشی واقعی:** `locale` یک Signal خواندنی/نوشتنی است؛ `dir` و `availableLocales` مشتق و فقط‌خواندنی‌اند؛ تغییر locale بدون rerender کامل، فقط متن‌های وابسته را به‌روزرسانی می‌کند.
- **زنجیرهٔ fallback:** `locale → languageOf(locale) → fallbackLocaleها → زبان fallbackLocaleها` (بدون تکرار)؛ کلیدهای تودرتو با نقطه (`a.b.c`) پشتیبانی می‌شوند.
- **زیرمجموعهٔ ICU:** جایگذاری `{name}`، `plural` با `=N`/`one`/`other`، `select`، `number`/`date` با قالب نام‌دار، `#` برای شمارش قالب‌بندی‌شده، و لینک `@:key` با محافظ چرخه.
- **Intl + کش:** `n`/`d`/`rt`/`list` با `Intl.NumberFormat`/`DateTimeFormat`/`RelativeTimeFormat`/`ListFormat` و کش داخلی؛ `fa` به‌طور خودکار تقویم `persian` و ارقام `arabext` می‌گیرد؛ region `IR` ارز پیش‌فرض `IRR`.
- **تشخیص locale:** منابع `query`، `cookie`، `storage`، `navigator`، `path` به ترتیب `detect`؛ با `DetectContext` برای SSR؛ persist اختیاری در `localStorage`.
- **امنیت:** escape پیش‌فرض پارامترهای رشته‌ای (`escapeParams: true`)؛ `zen-t-html` فقط با `sanitizeHtml` سفارشی HTML رندر می‌کند و پیش‌فرضش escape کامل است.
- **SSR:** خواندن payload `window.__ZENITH_I18N__` در پلاگین پیش از هر fetch و پاک‌سازی آن؛ locale سرور بدون hydration mismatch اعمال می‌شود.
- **ابزارهای RTL:** تشخیص جهت متن (UAX #9)، ایزوله‌سازی Bidi، گام کلیدهای جهت‌نما، و تبدیل CSS فیزیکی به Logical Properties.

## نصب و ورود

```bash
npm install @zenith/i18n
# برای موتور واکنشی (createI18n / پلاگین) peer لازم است:
npm install @zenith/state
```

```ts
import {
  createI18n, i18nPlugin, useI18n, bindI18nToApp, readSsrI18nData, clearSsrI18nData,
  detectLocale, i18nOptionsSchema, resolveI18nOptions, I18N_DEFAULTS, languageOf, regionOf,
  formatTemplate, icuInvalid, createI18nDirectives, i18nStateGlobals, escapeHtmlStrict,
  formatLocaleNumber, formatCurrency, formatRelativeTime, formatDateTime, formatList,
  RTL_LOCALES, detectTextDirection, getDirection, applyDocumentDirection, isolateBidi,
  resolveHorizontalStep, LOGICAL_CSS_MAP, toLogicalCss, DEFAULTS,
  toPersianNums, toArabicNums, toJalali, jalaliNow, formatNumber, formatPrice, isRTL,
  parseJalaliParts, fromJalali, compareJalali, addDaysJalali, isJalaliLeap,
  jalaliMonthDays, formatJalali, jalaliMonthName,
  type I18n, type I18nOptions, type I18nParams, type I18nSignal, type I18nReadonlySignal,
  type Messages, type SsrI18nData, type MissingStrategy, type DetectSource,
  type CalendarName, type NumberingSystem, type DetectContext, type TCallOptions,
  type LocaleFormatOptions, type CurrencyFormatOptions, type FormatHooks,
  type I18nDirectiveDefinition, type I18nDirectiveBindContext, type I18nDirectiveOptions,
  type ResolvedI18nOptions,
} from '@zenith/i18n';
```

## شروع سریع

```ts test
import { createApp, type Plugin } from '@zenith/runtime-core';
import {
  createI18n,
  i18nPlugin,
  useI18n,
  bindI18nToApp,
  readSsrI18nData,
  clearSsrI18nData,
  detectLocale,
  i18nOptionsSchema,
  resolveI18nOptions,
  I18N_DEFAULTS,
  languageOf,
  regionOf,
  formatTemplate,
  icuInvalid,
  createI18nDirectives,
  i18nStateGlobals,
  escapeHtmlStrict,
  formatLocaleNumber,
  formatCurrency,
  formatRelativeTime,
  formatDateTime,
  formatList,
  RTL_LOCALES,
  detectTextDirection,
  getDirection,
  applyDocumentDirection,
  isolateBidi,
  resolveHorizontalStep,
  LOGICAL_CSS_MAP,
  toLogicalCss,
  DEFAULTS,
  toPersianNums,
  toArabicNums,
  toJalali,
  jalaliNow,
  formatNumber,
  formatPrice,
  isRTL,
  parseJalaliParts,
  fromJalali,
  compareJalali,
  addDaysJalali,
  isJalaliLeap,
  jalaliMonthDays,
  formatJalali,
  jalaliMonthName,
  type I18n,
  type I18nOptions,
  type I18nParams,
  type Messages,
  type TCallOptions,
  type DetectContext,
  type ResolvedI18nOptions,
  type LocaleFormatOptions,
  type CurrencyFormatOptions,
  type FormatHooks,
  type I18nDirectiveDefinition,
} from '@zenith/i18n';

// ── موتور i18n ──
const messages: Record<string, Messages> = {
  fa: {
    greeting: 'سلام {name}',
    items: '{count, plural, =0 {موردی نیست} one {# مورد} other {# مورد}}',
    common: { save: 'ذخیره' },
    shared: '@:common.save',
    price: '{p, number, currency}',
  },
  en: {
    greeting: 'Hello {name}',
    items: '{count, plural, one {# item} other {# items}}',
    common: { save: 'Save' },
    shared: '@:common.save',
  },
};

const options: I18nOptions = {
  locale: 'fa',
  fallbackLocale: 'en',
  messages,
  detect: ['query', 'cookie'],
  detectKey: 'lang',
  persist: 'zen.locale',
  missing: 'key',
  numberFormats: { currency: { style: 'currency', currency: 'IRR' } },
  dateFormats: { short: { dateStyle: 'short' } },
  timeZone: 'UTC',
  escapeParams: true,
  syncDocument: false,
  rtlLocales: ['fa', 'ar', 'he', 'ur'],
};

const i18n: I18n = createI18n(options);
const greeting: string = i18n.t('greeting', { params: { name: 'علی' } });
const callOpts: TCallOptions = { default: 'پیش‌فرض' };
const fallbackGreeting: string = i18n.t('missing.key', callOpts);
const countText: string = i18n.t('items', { params: { count: 2 } });
const exists: boolean = i18n.te('greeting');
const raw: string | undefined = i18n.tm('shared', { locale: 'fa' });
const num: string = i18n.n(12345, 'currency');
const date: string = i18n.d(Date.now(), 'short');
const rel: string = i18n.rt(-3, 'day');
const listed: string = i18n.list(['الف', 'ب']);
const localeCode: string = i18n.locale.get();
const direction: 'rtl' | 'ltr' = i18n.dir.get();
const available: readonly string[] = i18n.availableLocales.get();
const unsubscribe = i18n.locale.subscribe((next) => {
  void next;
});
const setLocale: Promise<void> = i18n.setLocale('en');
const frMessages: Messages = { greeting: 'Bonjour {name}' };
const removeMessages: () => void = i18n.addMessages('fr', frMessages);
const removeWithOptions: () => void = i18n.addMessages('fr', frMessages, { merge: false });
const detected: string | undefined = i18n.detectLocale({ query: { lang: 'fa' } });

const resolved: ResolvedI18nOptions = resolveI18nOptions({ locale: 'fa-IR' });
i18nOptionsSchema.resolve({ locale: 'fa' });

// ── پلاگین و SSR ──
const app = createApp();
// i18nPlugin برای رعایت لایه‌بندی، install را duck-typed تعریف می‌کند؛ در زمان اجرا
// با App سازگار است، اما برای تایپ سخت‌گیرانهٔ App.use به cast نیاز دارد.
const plugin = i18nPlugin({ locale: 'fa', messages });
app.use(plugin as unknown as Plugin);
bindI18nToApp(app, i18n);
const ssrData = readSsrI18nData();
clearSsrI18nData();

// ── دایرکتیوها و globals ──
const directiveDefs: I18nDirectiveDefinition[] = createI18nDirectives(i18n, {
  sanitizeHtml: (html) => escapeHtmlStrict(html),
});
const globals: Record<string, unknown> = i18nStateGlobals(i18n);

// ── ابزارهای Intl مستقل ──
const localeFmt: LocaleFormatOptions<Intl.NumberFormatOptions> = { locale: 'fa-IR', intl: { maximumFractionDigits: 1 } };
const numFmt: string = formatLocaleNumber(1234.5, localeFmt);
const currencyOpts: CurrencyFormatOptions = { locale: 'fa-IR', currency: 'IRT' };
const price: string = formatCurrency(1200, currencyOpts);
const relFmt: string = formatRelativeTime(-2, 'day', { locale: 'fa' });
const dtFmt: string = formatDateTime(Date.now(), { locale: 'fa', intl: { dateStyle: 'medium' } });
const listFmt: string = formatList(['a', 'b'], { locale: 'en' });

// ── RTL و CSS منطقی ──
const rtlList: readonly string[] = RTL_LOCALES;
const textDir: 'rtl' | 'ltr' | 'auto' = detectTextDirection('سلام');
const langDir: 'rtl' | 'ltr' = getDirection('fa-IR');
const applied: 'rtl' | 'ltr' = applyDocumentDirection('fa');
const isolated: string = isolateBidi('۱۲۳', 'rtl');
const step: -1 | 0 | 1 = resolveHorizontalStep('ArrowRight', 'rtl');
const mapped: string | undefined = LOGICAL_CSS_MAP['margin-left'];
const logicalCss: string = toLogicalCss('margin-left: 8px; text-align: left;');

// ── aliasهای legacy جلالی/فارسی (منسوخ) ──
const persian: string = toPersianNums(123);
const arabic: string = toArabicNums(123);
const jalali: string = toJalali(new Date());
const nowJalali: string = jalaliNow();
const legacyNum: string = formatNumber(123);
const legacyPrice: string = formatPrice(1000);
const rtlText: boolean = isRTL('سلام');
const parts: [number, number, number] | null = parseJalaliParts(new Date());
const gregorian: Date = fromJalali(1403, 1, 1);
const compared: number = compareJalali({ y: 1403, m: 1, d: 1 }, { y: 1403, m: 1, d: 5 });
const added: Date | null = addDaysJalali(new Date(), 7);
const leap: boolean = isJalaliLeap(1403);
const monthDays: number = jalaliMonthDays(1403, 1);
const formattedJalali: string = formatJalali(new Date(), 'YYYY/MM/DD');
const monthName: string = jalaliMonthName(1);

// ── ثابت‌ها ──
const legacyDefaults: Readonly<{ locale: string; direction: 'rtl' | 'ltr'; currency: string }> = DEFAULTS;
const engineDefaults: typeof I18N_DEFAULTS = I18N_DEFAULTS;
const lang: string = languageOf('fa-IR');
const region: string = regionOf('fa-IR');

// ── فرمت‌کنندهٔ مستقیم ICU ──
const hooks: FormatHooks = {
  n: (value, fmt) => `${value}${fmt ?? ''}`,
  d: (value, fmt) => `${String(value)}${fmt ?? ''}`,
  plural: (count) => (count === 1 ? 'one' : 'other'),
  formatCount: (count) => String(count),
  formatParam: (value) => String(value),
  onInvalid: (message) => message,
};
const rendered: string = formatTemplate('سلام {name}', { name: 'علی' }, hooks);
const invalid = icuInvalid('unclosed brace');

unsubscribe();
removeMessages();
removeWithOptions();
void setLocale;
void plugin;

// دسترسی مدل‌شده به useI18n و دایرکتیوها (در runtime واقعی از app.inject استفاده کنید)
const i18nKey = 'zenith:i18n';

export const quickStart = {
  greeting,
  fallbackGreeting,
  countText,
  exists,
  raw,
  num,
  date,
  rel,
  listed,
  localeCode,
  direction,
  available,
  detected,
  resolved,
  ssrData,
  directiveDefs,
  globals,
  numFmt,
  price,
  relFmt,
  dtFmt,
  listFmt,
  rtlList,
  textDir,
  langDir,
  applied,
  isolated,
  step,
  mapped,
  logicalCss,
  persian,
  arabic,
  jalali,
  nowJalali,
  legacyNum,
  legacyPrice,
  rtlText,
  parts,
  gregorian,
  compared,
  added,
  leap,
  monthDays,
  formattedJalali,
  monthName,
  legacyDefaults,
  engineDefaults,
  lang,
  region,
  rendered,
  invalid,
  i18nKey,
  useI18n: useI18n as unknown,
  detectLocale: detectLocale as unknown,
  defaults: I18N_DEFAULTS,
};
```

### HTML و دایرکتیوها

```html
<h1 zen-t="greeting" zen-t-params='{"name":"علی"}'></h1>
<p zen-t="items" zen-t-count="3"></p>
<p zen-t="missing.key" zen-t-default="متن جایگزین"></p>
<div zen-t-html="richText"></div>
<button zen-t-attr="title:common.save; aria-label:common.save"></button>
<html zen-locale zen-dir="auto"></html>
<span zen-text="$t('greeting', { name: 'علی' })"></span>
<span zen-text="$locale"></span>
```

> دایرکتیوهای `zen-t*` و expressionهای `$t/$te/$n/$d/$rt/$list/$locale/$dir` فقط پس از نصب پلاگین با `app.use(i18nPlugin(options))` (روی اپ runtime) در دسترس‌اند.

## API

| نماد | امضا | توضیح |
|---|---|---|
| `createI18n` | `(input?: I18nOptions) => I18n` | اعتبارسنجی با `i18nOptionsSchema.resolve` سپس ساخت موتور |
| `i18nPlugin` | `(opts?: I18nOptions) => Plugin` | پلاگین `zenith:i18n`: provide، SSR seed، دایرکتیوها، `addState` globals، detect خودکار و cleanup |
| `useI18n` | `() => I18n` | آخرین نمونهٔ فعال (از پلاگین یا `createI18n`)؛ در نبود آن `ZEN-1313` |
| `bindI18nToApp` | `(app: object, i18n: I18n) => void` | گره‌زدن نمونه به اپ (برای `i18nByApp`) |
| `readSsrI18nData` | `() => SsrI18nData \| null` | خواندن payload `window.__ZENITH_I18N__` با اعتبارسنجی شکل؛ در SSR/غیرمرورگر `null` |
| `clearSsrI18nData` | `() => void` | حذف `window.__ZENITH_I18N__` |
| `detectLocale` | `(opts?: I18nOptions, ctx?: DetectContext) => string \| undefined` | تشخیص locale از منابع `opts.detect` |
| `i18nOptionsSchema` | `defineOptions('I18nOptions', schema)` | schema اعتبارسنجی گزینه‌ها |
| `resolveI18nOptions` | `(input?: I18nOptions) => ResolvedI18nOptions` | اعمال پیش‌فرض‌ها و مقادیر وابسته به locale (`fa` ⇒ `persian`/`arabext`، `IR` ⇒ `IRR`) |
| `I18N_DEFAULTS` | `ResolvedI18nOptions` (منجمد) | پیش‌فرض‌های موتور (جدول پایین) |
| `languageOf` | `(locale: string) => string` | زبان اصلی (`fa-IR` ⇒ `fa`) |
| `regionOf` | `(locale: string) => string` | region دوحرفی (`fa-IR` ⇒ `IR`؛ بدون region ⇒ `''`) |
| `formatTemplate` | `(template: string, params: I18nParams, hooks: FormatHooks) => string` | رندر مستقیم قالب ICU |
| `icuInvalid` | `(formatProblem: string, details?) => ZenithError` | ساخت خطای `ZEN-1312` |
| `createI18nDirectives` | `(i18n: I18n, options?: I18nDirectiveOptions) => I18nDirectiveDefinition[]` | پنج دایرکتیو `zen-t`، `zen-t-html`، `zen-t-attr`، `zen-locale`، `zen-dir` |
| `i18nStateGlobals` | `(i18n: I18n) => Record<string, unknown>` | `t/te/n/d/rt/list/locale/dir` برای تزریق در expressions |
| `escapeHtmlStrict` | `(html: string) => string` | escape کامل `& < > " '` |
| `formatLocaleNumber` | `(value: number, options?: LocaleFormatOptions<Intl.NumberFormatOptions>) => string` | قالب‌بندی عدد با Intl (شکل positional منسوخ `ZEN-DEPR-074`) |
| `formatCurrency` | `(value: number, options?: CurrencyFormatOptions) => string` | قالب‌بندی ارز؛ `IRT` ⇒ «تومان» برای `fa` (شکل positional منسوخ `ZEN-DEPR-075`) |
| `formatRelativeTime` | `(value, unit, options?) => string` | زمان نسبی (منسوخ `ZEN-DEPR-076`) |
| `formatDateTime` | `(value, options?) => string` | تاریخ/زمان (منسوخ `ZEN-DEPR-077`) |
| `formatList` | `(value, options?) => string` | فهرست‌بندی (منسوخ `ZEN-DEPR-078`) |
| `RTL_LOCALES` | `readonly string[]` | `fa, ar, he, ur, ckb, ps, sd, ug, yi, dv` |
| `detectTextDirection` | `(text: string) => 'rtl' \| 'ltr' \| 'auto'` | بر اساس اولین کاراکتر قوی |
| `getDirection` | `(localeOrText?: string) => 'rtl' \| 'ltr'` | تشخیص جهت از locale یا متن |
| `applyDocumentDirection` | `(locale: string, doc?: Document) => 'rtl' \| 'ltr'` | تنظیم `lang`/`dir` روی `documentElement` |
| `isolateBidi` | `(text: string, dir?: 'rtl' \| 'ltr' \| 'auto') => string` | افزودن LRI/RLI/FSI و PDI |
| `resolveHorizontalStep` | `(key: string, dir?: 'rtl' \| 'ltr') => -1 \| 0 \| 1` | گام کلیدهای `ArrowLeft`/`ArrowRight` |
| `LOGICAL_CSS_MAP` | `Readonly<Record<string, string>>` | نگاشت `margin-left` ⇒ `margin-inline-start` و … |
| `toLogicalCss` | `(cssText: string) => string` | تبدیل خودکار CSS فیزیکی به Logical (شامل `text-align: start/end`) |
| `DEFAULTS` | `Readonly<{ locale: 'fa-IR'; direction: 'rtl'; currency: 'IRT' }>` | پیش‌فرض‌های ابزارهای legacy (مستقل از موتور) |

### `I18n` (خروجی `createI18n`)

| عضو | نوع | توضیح |
|---|---|---|
| `locale` | `I18nSignal<string>` | `get()`/`peek()`/`set()`/`subscribe(fn) => Cleanup`؛ `set` مستقیم سند/persist را sync نمی‌کند (برای مسیر کامل از `setLocale` استفاده کنید) |
| `dir` | `I18nReadonlySignal<'rtl' \| 'ltr'>` | از `rtlLocales` مشتق می‌شود (با `subscribe` فقط هنگام تغییر) |
| `availableLocales` | `I18nReadonlySignal<readonly string[]>` | localeهای بارگذاری‌شده/موجود + زنجیرهٔ fallback فعلی (مرتب‌شده) |
| `t(key, { params?, locale?, default?, count? })` | `string` | ترجمه + ICU؛ شکل positional قدیمی `t(key, params, o)` منسوخ (#55) |
| `te(key, { locale? })` | `boolean` | وجود کلید در زنجیرهٔ fallback؛ شکل `te(key, locale)` منسوخ (`ZEN-DEPR-069`) |
| `tm(key, { locale? })` | `string \| undefined` | قالب خام پس از حل fallback/لینک `@:` بدون فرمت؛ شکل `tm(key, locale)` منسوخ (`ZEN-DEPR-069`) |
| `n(value, fmt?)` | `string` | عدد با `fmt` نام‌دار/`Intl.NumberFormatOptions`؛ `'currency'` بدون قالب نام‌دار از `defaultCurrency` استفاده می‌کند |
| `d(value, fmt?)` | `string` | تاریخ با `dateFormats`/`Intl.DateTimeFormatOptions`؛ نام‌های کوتاه `short`/`medium`/`long`/`full` ⇒ `dateStyle` |
| `rt(value, unit)` | `string` | زمان نسبی (`numeric: 'auto'`) |
| `list(items, o?)` | `string` | فهرست‌بندی (پیش‌فرض `long`/`conjunction`) |
| `setLocale(locale)` | `Promise<void>` | اگر locale پیام دارد یا `loadMessages` موجود است؛ در غیر این صورت `ZEN-1313`/`ZEN-1314`؛ سند و persist را sync می‌کند |
| `addMessages(locale, { ...messages, merge? })` | `Cleanup` | ادغام عمیق (پیش‌فرض `merge: true`) یا جایگزینی؛ Cleanup وضعیت قبلی را برمی‌گرداند. شکل positional قدیمی `addMessages(locale, messages, o)` منسوخ (#55) است. **نکتهٔ تایپ:** به‌خاطر تداخل `merge?: boolean` با index signature در `Messages`، کلید `merge` در همان آبجکت تحت strict TS خطای تایپ می‌دهد؛ برای `merge: false` از آرگومان سوم `{ merge: false }` استفاده کنید یا کلید `merge` را حذف کنید (پیش‌فرض ادغام است). |
| `detectLocale(ctx?)` | `string \| undefined` | تشخیص از منابع `opts.detect` |
| `dispose()` | `void` | idempotent؛ پاک‌کردن پیام‌ها/کش‌ها/subscriberها؛ متدهای mutable پس از dispose warn + no-op |

### گزینه‌های `I18nOptions`

| گزینه | نوع | پیش‌فرض (`I18N_DEFAULTS`) | توضیح |
|---|---|---|---|
| `locale` | `string` (حداقل ۲ کاراکتر) | `'en'` | locale آغازین |
| `fallbackLocale` | `string \| readonly string[]` | `'en'` | زنجیرهٔ fallback |
| `messages` | `Record<string, Messages>` | `{}` | locale → درخت پیام |
| `loadMessages` | `(locale: string) => Promise<Messages>` | — | لودر تنبل برای `setLocale` |
| `detect` | `readonly DetectSource[]` | `[]` | ترتیب `query \| cookie \| storage \| navigator \| path` |
| `detectKey` | `string` | `'lang'` | نام کلید query/cookie |
| `persist` | `string \| false` | `'zen.locale'` | کلید `localStorage`؛ `false` غیرفعال |
| `missing` | `'key' \| 'empty' \| 'throw'` | `'key'` | سیاست کلید ناموجود؛ `'throw'` ⇒ `ZEN-1311` |
| `warnOnMissing` | `boolean` | `true` | هشدار `logger.warn` در استراتژی `key` |
| `numberFormats` | `Record<string, Intl.NumberFormatOptions>` | `{}` | قالب‌های نام‌دار عدد |
| `dateFormats` | `Record<string, Intl.DateTimeFormatOptions>` | `{}` | قالب‌های نام‌دار تاریخ |
| `calendar` | `'gregory' \| 'persian'` | `'gregory'` در `I18N_DEFAULTS`؛ برای locale با زبان `fa` ⇒ `'persian'` | تقویم |
| `numberingSystem` | `'latn' \| 'arab' \| 'arabext'` | `'latn'`؛ برای `fa` ⇒ `'arabext'` | سیستم ارقام |
| `timeZone` | `string` | `'UTC'` | منطقهٔ زمانی (هم‌خوانی SSR/CSR) |
| `escapeParams` | `boolean` | `true` | escape HTML پارامترهای رشته‌ای |
| `syncDocument` | `boolean` | `true` | تنظیم `lang`/`dir` روی `<html>` در `createI18n` و `setLocale` |
| `rtlLocales` | `readonly string[]` | `['fa','ar','he','ur']` | localeهای راست‌به‌چپ موتور |
| `defaultCurrency` | `string` (۳ حرف) | `'USD'`؛ برای region `IR` ⇒ `'IRR'` | ارز پیش‌فرض `'currency'` |
| `sanitizeHtml` | `(html: string) => string` | — | sanitizer سفارشی برای `zen-t-html` (پیش‌فرض `escapeHtmlStrict`) |

### تایپ‌های مهم

| تایپ | شکل |
|---|---|
| `Messages` | `{ readonly [key: string]: string \| Messages }` |
| `I18nParams` | `{ readonly [key: string]: string \| number \| boolean \| Date \| null \| undefined }` |
| `MissingStrategy` | `'key' \| 'empty' \| 'throw'` |
| `DetectSource` | `'query' \| 'cookie' \| 'storage' \| 'navigator' \| 'path'` |
| `CalendarName` | `'gregory' \| 'persian'` |
| `NumberingSystem` | `'latn' \| 'arab' \| 'arabext'` |
| `TCallOptions` | `{ locale?: string; default?: string; count?: number }` |
| `DetectContext` | `{ query?; cookies?; pathname?; headers? }` |
| `SsrI18nData` | `{ locale?: string; dir?: 'rtl' \| 'ltr'; messages?: Record<string, Messages> }` |
| `LocaleFormatOptions<T>` | `{ locale?: string; intl?: T }` |
| `CurrencyFormatOptions` | `LocaleFormatOptions<Intl.NumberFormatOptions> & { currency?: string }` |
| `FormatHooks` | `{ n; d; plural; formatCount; formatParam; onInvalid }` |
| `I18nDirectiveDefinition` | `{ name; priority?; structural?; prefixMatch?; bind(el, ctx): Cleanup \| void }` |
| `I18nDirectiveOptions` | `{ sanitizeHtml?: (html: string) => string }` |

> **نکتهٔ دو `DEFAULTS`:** `I18N_DEFAULTS` پیش‌فرض‌های موتور `createI18n` است (locale `'en'`، ...)، اما `DEFAULTS` مربوط به ابزارهای قالب‌بندی مستقل `formatLocaleNumber`/`formatCurrency` است (`locale: 'fa-IR'`، `direction: 'rtl'`، `currency: 'IRT'`). این دو را با هم اشتباه نگیرید.

## قالب پیام (زیرمجموعهٔ ICU)

| فرم | مثال |
|---|---|
| جایگذاری | `سلام {name}` |
| plural | `{count, plural, =0 {موردی نیست} one {# مورد} other {# مورد}}` |
| select | `{g, select, male {آقا} female {خانم} other {میهمان}}` |
| number | `{p, number}` / `{p, number, currency}` / `{p, number, percent}` (از `numberFormats`) |
| date | `{w, date}` / `{w, date, short}` (از `dateFormats`) |
| لینک | `shared: '@:common.save'` (حل در `tm`/`t` با محافظ چرخه) |

- `#` در شاخهٔ plural با `numberingSystem` فعلی قالب‌بندی می‌شود (مثلاً `arabext` برای `fa`).
- قالب نامعتبر (مثلاً آکولاد بسته‌نشده) tolerant است: `hooks.onInvalid` هشدار `logger.warn` با `ZEN-1312` می‌دهد و رشتهٔ خالی برمی‌گرداند.
- `escapeParams` فقط پارامترهای رشته‌ای را escape می‌کند؛ پارامترهای دیگر با `String(v)` درج می‌شوند.

## دایرکتیوها و expressionها

| نام | نقش | جزئیات |
|---|---|---|
| `zen-t="key"` | متن ترجمه (`textContent`) | attributeهای همراه: `zen-t-params` (JSON آبجکت)، `zen-t-count` (عدد/رشتهٔ عددی ⇒ `params.count` و `count`)، `zen-t-default` (رشتهٔ خام) |
| `zen-t-html="key"` | HTML ترجمه (`innerHTML`) | هر بار رندر مجدد با `sanitizeHtml` (پیش‌فرض `escapeHtmlStrict`) پاک/escape می‌شود |
| `zen-t-attr="title:key; aria-label:key2"` | ترجمهٔ attributeها | سازگار با `zen-t-params` |
| `zen-locale` | `lang` المان | واکنشی به `i18n.locale` |
| `zen-dir="ltr\|rtl\|auto"` | `dir` المان | `auto` یا خالی ⇒ `i18n.dir`؛ مقدار نامعتبر هم ⇒ `i18n.dir` |
| `$t/$te/$n/$d/$rt/$list` | توابع در expression | از طریق `app.addState(i18nStateGlobals(i18n))` |
| `$locale/$dir` | سیگنال‌های واکنشی | با برند `ZENITH_READABLE` (بدون `.get()` در expression) |

> **SSR دایرکتیوها:** رندر سروری درون‌تگ `zen-t*` در این موتور hook ندارد؛ سرور markup را بدون تغییر رد می‌کند تا hydration mismatch نسازد. تگ `lang/dir` و payload `__ZENITH_I18N__` توسط `@zenith/ssr` ساخته می‌شود.

## پلاگین `i18nPlugin` — ترتیب کارها

1. `createI18n(opts)` و `app.provide('zenith:i18n', i18n)` + `bindI18nToApp`.
2. **SSR seed (پیش از هر detect/fetch):** اگر `window.__ZENITH_I18N__` موجود باشد، `messages` هر locale اضافه و `locale` سرور با `setLocale` (مسیر sync چون پیام‌ها موجودند) اعمال می‌شود؛ سپس payload پاک می‌شود.
3. ثبت دایرکتیوها با `app.directive(...)` (اگر موتور registry داشته باشد؛ تعریف‌ها duck-typed هستند تا وابستگی لایه‌ای به runtime-core نباشد).
4. تزریق expression globals با `app.addState(i18nStateGlobals(i18n))`.
5. اگر SSR locale نداده بود: `detectLocale()` و در صورت یافتن، `setLocale(detect).catch(() => {})`.
6. Cleanup پلاگین: unregister دایرکتیوها (هر کدام در `try/catch`) و `i18n.dispose()`.

## خطاها و لاگ‌ها

| کد | منبع | معنا |
|---|---|---|
| `ZEN-1311` | `t`/`missingFor` | کلید ناموجود با استراتژی `missing: 'throw'` (در `'key'` فقط `logger.warn`) |
| `ZEN-1312` | `formatTemplate`/`icuInvalid` | قالب ICU نامعتبر (tolerant: warn + `''`) |
| `ZEN-1313` | `setLocale`/`useI18n` | locale ناشناخته بدون `loadMessages`؛ یا `useI18n()` بدون نمونه |
| `ZEN-1314` | `setLocale` | `loadMessages` شکست خورد (خطای اصلی در `cause`) |
| `ZEN-DEPR-006..015` | aliasهای جلالی | هشدار مهاجرت به `@zenith/jalali` |
| `ZEN-DEPR-069` | `te`/`tm` (شکل positional) | جانشین `{ locale }` |
| `ZEN-DEPR-074..078` | `formatLocaleNumber`/`formatCurrency`/`formatRelativeTime`/`formatDateTime`/`formatList` | شکل options-محور |
| `logger.warn` | دایرکتیوها/پلاگین | کلید خالی، `zen-t-params` نامعتبر، `zen-t-count` غیرعدد، قالب بد `zen-t-attr`، خطای ترجمه، `dispose` پس از dispose |
| اعتبارسنجی schema | `createI18n` | `i18nOptionsSchema.resolve` ورودی نامعتبر را رد می‌کند |

## ابزارهای Legacy جلالی/فارسی (منسوخ تا 2.0)

توابع زیر هنوز از ریشهٔ پکیج export می‌شوند اما همه aliasهایی روی `@zenith/jalali` (یا رفتار legacy) هستند و هر یک یک‌بار `ZEN-DEPR-006..015` هشدار می‌دهند. برای کد جدید مستقیم از `@zenith/jalali` استفاده کنید.

| نماد | توضیح کوتاه |
|---|---|
| `toPersianNums`, `toArabicNums` | تبدیل ارقام |
| `toJalali`, `jalaliNow` | تاریخ جلالی امروز/رشته |
| `formatNumber`, `formatPrice` | قالب‌بندی عدد/قیمت legacy |
| `isRTL` | تشخیص RTL (پایهٔ `getDirection`/`applyDocumentDirection`) |
| `parseJalaliParts`, `fromJalali`, `compareJalali`, `addDaysJalali`, `isJalaliLeap`, `jalaliMonthDays`, `formatJalali`, `jalaliMonthName` | توابع تقویم جلالی (جزئیات در README `@zenith/jalali`) |

> ورودی نامعتبر در aliasها همان قرارداد legacy را دارد (`''`/`null`)؛ سال‌های میلادی ۶۲۲..۹۹۹ مسیر legacy (warn و `''`) و سال جلالی ≥۱۰۰۰ به الگوریتم Borkowski در `@zenith/jalali` واگذار می‌شود.

## مستندات مرتبط

- [`@zenith/jalali`](../jalali/README.md) — پیاده‌سازی تقویم جلالی
- [`@zenith/state`](../state/README.md) — Signalها و effectها
- [`@zenith/runtime-core`](../runtime-core/README.md) — `createApp`، `app.use`، `app.directive` و `addState`
- [`@zenith/security`](../security/README.md) — `sanitizeHTML` برای تزریق به `sanitizeHtml`
- [`@zenith/ssr`](../ssr/README.md) — payload `__ZENITH_I18N__`
- [docs/ATTRIBUTE-GRAMMAR.md](../../docs/ATTRIBUTE-GRAMMAR.md) — رجیستری `zen-t*`
- [README ریشه](../../README.md)

## مجوز

MIT
