# DEC-063: هستهٔ خالص data-table و زیرمسیر @zenith/data-table/core

- **وضعیت:** پذیرفته‌شده
- **تاریخ:** 2026-12-25
- **مرتبط:** #142, #120, DEC-036, DEC-037

## زمینه

منطق خالص جدول (فیلتور سراسری/ستونی، مرتب‌سازی، صفحه‌بندی، ساخت CSV و پاک‌سازی وضعیت ذخیره‌شده) فقط داخل `@zenith/data-table` و در گرو `@zenith/state` بود؛ دموی انبار (`demos/warehouse/src/logic.js`) کپی دستی همان قواعد را داشت و هر تغییر باید دو جا هم‌راستا می‌شد (خطر واگرایی). از طرف دیگر API ریشهٔ `data-table` و بودجهٔ 4 KB باندل آن (`size-limit`) نباید با توابع اضافه بزرگ‌تر می‌شد و مصرف‌کنندهٔ صرفاً داده‌ای نباید مجبور به وابستگی به `@zenith/state` باشد.

## گزینه‌ها

- **گزینهٔ الف — export از ریشهٔ `@zenith/data-table`** — ساده است اما سطح API ریشه و بودجهٔ 4 KB را می‌شکند و `@zenith/state` را به مصرف‌کننده تحمیل می‌کند.
- **گزینهٔ ب — زیرمسیر `@zenith/data-table/core`** — هستهٔ خالص در `packages/data-table/src/core.ts` بدون import از `@zenith/state`، صادرشده در `package.json` (`./core`)، جدول `PUBLIC_SUBPATHS` در `scripts/lib/exports-shape.mjs`، `src-paths` و alias ویتست.
- **گزینهٔ ج — تکرار کد در دمو و نگه‌داشتن کپی** — واگرایی خاموش و دو پیاده‌سازی از یک قرارداد.

## تصمیم و دلیل

گزینهٔ ب: زیرمسیر عمومی `@zenith/data-table/core` اضافه شد (الگوی DEC-036/DEC-037). `packages/data-table/src/core.ts` با TSDoc `@public` این‌ها را صادر می‌کند: `applyFilters`، `sortRows`، `paginate`، `toCsv`، `sanitizeState`، `compareValues` و تایپ‌های `TableColumnRef`/`TableCsvColumn`/`TableFilterOptions`/`TableSortOptions`/`TablePageOptions`/`TablePageResult`/`TableCsvOptions`/`TableStateSanitizeOptions` (بدون `any`؛ `ColumnFilter`/`ColumnSort`/`DataTableState` type-only re-export). امضاها options-object هستند (`sortRows(rows, { sorts, columns })`، `paginate(rows, { page, pageSize })`، `toCsv(rows, { columns, bom, separator, includeHeaders })`، `sanitizeState(state, { columns, pageSizes })`) و رفتار عیناً با موتور قبلی/دمو یکی است: جستجوی سراسری فقط وقتی search غیرخالی (و `views.ts` وقتی `filtering.globalSearch` خاموش است `''` پاس می‌دهد)، فیلتر ستونی با `getNestedValue` و `String(filter.value).toLowerCase()`، پیش‌فرض `contains`، مرتب‌سازی پایدار چندستونه با `compareValues`، صفحهٔ clampشده به `[1, totalPages]`، پیش‌فرض‌های CSV (`bom=true`, separator `','`, includeHeaders `true`) و `sanitizeState` شامل `source.page === undefined → page=1`، `selectedRows` فقط رشته‌ها، `hiddenColumns` یکتا/معتبر و اپراتورهای ثابت شش‌گانه. `views.ts` (`filteredData`)، `export.ts` (`exportCsv`) و `demos/warehouse/src/logic.js` (re-export با `export { ... } from '@zenith/data-table/core'`) همه از همین هسته استفاده می‌کنند؛ `exportToCSV` تاریخی عمداً جدا ماند. زیرمسیر در `scripts/lib/src-paths.mjs`، `vitest.config.ts` و importmap همگام دموها ثبت شد؛ `dist/core.js`/`dist/core.d.ts` توسط build-package ساخته می‌شود و `docs:api`/`api:report` مستند و snapshot زیرمسیر را بازتولید می‌کنند. ریشهٔ `@zenith/data-table` و بودجهٔ 4 KB دست‌نخورده است.

## پیامدها

- `@zenith/data-table/core` بخشی از سطح عمومی مستندشده است (`docs/api/data-table--core.md`، `api-surface.snapshot.json`، شمارش زیرمسیرها ۱۱→۱۲) و تغییر امضاهای آن تابع قواعد semver/DEC است.
- دموی انبار دیگر کد جدول را تکرار نمی‌کند و تست هویت re-export (`toBe(core.*)`) جلوی واگرایی را می‌گیرد.
- `compareValues` با تگ `@public` در `values.ts` مستند شد؛ `api:strict` باید `@public` روی همهٔ symbols زیرمسیر ببیند.
- تست‌ها: `packages/data-table/test/core.test.ts`، به‌روزرسانی `scripts/test/warehouse-demo.test.mjs` (امضاهای options-object + هویت re-export) و تست محتوایی همین DEC در `scripts/test/rfc-decisions.test.mjs`.
