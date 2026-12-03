# API Reference: `@zenith/ssr/internal`

- **پکیج والد**: `ssr` — [`ssr.md`](./ssr.md)
- **فایل منبع**: `packages/ssr/src/internal.ts`
- **کلید exports**: `./internal` (ESM-only؛ DEC-027)
- **محیط هدف (`zenith.target`)**: `node`

## چرا زیرمسیر؟

زیرمسیرهای عمومی برای نگه‌داشتن **بودجهٔ باندل ورودی اصلی** ساخته شده‌اند
(#142): مصرف‌کننده‌ای که فقط این بخش را می‌خواهد، باندل اصلی پکیج را
بار نمی‌کند. شکل و فهرست زیرمسیرها از `scripts/lib/exports-shape.mjs`
(`PUBLIC_SUBPATHS`) می‌آید؛ DEC-036/DEC-037.

## نمادهای صادرشده (Public Surface)

| نام نماد | نوع (Kind) | سطح پایداری |
|----------|------------|-------------|
| `AsyncContextStore` | `interface` | `@unclassified` |
| `createAsyncContextStore` | `function` | `@internal` |
| `domAls` | `const` | `@internal` |
| `DOMGlobals` | `interface` | `@internal` |
| `getDOMGlobals` | `function` | `@internal` |
| `getSSRRuntimeEnv` | `function` | `@internal` |
| `installDOMGlobalGetters` | `function` | `@internal` |
| `isAsyncLocalStorageAvailable` | `function` | `@internal` |
