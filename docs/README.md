# 📚 مستندات رسمی Zenith Framework v2.0.0

Zenith یک فریم‌ورک فرانت‌اند نوآورانه با رویکرد **HTML-First** و معماری مبتنی بر **Signal** بدون Virtual DOM است.

## 📖 فهرست مستندات API

مرجع تفصیلی هر پکیج در `docs/api/<package>.md` (تولیدشده از روی TSDoc سورس) قرار دارد؛ جدول زیر مسیرهای اصلی را بر اساس لایه دسته‌بندی می‌کند.

### L0 — بنیاد
- [errors](./api/errors.md) · [shared](./api/shared.md) · [logger](./api/logger.md) · [cache](./api/cache.md)
- [scheduler](./api/scheduler.md) · [security](./api/security.md) · [schema](./api/schema.md)
- [storage](./api/storage.md) · [jalali](./api/jalali.md)

### L1 — Reactivity و Core AST
- [state — signal / computed / effect / batch / createRoot](./api/state.md)
- [expressions — evaluator امن بدون eval](./api/expressions.md)
- [dependency-graph](./api/dependency-graph.md) · [devtools-core](./api/devtools-core.md)

### L2 — سرویس‌ها و قابلیت‌ها
- [router](./api/router.md) · [events](./api/events.md) · [actions](./api/actions.md) · [components](./api/components.md)
- [resource](./api/resource.md) · [data](./api/data.md) · [http](./api/http.md)
- [auth](./api/auth.md) · [auth-oauth](./api/auth-oauth.md) · [permission](./api/permission.md)
- [store](./api/store.md) · [form](./api/form.md) · [notifications](./api/notifications.md) · [error-boundary](./api/error-boundary.md)
- [suspense](./api/suspense.md) · [transition](./api/transition.md) · [virtual-list](./api/virtual-list.md) · [data-table](./api/data-table.md)
- [i18n](./api/i18n.md) · [a11y](./api/a11y.md) · [head](./api/head.md) · [ui](./api/ui.md)
- [realtime](./api/realtime.md) · [analytics](./api/analytics.md) · [theme](./api/theme.md)
- [feature-flags](./api/feature-flags.md) · [charts](./api/charts.md) · [icons](./api/icons.md)

### L3 — Runtime و SSR
- [runtime-core — createApp، چرخهٔ عمر، provide/inject](./api/runtime-core.md)
- [runtime — Zen.start / Zen.stop، دایرکتیوها، hydration](./api/runtime.md)
- [ssr — renderToString، renderToStream، renderToReadableStream، hydrate](./api/ssr.md)

### L4 — یکپارچه‌ها و تست
- [stateful](./api/stateful.md) · [crud](./api/crud.md) · [service-worker](./api/service-worker.md)
- [devtools](./api/devtools.md) · [testing](./api/testing.md) · [mock](./api/mock.md)
- [adapter-node](./api/adapter-node.md) · [adapter-edge](./api/adapter-edge.md) · [ssg](./api/ssg.md)

### L5 — چتر یکپارچه
- [zenith — createZenith و پریست‌های minimal / spa / full](./api/zenith.md)

### Tooling
- [compiler](./api/compiler.md) · [vite-plugin](./api/vite-plugin.md) · [unplugin-zenith](./api/unplugin-zenith.md)
- [cli](./api/cli.md) · [codemod](./api/codemod.md) · [templates](./api/templates.md) · [create-zenith](./api/create-zenith.md)
- [language-server](./api/language-server.md) · [eslint-plugin](./api/eslint-plugin.md)
- [testing-e2e](./api/testing-e2e.md) · [devtools-extension/README](../tools/devtools-extension/README.md) · [vscode-extension/README](../tools/vscode-extension/README.md)

### مدیریت خطا و مفاهیم
- [error-management — مدیریت خطای یکپارچه](./api/error-management.md) · [ERROR-CODES](./ERROR-CODES.md) · [docs/errors](./errors/README.md)
- [API-CONVENTIONS](./API-CONVENTIONS.md) · [ATTRIBUTE-GRAMMAR](./ATTRIBUTE-GRAMMAR.md) · [OPTIONS-REFERENCE](./OPTIONS-REFERENCE.md)

### مرجع کامل
- [فهرست کامل API پکیج‌ها (تولیدشده، `#103`)](./api/INDEX.md) — شامل زیرمسیرها و نوع‌های داخلی/عمومی هر پکیج
- [نسخهٔ وب مرجع API (TypeDoc، روی Pages)](https://legionir.github.io/zenith-core/api/)

### قراردادها
- [📐 قرارداد API (API-CONVENTIONS) — نام‌گذاری، الگوی ساخت، فعل‌ها، ورودی واکنشی](./API-CONVENTIONS.md)
- [🧾 گرامر attributeها و رویدادها (ATTRIBUTE-GRAMMAR) — قواعد zen-*، DirectiveMeta، zenith.meta.json](./ATTRIBUTE-GRAMMAR.md)
- [🧱 معماری لایه‌ای L0–L5 (ARCHITECTURE-LAYERS)](./ARCHITECTURE-LAYERS.md)
- [🔍 جدول ردیابی باگ‌ها و بهبودها (TRACEABILITY)](./TRACEABILITY.md)
- [🛡️ بستهٔ ممیزی امنیتی (AUDIT-PACKAGE)](./security/AUDIT-PACKAGE.md)
- [📦 ممیزی نام و اسکوپ npm (NPM-SCOPE-AUDIT)](./release/NPM-SCOPE-AUDIT.md)
- [🧭 کدهای خطا و صفحهٔ هر کد (ERROR-CODES + docs/errors)](./errors/README.md)
- [✅ مثال‌های مستندات با راستی‌آزمایی CI (DOC-EXAMPLES)](./DOC-EXAMPLES.md)
- [🧩 تصمیم‌های معماری (ADR, MADR)](./adr/README.md)
- [🗺️ نمودار وابستگی و معماری اجرایی (تولیدشده)](./ARCHITECTURE-GRAPH.md)
- [👀 استاندارد و فرایند بازبینی کد (CODE-REVIEW)](./CODE-REVIEW.md)
- [🧮 تریاژ ایشوهای باز و شاهد بستن (ISSUE-TRIAGE, `#80`)](./ISSUE-TRIAGE.md)
- [🧭 کارهای باقی‌مانده و سطح‌بندی پس از 2.0.0 (REMAINING-WORK, `#80`/DEC-049)](./REMAINING-WORK.md)

## 🚀 شروع سریع

> **حداقل نسخهٔ Node:** `>=18.19` (تمام ۶۴ پکیج npm‌نشدهٔ ورک‌اسپیس + ریشه؛ DEC-007، #141/#142/#143/#144/#146).
> `process.getBuiltinModule` برای ایزولاسیون per-request روتر در SSR به همین
> نسخه نیاز دارد. CI روی ماتریس Node 18 (به‌عنوان کف) و 22 (LTS) اجرا می‌شود.

> **نصب:** تا انتشار رسمی پکیج‌ها روی npm (#66) از سورس ورک‌اسپیس (`npm ci && npm run build && npm run build:browser`) یا `npm link` پکیج‌ها/باندل‌های مرورگری استفاده کنید. پس از انتشار، نام پکیج‌های اصلی `@zenith/state` و `@zenith/runtime` (و پکیج چتر `zenith`) خواهد بود.

```bash
# پس از انتشار npm: نصب پکیج‌های اصلی
npm install @zenith/state @zenith/runtime
```

```typescript
import { signal, effect, computed, createRoot } from '@zenith/state';
import { Zen } from '@zenith/runtime';

// ایجاد یک سیگنال واکنش‌گرا
const count = signal(0);

// ایجاد یک مقدار مشتق‌شده
const double = computed(() => count.get() * 2);

// اجرای کد در هر تغییر
effect(() => {
  console.log(`Count: ${count.get()}, Double: ${double.get()}`);
});

// راه‌اندازی اپلیکیشن (root یک HTMLElement است، نه selector رشته‌ای)
Zen.start(document.getElementById('app')!, { count, double });
```

## 🧠 مفاهیم کلیدی

### Signal
یک کانتینر واکنش‌گرا برای مقادیر است. وقتی مقدارش تغییر می‌کند، تمام وابسته‌ها به طور خودکار مطلع می‌شوند.

### Effect
تابعی است که هر بار سیگنال‌هایی که از داخلش دسترسی می‌گیرند تغییر کنند، دوباره اجرا می‌شود.

### Owner Tree
ساختار درختی برای مدیریت چرخه حیات افکت‌ها و محاسبات. وقتی یک Owner پاک می‌شود، تمام زیرمجموعه‌هایش هم پاک می‌شوند و از نشت حافظه جلوگیری می‌شود.

## 📋 وضعیت فعلی

- ✅ هسته Reactivity پایدار و تست‌شده
- ✅ سیستم Owner Tree و مدیریت چرخه حیات
- ✅ Build Pipeline استاندارد
- ✅ امنیت Expression Engine تضمین شده
- ✅ Scheduler بهینه شده
- ✅ SSR کامل با پشتیبانی از Streaming
- ✅ DevTools API استاندارد
- ✅ ابزارهای تست‌پذیری حرفه‌ای

## 🛠️ دستورهای توسعه / Development Commands

از ریشهٔ مخزن (پس از `npm ci`) این دستورها در دسترس‌اند:

| Command | Purpose |
| --- | --- |
| `npm run build` | Build all workspace packages (esbuild + `tsc` declarations) |
| `npm run typecheck` | Type-check every package (`scripts/typecheck-all.mjs`) |
| `npm test` | Run the vitest suite (`packages/*/test/**/*.test.ts`) |
| `npm run test:coverage` | Tests + v8 coverage with the ≥70% statements gate on core packages |
| `npm run test:watch` | Vitest watch mode |
| `npm run lint` | ESLint 9 flat config (typed linting via `tsconfig.eslint.json`) |
| `npm run lint:fix` | ESLint with autofix |
| `npm run format` | Prettier write (HTML/Markdown excluded via `.prettierignore`) |
| `npm run format:check` | Prettier check (CI-enforced) |
| `npm run test:e2e` | Playwright Chromium smoke against the built ESM bundles (`e2e/`) |
| `npm run publint` | publint over all packages (fails on packaging errors) |
| `npm run size` | size-limit gzip budgets (`.size-limit.json`) |
| `npm run deps` | dependency-cruiser cycle/devDep gate (`.dependency-cruiser.cjs`) |

CI (`.github/workflows/main.yml`) روی push به `main`، تگ‌های `v*` و هر PR هر gate را در یک job موازی جدا اجرا می‌کند: lint، format، typecheck، unit+coverage، audit، dependency-graph، build (Node 18/22)، publint، size-budget و browser-e2e؛ جزئیات در `.github/CI.md` و تصمیم در `docs/decisions/DEC-004-ci-pipeline.md` (همچنین DEC-003 و DEC-002).

## 🤝 مشارکت
برای گزارش باگ یا درخواست ویژگی از Issue Tracker استفاده کنید. راهنمای کامل
مشارکت در [`CONTRIBUTING.md`](../CONTRIBUTING.md) آمده است.

اسناد جامعه و حکمرانی: [آیین‌نامهٔ رفتار](../CODE_OF_CONDUCT.md) ·
[حاکمیت پروژه](../GOVERNANCE.md) · [نقشهٔ راه](../ROADMAP.md) ·
[نگه‌دارندگان](../MAINTAINERS.md)

🔒 برای گزارش **آسیب‌پذیری امنیتی** هرگز issue عمومی باز نکنید؛ سیاست و کانال
گزارش خصوصی در [`SECURITY.md`](../SECURITY.md) آمده است. مراحل دستی باقی‌مانده
(فعال‌سازی Private vulnerability reporting) در [`docs/MANUAL-STEPS.md`](MANUAL-STEPS.md) ثبت شده است.
