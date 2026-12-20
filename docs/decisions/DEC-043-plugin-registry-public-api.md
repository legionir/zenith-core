# DEC-043: API عمومی رجیستری پلاگین (`getPlugin`/`hasPlugin`/`listPlugins`)

- **وضعیت:** پذیرفته‌شده
- **تاریخ:** ۲۰۲۶-۱۲-۲۰
- **مرتبط:** #118، #56، DEC-035 (نام‌های یکتای export عمومی)، DEC-032 (پروتکل cleanup)،
  DEC-037 (جایگاه رجیستری ریست سراسری)، DEC-042 (بازبینی کد)

## زمینه

#118 «یک‌شکل‌سازی رجیستری‌های سراسری» را خواسته بود: کلید یکسان (`name`/`id`)،
سه‌گانهٔ `getX`/`hasX`/`listX` و کنارگذاشتن `clear*` به نفع `resetForTesting()`.
دو رجیستری از سه رجیستری اصلی این شکل را داشتند:

- actions: `getAction`/`hasAction`/`listActions` + `clearActions` (منسوخ‌شده با
  `ZEN-DEPR-054`) + `clearActionsInternal` ثبت‌شده در `onGlobalReset`.
- components: `getComponent`/`hasComponent`/`listComponents` + `clearComponents`
  (منسوخ‌شده با `ZEN-DEPR-055`) + `clearComponentsInternal` در `onGlobalReset`.

رجیستری پلاگین اما هیچ‌کدام را نداشت: `packages/runtime/src/plugins.ts` فقط
`usePlugin` (نصب)، `installedPluginNames` (`@internal`) و `clearPluginInstallLocks`
را داشت و هیچ‌کدام از `packages/runtime/src/index.ts` یا `exports.ts` بیرون
داده نمی‌شدند. یعنی مصرف‌کننده فقط می‌توانست نام‌ها را غیرمستقیم از `Zen.plugins()`
بخواند و هیچ راهی برای پرسیدن «آیا پلاگین X نصب است؟» یا گرفتن تعریف آن نداشت.
همچنین `resetForTesting()` رجیستری پلاگین را پاک نمی‌کرد (فقط قفل‌های نصب را).

## گزینه‌ها

1. **افزودن `getX`/`hasX`/`listX` به‌عنوان export عمومی `@zenith/runtime`** (انتخاب‌شده).
   همان سه‌گانه‌ای که actions/components دارند؛ کلید `plugin.name` — همان کلیدی که
   `usePlugin` برای deduplication استفاده می‌کند.
2. **افزودن آن‌ها به‌صورت `@internal` و صرفاً روی `ZenApi`.** رد شد: مصرف‌کنندهٔ
   پلاگین‌نویس (مثلاً یک plugin که باید بداند پلاگین دیگری نصب شده یا نه) به
   `Zen.use()` دسترسی دارد ولی به رجیستری نه؛ الگوی موجود در دو رجیستری دیگر
   هم عمومی است.
3. **export کردن `usePlugin` هم.** رد شد: نصب پلاگین فقط از مسیر `Zen.use()`
   باید انجام شود تا ترتیب/قفل نصب و هشدارها یک‌جا بمانند.

## تصمیم و دلیل

- سه تابع عمومی در `@zenith/runtime`: `getPlugin(name)`، `hasPlugin(name)`،
  `listPlugins()` — با کلید `plugin.name` و همان ترتیب نصب.
- `installedPluginNames()` (`@internal`) به `listPlugins()` واگذار می‌شود تا
  `Zen.plugins()` رفتار قبلی را حفظ کند.
- `clearPluginsInternal()` رجیستری و قفل‌های نصب را پاک می‌کند و در
  `onGlobalReset` ثبت می‌شود، پس `resetForTesting()` (`@zenith/testing`) آن را
  هم پاک می‌کند — بدون افزودن `clearPlugins` عمومی جدید (سیاست #118: `clear*`
  مسیر منسوخ است، نه مسیر تازه).
- `usePlugin` دست‌نخورده می‌ماند: قفل‌گذاری، هشدار نصب تکراری و «نصب ناموفق
  ثبت نمی‌شود» همان رفتار قبلی است.

## پیامدها

- سطح عمومی `@zenith/runtime` سه نام بیشتر دارد؛ snapshot در
  `docs/api/api-surface.snapshot.json` و `docs/api/INDEX.md` بازتولید شده‌اند.
- نام‌ها در `scripts/check-unique-export-names.mjs` یکتا هستند (هیچ پکیج دیگری
  این سه نام را export نمی‌کند)، پس ورودی allowlist لازم نبود.
- `resetForTesting()` اکنون رجیستری پلاگین را هم خالی می‌کند؛ تست‌هایی که به
  نصب‌شدن پلاگین بین دو ریست تکیه کنند باید پلاگین را دوباره `use` کنند
  (تست `packages/runtime/test/plugin-registry.test.ts` همین را تضمین می‌کند).
- این تغییر API عمومی است، پس changeset (`minor`) همراه آن است.
