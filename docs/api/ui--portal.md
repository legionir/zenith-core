# API Reference: `@zenith/ui/portal`

- **پکیج والد**: `ui` — [`ui.md`](./ui.md)
- **فایل منبع**: `packages/ui/src/portal.ts`
- **کلید exports**: `./portal` (ESM-only؛ DEC-027)
- **محیط هدف (`zenith.target`)**: `universal`

## چرا زیرمسیر؟

زیرمسیرهای عمومی برای نگه‌داشتن **بودجهٔ باندل ورودی اصلی** ساخته شده‌اند
(#142): مصرف‌کننده‌ای که فقط این بخش را می‌خواهد، باندل اصلی پکیج را
بار نمی‌کند. شکل و فهرست زیرمسیرها از `scripts/lib/exports-shape.mjs`
(`PUBLIC_SUBPATHS`) می‌آید؛ DEC-036/DEC-037.

## نمادهای صادرشده (Public Surface)

| نام نماد | نوع (Kind) | سطح پایداری |
|----------|------------|-------------|
| `createPortal` | `function` | `@public` |
| `PortalConfig` | `interface` | `@public` |
| `portalOptions` | `const` | `@public` |
| `PortalOptions` | `interface` | `@public` |
| `processPortal` | `function` | `@public + @deprecated` |
