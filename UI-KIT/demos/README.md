# پروژه‌های نمونهٔ Zenith UI Kit

سه اپلیکیشن کامل و قابل استفاده که فقط با **Web Components خود Zenith UI Kit**، واکنش‌پذیری `zenith/core/zen-signals` و یک **REST API شبیه‌سازی‌شدهٔ درون‌مرورگری با `@zenith/mock`** ساخته شده‌اند. هیچ بک‌اند یا اینترنت لازم نیست؛ همهٔ داده‌ها در حافظهٔ مرورگر ذخیره و قوانین کاری سمت «سرور» (mock handlers) اعمال می‌شوند.

| پروژه | مسیر | موضوع |
| --- | --- | --- |
| سامانهٔ پذیرش و نوبت‌دهی کلینیک | [`clinic-desk/`](./clinic-desk) | نوبت‌دهی، فیلتر وضعیت/پزشک/امروز، لغو و حذف نوبت |
| انبار و کنترل موجودی | [`inventory-board/`](./inventory-board) | کالاها، هشدار کم‌موجودی، کاردکس و برچسب QR |
| میز پشتیبانی و تیکت‌ها | [`tickets-desk/`](./tickets-desk) | ثبت تیکت، تخصیص کارشناس، پاسخ‌گویی و گردش وضعیت |

## اجرا

```bash
cd UI-KIT
npm install                 # یک‌بار
npm run demos:build         # باندل هر دمو با esbuild + کامپایل مشترک Tailwind
npm run demos:serve         # سرور استاتیک روی http://localhost:4320
```

سپس در مرورگر باز کنید:

- <http://localhost:4320/> — فهرست پروژه‌ها
- <http://localhost:4320/clinic-desk/>
- <http://localhost:4320/inventory-board/>
- <http://localhost:4320/tickets-desk/>

> خروجی بیلد در `demos/<name>/dist/` (فایل‌های `app.js` و `app.css`) ساخته می‌شود و در git نگهداری نمی‌شود؛ قبل از اجرا یک‌بار `npm run demos:build` را بزنید. بیلد به باندل‌های ساخته‌شدهٔ `../packages/*/dist` (zenith-core) وابسته است.

## بررسی خودکار

```bash
# سرور دموها باید در حال اجرا باشد
node scripts/verify-demos.mjs            # http://localhost:4320 به‌صورت پیش‌فرض
node scripts/verify-demos.mjs http://localhost:4320
```

اسکریپت با Playwright هر سه پروژه را باز می‌کند و ۷۴ بررسی انجام می‌دهد: کارت‌های آمار، جدول و صفحه‌بندی، فیلترها، دیالوگ‌ها، خطاهای اعتبارسنجی سمت سرور (۴۰۹/۴۲۲)، توست‌ها، تایم‌لاین، عدم سرریز افقی در موبایل (۳۷۵px) و نبود خطای کنسول/صفحه. اسکرین‌شات‌ها در `audit-reports/demo-*.png` ذخیره می‌شوند.

## ساختار مشترک

- `shared/zenith-client.ts` — نقطهٔ ورود به UI Kit (`registerComponents`، `ToastManager`، `UIManager`، `JalaliDate`، `ZenNumberFormat`، سیگنال‌ها). `@angular/core` از طریق `shared/angular-core-shim.ts` به یک `signal` سبک نگاشت می‌شود تا `ZenI18n.localeSignal` بدون Angular کار کند.
- `shared/dom.js` — کمک‌تابع‌های کوچک DOM و `fetch` (`api`, `esc`, `faNumber`, `isoDate`, `debounce`).
- `shared/demo.css` — استایل مشترک RTL/تیره با Tailwind v4 (توکن‌های طراحی UI Kit) و کلاس‌های `.demo-*`.
- `scripts/build-demos.mjs` / `scripts/serve-demos.mjs` — باندل و سرور استاتیک دموها.

## پروژه‌ها

### ۱) clinic-desk — پذیرش و نوبت‌دهی کلینیک

- **ویژگی‌ها:** ۴ کارت آمار، جدول نوبت‌ها با صفحه‌بندی/جست‌وجو/مرتب‌سازی، فیلتر وضعیت (چیپ)، فیلتر پزشک و کلید «فقط امروز»، ثبت نوبت با دیالوگ، لغو و حذف نوبت با تأیید.
- **قوانین mock API:** نام بیمار ≥ ۳ نویسه، موبایل `^09\d{9}$` (ارقام فارسی هم پذیرفته و به لاتین تبدیل می‌شود)، پزشک/تاریخ/ساعت معتبر از `TIME_SLOTS`، نوبت تکراری پزشک+تاریخ+ساعت → `409`، نوبت لغوشده قفل است (`409`)، حذف فقط برای نوبت‌های لغوشده (`409` برای سایر وضعیت‌ها).
- **کامپوننت‌ها:** `zen-data-table`, `zen-stat-card`, `zen-badge`, `zen-dialog`, `zen-input`, `zen-smart-select`, `zen-date-picker`, `zen-button`, `zen-toast`, `UIManager.confirm`.
- **فایل‌ها:** `clinic-desk/index.html`, `clinic-desk/src/mock-api.js`, `clinic-desk/src/main.js`.

### ۲) inventory-board — انبار و کنترل موجودی

- **ویژگی‌ها:** ۴ کارت آمار (تعداد کالا، ارزش انبار، کم‌موجودی، ناموجود)، جدول کالاها، فیلتر وضعیت موجودی (موجود/کم‌موجودی/ناموجود) و دسته‌بندی، ثبت/ویرایش/حذف کالا، دیالوگ «کارت کالا و گردش موجودی» شامل برچسب QR، فرم ثبت گردش (ورود/خروج) و کاردکس با `zen-timeline`.
- **قوانین mock API:** SKU یکتا با الگوی `^[A-Z0-9-]{4,16}$` (تبدیل به حروف بزرگ)، موجودی هرگز منفی نمی‌شود (خروج بیشتر از موجودی → `409`)، هر تغییر به‌صورت گردش با `balanceAfter` ثبت می‌شود، وضعیت کالا از موجودی محاسبه می‌شود (`out` / `low` / `ok`)، در ویرایش کالا تغییر SKU و موجودی مجاز نیست.
- **کامپوننت‌ها:** `zen-data-table`, `zen-stat-card`, `zen-badge`, `zen-dialog`, `zen-input`, `zen-smart-select`, `zen-qr-code`, `zen-timeline`/`zen-timeline-item`, `zen-button`, `zen-toast`, `UIManager.confirm`.
- **فایل‌ها:** `inventory-board/index.html`, `inventory-board/src/mock-api.js`, `inventory-board/src/main.js`.

### ۳) tickets-desk — میز پشتیبانی و تیکت‌ها

- **ویژگی‌ها:** ۴ کارت آمار (باز، در حال بررسی، حل‌شده، بدون کارشناس)، جدول تیکت‌ها، فیلتر وضعیت و اولویت، ثبت تیکت جدید با اعتبارسنجی، دیالوگ جزئیات شامل مشخصات، تاریخچهٔ مکاتبات (`zen-timeline`)، تغییر وضعیت/اولویت/کارشناس و ارسال پاسخ. حذف فقط برای تیکت‌های بسته‌شده نمایش داده می‌شود.
- **قوانین mock API:** `in_progress` بدون کارشناس → `422`، تیکت بسته‌شده فقط‌خواندنی است (ویرایش/پاسخ → `409`)، حذف فقط برای تیکت بسته‌شده (`409` برای بقیه)، پاسخ کارشناس روی تیکت `open`/`resolved` وضعیت را به `in_progress` می‌برد و نویسنده را به‌عنوان کارشناس مسئول ثبت می‌کند.
- **کامپوننت‌ها:** `zen-data-table`, `zen-stat-card`, `zen-badge`, `zen-dialog`, `zen-input`, `zen-smart-select`, `zen-timeline`/`zen-timeline-item`, `zen-button`, `zen-toast`, `UIManager.confirm`.
- **فایل‌ها:** `tickets-desk/index.html`, `tickets-desk/src/mock-api.js`, `tickets-desk/src/main.js`.

## نکات پیاده‌سازی

- تاریخ‌ها و اعداد با `JalaliDate` و `ZenNumberFormat.toFarsiDigits` به شمسی/فارسی نمایش داده می‌شوند؛ ورودی‌های عددی با `toLatinDigits` به عدد لاتین تبدیل می‌شوند.
- دیالوگ‌های فرم به‌دلیل عرض محدود `zen-dialog` تک‌ستونه‌اند (`.demo-form-grid--single`) و انتخابگرهای نوار ابزار فشرده (`.demo-field--inline`).
- `zen-timeline-item` ستون زمان باریکی دارد؛ در تایم‌لاین‌ها فقط تاریخ جلالی در `time` قرار می‌گیرد و ساعت در `description` می‌آید.
- `zen-smart-select` برای انتخاب گزینه‌ها از `.options = [{ value, label, description? }]` استفاده می‌کند.
