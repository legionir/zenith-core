# DEC-057: دموهای «کلینیک نوبت‌دهی» و «پنل انبار و لجستیک» برای پوشش پکیج‌های کم‌استفاده

- **وضعیت:** پذیرفته‌شده
- **تاریخ:** ۲۰۲۶-۱۲-۲۴
- **مرتبط:** #114، #99، #33، DEC-055، DEC-056

## زمینه

پس از دموی helpdesk (DEC-055) و گیت importmap سورس (DEC-056)، چند پکیج Zenith
هنوز در هیچ دموی کامل و قابل‌اجرایی که همهٔ قابلیت‌هایشان را نشان دهد به کار
نرفته بودند:

- `@zenith/jalali` و `zen-date-picker` (تقویم جلالی با تعامل واقعی)،
  `@zenith/form` (`FormStore` با قوانین فارسی و `submit`)، و ترکیب
  `@zenith/actions` + `@zenith/feature-flags` برای گیت‌کردن اکشن با middleware؛
- `@zenith/data-table` با فیلتر ستونی چنداپراتوری، مرتب‌سازی چندستونه، انتخاب
  چندگانه، گروه ستون‌ها، نمایش/پنهان ستون، خروجی CSV با BOM و ذخیره/بازیابی وضعیت
  روی `@zenith/storage`؛
- `@zenith/analytics` رضایت‌محور، `@zenith/head`، `@zenith/notifications`،
  `@zenith/a11y` (`createLiveRegion`) و `@zenith/theme`/`@zenith/i18n` در
  صفحه‌های مستقل و دو‌زبانه (fa/en).

## گزینه‌ها

1. **افزودن قابلیت به دموی موجود integration** — رد شد: صفحهٔ integration از
   قبل بزرگ و انتزاعی است؛ افزودن دو جریان کاری متفاوت (نوبت‌دهی و انبار) آن را
   غیرقابل‌نگهداری می‌کرد و پوشش محلی/تست هر جریان را سخت می‌کرد.
2. **تست صرفاً واحد بدون صفحهٔ اجرایی** — رد شد: تعامل واقعی `zen-date-picker`
   (shadow DOM)، رندر جدول و axe/کنتراست و دانلود CSV فقط در مرورگر قابل اثبات‌اند.
3. **دو دموی مستقل با منطق خالصِ تست‌پذیر + UI باریک** (انتخاب‌شده):
   `demos/clinic/` و `demos/warehouse/` با الگوی دموهای موجود
   (HTML + JS، `"build": "workspace"`، importmap روی `/packages/<name>/dist/...`).

## تصمیم و دلیل

1. **دموی کلینیک (`demos/clinic/`)**:
   - `src/schedule.js` سیاست خالص و بدون DOM: روزها/ماه‌های جلالی، جمعهٔ تعطیل،
     بازه‌های کاری ۰۹–۱۳ و ۱۵–۱۹ (و ۱۵–۲۱ با پرچم ساعات شبانه)، استراحت ۱۳–۱۵،
     تعارض پزشک/بیمار، آزادشدن زمانِ نوبت لغوشده، پیشنهاد زمان جایگزین و
     `summarizeDay`/`seedAppointments`.
   - `src/main.js` صفحه را با `zen-date-picker` + تقویم ماهانهٔ دستی، فرم
     `FormStore`، `ActionRegistry` با دو middleware (ثبت گزارش + مسدودکردن
     `clinic.reminders` وقتی پرچم `clinic.reminders` خاموش است)، پرچم‌های
     `clinic.alternatives`/`clinic.summary`/`clinic.extendedHours`، تحلیل
     رضایت‌محور با provider حافظه‌ای، head، toast، live region و i18n/تم می‌سازد.
   - نوبت‌ها در حافظه‌اند و با بارگذاری مجدد به seed برمی‌گردند (بدون backend).
2. **دموی انبار (`demos/warehouse/`)**:
   - `src/logic.js` دیتاست قطعی ۲۴۰ ردیفی (PRNG mulberry32)، `stockStatus`،
     `inventoryValue`، `datasetStats`، و توابع `applyFilters`/`sortRows`/
     `paginate`/`toCsv`/`sanitizeState` که دقیقاً با موتور `@zenith/data-table`
     هم‌معنا هستند تا تست واحد خالص و UI واکنشی یک رفتار را نشان دهند.
   - `src/main.js` از خود `createDataTable` (فیلتر `equals`/`greaterThan`/
     `lessThan`، مرتب‌سازی چندستونه با Shift/Ctrl، صفحه‌بندی، انتخاب چندگانهٔ
     صفحه، گروه ستون‌ها، پنهان‌کردن ستون، `exportCsv` با BOM و JSON) استفاده
     می‌کند؛ وضعیت جدول با `getState`/`loadState` روی `@zenith/storage` ذخیره و
     با `sanitizeState` پاک‌سازی می‌شود؛ پرچم‌ها (`warehouse.bulkActions`،
     `warehouse.lowStockAlert`، `warehouse.denseRows`) رفتار را زنده عوض می‌کنند
     و اکشن `inventory.selectPage` در صورت خاموش‌بودن پرچم عملیات گروهی توسط
     middleware مسدود می‌شود.
3. **رفع نقص دسترس‌پذیری در `zen-date-picker`**: گیت axe نشان داد دکمه‌های روز
   در `packages/ui/src/date-picker.ts` نام دسترس‌پذیر `aria-label` را با ارقام
   لاتین (`1405/10/10`) می‌ساختند در حالی که متن روی صفحه با ارقام فارسی
   (`۱۰`) نمایش داده می‌شد (نقض WCAG 2.5.3 / `label-content-name-mismatch`).
   `aria-label` اکنون با همان `number()` محلی‌سازی‌شده ساخته می‌شود
   (`۱۴۰۵/۱۰/۱۰`)؛ تست‌های `date-picker-keyboard.test.ts` و
   `date-picker-rtl.test.ts` انتظار ارقام فارسی و شمول متن مرئی در نام را دارند.
   در دموی کلینیک هم نام دسترس‌پذیر دکمه‌های روز تقویم با متن مرئی (شماره روز +
   تعداد نوبت) آغاز می‌شود و دکمهٔ زبان در هر دو دمو متن مرئی (`EN`/`فا`) را در
   `aria-label` خود دارد.
4. **پرچم‌ها در سطح ماژول ساخته می‌شوند**: در هر دو دمو همهٔ computedهای پرچم
   بلافاصله در سطح ماژول ساخته می‌شود. اگر computed پرچم برای اولین بار داخل اجرای
   effect ساخته شود، مالکش به همان اجرای effect گره می‌خورد و پس از رندر مجدد
   effect (تغییر زبان/تم) dispose می‌شود؛ در نتیجه `override` دیگر روی مقدار
   cached اثر ندارد (تست e2e خاموش‌کردن پرچم پس از تغییر زبان این را می‌گیرد).
5. **ثبت و گیت**: هر دو دمو در `demos/manifest.json` و `demos/index.html` ثبت
   شدند (۲۵ دمو / ۲۳ زیر `demos/`)، شمارش‌های `scripts/test/demos-manifest.test.mjs`
   به‌روز شد، importmap سورس با `node scripts/build-demos.mjs --sync-importmaps`
   همگام شد و `/demos/clinic/index.html` و `/demos/warehouse/index.html` به
   `PAGES` در `e2e/axe.spec.ts` و ردیف‌های `e2e/SCENARIOS.md` اضافه شدند.
6. **تست‌ها**: `scripts/test/clinic-demo.test.mjs` (۱۴ تست) و
   `scripts/test/warehouse-demo.test.mjs` (۱۰ تست) منطق خالص را می‌آزمایند؛
   `e2e/clinic.spec.ts` (۵ تست) و `e2e/warehouse.spec.ts` (۵ تست) جریان‌های
   مرورگر را با `pageErrors == []` پوشش می‌دهند. هیچ تستی skip/ضعیف/حذف نشد.
7. **محدودهٔ انتشار**: مثل دموهای قبلی، هیچ publish واقعی npm انجام نشد؛
   انتشار (#66/#180) و هر دسترسی/رمز جدید فقط با مالک است.

## پیامدها

- پکیج‌های `jalali`/`ui/date-picker`/`form`/`actions`/`feature-flags`/
  `analytics`/`head`/`storage`/`data-table` اکنون نمونهٔ اجرایی کامل و قابل‌تست
  در مرورگر دارند و رگرسیون آن‌ها در CI (e2e + axe + smoke دموها) دیده می‌شود.
- دیتاست انبار قطعی و درون‌حافظه‌ای است؛ ذخیره‌سازی پایدار فقط وضعیت جدول و
  رضایت تحلیل را در `localStorage` نگه می‌دارد و هیچ داده‌ای به سرور نمی‌رود.
- منطق خالص هر دو دمو جدا از DOM است تا تغییرات آیندهٔ UI بدون شکستن سیاست
  نوبت‌دهی/فیلتر/خروجی تست شوند.
