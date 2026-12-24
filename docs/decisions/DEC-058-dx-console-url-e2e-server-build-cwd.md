# DEC-058: اصلاحات DX ابزار تست و ساخت — URL خطای کنسول، مسیر ویندوزی سرور e2e و ریشهٔ `build-package`

- **وضعیت:** پذیرفته‌شده
- **تاریخ:** ۲۰۲۶-۱۲-۲۵
- **مرتبط:** #33، #38، #99، #114، DEC-057

## زمینه

در جریان کار روی دموهای کلینیک و انبار (DEC-057) سه اصطکاک واقعی در ابزار
توسعه/تست دیده شد که هر سه ربط مستقیم به خطای گمراه‌کننده یا کار نکردن در
ویندوز داشتند:

1. `captureConsole` در `@zenith/testing-e2e` فقط متن پیام کنسول را ذخیره
   می‌کرد و `location().url` را دور می‌ریخت؛ خطای
   «Failed to load resource: 404» عملاً نمی‌گفت کدام منبع ۴۰۴ شده است.
2. `scripts/e2e-server.mjs` برای محدودکردن مسیر فایل‌ها از
   `absPath.startsWith(ROOT + '/')` استفاده می‌کرد. در ویندوز `join()` جداکنندهٔ
   `\` برمی‌گرداند و هیچ مسیری با `ROOT + '/'` شروع نمی‌شد، پس همهٔ فایل‌ها
   ۴۰۳ می‌گرفتند و e2e محلی روی ویندوز با سرور رسمی ممکن نبود.
3. `scripts/build-package.mjs` مسیر پکیج را نسبی (`./packages/${pkgName}`) از
   `process.cwd()` می‌ساخت. اجرای `npm run build --workspace=@zenith/ui` از ریشه
   اسکریپت را با cwd=`packages/ui` اجرا می‌کند و خطای گمراه‌کنندهٔ
   `missing required src/index.ts` می‌داد، در حالی که فایل سر جای خود بود.

## گزینه‌ها

1. **مستندسازی و کار دور زدن** — رد شد: خطاها همچنان گمراه‌کننده می‌ماندند و
   هر تازه‌وارد دوباره وقت صرف پیدا کردن منبع ۴۰۴ یا مسیر درست می‌کرد.
2. **اصلاح ریشه‌ای با تست‌های نگهبان** — انتخاب شد: قالب‌بندی خطای کنسول با
   URL/فریم، بررسی مسیر با `path.relative` و لنگرکردن ساخت به ریشهٔ مخزن از روی
   `import.meta.url`.

## تصمیم و دلیل

1. **`formatConsoleError` / `formatPageError`** در ماژول داخلی
   `packages/testing-e2e/src/console-format.ts`: خطاهای کنسول با
   `[url:line:column]` (۱-پایه) و خطاهای صفحه با اولین فریم استک (هر دو قالب
   V8 با `at …` و Firefox/WebKit با `fn@url:line:column`) ثبت می‌شوند؛ اگر URL
   خالی باشد متن دست‌نخورده می‌ماند. این ماژول از ورودی عمومی پکیج export
   نمی‌شود تا سطح API تغییر نکند. تست واحد
   `packages/testing-e2e/test/console-format.test.ts` و تست مرورگر
   `e2e/testing-fixtures.spec.ts` (خطای `console.error` از اسکریپت بیرونی
   `e2e/console-error-fixture.js` باید URL و مکان اسکریپت را نشان دهد؛ رویداد
   کنسولِ منبع ۴۰۴ در Firefox تولید نمی‌شود، پس تست روی API کنسول قابل‌اتکا در
   هر سه مرورگر است) اضافه شدند.
2. **`isWithinRoot`** در `scripts/lib/e2e-server-path.mjs`: با
   `path.relative(root, absPath)` بررسی می‌کند که مسیر خارج از ریشه نباشد
   (`..`، `../…`، یا مسیر مطلق در درایو دیگر) و برای فایل‌های واقع در ریشه هم
   درست کار می‌کند؛ `scripts/e2e-server.mjs` از آن استفاده می‌کند و پاسخ ۲۰۴
   `/favicon.ico` هم با تست نگهبان تثبیت شد
   (`scripts/test/e2e-server-path.test.mjs`).
3. **`REPO_ROOT`** در `scripts/build-package.mjs` از
   `fileURLToPath(new URL('..', import.meta.url))` ساخته می‌شود؛ مسیر پکیج و
   resolve سورس‌های workspace به آن لنگر می‌کنند و پیام خطای نبود
   `src/index.ts` مسیر بررسی‌شده را نشان می‌دهد. تست
   `scripts/test/build-package-cwd.test.mjs` اجرای اسکریپت با cwd داخل
   `packages/ui` را می‌سنجد.

## پیامدها

- متن خطاهای ثبت‌شدهٔ `expectNoConsoleErrors` حالا شامل مکان منبع است (تغییر
  سازگار، فقط جزئیات بیشتر) و عیب‌یابی ۴۰۴ در تست‌ها فوری می‌شود.
- سرور e2e و `build-package` در ویندوز و لینوکس یکسان کار می‌کنند؛
  `npm run build --workspace=@zenith/ui` از ریشه معتبر است.
- هیچ publish واقعی npm انجام نشد (#66/#180 منتظر مالک) و هیچ تستی skip/ضعیف
  نشد.
