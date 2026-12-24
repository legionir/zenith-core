# @zenith/http

کلاینت HTTP چرخهٔ‌محور زنیت: درخواست‌های `fetch` با اعتبارسنجی آپشن‌ها، رهگیرهای درخواست/پاسخ/خطا، retry با backoff نمایی، کش پاسخ روی `@zenith/cache` با TTL و برچسب، مهلت زمانی و لغو، گزارش پیشرفت آپلود/دانلود، `mockHttp` برای تست، و منبع واکنشی `http.resource` (Signals). وابستگی‌ها: `@zenith/cache`، `@zenith/errors`، `@zenith/schema`، `@zenith/realtime`؛ peer: `@zenith/state ^2.0.0-rc.1`.

> `createRealtime`/`createWebSocket`/`createSSE` فقط بازصدور منسوخ (deprecated) از `@zenith/realtime/legacy` هستند؛ برای کد جدید مستقیم از `@zenith/realtime` استفاده کنید.

## ویژگی‌ها

- **API تمیز `(url, options?)`:** `http.get/post/put/patch/delete` و `request<T>(url, options?)` (نام مستعار `httpRequest`).
- **آپشن‌های Zenith در فضای نام `zenith`:** `zenith: { baseURL, timeout, retry, cache, tags, skipInterceptors, onUploadProgress, onDownloadProgress, fetchImpl }`؛ کلیدهای هم‌نام سطح‌بالا منسوخ (#54) اما هنوز خوانده می‌شوند.
- **سازگاری با `RequestInit`:** فقط فیلدهای مجاز (`REQUEST_INIT_ALLOWLIST`) به `fetch` می‌روند تا گزینه‌های داخلی زنیت به مرورگر نشت نکنند. `cache` هم می‌تواند رشتهٔ استاندارد `RequestCache` (`'no-store'`، `'reload'`، ...) باشد هم آبجکت `CacheConfig`.
- **رهگیرها:** درخواست (می‌تواند config را تغییر دهد)، پاسخ (می‌تواند پاسخ را جایگزین کند)، خطا (برای پاسخ‌های غیر 2xx). همهٔ ثبت‌ها تابع `Cleanup` برمی‌گردانند.
- **Retry:** روی خطای شبکه یا statusهای `retryOn` با تأخیر `initialDelay * backoffMultiplier^n`؛ پیش‌فرض ۳ تلاش.
- **کش پاسخ:** با `@zenith/cache` (انقضای lazy، سازگار با SSR، سقف ۲۰۰ ورودی)؛ پشتیبانی از `ttl`، کلید سفارشی و `tags` برای ابطال گروهی.
- **مهلت و لغو:** `timeout` و `AbortSignal` ورودی؛ لغو دستی با `cancelRequest(key)` / `cancelAllRequests()`. لغو یا پایان مهلت خطای `ZenithError` با کد `ZEN-1600` می‌دهد.
- **پیشرفت:** `onUploadProgress` (تخمینی دو مرحله‌ای ۵۰٪ و ۱۰۰٪) و `onDownloadProgress` (خواندن واقعی stream پاسخ در صورت پشتیبانی `response.body.getReader`).
- **`http.resource<T>`:** `{ data, loading, error, refetch }` که همه Signal هستند؛ بلافاصله پس از ساخت یک بار `refetch` می‌کند.
- **تست بدون شبکه:** `mockHttp(handler)` با خروجی `Cleanup` که `fetch` را جایگزین می‌کند.

## نصب و ورود

```bash
npm install @zenith/http
# peer برای http.resource (Signals):
npm install @zenith/state
```

```ts
import {
  http,
  request,
  httpRequest,
  setHttpConfig,
  getHttpConfig,
  addRequestInterceptor,
  addResponseInterceptor,
  addErrorInterceptor,
  clearHttpCache,
  clearCache,
  cancelRequest,
  cancelAllRequests,
  mockHttp,
  httpRequestOptions,
  HTTP_REQUEST_OPTIONS_DEFAULTS,
  httpRequestOptionsSchema,
  resolveHttpRequestOptions,
  retryConfigOptions,
  RETRY_CONFIG_DEFAULTS,
  retryConfigSchema,
  resolveRetryConfig,
  cacheConfigOptions,
  CACHE_CONFIG_DEFAULTS,
  cacheConfigSchema,
  resolveCacheConfig,
  zenithHttpOptionsSchema,
  type HttpClient,
  type HttpRequestOptions,
  type ZenithHttpOptions,
  type HttpProgressEvent,
  type HttpResponse,
  type HttpError,
  type RequestInterceptor,
  type ResponseInterceptor,
  type ErrorInterceptor,
  type RetryConfig,
  type CacheConfig,
} from '@zenith/http';
```

## شروع سریع

```ts test
import {
  http,
  request,
  setHttpConfig,
  getHttpConfig,
  addRequestInterceptor,
  addResponseInterceptor,
  addErrorInterceptor,
  clearHttpCache,
  clearCache,
  cancelRequest,
  cancelAllRequests,
  mockHttp,
  HTTP_REQUEST_OPTIONS_DEFAULTS,
  RETRY_CONFIG_DEFAULTS,
  CACHE_CONFIG_DEFAULTS,
  resolveHttpRequestOptions,
  resolveRetryConfig,
  resolveCacheConfig,
  type HttpRequestOptions,
  type HttpResponse,
  type HttpError,
  type RetryConfig,
  type CacheConfig,
  type ZenithHttpOptions,
  type HttpProgressEvent,
  type RequestInterceptor,
  type ResponseInterceptor,
  type ErrorInterceptor,
} from '@zenith/http';

// ── کانفیگ جهانی (خروجی Cleanup است) ──
const restoreConfig = setHttpConfig({
  zenith: {
    baseURL: 'https://api.example.com',
    timeout: 15_000,
    cache: { enabled: true, ttl: 30_000 },
    tags: ['api'],
  },
});
const currentConfig: HttpRequestOptions = getHttpConfig();

// ── رهگیرها ──
const removeRequest = addRequestInterceptor((config) => {
  const headers: Record<string, string> = {
    ...(config.headers as Record<string, string> | undefined),
    'X-Trace': 'abc',
  };
  return { ...config, headers };
});
const removeResponse: () => void = addResponseInterceptor((response) => response);
const removeError: () => void = addErrorInterceptor(async (error: HttpError) => {
  void error.status;
});
const requestInterceptorType: RequestInterceptor = (config) => config;
const responseInterceptorType: ResponseInterceptor = (response) => response;
const errorInterceptorType: ErrorInterceptor = (error) => {
  void error.statusText;
};

// ── resolve و پیش‌فرض‌ها ──
const retry: Required<RetryConfig> = resolveRetryConfig({ maxAttempts: 2 });
const retryDefaults: Readonly<Required<RetryConfig>> = RETRY_CONFIG_DEFAULTS;
const cacheCfg: CacheConfig = resolveCacheConfig({ enabled: true, ttl: 1_000 });
const cacheDefaults: Readonly<CacheConfig> = CACHE_CONFIG_DEFAULTS;
const resolved: HttpRequestOptions = resolveHttpRequestOptions({
  method: 'GET',
  zenith: {
    timeout: 5_000,
    retry: { maxAttempts: 1 },
    cache: { enabled: true, ttl: 5_000, key: 'products' },
    tags: ['products'],
  },
  headers: { Accept: 'application/json' },
});
const defaults: Readonly<HttpRequestOptions> = HTTP_REQUEST_OPTIONS_DEFAULTS;
const zenithOpts: ZenithHttpOptions = {
  baseURL: '/api',
  skipInterceptors: false,
  onDownloadProgress: (event: HttpProgressEvent) => {
    void event.percent;
  },
};

// ── درخواست‌ها (فقط تایپ‌چک؛ اجرا نمی‌شود) ──
const getUsers = (): Promise<HttpResponse<{ id: string }[]>> =>
  http.get<{ id: string }[]>('/users', {
    zenith: { cache: { enabled: true, ttl: 60_000 }, tags: ['users'] },
  });
const postUser = (): Promise<HttpResponse<{ id: string }>> =>
  http.post<{ id: string }>('/users', { data: { name: 'علی' }, zenith: { timeout: 8_000 } });
const putUser = (): Promise<HttpResponse<{ id: string }>> =>
  http.put<{ id: string }>('/users/1', { data: { name: 'سارا' } });
const patchUser = (): Promise<HttpResponse<{ id: string }>> =>
  http.patch<{ id: string }>('/users/1', { data: { active: true } });
const deleteUser = (): Promise<HttpResponse<void>> => http.delete<void>('/users/1');
const health = (): Promise<HttpResponse<{ ok: boolean }>> =>
  request<{ ok: boolean }>('/health', { method: 'GET', zenith: { skipInterceptors: true } });

// ── منبع واکنشی ──
const users = http.resource<{ id: string }[]>('/users');
const loading: boolean = users.loading.get();
const resourceError: HttpError | null = users.error.get();
const refetch: Promise<void> = users.refetch();

// ── لغو: کلید صف `${method}:${fullUrl}` یا cacheKey سفارشی ──
cancelRequest('GET:/users');
cancelAllRequests();

// ── کش ──
clearHttpCache();
clearHttpCache(['users']);
clearCache(['users']); // منسوخ: ZEN-DEPR-005

// ── mock برای تست ──
const removeMock = mockHttp((url, init) => ({
  status: 200,
  data: { url, method: init.method },
}));
removeMock();

// ── پاک‌سازی ──
removeRequest();
removeResponse();
removeError();
restoreConfig();

export const quickStart = {
  currentConfig,
  getUsers,
  postUser,
  putUser,
  patchUser,
  deleteUser,
  health,
  loading,
  resourceError,
  refetch,
  requestInterceptorType,
  responseInterceptorType,
  errorInterceptorType,
  retry,
  retryDefaults,
  cacheCfg,
  cacheDefaults,
  resolved,
  defaults,
  zenithOpts,
};
```

### HTML (با `http.resource`)

```html
<div zen-if="users.loading">در حال بارگذاری…</div>
<div zen-if="users.error">{{ users.error.message }}</div>
<ul zen-for="user in users.data">
  <li zen-text="user.name"></li>
</ul>
<button zen-on:click="users.refetch()">بازخوانی</button>
```

> `http.resource` یک wrapper ساده و مستقل است: خودش لغو یا dispose ندارد و چند بار `refetch()` می‌تواند درخواست‌های هم‌پوشان بفرستد. برای سناریوهای پیچیده‌تر (کش، لغو خودکار، وابستگی واکنشی) از `@zenith/data`/`@zenith/resource` استفاده کنید.

## API

| نماد | امضا | توضیح |
|---|---|---|
| `request` / `httpRequest` | `(url: string, options?: HttpRequestOptions) => Promise<HttpResponse<T>>` | درخواست کامل با اعتبارسنجی، رهگیرها، کش، retry، مهلت و پیشرفت |
| `http.get` | `(url, options?) => Promise<HttpResponse<T>>` | GET |
| `http.post` | `(url, options?) => Promise<HttpResponse<T>>` | POST؛ payload را در `options.data` بدهید (JSON می‌شود) |
| `http.put` | `(url, options?) => Promise<HttpResponse<T>>` | PUT؛ همان الگوی `data` |
| `http.patch` | `(url, options?) => Promise<HttpResponse<T>>` | PATCH؛ همان الگوی `data` |
| `http.delete` | `(url, options?) => Promise<HttpResponse<T>>` | DELETE (بدنه از `options.body` در صورت نیاز) |
| `http.resource` | `(url, options?) => { data: Signal<T \| null>; loading: Signal<boolean>; error: Signal<HttpError \| null>; refetch: () => Promise<void> }` | منبع واکنشی؛ بلافاصله refetch می‌کند |
| `setHttpConfig` | `(config: Partial<HttpRequestOptions>) => () => void` | تنظیم پیش‌فرض‌های جهانی؛ خروجی Cleanup بازگردانندهٔ مقدار قبلی (idempotent) |
| `getHttpConfig` | `() => HttpRequestOptions` | کپی کم‌عمق کانفیگ فعلی |
| `addRequestInterceptor` | `(fn: RequestInterceptor) => () => void` | ثبت رهگیر درخواست (می‌تواند config را تغییر دهد) |
| `addResponseInterceptor` | `(fn: ResponseInterceptor) => () => void` | ثبت رهگیر پاسخ موفق |
| `addErrorInterceptor` | `(fn: ErrorInterceptor) => () => void` | ثبت رهگیر خطای HTTP (پاسخ غیر 2xx) |
| `clearHttpCache` | `(tags?: string[]) => void` | پاک‌سازی کامل کش یا فقط ورودی‌های دارای برچسب‌ها |
| `clearCache` | `(tags?: string[]) => void` | منسوخ (`ZEN-DEPR-005`)؛ جانشین `clearHttpCache` |
| `cancelRequest` | `(key: string) => void` | لغو درخواست در حال اجرا با کلید `GET:/url` یا `cacheKey` سفارشی |
| `cancelAllRequests` | `() => void` | لغو همهٔ درخواست‌های در حال اجرا و پاک‌کردن صف |
| `mockHttp` | `(handler) => () => void` | جایگزینی `fetch` در تست؛ handler می‌تواند `Response` یا `{ status?, headers?, data? }` برگرداند |
| `httpRequestOptions` | `{ DEFAULTS, resolve(input), schema }` | `defineOptions<HttpRequestOptions>` |
| `resolveHttpRequestOptions` | `(opts?: unknown) => HttpRequestOptions` | میان‌بر `httpRequestOptions.resolve` |
| `httpRequestOptionsSchema` | `Schema<HttpRequestOptions>` | اسکیمای اعتبارسنجی |
| `HTTP_REQUEST_OPTIONS_DEFAULTS` | `Readonly<HttpRequestOptions>` | پیش‌فرض‌های جدول پایین |
| `retryConfigOptions` / `resolveRetryConfig` / `retryConfigSchema` / `RETRY_CONFIG_DEFAULTS` | — | اسکیما و پیش‌فرض‌های `RetryConfig` |
| `cacheConfigOptions` / `resolveCacheConfig` / `cacheConfigSchema` / `CACHE_CONFIG_DEFAULTS` | — | اسکیما و پیش‌فرض‌های `CacheConfig` |
| `zenithHttpOptionsSchema` | `Schema<ZenithHttpOptions>` | اسکیمای فضای نام `zenith` |

### گزینه‌های `HttpRequestOptions`

هم فیلدهای استاندارد `RequestInit` (به‌جز `cache` که نوع گسترده‌تر دارد) و هم گزینه‌های زنیت زیر پذیرفته می‌شوند. **روش توصیه‌شده:** گزینه‌های زنیت را زیر `zenith` بگذارید؛ کلیدهای سطح‌بالا (`baseURL`، `timeout`، `retry`، `tags`، `skipInterceptors`) فقط برای سازگاری منسوخ‌اند (#54).

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `zenith` | `ZenithHttpOptions` | — | فضای نام گزینه‌های زنیت: `baseURL`, `timeout`, `retry`, `cache`, `tags`, `skipInterceptors`, `onUploadProgress`, `onDownloadProgress`, `fetchImpl` |
| `timeout` | `number` (ms) | `30000` | مهلت درخواست؛ `0` = بدون مهلت |
| `retry` | `RetryConfig` | `{ maxAttempts: 3, initialDelay: 500, backoffMultiplier: 2, retryOn: [408,429,500,502,503,504] }` | در صورت خطا/status مجاز دوباره تلاش می‌کند |
| `cache` | `CacheConfig \| RequestCache` | `{ enabled: false, ttl: 60000 }` | آبجکت `CacheConfig` یا حالت استاندارد `fetch` (`'no-store'`، ...). توصیه: `zenith.cache` |
| `tags` | `string[]` | — | برچسب‌های ورودی کش برای ابطال گروهی |
| `skipInterceptors` | `boolean` | `false` | نادیده‌گرفتن رهگیرهای درخواست و پاسخ برای این درخواست |
| `onUploadProgress` | `(event: HttpProgressEvent) => void` | — | گزارش پیشرفت آپلود (تخمینی: ۵۰٪ سپس ۱۰۰٪) |
| `onDownloadProgress` | `(event: HttpProgressEvent) => void` | — | گزارش پیشرفت دانلود (استریم واقعی یا ۱۰۰٪ پس از پارس) |
| `fetchImpl` | `typeof fetch` | `fetch` | پیاده‌سازی سفارشی `fetch` (تست/محیط خاص) |
| `method`, `headers`, `body`, `mode`, `credentials`, `redirect`, `referrer`, `referrerPolicy`, `integrity`, `keepalive`, `signal`, `priority`, `window` | فیلدهای `RequestInit` | — | مستقیماً به `fetch` می‌روند (طبق `REQUEST_INIT_ALLOWLIST`) |

- هدر پیش‌فرض `Content-Type: application/json` است و هدرهای کانفیگ جهانی و درخواست روی آن ادغام می‌شوند.
- `baseURL` فقط به URLهای نسبی (غیرشروع با `http`) اضافه می‌شود.
- پاسخ موفق با `response.json()` پارس می‌شود؛ برای پاسخ‌های غیر-JSON باید از `fetchImpl`/`request` سفارشی یا مسیر دیگری استفاده کنید.

### زیرگزینه‌های `RetryConfig`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `maxAttempts` | عدد صحیح ≥ 0 | `3` | تعداد کل تلاش‌ها؛ `0` = بدون retry |
| `initialDelay` | duration (ms) | `500` | تأخیر پایه پیش از اولین تلاش مجدد |
| `backoffMultiplier` | عدد ≥ 1 | `2` | ضریب افزایش نمایی تأخیر |
| `retryOn` | `number[]` | `[408, 429, 500, 502, 503, 504]` | statusهای قابل تلاش مجدد (خطای بدون status هم تلاش مجدد دارد) |

### زیرگزینه‌های `CacheConfig`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `enabled` | `boolean` | `false` | فعال‌سازی کش برای این درخواست |
| `ttl` | duration (ms) | `60000` | زمان اعتبار ورودی (انقضای lazy در `@zenith/cache`) |
| `key` | `string` | `${method}:${fullUrl}` | کلید کش سفارشی |

### `HttpResponse<T>` و `HttpError`

| تایپ | فیلدها |
|---|---|
| `HttpResponse<T>` | `data: T`, `status: number`, `statusText: string`, `headers: Headers`, `config: HttpRequestOptions` |
| `HttpError` | `Error` با `status?`, `statusText?`, `data?`, `config?` — برای پاسخ‌های غیر 2xx پرتاب می‌شود (و رویداد خطای `@zenith/state` هم emit می‌شود) |
| `HttpProgressEvent` | `{ loaded: number; total: number; percent: number }` |

> پاسخ کش‌شده با `status: 200`, `statusText: 'OK (from cache)'` و `headers` خالی برگردانده می‌شود.

## رفتارها و نکات

### رهگیرها
- **درخواست:** `(config) => config | Promise<config>`؛ خروجی با `Object.assign` روی config اعمال می‌شود. با `skipInterceptors: true` اجرا نمی‌شوند.
- **پاسخ:** `(response) => response | Promise<response>`؛ پاسخ نهایی (پس از جایگزینی) در کش ذخیره و به فراخواننده برگردانده می‌شود.
- **خطا:** فقط برای پاسخ‌های HTTP غیر 2xx اجرا می‌شوند، **قبل از** پرتاب خطا؛ برای خطای شبکه/abort اجرا نمی‌شوند.

### لغو و صف
`request` هر درخواست را با کلید کش (`${method}:${fullUrl}` یا `cache.key`) در `pendingRequests` ثبت می‌کند. برای لغو:
```ts
cancelRequest('GET:https://api.example.com/users'); // یا کلید سفارشی cache.key
```
`cancelAllRequests()` همه را abort می‌کند. `AbortSignal` ورودی نیز پشتیبانی می‌شود.

### خطاها
| کد/نوع | منبع | توضیح |
|---|---|---|
| `ZEN-1600` | `request` | درخواست پیش از شروع یا در میانهٔ کار abort شده (مهلت، `cancelRequest` یا `AbortSignal` ورودی) |
| `HttpError` | `request` | پاسخ غیر 2xx؛ شامل `status` و در صورت امکان `data` (JSON خطا) |
| خطای اسکیما | `resolve*` / `setHttpConfig` | ورودی نامعتبر در مرز ورودی رد می‌شود |
| `ZEN-DEPR-005` | `clearCache` | استفاده از نام منسوخ؛ `clearHttpCache` جایگزین است |

### `createRealtime` / `createWebSocket` / `createSSE` (منسوخ)
این سه تابع از `@zenith/realtime/legacy` بازصادر می‌شوند و در JSDoc منسوخ علامت‌گذاری شده‌اند. برای انتقال‌های واقعی و API جدید از [`@zenith/realtime`](../realtime/README.md) استفاده کنید؛ تاریخچه و محدودیت‌ها در README همان پکیج آمده است.

## مستندات مرتبط

- [`@zenith/realtime`](../realtime/README.md) — انتقال WebSocket/SSE و API جدید
- [`@zenith/cache`](../cache/README.md) — موتور کش زیربنایی
- [`@zenith/schema`](../schema/README.md) — `defineOptions` و اسکیماها
- [`@zenith/state`](../state/README.md) — Signals و `emitError`
- [`@zenith/data`](../data/README.md) — لایهٔ Query/Data برای سناریوهای پیچیده‌تر
- [docs/OPTIONS-REFERENCE.md](../../docs/OPTIONS-REFERENCE.md#zenithhttp) — مرجع تولیدشدهٔ گزینه‌ها
- [README ریشه](../../README.md)

## مجوز

MIT
