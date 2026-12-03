# API Reference: `@zenith/analytics/legacy`

- **پکیج والد**: `analytics` — [`analytics.md`](./analytics.md)
- **فایل منبع**: `packages/analytics/src/legacy.ts`
- **کلید exports**: `./legacy` (ESM-only؛ DEC-027)
- **محیط هدف (`zenith.target`)**: `universal`

## چرا زیرمسیر؟

زیرمسیرهای عمومی برای نگه‌داشتن **بودجهٔ باندل ورودی اصلی** ساخته شده‌اند
(#142): مصرف‌کننده‌ای که فقط این بخش را می‌خواهد، باندل اصلی پکیج را
بار نمی‌کند. شکل و فهرست زیرمسیرها از `scripts/lib/exports-shape.mjs`
(`PUBLIC_SUBPATHS`) می‌آید؛ DEC-036/DEC-037.

## نمادهای صادرشده (Public Surface)

| نام نماد | نوع (Kind) | سطح پایداری |
|----------|------------|-------------|
| `AnalyticsEvent` | `interface` | `@public` |
| `AnalyticsInstance` | `type` | `@public + @deprecated` |
| `AnalyticsOptions` | `interface` | `@public` |
| `AnalyticsProvider` | `interface` | `@public` |
| `beaconProvider` | `function` | `@public` |
| `consoleProvider` | `function` | `@public` |
| `createAnalytics` | `function` | `@public + @deprecated` |
| `gtagProvider` | `function` | `@public` |
| `plausibleProvider` | `function` | `@public` |
