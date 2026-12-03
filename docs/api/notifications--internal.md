# API Reference: `@zenith/notifications/internal`

- **پکیج والد**: `notifications` — [`notifications.md`](./notifications.md)
- **فایل منبع**: `packages/notifications/src/internal.ts`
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
| `resetNotificationsInternal` | `function` | `@internal` |
