# استراتژی نسخه‌گذاری و تولید خودکار CHANGELOG (`#72` — Versioning Strategy)

این سند تصمیم معماری و فرایند نسخه‌گذاری پکیج‌های منوریپوی Zenith را مشخص می‌کند.

---

## ۱. نسخه‌گذاری همگام (Lockstep Versioning — `DEC-029`)

تمام پکیج‌های قابل انتشار `@zenith/*` و پکیج چتر `zenith` از مدل **نسخه‌گذاری همگام (Lockstep)** پیروی می‌کنند:

1. **یک شمارهٔ نسخه برای کل فریم‌ورک**: نسخهٔ فعلی همهٔ پکیج‌های عمومی همواره یکسان است (مثلاً `2.0.0`) تا توسعه‌دهنده هرگز درگیر جدول سازگاری نسخه‌های متفرقه میان `@zenith/router`, `@zenith/state`, `@zenith/runtime` و `@zenith/ssr` نشود.
2. **وابستگی‌های Peer انعطاف‌پذیر (`^2.0.0`)**: پکیج‌های مصرف‌کننده، `@zenith/state` و `@zenith/scheduler` را در `peerDependencies` با بازهٔ `"^2.0.0"` اعلام می‌کنند (`scripts/peer-rule.mjs`) تا npm/pnpm/yarn در درخت وابستگی مصرف‌کننده همیشه یک کپی واحد را dedupe کند.
3. **پیکربندی Changesets (`.changeset/config.json`)**: آرایهٔ `"fixed": [["@zenith/*", "zenith"]]` تضمین می‌کند که هر تغییر در هر پکیج، نسخهٔ کل خانواده را به‌صورت همگام ارتقا می‌دهد.

---

## ۲. تولید خودکار CHANGELOG و تگ انتشار

1. **ثبت تغییر در PR**: هر PR تغییرمحور یک فایل در `.changeset/<slug>.md` ثبت می‌کند.
2. **محاسبهٔ نسخه و تولید Keep a Changelog**: اسکریپت `scripts/changeset.mjs` فایل‌های `.changeset/*.md` را پارس کرده، بالاترین سطح تغییر (`major` / `minor` / `patch`) را محاسبه می‌کند و بخش استاندارد [Keep a Changelog](https://keepachangelog.com/fa/1.0.0/) (`### Breaking Changes`, `### Added`, `### Fixed`) را تولید می‌نماید.
3. **انتشار خودکار از تگ**: با ثبت تگ `vX.Y.Z`، ورک‌فلوی `.github/workflows/release.yml` بیلد، تست، انتشار با `--provenance` و پیوست باندل‌ها به GitHub Release را به‌طور خودکار انجام می‌دهد.

---

## ۳. کانال انتشار RC (`DEC-048`)

نسخه‌های منتشرشده روی npm تغییرناپذیرند؛ پس اولین انتشار `2.0.0` باید به‌صورت
**کاندید انتشار (RC)** زیر یک dist-tag پیش‌انتشار انجام شود تا مصرف‌کنندهٔ
`npm install zenith` (که پیش‌فرض `latest` می‌گیرد) نسخهٔ نیمه‌آماده را تحویل نگیرد:

| مورد | مقدار |
| --- | --- |
| نسخهٔ lockstep | `2.0.0-rc.1` (در ریشه و همهٔ پکیج‌های عمومی) |
| تگ گیت | `v2.0.0-rc.1` (policy انتشار: تگ باید دقیقاً `refs/tags/v<version>` باشد) |
| dist-tag | `rc` — **از خود نسخه مشتق می‌شود** (`scripts/lib/release-lane.mjs`) |
| نصب کانال | `npm install zenith@rc` (یا صریحاً `zenith@2.0.0-rc.1`) |
| GitHub Release | با `prerelease` علامت می‌خورد؛ «Latest release» نمی‌شود |

قواعد fail-closed (در `scripts/lib/release-policy.mjs` و `scripts/release.mjs`):

1. `--tag` دستی وجود ندارد؛ dist-tag تنها از نسخهٔ lockstep مشتق می‌شود.
2. **پیش‌انتشار + `latest`** رد می‌شود (و **stable + dist-tag غیرِ `latest`** هم رد می‌شود).
3. نسخهٔ نامعتبر/غیرِ semver پیش از هر publish در مرحلهٔ `release-lane` متوقف می‌شود.
4. انتشار واقعی فقط از رویداد push تگ و با OIDC (Trusted Publishing) ممکن است؛
   ورک‌فلوی `release.yml` در محیط `release` با **بازبین الزامی مالک** اجرا می‌شود،
   پس حتی با تگ‌خوردن، publish بدون تأیید انسانی آغاز نمی‌شود.

ارتقا به stable بعداً یک انتشار دوم است (نسخهٔ `2.0.0` + `dist-tag: latest`)، نه
جابه‌جایی تگ RC؛ همان الگویی که npm برای تگ‌های پیش‌انتشار توصیه می‌کند.
