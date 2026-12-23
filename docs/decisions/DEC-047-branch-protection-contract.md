# DEC-047: branch protection به‌مثابهٔ «CI قرمز ⇒ مرج ممنوع» و مرزهای آن

- **وضعیت:** پذیرفته‌شده
- **تاریخ:** ۲۰۲۶-۱۲-۲۳
- **مرتبط:** #80، #264، DEC-004 (پایپ‌لاین CI)، DEC-044

## زمینه

قاعدهٔ #80 خواسته بود «مرج با CI قرمز غیرممکن شود». در ۲۰۲۶-۱۲-۲۲ branch protection
روی `main` اعمال شد: `strict: true`, ۲۳ context الزامی، `required_linear_history`,
`required_conversation_resolution`, `dismiss_stale_reviews`, و `enforce_admins: false`
(هم‌راستا با اسکریپت درون‌مخزن `scripts/apply-branch-protection.mjs`).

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
- باقی قواعد طبق استاندارد: `enforce_admins: false`, `required_linear_history: true`,
  `allow_force_pushes: false`, `allow_deletions: false`, `block_creations: false`,
  `restrictions: null`, `required_conversation_resolution: true`, و بازبینی PR با
  `require_code_owner_reviews: false` (پروژه تک‌نفره/بدون CODEOWNERS فعال).
- نتیجهٔ اعمال و payload نهایی در `storage://user/zenith-core-branch-protection-payload.json`
  ثبت شد تا در بازبینیِ مالک قابل مقایسه باشد.

## پیامدها

- PRها تا سبز نشدن ۲۳ context قابل مرج نیستند؛ merge با `--rebase` تاریخ خطی نگه می‌دارد.
- **تنش باقی‌مانده:** با `enforce_admins: false`، مالک می‌تواند از سد CI رد شود؛
  «غیرممکن» فنی نیست بلکه سیاست است. اگر مالک تضمین فنی می‌خواهد، تنها گام لازم
  روشن‌کردن `enforce_admins: true` است (تغییر یک‌خطی payload) و بهتر است پس از
  بستهٔ انتشار ۲.۰.۰ انجام شود.
- کامیت مستقیم به `main` هنوز از نظر فنی ممکن است (فقط از نظر سیاست ممنوع)؛ ابزار
  اجرای بامپ `version-sync` و PRها همه با مسیر PR انجام شدند.
