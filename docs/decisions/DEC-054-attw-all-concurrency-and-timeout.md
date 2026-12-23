# DEC-054: هم‌روندی محدود در `attwAll` و headroom تایم‌اوت تست تا `package-publishing`

- **وضعیت:** پذیرفته‌شده
- **تاریخ:** ۲۰۲۶-۱۲-۲۳
- **مرتبط:** #275، #274، #81، #74، DEC-052، DEC-053

## زمینه

پس از DEC-052/DEC-053 ران‌های `main` و PR روی `macos-15-intel` runner گرفتند و سریع
اجرا شدند، اما روی runner اینتل مک مشترک (کندتر از arm64) دو تستِ وابسته به سقف زمان
شکست خوردند:

1. `scripts/test/benchmarks.test.mjs` — سقف `reproPct < 1000` (DEC-053).
2. ران PR #275 (run 51374193107): جاب `Unit tests (macos-15-intel)` در
   `scripts/test/package-publishing.test.mjs` با `Test timed out in 180000ms` شکست خورد؛
   تست `attw: every built package resolves its types under every mode (dual) / esm-only profile`
   که `attwAll(root)` را صدا می‌زند.

`attwAll` در `scripts/attw-all.mjs` پکیج‌ها را **سری‌وار** `npm pack` می‌کرد و هر
tarball را به `@arethetypeswrong/core` می‌داد؛ روی runner اینتل مک این حلقهٔ ~۳۴ پکیجی از
سقف ۱۸۰ ثانیه‌ای تست بیشتر طول کشید، بدون اینکه هیچ ایراد نوعی واقعی وجود داشته باشد.

## گزینه‌ها

1. **rerun تا شاید سریع‌تر شود** — رد شد: علت ساختاری است (کار سری‌وار سنگین روی CPU
   محدود) و نرخ تکرار بالاست.
2. **افزایش صرف تایم‌اوت** — رد شد: زمان اجرا با آن کم نمی‌شود و روی runner کند همچنان
   به مرز نزدیک است.
3. **موازی‌سازی محدودِ `attwAll` + headroom تایم‌اوت (انتخاب‌شده):** پکیج‌ها با
   هم‌روندی ۴ بررسی می‌شوند، نتایج در آرایهٔ index‌دار جمع و به ترتیب مرتبِ پکیج‌ها
   ادغام می‌شوند تا ترتیب `failures` قطعی بماند. سقف تایم‌اوت تست برای runnerهای
   مشترک کند به ۳۰۰ ثانیه افزایش یافت (بدون skip/حذف هیچ assertion).

## تصمیم و دلیل

1. در `scripts/attw-all.mjs`: ثابت `PACK_CONCURRENCY = 4`؛ هر پکیج در `checkOne`
   (فقط `npm pack` + `checkPackage`، بدون نوشتن در حالت مشترک جز فایل‌های نام‌یکتای
   tmp) اجرا می‌شود؛ workerها صف index‌دار را مصرف می‌کنند و ادغام نهایی به ترتیب
   `readdirSync(...).sort()` انجام می‌شود.
2. رفتار خروجی حفظ شد: پکیج private/بدون `dist` شمرده نمی‌شود؛ `npm pack` ناموفق
   `checked` را زیاد نمی‌کند؛ پکیج untyped شمرده می‌شود اما failure ندارد؛ قواعد
   فیلتر مشکلات dual/ESM-only دست‌نخورده است.
3. در `scripts/test/package-publishing.test.mjs`: تایم‌اوت همان تست ۱۸۰_۰۰۰ →
   ۳۰۰_۰۰۰ با کامنت ارجاع به این DEC؛ assertionها (`checked >= 34`، `failures == []`)
   بدون تغییر.

## پیامدها

- زمان تست attwAll روی CI به‌طور محسوس کم می‌شود (چهار `npm pack` هم‌زمان به‌جای
  سری‌وار) و در صورت کندی runner shared، ۳۰۰ ثانیه headroom دارد.
- ترتیب گزارش خطاها قطعی و مستقل از زمان‌بندی هم‌روندی است.
- هیچ تستی skip/ضعیف/حذف نشد و هیچ publish واقعی npm انجام نشد.
