# API Reference: `@zenith/realtime/legacy`

- **پکیج والد**: `realtime` — [`realtime.md`](./realtime.md)
- **فایل منبع**: `packages/realtime/src/legacy.ts`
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
| `createRealtime` | `function` | `@public + @deprecated` |
| `createSSE` | `function` | `@public + @deprecated` |
| `createWebSocket` | `function` | `@public + @deprecated` |
| `RealtimeClient` | `interface` | `@public + @deprecated` |
| `RealtimeOptions` | `interface` | `@public` |
| `RealtimeStatus` | `type` | `@public` |
