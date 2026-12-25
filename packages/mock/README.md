# @zenith/mock

شبیه‌سازی HTTP/WebSocket برای تست و توسعه — `fetch` و `WebSocket` را در مرز شبکه جایگزین می‌کند، بدون دست‌زدن به کلاینت. لایهٔ L1، ESM.

## ویژگی‌ها

- **Handlerهای REST:** `rest.get/post/put/patch/delete/head/options/all` با الگوی رشته‌ای (`/users/:id`) یا `RegExp`.
- **پاسخ‌های ساده:** `respond({ status, headers, json, text })` یا برگرداندن `Response` خام.
- **Passthrough:** `passthrough()` / `PASSTHROUGH` برای عبور درخواست به `fetch` واقعی (مثلاً در حالت `onUnhandledRequest: 'bypass'`).
- **تأخیر و زمان:** `latency` عددی یا بازهٔ `[start, end]` با `random` و `clock` تزریق‌پذیر (`delay(ms, { signal?, clock? })`).
- **WebSocket:** `ws.link(url)` با رویداد `connection` و کلاینت `{ send, close, addEventListener, removeEventListener }`.
- **دو روش نصب:** `installFetchMock(server, ...)` در Node/تست‌ها یا `setupWorker(server, options)` با worker bundle (`@zenith/mock/worker`).
- **گزینه‌های معتبر با schema:** `mockOptions` / `mockOptionsSchema` (`@zenith/schema`) و گزینه‌های نامعتبر با `TypeError` رد می‌شوند.
- **ثبت تمیز:** `calls` فقط `{ method, route, status }` را نگه می‌دارد — بدون header، query، body یا payload پاسخ.

## نصب و ورود

```bash
npm install @zenith/mock
```

```ts
import {
  createMockServer,
  rest,
  respond,
  passthrough,
  delay,
  PASSTHROUGH,
  ws,
  installFetchMock,
  setupWorker,
  DEFAULTS,
  mockOptions,
  mockOptionsSchema,
  type MockWorkerOptions,
  type MockResolver,
  type MockRequestContext,
  type MockResponseOptions,
  type RestHandler,
  type MockClock,
  type SocketHandler,
  type MockSocketClient,
  type MockHandler,
  type MockOptions,
  type MockCall,
  type MockServer,
  type FetchMockOptions,
} from '@zenith/mock';
```

## شروع سریع

```ts test
import {
  createMockServer,
  rest,
  respond,
  passthrough,
  delay,
  PASSTHROUGH,
  ws,
  installFetchMock,
  setupWorker,
  DEFAULTS,
  mockOptions,
  mockOptionsSchema,
  type MockOptions,
  type MockResolver,
  type MockRequestContext,
  type RestHandler,
  type MockServer,
  type SocketHandler,
  type MockSocketClient,
  type MockHandler,
  type MockWorkerOptions,
  type FetchMockOptions,
} from '@zenith/mock';

const options: MockOptions = {
  onUnhandledRequest: 'error', // 'error' | 'warn' | 'bypass'
  baseURL: 'http://localhost',
  latency: [10, 40],
  record: true,
  maxCalls: 1000,
  random: () => 0.5,
  onWarning: (message) => { void message; },
};
const validated: MockOptions = mockOptions.resolve(options);

const listResolver: MockResolver = async ({ params, url, respond: reply }) => {
  await delay(10);
  return reply({ status: 200, json: { items: [], page: params.page, href: url.href } });
};

const handlers: RestHandler[] = [
  rest.get('/users', listResolver),
  rest.get('/users/:id', ({ params }) => respond({ json: { id: params.id } })),
  rest.post('/users', ({ request }) => respond({ status: 201, json: { created: true, url: request.url } })),
  rest.put('/users/:id', () => passthrough()),
  rest.patch('/users/:id', () => new Response('ok', { status: 200 })),
  rest.delete('/users/:id', () => respond({ status: 204 })),
  rest.head('/users', () => respond({ status: 200 })),
  rest.options('/users', () => respond({ status: 204 })),
  rest.all('/fallback', () => PASSTHROUGH),
];

const socketHandler: SocketHandler = ws.link('ws://localhost/chat');
const offSocket = socketHandler.on('connection', ({ client, url }) => {
  client.send(`connected:${url}`);
  client.addEventListener('message', (event) => {
    void event;
  });
  return () => undefined;
});
offSocket();

const server: MockServer = createMockServer(handlers, validated);
const cleanupListen = server.listen();

// شبیه‌سازی یک درخواست بدون fetch واقعی:
const response = await server.dispatch(new Request('http://localhost/users?page=2'));
if (response === PASSTHROUGH) {
  // درخواست به fetch واقعی می‌رسد
} else {
  const same: boolean = response instanceof Response;
  void same;
}
const handled: Response = await server.handle(new Request('http://localhost/users', { method: 'POST' }));

// ثبت handler جدید (اولویت با handlerهای تازه — prepend):
server.use(rest.get('/health', () => respond({ json: { ok: true } })));
const calls: readonly { method: string; route: string; status?: number }[] = server.calls;

// جایگزینی/بازنشانی:
server.reset();
server.close();
server.dispose();

// نصب روی fetch:
const fetchOptions: FetchMockOptions = {
  target: globalThis,
  onRequest: (_request) => { /* اختیاری */ },
};
const uninstall = installFetchMock(server, fetchOptions);
uninstall();

// نصب روی worker (کلاینت/مرورگر):
const workerOptions: MockWorkerOptions = {
  url: '/mockServiceWorker.js',
  activationTimeout: 5000,
};
const workerCleanup: Promise<() => void> = setupWorker(server, workerOptions);
void workerCleanup;

const summary = {
  handled,
  calls,
  cleanupListen,
  defaults: DEFAULTS,
  valid: mockOptionsSchema,
  extra: rest,
  types: null as unknown as MockHandler | MockRequestContext | MockSocketClient,
};
export { summary };
```

## API

### `createMockServer(initial?, options?) => MockServer`

| عضو | امضا | توضیح |
|---|---|---|
| `baseURL` | `readonly string` | آدرس پایهٔ حل مسیرها |
| `listen` | `() => Cleanup` | نصب fetch + sockets؛ idempotent |
| `close` | `() => void` | حذف نصب |
| `use` | `(...handlers: MockHandler[]) => void` | افزودن handler؛ handler جدیدتر اولویت دارد (prepend) |
| `reset` | `() => void` | پاک‌کردن handlerهای اضافه‌شده در runtime و وضعیت |
| `calls` | `readonly MockCall[]` | لاگ فریزشده از `{ method, route, status? }` |
| `dispatch` | `(request: Request) => Promise<Response \| typeof PASSTHROUGH>` | حل درخواست بدون fetch واقعی |
| `handle` | `(request: Request, fallback?: typeof fetch) => Promise<Response>` | حل یا forwarding به fetch |
| `installSockets` | `(target?: typeof globalThis) => Cleanup` | جایگزینی `WebSocket` هدف |
| `dispose` | `() => void` | آزادسازی کامل (idempotent) |

### `MockOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `onUnhandledRequest` | `'error' \| 'warn' \| 'bypass'` | `'error'` | رفتار با درخواست بی‌handler (`error` ⇒ `ZEN-2530`، `warn` هشدار، `bypass` عبور به fetch اصلی) |
| `baseURL` | `string` | `'http://localhost'` | آدرس پایه (باید URL معتبر باشد) |
| `latency` | `number \| readonly [number, number]` | `0` | تأخیر ms؛ بازه باید `0 ≤ start ≤ end ≤ 2147483647` باشد (وگرنه `TypeError('Invalid mock latency.')`) |
| `record` | `boolean` | `false` | ثبت `calls` |
| `maxCalls` | `number` (int ≥ 1) | `1000` | سقف `calls` (قدیمی‌ها حذف می‌شوند) |
| `random` | `() => number` | `Math.random` | منبع تصادفی برای latency بازه‌ای |
| `clock` | `MockClock` (`{ setTimeout, clearTimeout }`) | `globalThis` | ساعت تزریقی |
| `onWarning` | `(message: string) => void` | — | دریافت هشدارها |

`DEFAULTS = { onUnhandledRequest: 'error', baseURL: 'http://localhost', latency: 0, record: false, maxCalls: 1000 }`. گزینه‌های نامعتبر `TypeError('Invalid mock options.')` می‌دهند.

### `rest` و resolver

```ts
rest = { get, post, put, patch, delete, head, options, all }
// هر متد: (url: string | RegExp, resolver: MockResolver) => RestHandler

type MockResolver = (
  context: MockRequestContext,
) => Response | typeof PASSTHROUGH | void | Promise<Response | typeof PASSTHROUGH | void>;
```

`MockRequestContext = { request, params, url, signal, respond(options?) }`.

| نماد | امضا | توضیح |
|---|---|---|
| `respond` | `(options?: MockResponseOptions) => Response` | `MockResponseOptions = { status?=200, headers?, json?, text? }`؛ `json` و `text` هم‌زمان مجاز نیستند؛ `json` ⇒ `Content-Type: application/json` |
| `passthrough` | `() => typeof PASSTHROUGH` | عبور به fetch واقعی |
| `delay` | `(ms: number, options?: { signal?: AbortSignal; clock?: MockClock }) => Promise<void>` | انتظار قابل‌لغو |
| `PASSTHROUGH` | unique symbol | نشانهٔ عبور |

### WebSocket: `ws.link(url) => SocketHandler`

| عضو | امضا | توضیح |
|---|---|---|
| `on` | `('connection', (info: { client: MockSocketClient; url: string }) => Cleanup) => Cleanup` | ثبت listener اتصال |
| `MockSocketClient` | `{ send(data), close(), addEventListener(type, listener), removeEventListener(type, listener) }` | کلاینت شبیه‌سازی‌شده |

### نصب

| نماد | امضا | توضیح |
|---|---|---|
| `installFetchMock` | `(server: MockServer, options?: FetchMockOptions) => Cleanup` | `FetchMockOptions = { target?: typeof globalThis; onRequest?: (request: Request) => void }` |
| `setupWorker` | `(server: MockServer, options?: MockWorkerOptions) => Promise<Cleanup>` | فعال‌سازی با Service Worker؛ باگ‌اندل worker در `@zenith/mock/worker` (`./dist/worker.js`) |
| `mockOptionsSchema` | `Schema<MockOptions>` | schema از `@zenith/schema` |
| `mockOptions` | `{ schema, DEFAULTS, resolve }` | حل و اعتبارسنجی گزینه‌ها |

`MockWorkerOptions = { url?, scope?, serviceWorker?, activationTimeout?=5000, signal? }`. پروتکل worker نسخهٔ ۲ است.

## خطاها

| کد | معنا |
|---|---|
| `ZEN-2530` | درخواست بی‌handler در حالت `onUnhandledRequest: 'error'` |
| `ZEN-2531` | `context.respond()` بیش از یک بار صدا زده شد یا `Response` متفاوت بعد از آن برگردانده شد |

## مستندات مرتبط

- [`@zenith/schema`](../schema/README.md) — `mockOptionsSchema`
- [`@zenith/data`](../data/README.md) — لایهٔ fetch که در تست‌ها با mock جایگزین می‌شود
- [`@zenith/testing`](../testing/README.md) — اجرای تست‌ها با سرور mock
- [README ریشه](../../README.md)

## مجوز

MIT
