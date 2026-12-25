# پنل انبار و لجستیک Zenith (دمو — DEC-057)

دموی پنل انبار با **جدول داده‌ای واقعی** (`@zenith/data-table`): جست‌وجوی
سراسری، فیلتر ستونی چنداپراتوری (`equals`/`greaterThan`/`lessThan`)، مرتب‌سازی
چندستونه (Shift/Ctrl + کلیک)، صفحه‌بندی، انتخاب چندگانهٔ صفحه، گروه‌بندی و
نمایش/پنهان‌کردن ستون‌ها، خروجی CSV با BOM و JSON، ذخیره/بازیابی/بازنشانی وضعیت
روی `@zenith/storage`، پرچم‌های ویژگی (`@zenith/feature-flags`)، ثبات اکشن‌ها
(`@zenith/actions`)، تحلیل رضایت‌محور (`@zenith/analytics`)، head، آیکون، اعلان،
a11y، تم و i18n فارسی/انگلیسی.

## اجرا

از ریشهٔ مخزن (پس از build پکیج‌ها):

    npx serve . -l 8089
    # سپس: http://127.0.0.1:8089/demos/warehouse/index.html

## چه چیزی واقعی است و چه چیزی نمایشی؟

- **جدول واقعی است** (`createDataTable` از `@zenith/data-table`): فیلترها،
  مرتب‌سازی، صفحه‌بندی، انتخاب، پنهان‌کردن ستون، `exportCsv`/`exportToJSON` و
  `getState`/`loadState` همه از موتور خود پکیج می‌آیند.
- **دیتاست مصنوعی است** (`src/logic.js`): ۲۴۰ ردیف قطعی با PRNG mulberry32
  (seed ثابت) از ۶ دسته و ۴ انبار؛ هیچ backend یا دادهٔ واقعی وجود ندارد. توابع
  `applyFilters`/`sortRows`/`paginate`/`toCsv`/`sanitizeState`/`compareValues`
  از زیرمسیر `@zenith/data-table/core` re-export می‌شوند (DEC-063) و همان
  پیاده‌سازی موتور جدول‌اند؛ در `scripts/test/warehouse-demo.test.mjs` تست
  می‌شوند (از جمله تست هویت re-export).
- **ذخیره‌سازی** فقط `localStorage` مرورگر است: «ذخیرهٔ وضعیت» خروجی
  `table.getState()` را نگه می‌دارد و «بازیابی» آن را با `sanitizeState` پاک‌سازی
  و روی جدول اعمال می‌کند؛ «بازنشانی» جدول را به حالت اول برمی‌گرداند بدون
  پاک‌کردن ذخیره‌سازی.
- **تحلیل نمونه است**: provider به‌نام `memory` رویدادها را فقط در آرایهٔ همان
  صفحه نگه می‌دارد و بدون رضایت چیزی ارسال نمی‌شود.
- **پرچم‌ها** رفتار را زنده عوض می‌کنند: عملیات گروهی (`warehouse.bulkActions`؛
  خاموش‌بودنش انتخاب را پاک و اکشن `inventory.selectPage` را با middleware مسدود
  می‌کند)، هشدار کم‌موجودی/ناموجودی (`warehouse.lowStockAlert`) و ردیف‌های فشرده
  (`warehouse.denseRows`).

## تست‌ها

- `scripts/test/warehouse-demo.test.mjs` — دیتاست قطعی، وضعیت موجودی، ارزش
  انبار، فیلتر/مرتب‌سازی/صفحه‌بندی، CSV و `sanitizeState`.
- `e2e/warehouse.spec.ts` — جریان‌های مرورگر (بارگذاری/صفحه‌بندی، جست‌وجو و
  فیلترها، مرتب‌سازی چندستونه، انتخاب/خروجی/ذخیره–بازیابی–بازنشانی، ستون‌ها،
  پرچم‌ها، رضایت و زبان).
- `e2e/axe.spec.ts` — `/demos/warehouse/index.html`.
