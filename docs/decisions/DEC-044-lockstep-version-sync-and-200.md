# DEC-044: هم‌گام‌سازی نسخه با ابزار درون‌مخزنی و انتشار `2.0.0`

- **وضعیت:** پذیرفته‌شده
- **تاریخ:** ۲۰۲۶-۱۲-۲۳
- **مرتبط:** #72، #80، #58، DEC-026 (lockstep و حذف Aliasهای منسوخ)، DEC-018 (قاعدهٔ peer)، DEC-043

## زمینه

ورک‌اسپیس zenith-core تا پیش از این انتشار، **دو نسخهٔ زنده** داشت: ۳۹ پکیج روی `1.4.0` و
۲۴ پکیج «متولد موج ۲» روی `1.5.0` (قاعدهٔ موقت `DEC-026`). این وضعیت باعث می‌شد:

- `node scripts/release.mjs --dry-run` در گام `[version-check]` با خطای
  «Lockstep version mismatch across publishable packages: 1.4.0, 1.5.0» متوقف شود؛
- ارجاع‌های داخلی (`dependencies` دقیق مثل `1.4.0` و `peerDependencies` رسمی مثل `^1.4.0`)،
  `package-lock.json`، جدول‌های نسخهٔ `packages/cli/src/templates/versions.ts` و
  `packages/templates/src/versions.ts` و چهار ثابت زمان‌اجرا (`ZENITH_VERSION`,
  `ZENITH_RUNTIME_CORE_VERSION`, `DEVTOOLS_HOOK_VERSION`, `PLUGIN_VERSION`) هر یک جداگانه
  عدد ثابت داشتند و هم‌گام نگه‌داشتن‌شان دستی و خطاپذیر بود؛
- اسکریپت‌های ابزار (`peer-rule.mjs`, `standardize-packages.mjs`, `new-package.mjs`,
  `build-package.mjs`) نسخهٔ جاری را به‌صورت لفظی هارد‌کد کرده بودند.

۴۴ فایل معطل `.changeset/` (پس از رفع فرانت‌متر در PR مجزا) بالاترین سطح تغییر را
`major` اعلام می‌کردند، پس نسخهٔ بعدی lockstep طبق `.changeset/config.json` و
`scripts/changeset.mjs` برابر **`2.0.0`** می‌شد.

## گزینه‌ها

1. **ابزار درون‌مخزنی `scripts/version-sync.mjs` با منبع واحد نسخهٔ ریشه** (انتخاب‌شده):
   بالاترین بامپ از changesetها محاسبه می‌شود و همان عدد به‌طور بازتولیدپذیر روی همهٔ
   مراجع نسخه (مانیفست ریشه، مانیفست پکیج‌ها، بازه‌های داخلی، جدول‌ها، ثابت‌ها) اعمال
   می‌شود؛ حالت پیش‌فرض (بدون `--write`) فقط «drift» را گزارش و با کد خروج ۱ خارج می‌شود.
2. **ویرایش دستی اعداد** در ۷۱ فایل. رد شد: در انتشارهای آینده تکرارپذیر نیست و
   همان خطای هم‌گامی برمی‌گردد.
3. **افزودن `@changesets/cli` و واگذاری کامل هم‌گام‌سازی به آن.** رد شد: پروژه از
   ابتدا روی `scripts/changeset.mjs` (بدون وابستگی اضافه) بنا شده و افزودن ابزار جدید
   سطح حملهٔ زنجیرهٔ تأمین و کار نگهداری تازه می‌آورد.
4. **نگه‌داشتن carve-out نسخهٔ «متولدهای 1.5.0» و انتشار ۱.۵.۰.** رد شد: changesetهای
   معطل شامل `major` معتبرند (تغییر پیش‌فرض hydration کامپایلر و حذف Vite 5)، پس
   `2.0.0` تصحیح‌ترین نتیجهٔ ابزار است و توقف روی `1.5.0` نادرست و گمراه‌کننده می‌بود.

## تصمیم و دلیل

- **منبع واحد نسخه:** `package.json` ریشه. ابزارها (`peer-rule.mjs`,
  `standardize-packages.mjs`, `new-package.mjs`) نسخه را از همان‌جا می‌خوانند و دیگر
  هیچ عدد نسخهٔ لفظی در کد ابزار یا scaffold باقی نمی‌ماند.
- **حذف carve-out `DEC-026`:** قاعدهٔ `pkg.version === '1.5.0' ? '1.5.0' : rootVersion`
  از `standardize-packages.mjs` برداشته شد و همهٔ پکیج‌ها (از جمله متولدهای موج ۲)
  `rootVersion` می‌گیرند.
- **`2.0.0` برای همه:** `version` همهٔ ۶۵ پکیج، بازه‌های داخلی (`dependencies` دقیق
  `2.0.0`، `peerDependencies` `^2.0.0`)، جدول‌های نسخهٔ CLI/قالب‌ها، چهار ثابت
  زمان‌اجرا، `package-lock.json` و `docs/api/declaration-surface.snapshot.json` روی
  `2.0.0` هم‌گام شدند.
- **حذف Aliasهای منسوخ (#58) بخشی از این انتشار نیست:** طبق `DEC-019`، حذف‌های
  `@deprecated` کار مستقل ۲.۰ باقی می‌ماند (بند باز در `ROADMAP.md`).
- **درج `## [2.0.0]` در `docs/CHANGELOG.md` و مصرف changesetها:** ۴۴ فایل معطل به
  بخش Keep-a-Changelog تبدیل و از `.changeset/` برداشته شدند تا محاسبهٔ نسخهٔ بعدی
  آلوده نشود (سیاست note-only در `DEC-045`).
- **گیت دائمی drift:** تست `scripts/test/version-sync.test.mjs` (در job الزامی
  «Unit tests») هم‌گامیِ همهٔ مراجع با نسخهٔ ریشه را در هر اجرای CI بررسی می‌کند.

## پیامدها

- `release.mjs --dry-run` دیگر در `[version-check]` متوقف نمی‌شود و شرط
  `--require-lockstep` (نسخهٔ باندل = `Zenith.version` = نسخهٔ همهٔ پکیج‌ها) برقرار است.
- سند‌های زنده (`README.md`, `docs/README.md`, `ARCHITECTURE.md`, `ROADMAP.md`,
  `docs/VERSIONING-STRATEGY.md`, `index.html`, `.github/CI.md`) از «نسخهٔ جاری» به
  `2.0.0` به‌روز شدند؛ تاریخ‌های گذشته در `docs/CHANGELOG.md` دست‌خورده نمی‌مانند.
- anchorهای `@since` در `docs/api/declaration-surface.snapshot.json` **بامپ نمی‌شوند**
  (تاریخچهٔ API‌اند، نه نسخهٔ جاری)؛ تنها نسخهٔ پکیج‌ها به‌روز می‌شود.
- انتشار واقعی (`v2.0.0` تگ + npm) به تأیید صریح مالک گره خورده است (environment
  `release` و Trusted Publisher در `docs/MANUAL-STEPS.md`).
- تنش باقی‌مانده: با `enforce_admins: false` در branch protection (`DEC-047`)،
  «مرج‌نشدن با CI قرمز» برای مالک تضمین فنی نیست بلکه سیاست است (جزئیات در DEC-047).
