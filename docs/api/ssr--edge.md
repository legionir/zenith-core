# API Reference: `@zenith/ssr/edge`

- **پکیج والد**: `ssr` — [`ssr.md`](./ssr.md)
- **فایل منبع**: `packages/ssr/src/edge.ts`
- **کلید exports**: `./edge` (ESM-only؛ DEC-027)
- **محیط هدف (`zenith.target`)**: `node`

## چرا زیرمسیر؟

زیرمسیرهای عمومی برای نگه‌داشتن **بودجهٔ باندل ورودی اصلی** ساخته شده‌اند
(#142): مصرف‌کننده‌ای که فقط این بخش را می‌خواهد، باندل اصلی پکیج را
بار نمی‌کند. شکل و فهرست زیرمسیرها از `scripts/lib/exports-shape.mjs`
(`PUBLIC_SUBPATHS`) می‌آید؛ DEC-036/DEC-037.

## نمادهای صادرشده (Public Surface)

| نام نماد | نوع (Kind) | سطح پایداری |
|----------|------------|-------------|
| `cloneRequestState` | `function` | `@public` |
| `EdgeI18nInput` | `interface` | `@public` |
| `EdgeRenderContext` | `interface` | `@public` |
| `EdgeRenderOptions` | `interface` | `@public` |
| `EdgeRenderResult` | `interface` | `@public` |
| `renderToString` | `function` | `@public` |
| `RequestStateOptions` | `interface` | `@public` |
