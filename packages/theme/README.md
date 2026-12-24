# @zenith/theme

مدیر تم واکنشی: حالت روشن/تاریک/سیستم، جهت `dir`، توکن‌های CSS، همگام‌سازی بین تب‌ها و اسکریپت ضد-flash (لایهٔ L2، `#161`).

- `mode` (ورودی signal)، `resolved` (حالت نهایی light/dark) و `dir` (جهت) واکنشی هستند.
- تغییر تم روی `document.documentElement` اعمال و در `localStorage` یا cookie ذخیره می‌شود.
- `themeInitScript()` یک `<script>` inline برای `<head>` می‌سازد که تم را پیش از اولین رنگ اعمال می‌کند.
- با `mode: 'system'`، `prefers-color-scheme` ردیابی می‌شود و رویداد `storage` تب‌های دیگر را همگام نگه می‌دارد.

## نصب و ورود

```bash
npm install @zenith/theme
```

```ts
import {
  createTheme, themeInitScript, themePlugin, DEFAULTS,
  themeOptionsSchema, resolveThemeOptions,
  processThemeToggle, processThemeMode, processDir, setActiveTheme, getActiveTheme,
  type Theme, type ThemeMode, type ThemeDir, type ThemeOptions, type ThemeTokenSet,
} from '@zenith/theme';
```

## شروع سریع

```ts test
import { createTheme, themeInitScript, themePlugin } from '@zenith/theme';

const theme = createTheme({
  defaultMode: 'system',
  defaultDir: 'rtl',
  tokens: {
    light: { bg: '#ffffff', fg: '#111111' },
    dark: { bg: '#0b0b0b', fg: '#f5f5f5' },
  },
});

export const state = theme.resolved.get(); // 'light' | 'dark'
theme.setMode('dark');
theme.toggle();
export const bgVar = theme.tokens('bg'); // نام متغیر CSS در محیط دارای document (مثل --zen-bg)

// برای SSR: اسکریپت inline با nonce سیاست CSP، پیش از استایل‌ها
export const headScript = themeInitScript({ nonce: 'r4nd0m', defaultMode: 'dark', defaultDir: 'rtl' });

// پلاگین App: مدیر را با کلید zenith:theme provide می‌کند
export const plugin = themePlugin({ defaultMode: 'light' });
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `createTheme` | `(options?: ThemeOptions) => Theme` | ساخت مدیر تم؛ اعمال اولیه همگام انجام می‌شود |
| `themeInitScript` | `(opts?) => string` | رشتهٔ `<script …>` برای `<head>` (بدون flash؛ مقدار `</` را خنثی می‌کند) |
| `themePlugin` | `(options?: ThemeOptions) => Plugin` | پلاگین `app.use(...)` با کلید `zenith:theme` |
| `themeOptionsSchema` | `defineOptions<ThemeOptions>` | اسکیمای اعتبارسنجی گزینه‌ها |
| `resolveThemeOptions` | `(input?: ThemeOptions) => ThemeOptions` | ادغام با پیش‌فرض‌ها (`{ ...DEFAULTS, ...input }`) |
| `DEFAULTS` | `Readonly<{…}>` | پیش‌فرض‌های منجمد (جدول زیر) |
| `setActiveTheme` / `getActiveTheme` | `(theme: Theme \| null)` / `() => Theme \| null` | ثبت مدیر فعال برای دایرکتیوها |

### گزینه‌های `ThemeOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `defaultMode` | `'light' \| 'dark' \| 'system'` | `'system'` | حالت اولیه وقتی مقداری ذخیره نشده باشد |
| `storageKey` | `string` | `'zen.theme'` | کلید `localStorage` یا نام cookie |
| `attribute` | `'data-theme' \| 'class'` | `'data-theme'` | روش اعمال روی `<html>`؛ در حالت `class` کلاس `light`/`dark` جایگزین می‌شود |
| `tokens` | `ThemeTokenSet` (`{ light: Record<string,string>; dark: Record<string,string> }`) | — | توکن‌هایی که به‌صورت `--<prefix>-<name>` روی `documentElement` تنظیم می‌شوند |
| `tokenPrefix` | `string` | `'--zen'` | پیشوند نام متغیر CSS |
| `dir` | `'auto' \| 'ltr' \| 'rtl'` | `'auto'` | `auto` ⇒ مقدار `dir` از سیگنال `dir` (شروع با `defaultDir`) خوانده می‌شود |
| `defaultDir` | `'ltr' \| 'rtl'` | `'ltr'` | جهت اولیه و مقدار اسکریپت init |
| `transitionDisabledOnChange` | `boolean` | `true` | هنگام تغییر تم یک `<style>` موقت `*{transition:none!important}` تزریق و در فریم بعد حذف می‌شود |
| `cookie` | `boolean` | `false` | ذخیره در cookie به‌جای `localStorage` (برای SSR بدون flash) |
| `storage` | `ZenithStorage` | `createStorage({ namespace: '' })` | لایهٔ ذخیره‌سازی سفارشی |
| `document` | `Document` | `document` سراسری | سند هدف (تست/SSR) |

### شیء `Theme`

| عضو | نوع | توضیح |
|---|---|---|
| `mode` | `Signal<ThemeMode>` | حالت انتخابی؛ نوشتن در آن تم را اعمال و ذخیره می‌کند |
| `resolved` | `ReadonlySignal<'light' \| 'dark'>` | حالت نهایی؛ برای `system` از `matchMedia` خوانده می‌شود |
| `dir` | `Signal<ThemeDir>` | جهت فعلی؛ در `apply` روی `<html>` نوشته می‌شود |
| `setMode(mode)` | `(mode: ThemeMode) => void` | تغییر حالت |
| `toggle()` | `() => void` | جابه‌جایی light/dark بر اساس `resolved` فعلی |
| `tokens(name)` | `(name: string) => string` | اعتبارسنجی توکن؛ در محیط دارای `document` نام متغیر CSS (`--zen-<name>`) و در محیط بدون `document` مقدار خام را برمی‌گرداند. توکن نامعتبر/تعریف‌نشده ⇒ `ZEN-2001` |
| `dispose()` | `() => void` | توقف effect، ردیابی `matchMedia` و listener `storage` (همچنین `Symbol.dispose`) |

فیلدهای قابل‌انتخاب برای `themeInitScript` (همه اختیاری): `nonce`، `storageKey`، `attribute`، `cookie`، `defaultMode`، `defaultDir`. اسکریپت ابتدا cookie (اگر `cookie: true`) سپس `localStorage` را می‌خواند، برای `system` از `matchMedia` استفاده می‌کند و در صورت خطا `data-theme="light"` می‌گذارد.

## دایرکتیوها

برای فعال‌بودن پردازشگرها مدیر را ثبت کنید: `setActiveTheme(theme)` (و در پایان `setActiveTheme(null)`).

```html test
<button zen-theme-toggle aria-label="تغییر روشن/تاریک">تم</button>
<div role="radiogroup" aria-label="حالت تم">
  <button zen-theme-mode="light">روشن</button>
  <button zen-theme-mode="dark">تاریک</button>
  <button zen-theme-mode="system">سیستم</button>
</div>
<pre zen-dir="ltr">const x = 1;</pre>
```

| attribute | رفتار |
|---|---|
| `zen-theme-toggle` | کلیک ⇒ `theme.toggle()`؛ `role="button"` و `aria-pressed` خودکار (بر اساس `resolved`)؛ `aria-label="تغییر تم"` فقط وقتی گذاشته می‌شود که عنصر هیچ نام دسترس‌پذیری (`aria-label` یا `aria-labelledby`) و متن مرئی غیرخالی نداشته باشد (DEC-060) |
| `zen-theme-mode="light\|dark\|system"` | کلیک ⇒ `theme.setMode(...)`؛ کلاس `zen-theme-active` و `aria-checked` همگام می‌مانند |
| `zen-dir="ltr\|rtl\|auto"` | تنظیم `dir` روی همان عنصر (`auto` ⇒ `dir` تم فعال یا `ltr`) و بازگردانی مقدار قبلی در `Cleanup` |

## بدون flash (SSR)

```ts test
import { themeInitScript } from '@zenith/theme';

export const headSnippet = themeInitScript({ nonce: 'csp-nonce', cookie: true, attribute: 'data-theme' });
```

`themeInitScript` را پیش از استایل‌ها و با nonce واقعی پاسخ در `<head>` قرار دهید. در سمت کلاینت `createTheme` با همان `storageKey`/`attribute`/`cookie`/`defaultDir` ساخته شود تا ادامهٔ مدیریت هم‌راستا باشد.

## خطاها

| کد | معنی |
|---|---|
| `ZEN-2001` | توکن تم نامعتبر یا تعریف‌نشده در `tokens(name)` |
| `ZEN-2002` | ذخیره‌گاه تم در دسترس نیست (مثلاً حالت Private و خطای `localStorage`) |
