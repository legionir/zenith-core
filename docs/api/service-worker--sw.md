# API Reference: `@zenith/service-worker/sw`

- **پکیج والد**: `service-worker` — [`service-worker.md`](./service-worker.md)
- **فایل منبع**: `packages/service-worker/src/sw.ts`
- **کلید exports**: `./sw` (ESM-only؛ DEC-027)
- **محیط هدف (`zenith.target`)**: `worker`

## چرا زیرمسیر؟

زیرمسیرهای عمومی برای نگه‌داشتن **بودجهٔ باندل ورودی اصلی** ساخته شده‌اند
(#142): مصرف‌کننده‌ای که فقط این بخش را می‌خواهد، باندل اصلی پکیج را
بار نمی‌کند. شکل و فهرست زیرمسیرها از `scripts/lib/exports-shape.mjs`
(`PUBLIC_SUBPATHS`) می‌آید؛ DEC-036/DEC-037.

## نمادهای صادرشده (Public Surface)

| نام نماد | نوع (Kind) | سطح پایداری |
|----------|------------|-------------|
| `cleanupSWListeners` | `function` | `@public` |
| `getConfig` | `function` | `@public` |
| `getQueueSize` | `function` | `@public` |
| `resolveSWRuntimeConfig` | `const` | `@public` |
| `RouteMatcher` | `interface` | `@public` |
| `routeMatcherOptions` | `const` | `@public` |
| `setupKillSwitchSW` | `function` | `@public` |
| `setupSW` | `function` | `@public` |
| `SW_RUNTIME_CONFIG_DEFAULTS` | `const` | `@public` |
| `SWRuntimeConfig` | `interface` | `@public` |
| `swRuntimeConfigOptions` | `const` | `@public` |
| `swRuntimeConfigSchema` | `const` | `@public` |
