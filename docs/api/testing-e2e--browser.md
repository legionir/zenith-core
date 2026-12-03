# API Reference: `@zenith/testing-e2e/browser`

- **پکیج والد**: `testing-e2e` — [`testing-e2e.md`](./testing-e2e.md)
- **فایل منبع**: `packages/testing-e2e/src/browser.ts`
- **کلید exports**: `./browser` (ESM-only؛ DEC-027)
- **محیط هدف (`zenith.target`)**: `node`

## چرا زیرمسیر؟

زیرمسیرهای عمومی برای نگه‌داشتن **بودجهٔ باندل ورودی اصلی** ساخته شده‌اند
(#142): مصرف‌کننده‌ای که فقط این بخش را می‌خواهد، باندل اصلی پکیج را
بار نمی‌کند. شکل و فهرست زیرمسیرها از `scripts/lib/exports-shape.mjs`
(`PUBLIC_SUBPATHS`) می‌آید؛ DEC-036/DEC-037.

## نمادهای صادرشده (Public Surface)

| نام نماد | نوع (Kind) | سطح پایداری |
|----------|------------|-------------|
| `BrowserMountOptions` | `interface` | `@public` |
| `installTestBridge` | `function` | `@public` |
| `installTestMount` | `function` | `@public` |
| `TEST_BRIDGE_KEY` | `const` | `@public` |
| `TEST_MOUNT_KEY` | `const` | `@public` |
| `TestBridge` | `interface` | `@public` |
| `TestBridgeOptions` | `interface` | `@public` |
| `TestMountController` | `interface` | `@public` |
| `TestPluginModule` | `interface` | `@public` |
