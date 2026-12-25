# DEC-060: ممیزی a11y بین‌المللی کامپوننت‌ها و برچسب‌های قابل‌بومی‌سازی

- **وضعیت:** پذیرفته‌شده
- **تاریخ:** ۲۰۲۶-۱۲-۲۵
- **مرتبط:** #98، #181، DEC-057، DEC-058، DEC-059

## زمینه

در ممیزی دسترس‌پذیری بین‌المللی کامپوننت‌ها چند نام دسترس‌پذیر و رشتهٔ ثابت
پیدا شد که مصرف‌کننده راهی برای بومی‌سازی آن‌ها نداشت یا نام دسترس‌پذیر با
متن مرئی هم‌خوان نبود (WCAG 2.2 AA 2.5.3 label-in-name):

1. `@zenith/notifications` دکمهٔ بستن toast همیشه `aria-label="بستن اعلان"` داشت.
2. `@zenith/crud` همهٔ رشته‌های ثابت chrome (جستجو، «همه»، ستون عملیات، حالت
   خالی، قبلی/بعدی، صفحه‌ی X از Y، نمایش X-Y از Z) فارسی هاردکد بودند.
3. `zen-theme-toggle` همیشه `aria-label` پیش‌فرض «تغییر تم» را می‌گذاشت و
   برچسب نویسنده (`aria-label`/`aria-labelledby`) یا متن مرئی را بازنویسی
   می‌کرد.
4. `zen-chart` فقط `zen-chart-aria-label` را می‌خواند و `aria-label` استاندارد
   HTML نادیده گرفته می‌شد و در نبود آن `'Chart'` انگلیسی می‌آمد.
5. `schemaToHtml` در `@zenith/form` نام دسترس‌پذیر دکمهٔ submit را
   `Submit form: <label>` می‌ساخت که هم پیشوند انگلیسی داشت و هم با متن مرئی
   بومی‌شده یکسان نبود.
6. `zen-date-picker` برچسب دکمه‌های ماه قبل/بعد را فقط بر اساس locale فارسی/غیرفارسی
   انتخاب می‌کرد و امکان بومی‌سازی دلخواه (مثلاً fr) نداشت.

## گزینه‌ها

1. **رها کردن / فقط مستندسازی** — رد شد: نقض label-in-name و رشته‌های ثابت
   در خود کامپوننت‌ها باقی می‌ماند و هر مصرف‌کننده باید دور بزند.
2. **حذف `aria-label` و تکیه بر متن مرئی** — رد شد: در چند مورد متن مرئی
   نماد/خلاصه است (`×`، `‹`/`›`) و نیاز به نام دسترس‌پذیر صریح دارد و
   linter قالب نیز نام دکمه را می‌خواهد.
3. **گزینه‌های برچسب اختیاری با پیش‌فرض سازگار + گارد نام نویسنده + حذف
   پیشوند انگلیسی** — انتخاب شد: API سازگار (همهٔ گزینه‌ها اختیاری‌اند)،
   پیش‌فرض‌های فعلی حفظ می‌شوند، و مصرف‌کننده می‌تواند هر رشته را بومی‌سازی
   کند.

## تصمیم و دلیل

1. **اعلان‌ها**: `dismissLabel?: string` به `NotifyOptions` و `Notification`
   اضافه شد و در `notify()` عبور می‌کند؛ `renderAccessibleToast` آن را روی
   `aria-label` دکمهٔ بستن می‌گذارد و پیش‌فرض `'بستن اعلان'` حفظ شد.
2. **CRUD**: رابط `CrudLabels` و فیلد `labels?: Partial<CrudLabels>` در
   `CrudEngineConfig` اضافه شد (searchPlaceholder، searchLabel، allOption،
   actionsColumn، empty، previous، next، pageLabel، countLabel). همهٔ مقادیر
   با `escapeHtml`/`escapeAttr` درج می‌شوند و الگوهای `pageLabel`
   (`{page}`/`{totalPages}`) و `countLabel` (`{start}`/`{end}`/`{total}`) به
   اسپن‌های `zen-text` واکنشی تبدیل می‌شوند؛ پیش‌فرض‌ها همان رشته‌های فارسی
   قبلی‌اند.
3. **toggle تم**: `processThemeToggle` فقط وقتی `aria-label` پیش‌فرض
   `'تغییر تم'` را می‌گذارد که عنصر نه `aria-label`، نه `aria-labelledby` و نه
   متن مرئی داشته باشد.
4. **نمودارها**: در `processChart` ترتیب خواندن عنوان
   `zen-chart-aria-label` سپس `aria-label` استاندارد و در نهایت `'Chart'` است.
5. **فرم**: `schemaToHtml` همان مقدار مرئی `submitLabel` (یا `'Submit'`) را
   با escape در `aria-label` می‌گذارد؛ پیشوند `Submit form: ` حذف شد.
6. **date-picker**: `previousMonthLabel`/`nextMonthLabel` به `DatePickerConfig`،
   schema، `readDateOptions` (attributeهای `previous-month-label`/
   `next-month-label`)، `OBSERVED`، `DATE_PICKER_META.attributes` و نقشهٔ
   option→attribute اضافه شد و در رندر با همان پیش‌فرض فارسی/انگلیسی به‌کار
   می‌رود.

تست‌ها: تست `dismissLabel` در `notifications.test.ts`، `schema-html.test.ts`
جدید، تست‌های گارد برچسب در `theme.test.ts`، fallback برچسب در `charts.test.ts`،
گزینه‌های ناوبری در `date-picker-contract.test.ts` و `labels.test.ts` جدید
برای CRUD (شامل الگوهای واکنشی و escape). هیچ تستی skip/ضعیف/حذف نشد.

## پیامدها

- مصرف‌کننده‌ها می‌توانند نام‌های دسترس‌پذیر و رشته‌های ثابت این شش کامپوننت
  را بدون تغییر رفتار پیش‌فرض بومی‌سازی کنند.
- نام دسترس‌پذیر دکمهٔ submit فرم و دکمه‌های بستن/ناوبری با متن مرئی هم‌خوان
  است و نقض label-in-name برطرف شده است.
- سطح API عمومی با فیلدها/گزینه‌های اختیاری جدید گسترش یافت (بدون breaking
  change) و گزارش‌ها/اسناد API بازتولید شدند.
