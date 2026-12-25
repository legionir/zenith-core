# DEC-061: پوشش کامل axe دموها، سخت‌ترسازی closure importmap و راهنمای «اول build کن»

- **وضعیت:** پذیرفته‌شده
- **تاریخ:** ۲۰۲۶-۱۲-۲۵
- **مرتبط:** #99، #114، #33، #98، DEC-056، DEC-060

## زمینه

سه شکاف DX/کیفیت در ابزار دموها و e2e باقی مانده بود:

1. **گیت axe فقط ۱۰ صفحه از ۲۶ صفحهٔ دمو را می‌پوشاند.** `PAGES` در
   `e2e/axe.spec.ts` فهرست دستی و ناقصی بود؛ ۱۶ دمو (state، expressions،
   runtime، scheduler، events، router، security، i18n، form-v2، store، auth،
   permission، resource، error-boundary، suspense، integration) هرگز در گیت
   خودکار axe نبودند و در واقع ۱۲ صفحه نقض `serious`/`critical` واقعی داشتند
   (کنتراست `--text-muted` روی پس‌زمینهٔ تیره، رنگ دکمه‌های accent/primary و
   badge، نبود `label` برای ورودی‌های `zen-model`، و ناحیهٔ اسکرول‌شوندهٔ بدون
   فوکوس کیبورد). هیچ تستی هم هم‌گامی `PAGES` با `demos/manifest.json` را
   تضمین نمی‌کرد.
2. **closure importmap در برابر صفحات بدون importmap و attributeهای اضافه
   بی‌صدا بود.** `checkSourceImportClosure` هر صفحه‌ای بدون importmap را
   `continue` می‌کرد (حتی اگر `<script type="module">` با bare specifier
   `@zenith/*` داشت)؛ `checkImportClosure` در مرحلهٔ stage فقط module scriptهای
   inline را صف می‌کرد و `<script type="module" src="…">` را دنبال نمی‌کرد؛
   `completeImportMap`/`syncSourceImportMaps`/`stageDemos` فقط امضای دقیق
   `<script type="importmap">` را می‌شناختند و با attribute اضافه یا ترتیب
   متفاوت نقشه را ناقص/بی‌اثر می‌گذاشتند.
3. **راهنمای محلی دموها/e2e «اول build کن» نداشت.** سرو مستقیم ریشه یا اجرای
   Playwright پیش از `npm run build` به ۴۰۴ روی `/packages/*/dist/...` و صفحهٔ
   خالی منجر می‌شد؛ README هم شمارش کهنهٔ «۲۰ دموی تک‌پکیجی» داشت.

## گزینه‌ها

1. **افزودن تدریجی چند صفحه به `PAGES` و پذیرفتن allowlist برای نقض‌ها** — رد
   شد: گیت را پوچ‌تر می‌کند و نقض‌های واقعی WCAG (کنتراست/برچسب/فوکوس) پنهان
   می‌مانند.
2. **فقط سخت‌ترکردن audit بدون کامل‌کردن گیت مرورگر** — رد شد: نقض‌های واقعی
   رندر و axe فقط در مرورگر دیده می‌شوند و pages جامانده بدون پوشش می‌مانند.
3. **پوشش کامل axe برای همهٔ ۲۵ ورودی manifest + فهرست، رفع نقض‌ها، هم‌گامی
   مستندات/تست نگهبان، سخت‌ترکردن closure و افزودن راهنمای build** — انتخاب
   شد: گیت واقعی بدون استثنا، تست نگهبان مانع پسرفت فهرست، و audit/سرو مستقیم
   در برابر همان کلاس خطاها مقاوم می‌شود.

## تصمیم و دلیل

1. **axe روی همهٔ دموها**: `PAGES` در `e2e/axe.spec.ts` شامل `/demos/index.html`،
   هر ۲۵ مسیر `demos/manifest.json` (۲۳ زیر `demos/` + `ecommerce-demo` +
   `dashboard`) و `/e2e/fixture.html` شد (۲۷ صفحه؛ هر کدام با حداقل المان
   رندرشده برای جلوگیری از عبور پوچ). `A11Y_ALLOWLIST` همچنان خالی است.
2. **رفع نقض‌های واقعی**: `--text-muted` در صفحات متأثر از `#64748b` به
   `#94a3b8` تغییر کرد؛ رنگ دکمه‌های accent/primary و badgeها در
   `form-v2`/`suspense`/`permission` به `#4338ca`/`#4f46e5`/`#c7d2fe` با کنتراست
   ≥۴.۵:۱ رسید؛ ورودی‌های `zen-model` دموی state `id`/`label for` گرفتند؛
   `.log` دموی security `tabindex="0" role="region" aria-label` گرفت.
3. **هم‌گامی مستندات و تست نگهبان**: `e2e/SCENARIOS.md` ردیف گیت axe و بخش
   «اول build کن» گرفت، `docs/A11Y-AUDIT.md` پوشش ۲۷ صفحه و جزئیات رفع نقض را
   ثبت کرد، و تست جدید در `scripts/test/e2e-scenarios.test.mjs` فهرست `PAGES` را
   با manifest، دیسک و `e2e/axe.spec.ts` در `SCENARIOS.md` هم‌گام می‌کند.
4. **سخت‌ترکردن importmap closure**: `checkSourceImportClosure` دیگر صفحات دارای
   module script بدون importmap را skip نمی‌کند و bare specifierها را با
   `imports = {}` گزارش می‌دهد؛ `checkImportClosure` هم scriptهای inline و هم
   `<script type="module" src="…">` خارجی را صف می‌کند و صفحات بدون importmap
   دارای module script را بررسی می‌کند؛ regex مشترک `IMPORTMAP_SCRIPT_RE` /
   `IMPORTMAP_TAG_RE` در `completeImportMap`، `syncSourceImportMaps`،
   `checkSourceImportClosure`، `checkImportClosure` و `stageDemos` هر attribute
   اضافه/ترتیب متفاوت `type="importmap"` را می‌پذیرد. تست‌های fixture در
   `scripts/test/demos-manifest.test.mjs` این چهار رفتار را پوشش می‌دهند.
5. **راهنمای build**: بخش کوتاه «اول build کن» به `README.md` (همراه اصلاح
   شمارش به ۲۳ دموی زیر `demos/`)، `docs/GETTING-STARTED.md` و `e2e/SCENARIOS.md`
   اضافه شد: اول `npm run build`، سپس `node scripts/e2e-server.mjs` و بازکردن
   `/demos/index.html`؛ همچنین `npm run build:demos`/`npm run demos:smoke` و
   `npx playwright test e2e/axe.spec.ts --project=chromium` با پیش‌نیاز build.

هیچ تستی skip/ضعیف/حذف نشد و هیچ publish واقعی npm انجام نشد (#66/#180 همچنان
منتظر مالک است).

## پیامدها

- هر دموی جدید در manifest بدون افزودن به `PAGES` تست نگهبان را می‌شکند؛ گیت
  axe روی همهٔ ۲۵ دمو + فهرست + fixture در مرورگر اجرا می‌شود.
- صفحات سورس/استیج بدون importmap یا با attributeهای غیراستاندارد دیگر بی‌صدا
  از closure رد نمی‌شوند و bare specifierهای بی‌نگاشت پیش از اجرای مرورگر گزارش
  می‌شوند.
- مشارکت‌کننده/کاربر تازه‌وارد پیش از سرو مستقیم یا Playwright می‌داند اول
  `npm run build` لازم است؛ خطای «missing … built artifact(s)» با راهنما
  هم‌خوان است.
- پوشش axe مستندات و تست نگهبان دارد و گزارش `playwright-report` در CI همان
  گیت قبلی را با دامنهٔ کامل منتشر می‌کند.
