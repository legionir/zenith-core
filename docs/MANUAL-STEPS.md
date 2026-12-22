# Manual Steps (needs-human)

Things the autonomous run could not or should not do itself. Each item lists
the exact manual action.

## کد release جدید؛ بخش بیرونی همچنان باز

گیت تگ همسان نسخه، منع bypass/dirty و متغیر token بلندمدت، client دقیق npm 11.21.1
و preflight API/pack/browser/audit نوشته شده؛ اجرا نشده است. این کد اثبات تنظیم
واقعی environment/reviewer، npm Trusted Publisher یا provenance بستهٔ منتشرشده
نیست. هیچ tag/publish یا تغییر دسترسی انجام نشده. شرح:
[دفتر code-first](progress/REMEDIATION-CODE-FIRST-2026-10-16.md).

## پیگیری زندهٔ remediation — ۲۰۲۶-۱۰-۱۶

«مسئول موردانتظار» در این جدول assignee یا تأیید دسترسی نیست؛ مالک مخزن `legionir`
باید فرد واقعی را تعیین کند. هیچ credential/کد 2FA در issue یا چت ارسال نشود.
هیچ تنظیم دسترسی/انتشار از طرف عامل تغییر داده نشده و npm publish واقعی انجام نشده است.

| issue | مسئول موردانتظار | اقدام و شاهد موردنیاز | وضعیت/آخرین بررسی |
|---|---|---|---|
| #77 | مالک npm؛ تعیین توسط مالک مخزن | تأیید scope نهایی، دو مالک واقعی و 2FA؛ 404 نام پکیج شاهد آزادبودن scope نیست | نیازمند انسان؛ ۲۰۲۶-۱۰-۱۶، بدون شاهد مالکیت |
| #107 | مالک مخزن | دو حساب واقعی، نقش/write/release access، اصلاح تیم‌های تأییدنشدهٔ CODEOWNERS؛ شاهد بدون اطلاعات حساس | نیازمند انسان؛ ۲۰۲۶-۱۰-۱۶، assignee تعیین نشده |
| #80 | ادمین مخزن | حفاظت `main` و محیط release، PR کنترل‌شدهٔ بدون review و با check قرمز باید قابل merge نباشد | نیازمند انسان؛ protection API=403، نه اثبات فعال/غیرفعال بودن |
| #61 | مسئول امنیت/ممیز مستقل؛ تعیین توسط مالک | انتخاب ممیز، دامنه و SHA تحویل، گزارش امضاشده و پیگیری یافته‌ها؛ بستهٔ داخلی گواهی ممیزی نیست | نیازمند انسان؛ گزارش مستقل دریافت نشده |
| #66 | مالک npm + ادمین GitHub | Trusted Publisher صحیح و محیط release دارای review؛ شاهد provenance فقط پس از انتشار مجاز توسط مالک | نیازمند انسان؛ workflow موجود، تنظیم واقعی تأییدنشده |
| #97 | مجری افزونه سپس مالک حساب فروشگاه | بسته‌بندی آماده است (zip کروم/فایرفاکس + vsix)؛ ثبت در Chrome Web Store / AMO نیازمند حساب است | ترکیبی؛ بسته‌بندی تأییدشده، ثبت انجام نشده |

تلاش ثبت درخواست در #77 با `Resource not accessible by integration` رد شد؛ **هیچ
کامنت یا برچسبی ثبت نشده است**. متن آمادهٔ #61/#66/#77/#80/#107 در
[OWNER-REQUESTS-2026-10-16.md](progress/OWNER-REQUESTS-2026-10-16.md) نگه‌داری می‌شود؛
مالک باید مجوز نوشتن issue در اتصال GitHub را اصلاح کند. پاسخ و شاهد بیرونی تا دریافت
واقعی، «تأییدشده» محسوب نمی‌شوند. نام‌های تیم در MAINTAINERS/CODEOWNERS
هنوز ادعای دسترسی معتبر نیستند. `NPM_TOKEN` راه‌حل پیشنهادی این remediation نیست؛
مسیر انتشار هدف OIDC است. نیاز تاریخی به توکن در گزارش‌های قدیمی وضعیت جاری نیست.

## #68 — LICENSE: مالک حقوقی

- [ ] تأیید مالک MIT با تیم حقوقی: فایل `LICENSE` با کپی‌رایت
      `2026 Zenith Team` ساخته شد. اگر شخص/شرکت حقیقی مالک است، نام و سال را
      در **ریشه و هر ۴۱ پکیج** (یا با ویرایش ریشه + اجرای
      `node scripts/sync-license.mjs`) اصلاح کنید.

## #59 — SECURITY.md: فعال‌سازی Private Vulnerability Reporting

- [ ] در GitHub: Settings → Code security and analysis →
      **Private vulnerability reporting** را enable کنید (این تنظیم فقط از UI
      قابل تغییر است؛ token موجود آن را تغییر نمی‌دهد). تا آن زمان، راه
      جایگزین (ایمیل) در SECURITY.md توضیح داده شده است.
- [ ] آدرس `security@zenith-framework.dev` در SECURITY.md یک placeholder
      مالک-محور است؛ آدرس واقعی تیم امنیتی را جایگزین کنید (تست
      `scripts/test/security.test.mjs` وجود `ZENITH-SEC` را بررسی می‌کند، نه
      آدرس را).

## Branch protection روی شاخهٔ اصلی main

- [ ] اگر لازم است: Settings → Branches → protection rule با الزام
      checks جدید روی `main` (lint/format/typecheck/unit/audit/deps/build/publint/size/e2e و Vite integration).
      AGENT-INSTRUCTIONS اجازه تغییر تنظیمات repo را به agent نداد.

## #77 — رزرو سازمان / Scope در npm (`@zenith`)

- [ ] بررسی زندهٔ `registry.npmjs.org` و اسکریپت `scripts/check-npm-scope.mjs` در [`docs/release/NPM-SCOPE-AUDIT.md`](release/NPM-SCOPE-AUDIT.md) مستند شد.
- [ ] مالک پروژه باید در [npmjs.com](https://www.npmjs.com) مالکیت سازمان `@zenith` را با حداقل دو مالک و 2FA اجباری تأیید/ثبت کند؛ در صورت عدم دسترسی به سازمان `@zenith`، با اجرای `node scripts/check-npm-scope.mjs` برنامهٔ مهاجرت به `@zenithjs` آماده است.

## #61 — ممیزی امنیتی مستقل (External Security Audit)

- [ ] بستهٔ کامل ممیزی امنیتی (دامنه، مدل تهدید، یافته‌های رفع‌شدهٔ `SEC-A1..A13` و دستورهای بازتولید) در [`docs/security/AUDIT-PACKAGE.md`](security/AUDIT-PACKAGE.md) و گیت خودکار `scripts/security-audit-check.mjs` آماده شد.
- [ ] تیم/ممیز امنیتی مستقل بیرونی را انتخاب کرده، بستهٔ `docs/security/AUDIT-PACKAGE.md` را در اختیارشان قرار دهید و پس از دریافت گزارش نهایی، لینک گواهی ممیزی را در همان فایل ثبت کنید.

## #65 — فعال‌سازی Secret Scanning و Push Protection در تنظیمات GitHub

- [ ] فایل‌های `.github/dependabot.yml`، `.gitleaks.toml`، اسکریپت `scripts/secret-scan.mjs` و گام‌های CI (`npm audit` + `gitleaks/gitleaks-action@v2`) اضافه شدند.
- [ ] در GitHub: Settings → Code security and analysis → **Secret scanning** و **Push protection** را روی مخزن فعال کنید.

## #66 — پیکربندی Trusted Publishing (OIDC) در npm و محیط `release` در GitHub

- [ ] ورک‌فلوی `.github/workflows/release.yml` با `id-token: write`، `environment: release` و پرچم `--provenance` ساخته شد.
- [ ] در GitHub: Settings → Environments → یک محیط به نام **`release`** با Required reviewers (حداقل یک نگه‌دارنده از `MAINTAINERS.md`) بسازید و هرگونه Secret قدیمی `NPM_TOKEN` را حذف کنید.
- [ ] در npmjs.com: در تنظیمات پکیج‌های `@zenith/*` و `zenith`، گزینهٔ **Trusted Publisher** را به مخزن `legionir/zenith-core` و فایل ورک‌فلوی `release.yml` (محیط `release`) متصل کنید. (نام قدیمی `zenith-v1.4.0` فقط redirect است؛ OIDC و provenance با نام فعلی مخزن تطبیق داده می‌شوند و متادیتای `repository`/`homepage`/`bugs` همهٔ ۶۴ پکیج در همین نشست به `zenith-core` به‌روز شد.)

## #97 — بسته‌بندی و انتشار افزونه‌ها (Chrome Web Store / AMO / VS Code Marketplace)

- [x] بسته‌بندی خودکار: `node scripts/build-tools.mjs --only=devtools-extension --package`
  → `artifacts/tools/zenith-devtools-chrome-<v>.zip` و `...-firefox-<v>.zip`
  (مانیفست فایرفاکس با `background.scripts` و `browser_specific_settings.gecko` تولید می‌شود).
- [x] بسته‌بندی VS Code: `node scripts/build-tools.mjs --only=vscode-extension --package`
  → `artifacts/tools/zenith-vscode-<v>.vsix`. پیش‌شرط vsce: `@types/vscode` نباید از
  `engines.vscode` بالاتر باشد (گیت: `scripts/test/tools-build.test.mjs`).
- [ ] ثبت واقعی نیازمند حساب است: Chrome Web Store (۵ دلار) و AMO (حساب Mozilla) و
  VS Code Marketplace (publisher `legionir` یا سازمان). هیچ‌کدام از این‌ها در مخزن
  قابل اثبات نیست؛ لینک تأیید هر فروشگاه باید در issue ثبت شود.
- [ ] در AMO برای بارگذاری، `PRIVACY.md` را به‌عنوان سیاست حریم خصوصی معرفی کنید
  (همین فایل داخل بستهٔ افزونه هم هست).

## #80 — فعال‌سازی قوانین Branch Protection در تنظیمات GitHub

- [ ] فایل‌های `.github/CODEOWNERS`، `MAINTAINERS.md`، `CONTRIBUTING.md`، `CODE_OF_CONDUCT.md`، `GOVERNANCE.md` و `ROADMAP.md` ایجاد شدند.
- [ ] در GitHub: Settings → Branches → Branch protection rules روی شاخهٔ اصلی (`main`) گزینه‌های زیر را فعال کنید:
  - **Require a pull request before merging** + **Require review from Code Owners** (حداقل ۱ تأییدیه)
  - **Require status checks to pass before merging** (تمام چک‌های `.github/workflows/main.yml`)
  - **Require linear history** و مسدودسازی **Allow force pushes**
  - **Dismiss stale pull request approvals when new commits are pushed** — طبق `docs/CODE-REVIEW.md` §۳، تأییدیه پس از commit جدید باطل است.
  - **Require conversation resolution before merging** — هر یافتهٔ بازبینی (`🔴`/`🟡`) باید پاسخ/رفع داشته باشد.
  - **حداقل تأییدیه‌ها** طبق `docs/CODE-REVIEW.md` §۳: باگ/مستندات ۱، قابلیت جدید ۲، تغییر API عمومی ۲ + DEC، مسیر امنیتی ۱ Code Owner + ۱ تأیید تیم امنیت.
- [ ] برچسب‌های PR را در GitHub بسازید: `review:security`، `review:2`، `needs-changeset`، `hotfix`.
- [ ] **جایگزین خودکار گام‌های بالا** (idempotent، نیازمند `gh auth` با دسترسی admin):

  ```bash
  node scripts/apply-branch-protection.mjs           # فقط نمایش payload و چک‌های اجباری
  node scripts/apply-branch-protection.mjs --apply   # اعمال محافظت شاخه + ساخت برچسب‌ها
  ```

  فهرست چک‌های اجباری از `.github/workflows/main.yml` خوانده می‌شود؛ jobهای شرطی
  (مثل `release` که فقط روی tag اجرا می‌شود) خودکار کنار گذاشته می‌شوند تا merge
  قفل نشود. `contexts` از **نام چک**های گیت‌هاب ساخته می‌شود (نه کلید job در YAML)
  و ارجاع‌های `${{ matrix.x }}` از `strategy.matrix` بسط می‌یابند؛ در حالت
  `--apply` فهرست با check-runهای واقعی همان شاخه مقایسه می‌شود و اگر نامی
  هم‌خوان نباشد اعمال انجام نمی‌شود (فرستادن کلید job همهٔ PRها را برای همیشه قفل
  می‌کند). گیت این اسکریپت: `scripts/test/branch-protection.test.mjs`.



