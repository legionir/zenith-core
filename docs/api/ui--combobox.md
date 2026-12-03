# API Reference: `@zenith/ui/combobox`

- **پکیج والد**: `ui` — [`ui.md`](./ui.md)
- **فایل منبع**: `packages/ui/src/combobox.ts`
- **کلید exports**: `./combobox` (ESM-only؛ DEC-027)
- **محیط هدف (`zenith.target`)**: `universal`

## چرا زیرمسیر؟

زیرمسیرهای عمومی برای نگه‌داشتن **بودجهٔ باندل ورودی اصلی** ساخته شده‌اند
(#142): مصرف‌کننده‌ای که فقط این بخش را می‌خواهد، باندل اصلی پکیج را
بار نمی‌کند. شکل و فهرست زیرمسیرها از `scripts/lib/exports-shape.mjs`
(`PUBLIC_SUBPATHS`) می‌آید؛ DEC-036/DEC-037.

## نمادهای صادرشده (Public Surface)

| نام نماد | نوع (Kind) | سطح پایداری |
|----------|------------|-------------|
| `ComboboxConfig` | `interface` | `@public` |
| `ComboboxOption` | `interface` | `@public` |
| `comboboxOptions` | `const` | `@public` |
| `ComboboxOptions` | `type` | `@public` |
| `ComboboxSource` | `type` | `@public` |
| `createCombobox` | `function` | `@public` |
