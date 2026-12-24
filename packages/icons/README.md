# @zenith/icons

رجیستری آیکن SVG با پاک‌سازی امن و دایرکتیو `zen-icon` (لایهٔ L2، `#170`).

- رجیستری قابل‌گسترش با مجموعه‌های نام‌دار و `prefix` (Fallback به رجیستری پیش‌فرض).
- رندر به‌صورت رشتهٔ SVG (بدون DOM) با `role="img"` + `aria-label` هنگام داشتن label و `aria-hidden="true"` در غیر این صورت.
- بدنهٔ هر آیکن پیش از رندر با `@zenith/security.sanitizeHTML` و سپس حذف `script`/`foreignObject`/`on*` پاک می‌شود.

## نصب و ورود

```bash
npm install @zenith/icons
```

```ts
import {
  registerIcons, defineIconSet, getIcon, hasIcon, listIcons, unregisterIcon,
  renderIcon, sanitizeIconBody, processIcon, BASIC_ICONS,
} from '@zenith/icons';
```

## شروع سریع

```ts test
import { BASIC_ICONS, registerIcons, renderIcon } from '@zenith/icons';

// مجموعهٔ پایه: menu، close، check، chevron-down، search
const cleanup = registerIcons(BASIC_ICONS, { prefix: 'ui' });

const svg = renderIcon('ui:menu', { size: 20, label: 'باز کردن منو' });
export const ok = svg.startsWith('<svg role="img" aria-label="باز کردن منو"');
cleanup();
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `registerIcons` | `(set: IconSet, options?: { prefix?: string; registry?: string }) => Cleanup` | ثبت مجموعه در رجیستری (پیش‌فرض `default`)؛ `Cleanup` فقط آیکن‌های همین مجموعه را حذف می‌کند و idempotent است |
| `defineIconSet` | `(name: string, set: IconSet, options?: { prefix?: string }) => Cleanup` | ثبت رجیستری نام‌دار و تعیین آن به‌عنوان رجیستری پیش‌فرض |
| `getIcon` | `(name: string, registry?: string) => IconDefinition \| null` | جست‌وجو؛ اگر در رجیستری درخواستی نبود، رجیستری پیش‌فرض بررسی می‌شود |
| `hasIcon` | `(name: string, registry?: string) => boolean` | وجود آیکن |
| `listIcons` | `(registry?: string) => string[]` | نام همهٔ آیکن‌های یک رجیستری |
| `unregisterIcon` | `(name: string, registry?: string) => boolean` | حذف یک آیکن |
| `renderIcon` | `(name, options?) => string` | رندر رشتهٔ SVG سالم؛ آیکن ناموجود ⇒ رشتهٔ خالی |
| `sanitizeIconBody` | `(body: string) => string` | پاک‌سازی بدنهٔ SVG |
| `BASIC_ICONS` | `IconSet` | پنج آیکن پایه: `menu`، `close`، `check`، `chevron-down`، `search` |
| `processIcon` | `(el: HTMLElement, expr: string) => () => void` | پردازشگر دایرکتیو `zen-icon` |

### `IconDefinition` و `IconSet`

`IconSet` نگاشتی از نام به `string` (فقط بدنه) یا `IconDefinition`:

| فیلد | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `body` | `string` | — (اجباری) | محتوای داخلی SVG (`path`، `circle`، …) |
| `viewBox` | `string` | `'0 0 24 24'` | کادر دید |
| `width` / `height` | `number` | `24` | ابعاد اصلی که در `data-icon-width`/`data-icon-height` می‌آید |

### گزینه‌های `renderIcon(name, options)`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `size` | `string \| number` | `'1em'` | عدد ⇒ پیکسل (`20` ⇒ `20px`)؛ مقدار CSS مثل `'1.5rem'` هم پذیرفته می‌شود |
| `label` | `string` | — | با label: `role="img"` + `aria-label` + `<title>`؛ بدون آن: `aria-hidden="true"` |
| `set` / `registry` | `string` | `'default'` | نام رجیستری؛ `set` اولویت دارد |
| `spin` | `boolean` | `false` | افزودن کلاس `zen-icon-spin` |

> `title` در نوع گزینه‌ها تعریف شده اما توسط `renderIcon` مصرف نمی‌شود؛ برای نام دسترس‌پذیر از `label` استفاده کنید.

## دایرکتیو `zen-icon`

```html test
<button zen-icon="ui:menu" zen-icon-size="1.25rem" zen-icon-label="منو" zen-icon-spin="true"></button>
```

| attribute | رفتار |
|---|---|
| `zen-icon="name"` | نام آیکن (پس از `trim`)؛ خالی ⇒ بدون تغییر |
| `zen-icon-size` | اندازه (پیش‌فرض `1em`) |
| `zen-icon-label` | برچسب دسترس‌پذیر؛ پس از رندر حذف **نمی‌شود** |
| `zen-icon-set` | نام رجیستری |
| `zen-icon-spin` | فقط با مقدار `"true"` کلاس چرخش را فعال می‌کند |

`processIcon` پس از تزریق SVG و اعمال `display:inline-block; vertical-align:middle`، attributeهای `zen-icon`، `zen-icon-size`، `zen-icon-set` و `zen-icon-spin` را حذف می‌کند. `Cleanup` برگشتی محتوای عنصر را خالی می‌کند.

## امنیت

`renderIcon` و `sanitizeIconBody` همیشه بدنه را از `sanitizeHTML` عبور می‌دهند و سپس:

- تگ‌های `<script>…</script>` و `<foreignObject>…</foreignObject>` را حذف می‌کنند؛
- attributeهای `on*` را حذف می‌کنند؛
- مقادیر `label`/`viewBox`/`size` را برای attribute و `label` را برای `<title>` escape می‌کنند.

آیکن‌های نامعتبر (ناموجود) رشتهٔ خالی برمی‌گردانند و `processIcon` چیزی تزریق نمی‌کند.
