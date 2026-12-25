# فهرست تصمیم‌های معماری (DEC index)

این فهرست **خودکار** از روی نام و تیتر فایل‌های `docs/decisions/DEC-*.md` ساخته می‌شود:
`node scripts/generate-dec-index.mjs` برای بازتولید و `npm run check:dec-index` برای اطمینان از
هم‌گامیِ فهرست با پوشه (هر دو در CI از طریق `scripts/test/rfc-decisions.test.mjs`).

آخرین شماره: **DEC-064** — تعداد تصمیم‌ها: **64** (بدون شمارهٔ تکراری).

| # | فایل | عنوان |
|---|------|-------|
| DEC-001 | [`DEC-001-sw-listener-cleanup.md`](./DEC-001-sw-listener-cleanup.md) | پاک‌سازی listenerها در global scope سرویس‌ورکر |
| DEC-002 | [`DEC-002-vitest-runner.md`](./DEC-002-vitest-runner.md) | انتخاب runner تست (vitest) و پیکربندی سراسری |
| DEC-003 | [`DEC-003-eslint-scope.md`](./DEC-003-eslint-scope.md) | دامنهٔ قوانین ESLint/Prettier و انحراف‌های توجیه‌شده |
| DEC-004 | [`DEC-004-ci-pipeline.md`](./DEC-004-ci-pipeline.md) | ساختار پایپ‌لاین CI: jobهای موازی مستقل به‌جای یک job بزرگ |
| DEC-005 | [`DEC-005-package-order.md`](./DEC-005-package-order.md) | package-order: لبه‌های dev وارد گراف، چرخهٔ فقط-dev با هشدار شکسته می‌شود |
| DEC-006 | [`DEC-006-typecheck-noemit.md`](./DEC-006-typecheck-noemit.md) | typecheck-all: noEmit + paths به src؛ نوشتن دیست از دستور بررسی حذف شد |
| DEC-007 | [`DEC-007-node-floor.md`](./DEC-007-node-floor.md) | حداقل Node به ≥18.19 افزایش یافت (نه ≥20) |
| DEC-008 | [`DEC-008-package-fields.md`](./DEC-008-package-fields.md) | فیلدهای package.json: sideEffects صریح برای router/cli، بقیه false |
| DEC-009 | [`DEC-009-readable-brand.md`](./DEC-009-readable-brand.md) | Brand «readable» با Symbol.for برای Signal/Computed |
| DEC-010 | [`DEC-010-virtual-list-untrack.md`](./DEC-010-virtual-list-untrack.md) | untrack کردن همهٔ callbackهای کاربر در virtual-list |
| DEC-011 | [`DEC-011-suspense-generation.md`](./DEC-011-suspense-generation.md) | شمارندهٔ نسل/چرخه در createSuspense و پاک‌سازی id ردشده |
| DEC-012 | [`DEC-012-transition-longest-duration.md`](./DEC-012-transition-longest-duration.md) | پایان transition بر اساس طولانی‌ترین duration محاسبه‌شده از computed style |
| DEC-013 | [`DEC-013-immediate-fallback-timer.md`](./DEC-013-immediate-fallback-timer.md) | fallback timer فوری (همزمان با شروع run) به‌جای بعد از دو rAF |
| DEC-014 | [`DEC-014-secure-id.md`](./DEC-014-secure-id.md) | secureId در @zenith/security و ممنوعیت Math.random در سورس پکیج‌ها |
| DEC-015 | [`DEC-015-security-fuzz-corpus.md`](./DEC-015-security-fuzz-corpus.md) | fuzz قطعی با seed مشترک در CI و corpus مرورگر-محور برای XSS |
| DEC-016 | [`DEC-016-auth-storage-dev-warning.md`](./DEC-016-auth-storage-dev-warning.md) | هشدار dev ذخیرهٔ ناامید توکن با کد ZEN-404 (شامل sessionStorage) |
| DEC-017 | [`DEC-017-unused-deps-gate.md`](./DEC-017-unused-deps-gate.md) | گیت «وابستگی بلااستفاده»: اسکریپت هدفمند به‌جای depcheck/knip |
| DEC-018 | [`DEC-018-state-scheduler-peer-singleton.md`](./DEC-018-state-scheduler-peer-singleton.md) | قاعدهٔ singleton peer برای `state`/`scheduler` و بازهٔ caret |
| DEC-019 | [`DEC-019-single-api-virtual-list-transition.md`](./DEC-019-single-api-virtual-list-transition.md) | تثبیت یک API برای virtual-list و transition؛ wrapper + ZEN-DEPR به‌جای حذف |
| DEC-020 | [`DEC-020-error-code-space.md`](./DEC-020-error-code-space.md) | فضای کد خطا — حفظ ZEN-NNN سه‌رقمی برای کدهای موجود + بازهٔ ۴رقمی برای پکیج‌های جدید |
| DEC-021 | [`DEC-021-readable-shared.md`](./DEC-021-readable-shared.md) | `Readable<T>` ساختاری در `shared` — ساخت روی brand موجود (DEC-009) + الزام تست نوع |
| DEC-022 | [`DEC-022-adapter-edge-deferred.md`](./DEC-022-adapter-edge-deferred.md) | `adapter-edge` به تعویق موکول شد — تا تحقق انتزاع DOM-implementation در `ssr` |
| DEC-023 | [`DEC-023-ui-component-order.md`](./DEC-023-ui-component-order.md) | ترتیب کامپوننت‌های `ui` — dialog, popover, tooltip, tabs سپس بقیه |
| DEC-024 | [`DEC-024-charts-icons-community.md`](./DEC-024-charts-icons-community.md) | `charts` و `icons` — community/اختیاری تا بازخورد مصرف‌کنندگان |
| DEC-025 | [`DEC-025-runtime-core-split-parity.md`](./DEC-025-runtime-core-split-parity.md) | تقسیم `runtime-core` — گروگان تست parity پیش از هر انتقال |
| DEC-026 | [`DEC-026-lockstep-150-removal-200.md`](./DEC-026-lockstep-150-removal-200.md) | نسخه‌گذاری — lockstep روی `1.5.0` برای پکیج‌های جدید؛ حذف نام‌های قدیمی فقط در `2.0.0` |
| DEC-027 | [`DEC-027-node-floor-dual-format.md`](./DEC-027-node-floor-dual-format.md) | حداقل Node همان `18.19` می‌ماند؛ ESM-first با CJS فقط برای ابزارها |
| DEC-028 | [`DEC-028-jalali-algorithm.md`](./DEC-028-jalali-algorithm.md) | الگوریتم جلالی مرجع = چرخهٔ حسابی ۳۳‌سالهٔ Borkowski؛ `@zenith/jalali` L0 با خروجی قطعی UTC |
| DEC-029 | [`DEC-029-schema-boundaries.md`](./DEC-029-schema-boundaries.md) | مرزهای @zenith/schema — بدون console با reporter تزریق‌شده، zod دونگی، subpathها و امضای سازگار form |
| DEC-030 | [`DEC-030-storage-l0.md`](./DEC-030-storage-l0.md) | مرزهای @zenith/storage — سیگنال ساختاری خودکفا، دادهٔ میراث v0، لاگ ASCII و SyncBus تزریق‌پذیر |
| DEC-031 | [`DEC-031-unified-error-hub.md`](./DEC-031-unified-error-hub.md) | مدل خطای واحد و hub سراسری |
| DEC-032 | [`DEC-032-cleanup-protocol.md`](./DEC-032-cleanup-protocol.md) | پروتکل cleanup — dispose/Cleanup به‌عنوان قرارداد واحد؛ واژه‌های رفتاری cancel/stop نگه داشته می‌شوند |
| DEC-033 | [`DEC-033-telemetry-cli-console.md`](./DEC-033-telemetry-cli-console.md) | دو console.error جدید در CLI برای دستور `zenith telemetry` — بالارفتن سقف error-hygiene از 201 به 203 |
| DEC-034 | [`DEC-034-exports-shape-dts-bundle-require-esm.md`](./DEC-034-exports-shape-dts-bundle-require-esm.md) | شکل `exports` (انواع جدا برای CJS)، یک `.d.ts` تجمیع‌شده به‌ازای هر ورودی، و `require(esm)` برای پکیج‌های ESM-only |
| DEC-035 | [`DEC-035-unique-public-export-names.md`](./DEC-035-unique-public-export-names.md) | «یک نام، یک معنا» در سطح عمومی پکیج‌ها (گیت AST + allowlist مستند) |
| DEC-036 | [`DEC-036-options-object-signatures.md`](./DEC-036-options-object-signatures.md) | پیکربندی positional یخ‌زده شد؛ فقط `fn(main, options?)` |
| DEC-037 | [`DEC-037-public-subpath-table-and-global-reset-placement.md`](./DEC-037-public-subpath-table-and-global-reset-placement.md) | زیرمسیرهای عمومی از یک جدولِ تنها؛ جایگاه رِجیستری ریستِ فرایند در `@zenith/errors` |
| DEC-038 | [`DEC-038-extension-message-schema-and-csp.md`](./DEC-038-extension-message-schema-and-csp.md) | مرز امنیتی افزونه‌ها — یک ماژول schema، «نادیده‌گرفتنِ» پیام نامعتبر، CSP غیرِ inline |
| DEC-039 | [`DEC-039-benchmark-methodology-and-reproducibility-gate.md`](./DEC-039-benchmark-methodology-and-reproducibility-gate.md) | روش‌شناسی بنچمارک و گیت بازتولیدپذیری — «عددِ صادق» به‌جای «عددِ بزرگ» |
| DEC-040 | [`DEC-040-secure-development-toolchain.md`](./DEC-040-secure-development-toolchain.md) | ابزارهای توسعهٔ رفع‌شده و تفکیک کف Node ابزارها از کتابخانه |
| DEC-041 | [`DEC-041-subpath-per-environment-no-export-conditions.md`](./DEC-041-subpath-per-environment-no-export-conditions.md) | تفکیک محیط با زیرمسیر، نه شرط‌های exports (conditions-by-design) |
| DEC-042 | [`DEC-042-code-review-standard.md`](./DEC-042-code-review-standard.md) | استاندارد و فرایند بازبینی کد (Code Review) |
| DEC-043 | [`DEC-043-plugin-registry-public-api.md`](./DEC-043-plugin-registry-public-api.md) | API عمومی رجیستری پلاگین (`getPlugin`/`hasPlugin`/`listPlugins`) |
| DEC-044 | [`DEC-044-lockstep-version-sync-and-200.md`](./DEC-044-lockstep-version-sync-and-200.md) | هم‌گام‌سازی نسخه با ابزار درون‌مخزنی و انتشار `2.0.0` |
| DEC-045 | [`DEC-045-note-only-changesets.md`](./DEC-045-note-only-changesets.md) | سیاست changesetهای note-only و نگاشت بامپ هر تغییر |
| DEC-046 | [`DEC-046-issue-triage-via-in-repo-doc.md`](./DEC-046-issue-triage-via-in-repo-doc.md) | ترسیم و تراژ ایشوها از طریق سند درون‌مخزنی (بدون کامنت/بستن) |
| DEC-047 | [`DEC-047-branch-protection-contract.md`](./DEC-047-branch-protection-contract.md) | branch protection به‌مثابهٔ «CI قرمز ⇒ مرج ممنوع» و مرزهای آن |
| DEC-048 | [`DEC-048-rc-release-lane.md`](./DEC-048-rc-release-lane.md) | کانال انتشار RC — dist-tag مشتق از نسخه و publish قفل‌شده با تأیید مالک |
| DEC-049 | [`DEC-049-epic-closure-and-post-2-0-tiers.md`](./DEC-049-epic-closure-and-post-2-0-tiers.md) | بستن شاهددار اپیک‌های تحویل‌شده، لینک زیر‌ایشو‌ها و سطح‌بندی باقی‌ماندهٔ پس از 2.0.0 |
| DEC-050 | [`DEC-050-ci-concurrency-never-cancels.md`](./DEC-050-ci-concurrency-never-cancels.md) | هم‌روندی CI — اجراهای یک ref هرگز کنسل نمی‌شوند |
| DEC-051 | [`DEC-051-issue-186-gap-fill-and-macos-queue-flake.md`](./DEC-051-issue-186-gap-fill-and-macos-queue-flake.md) | پرکردن فاصله‌های ایندکس #186، ریشهٔ فلِیک صف macOS و سیاست پایداری آن |
| DEC-052 | [`DEC-052-macos-intel-pool-runner.md`](./DEC-052-macos-intel-pool-runner.md) | انتقال لِگ macOS در CI به pool اینتل (`macos-15-intel`) به‌جای pool مک arm64 با کمبود ظرفیت |
| DEC-053 | [`DEC-053-benchmark-repro-ceiling-flake.md`](./DEC-053-benchmark-repro-ceiling-flake.md) | حذف سقفِ محیط‌وابستهٔ `reproPct` از تست یکپارچهٔ بنچمارک و جداسازی قرارداد ادغام پاس‌ها |
| DEC-054 | [`DEC-054-attw-all-concurrency-and-timeout.md`](./DEC-054-attw-all-concurrency-and-timeout.md) | هم‌روندی محدود در `attwAll` و headroom تایم‌اوت تست تا `package-publishing` |
| DEC-055 | [`DEC-055-helpdesk-demo-with-mock-api.md`](./DEC-055-helpdesk-demo-with-mock-api.md) | دموی واقعی «میز پشتیبانی» با API ماک `@zenith/mock` و بدون انتشار بستهٔ جدید |
| DEC-056 | [`DEC-056-source-demo-importmap-closure.md`](./DEC-056-source-demo-importmap-closure.md) | کامل‌کردن importmap صفحات سورس دموها و گیت closure روی سورس |
| DEC-057 | [`DEC-057-clinic-warehouse-demos.md`](./DEC-057-clinic-warehouse-demos.md) | دموهای «کلینیک نوبت‌دهی» و «پنل انبار و لجستیک» برای پوشش پکیج‌های کم‌استفاده |
| DEC-058 | [`DEC-058-dx-console-url-e2e-server-build-cwd.md`](./DEC-058-dx-console-url-e2e-server-build-cwd.md) | اصلاحات DX ابزار تست و ساخت — URL خطای کنسول، مسیر ویندوزی سرور e2e و ریشهٔ `build-package` |
| DEC-059 | [`DEC-059-computed-ownership-and-flag-override-pattern.md`](./DEC-059-computed-ownership-and-flag-override-pattern.md) | مالکیت صریح computed در `@zenith/state` و الگوی رسمی override پرچم‌ها |
| DEC-060 | [`DEC-060-intl-a11y-component-labels.md`](./DEC-060-intl-a11y-component-labels.md) | ممیزی a11y بین‌المللی کامپوننت‌ها و برچسب‌های قابل‌بومی‌سازی |
| DEC-061 | [`DEC-061-axe-all-demos-importmap-closure-build-guide.md`](./DEC-061-axe-all-demos-importmap-closure-build-guide.md) | پوشش کامل axe دموها، سخت‌ترسازی closure importmap و راهنمای «اول build کن» |
| DEC-062 | [`DEC-062-ci-single-run-and-flaky-tests.md`](./DEC-062-ci-single-run-and-flaky-tests.md) | یک‌بار اجرای CI روی هر commit (push فقط main/tags) و پایدارسازی تست‌های فلِیک |
| DEC-063 | [`DEC-063-data-table-core-subpath.md`](./DEC-063-data-table-core-subpath.md) | هستهٔ خالص data-table و زیرمسیر @zenith/data-table/core |
| DEC-064 | [`DEC-064-dec-scaffold-auto-max.md`](./DEC-064-dec-scaffold-auto-max.md) | اسکفولد DEC و شمارش خودکار سقف تصمیم‌ها |

## قواعد ثبت

1. برای تصمیم جدید `npm run new:decision -- "<title>" --slug <slug>` (اسکریپت
   `scripts/new-decision.mjs`) فایل MADR را با شمارهٔ بعدی می‌سازد، بند
   `docs/progress/PROGRESS.md` را می‌افزاید و همین فهرست را بازتولید می‌کند.
2. شماره بعدی = بزرگ‌ترین شمارهٔ موجود + ۱؛ شمارهٔ تکراری یا جاافتاده خطاست
   (`scripts/test/rfc-decisions.test.mjs`؛ سقف از دیسک مشتق می‌شود و دستی نیست).
3. قالب: تیتر `# DEC-NNN: …` و بخش‌های `## زمینه`، `## گزینه‌ها`،
   `## تصمیم و دلیل`، `## پیامدها` (+ لینک issueهای تحت‌تأثیر).
4. تصمیم‌های جزئی در پیام کامیت کافی است؛ فقط تصمیم معماری/قرارداد DEC می‌گیرد
   (AGENT-INSTRUCTIONS §4).
5. هر DEC جدید باید در این فهرست دیده شود و در `docs/progress/PROGRESS.md`
   شرح داده شود.
