# @zenith/jalali

تقویم جلالی خالص (هجری شمسی) برای Zenith — لایهٔ L0 (SPEC §۲.۶، issue #146).

این پکیج از `@zenith/i18n` استخراج شده است؛ توابع قدیمی در i18n به‌صورت alias + `deprecate` (`ZEN-DEPR-006..015`) حفظ شده‌اند و در 2.0 حذف می‌شوند (DEC-026).

## نصب و ورود

```bash
npm install @zenith/jalali
```

```ts
import {
  // تبدیل و تقویم
  toJalaliParts, fromJalaliParts, jalaliToGregorian, gregorianToJalali,
  compareJalali, isValidJalali, isLeap, monthDays, diffDays,
  addDays, addMonths, addYears, jalaliNow,
  // قالب‌بندی و پارس
  formatJalali, parseJalali, monthName, weekdayName, weekdayIndexFromJdn,
  toPersianDigits, toArabicDigits, toLatinDigits,
  // ثابت‌ها و پیش‌فرض‌ها
  DEFAULTS,
  MONTH_NAMES_FA, MONTH_NAMES_EN, WEEKDAY_NAMES_FA, WEEKDAY_NAMES_EN,
  WEEKDAY_SHORT_FA, WEEKDAY_SHORT_EN,
  type JalaliParts, type JalaliOptions, type JalaliNameStyle, type JalaliTimeZone,
} from '@zenith/jalali';
```

## الگوریتم

چرخهٔ حسابی ۳۳سالهٔ Borkowski (jalaali-js) — مرجع قطعی و deterministic؛ هیچ وابستگی به `Intl`، منطقهٔ زمانی سیستم، timer یا DOM ندارد. این انتخاب در `docs/decisions/DEC-028-jalali-algorithm.md` ثبت شده است.

- در تست، ۱۲۰٬۰۰۰ تاریخ تصادفی با `Intl.DateTimeFormat('u-ca-persian')` (ICU) مقایسه می‌شوند و در بازهٔ ۱۲۰۱..۱۵۰۰ یکسان‌اند؛ رفت‌وبرگشت `Date ↔ Jalali` برای سال‌های ۱۰۰۰..۳۰۰۰ کامل بررسی شده است.
- ICU خارج از بازهٔ ۱۲۰۱..۱۵۰۰ از چرخهٔ astronomical استفاده می‌کند و مبنای این پکیج نیست.

## شروع سریع

```ts test
import {
  DEFAULTS,
  toJalaliParts,
  fromJalaliParts,
  jalaliToGregorian,
  gregorianToJalali,
  compareJalali,
  isValidJalali,
  isLeap,
  monthDays,
  diffDays,
  addDays,
  addMonths,
  addYears,
  jalaliNow,
  formatJalali,
  parseJalali,
  monthName,
  weekdayName,
  weekdayIndexFromJdn,
  toPersianDigits,
  toArabicDigits,
  toLatinDigits,
  type JalaliParts,
} from '@zenith/jalali';

const parts: JalaliParts = toJalaliParts(new Date(Date.UTC(2024, 2, 20))); // { y: 1403, m: 1, d: 1 }
const date = fromJalaliParts(1403, 1, 1);
const gregorian = jalaliToGregorian(1403, 1, 1);
const fromGreg = gregorianToJalali(2024, 3, 20);
const order = compareJalali(parts, fromGreg);
const valid = isValidJalali(1403, 12, 30);
const leap = isLeap(1403);
const days = monthDays(1403, 12);
const delta = diffDays(parts, fromGreg);
const nextDay = addDays(new Date(Date.UTC(2024, 2, 20)), 10);
const nextMonth = addMonths(parts, 1);
const nextYear = addYears(parts, 1);
const now = jalaliNow({ clock: () => new Date(Date.UTC(2024, 2, 20)) });
const label = formatJalali(parts, 'YYYY-MM-DD dddd', { digits: 'persian', locale: 'fa' });
const parsed = parseJalali('۱۴۰۳/۰۴/۲۵');
const month = monthName(1, { locale: 'fa', style: 'long' });
const weekday = weekdayName(0, { locale: 'en', style: 'short' });
const weekdayIndex = weekdayIndexFromJdn(2451545);
const persianDigits = toPersianDigits(1403);
const arabicDigits = toArabicDigits(1403);
const latinDigits = toLatinDigits('۱۴۰۳');

export const summary = {
  parts,
  date,
  gregorian,
  order,
  valid,
  leap,
  days,
  delta,
  nextDay,
  nextMonth,
  nextYear,
  now,
  label,
  parsed,
  month,
  weekday,
  weekdayIndex,
  persianDigits,
  arabicDigits,
  latinDigits,
  timeZone: DEFAULTS.timeZone,
};
```

## API

### تبدیل و محاسبات تقویم

| تابع | امضا | توضیح |
|---|---|---|
| `toJalaliParts` | `(input: Date \| string, options?: JalaliOptions) => JalaliParts` | تبدیل `Date` یا رشتهٔ میلادی به اجزای جلالی |
| `fromJalaliParts` | `(y: number, m: number, d: number, options?: JalaliOptions) => Date` | ساخت `Date` (UTC) از اجزای جلالی |
| `jalaliToGregorian` | `(y, m, d) => { gy, gm, gd }` | اجزای میلادی خالص از اجزای جلالی |
| `gregorianToJalali` | `(gy, gm, gd) => JalaliParts` | اجزای میلادی به اجزای جلالی |
| `compareJalali` | `(a: JalaliParts, b: JalaliParts) => number` | مقایسه: منفی/صفر/مثبت |
| `diffDays` | `(a: Date \| JalaliParts, b: Date \| JalaliParts) => number` | تعداد روز کامل بین دو تاریخ (`b − a`) |
| `addDays` | `(date: Date, days: number) => Date` | جمع روز روی یک کپی از `Date` (ورودی mutate نمی‌شود) |
| `addMonths` | `(from: JalaliParts, months: number) => JalaliParts` | جمع ماه جلالی |
| `addYears` | `(from: JalaliParts, years: number) => JalaliParts` | جمع سال جلالی |
| `isValidJalali` | `(y, m, d) => boolean` | اعتبار تاریخ جلالی |
| `isLeap` | `(jy: number) => boolean` | سال کبیسه؟ |
| `monthDays` | `(jy: number, jm: number) => number` | تعداد روزهای ماه (اسفند در سال کبیسه ۳۰) |
| `jalaliNow` | `(options?: JalaliOptions) => JalaliParts` | زمان فعلی جلالی (با `options.clock` قابل تزریق) |

### قالب‌بندی، پارس و ارقام

| تابع | امضا | توضیح |
|---|---|---|
| `formatJalali` | `(date: Date \| string \| JalaliParts, fmt = 'YYYY/MM/DD', options?: JalaliOptions) => string` | قالب‌بندی جلالی |
| `parseJalali` | `(str: string, fmt?: string, options?: JalaliOptions) => JalaliParts` | پارس رشتهٔ جلالی؛ ارقام فارسی/عربی/لاتین و جداکننده‌های `/ - . ، ؛` پذیرفته می‌شوند |
| `monthName` | `(jm: number, options?: { locale?: 'fa' \| 'en'; style?: 'long' \| 'short' }) => string` | نام ماه ۱..۱۲ |
| `weekdayName` | `(i: number, options?: { locale?: 'fa' \| 'en'; style?: 'long' \| 'short' }) => string` | نام روز هفته؛ ایندکس ۰ = شنبه |
| `weekdayIndexFromJdn` | `(jdn: number) => number` | ایندکس روز هفته (۰=شنبه) از JDN |
| `toPersianDigits` | `(v: number \| string) => string` | تبدیل ارقام به فارسی (۰۱۲۳…) |
| `toArabicDigits` | `(v: number \| string) => string` | تبدیل ارقام به عربی (٠١٢٣…) |
| `toLatinDigits` | `(v: number \| string) => string` | تبدیل ارقام فارسی/عربی به لاتین |

نشانه‌های قالب در `formatJalali`: `YYYY YY MMMM MMM MM M DD D dddd ddd HH mm ss`.

### ثابت‌ها

| ثابت | توضیح |
|---|---|
| `MONTH_NAMES_FA` / `MONTH_NAMES_EN` | نام کامل ماه‌ها (فروردین… / Farvardin…) |
| `WEEKDAY_NAMES_FA` / `WEEKDAY_NAMES_EN` | نام کامل روزهای هفته (شنبه… / Saturday…) |
| `WEEKDAY_SHORT_FA` / `WEEKDAY_SHORT_EN` | نام کوتاه روزها (`ش`… / `Sat`…) |

## گزینه‌ها (`JalaliOptions`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `digits` | `'latin' \| 'persian' \| 'arabic'` | `'latin'` | ارقام خروجی `formatJalali` |
| `locale` | `'fa' \| 'en'` | `'fa'` | زبان نام ماه/روز |
| `useIntl` | `boolean` | `false` | راستی‌آزمایی best-effort خروجی با `Intl.DateTimeFormat('u-ca-persian')`؛ الگوریتم حسابی مرجع قطعی است |
| `range` | `{ min: number; max: number }` | `{ min: 1000, max: 3000 }` | بازهٔ سال جلالی مجاز؛ خارج از آن `ZEN-1301` |
| `timeZone` | `'utc' \| 'local' \| string (IANA)` | `'utc'` | منطقهٔ زمانی استخراج فیلدهای میلادی؛ `'utc'` برای SSR deterministic |
| `clock` | `() => Date` | `() => new Date()` | ساعت تزریقی؛ فقط برای `jalaliNow` (تست deterministic) |

`DEFAULTS` شامل `digits: 'latin'`, `locale: 'fa'`, `useIntl: false`, `range: { min: 1000, max: 3000 }`, `timeZone: 'utc'` است.

## خطاها (`ZenithError`)

| کد | معنا |
|---|---|
| `ZEN-1301` | تاریخ خارج از بازهٔ پشتیبانی‌شده (throw، نه هشدار و نتیجهٔ غلط) |
| `ZEN-1302` | قالب نامعتبر (توکن ناشناخته/ناسازگار یا استفاده از توکن نامی/زمانی در `parseJalali`) |
| `ZEN-1303` | تاریخ نامعتبر/ناموجود یا ورودی نامعتبر (`monthName`/`weekdayName` خارج از بازه، `timeZone` IANA در محیط بدون full-icu) |

## سازگاری

- ESM-only، Node ≥ 18.19 (DEC-027)؛ نسخهٔ تولد 1.5.0 (DEC-026).
- وابستگی فقط `@zenith/errors` + `@zenith/shared` (لایهٔ L0).
- بدون `Intl` هم کامل کار می‌کند (الگوریتم خالص)؛ `timeZone` رشتهٔ IANA در محیط بدون full-icu با `ZEN-1303` رد می‌شود.
- بودجهٔ حجم: ≤ ۴KB gzip (`.size-limit.json`).

## مستندات مرتبط

- [`@zenith/i18n`](../i18n/README.md) — aliasهای منسوخ قدیمی
- `docs/decisions/DEC-028-jalali-algorithm.md` — دلیل انتخاب الگوریتم
- [README ریشه](../../README.md)

## مجوز

MIT
