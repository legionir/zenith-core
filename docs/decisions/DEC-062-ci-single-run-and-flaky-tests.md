# DEC-062: یک‌بار اجرای CI روی هر commit (push فقط main/tags) و پایدارسازی تست‌های فلِیک

- **وضعیت:** پذیرفته‌شده
- **تاریخ:** ۲۰۲۶-۱۲-۲۵
- **مرتبط:** #79، #28، #33، #136، #172، #180، #66، DEC-004، DEC-050

## زمینه

دو مورد باقی‌ماندهٔ جدول DX در CI:

1. **ران تکراری CI**: `.github/workflows/main.yml` هم روی `push: branches: ['**']`
   و هم روی `pull_request` اجرا می‌شد؛ بنابراین هر push به شاخهٔ یک PR همان commit
   را دو بار با دو ران کامل (هر کدام ۲۳+ چک شامل ماتریس OS و مرورگرها) اجرا
   می‌کرد و صف CI و زمان انتظار و هزینه را دو برابر می‌کرد. در DEC-050 حتی
   اشاره شده بود که ران push همان branch و ران PR هم‌زمان می‌مانند.
2. **سه فلِیک شناخته‌شده در CI**:
   - `packages/cli/test/lifecycle.test.ts:43` روی `windows-latest`: `EBUSY:
     resource busy or locked, rmdir ...zenith-cli-*` در `afterEach` حتی با
     `rmSync(..., { maxRetries: 20, retryDelay: 250 })`؛ ویندوز/Defender گاهی
     قفل پوشهٔ موقت یک فرزند تازه‌کشته‌شده را بیش از ۵ ثانیه نگه می‌داشت.
   - `scripts/test/new-package.test.mjs:142` روی macOS: تایم‌اوت پیش‌فرض ۲۰
     ثانیه‌ای `testTimeout` برای تستی که در checkout سرد ۵ پکیج همسایه را
     build می‌کند و سپس scaffold/publint/peer-rule را می‌سنجد کافی نبود.
   - `e2e/events.spec.ts:113` روی Firefox: سه `dispatchEvent` جدا از طریق
     protocol Playwright گاهی در مجموع بیش از پنجرهٔ ۱۵۰ms طول می‌کشیدند و
     burst شکسته می‌شد (به جای ۱ فراخوانی فوری، دومی زودتر از موعد اجرا
     می‌شد).

## گزینه‌ها

1. **ادامهٔ ران دومرحله‌ای push+PR** — رد شد: هیچ چکی را تقویت نمی‌کند و فقط
   اجرای تکراری همان commit است؛ guardهای branch protection از ران PR ارضا
   می‌شوند و push به `main` پس از merge هنوز اجرا می‌شود.
2. **لغو ران‌های قدیمی PR برای صرفه‌جویی** — رد شد: DEC-050 عمداً
   `cancel-in-progress: false` را تثبیت کرده است (چک cancelled مرج را می‌بندد).
3. **تغییر trigger به `push: branches: ['main']` + `tags: ['v*']` + `pull_request`
   + `workflow_dispatch`، هم‌گام‌سازی مستندات/تست، و پایدارسازی هر سه تست بدون
   تضعیف assertion** — انتخاب شد: هر commit دقیقاً یک ران (روی PR یا main)
   دارد، branch protection دست‌نخورده می‌ماند، و فلِیک‌ها از ریشه (زمان‌بندی/
   قفل/بودجهٔ واقعی) درمان می‌شوند نه با skip یا حذف assertion.

## تصمیم و دلیل

1. **trigger ورک‌فلو**: `push` فقط `branches: ['main']` و `tags: ['v*']`؛
   `pull_request` و `workflow_dispatch` بدون تغییر. شاخه‌های feature از طریق
   PR تست می‌شوند و merge به main یک ران push دارد. `.github/CI.md`
   (جدول When it runs) و `docs/README.md` هم‌گام شدند. تست نگهبان در
   `scripts/test/rfc-decisions.test.mjs` (DEC-062) بلوک `on:` را می‌سنجد تا
   `branches: ['**']` برنگردد.
2. **پاک‌سازی مقاوم temp در CLI**: `removeDirectory` در `lifecycle.test.ts`
   برای کدهای `EBUSY`/`EPERM`/`ENOTEMPTY` تا ۴۰ بار با فاصلهٔ ۲۵۰ms تلاش
   می‌کند (حدود ۱۰ ثانیه) و پس از آن یک بار دیگر با retry داخلی Node تلاش
   می‌کند و در صورت شکست واقعی خطا را پرتاب می‌کند. `afterEach` async با
   `hookTimeout` صریح ۳۰ ثانیه است؛ هیچ assertion تستی تغییر نکرد.
3. **بودجهٔ تست scaffold**: تست `scaffolded L2 package builds...` در
   `scripts/test/new-package.test.mjs` تایم‌اوت صریح `90_000` ms گرفت (همان
   تست سنگین build ۵ peer + tsc + publint + peer-rule). `testTimeout` سراسری
   ۲۰ ثانیه دست‌نخورده ماند تا کندی واقعی تست‌های دیگر پنهان نشود.
4. **throttle در Firefox**: تست در `e2e/events.spec.ts` هر سه `pointerdown`
   را در یک `page.evaluate` هم‌زمان (در یک task جاوااسکریپت) dispatch می‌کند و
   بلافاصله تعداد ۱ را می‌سنجد، سپس با `expect.poll` (تایم‌اوت صریح ۳ ثانیه)
   رسیدن trailing call و تعداد ۲ را تأیید می‌کند. تأخیر protocol بین سه
   فراخوانی Playwright دیگر پنجرهٔ throttle را نمی‌شکند ولی خود رفتار trailing
   و drop-burst همچنان واقعاً تست می‌شود.
5. **ثبت**: `docs/decisions/DEC-062-ci-single-run-and-flaky-tests.md`،
   بازتولید ایندکس DEC (۶۲ تصمیم)، سقف ۶۱→۶۲ + تست محتوایی/نگهبان در
   `scripts/test/rfc-decisions.test.mjs` و بند `docs/progress/PROGRESS.md`.

هیچ تستی skip/ضعیف/حذف نشد و هیچ publish واقعی npm انجام نشد (#66/#180 همچنان
منتظر مالک است).

## پیامدها

- هر commit فقط یک ران CI دارد: push شاخهٔ feature دیگر ران جداگانه ندارد؛
  PR همان چک‌ها را اجرا می‌کند و `main` پس از merge هم ران push دارد. زمان
  صف/هزینهٔ CI تقریباً نصف می‌شود و ران push شاخهٔ PR دیگر در وضعیت pending
  نمی‌ماند.
- تست‌های `lifecycle` ویندوز، `new-package` macOS و `events` Firefox دیگر به
  فلِیک‌های شناخته‌شده نمی‌خورند و assertionها دقیقاً همان رفتار قبلی را
  می‌سنجند (پاک‌سازی خطای واقعی همچنان قرمز می‌شود).
- هر تغییر آیندهٔ trigger به `branches: ['**']` توسط تست نگهبان DEC-062
  شکسته می‌شود.
