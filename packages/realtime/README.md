# @zenith/realtime

کلاینت‌های WebSocket و EventSource (SSE) مجزا، type-safe و قابل‌تزریق برای Zenith. هیچ import در SSR و هیچ `autoConnect` سمت سرور اتصالی باز نمی‌کند؛ روی runtimeهای سروری بدون WebSocket/EventSource بومی، transport را تزریق کنید و `open()` را صریح صدا بزنید. لایهٔ L2، ESM.

## ویژگی‌ها

- **دو transport:** `ws` (WebSocket) و `sse` (EventSource؛ فقط دریافت‌کننده — `send` خطای `ZEN-1701` می‌دهد).
- **SSR-safe:** در سرور (و هنگام وجود `document.__zenithSSR__`) `autoConnect` هرگز اتصال باز نمی‌کند؛ `open()` صریح با factoryهای تزریقی مجاز است.
- **state واکنشی:** `status`، `lastMessage`، `messages` (تاریخچهٔ محدود) و `error` از نوع `Readable` (بدون وابستگی مستقیم به signalها در نوع).
- **صف و تاریخچه:** صف حداکثر ۱۰۰ فریم (پیش‌فرض) هنگام قطعی (`buffer` یا `drop`)؛ تاریخچهٔ ۵۰ پیام (۰ = بدون نگهداری)؛ سقف اندازهٔ پیام و `bufferedAmount` هر کدام ۱ MiB.
- **اتصال مجدد:** backoff نمایی با `retries` نامحدود، `delay` ۱۰۰۰ms، `factor` ۲، `jitter` ۰٫۳ و `maxDelay` ۳۰٬۰۰۰ms به‌صورت پیش‌فرض.
- **heartbeat:** غیرفعال به‌صورت پیش‌فرض؛ با فعال‌سازی، هر فریم ورودی زنده‌بودن را تأیید می‌کند و timeout ⇒ `ZEN-1705`.
- **احراز هویت async:** `auth()` و `authMode` (`'first-message'` پیش‌فرض، `'subprotocol'`، `'query'`)؛ توکن query فقط با opt-in صریح؛ اعتبارنامه‌ها هرگز در گزارش خطا نمی‌آیند.
- **امنیت URL:** طرح ناهماهنگ (مثل `https` برای `ws`)، `username`/`password` در URL یا URL ناامن از راه دور بدون `allowInsecure`/dev ⇒ `ZEN-1703`؛ loopback مجاز است.
- **subscriber/topic:** پوشش `{ topic: string, ... }` در JSON؛ topic `'*'` همه را دریافت می‌کند؛ subscribe به یک topic پیام‌های `'*'` را هم می‌گیرد؛ رویدادهای نام‌دار SSE نیز قابل subscribe‌اند.
- **پلاگین و دایرکتیوها:** `realtimePlugin` دایرکتیوهای `zen-ws` و `zen-sse` را ثبت می‌کند (structural، stateOutput، priority 850)؛ هر App کلاینت‌ها و bindingهای خودش را دارد.
- **تست:** `@zenith/realtime/testing` تزریق پیام به subscriberها بدون تغییر status یا شبیه‌سازی ارسال شبکه.

## نصب و ورود

```bash
npm install @zenith/realtime
```

```ts
import {
  createRealtime, createWebSocket, createSSE,
  DEFAULTS, realtimeOptionsSchema, validateRealtimeOptions,
  bindRealtime, realtimeAttributeOptionsSchema,
  realtimePlugin, REALTIME_DIRECTIVE_META,
  type Realtime, type RealtimeStatus, type RealtimeEvent, type RealtimeOptions,
  type ReconnectOptions, type RealtimeClock, type SocketTransport, type SseTransport,
  type RealtimeBindContext, type RealtimeViewState, type RealtimeAppHost,
} from '@zenith/realtime';
import { injectRealtimeMessage } from '@zenith/realtime/testing';
import { createRealtime as createLegacyRealtime, type RealtimeClient } from '@zenith/realtime/legacy';
```

زیرمسیرهای پکیج: `.`، `./testing`، `./legacy`، `./package.json`.

## شروع سریع

```ts test
import {
  createRealtime,
  createWebSocket,
  createSSE,
  DEFAULTS,
  realtimeOptionsSchema,
  validateRealtimeOptions,
  bindRealtime,
  realtimeAttributeOptionsSchema,
  realtimePlugin,
  REALTIME_DIRECTIVE_META,
  type Realtime,
  type RealtimeStatus,
  type RealtimeEvent,
  type RealtimeOptions,
  type ReconnectOptions,
  type RealtimeClock,
  type SocketTransport,
  type SseTransport,
  type RealtimeBindContext,
  type RealtimeViewState,
  type RealtimeAppHost,
} from '@zenith/realtime';
import { injectRealtimeMessage } from '@zenith/realtime/testing';
import { createRealtime as createLegacyRealtime, type RealtimeClient } from '@zenith/realtime/legacy';

const clock: RealtimeClock = {
  setTimeout: (callback, delay) => setTimeout(callback, delay),
  clearTimeout: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
  random: () => 0.5,
};
const reconnect: ReconnectOptions = { retries: 3, delay: 500, factor: 2, jitter: 0.2, maxDelay: 5000 };
const options: RealtimeOptions<{ text: string }> = {
  url: 'wss://example.invalid/events',
  transport: 'ws',
  protocols: ['zenith'],
  autoConnect: false,
  allowInsecure: false,
  reconnect,
  heartbeat: { interval: 15_000, timeout: 5000, message: { type: 'ping' } },
  parse: 'json',
  serialize: (data) => JSON.stringify(data),
  auth: async () => 'token-from-store',
  authMode: 'first-message',
  queue: { maxSize: 100, whileDisconnected: 'buffer' },
  history: 50,
  maxMessageSize: 1_048_576,
  maxBufferedAmount: 1_048_576,
  withCredentials: false,
  clock,
};

const client: Realtime<{ text: string }> = createRealtime(options);
const status: RealtimeStatus = client.status.get();
const last: { text: string } | null = client.lastMessage.get();
const history: readonly { text: string }[] = client.messages.get();
const error: unknown = client.error.get();

const stop = client.subscribe('news', (message) => {
  void message.text;
});
const stopEvent = client.on('open', (value) => {
  void value;
});
client.open();
client.send({ topic: 'subscribe', channel: 'news' });

// تزریق پیام آزمایشی (فقط در تست):
injectRealtimeMessage(client, { data: { text: 'سلام' }, topic: 'news' });

stop();
stopEvent();
client.close(1000, 'done');
client.dispose(); // idempotent

const ws = createWebSocket<{ text: string }>('wss://example.invalid/feed', { autoConnect: false });
const sse = createSSE<string>('https://example.invalid/sse', { autoConnect: false, parse: 'text' });
sse.dispose();
ws.dispose();

// نسخهٔ legacy (پارس متنی و ارسال رشتهٔ خام به‌صورت پیش‌فرض):
const legacy: RealtimeClient<{ title: string }> = createLegacyRealtime<{ title: string }>({
  url: 'https://example.invalid/events',
  transport: 'sse',
  autoConnect: false,
  parse: 'json',
});
legacy.receiveMockMessage({ title: 'خبر' }, 'news');
legacy.dispose();

// اعتبارسنجی و schema:
const valid: boolean = validateRealtimeOptions(options);
const schema = realtimeOptionsSchema;
const attrSchema = realtimeAttributeOptionsSchema;
const meta = REALTIME_DIRECTIVE_META;

// پلاگین با هاست ساختاری (بدون وابستگی به runtime-core):
const host: RealtimeAppHost = {
  directive(definition) {
    void definition.name;
    void definition.priority;
    return () => {};
  },
};
const plugin = realtimePlugin({ reconnect: true, history: 10 });
const uninstall = plugin.install(host);
uninstall();

// binding مستقیم دایرکتیو:
const bindContext: RealtimeBindContext = {
  expr: "'wss://example.invalid/feed'",
  attrName: 'zen-ws',
  context: {},
  state: {},
  processChildren(node, extra) {
    void node;
    void extra;
  },
};
const releaseBinding = bindRealtime(document.createElement('section'), bindContext);
releaseBinding();

const event: RealtimeEvent = 'message';
const view: RealtimeViewState = { status, message: last, messages: history, error };
const socketTransport = null as unknown as SocketTransport;
const sseTransport = null as unknown as SseTransport;

export const summary = {
  status,
  error,
  legacy,
  valid,
  schema,
  attrSchema,
  meta,
  event,
  view,
  socketTransport,
  sseTransport,
  defaults: DEFAULTS,
};
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `createRealtime` | `<T = unknown>(options: RealtimeOptions<T>) => Realtime<T>` | ساخت کلاینت مستقل؛ گزینه‌ها را اعتبارسنجی می‌کند (`ZEN-1001`) و در صورت `autoConnect` در مرورگر `open()` را صدا می‌زند |
| `createWebSocket` | `<T>(url: string \| (() => string), options?) => Realtime<T>` | میان‌بر با `transport: 'ws'` |
| `createSSE` | `<T>(url: string \| (() => string), options?) => Realtime<T>` | میان‌بر با `transport: 'sse'` |
| `DEFAULTS` | `Readonly<...>` | پیش‌فرض‌های منجمد گزینه‌ها |
| `validateRealtimeOptions` | `(value: unknown) => value is RealtimeOptions` | گارد اعتبارسنجی گزینه‌ها (callbackها اجرا نمی‌شوند و توکن‌ها در خطا نمی‌آیند) |
| `realtimeOptionsSchema` | schema از `@zenith/schema` | `s.custom<RealtimeOptions>(validateRealtimeOptions, 'RealtimeOptions')` |
| `bindRealtime` | `(el: HTMLElement, context: RealtimeBindContext) => Cleanup` | اجرای دایرکتیو `zen-ws`/`zen-sse` روی یک عنصر؛ در سرور no-op |
| `realtimeAttributeOptionsSchema` | schema از `@zenith/schema` | اعتبارسنجی JSON صفت `zen-realtime-options` |
| `realtimePlugin` | `(options?: Omit<RealtimeOptions, 'url' \| 'transport'>) => { name, install(app) }` | ثبت دایرکتیوها؛ هر App مالک bindingهاست |
| `REALTIME_DIRECTIVE_META` | `readonly DirectiveMeta[]` | متادیتای `zen-ws`/`zen-sse` برای کامپایلر و manifest |

### رابط `Realtime<T>`

| عضو | امضا | توضیح |
|---|---|---|
| `status` | `Readable<RealtimeStatus>` | `'idle' \| 'connecting' \| 'open' \| 'closing' \| 'closed' \| 'error'`؛ `'open'` فقط با رویداد open بومی |
| `lastMessage` | `Readable<T \| null>` | آخرین پیام دریافت‌شده (پس از parse) |
| `messages` | `Readable<readonly T[]>` | تاریخچهٔ محدود به `history` (۰ = همیشه خالی) |
| `error` | `Readable<unknown>` | آخرین خطای گزارش‌شده |
| `open` | `() => void` | آغاز اتصال (async احراز هویت/صف) |
| `close` | `(code?: number, reason?: string) => void` | بستن صریح؛ reconnect/heartbeat را لغو می‌کند |
| `send` | `(data: unknown) => void` | serialize و ارسال؛ اگر قطع باشد طبق `queue` بافر/حذف می‌شود؛ روی SSE reject می‌شود |
| `subscribe` | `(topic: string, callback: (data: T) => void) => Cleanup` | اشتراک topic (‎'*'` همه‌چیز)؛ Cleanup idempotent |
| `on` | `(event: RealtimeEvent, callback: (value: unknown) => void) => Cleanup` | رویدادهای `open`/`message`/`close`/`error` |
| `dispose` | `() => void` | بستن، پاک‌سازی تایمرها، صف، topicها و listenerها؛ idempotent |

خطاهای callbackهای مصرف‌کننده و پارسرها خورده می‌شوند تا توکن/دادهٔ خام از طریق لاگ نشت نکند (خطای پارسر به‌صورت `ZEN-1702` گزارش می‌شود).

## گزینه‌ها (`RealtimeOptions<T>`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `url` | `string \| (() => string)` | — (اجباری) | آدرس ورودی؛ برای `ws` باید `ws:`/`wss:` و برای `sse` باید `http:`/`https:` باشد |
| `transport` | `'ws' \| 'sse'` | `'ws'` | نوع transport |
| `protocols` | `string[]` | — | زیرپروتکل‌های WebSocket؛ توکن معتبر RFC، یکتا |
| `autoConnect` | `boolean` | `true` | در مرورگر (و نه SSR) `open()` خودکار |
| `allowInsecure` | `boolean` | `false` | اجازهٔ URLهای `ws:`/`http:` از راه دور |
| `reconnect` | `boolean \| ReconnectOptions` | شیء پیش‌فرض (retries ∞، delay 1000، factor 2، jitter 0.3، maxDelay 30000) | اتصال مجدد؛ `false` خاموش |
| `heartbeat` | `false \| { interval; timeout; message: unknown }` | `false` | heartbeat؛ هر فریم ورودی زنده‌بودن را تأیید می‌کند؛ timeout ⇒ `ZEN-1705` |
| `parse` | `'json' \| 'text' \| ((raw: string) => T)` | `'json'` | نحوهٔ parse پیام‌های ورودی |
| `serialize` | `(data: unknown) => string \| ArrayBuffer` | — | serialize هنگام `send` |
| `auth` | `() => string \| Promise<string>` | — | تأمین‌کنندهٔ توکن به‌صورت async |
| `authMode` | `'first-message' \| 'subprotocol' \| 'query'` | `'first-message'` | محل فرستادن توکن؛ `'query'` فقط با opt-in صریح |
| `queue` | `{ maxSize?: number; whileDisconnected?: 'buffer' \| 'drop' }` | `{ maxSize: 100, whileDisconnected: 'buffer' }` | رفتار فریم‌های ارسالی هنگام قطعی |
| `history` | `number` (int ≥ 0) | `50` | تعداد پیام‌های نگه‌داشته‌شده در `messages` |
| `maxMessageSize` | `number` (int ≥ 1، بایت) | `1_048_576` | سقف اندازهٔ پیام |
| `maxBufferedAmount` | `number` (int ≥ 1، بایت) | `1_048_576` | سقف `bufferedAmount` بومی WebSocket |
| `signal` | `AbortSignal` | — | لغو ⇒ dispose خودکار |
| `withCredentials` | `boolean` | — | برای EventSource |
| `webSocketFactory` | `(url: string, protocols: string[]) => SocketTransport` | — | تزریق transport برای تست/سرور |
| `eventSourceFactory` | `(url: string, init: EventSourceInit) => SseTransport` | — | تزریق transport EventSource |
| `clock` | `RealtimeClock` | تایمرهای سراسری + `Math.random` | ساعت قابل‌تزریق `{ setTimeout, clearTimeout, random }` |

`DEFAULTS` شامل `transport`، `autoConnect`، `allowInsecure`، `history`، `maxMessageSize`، `maxBufferedAmount`، `parse`، `authMode`، `queue` و `reconnect` است.

### معنای شرح‌های خطا

- **SSE:** فقط دریافت‌کننده است؛ `send` ⇒ `ZEN-1701`. استفادهٔ هم‌زمان `heartbeat` یا `authMode` غیر از `'query'` با توکن ⇒ `ZEN-1701` (EventSource نمی‌تواند توکن را در فریم اول بفرستد). احراز هویت SSE از طریق کوکی‌های بیرونی یا `authMode: 'query'` انجام می‌شود.
- **بافر دریافت:** صف decode قطعات Blob به ۱۰۰ فریم و `maxBufferedAmount` بایت محدود است (علاوه بر `maxMessageSize` فریم در جریان)؛ سرریز ⇒ بازنشستگی generation با `ZEN-1704`.
- **reentrancy:** factory/parser/observerها می‌توانند کلاینت را ببندند، dispose یا دوباره باز کنند؛ نتیجهٔ factory دیررس بلافاصله بسته می‌شود، parse/auth/اعلان‌های نسل قدیم به اتصال جدید نمی‌رسند و `close` که transport جدید باز می‌کند، آن را نمی‌بندد.

## دایرکتیوهای `zen-ws` و `zen-sse`

پس از نصب پلاگین:

```ts
import { createApp } from '@zenith/runtime-core';
import { realtimePlugin } from '@zenith/realtime';

const app = createApp({ state: { endpoint: 'wss://example.com/feed' } });
app.use(realtimePlugin({ reconnect: true }));
```

```html
<section zen-ws="endpoint" zen-state="feed">
  <output zen-text="feed.status"></output>
  <ul>
    <li zen-for="item in feed.messages" zen-text="item.text"></li>
  </ul>
</section>
```

| صفت | مقدار / گرامر | توضیح |
|---|---|---|
| `zen-ws` / `zen-sse` | URL مطلق (`ws://`، `wss://`، `http://`، `https://`) یا expression | آدرس؛ در غیر این صورت با binding context ارزیابی می‌شود |
| `zen-state` | نام متغیر معتبر (پیش‌فرض `'data'`) | نام خروجی state در context فرزندان؛ **JSON محلی نیست**؛ نام‌های `__proto__`/`prototype`/`constructor` رد می‌شوند |
| `zen-realtime-options` | JSON منطبق با `realtimeAttributeOptionsSchema` | گزینه‌های اضافه (بدون `url`/`transport`) |
| `zen-realtime-reconnect` | `false` / `true` یا خالی / duration (`500ms`، `5s`، ...) | غیرفعال، فعال یا تنظیم `delay` |
| `zen-realtime-protocols` | فهرست جداشده با کاما | `protocols` |
| `zen-realtime-parse` | `json` یا `text` | نحوهٔ parse |
| `zen-realtime-history` | عدد (غیرخالی) | طول تاریخچه |
| `zen-realtime-topic` | نام topic | فیلتر `message`/`messages` روی topic داده‌شده (subscribe به `'*'` برای messages) |
| `zen-realtime-send` | expression | ارسال واکنشی دادهٔ ارزیابی‌شده (وقتی `undefined` نباشد) |

- خروجی scoped (`RealtimeViewState`): `{ status, message, messages, error }`.
- رویدادهای DOM: `zen-realtime-open`، `zen-realtime-message`، `zen-realtime-close`، `zen-realtime-error` (CustomEvent حباب‌شونده با `detail`).
- صفت‌های binding مصرف (`zen-ws`/`zen-sse` و `zen-state`) پس از bind حذف می‌شوند.
- مالکیت: هر binding اشتراک‌ها، effectها و کلاینت خود را دارد؛ App teardown، plugin teardown و جایگزینی binding idempotent هستند. Observer حذف DOM (childList روی documentElement) binding را وقتی عنصر از سند جدا شود آزاد می‌کند. دایرکتیوهای structural را درون عنصر دیگری قرار دهید نه کنار `zen-if`/`zen-for`.
- پلاگین `realtimePlugin(options)` گزینه‌های داده‌شده را به‌عنوان پیش‌فرض bindingها تزریق می‌کند.

## تست: `@zenith/realtime/testing`

```ts
import { injectRealtimeMessage } from '@zenith/realtime/testing';

injectRealtimeMessage(client, { data: { text: 'سلام' }, topic: 'news' });
// شکل positional منسوخ: injectRealtimeMessage(client, data, topic)
```

این تابع فقط پیام را از همان مسیر `deliver` به subscriberهای topic می‌رساند؛ `status` را تغییر نمی‌دهد، اتصالی باز نمی‌کند و ارسال شبکه را شبیه‌سازی نمی‌کند. clientهای disposeشده/ناموجود بی‌اثرند.

## نسخهٔ legacy: `@zenith/realtime/legacy`

هر سه export این زیرمسیر `@deprecated` هستند و جانشین آن‌ها import از ریشهٔ `@zenith/realtime` است. تفاوت‌های `createRealtime` legacy:

- `parse` پیش‌فرض `'text'` است نه `'json'`.
- `serialize` پیش‌فرض رشته را خام می‌فرستد و بقیه را `JSON.stringify` می‌کند.
- کلاینت برگشتی `RealtimeClient<T>` دارای متد منسوخ `receiveMockMessage(data, topic?)` است که به `injectRealtimeMessage` delegation می‌کند.

## خطاها

| کد | معنا |
|---|---|
| `ZEN-1701` | اتصال/احراز هویت/ارسال ناممکن (مثل `send` روی SSE، نبود transport، خطای auth) |
| `ZEN-1702` | اندازه یا فرمت پیام نامعتبر (شامل خطای parse) |
| `ZEN-1703` | URL نامعتبر، طرح ناهماهنگ، URL ناامن از راه دور یا اعتبارنامه در URL |
| `ZEN-1704` | سرریز صف ارسال/بافر دریافت |
| `ZEN-1705` | timeout پاسخ heartbeat |
| `ZEN-1001` | شیء گزینه‌ها یا صفت‌ها نامعتبر (پیش از ایجاد کلاینت/binding) |

## مستندات مرتبط

- [`@zenith/mock`](../mock/README.md) — WebSocket/EventSource ماک برای تست
- [`@zenith/runtime-core`](../runtime-core/README.md) — `createApp` و `app.use`
- [`@zenith/schema`](../schema/README.md) — `s.custom` و `parseConfigAttr`
- [`@zenith/shared`](../shared/README.md) — `Cleanup`، `Disposable` و `parseDuration`
- [README ریشه](../../README.md)

## مجوز

MIT
