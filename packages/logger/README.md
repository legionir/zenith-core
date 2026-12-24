# @zenith/logger

لاگر مرکزی Zenith (SPEC §۲.۳) — سطوح لاگ، scopeهای فرزند، redact خودکار کلیدهای حساس، sinkهای قابل‌جا‌به‌جا (`consoleSink`/`bufferSink`/`beaconSink`)، هشدار یک‌باره و `warnDeprecated()` با کدهای رسمی `ZEN-DEPR-xxx`. لایهٔ L0، ESM. تنها مرز `console.*` کل ورک‌اسپیس است (قاعدهٔ ESLint `no-console` برای سایر `src`ها).

## ویژگی‌ها

- **سطوح لاگ:** `debug` < `info` < `warn` < `error` < `silent`؛ `silent` هیچ ورودی را از فیلتر رد نمی‌کند.
- **پیش‌فرض dev/prod:** در dev (`__ZENITH_DEV__ !== false`) سطح `'debug'` و در prod (فقط `__ZENITH_DEV__ === false`) سطح `'warn'`.
- **scopeهای زنجیره‌ای:** `log.child('db')` ⇒ scope `zen:db`؛ همهٔ فرزندان و والد در سطح، sinkها، redact و ساعت مشترک‌اند.
- **redact خودکار:** پوشاندن کلیدهای حساس در `details` به‌صورت عمق‌به‌عمق (آرایه/آبجکت تودرتو، نام کلید بدون حساسیت به case) با مقدار `'***'`؛ ارجاع چرخه‌ای ⇒ `'[Circular]'` و هرگز throw نمی‌شود.
- **sinkهای قابل‌ترکیب:** `consoleSink` (مرورگر متنی / سرور JSON خط‌به‌خط با `requestId`)، `bufferSink` (حلقه‌ای، پیش‌فرض ۱۰۰)، `beaconSink` (ndjson دسته‌ای با `fetch`).
- **مقاوم در برابر sink خراب:** خطای sync یا rejection یک sink ⇒ آن sink حذف می‌شود، **یک‌بار** `ZEN-1091` از sinkهای سالم باقی‌مانده گزارش می‌شود و برنامه نمی‌شکند.
- **`warnOnce`:** سراسری (`key`) یا per-instance (`logger.warnOnce(key, msg)`).
- **`warnDeprecated`:** هشدار یک‌باره به‌ازای هر کد ثبت‌شده در `DEPRECATION_CODES` از `@zenith/errors`؛ در prod خاموش.
- **پل تشخیص:** `installDiagnosticLogger()` پیام‌های تشخیصی `@zenith/errors` را به فیلتر/redact/sinkهای لاگر انتخابی وصل می‌کند (بدون import از `errors` به `logger` یا برعکس؛ از طریق `setHostPrinter`).
- ** گزارش خطا:** `logger.error(zenithError)` کد، پیام و suggestion را در ورودی می‌گذارد و در صورت وجود `globalThis.reportError` خطا را به مسیر گزارش خطا (error-boundary) هم می‌فرستد.
- **بدون اثر جانبی import:** در سطح ماژول به `window`/`document` دسترسی ندارد؛ isomorphic.

## نصب و ورود

```bash
npm install @zenith/logger
```

```ts
import {
  createLogger, logger, consoleSink, bufferSink, beaconSink,
  deprecate, warnDeprecated, warnOnce,
  installDiagnosticLogger, setLogLevel, addSink,
  DEFAULTS,
  type LogLevel, type LogRecordLevel, type LogEntry, type LogSink, type LogFormat,
  type LoggerOptions, type Logger, type FullLogger,
  type ConsoleSinkOptions, type BufferSinkOptions, type BeaconSinkOptions,
  type BufferSink, type OnceOptions,
} from '@zenith/logger';
```

## شروع سریع

```ts test
import {
  createLogger,
  logger,
  consoleSink,
  bufferSink,
  beaconSink,
  deprecate,
  warnDeprecated,
  warnOnce,
  installDiagnosticLogger,
  setLogLevel,
  addSink,
  DEFAULTS,
  type LogLevel,
  type LogRecordLevel,
  type LogEntry,
  type LogSink,
  type LogFormat,
  type LoggerOptions,
  type Logger,
  type FullLogger,
  type ConsoleSinkOptions,
  type BufferSinkOptions,
  type BeaconSinkOptions,
  type BufferSink,
  type OnceOptions,
} from '@zenith/logger';
import { createReservedError } from '@zenith/errors';

const buffer: BufferSink = bufferSink({ maxEntries: 50 });
const options: LoggerOptions = {
  scope: 'myapp',
  level: 'debug',
  sinks: [
    consoleSink({ requestId: () => 'req-1' }),
    buffer,
    beaconSink({
      url: '/ingest',
      batchSize: 20,
      flushInterval: 5000,
      headers: { 'x-app': 'demo' },
    }),
  ],
  redact: ['token', 'password'],
  format: (entry: LogEntry) => `[${entry.scope}] ${entry.message}`,
  clock: () => 1_700_000_000_000,
};
const log: FullLogger = createLogger(options);

log.debug('boot', { token: 'secret', nested: { password: 'x' } });
log.info('ready');
log.child('db').warn('query slow', { ms: 42 });

const err = createReservedError('ZEN-1091', { context: { sink: 'custom' } });
log.error(err, { extra: true });

const enabled: boolean = log.isEnabled('warn');
log.warnOnce('once-key', 'این پیام فقط یک بار در این لاگر می‌آید');
const off: () => void = log.addSink((entry) => { void entry; });
off();
log.setLevel('silent');
log.info('پس از silent چاپ نمی‌شود');

const entries: LogEntry[] = buffer.entries();
buffer.clear();

// لاگر پیش‌فرض و پل تشخیصی:
setLogLevel('warn');
const removeSink: () => void = addSink((entry) => { void entry; });
removeSink();

warnOnce('global-key', 'یک بار در کل ماژول');
warnDeprecated('oldApi', 'newApi', '1.4.0', { logger: log });
deprecate('oldApi', 'newApi', '1.4.0', { logger: log }); // منسوخ (ZEN-DEPR-050)

const cleanup: () => void = installDiagnosticLogger(log);
cleanup();

const defaults = DEFAULTS;
const sink: LogSink = (entry) => { void entry; };
const level: LogLevel = 'warn';
const recordLevel: LogRecordLevel = 'error';
const format: LogFormat = (e) => e.message;
const loggerRef: Logger = logger;
const consoleOpts: ConsoleSinkOptions = { requestId: () => null };
const bufOpts: BufferSinkOptions = { maxEntries: 10 };
const beaconOpts: BeaconSinkOptions = { url: '/x', batchSize: 1, flushInterval: 1000 };
const onceOpts: OnceOptions = { logger: log };

log.dispose();
log.dispose(); // idempotent

export const summary = {
  enabled,
  entries,
  defaults,
  sink,
  level,
  recordLevel,
  format,
  loggerRef,
  consoleOpts,
  bufOpts,
  beaconOpts,
  onceOpts,
  cleanup,
};
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `createLogger` | `(opts?: LoggerOptions) => FullLogger` | نمونهٔ مستقل با سطح/sink/redact/فرمت/ساعت خودش؛ `dispose()` آن idempotent است |
| `logger` | `FullLogger` | نمونهٔ پیش‌فرض با scope `zen` و گزینه‌های پیش‌فرض |
| `setLogLevel` | `(level: LogLevel) => void` | تغییر سطح لاگر پیش‌فرض؛ در اولین فراخوانی پل تشخیصی پیش‌فرض را (اگر نصب نشده باشد) نصب می‌کند |
| `addSink` | `(sink: LogSink) => Cleanup` | افزودن sink به لاگر پیش‌فرض |
| `consoleSink` | `(opts?: ConsoleSinkOptions) => LogSink` | مرورگر: `console[level](entry.text)`؛ سرور: یک خط JSON در `console.log` |
| `bufferSink` | `(opts?: BufferSinkOptions) => BufferSink` | بافر حلقوی درون‌حافظه‌ای + `entries()` (کپی) و `clear()` |
| `beaconSink` | `(opts: BeaconSinkOptions) => LogSink` | ارسال دسته‌ای ndjson با `fetch`؛ `dispose()` دستهٔ باز را flush می‌کند |
| `warnOnce` | `(key: string, msg: string, opts?: OnceOptions) => void` | یک‌بار به‌ازای هر `key` به‌صورت سراسری (در ماژول) |
| `warnDeprecated` | `(oldName: string, newName: string, since: string, opts?: OnceOptions) => void` | هشدار منسوخ‌شدن یک‌بار به‌ازای کد؛ در `__ZENITH_DEV__ === false` خاموش |
| `deprecate` | همان امضای `warnDeprecated` | **منسوخ** (`ZEN-DEPR-050`)؛ به‌جای آن `warnDeprecated` |
| `installDiagnosticLogger` | `(next?: Logger) => Cleanup` | پل پیام‌های `@zenith/errors` به لاگر داده‌شده (پیش‌فرض `logger`)؛ `Cleanup` جایگزینی‌امن (حتی حذف خارج از ترتیب) |
| `DEFAULTS` | `Readonly<{ level: 'warn'; scope: 'zen'; maxBufferSize: 100 }>` | پیش‌فرض‌های منجمد برای مقایسه/مستندسازی |

### رابط `Logger`

| عضو | امضا | توضیح |
|---|---|---|
| `debug/info/warn/error` | `(msgOrError: string \| Error, details?: Record<string, unknown>) => void` | نوشتن ورودی؛ `Error` ⇒ `message` آن به‌عنوان متن ورودی |
| `child` | `(scope: string) => Logger` | فرزند با scope `parent:scope` و اشتراک core با والد |
| `isEnabled` | `(level: LogLevel) => boolean` | آیا ورودی این سطح از فیلتر رد می‌شود (`silent` همیشه `false`) |
| `addSink` | `(sink: LogSink) => Cleanup` | افزودن sink و حذف آن با تابع برگشتی (idempotent) |
| `warnOnce` | `(key: string, msg: string) => void` | یک‌بار به‌ازای هر `key` در همین نمونه (نه سراسری) |
| `setLevel` | `(level: LogLevel) => void` | فقط در `FullLogger` (خروجی `createLogger` و `logger`) |
| `dispose` | `() => void` | خروجی `FullLogger`: `dispose()` روی همهٔ sinkها صدا زده می‌شود، `disposer.run()` اجرا و لاگر بی‌صدا می‌شود |

## گزینه‌ها (`LoggerOptions`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `scope` | `string` | `'zen'` | پیشوند scope؛ مسیر با `:` ساخته می‌شود (`zen:form:email`) |
| `level` | `LogLevel` | dev: `'debug'`؛ prod: `'warn'` | حداقل سطحی که عبور می‌کند |
| `sinks` | `LogSink[]` | `[consoleSink()]` | sinkهای اولیه (کپی کم‌سطح گرفته می‌شود) |
| `redact` | `readonly string[]` | `['token','password','authorization','secret','cookie']` | کلیدهای پوشانده‌شده؛ **جایگزین** پیش‌فرض می‌شود نه ادغام |
| `format` | `(entry: LogEntry) => string` | `entryText` ⇒ `[scope] CODE: message` (+ خط دوم `↳ suggestion`) | متن قرارگرفته در `entry.text` |
| `clock` | `() => number` | `Date.now` | منبع زمان ورودی‌ها (`entry.t`) |

### گزینه‌های sinkها

| sink | گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `consoleSink` | `requestId` | `() => string \| null` | — | فقط در سرور: به JSON خطی به‌عنوان `requestId` افزوده می‌شود؛ در مرورگر نادیده گرفته می‌شود |
| `bufferSink` | `maxEntries` | `number` | `100` | سقف حلقوی؛ با پر شدن، قدیمی‌ترین حذف می‌شود |
| `beaconSink` | `url` | `string` | — (اجباری) | آدرس POST |
| `beaconSink` | `batchSize` | `number` | — (اجباری) | رسیدن به این تعداد ⇒ flush فوری |
| `beaconSink` | `flushInterval` | `number` (ms) | — (اجباری) | حداکثر فاصلهٔ flush برای دستهٔ ناتمام |
| `beaconSink` | `headers` | `Record<string, string>` | — | هدرهای اضافه (در کنار `content-type: application/x-ndjson; charset=utf-8`) |

### شکل `LogEntry`

```ts
interface LogEntry {
  level: LogRecordLevel;       // 'debug' | 'info' | 'warn' | 'error'
  scope: string;               // مثل 'zen' یا 'zen:form'
  message: string;
  t: number;                   // از clock
  code?: string;               // فقط برای ZenithError
  suggestion?: string;         // فقط برای ZenithError
  details?: Record<string, unknown>; // پس از redact
  text?: string;               // خروجی format
}
```

`LogSink` یک تابع `(entry: LogEntry) => void | Promise<void>` است با عضو اختیاری `dispose?(): void`. خروجی JSON خطی سرور کلیدهای `ts, level, scope, msg` و در صورت وجود `code, suggestion, details, requestId` را دارد.

## رفتارها

- **فیلتر سطح:** `passesLevel(threshold, record)` بر اساس رتبه؛ `silent` بالاترین است ⇒ هیچ ورودی‌ای نوشته نمی‌شود.
- **redact:** فقط روی `details` (ادغام `details` خطا و `details` ورودی) اعمال می‌شود؛ ورودی اصلی دستکاری نمی‌شود؛ آبجکت با prototype غیر از `Object.prototype` بدون تغییر می‌ماند.
- **sink خراب:** ابتدا حذف از فهرست، سپس گزارش `ZEN-1091` با `scope: 'zen:logger'` و `details: { sink, reason }`؛ گزارش بدون ارسال دوباره (`report=false`) تا حلقه ساخته نشود. خطای async (rejection) هم همین مسیر را دارد.
- **`logger.error(zenithError)`:** اگر `globalThis.reportError` تابع باشد، همان خطای اصلی به آن سپرده می‌شود (بدون import از error-boundary).
- **`warnDeprecated`:** کد متناظر را از `DEPRECATION_CODES` (`@zenith/errors`) پیدا می‌کند؛ اگر نام ثبت نشده باشد از پیش‌کنج `ZEN-DEPR-999` استفاده می‌شود. پیام در `logger.child('deprecate')` چاپ می‌شود. دوباره‌فراخوانی برای همان کد ⇒ یک‌بار.
- **`warnOnce` سراسری:** ست ماژولی بر اساس `key`؛ `deprecate` هم `warnOnce('ZEN-DEPR-050', ...)` را برای خودش صدا می‌زند.
- **پل تشخیصی:** `installDiagnosticLogger` فراخوانی `setHostPrinter` را برمی‌گرداند که warning ⇒ `next.warn`، error ⇒ `next.error` و سایر ⇒ `next.info` را با `title` و `details` (payload آبجکتی) صدا می‌زند. `setLogLevel` فقط یک‌بار در عمر ماژول پل پیش‌فرض را نصب می‌کند. `createLogger` و re-exportها هنگام import پلی نصب نمی‌کنند.
- **`dispose`:** sinkهای دارای `dispose` (مثل `beaconSink`) صدا زده می‌شوند، خطاهای آن‌ها خورده می‌شود، فهرست sinkها خالی و `addSink`های بعدی no-op می‌شوند. فرزندان همان core را دارند و بعد از dispose بی‌صدا هستند.

## SSR

در سرور، `consoleSink` به‌جای متن یک خط JSON کامل می‌نویسد. برای همبستگی هر خط با درخواست، sink per-request بسازید:

```ts
const requestLogger = createLogger({
  level: __ZENITH_DEV__ === false ? 'warn' : 'debug',
  sinks: [consoleSink({ requestId: () => currentRequestId })],
});
```

## خطاها و هشدارها

| کد | معنا |
|---|---|
| `ZEN-1091` | sink خراب — sink حذف شد و خطا از sinkهای سالم گزارش می‌شود (کاتالوگ رزروشده) |
| `ZEN-DEPR-050` | `deprecate` منسوخ است؛ از `warnDeprecated` استفاده کنید |
| `ZEN-DEPR-999` | پیش‌کنج برای نام منسوخ ثبت‌نشده در `DEPRECATION_CODES` |

## مستندات مرتبط

- [`@zenith/errors`](../errors/README.md) — `ZenithError`، `DEPRECATION_CODES` و `setHostPrinter`
- [`@zenith/shared`](../shared/README.md) — `createDisposer`، `Cleanup` و `Disposable`
- [README ریشه](../../README.md)

## مجوز

MIT
