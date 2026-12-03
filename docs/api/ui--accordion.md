# API Reference: `@zenith/ui/accordion`

- **پکیج والد**: `ui` — [`ui.md`](./ui.md)
- **فایل منبع**: `packages/ui/src/accordion.ts`
- **کلید exports**: `./accordion` (ESM-only؛ DEC-027)
- **محیط هدف (`zenith.target`)**: `universal`

## چرا زیرمسیر؟

زیرمسیرهای عمومی برای نگه‌داشتن **بودجهٔ باندل ورودی اصلی** ساخته شده‌اند
(#142): مصرف‌کننده‌ای که فقط این بخش را می‌خواهد، باندل اصلی پکیج را
بار نمی‌کند. شکل و فهرست زیرمسیرها از `scripts/lib/exports-shape.mjs`
(`PUBLIC_SUBPATHS`) می‌آید؛ DEC-036/DEC-037.

## نمادهای صادرشده (Public Surface)

| نام نماد | نوع (Kind) | سطح پایداری |
|----------|------------|-------------|
| `AccordionConfig` | `interface` | `@public` |
| `accordionOptions` | `const` | `@public` |
| `AccordionOptions` | `type` | `@public` |
| `createAccordion` | `function` | `@public` |
