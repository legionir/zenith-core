# @zenith/head

مدیریت اعلانی `<head>` با مالکیت صریح به‌ازای هر App/درخواست، ورودی‌های واکنشی و خروجی امن SSR — لایهٔ L2، ESM. هیچ وابستگی به runtime یا Node/ALS ندارد و مدیرها نباید بین درخواست‌ها مشترک باشند.

## ویژگی‌ها

- **مالکیت صریح:** `createHead()` همیشه یک مدیر مستقل می‌سازد و هرگز «head فعال» سراسری در فرایند تغییر نمی‌دهد.
- **ورودی واکنشی:** `title`، `meta`، `link` و ... می‌توانند `Readable<T>` (مثل signalهای `@zenith/state`) یا تابع سازنده باشند.
- **dedupe آخرین‌برنده:** حذف/جایگزینی تگ‌ها بر اساس `key`/`name`/`property`/`rel+href`؛ حذف یک entry مقادیر entryهای قبلی را برمی‌گرداند.
- **امنیت SSR:** فقط script از نوع `application/ld+json` مجاز است؛ نام script/اجرایی رد می‌شود. attributeها escape می‌شوند، رویداد `on*` حذف و طرح‌های URL خطرناک (`javascript:`, `data:`, `vbscript:`) رد می‌شوند.
- **سقف تگ:** `maxTags` (پیش‌فرض ۱۰۰) از رشد بی‌مهار جلوگیری می‌کند.
- **پلاگین `headPlugin`:** تزریق `zenith:head` و دایرکتیوهای واکنشی `zen-head-title`، `zen-head-description`، `zen-head-canonical`، `zen-head-og-image` و عنصر `<zen-head>`.

## نصب و ورود

```bash
npm install @zenith/head
```

```ts
import {
  createHead, useHead, renderHead, titleFromRoute, headPlugin,
  headOptions, DEFAULTS,
  type HeadValue, type HeadScript, type HeadTitleTemplate, type HeadDedupe,
  type HeadInput, type ResolvedHeadInput, type HeadOptions, type HeadEntry,
  type HeadManager, type HeadAppHost, type HeadBindContext,
} from '@zenith/head';
```

## شروع سریع

```ts test
import {
  createHead,
  useHead,
  renderHead,
  titleFromRoute,
  headPlugin,
  headOptions,
  DEFAULTS,
  type HeadAppHost,
  type HeadInput,
  type HeadOptions,
  type HeadScript,
  type ResolvedHeadInput,
} from '@zenith/head';
import { signal } from '@zenith/state';

const title = signal('فروشگاه');
const description = signal('خرید آسان');

const options: HeadOptions = {
  titleTemplate: '%s | Shop',
  dedupe: true,
  nonce: 'response-nonce',
  maxTags: 100,
  allowScript: ['application/ld+json'],
};

const head = createHead(options);

const productHead: HeadInput = {
  title,
  meta: [
    { name: 'description', content: description.get() },
    { property: 'og:title', content: title.get(), key: 'og-title' },
  ],
  link: [{ rel: 'canonical', href: 'https://example.com/product', key: 'canonical' }],
  htmlAttrs: { lang: 'fa', dir: 'rtl' },
  bodyAttrs: { class: 'product-page' },
  base: { href: '/' },
  jsonLd: { '@context': 'https://schema.org', '@type': 'Product', name: title.get() },
};
const entry = useHead(() => productHead, { head });

const script: HeadScript = {
  type: 'application/ld+json',
  key: 'breadcrumb',
  json: { '@context': 'https://schema.org', '@type': 'BreadcrumbList' },
};
head.push({ script: [script] });

const resolved: ResolvedHeadInput = head.resolve();

// خروجی SSR (string امن؛ title/meta/link/base/JSON-LD با data-zen-head):
const ssr: { headTags: string; htmlAttrs: string; bodyAttrs: string } = renderHead(head);
// یا از یک ورودی مستقل:
const standalone = renderHead({ title: 'درباره ما', meta: [{ name: 'robots', content: 'index' }] });

// به‌روزرسانی جزئی و آزادسازی:
entry.patch({ title: 'صفحهٔ محصول' });
entry.dispose();
head.dispose();

// helpers:
const routeTitle: string = titleFromRoute({ path: '/about', meta: { title: 'درباره' } }, '%s | Shop');
const homeTitle: string = titleFromRoute({ path: '/' });
const validated: HeadOptions = headOptions.resolve({ titleTemplate: '%s | Shop' });

// پلاگین (هر install مدیر مستقل خود را دارد):
const plugin = headPlugin({ titleTemplate: '%s | Shop', nonce: 'nonce-1' });
const host: HeadAppHost = {
  provide: () => undefined,
  directive: () => () => undefined,
};
const cleanup = plugin.install(host);
cleanup();

const input: HeadInput = { title: 'Home' };

export const summary = {
  resolved,
  ssr,
  standalone,
  routeTitle,
  homeTitle,
  validated,
  input,
  defaults: DEFAULTS,
  options: head.options,
};
```

## گزینه‌ها (`HeadOptions`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `titleTemplate` | `string \| (title: string) => string` | `'%s'` | الگوی عنوان؛ `%s` جای عنوان می‌نشیند |
| `dedupe` | `boolean \| readonly ('name' \| 'property' \| 'rel+href' \| 'key')[]` | `true` | `true` = قوانین `['key', 'name', 'property', 'rel+href']`؛ `false` = بدون حذف تکراری |
| `nonce` | `string` | — | nonce برای تگ‌های `<script type="application/ld+json">` |
| `maxTags` | `number` (int ≥ 1) | `100` | سقف تعداد تگ‌های حل‌شده؛ عبور ⇒ `ZEN-1503` |
| `allowScript` | `readonly string[]` | `['application/ld+json']` | انواع script مجاز (فعلاً فقط `application/ld+json`) |
| `document` | `Document` | — | با دادن آن، مدیر DOM را reconcile و با `data-zen-head` هم‌سان‌سازی می‌کند (کلاینت) |

`DEFAULTS = { titleTemplate: '%s', dedupe: true, maxTags: 100, allowScript: ['application/ld+json'] }` (فریز شده). `headOptions` = `{ schema, DEFAULTS, resolve(value) }` که با `mode: 'throw'` و `coerce: true` اعتبارسنجی و فریز می‌کند (اعتبارسنجی strict حتی در production).

## API

### `createHead(options?) => HeadManager`

| عضو | امضا | توضیح |
|---|---|---|
| `push` / `use` | `(input: HeadInput \| (() => HeadInput)) => HeadEntry` | افزودن ورودی؛ آخرین ورودی برای هر کلید برنده است. پس از dispose مدیر یا ورودی نامعتبر ⇒ `ZEN-1501` |
| `resolve` | `() => ResolvedHeadInput` | حل همهٔ ورودی‌ها: `{ title?, meta, link, jsonLd?, htmlAttrs, bodyAttrs, base? }` |
| `options` | `readonly Readonly<HeadOptions>` | گزینه‌های فریز‌شدهٔ مدیر |
| `dispose` | `() => void` | حذف گره‌های DOM، بازگردانی attributeهای ریشه و آزادسازی entryها (idempotent) |

### `HeadEntry` (`Disposable`)

| عضو | امضا | توضیح |
|---|---|---|
| `patch` | `(input: HeadInput \| (() => HeadInput)) => void` | ادغام سطحی با ورودی قبلی (پس از dispose بی‌اثر است) |
| `dispose` | `() => void` | حذف این ورودی و بازگشت به ورودی‌های قبلی |

### `HeadInput`

| فیلد | نوع | توضیح |
|---|---|---|
| `title` | `HeadValue<string \| undefined>` | عنوان؛ با `titleTemplate` قالب‌بندی می‌شود |
| `titleTemplate` | `HeadValue<HeadTitleTemplate \| undefined>` | بازنویسی الگوی عنوان برای این ورودی |
| `meta` | `HeadValue<Array<Record<string, string>>>` | تگ‌های `<meta>` |
| `link` | `HeadValue<Array<Record<string, string>>>` | تگ‌های `<link>` |
| `script` | `HeadValue<HeadScript[]>` | فقط `type: 'application/ld+json'` (بدون `src`) |
| `jsonLd` | `HeadValue<Record<string, unknown> \| Array<...>>` | دادهٔ ساختاری (آبجکت یا آرایه) |
| `htmlAttrs` / `bodyAttrs` | `HeadValue<Record<string, string>>` | attributeهای `<html>`/`<body>` |
| `base` | `HeadValue<Record<string, string>>` | تگ `<base>` |

`HeadValue<T> = T | Readable<T>`. `HeadScript = { type?: string; key?: string; json?: unknown; innerHTML?: unknown }`؛ برای `innerHTML` باید JSON معتبر باشد (نه JavaScript).

attributeهای مجاز روی `meta`/`link`/`base`: `name`, `property`, `content`, `charset`, `http-equiv`, `rel`, `href`, `hreflang`, `type`, `media`, `sizes`, `as`, `crossorigin`, `lang`, `dir`, `class`, `id`, `nonce`, `target`, `data-*`, `aria-*`. کلیدهای `key` و `data-zen-head` در خروجی نوشته نمی‌شوند.

### توابع

| نماد | امضا | توضیح |
|---|---|---|
| `useHead` | `(input, { head: HeadManager }) => HeadEntry` | ثبت ورودی روی مدیر صریح (بدون مدیر سراسری) |
| `renderHead` | `(head: HeadManager \| HeadInput) => { headTags, htmlAttrs, bodyAttrs }` | خروجی string امن SSR با `data-zen-head` پایدار؛ اگر `HeadInput` بدهید مدیر موقت می‌سازد و dispose می‌کند |
| `titleFromRoute` | `(route: { path; meta? }, template = '%s') => string` | عنوان از `route.meta.title` یا مسیر (`/` ⇒ `Home`) و اعمال template |
| `headPlugin` | `(options?: HeadOptions) => { name: 'zenith:head', install(app: HeadAppHost): Cleanup }` | مدیر App-owned، تزریق `zenith:head` و دایرکتیوها |

## دایرکتیوها (پلاگین)

`headPlugin` روی `app.directive` ثبت می‌کند و با `dispose` همهٔ بایندینگ‌ها، مدیر و گره‌های DOM را آزاد می‌کند. دایرکتیوها در SSR اثر DOM ندارند.

| دایرکتیو | مقدار | توضیح |
|---|---|---|
| `zen-head-title` | expression عنوان | `title` واکنشی با `zen-head-key` |
| `zen-head-description` | expression متن | `<meta name="description" content="...">` |
| `zen-head-canonical` | expression href | `<link rel="canonical" href="...">` |
| `zen-head-og-image` | expression آدرس تصویر | `<meta property="og:image" content="...">` |
| `<zen-head>` (attribute `zen-head`) | — (بدون expression) | محتوای head نوشته‌شده در HTML: `<title>`، `<meta>`، `<link>`، `<base>` و `<script type="application/ld+json">`؛ `zen-head-key` ⇒ `key`. فرزندان پس از ثبت از DOM حذف و در cleanup بازگردانده می‌شوند |

> دایرکتیوهای `headPlugin` فقط پس از نصب پلاگین (`app.use(headPlugin())`) در runtime walker فعال می‌شوند.

## امنیت

- عنوان‌ها/مقادیر attributeها escape می‌شوند و attributeهای `on*` به‌طور کامل حذف می‌شوند.
- `href` با طرح‌های `javascript:`, `data:`, `vbscript:` (حتی با کاراکترهای کنترلی بین حروف) رد می‌شود.
- JSON-LD: `<`, `>`, `&`, U+2028 و U+2029 در خروجی escape می‌شوند؛ ورودی غیرآبجکت/غیرقابل serialize ⇒ `ZEN-1502`.
- هر `script` با نوعی غیر از `application/ld+json` یا `src` ⇒ `ZEN-1501`.
- برای `nonce` همیشه از nonce پاسخ استفاده کنید؛ هرگز مقدار ثابت هاردکد نکنید.

## خطاها

| کد | معنا |
|---|---|
| `ZEN-1501` | script غیرمجاز (نوع/`src`)، attribute/href نامجاز، قالب عنوان غیررشته، یا push پس از dispose مدیر |
| `ZEN-1502` | JSON-LD یا `innerHTML` نامعتبر (parse/shape) |
| `ZEN-1503` | `maxTags` نامعتبر (غیر int یا < 1) یا عبور از سقف تگ‌ها |

## مستندات مرتبط

- [`@zenith/state`](../state/README.md) — `signal` و `Readable` برای ورودی‌های واکنشی
- [`@zenith/schema`](../schema/README.md) — `headOptions` و `defineOptions`
- [`@zenith/ssr`](../ssr/README.md) — مصرف `renderHead` در پاسخ SSR
- [`@zenith/router`](../router/README.md) — `titleFromRoute`
- [`@zenith/zenith`](../zenith/README.md) — `headPlugin` در `fullPreset`
- [README ریشه](../../README.md)

## مجوز

MIT
