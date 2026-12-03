# API Reference: `@zenith/i18n/internal`

- **پکیج والد**: `i18n` — [`i18n.md`](./i18n.md)
- **فایل منبع**: `packages/i18n/src/internal.ts`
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
| `__resetActiveI18n` | `function` | `@internal` |
| `DetectContext` | `interface` | `@public` |
| `I18n` | `interface` | `@public` |
| `I18nParams` | `type` | `@public` |
| `I18nReadonlySignal` | `interface` | `@public` |
| `I18nSignal` | `interface` | `@public` |
| `Messages` | `type` | `@public` |
| `TCallOptions` | `interface` | `@public` |
