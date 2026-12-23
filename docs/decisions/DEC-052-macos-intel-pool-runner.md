# DEC-052: انتقال لِگ macOS در CI به pool اینتل (`macos-15-intel`) به‌جای pool مک arm64 با کمبود ظرفیت

- **وضعیت:** پذیرفته‌شده
- **تاریخ:** ۲۰۲۶-۱۲-۲۳
- **مرتبط:** #273، #272، #81، #80، #186، DEC-047، DEC-050، DEC-051

## زمینه

جاب الزامی «Unit tests (macos-latest)» روی pool مک arm64 گیت‌هاب تقریباً هر بار پس از
~۱۵ دقیقهٔ صف **بدون اجرای هیچ step** با `cancelled` بسته شد. annotation رسمی:
`The job was not acquired by Runner of type hosted even after multiple attempts` و
`Due to capacity constraints, jobs targeting macOS arm64 runners may experience longer queue times.`

شمارش مشاهده‌شده در ۲۰۲۶-۱۲-۲۳: push `fb8f67b` (attempt 1 cancelled، attempt 2 سبز)،
`main` روی `78791fd` (attempt 1 cancelled، attempt 2 cancelled، attempt 3 سبز)، PR #273
(attempt 1 cancelled، attempt 2 cancelled، attempt 3 در صف). یعنی هر مرج ۳۰–۴۵ دقیقه
معطل قمار ظرفیت arm64 می‌ماند. این یک رخداد شناخته‌شده و گسترده در GitHub Actions
است؛ pool اینتل (`macos-15-intel`، پشتیبانی تا نوامبر ۲۰۲۷) acquirable گزارش شده و
pool arm64 (`macos-latest` = macOS 26 arm64) همان pool محدودشده است.

DEC-051 گزینهٔ تغییر label را «فعلاً» رد کرده بود به این دلیل که نام context الزامی به
`Unit tests (macos-latest)` گره خورده؛ اما ادامهٔ رخداد ثابت کرد هزینهٔ قفل‌شدن PRها
بیشتر از ریسک تغییر هماهنگ context است.

## گزینه‌ها

1. **ادامهٔ rerun دستی/حلقه‌ای روی `macos-latest`** — رد شد: پایدار نیست؛ هر مرج
   به شانس allocation وابسته می‌ماند (۳ شکست از ۳ تلاش اول در چند ساعت).
2. **حذف/سبک‌کردن تست‌های macOS یا `continue-on-error`** — رد شد: نقض سیاست «هیچ
   تستی skip/ضعیف نشود» و context الزامی را بی‌معنا می‌کند.
3. **انتقال لِگ macOS به `macos-15-intel` + هم‌گام‌سازی هم‌زمان context الزامی
   protection** (انتخاب‌شده): پوشش macOS (مسیرها، FS، permission، CLI) حفظ می‌شود؛
   context جدید `Unit tests (macos-15-intel)` است و protection هم‌زمان همین نام را
   الزامی می‌کند. هزینهٔ صادقانه: پوشش Apple-Silicon/arm64 تا زمان پایدارشدن pool
   arm64 از CI قبلی حذف می‌شود و در `REMAINING-WORK.md` به‌عنوان بدهی ثبت می‌شود.

## تصمیم و دلیل

1. `unit-os-matrix` در `.github/workflows/main.yml`: `os: [windows-latest, macos-15-intel]`
   (نام چک `Unit tests (macos-15-intel)`). نام context عمداً «همان چیزی است که اجرا
   می‌شود» — نه نامی گمراه‌کننده مثل نگه‌داشتن `macos-latest` روی runner دیگر.
2. **هماهنگی protection**: required checkهای شاخهٔ `main` هم‌زمان از
   `Unit tests (macos-latest)` به `Unit tests (macos-15-intel)` تغییر کرد (۲۳ context
   حفظ می‌شود؛ `strict`، `enforce_admins`، linear history و بقیهٔ قواعد دست‌نخورده).
   اسکریپت درون‌مخزن `scripts/apply-branch-protection.mjs` نام‌ها را از `main.yml`
   می‌خواند، پس پس از مرج، dry-run آن باید دقیقاً ۲۳ نام جدید را نشان دهد.
3. تست‌های نگهبان هم‌گام شدند: `scripts/test/branch-protection.test.mjs` (نام context)
   و `scripts/test/wave6-batch4.test.mjs` (ردیف matrix برای #81).
4. **بازگشت‌پذیری**: اگر pool اینتل هم runner نداد، revert = بازگرداندن label به
   `macos-latest` و context protection به `Unit tests (macos-latest)` (هر دو با یک
   PR/DEC جدا).
5. **بازگشت پوشش arm64** به‌عنوان بدهی در `REMAINING-WORK.md` ثبت شد: زمانی که pool
   arm64 پایدار شد، لِگ دوم `macos-latest` (یا `macos-26`) کنار لِگ اینتل اضافه شود و
   context الزامی آن هم به protection افزوده شود.

## پیامدها

- جاب الزامی macOS دیگر در صف arm64 گیر نمی‌کند؛ هر مرج به ~۱۰ دقیقه CI معمول برمی‌گردد.
- نام context الزامی protection: `Unit tests (macos-15-intel)` (۲۳ context، `strict: true`).
- پوشش تست‌های OS-matrix روی macOS (Intel) حفظ شد؛ پوشش اختصاصی Apple Silicon
  موقتاً در CI نیست و به‌عنوان بدهی ثبت شد.
- هیچ تستی skip/ضعیف نشد و هیچ publish واقعی npm انجام نشد.
