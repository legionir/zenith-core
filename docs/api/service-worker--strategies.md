# API Reference: `@zenith/service-worker/strategies`

- **پکیج والد**: `service-worker` — [`service-worker.md`](./service-worker.md)
- **فایل منبع**: `packages/service-worker/src/strategies.ts`
- **کلید exports**: `./strategies` (ESM-only؛ DEC-027)
- **محیط هدف (`zenith.target`)**: `worker`

## چرا زیرمسیر؟

زیرمسیرهای عمومی برای نگه‌داشتن **بودجهٔ باندل ورودی اصلی** ساخته شده‌اند
(#142): مصرف‌کننده‌ای که فقط این بخش را می‌خواهد، باندل اصلی پکیج را
بار نمی‌کند. شکل و فهرست زیرمسیرها از `scripts/lib/exports-shape.mjs`
(`PUBLIC_SUBPATHS`) می‌آید؛ DEC-036/DEC-037.

## نمادهای صادرشده (Public Surface)

| نام نماد | نوع (Kind) | سطح پایداری |
|----------|------------|-------------|
| `applyStrategy` | `function` | `@public` |
| `cacheFirst` | `function` | `@public` |
| `cacheOnly` | `function` | `@public` |
| `CacheStrategyName` | `type` | `@public` |
| `CacheStrategyOptions` | `interface` | `@public` |
| `cacheStrategyOptionsSchema` | `const` | `@public` |
| `cacheThenNetwork` | `function` | `@public` |
| `networkFirst` | `function` | `@public` |
| `networkOnly` | `function` | `@public` |
| `staleWhileRevalidate` | `function` | `@public` |
