# DEC-056: کامل‌کردن importmap صفحات سورس دموها و گیت closure روی سورس

- **وضعیت:** پذیرفته‌شده
- **تاریخ:** ۲۰۲۶-۱۲-۲۴
- **مرتبط:** #114، #33، DEC-055

## زمینه

صفحات دموها (`demos/*`، `dashboard`، `ecommerce-demo`) importmap دست‌نویس و
ناقصی داشتند. `scripts/build-demos.mjs` فقط هنگام `--stage` نقشهٔ کامل
`workspaceImportMap` را ادغام می‌کرد؛ خروجی stage سالم بود، اما سرو مستقیم
ریشهٔ مخزن (مثل سرور محلی `http://127.0.0.1:8089/demos/integration/index.html`)
با خطای مرورگر روبه‌رو می‌شد:

`The specifier "@zenith/state/internal" was a bare specifier, but was not remapped to anything.`

فایل‌های `dist` پکیج‌ها به‌طور گذرا زیرمسیرهای داخلی (`@zenith/state/internal`،
`@zenith/errors/internal`، `@zenith/ui/date-picker`، `@zenith/schema/attr` و …)
را import می‌کنند؛ اگر صفحه آن‌ها را در importmap خودش نداشته باشد، کل گراف ماژول
در زمان link شکست می‌خورد و صفحه بی‌جان می‌ماند. audit سورس هم این closure را
بررسی نمی‌کرد و فقط وابستگی‌های مستقیم importmap را می‌دید.

## گزینه‌ها

1. **افزودن دستی فقط کلیدهای گزارش‌شده به integration** — رد شد: ۱۹ صفحه از ۳۸
   صفحه همین نقص را داشتند و با افزوده‌شدن هر زیرمسیر جدید در پکیج‌ها دوباره
   تکرار می‌شد.
2. **اجبار به استفاده همیشگی از خروجی stage** — رد شد: توسعه/آزمون محلی و
   ابزارهای موجود مسیر سورس را مستقیم سرو می‌کنند؛ ضمناً behavior دو مسیر باید
   یکی باشد.
3. **همگام‌سازی importmap سورس با نقشهٔ کامل workspace + گیت closure روی سورس**
   (انتخاب‌شده): همان منبع حقیقتِ stage روی سورس هم اعمال می‌شود و هر انحراف
   آینده در audit/تست قرمز می‌شود.

## تصمیم و دلیل

1. `syncSourceImportMaps(rootDir)` در `scripts/build-demos.mjs` با استفاده از
   `workspaceImportMap` و `completeImportMap`، importmap همهٔ صفحات HTML سه ریشهٔ
   دمو را با نقشهٔ کامل ادغام می‌کند (ورودی‌های خود صفحه اولویت دارند)؛ CLI با
   `node scripts/build-demos.mjs --sync-importmaps` آن را اجرا و سپس audit می‌کند.
   ۲۳ صفحهٔ نیازمند اصلاح همگام شدند (شامل `demos/integration/index.html`،
   `demos/helpdesk/index.html`، `dashboard/index.html` و `ecommerce-demo/index.html`).
2. `checkSourceImportClosure(rootDir)` به audit سورس اضافه شد: از همهٔ
   `<script type="module">`های inline و فایل‌های module خارجی هر صفحه شروع می‌کند،
   importmap خود صفحه را resolve می‌کند و گراف `dist` را گذرا می‌پیماید؛ هر
   specifier بدون نگاشت با مسیر صفحه/فایل وارد‌کننده گزارش می‌شود.
3. تست‌های نگهبان در `scripts/test/demos-manifest.test.mjs`: closure سورس مخزن
   باید خالی باشد، و یک fixture موقت نشان می‌دهد نگاشت گمشده گزارش و با
   `completeImportMap` رفع می‌شود.
4. در همین بازبینی، footer کهنهٔ `demos/index.html` (`v7.0`) به نسخهٔ واقعی
   workspace (`v2.0.0-rc.1`) اصلاح شد و شمارش/پوشش دموها در `e2e/SCENARIOS.md`
   هم‌گام شد.
5. چون هر صفحه اکنون نقشهٔ کامل workspace را در importmap دارد، `stageDemos`
   دیگر همهٔ مقصدهای importmap را کپی نمی‌کند؛ فقط پکیج‌های قابل‌بارگذاری از
   گراف ماژول (`reachablePackageDirs`) stage می‌شوند تا ابزارهای Node-only مثل
   `cli`/`templates`/`unplugin-zenith` که رشته‌های root-absolute دارند وارد
   خروجی دمو نشوند.
6. دموی `demos/virtual-list/index.html` که پس از رفع importmap واقعاً اجرا
   می‌شود، دو ایراد axe داشت (کنتراست متن و ناحیهٔ اسکرول بدون دسترسی کیبورد)؛
   کنتراست `--text-muted`/متن قیمت اصلاح و هر دو لیست با `tabindex="0"` و
   `role="region"` قابل‌فوکوس/برچسب‌دار شدند.

## پیامدها

- سرو مستقیم ریشهٔ مخزن و خروجی stage هر دو یک گراف ماژول کامل و سالم دارند؛
  خطای bare specifier در هیچ‌یک از ۲۳ دمو/اپلیکیشن دموی موجود رخ نمی‌دهد.
- هر زیرمسیر جدید در `exports` یک پکیج که در `dist` استفاده شود، در صورت
  همگام‌نبودن importmap سورس، audit و تست را قرمز می‌کند.
- هیچ تستی skip/ضعیف/حذف نشد و هیچ publish واقعی npm انجام نشد (#66/#180 همچنان
  منتظر مالک است).
