# @zenith/adapter-node

آداپتور Node.js برای رندر سمت سرور زنیت — با استفاده از موتور مشترک `@zenith/ssr` و `AsyncLocalStorage` بومی `node:async_hooks` (شامل Node 18 که `process.getBuiltinModule` ندارد). شامل handler استاندارد Node، سرو فایل استاتیک مقاوم به path traversal/symlink، middleware سازگار با Express، handler سازگار با Fastify و سرور با خاموشی graceful. وابستگی‌ها: `@zenith/ssr`، `@zenith/errors`، `@zenith/shared`، `@zenith/logger`، `@zenith/runtime-core`، `@zenith/schema`؛ peer اختیاری: `jsdom` (`^24 || ^29.1`) برای تجزیهٔ قالب.

## ویژگی‌ها

- **مالکیت درخواست:** `app(context)` اجباری است و باید برای هر درخواست یک **App تازه** برگرداند؛ رندرکننده آن را حتی در شکست mount/سریال‌سازی dispose می‌کند. نتیجهٔ دیرهنگام factory پس از abort/timeout بدون mount شدن dispose می‌شود و DOM آن هرگز به درخواست دیگری داده نمی‌شود. استفادهٔ مجدد از App یک factory رد می‌شود.
- **قالب امن:** قالب (`template`) به ازای هر درخواست با jsdom تجزیه می‌شود (اسکریپت اجرا نمی‌شود)، باید دقیقاً یک `<!--zen-outlet-->` داشته باشد (وگرنه `ZEN-1802`)، سرِ تگ‌های `<script>/<style>` با nonce بازنویسی و تگ‌های head با `data-zen-head`/تگ یکسان جایگزین می‌شوند.
- **Streaming یا رشته:** `stream: true` (پیش‌فرض) با `renderToStream` و backpressure بومی؛ `stream: false` با `renderToString` و `ETag`/`Content-Length`.
- **Compression:** `gzip`/`br` بر اساس `Accept-Encoding` با وزن‌دهی `q`؛ اگر representation قابل قبولی نباشد `406`؛ `Vary: Accept-Encoding`؛ در صورت درخواست `identity` با وزن بیشتر، بدون فشرده‌سازی.
- **CSP با nonce:** nonce تصادفی ۱۶ بایتی (base64) برای هر پاسخ؛ هدر پیش‌فرض `default-src 'self'; script-src 'self' 'nonce-…'; style-src 'self' 'nonce-…'`؛ در `csp.policy` سفارشی، `{{nonce}}` جایگزین می‌شود.
- **Static middleware:** `serveStatic` فقط `GET`/`HEAD`؛ مسیر decode نامعتبر ⇒ 400؛ `\0`، `\`، `..`، dotfile یا خروج symlink (از طریق `realpath`) ⇒ 403؛ ETag ضعیف `W/"size-mtime"` + `Last-Modified`؛ کش `public, max-age=N[, immutable]`؛ `304` با `If-None-Match`؛ `X-Content-Type-Options: nosniff`.
- **graceful shutdown:** `createNodeServer` سوکت‌های باز (شامل upgraded) را در deadline نابود می‌کند؛ `close()` idempotent است؛ هیچ process signal listener نصب نمی‌کند.

## نصب و ورود

```bash
npm install @zenith/adapter-node jsdom
```

```ts
import {
  createNodeServer,
  createNodeHandler,
  serveStatic,
  createExpressMiddleware,
  toExpressMiddleware,
  createFastifyHandler,
  toFastifyHandler,
  nodeHandlerOptions,
  DEFAULTS,
  type NodeHandlerOptions,
  type NodeServerOptions,
  type NodeServer,
  type NodeAddress,
  type StaticOptions,
  type StaticHandler,
  type ExpressMiddleware,
  type FastifyHandler,
  type Compression,
} from '@zenith/adapter-node';
```

## شروع سریع

```ts test
import { createApp } from '@zenith/runtime-core';
import {
  createNodeServer,
  createNodeHandler,
  serveStatic,
  toExpressMiddleware,
  toFastifyHandler,
  nodeHandlerOptions,
  DEFAULTS,
  type NodeHandlerOptions,
  type NodeServerOptions,
  type NodeServer,
  type NodeAddress,
  type StaticOptions,
  type StaticHandler,
  type ExpressMiddleware,
  type FastifyHandler,
  type Compression,
} from '@zenith/adapter-node';

const template = `<!doctype html><html><head><title>نمونه</title></head><body><main id="app"><!--zen-outlet--><h1 zen-text="title"></h1></main><script type="module" src="/entry.js"></script></body></html>`;

const options: NodeServerOptions = {
  template,
  app: () => createApp(),
  state: () => ({ title: 'خوش آمدید' }),
  csp: { nonce: true },
  staticDir: './public',
  staticOptions: { maxAge: 3600 },
  port: 3000,
  host: '127.0.0.1',
  gracefulShutdownTimeout: 10_000,
  headersTimeout: 10_000,
  requestTimeout: 30_000,
  compression: 'br',
  etag: true,
};

const resolved: NodeHandlerOptions = nodeHandlerOptions.resolve({ template, app: () => createApp() });

const server: NodeServer = createNodeServer(options);
const address: NodeAddress = { port: 3000, host: '127.0.0.1' };
const handler = server.handler;

const express: ExpressMiddleware = toExpressMiddleware(handler);
const fastify: FastifyHandler = toFastifyHandler(handler);

const assets: StaticHandler = serveStatic('./public', {
  prefix: '/assets',
  maxAge: 3600,
  immutable: true,
  etag: true,
  compression: true,
} satisfies StaticOptions);

const defaults: Readonly<{
  stream: true;
  timeout: 10000;
  trustProxy: false;
  health: '/healthz';
  cacheControl: 'no-store';
  compression: true;
  etag: true;
}> = DEFAULTS;

export const quickStart = { resolved, server, address, express, fastify, assets, defaults };
```

### Express

```ts
// app.ts — Express به‌عنوان peer نصب است، اما این آداپتور هیچ API اکسپرس را import نمی‌کند
import express from 'express';
import { createApp } from '@zenith/runtime-core';
import { createNodeHandler, toExpressMiddleware } from '@zenith/adapter-node';

const app = express();
const render = toExpressMiddleware(
  createNodeHandler({
    template: '<!doctype html><html><body><div id="app"><!--zen-outlet--></div></body></html>',
    app: () => createApp(),
  }),
);

app.use('/api', express.json());
app.use(render);
app.listen(3000);
```

### Fastify

```ts
// server.ts
import Fastify from 'fastify';
import { createApp } from '@zenith/runtime-core';
import { createNodeServer, toFastifyHandler } from '@zenith/adapter-node';

const nodeServer = createNodeServer({
  template: '<!doctype html><html><body><div id="app"><!--zen-outlet--></div></body></html>',
  app: () => createApp(),
});
const fastify = Fastify();
fastify.get('/*', toFastifyHandler(nodeServer.handler));
await fastify.listen({ port: 3000 });
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `createNodeHandler` | `(options: NodeHandlerOptions) => NodeHandler` | ساخت handler با اعتبارسنجی همگام؛ بدون ALS ⇒ `ZEN-1803`؛ قالب بدون outlet ⇒ `ZEN-1802` |
| `createNodeServer` | `(options: NodeServerOptions) => NodeServer` | سرور HTTP با shutdown graceful؛ تنظیمات نامعتبر ⇒ `ZEN-1001` |
| `serveStatic` | `(directory: string, options?: StaticOptions) => StaticHandler` | middleware استاتیک؛ شکل قدیمی `serveStatic({ root, ... })` منسوخ است |
| `createExpressMiddleware` | `(options: NodeHandlerOptions) => ExpressMiddleware` | handler را یک‌بار می‌سازد و به middleware اکسپرس تبدیل می‌کند |
| `toExpressMiddleware` | `(handler: NodeHandler) => ExpressMiddleware` | adapt کردن handler موجود؛ miss ⇒ `next()`، رد wrapper ⇒ `next(error)` |
| `createFastifyHandler` | `(options: NodeHandlerOptions) => FastifyHandler` | handler را یک‌بار می‌سازد و به handler فست‌فای تبدیل می‌کند |
| `toFastifyHandler` | `(handler: NodeHandler) => FastifyHandler` | `reply.hijack?.()`؛ miss ⇒ `reply.callNotFound?.()` (اگر header ارسال نشده و destroy نشده)؛ خطای wrapper ⇒ `reply.send?.(error)` |
| `nodeHandlerOptions` | `{ schema, resolve(input), DEFAULTS }` | `defineOptions('NodeHandlerOptions', schema)` توسعه‌یافته؛ `resolve` با `validate(..., { mode: 'throw' })` اعتبارسنجی و `Object.freeze` می‌کند |
| `DEFAULTS` | `Readonly<{ stream; timeout; trustProxy; health; cacheControl; compression; etag }>` | پیش‌فرض‌های منجمد (پایین) |

### `NodeHandlerOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `template` | `string \| ((ctx: NodeRequestContext) => string \| Promise<string>)` | — (اجباری) | قالب HTML؛ رشته باید `<!--zen-outlet-->` داشته باشد؛ برای هر درخواست با jsdom تازه تجزیه می‌شود |
| `app` | `(ctx: NodeAppContext) => App \| Promise<App>` | — (اجباری) | باید App تازه برگرداند؛ مالکیت به درخواست منتقل و در پایان dispose می‌شود |
| `state` | `Record<string, unknown> \| ((url: string, ctx) => Record \| Promise<Record>)` | `{}` | state اولیه؛ با `cloneRequestState` کلون می‌شود |
| `head` | `NodeHeadInput \| ((url, ctx) => NodeHeadInput \| Promise<NodeHeadInput>)` | — | متادیتای head (`jsonLd` می‌تواند آرایه باشد) |
| `i18n` | `NodeI18nInput \| ((url, ctx) => NodeI18nInput \| Promise<NodeI18nInput>)` | — | ورودی i18n (`messages` به‌صورت `Record<string, unknown>`) |
| `stream` | `boolean` | `true` | رندر استریمی (پیش‌فرض) یا رشته‌ای |
| `timeout` | `number` (ms، ۰..۲۱۴۷۴۸۳۶۴۷) | `10000` | deadline رندر؛ انقضا ⇒ 503 `Render timeout` (کد `ZEN-1801`) |
| `trustProxy` | `boolean` | `false` | اعتماد به هدرهای `X-Forwarded-Proto`/`X-Forwarded-For` برای `url`/`ip` |
| `health` | `string \| false` | `'/healthz'` | مسیر health check (پاسخ `{"status":"ok"}` با JSON)؛ `false` غیرفعال |
| `cacheControl` | `string \| ((req, result: Readonly<SSRResult>) => string)` | `'no-store'` | مقدار هدر `Cache-Control`؛ تابع قبل از commit صدا زده می‌شود؛ مقدار غیررشته یا دارای CR/LF ⇒ `ZEN-1001` |
| `csp` | `{ nonce?: boolean; policy?: string }` | `{ nonce: true }` | nonce هر پاسخ؛ در `policy`، `{{nonce}}` جایگزین می‌شود |
| `staticDir` | `string` | — | پوشهٔ فایل‌های استاتیک؛ پیش از health و رندر سرو می‌شود |
| `staticOptions` | `StaticOptions` | — | گزینه‌های `serveStatic` برای `staticDir` |
| `static` | `StaticOptions & { root: string }` | — | **منسوخ**؛ به‌جای آن `staticDir` + `staticOptions` |
| `compression` | `boolean \| 'gzip' \| 'br'` | `true` | `true` ⇒ اولویت `br` سپس `gzip`؛ اگر representation قابل قبولی نباشد ⇒ `406` |
| `etag` | `boolean` | `true` | ارسال/محاسبهٔ `ETag` برای فایل‌های استاتیک و پاسخ |
| `routes` | `string[] \| ((path: string) => boolean)` | — | فقط این مسیرها رندر می‌شوند؛ عدم پذیرش ⇒ `next()` یا 404 |
| `onError` | `(error: unknown, { req, res }) => void` | — | هوک خطا؛ شکل positional قدیمی `(error, req, res)` منسوخ است |
| `onAbort` | `(req: IncomingMessage) => void` | — | حداکثر یک‌بار هنگام abort/timeout درخواست |
| `logger` | `{ info(message, fields); error(message, fields) }` | `logger` از `@zenith/logger` | لاگر سفارشی برای `Request complete.`/`Request failed.` |

### `NodeServerOptions` (توسعهٔ `NodeHandlerOptions`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `port` | `number` (عدد صحیح ۰..۶۵۵۳۵) | `3000` | پورت شنود |
| `host` | `string` | `'0.0.0.0'` | آدرس شنود |
| `gracefulShutdownTimeout` | `number` (ms) | `10000` | deadline تخلیهٔ اتصال‌ها؛ پس از آن سوکت‌ها (شامل upgraded) destroy می‌شوند |
| `shutdownTimeout` | `number` | — | **منسوخ**؛ جانشین `gracefulShutdownTimeout` |
| `headersTimeout` | `number` (ms) | `10000` | بودجهٔ دریافت کامل هدر درخواست (روی `server.headersTimeout` و تایمر سوکت) |
| `requestTimeout` | `number` (ms) | `30000` | بودجهٔ دریافت کل درخواست؛ `0` غیرفعال (معنای Node)؛ توقف در رندر با `timeout` پوشش داده می‌شود |

### `StaticOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `prefix` | `string` | `'/'` | پیشوند URL؛ باید با `/` شروع شود و `?`/`#` نداشته باشد |
| `maxAge` | `number` (ثانیه، ≥۰) | `0` | `Cache-Control: public, max-age=N` |
| `immutable` | `boolean` | `false` | افزودن `immutable` به `Cache-Control` |
| `etag` | `boolean` | `true` | هدر ETag ضعیف `W/"size-mtime"` و پاسخ `304` با `If-None-Match` |
| `compression` | `Compression` | `true` | فشرده‌سازی فقط برای content-typeهای فشرده‌پذیر |

### تایپ‌های زمینه

| تایپ | شکل | توضیح |
|---|---|---|
| `NodeRequestContext` | `{ req, res, url: URL, ip?, requestId, nonce?, signal: AbortSignal, onDispose(fn) }` | زمینهٔ هر درخواست؛ `onDispose` منابع loader را در موفقیت/خطا/timeout/abort آزاد می‌کند |
| `NodeAppContext` | `SSRAppContext & NodeRequestContext` | زمینهٔ ارسالی به `app(ctx)` (شامل `route` و `signal`) |
| `NodeHeadInput` | `Omit<SSRHeadInput, 'jsonLd'> & { jsonLd?: Record \| Array<Record> }` | ورودی head |
| `NodeI18nInput` | `Omit<SSRI18nInput, 'messages'> & { messages?: Record<string, unknown> }` | ورودی i18n |
| `NodeHandler` | `(req: IncomingMessage, res: ServerResponse, next?: () => void) => Promise<void>` | handler استاندارد Node |
| `StaticHandler` | `(req, res, next?) => Promise<boolean>` | `false` یعنی miss خالص (و `next?.()` صدا زده شده) |
| `ExpressMiddleware` | `(req: unknown, res: unknown, next: (error?: unknown) => void) => void` | middleware اکسپرس |
| `FastifyHandler` | `(request: FastifyRawRequest, reply: FastifyRawReply) => void` | handler فست‌فای |
| `FastifyRawRequest` | `{ raw: IncomingMessage }` | فقط `raw` مصرف می‌شود |
| `FastifyRawReply` | `{ raw: ServerResponse; hijack?(); callNotFound?(); send?(payload) }` | فقط `raw` و helperهای اختیاری |
| `NodeServer` | `{ server; handler; listen(); listen(port, host?); close(); dispose() }` | `Disposable`؛ `listen()` بدون آرگومان `NodeAddress` برمی‌گرداند |
| `NodeAddress` | `{ port: number; host: string }` | آدرس واقعی پس از listen |
| `Compression` | `boolean \| 'gzip' \| 'br'` | نوع گزینهٔ فشرده‌سازی |

## رفتار پردازش درخواست (`createNodeHandler`)

1. `X-Request-Id` (UUID تصادفی) روی پاسخ؛ `start` برای لاگ.
2. اگر `staticDir`/`static` تنظیم شده باشد، `serveStatic` اول اجرا می‌شود؛ اگر `true` برگرداند کار تمام است.
3. مسیر `health` (اگر `false` نباشد) با پاسخ JSON `{"status":"ok"}`.
4. اگر `routes` مسیر را نپذیرد: در حضور `next` ⇒ `next()`، در غیر این صورت `404 Not Found`.
5. deadline (`timeout`) با `AbortController`؛ abort ⇒ `onAbort` حداکثر یک‌بار.
6. بارگذاری `template`، `state`، `head`، `i18n` (هر کدام می‌تواند sync/async و در برابر abort محافظت‌شده باشد).
7. nonce تازه (در صورت `csp.nonce`) و ساخت `NodeRequestContext` منجمد؛ `prepareTemplate` قالب را تجزیه می‌کند.
8. رندر با `renderToStream` (شامل `shell` و `chunkSize: 16384`) یا `renderToString`.
9. هدرها: `Vary` شامل `Accept-Encoding`، تعیین کدگذاری:
   - بدون `Accept-Encoding` یا `identity` مرجح ⇒ بدون فشرده‌سازی؛
   - `false` ⇒ `406` با بدنهٔ خالی؛
   - `X-Content-Type-Options: nosniff`، `Content-Type: text/html; charset=utf-8`؛
   - `Content-Security-Policy` در صورت وجود nonce یا `csp.policy`.
10. `HEAD` فقط هدرها را برمی‌گرداند؛ در غیر این صورت pipeline فشرده/خام روی پاسخ.
11. **خطاها:** `InvalidRequestURL` ⇒ `400 Bad Request`؛ timeout یا `ZEN-1801` ⇒ `503 Render timeout`؛ سایر ⇒ `500 Internal Server Error`. هدرهای `Content-Encoding`/`Content-Length`/`ETag`/`Cache-Control`/`Content-Security-Policy` پاک و `Cache-Control: no-store` اعمال می‌شود؛ اگر هدرها قبلاً ارسال شده باشد `res.destroy()`. اگر پاسخ قبلاً پایان یافته/در حال ارسال باشد، خطا نادیده گرفته می‌شود.
12. در `finally`: پاک‌کردن تایمر، abort، بستن stream (`closeStream` با await)، اجرای cleanupهای ثبت‌شده با `onDispose`، dispose قالب.

## `serveStatic` — جزئیات امنیتی و کش

- فقط `GET` و `HEAD`؛ سایر متدها ⇒ miss.
- decode نامعتبر مسیر ⇒ `400`؛ حضور `\0`، `\`، `..` در بخش‌های مسیر، نام فایل شروع‌شده با `.` (dotfile) یا خروج از ریشه پس از `realpath` ⇒ `403`.
- بررسی هم‌ریشه‌بودن با `relative` و `isAbsolute` (ایمن روی Windows).
- MIME برای `.html`, `.css`, `.js`, `.mjs`, `.json`, `.svg`, `.png`, `.jpg`, `.jpeg`, `.webp`, `.ico`, `.woff2`, `.wasm`؛ سایر ⇒ `application/octet-stream`.
- هدرها: `ETag` ضعیف، `Last-Modified`، `Cache-Control`، `X-Content-Type-Options: nosniff`، `Vary: Accept-Encoding`؛ `304` در صورت تطابق `If-None-Match`.
- `ENOENT`/`ENOTDIR` ⇒ miss خالص (اجرای `next?.()` و برگشت `false`).
- فشرده‌سازی فقط برای content-typeهای فشرده‌پذیر و بر اساس `Accept-Encoding`.
- ورودی نامعتبر (ریشهٔ خالی، `prefix` بد، `maxAge` منفی/غیرمتناهی، `compression` نامعتبر) ⇒ `ZEN-1001`.

## `createNodeServer` — چرخهٔ عمر

- `listen()`: اگر سرور قبلاً با همان آدرس در حال listening باشد، idempotent است و همان `NodeAddress` را برمی‌گرداند؛ اگر پورت/هاست متفاوت باشد خطای `ZEN-1001`.
- `listen(port, host?)`: شکل سازگاری؛ `Promise<void>`.
- `close()`: idempotent؛ توقف پذیرش اتصال جدید، انتظار برای اتمام پاسخ‌ها تا deadline؛ سپس `destroy` سوکت‌های باقی‌مانده (شامل upgraded) و `closeAllConnections` در deadline.
- `dispose()`: بدون await؛ shutdown را آغاز می‌کند و خطا را با `logger.error` گزارش می‌دهد.
- هیچ listener سیگنال فرآیند (`SIGTERM`/`SIGINT`) نصب نمی‌شود؛ مدیریت سیگنال با برنامه است.

```ts test
import { createApp } from '@zenith/runtime-core';
import { createNodeServer, createNodeHandler, DEFAULTS } from '@zenith/adapter-node';

const template = '<!doctype html><html><body><div id="app"><!--zen-outlet--></div></body></html>';
const handler = createNodeHandler({
  template,
  app: () => createApp(),
  routes: ['/', '/about'],
  onAbort: () => {},
  onError: (error: unknown, options: unknown) => {
    void error;
    void options;
  },
  cacheControl: (req, result) => {
    void req;
    return result.route === '/' ? 'public, max-age=60' : 'no-store';
  },
  logger: {
    info: (message, fields) => {
      void message;
      void fields;
    },
    error: (message, fields) => {
      void message;
      void fields;
    },
  },
});

const server = createNodeServer({
  template,
  app: () => createApp(),
  port: 0,
  headersTimeout: 5000,
  requestTimeout: 0,
  gracefulShutdownTimeout: 2000,
});

const defaults: typeof DEFAULTS = DEFAULTS;
export const lifecycle = { handler, server, defaults };
```

## خطاها و لاگ‌ها

| کد/وضعیت | منبع | معنا |
|---|---|---|
| `ZEN-1001` | `createNodeServer`/`serveStatic`/`cacheControl` | گزینه یا مقدار هدر نامعتبر (پورت خارج از بازه، timeout منفی، ریشهٔ خالی، `Cache-Control` دارای CR/LF و ...) |
| `ZEN-1801` | handler | timeout رندر (`503 Render timeout`) |
| `ZEN-1802` | `createNodeHandler`/`prepareTemplate` | قالب رشته‌ای بدون `<!--zen-outlet-->` یا بیش از یک outlet / ساختار نامعتبر |
| `ZEN-1803` | `createNodeHandler` | `AsyncLocalStorage` در runtime جاری در دسترس نیست |
| `400 Bad Request` | handler | URL درخواست نامعتبر (`InvalidRequestURL`) |
| `406` | handler | `Accept-Encoding` هیچ representation قابل قبولی نمی‌دهد |
| `500 Internal Server Error` | handler | خطای رندر/loader/هوک (جزئیات در لاگ با `requestId`) |
| `logger.info/error` | handler | `Request complete.` با `requestId, method, status, durationMs`؛ `Request failed.` با `requestId` |

> **نکتهٔ jsdom:** `prepareTemplate` به `jsdom` نیاز دارد و در تجزیهٔ قالب، اسکریپت‌ها اجرا نمی‌شوند. نصب `jsdom` به‌عنوان peer (نسخه‌های `^24` یا `^29.1`) لازم است.

## مستندات مرتبط

- [`@zenith/ssr`](../ssr/README.md) — موتور `renderToString`/`renderToStream` و `SSRResult`
- [`@zenith/runtime-core`](../runtime-core/README.md) — `createApp` و `App`
- [`@zenith/errors`](../errors/README.md) — `createReservedError` و کدهای `ZEN-1001`/`ZEN-180x`
- [`@zenith/logger`](../logger/README.md) — `logger` پیش‌فرض
- [`@zenith/schema`](../schema/README.md) — `defineOptions`/`validate` پشت `nodeHandlerOptions`
- [README ریشه](../../README.md)

## مجوز

MIT
