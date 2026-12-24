# @zenith/ssr

رندر سمت سرور (SSR) زنیت: `renderToString` با ایزوله‌سازی درخواست (DOM/route/App/رجیستری per-request)، استریم تدریجی HTML، `renderToReadableStream` برای Web Streams، سریال‌سازی/تزریق/اعتبارسنجی state، رندر `<head>` و i18n، Server Components با markerهای قابل‌شناسایی در hydrate، تولید استاتیک (SSG) با sitemap/robots، آداپتورهای Node و Fetch/Edge، و ورودی جداگانهٔ `./edge` برای رندر همگام با Document صریح.

> وضعیت: بخشی از fixtureهای concurrency/isolation در مخزن نوشته شده‌اند اما در این محیط اجرا نشده‌اند؛ این README قرارداد کد فعلی است، نه گواهی پذیرش استقرار/مرورگر.

وابستگی‌ها: `@zenith/errors`، `@zenith/logger`، `@zenith/router`، `@zenith/runtime`، `@zenith/schema`، `@zenith/head`، `@zenith/shared`، `@zenith/runtime-core`؛ peer: `@zenith/state ^2.0.0-rc.1`، `@zenith/scheduler ^2.0.0-rc.1`، `jsdom ^24.0.0 || ^29.1.0` (برای مسیر Node؛ در ورودی `./edge` لازم نیست).

## ورودی‌ها

| ورودی | محتوا |
|---|---|
| `@zenith/ssr` | مسیر اصلی Node: `renderToString`/`renderToStream`/`renderToReadableStream`، آداپتورها، head، serialize، hydrated helpers، Server Components، SSG، `DEFAULTS`، `cloneRequestState` |
| `@zenith/ssr/edge` | رندر همگام با `Document` صریح (بدون jsdom، بدون AsyncLocalStorage، بدون DOM global) + `cloneRequestState` |
| `@zenith/ssr/internal` | فقط برای میزبان/آداپتور: `domAls`، `getDOMGlobals`، `installDOMGlobalGetters`، `isAsyncLocalStorageAvailable`، `createAsyncContextStore`، `getSSRRuntimeEnv` و تایپ‌ها |

## ویژگی‌ها

- **ایزوله‌سازی هر درخواست:** DOM globals از طریق `AsyncLocalStorage`، route scope بومی (`runWithRoute`)، رجیستری‌های محدود به درخواست (`serverComponents`/`actions`/`components`/...) و owner ریکتیویتی request-scoped؛ در پایان (موفق/خطا/abort/timeout/لغو استریم) همه چیز dispose می‌شود.
- **App کارخانه‌ای:** `app` می‌تواند نمونهٔ امانی یا `(ctx) => App | Promise<App>` باشد؛ App ساخته‌شده توسط کارخانه مالک انحصاری همان رندر است (حتی در abort/timeout دیرهنگام dispose می‌شود و mount نمی‌شود). استفادهٔ همزمان از یک App امانی مشترک رد می‌شود.
- **امنیت خروجی script:** `safeScriptValue` کاراکترهای `<`، `>`، `U+2028`، `U+2029` را escape می‌کند و route دارای `</` در hydration script درج نمی‌شود. `nonce` برای اسکریپت‌ها و CSP پشتیبانی می‌شود.
- **استریم واقعی:** `renderToStream`/`renderToReadableStream` بدنه را به‌صورت تقاضامحور از DOM سریال می‌کنند (پیش‌فرض ۱۶۳۸۴ کاراکتر یا `chunkSize`) بدون ساختن کل رشتهٔ `outerHTML`؛ مرز chunk هرگز surrogate pair را نمی‌شکند.
- **Server Components:** تگ `<zen-server-component name="..." prop:key="value" />` در pre-pass با marker comment جایگزین می‌شود و `hydrate` آن زیردرخت را رد می‌کند.
- **SSG بدون fs:** `prerender` خروجی `Map<file, html>` می‌دهد؛ نوشتن روی دیسک بر عهدهٔ CLI (`zenith ssg`) است.
- **آداپتورهای آماده:** Node (`(req, res)` سازگار با `http`/Express/Connect/Fastify)، Fetch/Edge (`Request => Response`) و نام‌های مستعار Cloudflare/Deno.

## نصب و ورود

```bash
npm install @zenith/ssr
npm install jsdom @zenith/state @zenith/scheduler   # peerها (jsdom فقط برای مسیر Node)
```

```ts
import {
  DEFAULTS,
  renderToString,
  renderToStream,
  renderToReadableStream,
  clearSSRTemplateCache,
  getSSRTemplateCacheStats,
  serializeState,
  injectState,
  validateHydration,
  validateHydrationChecksum,
  calculateChecksum,
  generateHydrationScript,
  generateFullPage,
  renderSSRHead,
  createHead,
  useHead,
  renderHead,
  titleFromRoute,
  createNodeHandler,
  createFetchHandler,
  createCloudflareHandler,
  createDenoHandler,
  getEnvironment,
  isServer,
  isClient,
  runOnServer,
  runOnClient,
  hydrate,
  startFromSSR,
  deserializeState,
  deserializeStateFromString,
  loadPreloadedState,
  isHydrationMode,
  clearHydrationData,
  defineStaticRoutes,
  prerender,
  generateSitemapXml,
  generateRobotsTxt,
  defineServerComponent,
  registerServerComponent,
  getServerComponent,
  hasServerComponent,
  listServerComponents,
  unregisterServerComponent,
  clearServerComponents,
  renderServerComponent,
  inlineServerComponents,
  makeOpenMarker,
  makeCloseMarker,
  SERVER_COMPONENT_OPEN_PREFIX,
  SERVER_COMPONENT_CLOSE_PREFIX,
  cloneRequestState,
  type RenderOptions,
  type StreamOptions,
  type StreamChunk,
  type StreamMetadata,
  type SSRResult,
  type SSRAppContext,
  type SSRHeadInput,
  type SSRI18nInput,
  type RenderSSRHeadOptions,
  type SSRAdapterOptions,
  type HeadManager,
  type HydrationResult,
  type StaticRouteDef,
  type RouterLikeRoute,
  type PrerenderOptions,
  type PrerenderArtifacts,
  type PrerenderReport,
  type ServerComponent,
  type RequestStateOptions,
} from '@zenith/ssr';
```

## شروع سریع

```ts test
import { createApp, hydrate as hydrateClient } from '@zenith/runtime-core';
import { createDisposer } from '@zenith/shared';
import {
  DEFAULTS,
  renderToString,
  renderToStream,
  renderToReadableStream,
  getSSRTemplateCacheStats,
  serializeState,
  injectState,
  validateHydration,
  calculateChecksum,
  validateHydrationChecksum,
  generateFullPage,
  renderSSRHead,
  createHead,
  useHead,
  createNodeHandler,
  createFetchHandler,
  isServer,
  isClient,
  runOnServer,
  runOnClient,
  deserializeState,
  deserializeStateFromString,
  isHydrationMode,
  clearHydrationData,
  defineStaticRoutes,
  prerender,
  generateSitemapXml,
  generateRobotsTxt,
  defineServerComponent,
  registerServerComponent,
  listServerComponents,
  renderServerComponent,
  inlineServerComponents,
  makeOpenMarker,
  makeCloseMarker,
  cloneRequestState,
  type SSRResult,
  type SSRHeadInput,
  type StreamMetadata,
  type PrerenderArtifacts,
  type ServerComponent,
  type HeadManager,
} from '@zenith/ssr';
import { renderToString as renderEdgeToString } from '@zenith/ssr/edge';

const template = '<main zen-text="$message"></main>';

// ── رندر رشته‌ای (فرم canonical: state داخل options) ──
const result: SSRResult = await renderToString(template, {
  state: { message: 'سلام' },
  route: '/',
  timeout: 5000,
  cacheTemplates: true,
  app: () => createApp(),
  head: { title: 'صفحهٔ اصلی', meta: [{ name: 'description', content: 'نمونه' }] } satisfies SSRHeadInput,
  i18n: { locale: 'fa-IR', dir: 'rtl' },
});

// ── صفحهٔ کامل و هیدراسیون ──
const page: string = generateFullPage(result, '', 'nonce-123');
const serialized: string = serializeState({ message: 'سلام' });
const injected: string = injectState('<html><head></head><body></body></html>', serialized);
const same: boolean = validateHydration({ a: 1 }, { a: 1 });
const checksum: string = calculateChecksum(page);
const element = {} as HTMLElement;
const checksumOk: boolean = validateHydrationChecksum(page, element);
void injected;
void same;
void checksum;
void checksumOk;

// ── استریم AsyncGenerator ──
let streamed = '';
for await (const chunk of renderToStream(template, {
  state: { message: 'سلام' },
  chunkSize: 8192,
  onReady: (metadata: StreamMetadata) => {
    void metadata.headTags;
  },
})) {
  streamed += chunk.html;
  if (chunk.done) break;
}
void streamed;

// ── Web ReadableStream ──
const readable: ReadableStream<Uint8Array> = renderToReadableStream(
  { html: template, state: { message: 'سلام' } },
  { chunkSize: 4096 },
);
void readable.getReader();

// ── Head ──
const head: HeadManager = createHead({ nonce: 'abc' });
useHead({ title: 'عنوان' }, head);
head.dispose();
const headOut = renderSSRHead(
  { title: 'عنوان', jsonLd: { '@type': 'WebSite', name: 'Zenith' } },
  { i18n: { locale: 'fa-IR' } },
);
void headOut.headTags;
void headOut.htmlAttrs;

// ── آداپتور Node/Fetch ──
const nodeHandler = createNodeHandler({
  template,
  state: (url: string) => ({ message: url }),
  health: '/healthz',
  timeout: 10000,
  csp: { nonce: true },
});
const fetchHandler = createFetchHandler({ template, cacheControl: 'no-store' });
void nodeHandler;
void fetchHandler;

// ── محیط ──
const server: boolean = isServer();
const client: boolean = isClient();
void runOnServer(() => 'server-only');
void runOnClient(() => 'client-only');

// ── state هیدراسیون ──
const restored: Record<string, unknown> = deserializeState({ count: 1 });
const fromString: Record<string, unknown> = deserializeStateFromString('{"count":1}');
const hydrationMode: boolean = isHydrationMode();
clearHydrationData();
await hydrateClient(element, restored);
void fromString;
void hydrationMode;

// ── Server Component ──
const UserCard: ServerComponent = defineServerComponent(
  'UserCard',
  async (props: Record<string, unknown>) => `<article>${String(props.name ?? '')}</article>`,
);
const unregister: () => void = registerServerComponent(UserCard);
const names: string[] = listServerComponents();
const card: string = await renderServerComponent('UserCard', { name: 'علی' });
const inlined: string = await inlineServerComponents(
  `${makeOpenMarker('UserCard')}${card}${makeCloseMarker('UserCard')}`,
  {},
);
unregister();
void names;
void inlined;

// ── SSG ──
const routes = defineStaticRoutes([
  '/',
  {
    path: '/blog/:slug',
    getStaticPaths: () => ['/blog/a', '/blog/b'],
    state: { title: 'پست' },
  },
]);
const artifacts: PrerenderArtifacts = await prerender({
  routes,
  template,
  concurrency: 4,
  timeout: 15000,
  sitemap: { hostname: 'https://example.test', changefreq: 'weekly', priority: 0.7 },
  robots: true,
});
void artifacts.files.get('index.html');
void artifactRoutes(artifacts);
function artifactRoutes(a: PrerenderArtifacts): string[] {
  return a.report.routes;
}
const sitemapXml: string = generateSitemapXml(['https://example.test/'], {
  changefreq: 'daily',
  priority: 1,
  lastmod: '2026-01-01',
});
const robotsTxt: string = generateRobotsTxt({ userAgent: '*', disallow: ['/admin'], sitemapUrl: 'https://example.test/sitemap.xml' });
void sitemapXml;
void robotsTxt;

// ── Request state snapshot ──
const cleanup = createDisposer();
const snapshot: Record<string, unknown> = cloneRequestState({ page: 1 }, { cleanup });
cleanup.dispose();
void snapshot;

// ── ورودی Edge (Document صریح) ──
const edgeResult = renderEdgeToString(
  { message: 'سلام' },
  {
    document,
    app: () => createApp(),
    route: '/',
    serializeState: true,
    i18n: { locale: 'fa-IR' },
  },
);
void edgeResult.html;
void edgeResult.state;
void edgeResult.head;
void edgeResult.route;

// ── کش و DEFAULTS ──
const stats = getSSRTemplateCacheStats();
void stats.cachedTemplates;
void stats.pooledDOMInstances;
void stats.parseCountFor(template);
const defaults: Readonly<{ includeHydrationData: boolean; timeout: number }> = DEFAULTS;
void defaults;
```

## رندر رشته‌ای — `renderToString(html, options?)`

### امضاها

| فرم | امضا | وضعیت |
|---|---|---|
| canonical | `renderToString(html: string, options?: RenderOptions & { state?: Record<string, unknown> }): Promise<SSRResult>` | پیشنهادی |
| قدیمی | `renderToString(html: string, state: Record<string, unknown>, options?: RenderOptions): Promise<SSRResult>` | منسوخ (`#55`؛ حذف در ۲.۰) |

> نکته: اگر state قدیمی خودش کلید `state` داشته باشد، فرم دوآرگومانی با canonical اشتباه می‌شود؛ از سه‌آرگومانی یا کلید `state` صریح استفاده کنید.

### `RenderOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `state` | `Record<string, unknown>` | `{}` | دادهٔ اولیهٔ state (فقط در فرم canonical)؛ قبل از رندر clone می‌شود |
| `route` | `string` | `'/'` | مسیر درخواست برای route scope و `__ZENITH_ROUTE__` |
| `signal` | `AbortSignal` | — | لغو رندر؛ در صورت abort با `AbortError` رد می‌شود (کار async شروع‌شدهٔ کاربر به‌زور متوقف نمی‌شود) |
| `app` | `App \| ((ctx: SSRAppContext) => App \| Promise<App>)` | — | نمونهٔ امانی یا کارخانهٔ per-request؛ App کارخانه‌ای مالک انحصاری رندر است |
| `serverComponents` | `Record<string, ServerComponent \| render>` | — | کامپوننت‌های سرور اختصاصی درخواست (بدون نشت به درخواست‌های دیگر) |
| `actions` | `Record<string, ActionFn>` | — | اکشن‌های اختصاصی درخواست |
| `locale` | `string` | — | locale اختصاصی درخواست |
| `head` | `SSRHeadInput \| string \| HeadManager` | — | ورودی head این درخواست |
| `i18n` | `SSRI18nInput` | — | وضعیت چندزبانگی (`locale`، `dir?`، `messages?`) |
| `serializeState` | `boolean` | `true` | درج `window.__ZENITH_STATE__`/`__ZENITH_ROUTE__`/`__ZENITH_I18N__` در hydration script |
| `nonce` | `string` | — | CSP nonce برای اسکریپت‌های JSON-LD/hydration |
| `createDOM` | `(html: string, url: string) => SSRDOMInstance` | — | سازندهٔ DOM سفارشی (مثلاً محیط Edge بدون jsdom) |
| `timeout` | `number` (ms) | — (اعمال نمی‌شود) | مهلت رندر؛ در صورت عبور `ZEN-1801`. در `renderToString` پیش‌فرضی اعمال نمی‌شود؛ آداپتورها ۱۰۰۰۰ و `prerender` ۱۵۰۰۰ می‌گذارند |
| `renderTimeoutMs` | `number` (ms) | — | نام مستعار `timeout` (فقط اگر `timeout` نباشد) |
| `cacheTemplates` | `boolean` | `true` (وقتی `createDOM` ندهید) | کش قالب‌های parse‌شده و استخر parser (حداکثر ۸ DOM، ۱۲۸ قالب) |

### `SSRResult`

| فیلد | نوع | توضیح |
|---|---|---|
| `html` | `string` | HTML ریشهٔ رندرشده (`root.outerHTML`) |
| `state` | `string` | JSON امن‌شدهٔ state (بدون توابع) |
| `route` | `string?` | مسیر درخواست |
| `headTags` | `string?` | تگ‌های `<head>` رندرشده |
| `htmlAttrs` | `string?` | صفت‌های `<html>` (مثلاً `lang`/`dir`) |
| `bodyAttrs` | `string?` | صفت‌های `<body>` |
| `i18n` | `string?` | JSON امن‌شدهٔ `i18n` برای `__ZENITH_I18N__` |

### `SSRAppContext` (آرگومان کارخانهٔ `app`)

`{ document, state, head, route?, signal }` — `signal` با پایان رندر نیز abort می‌شود. App کارخانه نباید همان نمونه را در دو رندر برگرداند.

## استریم

### `renderToStream(html, options)`

| فرم | امضا | وضعیت |
|---|---|---|
| canonical | `renderToStream(html: string, options: StreamOptions & { state: Record<string, unknown> }): AsyncGenerator<StreamChunk>` | پیشنهادی |
| قدیمی | `renderToStream(html: string, state: Record<string, unknown>, options?: StreamOptions)` | منسوخ (`#55`) |

### `renderToReadableStream(input, options?)`

| فرم | امضا | وضعیت |
|---|---|---|
| canonical | `renderToReadableStream(input: { html: string; state: Record<string, unknown> }, options?: StreamOptions): ReadableStream<Uint8Array>` | پیشنهادی |
| قدیمی | `renderToReadableStream(html: string, state: Record<string, unknown>, options?: StreamOptions)` | منسوخ |

### `StreamOptions` (اضافه بر `RenderOptions`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `head` | `RenderOptions['head']` | — | محتوای head |
| `shell` | `{ open(result): string; close: string; metadataOnly?: boolean }` | — | قالب ثابت آداپتور؛ `metadataOnly: true` بدون بافر کردن `result.html` |
| `onReady` | `(meta: StreamMetadata) => void \| Promise<void>` | — | پس از جمع‌آوری App/head و پیش از سریال بدنه؛ بدون فیلد `html` |
| `onRendered` | `(result: SSRResult) => void \| Promise<void>` | — | یک‌بار پس از رندر کامل؛ وجودش باعث بافر شدن `result.html` می‌شود |
| `deferHead` | `boolean` | `false` | انتظار برای prepass head حتی بدون App |
| `onFlush` | `(chunk: StreamChunk) => void \| Promise<void>` | — | callback هر قطعه |
| `chunkSize` | `number` (کاراکتر) | `16384` | اندازهٔ قطعه؛ مقدار نامعتبر/غیرمثبت به ۱۶۳۸۴ برمی‌گردد |
| `signal` | `AbortSignal` | — | لغو استریم و آزادسازی DOM/App |

- `StreamChunk = { html: string; done: boolean }`؛ آخرین chunk با `done: true` پس از cleanup می‌آید.
- مصرف‌کنندهٔ کند DOM را نگه می‌دارد (نه یک رشتهٔ HTML از پیش ساخته)؛ این «رندر با حافظهٔ ثابت» نیست و Server Components حل‌نشده را استریم نمی‌کند.
- در طول مصرف، DOM درخواست را تغییر ندهید.
- `renderToReadableStream` با `pull` از backpressure پشتیبانی می‌کند و `cancel()` رندر را لغو می‌کند (با TextEncoder به `Uint8Array` تبدیل می‌شود).

## سریال‌سازی، تزریق و اعتبارسنجی

| تابع | امضا | توضیح |
|---|---|---|
| `serializeState` | `(state: Record<string, unknown>) => string` | `JSON.stringify` با حذف توابع |
| `injectState` | `(html: string, state: string) => string` | درج `<script id="zenith-state" type="application/json">…</script>` قبل از `</head>` |
| `validateHydration` | `(clientState: unknown, serverState: unknown) => boolean` | برابری JSON |
| `calculateChecksum` | `(content: string) => string` | هش سادهٔ ۳۲بیتی base36 |
| `validateHydrationChecksum` | `(serverHtml: string, clientRoot: HTMLElement) => boolean` | مقایسهٔ checksum سرور و `clientRoot.innerHTML` |
| `generateHydrationScript` | `(result: SSRResult, nonce?: string) => string` | اسکریپت `__ZENITH_STATE__`/`__ZENITH_ROUTE__`/`__ZENITH_I18N__` با escape امن؛ route ناامن درج نمی‌شود |
| `generateFullPage` | `(result: SSRResult, head?: string, nonce?: string) => string` | سند کامل `<!DOCTYPE html>…` شامل head، اسکریپت hydration و بدنه |
| `safeScriptValue` | `(jsonString: string) => string` | escape `<`، `>`، `U+2028`، `U+2029` |
| `isRouteSafe` | `(route?: string \| null) => boolean` | `false` اگر route شامل `</` باشد |
| `getEnvironment` | `() => 'server' \| 'client'` | بر اساس `typeof window` |
| `isServer` / `isClient` | `() => boolean` | — |
| `runOnServer` / `runOnClient` | `<T>(fn: () => T) => T \| undefined` | اجرای شرطی |

### `SSRHeadInput` و `SSRI18nInput`

| نوع | فیلدها |
|---|---|
| `SSRHeadInput` | `title?: string`، `meta?: Array<Record<string, string>>`، `link?: Array<Record<string, string>>`، `jsonLd?: object \| object[]`، `htmlAttrs?: Record<string, string>`، `bodyAttrs?: Record<string, string>` |
| `SSRI18nInput` | `locale: string`، `dir?: 'rtl' \| 'ltr'`، `messages?: Record<string, unknown>` |

### Head

| تابع | امضا | توضیح |
|---|---|---|
| `renderSSRHead` | `(head?: SSRHeadInput \| string \| HeadManager, options?: { i18n?: SSRI18nInput; fallbackLocale?: string }) => { headTags: string; htmlAttrs: string; bodyAttrs: string }` | فرم positional قدیمی منسوخ است (`ZEN-DEPR-107`). برای localeهای `fa|ar|he|ur|ps|ckb|sd|ug|yi` جهت `rtl` خودکار است |
| `useHead` | `(input: SSRHeadInput, head?: HeadManager) => Cleanup` | نیازمند manager صریح یا درخواست SSR ایزوله؛ در غیر این صورت `ZEN-1501` |
| `createHead` / `renderHead` / `titleFromRoute` | بازصدور از `@zenith/head` | — |

### `cloneRequestState(input, options)`

`(input: Record<string, unknown>, options: { cleanup: Disposer; invalid?: () => Error }) => Record<string, unknown>`

اسنپ‌شات داده‌های plain (شامل `Date`، `RegExp`، `Map`، `Set` و signalهای قابل‌خواندن) بدون مالکیت signalهای مبدأ. signalهای کپی‌شده روی `cleanup` ثبت می‌شوند تا مالکیتشان مشخص باشد. ورودی غیر-object/آرایه/نمونهٔ کلاس با `ZEN-1001` (یا `invalid()` سفارشی) رد می‌شود. کدک عمومی JSON برای گراف چرخه‌ای نیست.

## آداپتورهای Node و Fetch/Edge

### `createNodeHandler(options)` و `createFetchHandler(options)`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `template` | `string` (الزامی) | — | قالب HTML |
| `app` | `() => App` | — | کارخانهٔ App (در صورت نبود، رندر بدون App) |
| `state` | `Record \| ((url) => Record \| Promise<Record>)` | `{}` | state بر اساس URL؛ Node همان `req.url` خام (با query) و Fetch مسیر+query را می‌دهد |
| `timeout` | `number` (ms) | `10000` | مهلت؛ در صورت عبور پاسخ 503 با متن `Render timeout` |
| `health` | `string \| false` | `'/healthz'` | مسیر health؛ پاسخ `200 {"status":"ok"}`؛ `false` غیرفعال |
| `cacheControl` | `string` | `'no-store'` | هدر `Cache-Control` پاسخ موفق |
| `csp` | `{ nonce?: boolean; policy?: string }` | `{}` | با `nonce: true` در هر پاسخ nonce تصادفی ۱۲۸بیتی ساخته می‌شود؛ جای `{{nonce}}` در policy سفارشی جایگزین می‌شود؛ policy پیش‌فرض: `default-src 'self'; script-src 'self' 'nonce-…'` |
| `head` | `SSRHeadInput \| ((url) => SSRHeadInput)` | — | head هر درخواست |
| `i18n` | `SSRI18nInput \| ((url) => SSRI18nInput)` | — | i18n هر درخواست |
| `onError` | `(error: unknown) => void` | — | مشاهدهٔ خطا (فقط Node)؛ خطای observer نادیده گرفته می‌شود |

- **Node:** امضای handler `(req, res) => Promise<void>`. رویداد `aborted` درخواست و `close` پاسخِ ناتمام رندر را abort می‌کند؛ درخواست abortشده پاسخی نمی‌نویسد. خطای غیر timeout → `500 Internal Server Error`؛ پس از ارسال هدرها، پاسخ `destroy` می‌شود. listenerها در `finally` حذف می‌شوند.
- **Fetch:** امضای handler `(request: Request) => Promise<Response>`؛ `request.signal` را منتقل می‌کند و abort را به‌صورت `AbortError` بالا می‌دهد، نه پاسخ ۵۰۰.
- `createCloudflareHandler` و `createDenoHandler` نام‌های مستعار `createFetchHandler` هستند.
- این handlerها در پکیج Node-محور `@zenith/ssr` هستند؛ برای Worker/Edge واقعی از `@zenith/adapter-edge` و ورودی `@zenith/ssr/edge` استفاده کنید.
- HTML کامل ساخته‌شده با nonce را بدون تولید مجدد nonce و هدر CSP متناظر کش نکنید.

## ورودی `@zenith/ssr/edge`

رندر **همگام** با `Document` از پیش parsed و متعلق به همان درخواست؛ بدون jsdom، AsyncLocalStorage یا DOM global. داده‌های async باید **قبل از** فراخوانی آماده باشند.

```ts
import { renderToString, cloneRequestState } from '@zenith/ssr/edge';

const { html, state, head, route } = renderToString(
  { greeting: 'سلام' },
  { document, route: '/', app: () => createApp() },
);
```

### `EdgeRenderOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `document` | `Document` (الزامی) | — | Document متعلق به درخواست؛ dispose با فراخوان است |
| `app` | `(ctx: EdgeRenderContext) => App` | — | کارخانهٔ App (خود تابع همیشه App را dispose می‌کند) |
| `root` | `string` (selector) | `body.firstElementChild` | ریشهٔ mount |
| `route` | `string` | `'/'` | مسیر |
| `nonce` | `string` | — | nonce اسکریپت‌ها |
| `head` | `HeadInput` | — | head اضافه |
| `signal` | `AbortSignal` | — | اگر abort شده باشد `ZEN-1811`/reason؛ در حین کار پس از mount نیز بررسی می‌شود |
| `serializeState` | `boolean` | `true` | درج state در اسکریپت (signalها فقط `.get()` می‌شوند) |
| `i18n` | `EdgeI18nInput` | — | `{ locale, dir?, messages? }`؛ `dir` پیش‌فرض از locale (فارسی/عربی/... → `rtl`) |

### `EdgeRenderResult`

`{ html: string; state: string; head: string; route: string }` — `html` با `<!DOCTYPE html>` و `document.documentElement.outerHTML`؛ `state` رشتهٔ JSON امن؛ `head` تگ‌های head رندرشده. `EdgeRenderContext` در اختیار کارخانه: `{ document, state, head, route, signal?, i18n? }`.

خطاها: `ZEN-1812` (Document ناقص یا ریشه پیدا نشد)، `ZEN-1811` (abort/App نامعتبر). `cloneRequestState` نیز از همین ورودی صادر می‌شود.

## بازیابی و هیدراسیون

`hydrate` عمومی و canonical در `@zenith/runtime-core` است (`hydrate(root, init?)`) و در `@zenith/runtime` و `zenith/browser` بازصادر می‌شود. پل `hydrate(root, initFn?)` این پکیج برای سازگاری است و منسوخ (`ZEN-DEPR-108`، حذف در ۲.۰)؛ `startFromSSR` نیز منسوخ است.

| نماد | امضا | توضیح |
|---|---|---|
| `hydrate` (منسوخ) | `(root: HTMLElement, initFn?: (state) => void) => Promise<HydrationResult>` | state را از `window.__ZENITH_STATE__` می‌خواند، route را از `__ZENITH_ROUTE__` ست می‌کند، attributeهای `zen-*` داخل Server Componentها را حذف می‌کند و `Zen.start(root, state)` را صدا می‌زند |
| `HydrationResult` | `{ success: boolean; elementsAdopted: number; duration: number; error?: string; serverComponentsSkipped?: number }` | `serverComponentsSkipped` تعداد attributeهای `zen-*` حذف‌شده داخل markerهاست |
| `deserializeState` | `(serializedState: unknown) => Record<string, unknown>` | هر کلید را به `signal` تبدیل می‌کند؛ ورودی غیر-plain → `{}` با `logger.error`؛ کلیدهای `__proto__`/`constructor`/`prototype` و propertyهای غیراختصاصی skipped می‌شوند |
| `deserializeStateFromString` | `(serialized: string) => Record<string, unknown>` | `JSON.parse` امن؛ خطا/غیر-object → `{}` |
| `loadPreloadedState` | `() => Record<string, unknown> \| null` | خواندن `#zenith-state` در صورت وجود |
| `isHydrationMode` | `() => boolean` | وجود `window.__ZENITH_STATE__` |
| `clearHydrationData` | `() => void` | حذف `__ZENITH_STATE__` و `__ZENITH_ROUTE__` |

## Server Components

Server Components فقط در سرور رندر می‌شوند و در کلاینت hydrate نمی‌شوند. تگ در قالب: `<zen-server-component name="UserCard" prop:name="$user.name" />` یا با محتوای slot. در pre-pass رندر، خروجی با markerها احاطه می‌شود:

- `<!--zenith-server-component:NAME-->` و `<!--/zenith-server-component:NAME-->` (`makeOpenMarker`/`makeCloseMarker`؛ پیشوندها `SERVER_COMPONENT_OPEN_PREFIX`/`SERVER_COMPONENT_CLOSE_PREFIX`).
- در `hydrate`، تمام attributeهای `zen-*` داخل این محدوده حذف می‌شوند تا walker واردش نشود.

| نماد | امضا | توضیح |
|---|---|---|
| `ServerComponent` | `{ readonly name: string; render: (props: Record<string, unknown>) => string \| Promise<string> }` | — |
| `defineServerComponent` | `(name, render) => ServerComponent` | ساخت تعریف |
| `registerServerComponent` | `(comp) => () => void` | ثبت/جایگزینی در رجیستری owner فعلی؛ نام یا render نامعتبر → developer error؛ Cleanup idempotent فقط اگر نگاشت هنوز همان comp باشد حذف می‌کند |
| `getServerComponent` | `(name) => ServerComponent \| undefined` | — |
| `hasServerComponent` | `(name) => boolean` | — |
| `listServerComponents` | `() => string[]` | نام‌ها |
| `unregisterServerComponent` | `(name) => boolean` | — |
| `clearServerComponents` | `() => void` | **منسوخ** (`ZEN-DEPR-060`)؛ در تست‌ها `resetForTesting()` از `@zenith/testing` |
| `renderServerComponent` | `(name, props?) => Promise<string>` | خروجی دارای marker؛ نام ثبت‌نشده → کامنت خطا؛ خطای render → کامنت escape‌شده (صفحه خراب نمی‌شود) |
| `inlineServerComponents` | `(html, state?) => Promise<string>` | جایگزینی تگ‌های `<zen-server-component>` در HTML (حداکثر ۱۰ pass برای nesting) |

محدودیت‌ها: در props تگ‌ها فقط `$key.path` (ارجاع به state) پشتیبانی می‌شود نه expressionهای پیچیده؛ رجیستری بین درخواست‌ها مشترک و read-only است (کامپوننت باید stateless باشد یا داده را از props/options درخواست بگیرد). در درخواست، `RenderOptions.serverComponents` بر رجیستری global اولویت دارد و fallback خودکار از global برای نام‌های غایب در owner درخواست/App انجام نمی‌شود.

## تولید استاتیک (SSG)

| نماد | امضا | توضیح |
|---|---|---|
| `defineStaticRoutes` | `(routes: Array<string \| StaticRouteDef \| RouterLikeRoute>) => StaticRouteDef[]` | نرمال‌سازی string/تعریف/route دارای `meta`؛ مسیرهای با `prerender: false` حذف می‌شوند |
| `prerender` | `(options: PrerenderOptions) => Promise<PrerenderArtifacts>` | رندر موازی مسیرها؛ خروجی `{ files: Map<path, html>, report }` |
| `generateSitemapXml` | `(urls: string[], opts?: { changefreq?: string; priority?: number; lastmod?: string }) => string` | sitemap معتبر UTF-8 |
| `generateRobotsTxt` | `(opts?: boolean \| { userAgent?: string; disallow?: string[]; sitemapUrl?: string }) => string` | پیش‌فرض: `User-agent: *` و `Allow: /` (اگر disallow خالی باشد) |

### `StaticRouteDef`

`{ path: string; prerender?: boolean; getStaticPaths?: () => string[] | Promise<string[]>; head?: SSRHeadInput; i18n?: SSRI18nInput; state?: Record<string, unknown> }`

### `PrerenderOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `routes` | `Array<string \| StaticRouteDef \| RouterLikeRoute>` | — (الزامی) | مسیرها |
| `template` | `string` | — (الزامی) | قالب HTML |
| `app` | `RenderOptions['app']` | — | App رندر |
| `renderPage` | `(route, url) => Promise<string>` | رندر پیش‌فرض با `renderToString` + `generateFullPage` | رندر سفارشی هر مسیر |
| `concurrency` | `number` | `4` | حداقل ۱ |
| `trailingSlash` | `boolean` | `false` | `/about` → `about.html`؛ با `true` → `about/index.html` |
| `sitemap` | `false \| { hostname: string; changefreq?: string; priority?: number }` | `false` | تولید `sitemap.xml` |
| `robots` | `boolean \| { userAgent?: string; disallow?: string[]; sitemapUrl?: string }` | `false` | تولید `robots.txt` |
| `failOnError` | `boolean` | `true` | با `false` مسیرهای خطادار در `report.failed` جمع می‌شوند |
| `timeout` | `number` (ms) | `15000` | مهلت رندر هر مسیر |
| `state` | `Record \| ((route, url) => Record)` | `route.state ?? {}` | state هر مسیر |
| `head` | `SSRHeadInput \| string \| ((route, url) => …)` | `route.head` | head هر مسیر |
| `i18n` | `SSRI18nInput \| ((route, url) => …)` | `route.i18n` | i18n هر مسیر |

- مسیر `/` به `index.html` و `/path` به `path.html` یا `path/index.html` نگاشت می‌شود (query حذف می‌شود).
- `report = { rendered, failed: Array<{ route, error }>, durationMs, routes }`؛ `rendered` تعداد فایل‌های `.html` است.
- خطاها: `ZEN-1821` (رندر مسیر شکست خورد؛ `context.route`)، `ZEN-1822` (`getStaticPaths` آرایه برنگرداند/خطا داد).
- هسته fs-free است؛ نوشتن روی دیسک در CLI (`zenith ssg`) انجام می‌شود.

## کش قالب و DEFAULTS

| نماد | مقدار/امضا | توضیح |
|---|---|---|
| `DEFAULTS` | `{ includeHydrationData: true, timeout: 10000 }` (frozen) | ثابت توصیفی/عمومی. در کد فعلی `includeHydrationData` مصرف نمی‌شود و `renderToString` مقدار `timeout` را از `DEFAULTS` نمی‌گیرد (آداپتورها ۱۰۰۰۰ و `prerender` ۱۵۰۰۰ دارند) |
| `clearSSRTemplateCache` | `() => void` | افزایش epoch کش، پاک‌کردن شمارنده‌ها و بستن استخر parser |
| `getSSRTemplateCacheStats` | `() => { cachedTemplates: number; pooledDOMInstances: number; parseCountFor(html): number }` | `pooledDOMInstances` تعداد parserهای بی‌کار است، نه Window قابل‌استفادهٔ کاربر |

## خطاها و کدها

| کد | منبع | توضیح |
|---|---|---|
| `ZEN-1801` | `raceWithTimeout` / آداپتورها | اتمام مهلت رندر SSR |
| `ZEN-1811` | `edge.ts` | لغو/abort یا App نامعتبر در ورودی Edge |
| `ZEN-1812` | `edge.ts` | Document ناقص یا ریشهٔ mount پیدا نشد |
| `ZEN-1821` | `prerender` | شکست رندر یک مسیر (با `failOnError`) |
| `ZEN-1822` | `prerender` | خروجی `getStaticPaths` نامعتبر یا دادهٔ build در دسترس نیست |
| `ZEN-1501` | `useHead` | بدون manager صریح یا درخواست SSR ایزوله |
| `ZEN-1001` | `cloneRequestState` | ورودی اسنپ‌شات ناسازگار (پیش‌فرض `invalid`) |
| `ZEN-DEPR-108` | `hydrate`/`startFromSSR` | مهاجرت به `hydrate` از `@zenith/runtime-core` |
| `ZEN-DEPR-107` | `renderSSRHead` positional | مهاجرت به فرم `{ i18n, fallbackLocale }` |
| `ZEN-DEPR-060` | `clearServerComponents` | مهاجرت به `resetForTesting()` |
| `ZEN-DEPR-068` | `raceWithTimeout` positional | مهاجرت به `{ timeoutMs }` |
| `AbortError` | `signal` رندر/استریم | لغو درخواست یا timeout |

## محدودیت‌ها و نکات

- `zen-fetch` در SSR پشتیبانی نمی‌شود؛ داده باید قبل از رندر آماده باشد (یا در `app`/`serverComponents`/آداپتور `state`).
- `renderToString`/`renderToStream` فقط مسیر Node (jsdom یا `createDOM`) هستند؛ Worker/Edge باید از `./edge` یا `@zenith/adapter-edge` استفاده کند.
- لغو فقط انتظار برای prepass/factory را متوقف می‌کند و DOM/App بعدی را نمی‌سازد؛ نمی‌تواند promiseهای دلخواه کاربر را به‌زور متوقف کند (کاربر باید از `signal` خودش استفاده کند).
- کارخانهٔ `app` نباید نمونهٔ مشترک برگرداند؛ استفادهٔ همزمان از یک App امانی مشترک رد می‌شود.
- استریم «رندر تدریجی async components» نیست؛ head جمع‌آوری‌شده منتظر کامل شدن App/prepass DOM می‌ماند.
- cleanup پس از پایان مصرف/لغو/خطا/`done:true` انجام می‌شود؛ DOM درخواست در حین مصرف نباید تغییر کند.
- `hydrate` این پکیج «true hydration» نیست؛ Effectها دوباره ساخته می‌شوند اما چون state همان مقادیر SSR است، تغییر قابل‌مشاهده‌ای رخ نمی‌دهد.

## مستندات مرتبط

- [`@zenith/runtime-core`](../runtime-core/README.md) — `hydrate(root, init?)` و `createApp`
- [`@zenith/head`](../head/README.md) — `createHead`/`renderHead`/`titleFromRoute`
- [`@zenith/router`](../router/README.md) — `runWithRoute` و route scope
- [`@zenith/adapter-node`](../adapter-node/README.md) و [`@zenith/adapter-edge`](../adapter-edge/README.md)
- [`@zenith/ssg`](../ssg/README.md) — SSG و `zenith ssg`
- [`@zenith/state`](../state/README.md) — Signals و owner ریکتیویتی
- [docs/OPTIONS-REFERENCE.md](../../docs/OPTIONS-REFERENCE.md)
- [README ریشه](../../README.md)

## مجوز

MIT
