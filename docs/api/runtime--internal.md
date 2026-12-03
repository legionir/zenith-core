# API Reference: `@zenith/runtime/internal`

- **پکیج والد**: `runtime` — [`runtime.md`](./runtime.md)
- **فایل منبع**: `packages/runtime/src/internal.ts`
- **کلید exports**: `./internal` (ESM-only؛ DEC-027)
- **محیط هدف (`zenith.target`)**: `browser`

## چرا زیرمسیر؟

زیرمسیرهای عمومی برای نگه‌داشتن **بودجهٔ باندل ورودی اصلی** ساخته شده‌اند
(#142): مصرف‌کننده‌ای که فقط این بخش را می‌خواهد، باندل اصلی پکیج را
بار نمی‌کند. شکل و فهرست زیرمسیرها از `scripts/lib/exports-shape.mjs`
(`PUBLIC_SUBPATHS`) می‌آید؛ DEC-036/DEC-037.

## نمادهای صادرشده (Public Surface)

| نام نماد | نوع (Kind) | سطح پایداری |
|----------|------------|-------------|
| `CompiledExpr` | `type` | `@public` |
| `DisposeFn` | `type` | `@public` |
| `hydrateBind` | `function` | `@internal` |
| `hydrateBindExpr` | `function` | `@internal` |
| `hydrateHtml` | `function` | `@internal` |
| `hydrateHtmlExpr` | `function` | `@internal` |
| `hydrateHtmlTrusted` | `function` | `@internal` |
| `hydrateIf` | `function` | `@internal` |
| `hydrateModel` | `function` | `@internal` |
| `hydrateShow` | `function` | `@internal` |
| `hydrateShowExpr` | `function` | `@internal` |
| `hydrateText` | `function` | `@internal` |
| `hydrateTextExpr` | `function` | `@internal` |
