# تریاژ ایشوهای باز zenith-core (۲۰۲۶-۱۲-۲۳)

این سند گزارش تریاژ ۶۱ ایشوی باز مخزن است، بر پایهٔ تصمیم DEC-046 (تریاز via سند درون‌مخزنی) و
قاعدهٔ شاهد‌محوری `AGENT-INSTRUCTIONS.md` §0.4: هر بستن باید شاهد تست + کامیت + اجرای سبز CI داشته باشد.

- **مبنا**: `main@e62d9ce8` برای فاز ۱ (گزارش)؛ فاز ۲ (اجرا) پس از مرج #269 (lockstep ۲.۰.۰) و
  #270 (کانال RC) روی `main` جاری شد — لینک اجراها در §ج.
- **اجرای سبز CI روی main**: [CI](https://github.com/legionir/zenith-core/actions/runs/51199596244) · [Deploy site (demos + API reference) to Pages](https://github.com/legionir/zenith-core/actions/runs/51199596340)
- **پس از #268**: [CI](https://github.com/legionir/zenith-core/actions/runs/51229685986) · [Pages](https://github.com/legionir/zenith-core/actions/runs/51229686083)
- **قابل بستن با شاهد**: 43 ایشو · **باز‌ماندنی**: 18 ایشو
- هیچ ایشویی بدون شاهد بسته نمی‌شود؛ اپیک‌ها و آیتم‌های نیازمند تصیم مالک باز می‌مانند.

## دستور کار

1. ✔ این فهرست دسته‌بندی‌شده به‌عنوان گزارش (بدون بستن) ثبت شد (PR #271).
2. ✔ اقدام‌ها اجرا شد و نتیجه در §ج ثبت شد.

## الف) دسته‌بندی ایشوهای بسته‌شدنی (شاهد‌دار)

| # | دسته | عنوان | شاهد تست/جاب |
|---|------|-------|--------------|
| #6 | آمادگی تولید و تست | [AUDIT] رفع شکست typecheck/build در service-worker و پاک‌سازی listener | `packages/service-worker/test/sw-listeners.test.ts` |
| #33 | آمادگی تولید و تست | [PROD-TEST] تست e2e برای دموها و قالب‌های zenith create (شامل حالت PWA | `packages/cli/test/templates-e2e.test.ts`, `scripts/test/e2e-scenarios.test.mjs`, `scripts/test/template-fixtures.test.mjs` … (+1) · job: Template fixtures + e2e (#33) |
| #38 | آمادگی تولید و تست | [PROD-QUALITY] کاهش any در API عمومی به صفر (حدود ۳۵۰ مورد any در src) | `scripts/test/declaration-api.test.mjs`, `scripts/test/branch-protection.test.mjs`, `scripts/test/api-surface-docs.test.mjs` · job: Declaration API contracts (#38/#56) |
| #51 | آمادگی تولید و تست | [ARCH] انتقال vscode-extension و devtools-extension به tools/ و تعیین  | `scripts/test/tools-build.test.mjs`, `scripts/test/license.test.mjs`, `scripts/test/branch-protection.test.mjs` · job: Build and package editor/browser tools (#51) |
| #56 | آمادگی تولید و تست | [API] تعیین API عمومی رسمی: @public/@internal/@experimental و snapshot | `packages/shared/test/registry.test.ts`, `packages/expressions/test/expressions-core.test.ts`, `packages/expressions/test/internal-surface.test.ts` … (+1) · job: Declaration API contracts (#38/#56) |
| #57 | قرارداد API | [API] exports شرطی: development/production، browser/node/worker، زیرمس | `scripts/test/edge-runtime-wiring.test.mjs`, `scripts/test/declaration-api.test.mjs`, `scripts/test/production-dist.test.mjs` … (+1) |
| #63 | امنیت | [SEC] راهنمای CSP سخت‌گیرانه (بدون unsafe-eval) و تست اجرا زیر CSP و T | `packages/security/test/strict-csp-trusted-types.test.ts`, `scripts/test/csp-fixture-policy.test.mjs`, `e2e/csp-strict.spec.ts` |
| #80 | CI و محافظت از شاخه | [CI] branch protection، CODEOWNERS و merge فقط با CI سبز | `scripts/test/release-policy.test.mjs`, `scripts/test/governance-community.test.mjs`, `scripts/test/version-sync.test.mjs` … (+1) |
| #86 | کارایی | [PERF] benchmarkهای بازتولیدپذیر و مقایسه با Solid/Vue/Preact signals | `scripts/test/bench-reference.test.mjs`, `scripts/test/rfc-decisions.test.mjs`, `scripts/test/benchmarks.test.mjs` |
| #88 | کارایی | [PERF] lazy loading برای directiveهای سنگین (date-picker، data-table،  | `packages/runtime/test/lazy-directives.test.ts`, `scripts/test/lazy-directives-gate.test.mjs` |
| #90 | کارایی | [PERF] Core Web Vitals دموها (LCP، INP، CLS) با throttling موبایل | `scripts/test/web-vitals-budgets.test.mjs`, `e2e/web-vitals.spec.ts` |
| #95 | آمادگی تولید و تست | [STABILITY] تنزل مناسب (graceful degradation): بدون JS، بدون service w | `scripts/test/degradation-matrix.test.mjs`, `e2e/degradation.spec.ts` |
| #100 | i18n/RTL | [I18N] پشتیبانی RTL و جهت‌دهی دوسویه؛ استفاده از Intl برای جمع و تاریخ | `packages/i18n/test/bidi-intl-rtl.test.ts`, `packages/ui/test/date-picker-rtl.test.ts`, `packages/notifications/test/notifications-rtl.test.ts` … (+1) |
| #103 | مستندات و DX | [DOCS] مرجع API تولیدشده (TypeDoc) برای هر پکیج | `scripts/test/docs-coverage.test.mjs`, `scripts/test/api-surface-docs.test.mjs` |
| #106 | مستندات و DX | [DOCS] تست خودکار مثال‌های مستندات (جلوگیری از کهنه شدن) | `packages/security/test/xss-corpus.mjs`, `scripts/test/docs-examples-dom.test.mjs`, `scripts/test/docs-examples.test.mjs` |
| #107 | مستندات و DX | [DOCS] CONTRIBUTING.md، CODE_OF_CONDUCT.md، GOVERNANCE، رودمپ عمومی و  | `scripts/test/governance-community.test.mjs` |
| #109 | CLI | [DX] CLI: دستورهای dev، build، test، upgrade، doctor؛ خروجی --json و ک | `packages/cli/test/output.test.ts`, `packages/cli/test/cli-traversal.test.ts`, `packages/cli/test/lifecycle.test.ts` |
| #110 | تجربهٔ توسعه | [DX] vite-plugin: HMR کامل، sourcemap و سازگاری با Vite 6/7/8 | `packages/unplugin-zenith/test/adapters.test.ts`, `scripts/test/rfc-decisions.test.mjs` |
| #111 | تجربهٔ توسعه | [DX] بررسی نوع عبارت‌های قالب در زمان کامپایل (type-safe templates) | `packages/compiler/test/template-typecheck.test.ts`, `packages/unplugin-zenith/test/adapters.test.ts`, `packages/language-server/test/language-server.test.ts` |
| #112 | تجربهٔ توسعه | [DX] پیام‌های خطای قابل‌اقدام با لینک به مستندات برای همهٔ کدهای ZEN | `packages/errors/test/error-docs-url.test.ts`, `scripts/test/error-docs-pages.test.mjs` |
| #113 | دموها | [DEMO] dashboard: داده‌های واقعی/mock و permission واقعی | `scripts/test/dashboard-rbac.test.mjs`, `e2e/SCENARIOS.md`, `e2e/dashboard-rbac.spec.ts` |
| #114 | دموها | [DEMO] ساخت دموها در CI و انتشار روی GitHub Pages | `scripts/test/e2e-scenarios.test.mjs`, `scripts/test/demos-manifest.test.mjs`, `scripts/test/branch-protection.test.mjs` … (+1) · job: Demo site build + smoke (#114) |
| #118 | استانداردسازی و API | [STD] رجیستری‌های سراسری: کلید یکسان (name/id)، getX/hasX/listX و جایگ | `packages/auth/test/scoped-registry.test.ts`, `packages/runtime-core/test/registry-ownership.test.ts`, `packages/notifications/test/notifications.test.ts` … (+1) |
| #119 | استانداردسازی و API | [STD] رفع نام‌های عمومی تکراری/مبهم: clearCache، alert/confirm، login/ | `packages/logger/test/size-budget.test.ts`, `packages/logger/test/deprecate.test.ts`, `packages/notifications/test/notifications.test.ts` … (+1) |
| #120 | استانداردسازی و API | [STD] یکسان‌سازی directiveها: سه سبک attribute/تگ، parseConfig مشترک و | `packages/i18n/test/directives-contract.test-d.ts`, `packages/ui/test/directives-contract.test-d.ts`, `packages/analytics/test/directives-contract.test-d.ts` … (+1) |
| #132 | استانداردسازی و API | [FEATURE] notifications: تغییر نام alert/confirm، صف و محدودیت تعداد،  | `packages/notifications/test/notifications.test.ts`, `packages/errors/test/error-code-ranges.test.ts`, `scripts/test/wave4-batch9.test.mjs` |
| #139 | استانداردسازی و API | [FEATURE] auth: یک API (کلاس در برابر تابعی) و پشتیبانی چندتب/MFA اختی | `packages/auth/test/canonical-engine.test.ts`, `packages/auth/test/scoped-registry.test.ts`, `packages/auth/test/cross-tab.test.ts` … (+1) |
| #151 | پکیج‌های جدید (NEW-PKG) | [NEW-PKG] @zenith/a11y (L2): focus trap، live region، roving tabindex، | `packages/a11y/test/a11y.test.ts`, `packages/a11y/test/contracts-and-routes.test.ts`, `packages/a11y/test/directives-contract.test-d.ts` … (+3) |
| #152 | پکیج‌های جدید (NEW-PKG) | [NEW-PKG] @zenith/head (L2): مدیریت title/meta/link واکنشی با ادغام SS | `packages/head/test/directives-contract.test-d.ts`, `packages/head/test/dom-ownership.test.ts`, `packages/head/test/head.test.ts` … (+2) |
| #153 | پکیج‌های جدید (NEW-PKG) | [NEW-PKG] @zenith/ui (L2): primitiveهای headless — dialog، popover، to | `packages/ui/test/collection-motion.test.ts`, `packages/ui/test/combobox-options.test.ts`, `packages/ui/test/date-picker-contract.test.ts` … (+17) |
| #154 | پکیج‌های جدید (NEW-PKG) | [NEW-PKG] @zenith/realtime (L2): WebSocket/SSE با reconnect، heartbeat | `packages/realtime/test/directive.test.ts`, `packages/realtime/test/directives-contract.test-d.ts`, `packages/realtime/test/fake-socket.ts` … (+3) |
| #155 | پکیج‌های جدید (NEW-PKG) | [NEW-PKG] @zenith/analytics (L2): استخراج zen-track/configureAnalytics | `packages/analytics/test/analytics.test.ts`, `packages/analytics/test/app-integration.test.ts`, `packages/analytics/test/directives-contract.test-d.ts` … (+1) |
| #156 | پکیج‌های جدید (NEW-PKG) | [NEW-PKG] @zenith/adapter-node (L4): handler/سرور SSR برای Node/Expres | `packages/adapter-node/test/compression.test.ts`, `packages/adapter-node/test/frameworks.test.ts`, `packages/adapter-node/test/node.test.ts` … (+1) |
| #157 | پکیج‌های جدید (NEW-PKG) | [NEW-PKG] @zenith/adapter-edge (L4): fetch handler برای Cloudflare/Den | `packages/adapter-edge/test/bundle.mjs`, `packages/adapter-edge/test/fixtures/worker.ts`, `packages/adapter-edge/test/handler.test.ts` … (+2) |
| #158 | پکیج‌های جدید (NEW-PKG) | [NEW-PKG] create-zenith (tooling): npm create zenith با قالب‌ها، اعتبا | `packages/templates/test/templates.test.ts`, `scripts/test/package-publishing.test.mjs` |
| #159 | پکیج‌های جدید (NEW-PKG) | [NEW-PKG] @zenith/eslint-plugin (tooling): قوانین قرارداد API و lint ق | `packages/eslint-plugin/test/code.test.ts`, `packages/eslint-plugin/test/options-object.test.ts`, `packages/eslint-plugin/test/template.test.ts` |
| #160 | پکیج‌های جدید (NEW-PKG) | [NEW-PKG] @zenith/language-server (tooling): LSP مشترک و کلاینت نازک v | `packages/language-server/test/language-server.test.ts` |
| #163 | پکیج‌های جدید (NEW-PKG) | [NEW-PKG] @zenith/ssg (L4): prerender ایستا، sitemap/robots و دستور ze | `packages/ssg/test/ssg.test.ts` |
| #164 | پکیج‌های جدید (NEW-PKG) | [NEW-PKG] unplugin-zenith (tooling): پشتیبانی Vite/Rollup/webpack/esbu | `packages/unplugin-zenith/test/adapters.test.ts`, `packages/unplugin-zenith/test/bundler-matrix.test.ts`, `packages/unplugin-zenith/test/compile-cache.test.ts` … (+2) |
| #165 | پکیج‌های جدید (NEW-PKG) | [NEW-PKG] @zenith/mock (tooling): mock شبکه (REST/WebSocket) برای توسع | `packages/mock/test/cancellation-and-passthrough.test.ts`, `packages/mock/test/mock.test.ts`, `packages/mock/test/options-and-sockets.test.ts` … (+2) |
| #166 | پکیج‌های جدید (NEW-PKG) | [NEW-PKG] @zenith/testing-e2e (tooling): fixtureهای Playwright (mountA | `packages/testing-e2e/test/browser-bridge.test.ts`, `packages/testing-e2e/test/mount.test.ts`, `packages/testing-e2e/test/options.test.ts` |
| #167 | پکیج‌های جدید (NEW-PKG) | [NEW-PKG] @zenith/codemod (tooling): zenith upgrade با تبدیل‌های مهاجر | `packages/codemod/test/codemod.test.ts`, `packages/codemod/test/demo/legacy-app.before.ts`, `packages/codemod/test/demo/legacy-app.migrated.ts` … (+18) |
| #174 | پکیج‌های جدید (NEW-PKG) | [NEW-PKG] ssr: ادغام head/i18n با createApp per-request و پنهان کردن A | `packages/ssr/test/adapter-security.test.ts`, `packages/ssr/test/async-app-owner.test.ts`, `packages/ssr/test/concurrent-isolation.test.ts` … (+15) |

## ب) دسته‌بندی ایشوهایی که باز می‌مانند

| # | دسته | عنوان | دلیل باز‌ماندن |
|---|------|-------|----------------|
| #13 | blocked | [AUDIT] آسیب‌پذیری dev: esbuild ≤ 0.24.2 از طریق vite ≤ 6.4.2 | advisory فقط dev (esbuild ≤0.24.2 از راه vite ≤6.4.2)؛ گیت ممیزی آن را می‌شناسد، ولی تا رفع upstream باز می‌ماند. |
| #39 | work | [PROD-QUALITY] logger مرکزی به‌جای console.* مستقیم (حدود ۳۷۰ فراخوانی | logger مرکزی: رچت جزئی اعمال شده؛ حذف کامل console.* باقی است. |
| #40 | work | [PROD-QUALITY] شکستن فایل‌های بزرگ (auth، runtime/index، crud-engine،  | شکستن فایل‌های بزرگ: بخشی انجام شده؛ فایل‌های باقی‌مانده باز است. |
| #66 | blocked | [SEC] انتشار npm با --provenance و OIDC (بدون توکن بلندمدت) | انتشار واقعی npm با provenance/OIDC نیازمند تصمیم و دسترسی مالک است (متوقف طبق دستور). |
| #67 | blocked | [SEC] بازبینی CSP/webview در vscode-extension و CSP صفحه‌های devtools- | بازبینی امنیتی CSP در vscode/webview نیاز به تأیید انسانی دارد. |
| #97 | blocked | [STABILITY] انتشار devtools-extension در فروشگاه‌های Chrome/Firefox با | انتشار در فروشگاه‌های افزونه نیازمند بازبینی بیرونی است. |
| #176 | epic | [EPIC] ممیزی و رفع باگ‌ها (AUDIT.md) | epic/index/roadmap — آیتم شکست‌خوردنی نیست و باز می‌ماند. |
| #177 | epic | [EPIC] تست و کیفیت کد (PRODUCTION-READINESS بخش ۱ و ۲) | epic/index/roadmap — آیتم شکست‌خوردنی نیست و باز می‌ماند. |
| #178 | epic | [EPIC] معماری، ساختار پکیج‌ها و API عمومی (ARCHITECTURE + PRODUCTION-R | epic/index/roadmap — آیتم شکست‌خوردنی نیست و باز می‌ماند. |
| #179 | epic | [EPIC] امنیت (PRODUCTION-READINESS بخش ۵) | epic/index/roadmap — آیتم شکست‌خوردنی نیست و باز می‌ماند. |
| #180 | epic | [EPIC] بسته‌بندی، انتشار و CI/CD (PRODUCTION-READINESS بخش ۶ و ۷) | epic/index/roadmap — آیتم شکست‌خوردنی نیست و باز می‌ماند. |
| #181 | epic | [EPIC] عملکرد، پایداری، دسترس‌پذیری و i18n (PRODUCTION-READINESS بخش ۸ | epic/index/roadmap — آیتم شکست‌خوردنی نیست و باز می‌ماند. |
| #182 | epic | [EPIC] مستندات، تجربهٔ توسعه‌دهنده، حاکمیت و دموها (PRODUCTION-READINE | epic/index/roadmap — آیتم شکست‌خوردنی نیست و باز می‌ماند. |
| #183 | epic | [EPIC] استانداردسازی سبک و تکمیل قابلیت‌ها (STANDARDIZATION-PLAN.md) | epic/index/roadmap — آیتم شکست‌خوردنی نیست و باز می‌ماند. |
| #184 | epic | [EPIC] پکیج‌های جدید (NEW-PACKAGES-SPEC.md): P0، P1، P2 و مسائل مشترک | epic/index/roadmap — آیتم شکست‌خوردنی نیست و باز می‌ماند. |
| #185 | epic | [ROADMAP] فازبندی اجرا: استانداردسازی (فاز ۰–۵) و ترتیب پیاده‌سازی پکی | epic/index/roadmap — آیتم شکست‌خوردنی نیست و باز می‌ماند. |
| #186 | epic | [INDEX] نگاشت آیتم‌های اسناد (AUDIT/ARCHITECTURE/PRODUCTION-READINESS/ | epic/index/roadmap — آیتم شکست‌خوردنی نیست و باز می‌ماند. |
| #266 | epic | [follow-up][#13] حذف زنجیرهٔ dev-only linkedom → htmlparser2 → domutil | follow-up حذف زنجیرهٔ dev-only (سقف ۲۰۲۷-۰۱-۲۱) تا رفع domutils باز است. |

## ج) وضعیت اجرا (اجرا شد — ۲۰۲۶-۱۲-۲۳)

**مجوز:** مالک در ۲۰۲۶-۱۲-۲۳ (در غیاب خود) صریحاً اجازه داد ایشوهای منسوخ/محلول برچسب
بگیرند و با شاهد بسته شوند و بقیه فقط گزارش شوند؛ اپیک‌ها و آیتم‌های تصمیم‌مالک دست‌نخورده می‌مانند.

### خلاصهٔ اقدام‌ها

- **۴۳ ایشو بسته شد** با کامنت شاهد (فایل تست + جاب CI + اجرای سبز `main`) و برچسب `status:done`.
- فهرست بسته‌شده‌ها: #6 #33 #38 #51 #56 #57 #63 #80 #86 #88 #90 #95 #100 #103 #106 #107
  #109 #110 #111 #112 #113 #114 #118 #119 #120 #132 #139 #151 #152 #153 #154 #155 #156
  #157 #158 #159 #160 #163 #164 #165 #166 #167 #174
- **۱۸ ایشو باز ماند:** #13 #39 #40 #66 #67 #97 #266 (برچسب `blocked`) + اپیک‌های #176–#186.
- روی اپیک‌ها هیچ کامنتی گذاشته نشد و هیچ ایشویی بی‌شاهد بسته نشد (سیاست ثابت پروژه).

### تناقض #6

- `status:in-progress` و `status:done` هم‌زمان روی #6 بودند؛ در این تریاژ `status:in-progress`
  برداشته شد و فقط `status:done` ماند (شاهد: `packages/service-worker/test/sw-listeners.test.ts`).

### بدهی وابستگی

- `scripts/audit-allowlist.json` بازبینی شد: تنها مجازهای ممیزی، **۶ ردیف `domutils`** هستند
  (زنجیرهٔ dev-only: adapter-edge → `linkedom@0.18.15` → `htmlparser2@10.1.0` → `domutils@3.2.2`)،
  همه با سقف **۲۰۲۷-۰۱-۲۱** و پیگیری #266.
- هیچ ردیف prod وجود ندارد؛ دروازه‌های «Dependency audit (prod + dev) & Secret Scan» و
  «Secret scan (Gitleaks)» روی هر PR اجرا می‌شوند.
- **شاهد مسدودشدن در بالادست (۲۰۲۶-۱۲-۲۳):** جاب امنیتی Dependabot برای `domutils`
  (job `1816079150`، run `51264703315`) با پیام
  «`linkedom@0.18.15 requires domutils@^3.2.2 via htmlparser2@10.1.0`» شکست خورد.
  بازبینی زندهٔ رجیستری npm در همان تاریخ: آخرین نسخهٔ `linkedom` هنوز `0.18.15` است
  (وابستگی `htmlparser2@^10.1.0`) و `htmlparser2@12.0.0` روی `domutils@^4.0.2` می‌نشیند که
  به `4.1.2` (غیر آسیب‌پذیر) می‌رسد. پس رفع این بدهی **بدون `overrides`** (ممنوع طبق سیاست
  پروژه) فقط به انتشار بالادست `linkedom` گره خورده است؛ کاری از سمت مخزن برنمی‌آید.

### مسیر انتشار ۲.۰.۰ (کانال RC — DEC-048)

- نسخهٔ pre-release `2.0.0-rc.1` با مشتق dist-tag به `rc` می‌رود (راستی‌آزمایی زندهٔ
  `scripts/lib/release-lane.mjs`: `2.0.0-rc.1 → rc` و `2.0.0 → latest`)، پس هیچ‌گاه جای `latest` را نمی‌زند.
- مسیر تگ/GitHub prerelease `v2.0.0-rc.1` آماده است: تگ روی `main` پس از همین زنجیره
  می‌نشیند و کارهای bundling/attestation در `main.yml` (جاب tag-محور) و `release.yml`
  (OIDC + provenance) از قبل موجودند.
- **انتشار واقعی npm متوقف است** تا تأیید صریح مالک (#66): جاب انتشار در environment
  `release` با reviewer مالک اجرا می‌شود؛ قبل از هر انتشار باید وضعیت همین environment
  (و `prevent_self_review`) بازبینی شود و تأیید دستی مالک ثبت گردد.

### لینک اجراهای سبز `main`

- پس از #269 (``c61fd6a1``): [CI](https://github.com/legionir/zenith-core/actions/runs/51264672263) · [Pages](https://github.com/legionir/zenith-core/actions/runs/51264672296)
- پس از #270 (``ff22f58d``): [CI](https://github.com/legionir/zenith-core/actions/runs/51268957359) · [Pages](https://github.com/legionir/zenith-core/actions/runs/51268957498)
- پس از #271 (این سند): اجرای بعدی `main` (چون این سند در آخرین PR زنجیره است) از صفحهٔ
  [Actions (main)](https://github.com/legionir/zenith-core/actions?query=branch%3Amain) دیده می‌شود.

## د) باقی‌مانده / نیازمند تصمیم مالک

- **انتشار واقعی npm** (`npm publish` با provenance/OIDC) متوقف است؛ Trusted Publisher
  مالک‌محور است و به تأیید صریح مالک نیاز دارد (#66). تا آن زمان فقط تگ/prerelease ساخته می‌شود.
- **سازمان npm (#77)**: بدون دسترسی سازمانی، انتشار مالک‌محور است؛ نیازمند تصمیم مالک.
- **تنش DEC-047 — حل‌شده به‌نفع قفل مطلق:** با `enforce_admins: true` (پروفایل سخت DEC-042)،
  «مرج با CI قرمز» برای admin هم غیرممکن است؛ بهایش از‌بین‌رفتن bypass اضطراری است.
  سند DEC-047 در همین PR به‌روز شد تا با وضعیت زندهٔ `main` یکی باشد.
- **انحراف مستند از مشخصات #80:** `required_approving_review_count: 1`،
  `require_code_owner_reviews: true` و `require_last_push_approval: true` به‌صورت
  `0/false/false` پیاده شده (مخزن تک‌توسعه‌دهنده و بازبینی اجباری = قفل دائم PRها)؛
  در DEC-047 ثبت شد و در صورت تمایل مالک قابل بازبینی است.
- **فلِیک زیرساخت macOS (نه کد):** در run `51229685986` (main@`e62d9ce8`) جاب
  `Unit tests (macos-latest)` پس از ~۱ ساعت و ۵۶ دقیقه انتظار در صف، **بدون اجرای هیچ step**،
  `cancelled` شد؛ ۲۱ جاب دیگر همان run سبز بودند و روی شاخهٔ PR همان جاب روی runner واقعی سبز شد.
  سیاست ثابت: فقط re-run، هرگز skip/ضعیف‌کردن تست. خودکارسازی re-run فعلاً ممکن نیست چون
  `default_workflow_permissions = read` است و توکن workflow اجازهٔ فراخوانی rerun API را ندارد
  (نیازمند تصمیم مالک: تغییر تنظیم مخزن به read/write). شرح کامل در `.github/CI.md` آمد.
- **اپیک‌ها (#176–#186)** و ایشوهای `blocked` (#13 #39 #40 #66 #67 #97 #266) باز می‌مانند.

## هـ) به‌روزرسانی ۲۰۲۶-۱۲-۲۳ (پس از PR #271 — DEC-049)

جدول‌های بخش‌های الف/ب عکس لحظهٔ فاز ۱‌اند. پس از آن:

- **زیر‌ایشو‌ها لینک شدند**: هر ۱۷۰ ایشوی #6–#175 به والد موضوعی (#176–#184) وصل شد؛
  #185 و #186 طبق قاعدهٔ یک‌والدی GitHub فرزندی ندارند.
- **۴ ایشو بسته شد**: #13، #39، #40، #67 (شاهد در کامنت بستن هر کدام).
- **۸ اپیک بسته شد**: #176، #177، #178، #182، #183، #184، #185، #186.
- **۳ اپیک باز ماند** (برچسب `blocked` + معیار بستن): #179 (وابستهٔ #66)، #180 (انتظار
  انتشار RC با تأیید مالک)، #181 (وابستهٔ #97).
- **باز‌ماندهٔ نهایی**: #66، #97، #266 + #179/#180/#181 — جزئیات، دلیل و شرط رفع در
  [`REMAINING-WORK.md`](./REMAINING-WORK.md) و سطح‌بندی در مایلاِستون `post-2.0`.
- ثبت تصمیم: [`DEC-049`](./decisions/DEC-049-epic-closure-and-post-2-0-tiers.md).

## و) به‌روزرسانی ۲۰۲۶-۱۲-۲۳ (پس از PR #272 — DEC-050/DEC-051)

- **PR #272 مرج شد** (`78791fd` روی `main`) پس از سبز شدن هر ۲۳ چک الزامی روی ران PR
  ([51335315397](https://github.com/legionir/zenith-core/actions/runs/51335315397))؛ Pages سبز.
- **بستن شاهددار اعمال شد**: #13، #39، #40، #67 (با شاهد + `status:done`) و اپیک‌های
  #176، #177، #178، #182، #183، #184، #185، #186 (شاهد + معیار پذیرش + `status:done`).
- **#186 پس از پرکردن فاصله‌ها بسته شد**: ۱۳ ایشو بخش `## منبع` گرفتند؛ ۱۰ ردیف بازه‌ای
  به شمارهٔ صریح تبدیل شد؛ بازبینی برنامه‌ای: ۱۷۰ ایشوی ارجاع‌شده، بدون منبع = صفر.
- **باز با معیار بستن (`blocked`)**: #179 (← #66)، #180 (محیط `release` مالک‌محور)،
  #181 (← #97)، #266 (بالادست `linkedom`؛ بازبینی زندهٔ npm: هنوز `0.18.15` با
  `htmlparser2@^10.1.0`؛ سقف allowlist ۲۰۲۷-۰۱-۲۱)، #66، #97.
- **فلِیک macOS**: ریشه رسمی صف مک arm64 در DEC-051 و `REMAINING-WORK.md` ثبت شد؛ سیاست:
  rerun جاب کنسل‌شده، هرگز skip.
