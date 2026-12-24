# کارهای باقی‌مانده و سطح‌بندی پس از 2.0.0

این سند کوتاه، پس از بستن شاهددار اپیک‌های تحویل‌شده (DEC-049)، فقط **آنچه واقعاً باز است**
را با دلیل و شرط رفع ثبت می‌کند. ایشوهای باز پس از این چرخه: **#66، #97، #266** و
اپیک‌های وابسته‌شان **#179، #180، #181** — هیچ‌کدام کار کدِ درون‌مخزنیِ انجام‌نشده نیستند.

## ۱) دلیل باز بودن و شرط رفع

| # | چه چیزی لازم است تا بسته شود | دلیل بلاک | مالک رفع |
|---|---|---|---|
| **#66** | تأیید صریح مالک + اجرای `release.yml` در محیط `release` (reviewer: `legionir`) با Trusted Publisher/OIDC و `--provenance`؛ سپس dist-tag مشتق‌شده (`rc` برای `2.0.0-rc.1`، `latest` برای `2.0.0` — DEC-048) | انتشار npm برگشت‌ناپذیر است و به تأیید مالک و دسترسی npm گره خورده؛ هیچ publish واقعی انجام نشده | تنها مالک (`legionir`) |
| **#97** | انتشار `tools/devtools-extension` در فروشگاه‌های Chrome/Firefox پس از بازبینی حریم خصوصی/سیاست فروشگاه (سند `PRIVACY.md` و `SECURITY-FINDINGS.md` افزونه آماده است) | بازبینی بیرونی و حساب انتشاردهندهٔ فروشگاه‌ها؛ خارج از CI مخزن | مالک + بازبین فروشگاه |
| **#266** | انتشار نسخهٔ `linkedom` بالادست که `htmlparser2@>=12`/`domutils@>=4` را بالا بیاورد، سپس حذف ردیف‌های `domutils` از `scripts/audit-allowlist.json` | زنجیرهٔ dev-only `linkedom@0.18.15 → htmlparser2@10.1.0 → domutils@3.2.2`؛ `overrides` ممنوع است و Dependabot هم شکست خورد (نتیجهٔ زندهٔ رجیستری npm: بالادست هنوز رفع نشده) | بالادست (`linkedom`) — سقف allowlist: **۲۰۲۷-۰۱-۲۱** |

## ۲) اپیک‌های باز و معیار بستن‌شان

| اپیک | آیتم باز | معیار بستن |
|---|---|---|
| **#179** امنیت | #66 | تأیید و انجام انتشار با provenance/OIDC؛ همچنین هیچ یافتهٔ Critical/High باز نباشد |
| **#180** بسته‌بندی، انتشار و CI/CD | پذیرش | یک انتشار آزمایشی کامل از CI با provenance در محیط `release` سبز شود (پس از #66) |
| **#181** عملکرد/پایداری/a11y/i18n | #97 | انتشار افزونه در فروشگاه‌ها (#97) |

## ۳) سطح‌بندی

- **Tier 0 — پیش از 2.0.0 (گیت انتشار، خارج از مایلاِستون `post-2.0`)**: #66.
  با بسته‌شدنش #179 و #180 هم بسته می‌شوند.
- **Tier 1 — مایلاِستون `post-2.0`**: #97، #266 و اپیک #181. این‌ها بعد از 2.0.0 و
  مستقل از انتشار npm پیگیری می‌شوند (سقف زمانی سخت: ۲۰۲۷-۰۱-۲۱ برای #266).

## ۴) بدهی‌های فنی ثبت‌شده (اپیک باز ندارند)

- **دو گام TEMP در جاب «Declaration API contracts»**: `api:strict` و
  `check:positional-config:published` سبز هستند ولی `continue-on-error: true`؛
  اجباری‌کردن‌شان به‌عنوان بدهی ثبت شده (DEC-049).
- **۲۷ فایل `src` بالای ۴۰۰ خط** در پکیج‌های جدید (بزرگ‌ترین‌ها: `ui/date-picker.ts` ۱۰۵۳،
  `i18n/core.ts` ۸۰۴، `compiler/template-typecheck.ts` ۷۲۲)؛ پنج فایل نام‌بردهٔ #40
  (auth، runtime/index، crud-engine، walker، form) همه شکسته شده‌اند و #40 بسته است.
- **Community profile 85%**: تنها فیلد `issue_template` در API مقدار `null` دارد، در
  حالی که سه قالب در `.github/ISSUE_TEMPLATE/` هست (قالب‌های `#85`).
- **گیر زیرساختی نصب Playwright (۲۰۲۶-۱۲-۲۳)**: جاب `Browser e2e` در ران `main` (`23ae90f`)
  یک بار ~۴۰ دقیقه روی `npx playwright install --with-deps …` بی‌پاسخ ماند؛ سیاست مثل macOS:
  کنسل/rerun همان ران (attempt 2 سبز شد)، هرگز skip. اگر تکرار شد، `timeout-minutes` روی جاب
  یا کش مرورگرها بررسی شود.
- **صف macOS (DEC-051/DEC-052)**: جاب الزامی macOS روی pool مک arm64 (`macos-latest`) پس
  از ~۱۵ دقیقه صف بدون اجرای هیچ step با `cancelled` بسته می‌شد (annotation:
  «The job was not acquired by Runner of type hosted even after multiple attempts» +
  «capacity constraints … macOS arm64 runners»). طبق **DEC-052** لِگ macOS به pool اینتل
  (`macos-15-intel`) منتقل و context الزامی protection به `Unit tests (macos-15-intel)`
  هم‌گام شد. **بدهی:** پوشش اختصاصی Apple Silicon/arm64 تا پایدارشدن pool arm64 در CI
  نیست؛ پس از آن یک لِگ `macos-latest` کنار اینتل اضافه و context آن به protection افزوده شود.
- **فاصله‌های ایندکس #186 (DEC-051)**: به ۸ ایشوی بدون «منبع» و ۵ ایشوی کشف‌شده با
  صریح‌سازی بازه‌های جدول بخش `## منبع` افزوده شد؛ ۱۰ ردیف بازه‌ای/«…» به شمارهٔ صریح
  تبدیل شدند؛ بازبینی برنامه‌ای: ۱۷۰ ایشوی ارجاع‌شده منبع دارند و ردیف مبهم نمانده؛ #186
  با شاهد بسته شد.

## منابع

- [`ISSUE-TRIAGE.md`](./ISSUE-TRIAGE.md) — گزارش تری‌اژ ۲۰۲۶-۱۲-۲۳ (PR #271)
- [`DEC-049`](./decisions/DEC-049-epic-closure-and-post-2-0-tiers.md) — قاعدهٔ بستن اپیک، زیر‌ایشو‌ها و سطح‌بندی
- [`DEC-048`](./decisions/DEC-048-rc-release-lane.md) — کانال RC و publish قفل‌شده با تأیید مالک
- [`DEC-047`](./decisions/DEC-047-branch-protection-contract.md) — قرارداد branch protection
- [`DEC-050`](./decisions/DEC-050-ci-concurrency-never-cancels.md) — هم‌روندی CI (هیچ رانی کنسل نمی‌شود)
- [`DEC-051`](./decisions/DEC-051-issue-186-gap-fill-and-macos-queue-flake.md) — فاصله‌های #186 و فلِیک صف macOS
- [`DEC-052`](./decisions/DEC-052-macos-intel-pool-runner.md) — انتقال لِگ macOS به pool اینتل و هم‌گام‌سازی context protection
- [`DEC-053`](./decisions/DEC-053-benchmark-repro-ceiling-flake.md) — حذف سقف محیط‌وابستهٔ `reproPct` از تست بنچمارک و تست قطعی `summarizePasses`
- [`DEC-054`](./decisions/DEC-054-attw-all-concurrency-and-timeout.md) — هم‌روندی محدود در `attwAll` و headroom تایم‌اوت تست `package-publishing`
- [`PRODUCTION-READINESS.md`](./reports/PRODUCTION-READINESS.md) — منبع معیار پذیرش اپیک‌ها
