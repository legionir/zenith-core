# API Reference: `@zenith/data-table/core`

- **پکیج والد**: `data-table` — [`data-table.md`](./data-table.md)
- **فایل منبع**: `packages/data-table/src/core.ts`
- **کلید exports**: `./core` (ESM-only؛ DEC-027)
- **محیط هدف (`zenith.target`)**: `browser`

## چرا زیرمسیر؟

زیرمسیرهای عمومی برای نگه‌داشتن **بودجهٔ باندل ورودی اصلی** ساخته شده‌اند
(#142): مصرف‌کننده‌ای که فقط این بخش را می‌خواهد، باندل اصلی پکیج را
بار نمی‌کند. شکل و فهرست زیرمسیرها از `scripts/lib/exports-shape.mjs`
(`PUBLIC_SUBPATHS`) می‌آید؛ DEC-036/DEC-037.

## نمادهای صادرشده (Public Surface)

| نام نماد | نوع (Kind) | سطح پایداری |
|----------|------------|-------------|
| `applyFilters` | `function` | `@public` |
| `ColumnFilter` | `interface` | `@public` |
| `ColumnSort` | `interface` | `@public` |
| `compareValues` | `function` | `@public` |
| `DataTableState` | `interface` | `@public` |
| `paginate` | `function` | `@public` |
| `sanitizeState` | `function` | `@public` |
| `sortRows` | `function` | `@public` |
| `TableColumnRef` | `interface` | `@public` |
| `TableCsvColumn` | `interface` | `@public` |
| `TableCsvOptions` | `interface` | `@public` |
| `TableFilterOptions` | `interface` | `@public` |
| `TablePageOptions` | `interface` | `@public` |
| `TablePageResult` | `interface` | `@public` |
| `TableSortOptions` | `interface` | `@public` |
| `TableStateSanitizeOptions` | `interface` | `@public` |
| `toCsv` | `function` | `@public` |
