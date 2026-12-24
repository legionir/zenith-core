# DEC-055: دموی واقعی «میز پشتیبانی» با API ماک `@zenith/mock` و بدون انتشار بستهٔ جدید

- **وضعیت:** پذیرفته‌شده
- **تاریخ:** ۲۰۲۶-۱۲-۲۴
- **مرتبط:** #114، #99، #79، #32، #66، #180، DEC-049، DEC-048

## زمینه

پس از رسیدن مخزن به `2.0.0-rc.1` و بسته‌شدن اپیک‌های تحویل‌شده، تنها کارهای باز
مخزن به مالک/بالادست گره خورده‌اند (DEC-049): انتشار واقعی npm (#66/#180)، انتشار
افزونه (#97) و ارتقای `linkedom` (#266). در این فاصله، دموهای `demos/*` و
`dashboard` هرکدام یک قابلیت را جدا نشان می‌دهند اما هیچ دمویی یک **جریان کاری
کامل** را با API ماک، احراز هویت/مجوز، جدول، لیست مجازی، فرم، نمودار، i18n/تقویم
جلالی و realtime کنار هم نشان نمی‌دهد؛ درخواست کاربر ساخت دموی واقعی «میز
پشتیبانی» با همین ترکیب بود.

محدودیت‌های ثابت مخزن: هر تغییر از مسیر PR روی `main`؛ هیچ تستی skip/ضعیف/حذف نشود؛
API ماک فقط در دموها استفاده شود و هیچ‌جا در محصول نیاید؛ هر publish واقعی npm و هر
دسترسی/رمز جدید فقط با مالک و از طریق `release.yml` است؛ دموهای HTML+JS با
importmap روی `/packages/<name>/dist/index.js` و `"build": "workspace"` باشند
(همان قرارداد `scripts/build-demos.mjs`، #114).

## گزینه‌ها

1. **گسترش یکی از دموهای موجود (مثلاً `dashboard`) با تیکت** — رد شد: دموی داشبورد
   برای RBAC کاربران و `users:*` ساخته شده؛ افزودن تیکتینگ آن را شلوغ و نقش‌هایش را
   مبهم می‌کند و ثبت/کشف آن در `demos/manifest.json` و `demos/index.html` را مخدوش
   می‌کند.
2. **بک‌اند واقعی (سرور Node/DB) برای دمو** — رد شد: دموها استاتیک و بدون سرور
   محصول اجرا می‌شوند (build/stage/smoke در #114)؛ بک‌اند واقعی یعنی وابستگی
   استقرار، رمز و سطح حملهٔ جدید، خارج از دامنهٔ مخزن.
3. **API ماک با `@zenith/mock` (REST + WS) به‌عنوان دموی مستقل `demos/helpdesk/`**
   (انتخاب‌شده): بستهٔ `@zenith/mock` از قبل وجود دارد و در تست‌ها/دموهای دیگر
   استفاده می‌شود؛ سرویس‌دهندهٔ REST و WebSocket آن در مرورگر همهٔ مسیرها را با
   401/403/409 واقعی پاسخ می‌دهد و دادهٔ seed قطعی دارد، بدون هیچ انتشار بستهٔ جدید
   یا سرویس بیرونی.

## تصمیم و دلیل

1. **دموی مستقل `demos/helpdesk/`** با همان قرارداد دموهای دیگر: `index.html` +
   `src/main.js` + `src/mock-api.js` و `"build": "workspace"`؛ ثبت در
   `demos/manifest.json` (اکنون ۲۳ دمو و ۲۱ دموی زیر `demos/`)، کارت در
   `demos/index.html` و به‌روزرسانی شمارش‌های `scripts/test/demos-manifest.test.mjs`.
   importmap فقط به `/packages/<name>/dist/...` اشاره می‌کند (۳۳ کلید، بستار گذرای
   همین دمو) و `node scripts/build-demos.mjs --stage` باید audit/stage/closure را
   سبز کند.
2. **API ماک دمو-فقط** در `src/mock-api.js` روی `createMockServer`/`rest`/`respond`/`ws`:
   - کاربران seed قطعی (مدیر و کارشناس) با توکن قطعی `token-<role>`؛ رمزهای ساده
     فقط نمایشی‌اند و توکن‌ها در حافظه (`tokenStorage: 'memory'`) نگه داشته می‌شوند.
   - نقش → مجوز: مدیر `tickets:read/create/reply/close/delete` و `stats:read`؛
     کارشناس بدون `tickets:close`/`tickets:delete`. UI فقط دکمه‌ها را پنهان می‌کند؛
     **مجوز واقعی سمت API روی هر درخواست با توکن و نقش دوباره بررسی می‌شود**
     (401 بدون توکن، 403 بدون مجوز، 409 برای پاسخ به تیکت بسته/بستن دوباره، 404
     برای شناسهٔ ناموجود) — همان سیاست `dashboard` (#113).
   - مسیرها: `POST /api/auth/login`، `POST /api/auth/logout`، `GET /api/auth/me`،
     `GET/POST /api/tickets`، `GET/DELETE /api/tickets/:id`،
     `POST /api/tickets/:id/replies`، `POST /api/tickets/:id/close`، `GET /api/stats`.
   - seed قطعی: ۱۴ تیکت (۱۰۰۱..۱۰۱۴)، ۸۰ پاسخ (تیکت ۱۰۰۷ با ۶۰ پاسخ برای آزمون
     لیست مجازی)، توزیع پایدار وضعیت/اولویت/دسته؛ `reset()` برای تست‌ها.
   - WebSocket `ws.link(/\/api\/ws$/)` با احراز هویت پیام اول (`{type:'auth', token}`)
     و پخش `ticket.created/replied/closed/deleted` با summary (بدون `body`/`replies`)
     و `actor` به اتصال‌های authenticated.
3. **UI روی بسته‌های Zenith**: روتر هش (`#/tickets`، `#/tickets/new`،
   `#/tickets/:id`، `#/reports`) با کلید view شامل locale تا سوییچ زبان بازنشانی
   شود؛ `createAuth` + `createPermissionManager`؛ `defineStore`؛ `createDataTable`
   (صفحه‌بندی ۵تایی، فیلتر ستون، جستجوی سراسری، مرتب‌سازی با `aria-sort`)؛
   `createVirtualList` برای پاسخ‌ها (جدیدترین‌اول)؛ `FormStore` برای فرم تیکت و
   پاسخ؛ `createSuspense` + `reportError/showFallback` در جزئیات؛ `createChart` با
   جدول a11y؛ `createI18n` (fa/en، شامل RTL/LTR) و `formatJalali`؛
   `createTheme` (تیره/روشن)؛ `createRealtime` + `@zenith/notifications` برای
   toast/وضعیت اتصال؛ `createLiveRegion`؛ و `applyStaticLabels` هنگام بوت و
   سوییچ زبان/تم.
4. **تست‌ها** (هیچ skip/حذفی):
   - `scripts/test/helpdesk-demo.test.mjs`: تست واحد سیاست خالص (نقش/مجوز، توکن،
     seed، اعتبارسنجی، آمار) و همهٔ مسیرها به‌صورت in-process با
     `server.handle(new Request(...))` + پخش WS با هدف سوکت جعلی (`installSockets`).
   - `e2e/helpdesk.spec.ts`: جریان‌های مرورگر واقعی — ورود و لیست/صفحه‌بندی/فیلتر/
     جستجو/مرتب‌سازی + realtime، «ساخت تیکت ← پاسخ ← بستن»، رندر لیست مجازی تیکت
     ۱۰۰۷، گزارش‌ها + نمودار + تم/زبان، گیتینگ کارشناس + 403/409 واقعی API، رمز
     غلط + 401، خروج.
   - `e2e/axe.spec.ts`: `/demos/helpdesk/index.html` با حداقل ۱۰ عنصر به `PAGES`
     افزوده شد تا گیت a11y (#99) صفحهٔ لاگین را هم بپوشاند.
5. **بدون انتشار بستهٔ جدید**: دمو فقط از بسته‌های workspace ساخته می‌شود؛ هیچ
   `npm publish` واقعی انجام نشد و هیچ تغییر نسخه/بستهٔ محصولی در این تصمیم نیست
   (#66/#180 همچنان منتظر تأیید و محیط `release` مالک است).

## پیامدها

- یک دموی کامل و قابل‌اجرا از هم‌کاری بسته‌های Zenith (state/store/auth/permission/
  router/data-table/virtual-list/form/suspense/error-boundary/charts/i18n/jalali/
  theme/realtime/notifications/a11y/mock) در اختیار است؛ نمونهٔ مرجع برای کاربرانی
  که می‌خواهند یک اپ چندصفحه‌ای واقعی با API ماک بسازند.
- `demos/manifest.json` و `demos/index.html` هم‌گام‌اند و `scripts/build-demos.mjs`
  (audit/stage/closure/smoke) این دمو را پوشش می‌دهد.
- `mock-api.js` صریحاً دمو-فقط است و هیچ پکیج محصولی آن را import نمی‌کند؛
  رمزها/توکن‌های ساده هرگز الگوی production نیستند.
- تست‌های واحد مسیرها و پخش WS را بدون مرورگر پوشش می‌دهند؛ e2e روی CI هر سه
  مرورگر (#32) را می‌آزماید (محلی فقط با Chrome بررسی شده است).
- سقف نگهبان شماره‌گذاری DEC در `scripts/test/rfc-decisions.test.mjs` از ۵۴ به ۵۵
  رسید و ایندکس `docs/decisions/README.md` بازتولید شد.
