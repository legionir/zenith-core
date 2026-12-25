// scripts/lib/src-paths.mjs — shared by typecheck-all.mjs and check-docs-examples.mjs.
// Paths are relative to a temp dir one level under the repo root (.tsbuild/, .docexamples/).

/**
 * نگاشت یکتای `@zenith/*` → src برای همهٔ passهای typecheck (هرگز dist).
 * زیرمسیرها باید همراه پکیج‌شان اضافه شوند (زیرمسیرِ ناموجود = شکست CI).
 *
 * چرا ورودیِ عام به فایل اشاره می‌کند، نه به دایرکتوری؟
 * این همان قراردادِ بقیهٔ repo است (check-docs-examples.mjs،
 * tsconfig.depcruise.json، architecture-layers.test.mjs): نگاشت به
 * `src/index.ts` زیر Bundler و NodeNext یکسان حل می‌شود، در حالی که
 * نگاشتِ دایرکتوری تحت NodeNext هرگز به `index.ts` نمی‌رسد (Node ESM
 * برای دایرکتوری index lookup نمی‌کند). روی checkout تازه (بدون dist)
 * همین باعث TS2307 برای `@zenith/compiler` در language-server می‌شد،
 * در حالی که به‌صورت محلی همیشه سبز بود چون dist از بیلدهای قبلی سر
 * جایش بود. (CI 2026-12-03: نه پکیج، TS2307 برای `@zenith/compiler`
 * و سه زیرمسیر `@zenith/ui/...`.) توجه: نرمال‌سازیِ moduleResolution
 * در typecheckConfigFor هم لازم است — وگرنه سورسِ وابستگی‌ها زیر
 * NodeNext TS2835 می‌گیرند؛ شرحش همان‌جاست.
 */
export const SRC_PATHS = {
  // Every @zenith/<name> resolves to that package's src entry.
  // NOTE: a FILE target (not a directory) — see the comment above.
  '@zenith/*': ['../packages/*/src/index.ts'],
  // Subpath exports that exist today (see vitest.config.ts #27).
  '@zenith/router/node': ['../packages/router/src/node.ts'],
  '@zenith/errors/internal': ['../packages/errors/src/internal.ts'],
  '@zenith/state/internal': ['../packages/state/src/internal.ts'],
  '@zenith/ssr/internal': ['../packages/ssr/src/internal.ts'],
  '@zenith/expressions/internal': ['../packages/expressions/src/internal.ts'],
  '@zenith/auth/internal': ['../packages/auth/src/internal.ts'],
  '@zenith/cache/internal': ['../packages/cache/src/internal.ts'],
  '@zenith/devtools-core/internal': ['../packages/devtools-core/src/internal.ts'],
  '@zenith/i18n/internal': ['../packages/i18n/src/internal.ts'],
  '@zenith/notifications/internal': ['../packages/notifications/src/internal.ts'],
  '@zenith/shared/internal': ['../packages/shared/src/internal.ts'],
  '@zenith/scheduler/internal': ['../packages/scheduler/src/internal.ts'],
  '@zenith/runtime/internal': ['../packages/runtime/src/internal.ts'],
  '@zenith/ssr/edge': ['../packages/ssr/src/edge.ts'],
  '@zenith/service-worker/strategies': ['../packages/service-worker/src/strategies.ts'],
  '@zenith/service-worker/sw': ['../packages/service-worker/src/sw.ts'],
  // #142 — زیرمسیرهای @zenith/schema (SPEC §۲.۲).
  '@zenith/schema/zod': ['../packages/schema/src/zod.ts'],
  '@zenith/schema/json-schema': ['../packages/schema/src/json-schema.ts'],
  // #120 — مسیر مشترک خواندن attribute (بودجهٔ ۴KB باندل اصلی، DEC-036 پیوست الف).
  '@zenith/schema/attr': ['../packages/schema/src/attr.ts'],
  // DX item 11 (DEC-063) — هستهٔ خالص data-table بدون @zenith/state.
  '@zenith/data-table/core': ['../packages/data-table/src/core.ts'],
  '@zenith/storage/signal': ['../packages/storage/src/signal.ts'],
  // #57 — ورودی dual برنامهٔ CLI (بدون side-effectِ runCli ورودی اصلی).
  '@zenith/cli/program': ['../packages/cli/src/program.ts'],
  '@zenith/testing-e2e/browser': ['../packages/testing-e2e/src/browser.ts'],
  '@zenith/analytics/legacy': ['../packages/analytics/src/legacy.ts'],
  '@zenith/realtime/testing': ['../packages/realtime/src/testing.ts'],
  '@zenith/realtime/legacy': ['../packages/realtime/src/legacy.ts'],
  '@zenith/unplugin-zenith/vite': ['../packages/unplugin-zenith/src/vite.ts'],
  '@zenith/unplugin-zenith/rollup': ['../packages/unplugin-zenith/src/rollup.ts'],
  '@zenith/unplugin-zenith/webpack': ['../packages/unplugin-zenith/src/webpack.ts'],
  '@zenith/unplugin-zenith/esbuild': ['../packages/unplugin-zenith/src/esbuild.ts'],
  '@zenith/unplugin-zenith/rspack': ['../packages/unplugin-zenith/src/rspack.ts'],
  // زیرمسیرهای @zenith/ui — هر ده‌تا در exports map هست؛ runtime سه‌تایش را
  // import می‌کند (date-picker/portal/position) و بدون این ورودی‌ها زیر
  // نگاشتِ عام به `packages/ui/<sub>/src` (ناموجود) می‌افتادند.
  '@zenith/ui/date-picker': ['../packages/ui/src/date-picker.ts'],
  '@zenith/ui/portal': ['../packages/ui/src/portal.ts'],
  '@zenith/ui/position': ['../packages/ui/src/position.ts'],
  '@zenith/ui/dialog': ['../packages/ui/src/dialog.ts'],
  '@zenith/ui/popover': ['../packages/ui/src/popover.ts'],
  '@zenith/ui/tooltip': ['../packages/ui/src/tooltip.ts'],
  '@zenith/ui/tabs': ['../packages/ui/src/tabs.ts'],
  '@zenith/ui/menu': ['../packages/ui/src/menu.ts'],
  '@zenith/ui/accordion': ['../packages/ui/src/accordion.ts'],
  '@zenith/ui/combobox': ['../packages/ui/src/combobox.ts'],
  // زیرمسیر @zenith/mock/worker.
  '@zenith/mock/worker': ['../packages/mock/src/worker.ts'],
  // زیرمسیرهای @zenith/zenith (ورودی‌های فرعیِ بستهٔ اصلی).
  '@zenith/zenith/core': ['../packages/zenith/src/core.ts'],
  '@zenith/zenith/ssr': ['../packages/zenith/src/ssr.ts'],
  '@zenith/zenith/testing': ['../packages/zenith/src/testing.ts'],
  '@zenith/zenith/browser': ['../packages/zenith/src/browser.ts'],
  '@zenith/zenith/presets/minimal': ['../packages/zenith/src/presets/minimal.ts'],
  '@zenith/zenith/presets/spa': ['../packages/zenith/src/presets/spa.ts'],
  '@zenith/zenith/presets/full': ['../packages/zenith/src/presets/full.ts'],
};
