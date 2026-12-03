# API Reference: `@zenith/ui/date-picker`

- **پکیج والد**: `ui` — [`ui.md`](./ui.md)
- **فایل منبع**: `packages/ui/src/date-picker.ts`
- **کلید exports**: `./date-picker` (ESM-only؛ DEC-027)
- **محیط هدف (`zenith.target`)**: `universal`

## چرا زیرمسیر؟

زیرمسیرهای عمومی برای نگه‌داشتن **بودجهٔ باندل ورودی اصلی** ساخته شده‌اند
(#142): مصرف‌کننده‌ای که فقط این بخش را می‌خواهد، باندل اصلی پکیج را
بار نمی‌کند. شکل و فهرست زیرمسیرها از `scripts/lib/exports-shape.mjs`
(`PUBLIC_SUBPATHS`) می‌آید؛ DEC-036/DEC-037.

## نمادهای صادرشده (Public Surface)

| نام نماد | نوع (Kind) | سطح پایداری |
|----------|------------|-------------|
| `createDatePicker` | `function` | `@public` |
| `DatePickerCalendar` | `type` | `@public` |
| `DatePickerChange` | `interface` | `@public` |
| `DatePickerConfig` | `interface` | `@public` |
| `DatePickerConstructor` | `interface` | `@public` |
| `DatePickerController` | `interface` | `@public` |
| `DatePickerElement` | `interface` | `@public` |
| `datePickerOptions` | `const` | `@public` |
| `DatePickerOptions` | `type` | `@public` |
| `processDatePicker` | `function` | `@public` |
| `ZenDatePicker` | `class` | `@public` |
