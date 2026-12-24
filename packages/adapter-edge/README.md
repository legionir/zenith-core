# @zenith/adapter-edge

آداپتور SSR بر پایهٔ Fetch برای Cloudflare module Workers و Deno با DOM تازه و جداگانه به‌ازای هر درخواست. این پکیج فقط از `@zenith/ssr/edge` استفاده می‌کند و هیچ‌کدام از ورودی Node SSR، `jsdom`، `AsyncLocalStorage`، `node:crypto`، `fs` یا streamهای Node را import نمی‌کند. لایهٔ L4، ESM.

## ویژگی‌ها

- **جداسازی کامل درخواست‌ها:** هر فراخوانی DOM تازه می‌سازد؛ اشتراک‌گذاری یا استفادهٔ مجدد DOM رد می‌شود.
- **سه نقطهٔ ورود:** `createFetchHandler` (استاندارد Fetch)، `createCloudflareHandler` (`{ fetch }` برای Workers) و `createDenoHandler` (سازگار با `Deno.serve`).
- **DOM قابل تعویض:** پیش‌فرض `linkedom` (peer اختیاری)؛ `happy-dom` فقط با `createDOM` صریح روی هاست سازگار. نبود DOM ⇒ `ZEN-1812`.
- **مدیریت درخواست:** فقط `GET`/`HEAD`؛ سایر متدها `405` با هدر `Allow`. endpoint سلامت `/health` (قابل غیرفعال‌سازی با `health: false`).
- **دارایی‌ها (assets):** callback `assets(path, context)` ⇒ `Response` یا `undefined` برای miss تمیز؛ مسیرهای ناسالم/traversal پیش از callback رد می‌شوند.
- **state جدا به‌ازای درخواست:** کپی عمیق آبجکت‌های ساده، مجموعه‌ها و Readableهای متعارف (با signalهای تازه و متعلق به همان درخواست). accessorها و کلاس‌های پشتیبانی‌نشده رد می‌شوند.
- **loaderها پیش از mount:** `state`، `head`، `i18n` شیء یا تابع async با `{ request, url, env, executionContext, signal }`؛ loaderها باید `signal` را رعایت کنند.
- **App factory مخصوص درخواست:** `app(context)` می‌تواند `createApp` تازه با پلاگین‌ها برگرداند؛ App هم در موفقیت و هم در خطا dispose می‌شود.
- **مدیریت زمان و خطا:** timeout ⇒ `504`، لغو کلاینت ⇒ `499`، خطای غیرمنتظره ⇒ `500` عمومی (بدون افشای state/پیام خطا). پیش‌فرض پاسخ `Cache-Control: no-store`.
- **CSP nonce:** با Web Crypto هاست؛ روی JSON-LD و اسکریپت hydration اعمال می‌شود.
- **کارهای پس‌زمینه:** `waitUntil` (پیش‌فرض وقتی executionContext داده شود) برای `onResponse` و dispose غیرهمگام DOM.

## نصب و ورود

```bash
npm install @zenith/adapter-edge linkedom
```

`linkedom` یک peer اختیاری است و باید در باندل استقرار شما باندل شود (۱ مگابایت سقف بودجهٔ استقرار جداست).

```ts
import {
  createFetchHandler,
  createCloudflareHandler,
  createDenoHandler,
  DEFAULTS,
  type EdgeExecutionContext,
  type EdgeDOM,
  type EdgeRequestContext,
  type EdgeHandlerOptions,
  type EdgeRenderContext,
  type EdgeI18nInput,
} from '@zenith/adapter-edge';
```

## شروع سریع

```ts
// Cloudflare module Worker (worker.ts)
import { createCloudflareHandler } from '@zenith/adapter-edge';

export default createCloudflareHandler({
  template: '<main id="app"><h1 zen-text="title"></h1></main>',
  state: async (_route, { request, env, signal }) => ({
    title: env?.SITE_TITLE ?? `Hello ${request.method}`,
    ok: !signal.aborted,
  }),
  head: { title: 'Welcome' },
  csp: { nonce: true },
  timeout: 5000,
});
```

```ts
// Deno
import { createDenoHandler } from '@zenith/adapter-edge';

Deno.serve(createDenoHandler({ template: '<main id="app"></main>', root: '#app' }));
```

```ts
// Fetch استاندارد / تست
import { createFetchHandler } from '@zenith/adapter-edge';

const fetchHandler = createFetchHandler({
  template: '<div id="app"><p zen-text="message"></p></div>',
  state: { message: 'سلام' },
  assets: async (path) => undefined,
  health: '/health',
});

const response: Response = await fetchHandler(new Request('https://example.com/'));
```

```ts test
import {
  createFetchHandler,
  createCloudflareHandler,
  createDenoHandler,
  DEFAULTS,
  type EdgeExecutionContext,
  type EdgeDOM,
  type EdgeHandlerOptions,
  type EdgeRequestContext,
  type EdgeRenderContext,
  type EdgeI18nInput,
} from '@zenith/adapter-edge';

const options: EdgeHandlerOptions<{ SITE_TITLE: string }> = {
  template: '<main id="app"><h1 zen-text="title"></h1></main>',
  state: async (_route, { request, env, signal }) => ({
    title: env?.SITE_TITLE ?? request.method,
    ok: !signal.aborted,
  }),
  head: { title: 'Welcome' },
  i18n: { locale: 'fa', dir: 'rtl', messages: { fa: { hello: 'سلام' } } },
  root: '#app',
  timeout: 5000,
  health: '/health',
  cacheControl: 'no-store',
  csp: { nonce: true },
  domImpl: 'linkedom',
  waitUntil: true,
  assets: async (path, context) => {
    void path;
    void context.url;
    return undefined;
  },
  onResponse: (response, context) => {
    void response;
    void context.request;
  },
};
const fetchHandler = createFetchHandler(options);
const cloudflare = createCloudflareHandler(options);
const deno = createDenoHandler({ template: '<main id="app"></main>' });

const ctx: EdgeExecutionContext = { waitUntil: (promise) => { void promise; } };
const response: Promise<Response> = fetchHandler(
  new Request('https://example.com/'),
  { SITE_TITLE: 'Zenith' },
  ctx,
);

const defaults = DEFAULTS;
const i18n: EdgeI18nInput = { locale: 'fa', dir: 'rtl' };

export const summary = {
  response,
  cloudflare,
  deno,
  defaults,
  i18n,
  dom: null as unknown as EdgeDOM,
  req: null as unknown as EdgeRequestContext<{ SITE_TITLE: string }>,
  render: null as unknown as EdgeRenderContext,
};
```

## گزینه‌ها (`EdgeHandlerOptions<Env>`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `template` | `string` | — (اجباری) | قالب HTML پایه؛ اگر `<html>` نداشته باشد در پوشش HTML قرار می‌گیرد |
| `app` | `(context: EdgeRenderContext & EdgeRequestContext<Env>) => App` | — | factory نمونهٔ App مخصوص درخواست |
| `state` | `Record<string, unknown> \| ((url, context) => Record \| Promise<Record>)` | `{}` | state اولیه/loader پیش از mount |
| `head` | `HeadInput \| ((url, context) => HeadInput \| Promise<HeadInput>)` | — | سرعنوان‌های صفحه |
| `i18n` | `EdgeI18nInput \| ((url, context) => EdgeI18nInput \| Promise<EdgeI18nInput>)` | — | locale/dir/messages متعلق به درخواست |
| `assets` | `(path, context) => Promise<Response \| undefined>` | — | پاسخ دارایی؛ `undefined` یعنی miss تمیز |
| `root` | `string` | از `@zenith/ssr/edge` | انتخابگر ریشهٔ mount |
| `timeout` | `number` (ms > 0) | `30000` | سقف زمانی درخواست؛ عبور ⇒ `504` |
| `health` | `string \| false` | `'/health'` | مسیر health check؛ `false` غیرفعال |
| `cacheControl` | `string` | `'no-store'` | مقدار هدر `Cache-Control` |
| `csp` | `{ nonce?: boolean; policy?: string }` | — | CSP با `{{nonce}}` در policy؛ nonce با Web Crypto |
| `domImpl` | `'linkedom' \| 'happy-dom'` | `'linkedom'` | پیاده‌سازی DOM؛ `happy-dom` نیازمند `createDOM` |
| `createDOM` | `(template, context) => EdgeDOM \| Promise<EdgeDOM>` | — | factory صریح DOM؛ خروجی `{ document, dispose? }` |
| `waitUntil` | `boolean` | `true` | استفاده از `executionContext.waitUntil` برای کارهای پس‌زمینه |
| `onResponse` | `(response: Response, context) => void \| Promise<void>` | — | callback پس از ساخت پاسخ (دریافت clone) |

`DEFAULTS = { timeout: 30000, health: '/health', cacheControl: 'no-store', domImpl: 'linkedom', waitUntil: true }`.

### `EdgeRequestContext<Env>`

```ts
interface EdgeRequestContext<Env = unknown> {
  request: Request;
  url: URL;
  env: Env | undefined;
  executionContext: EdgeExecutionContext | undefined;
  signal: AbortSignal;
}
```

`EdgeExecutionContext = { waitUntil(promise: Promise<unknown>): void }`؛ `EdgeDOM = { document: Document; dispose?(): void | Promise<void> }`.

## ورودی‌ها و رفتار

| نماد | امضا | توضیح |
|---|---|---|
| `createFetchHandler` | `<Env>(options) => (request, env?, executionContext?) => Promise<Response>` | هندلر Fetch استاندارد |
| `createCloudflareHandler` | `<Env>(options) => { fetch(request, env?, ctx?) }` | خروجی module Worker |
| `createDenoHandler` | `(options) => (request: Request, info?) => Promise<Response>` | سازگار با `Deno.serve` |

- **متدها:** `GET`/`HEAD` پشتیبانی می‌شوند؛ غیر آن `405` با هدر `Allow: GET, HEAD`.
- **Health:** در مسیر `health` پاسخ سلامت برمی‌گردد (بدون mount)؛ `health: false` آن را خاموش می‌کند.
- **Assets:** مسیر (path) پیش از فراخوانی `assets` از نظر traversal/فرمت نامعتبر بررسی می‌شود؛ `undefined` ⇒ ادامهٔ رندر صفحه.
- **State:** با `cloneRequestState` کپی می‌شود (آبجکت‌های سادهٔ تودرتو، مجموعه‌ها، Readableهای متعارف با signalهای تازه). accessorها، نمونه‌های کلاس ناشناخته و آبجکت‌های غیرقابل کپی ⇒ `ZEN-1811`.
- **زمان‌بندی:** `timeout` و لغو `request.signal` با هم به `AbortController` داخلی map می‌شوند؛ نتیجهٔ دیرهنگام نه mount می‌کند و نه پاسخ منتشر می‌کند.
- **Factory اپ:** در scope رجیستری متعلق به درخواست اجرا می‌شود؛ داخل factory/mount از `context.document`، `context.head` و `context.state` استفاده کنید نه globals محیطی. factory async یا App مشترک/قرضی برنگردانید.
- **پس از پاسخ:** `onResponse(responseClone, context)` و dispose غیرهمگام DOM جزو کارهای پس‌زمینهٔ ثبت‌شده در `waitUntil` هستند؛ بدون `executionContext`، در همان deadline درخواست await می‌شوند.
- **i18n:** locale/dir/messages متعلق به درخواست برای head و hydration فراهم می‌شود؛ پلاگین‌های ترجمه باید در factory اپ نصب شوند نه با تغییر state سراسری.
- **سریال‌سازی hydration:** با JSON semantics سازگار است؛ `Map`/`Set`/`Date`/`RegExp` برای جداسازی درخواست کپی می‌شوند اما codec خودکار سمت کلاینت برای آن‌ها وعده داده نمی‌شود. برای round-trip از داده‌های JSON-compatible استفاده کنید.

## خطاها

| کد | معنا |
|---|---|
| `ZEN-1811` | هاست Fetch یا پیکربندی پشتیبانی‌نشده (نبود `Request`/`Response`، `template` نامعتبر، `timeout` نامعتبر، `domImpl` نامعتبر، `happy-dom` بدون `createDOM`، Web Crypto در دسترس نیست، state غیرقابل کپی) |
| `ZEN-1812` | DOM در دسترس نیست (بارگذاری `linkedom` ناموفق یا `document` نبود/قبلاً استفاده شده) |

## مستندات مرتبط

- [`@zenith/ssr`](../ssr/README.md) — `@zenith/ssr/edge` و `renderToString` سرور
- [`@zenith/runtime-core`](../runtime-core/README.md) — `createApp` و hydration
- [`@zenith/head`](../head/README.md) — `HeadInput` برای `renderHead`
- [`@zenith/adapter-node`](../adapter-node/README.md) — آداپتور Node (با jsdom/ALS)
- [README ریشه](../../README.md)

## مجوز

MIT
