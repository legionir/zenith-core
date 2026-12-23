# DEC-047: branch protection به‌مثابهٔ «CI قرمز ⇒ مرج ممنوع» و مرزهای آن

- **وضعیت:** پذیرفته‌شده
- **تاریخ:** ۲۰۲۶-۱۲-۲۳
- **مرتبط:** #80، #264، DEC-004 (پایپ‌لاین CI)، DEC-044

## زمینه

قاعدهٔ #80 خواسته بود «مرج با CI قرمز غیرممکن شود». در ۲۰۲۶-۱۲-۲۲ branch protection
روی `main` اعمال شد: `strict: true`, ۲۳ context الزامی، `required_linear_history`,
`required_conversation_resolution`, `dismiss_stale_reviews`, و `enforce_admins: true`
(هم‌راستا با «پروفایل سخت» DEC-042 در اسکریپت درون‌مخزن
`scripts/apply-branch-protection.mjs`).

## گزینه‌ها

1. **contextها از check-runهای واقعیِ همان کامیت main** (انتخاب‌شده): نام‌ها از
   `commits/<sha>/check-runs` خوانده می‌شوند و فقط jobهای **غیرشرطیِ `main.yml`** وارد
   فهرست می‌شوند.
2. استفادهٔ مستقیم از payload اسکریپت مخزن (`npm run apply-branch-protection -- --apply`)
   رد شد: اسکریپت نام‌های کلید جاب (`unit`/`build`/`deps`…) را می‌سازد، در حالی که GitHub
   «نام نمایشی چک» را می‌خواهد؛ نتیجهٔ آن، قفل‌شدن دائمی PRها بود.
3. وارد کردن job تگ‌محور «Attach bundles to release» یا ورک‌فلوی مستقل Pages رد شد:
   روی PRها اجرا نمی‌شوند و context الزامیِ رضایت‌ندادنی می‌سازند.

## تصمیم و دلیل

- ۲۳ context الزامی اعمال شد (Lint، Format، Type-check، Unit tests (+coverage و سه OS)،
  Vite 6/7، benchmark، audit+secret scan، Gitleaks، dependency graph، publint، بستهٔ
  ادیتور/مرورگر، peer single instance، size budget، e2e سه مرورگر، دمو، قالب‌ها، Build
  سه نسخهٔ Node، declaration API).
- باقی قواعد طبق استاندارد (پروفایل سخت DEC-042): `enforce_admins: true` (admin هم از CI
  سبز و تاریخچهٔ خطی عبور می‌کند), `required_linear_history: true`,
  `allow_force_pushes: false`, `allow_deletions: false`, `block_creations: false`,
  `restrictions: null`, `required_conversation_resolution: true`، و بازبینی PR با
  `dismiss_stale_reviews: true`, `required_approving_review_count: 0`,
  `require_code_owner_reviews: false`, `require_last_push_approval: false`.
- **انحراف مستند از مشخصات #80:** مشخصات اولیه، `required_approving_review_count: 1` و
  `require_code_owner_reviews: true` می‌خواست؛ در مخزن تک‌توسعه‌دهنده، تأییدیهٔ اجباری
  یعنی قفل دائمی PRها (خودتأییدی برای نویسندهٔ PR ممکن نیست و CODEOWNERS فعالی وجود
  ندارد)، پس با DEC-042 پروفایل سختِ `0/false` پیاده شد و بازبینی در سطح فرایند
  (`docs/CODE-REVIEW.md`) با برچسب‌های `review:security`/`review:2` انجام می‌شود.
- نتیجهٔ اعمال با بازخوانی زندهٔ `gh api repos/legionir/zenith-core/branches/main/protection`
  مقایسه و ثبت شد؛ منبعِ حقیقت، `PROTECTION_RULES` همان اسکریپت درون‌مخزن است.

## پیامدها

- PRها تا سبز نشدن ۲۳ context قابل مرج نیستند؛ merge با `--rebase` تاریخ خطی نگه می‌دارد.
- **تنش حل شد به‌نفع قفل مطلق:** با `enforce_admins: true`، «CI قرمز ⇒ مرج ممنوع» برای
  admin هم فنی است، نه سیاستی. بهایش این است که **bypass اضطراری هم وجود ندارد**؛
  تنها راه عبور، سبزکردن همان چک است.
- کارِ admin قربانی این قفل نمی‌شود: دکمهٔ `--admin` در دسترس نیست و همهٔ مرج‌ها از
  مسیر PR با ۲۳ context سبز انجام شد (#265، #267، #268، #269، #270، #271).
- **فلِیک زیرساخت macOS:** جاب `Unit tests (macos-latest)` گاهی بدون گرفتن runner
  `cancelled` می‌شود. این «قرمز» نیست بلکه کمبود runner است؛ رفع آن فقط **re-run** است و
  هرگز با skip/ضعیف‌کردن تست انجام نمی‌شود (سیاست ثابت پروژه).
- کامیت مستقیم به `main` از نظر فنی هم مسدود است (required status checks + linear history)؛
  ابزار بامپ `version-sync` و همهٔ تغییرات از مسیر PR انجام شدند.

## بازبینی زنده (۲۰۲۶-۱۲-۲۳)

`gh api repos/legionir/zenith-core/branches/main/protection` این مقادیر را برگرداند:
`enforce_admins.enabled = true`, `required_status_checks.strict = true` با ۲۳ context،
`required_linear_history = true`, `required_conversation_resolution = true`,
`allow_force_pushes = false`, `allow_deletions = false`, `restrictions = null`،
و بازبینی `dismiss_stale_reviews = true` / `0` / `false` / `false`. این مقادیر با
`PROTECTION_RULES` اسکریپت درون‌مخزن یکی هستند. متنِ پیشینِ همین سند که
`enforce_admins: false` را ثبت کرده بود، در همین PR (فاز ۲ تریاژ) اصلاح شد.
