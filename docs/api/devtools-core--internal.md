# API Reference: `@zenith/devtools-core/internal`

- **پکیج والد**: `devtools-core` — [`devtools-core.md`](./devtools-core.md)
- **فایل منبع**: `packages/devtools-core/src/internal.ts`
- **کلید exports**: `./internal` (ESM-only؛ DEC-027)
- **محیط هدف (`zenith.target`)**: `universal`

## چرا زیرمسیر؟

زیرمسیرهای عمومی برای نگه‌داشتن **بودجهٔ باندل ورودی اصلی** ساخته شده‌اند
(#142): مصرف‌کننده‌ای که فقط این بخش را می‌خواهد، باندل اصلی پکیج را
بار نمی‌کند. شکل و فهرست زیرمسیرها از `scripts/lib/exports-shape.mjs`
(`PUBLIC_SUBPATHS`) می‌آید؛ DEC-036/DEC-037.

## نمادهای صادرشده (Public Surface)

| نام نماد | نوع (Kind) | سطح پایداری |
|----------|------------|-------------|
| `clearDevtoolsRegistryInternal` | `function` | `@internal` |
| `devtoolsCoreOptions` | `const` | `@internal` |
| `DevtoolsCoreOptions` | `interface` | `@public` |
