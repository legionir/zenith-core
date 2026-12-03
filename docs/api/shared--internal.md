# API Reference: `@zenith/shared/internal`

- **پکیج والد**: `shared` — [`shared.md`](./shared.md)
- **فایل منبع**: `packages/shared/src/internal.ts`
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
| `Cleanup` | `type` | `@public` |
| `Disposable` | `interface` | `@public` |
| `ReferenceRegistry` | `interface` | `@public` |
| `registerRegistryOwnerProvider` | `function` | `@internal` |
| `RegistryOwner` | `interface` | `@internal` |
