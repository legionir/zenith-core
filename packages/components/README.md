# @zenith/components

سیستم کامپوننت سبک Zenith: تعریف کامپوننت در HTML با `<zen-component name="..."><template>…</template></zen-component>`، استفاده به‌صورت تگ سفارشی، پراپس واکنشی (`prop:name`)، پراپس ثابت، و `<slot>` بدون Shadow DOM.

> وضعیت: بارگذاری ناهمگام و چرخهٔ حیات بخشی از پیاده‌سازی فعلی هستند اما چند نماد (`defineComponent`، `registerLifecycle`، `getLifecycle`، `trackComponentLifecycle`، `stopComponentTracking`) از ورودی اصلی پکیج صادر **نمی‌شوند**؛ در ادامه صریحاً مشخص شده است.

## چرا Light DOM؟

- **Event Delegation** روی `document` بدون شکستن مرز Shadow کار می‌کند.
- **CSS سراسری** روی محتوای کامپوننت اعمال می‌شود.
- ساده‌تر و سریع‌تر از Shadow DOM است.
- تگ `<zen-component>` بعد از ثبت از DOM حذف می‌شود تا در صفحه دیده نشود.

## ویژگی‌ها

- **تعریف HTML-محور:** `<zen-component name="...">` با `<template>`؛ نام به lowercase نرمال می‌شود.
- **پراپس واکنشی:** `prop:<name>="<expr>"` در Context والد ارزیابی و به‌صورت getter زنده در `$<name>` قرار می‌گیرد؛ attributeهای معمولی به‌صورت literal string به `$<name>` تبدیل می‌شوند.
- **Context ارث‌بری:** Context محلی با `Object.create(parentContext)` ساخته می‌شود، پس getterهای والد زنده باقی می‌مانند و پراپس در prototype chain مقدار والد را shadow می‌کنند.
- **Slotها:** `<slot>` پیش‌فرض و `<slot name="...">`؛ محتوای slot با Context والد walk می‌شود (نه Context محلی) تا به State محل استفاده دسترسی داشته باشد.
- **تشخیص وابستگی چرخه‌ای:** ارجاع متقابل/خودارجاع کامپوننت‌ها در زمان پردازش با `ZEN-106` متوقف می‌شود.
- **لودر ناهمگام:** `<zen-component src="...">` و `loadComponent(src, ...)` با کش TTL/LRU، حذف تکرار درخواست‌های هم‌زمان، کش خطا ۳۰ ثانیه‌ای و `AbortSignal`/timeout.
- **پیش‌بارگذاری هوشمند:** `preloadVisibleComponents()` با `IntersectionObserver` و `rootMargin: '200px'` کامپوننت‌های نزدیک viewport را زودتر بارگذاری می‌کند (در نبود `IntersectionObserver`/`document` no-op است).
- **SSR-محافظ:** import هیچ DOM global را نمی‌خواند؛ `loadComponent` در نبود `fetch`/`DOMParser` خطای روشن می‌دهد و `preloadVisibleComponents` در SSR no-op است. رجیستری در SSR درخواستی از طریق `setComponentRegistryStore` ایزوله می‌شود (فقط برای میزبان/`@zenith/ssr`).
- **XSS-safe:** HTML هرگز مستقیم `innerHTML` نمی‌شود؛ محتوا با `DOMParser` در سند جدا پارس و فقط `<template>` استخراج می‌شود.

## نصب و ورود

```bash
npm install @zenith/components
```

```ts
import {
  registerComponent,
  unregisterComponent,
  getComponent,
  isComponent,
  hasComponent,
  listComponents,
  clearComponents,
  componentRegistry,
  processComponent,
  loadComponents,
  preloadVisibleComponents,
  loadComponent,
  escapeHTML,
  processAsyncComponent,
  clearComponentCache,
  configureComponentCache,
  DEFAULTS,
  type ComponentDefinition,
  type LoadComponentOptions,
  type AsyncProcessChildren,
  type ComponentCacheConfig,
  type CacheEntry,
} from '@zenith/components';
```

وابستگی‌های runtime: `@zenith/cache`، `@zenith/errors`، `@zenith/expressions`، `@zenith/logger`، `@zenith/shared`. پکیج فقط ورودی اصلی `.` را صادر می‌کند (`./package.json` نیز).

## شروع سریع

```ts test
import {
  registerComponent,
  unregisterComponent,
  getComponent,
  isComponent,
  hasComponent,
  listComponents,
  clearComponents,
  componentRegistry,
  processComponent,
  loadComponents,
  preloadVisibleComponents,
  loadComponent,
  escapeHTML,
  processAsyncComponent,
  clearComponentCache,
  configureComponentCache,
  DEFAULTS,
  type ComponentDefinition,
  type LoadComponentOptions,
  type AsyncProcessChildren,
  type ComponentCacheConfig,
} from '@zenith/components';

// قالب کامپوننت را در حافظه بسازید (در عمل از <template> داخل <zen-component> می‌آید).
const template = document.createElement('template');
template.innerHTML = '<div class="card"><h3 zen-text="$name"></h3><slot></slot></div>';

const release = registerComponent('app-product-card', template);
release(); // Cleanup idempotent — فقط اگر همان template ثبت مانده باشد حذف می‌کند.

const def: ComponentDefinition<{ title?: string }> = {
  name: 'app-product-card',
  template,
  props: { title: 'محصول' },
};
void def;

// ثبت نهایی برای استفاده.
registerComponent('app-product-card', template);
isComponent('app-product-card'); // true
hasComponent('app-product-card'); // true
getComponent('app-product-card'); // HTMLTemplateElement
listComponents(); // ['app-product-card']
void componentRegistry; // Map<string, HTMLTemplateElement>

// بارگذاری تعاریف <zen-component> از DOM (در start فریم‌ورک نیز فراخوانی می‌شود).
const loaded: number = loadComponents(document.body);
void loaded;

// بارگذاری ناهمگام از URL.
const remote: HTMLTemplateElement = await loadComponent('/components/card.html', {
  timeout: DEFAULTS.timeout,
});
void remote;

configureComponentCache({ ttl: 60_000, maxSize: 128 });
const cacheOptions: Partial<ComponentCacheConfig> = { ttl: 300_000, maxSize: 64, timeout: 10_000 };
configureComponentCache(cacheOptions);
clearComponentCache();

// پردازش دستی یک تگ کامپوننت (کاری که walker فریم‌ورک انجام می‌دهد):
const host = document.createElement('div');
const disposes: Array<() => void> = [];
const cleanup = processComponent(
  host,
  { $product: { id: 1, name: 'کتاب' } },
  (node, context, list, isSlotContent) => {
    void node;
    void context;
    void list;
    void isSlotContent;
  },
  disposes,
);
cleanup();

const asyncChildren: AsyncProcessChildren = (el, context, list) => {
  void el;
  void context;
  void list;
};
const releaseAsync = processAsyncComponent(document.createElement('div'), {}, asyncChildren);
releaseAsync();

preloadVisibleComponents(); // no-op در SSR یا نبود IntersectionObserver
const safe: string = escapeHTML('<b>متن</b>');
void safe;

// پاک‌سازی (منسوخ: ZEN-DEPR-055 — به‌جای آن resetForTesting() از @zenith/testing).
void clearComponents;
// unregisterComponent('app-product-card');
```

## تعریف در HTML

```html
<zen-component name="app-product-card">
  <template>
    <div class="card">
      <h3 zen-text="$name"></h3>
      <slot></slot>
      <slot name="actions"></slot>
    </div>
  </template>
</zen-component>

<app-product-card prop:name="product.name" prop:id="product.id" theme="dark">
  <p>توضیحات محصول</p>
  <button slot="actions" zen-action="buy">خرید</button>
</app-product-card>
```

### لودر تنبل با `src`

```html
<zen-component name="app-product-card" src="/components/product-card.html"></zen-component>
```

اگر `src` وجود داشته باشد، `loadComponents` فایل را async fetch می‌کند، `<template>` را با `DOMParser` استخراج و کامپوننت را ثبت می‌کند و تگ تعریف را حذف می‌کند. این مسیر fetch را `await` یا مدیریت خطا نمی‌کند (خطاها در کنسول لاگ می‌شوند و انتظار می‌رود سرویس‌دهندهٔ محتوا آماده باشد).

## Props

| شکل attribute | نوع | مثال | در Context محلی |
|---|---|---|---|
| `prop:<name>="<expr>"` | Expression (ارزیابی در Context والد) | `prop:id="product.id"` | getter `$id` (واکنشی و compile-once) |
| `<name>="literal"` | رشتهٔ ثابت | `theme="dark"` | `$theme = "dark"` |

- attributeهای `zen-*` دایرکتیو هستند و به‌عنوان prop در نظر گرفته نمی‌شوند.
- attributeهای `prop:` با نام خالی هشدار می‌دهند و رد می‌شوند؛ خطای ارزیابی Expression هشدار داده و `undefined` برمی‌گرداند.
- **نام‌ها lowercase هستند:** HTML نام attribute را lowercase می‌کند، پس `prop:outerValue` در DOM به `prop:outervalue` می‌رسد و در template باید `$outervalue` بنویسید.
- برای نام چندکلمه‌ای از **underscore** استفاده کنید (`prop:user_name` → `$user_name`)؛ kebab-case با `-` در Expression Engine تفریق parse می‌شود (`$user - name`).

## Slots

- `<slot></slot>` → slot پیش‌فرض (فرزندان بدون `slot` attribute).
- `<slot name="actions"></slot>` → slot نام‌گذاری‌شده (فرزندان با `slot="actions"`).
- فقط فرزندان مستقیم عنصر (`el.children`) جمع‌آوری می‌شوند؛ `<slot>`ها بعد از پر شدن حذف می‌شوند.
- اگر محتوای slot وجود داشته باشد اما قالب هیچ `<slot>` نداشته باشد، هشدار لاگ می‌شود.
- محتوای slot با **Context والد** walk می‌شود و محتوای قالب با Context محلی.

## API

### رجیستری

| نماد | امضا | توضیح |
|---|---|---|
| `registerComponent` | `(name: string, template: HTMLTemplateElement) => () => void` | ثبت/بازنویسی با نام lowercase؛ نام خالی → `ZEN-907`؛ مقدار غیر `HTMLTemplateElement` (duck-typing: `nodeName === 'TEMPLATE'` و `content`) → `ZEN-106`. خروجی Cleanup idempotent است. |
| `unregisterComponent` | `(name: string) => boolean` | حذف با نرمال‌سازی lowercase؛ `true` اگر وجود داشت. |
| `getComponent` | `(name: string) => HTMLTemplateElement \| undefined` | دریافت قالب. |
| `isComponent` | `(name: string) => boolean` | آیا تگ ثبت شده است. |
| `hasComponent` | `(name: string) => boolean` | هم‌معنی `isComponent`. |
| `listComponents` | `() => string[]` | نام تمام کامپوننت‌های ثبت‌شده. |
| `clearComponents` | `() => void` | **منسوخ** (`ZEN-DEPR-055`) — جانشین: `resetForTesting()` از `@zenith/testing`. پاک‌سازی داخلی روی `onGlobalReset` ثبت شده است. |
| `componentRegistry` | `Map<string, HTMLTemplateElement>` | نمای سازگاری بدون owner؛ برای بازرسی DevTools. |
| `setComponentRegistryStore` | `(provider: (() => Map<string, HTMLTemplateElement> \| null) \| null) => void` | `@internal` — اتصال SSR: تأمین Map مخصوص هر درخواست؛ نام غایب به رجیستری global برنمی‌گردد. |

`ComponentDefinition<TProps extends object = Record<string, unknown>>` = `{ name: string; template: HTMLTemplateElement; props?: TProps }`.

### `processComponent`

```ts
processComponent(
  el: HTMLElement,
  parentContext: Record<string, unknown>,
  processChildren: (node: HTMLElement, context: Record<string, unknown>, disposes: (() => void)[], isSlotContent: boolean) => void,
  disposes: (() => void)[],
): () => void
```

- اگر تگ ثبت نشده باشد Cleanup بی‌اثر برمی‌گرداند.
- مراحل: ساخت Context محلی → جمع‌آوری slotها → کلون قالب → پر کردن slotها → جایگزینی محتوای `el` → walk فرزندان (slotها با `parentContext`، بقیه با `localContext`) → `onMount` (در صورت ثبت hook) → Cleanup idempotent.
- ارجاع چرخه‌ای → `ZEN-106`. Cleanup نهایی به `disposes` والد نیز اضافه می‌شود.

### لودر ناهمگام و کش

| نماد | امضا | توضیح |
|---|---|---|
| `loadComponents` | `(root: HTMLElement) => number` | ثبت همهٔ `<zen-component>` داخل `root` (پشتیبانی از `src` تنبل)؛ تعداد ثبت‌شده‌ها را برمی‌گرداند. `<zen-component>` بدون `name` یا بدون `<template>` (وقتی `src` نیست) هشدار می‌دهد و حذف می‌شود. |
| `preloadVisibleComponents` | `() => void` | `IntersectionObserver` با `rootMargin: '200px'` روی `[zen-component]`؛ عناصر قابل‌مشاهده را زودتر بارگذاری می‌کند. |
| `loadComponent` | `(src: string, signalOrOptions?: AbortSignal \| LoadComponentOptions) => Promise<HTMLTemplateElement>` | دریافت HTML، استخراج `<template>` و کش. `src` خالی → `ZEN-907`. نبود `fetch` یا خطای HTTP/تایم‌اوت → `ZEN-202`. نبود `DOMParser` → `ZEN-106`. نبود `<template>` → `ZEN-801`. |
| `configureComponentCache` | `(opts: Partial<ComponentCacheConfig>) => void` | تغییر `ttl`/`maxSize`/`timeout`. |
| `clearComponentCache` | `() => void` | پاک‌سازی کش قالب، in-flight و خطا. |
| `escapeHTML` | `(s: string) => string` | escape کاراکترهای `& < > " '`. |
| `processAsyncComponent` | `(el, context, processChildren: AsyncProcessChildren) => () => void` | پردازش عنصری با `src`؛ attribute `data-zenith-async-state` را `loading`/`error` می‌کند؛ در موفقیت محتوا را clone و در صورت وجود `data-name` تگ را ثبت می‌کند؛ در خطا `<div class="zenith-async-error">` با متن escape‌شده درج می‌کند. Cleanup درخواست در حال انجام را abort و disposeهای محلی را اجرا می‌کند. |

`LoadComponentOptions` = `{ signal?: AbortSignal; timeout?: number }` (فرم shorthand با `AbortSignal` مستقیم نیز پذیرفته می‌شود). اگر `timeout` داده نشود مقدار `cacheConfig.timeout` (پیش‌فرض ۱۰۰۰۰ms) استفاده می‌شود؛ مقدار `<= 0` تایم‌اوت را غیرفعال می‌کند.

`ComponentCacheConfig` پیش‌فرض‌ها: `ttl: 300000` (۵ دقیقه)، `maxSize: 64`، `timeout: 10000`. `CacheEntry` = `{ html: string; template: HTMLTemplateElement; storedAt: number }`.

### `DEFAULTS`

```ts
DEFAULTS = Object.freeze({ timeout: 10_000, retries: 2, retryDelay: 1_000, rootMargin: '200px' })
```

| کلید | مقدار | مصرف واقعی |
|---|---|---|
| `timeout` | `10000` | پیش‌فرض `cacheConfig.timeout` در لودر |
| `rootMargin` | `'200px'` | در `preloadVisibleComponents` |
| `retries` / `retryDelay` | `2` / `1000` | **در لودر فعلی مصرف نمی‌شوند** (هیچ حلقهٔ retry در `loadComponent` وجود ندارد) |

### کش و رفتار خطا

- **قالب موفق:** TTL ۵ دقیقه + LRU با سقف ۶۴ ورودی (روی `@zenith/cache`).
- **درخواست هم‌زمان برای یک `src`:** یک Promise مشترک (dedupe).
- **خطای اخیر:** تا ۳۰ ثانیه (`ERROR_CACHE_TTL_MS = 30_000`) خطا کش و بلافاصله بازپرتاب می‌شود تا thundering-herd رخ ندهد؛ پس از انقضا دوباره تلاش می‌شود.
- **Abort:** `AbortSignal` ورودی یا dispose `processAsyncComponent` fetch را لغو می‌کند.

## خطاها و کدها

| کد | نماد | توضیح |
|---|---|---|
| `ZEN-106` | `RUNTIME_COMPONENT_NOT_FOUND` | template نامعتبر در ثبت، نبود `DOMParser`، وابستگی چرخه‌ای کامپوننت‌ها |
| `ZEN-202` | `RESOURCE_HTTP_ERROR` | نبود `fetch`، پاسخ HTTP ناموفق (`resourceHttpError`)، تایم‌اوت لودر |
| `ZEN-801` | `COMPONENT_SLOT_NOT_FOUND` | نبود `<template>` در HTML دریافتی |
| `ZEN-907` | `INTERNAL_DEVELOPER_ERROR` | نام خالی کامپوننت، `src` خالی |

## محدودیت‌ها و نکات

- **چرخهٔ حیات و `defineComponent`:** در کد داخلی (`registry.ts` / `processor-lifecycle.ts`) پیاده‌سازی `defineComponent` و hookهای `onMount`/`onDestroy` وجود دارد، اما در نسخهٔ فعلی از ورودی اصلی پکیج صادر نمی‌شوند و در runtime walker نیز خودکار استفاده نمی‌شوند. برای استفاده باید از import داخلی/عمیق ماژول‌های `dist` (که در `exports` نیست) یا نسخهٔ بعدی استفاده کنید.
- **`processAsyncComponent` در walker پیش‌فرض:** این تابع عمومی است اما runtime پیش‌فرض در نسخهٔ فعلی عنصر `<zen-async-component ...>` را خودکار شناسایی نمی‌کند؛ فقط `<zen-component src="...">` توسط `loadComponents` پشتیبانی می‌شود. مصرف‌کننده می‌تواند `processAsyncComponent` را از walker سفارشی خود صدا بزند.
- **`dispose` و حذف از DOM:** حذف کامپوننت از DOM به‌صورت خودکار cleanup اجرا نمی‌کند مگر از مسیر walker/HMR (فراخوانی Cleanup برگشتی `processComponent`) یا lifecycle tracker داخلی.
- **فرم کوتاه `<zen-component>` فقط فرزند مستقیم `<template>` را می‌پذیرد** (`:scope > template`) و در صورت `src` به آن اعتماد می‌کند.
- در `loadComponents`، وقتی `src` وجود دارد، خطای fetch مسیر `loadComponents` را reject نمی‌کند و فقط در کنسول لاگ می‌شود.

## مستندات مرتبط

- [`@zenith/runtime`](../runtime/README.md) — walker و فراخوانی `loadComponents`/`processComponent`
- [`@zenith/expressions`](../expressions/README.md) — ارزیابی `prop:<name>` و `zen-text`
- [`@zenith/cache`](../cache/README.md) — کش TTL/LRU لودر
- [`@zenith/errors`](../errors/README.md) — کدهای `ZEN-*` و `onGlobalReset`
- [`@zenith/logger`](../logger/README.md) — هشدار/خطاهای لاگر
- [`@zenith/shared`](../shared/README.md) — `Cleanup` و رجیستری‌های هم‌محدوده
- [docs/OPTIONS-REFERENCE.md](../../docs/OPTIONS-REFERENCE.md)
- [README ریشه](../../README.md)

## مجوز

MIT
