# @zenith/service-worker

Service Worker آفلاین‌محور برای Zenith: ثبت و مدیریت SW در main thread، یک اسکریپت SW آماده با مسیریابی و پیش‌کش، شش استراتژی کش، صف mutation ماندگار در IndexedDB با background sync، و kill switch اضطراری.

## ویژگی‌ها

- **شش استراتژی کش:** `cacheFirst`, `networkFirst`, `staleWhileRevalidate`, `networkOnly`, `cacheOnly`, `cacheThenNetwork` (شکل آبجکتی canonical؛ overloadهای positional منسوخ).
- **مسیریابی route-driven:** تطبیق با `RegExp` یا `string` (با `includes`) و `method` اختیاری؛ اولین route برنده است.
- **پیش‌کش best-effort:** خطای یک asset در `install` کل نصب را نمی‌شکند؛ فقط هشدار ثبت می‌شود.
- **کش نسخه‌دار:** نام کش‌ها `{cachePrefix}v{cacheVersion}-{baseName}` است؛ با افزایش `cacheVersion` کش‌های نسخهٔ قدیمی در `activate` حذف می‌شوند.
- **صف mutation ماندگار:** mutationهای ناموفق (شبکه یا 5xx) در IndexedDB (`zenith-sw-sync` / store `mutations`) ذخیره و هنگام `sync` با exponential backoff + jitter (پیش‌فرض ۳ retry) دوباره ارسال می‌شوند.
- **Kill switch:** `unregisterSW({ clearCaches })` سمت کلاینت و `createKillSwitchScript()` / `sw-kill.js` سمت سرور.
- **پلاگین Zenith:** `zenithSWPlugin` با `name: 'zenith-service-worker'` که کنترلر را روی `zen.sw` می‌گذارد و اکشن‌های `swUpdate`/`swUnregister` را ثبت می‌کند.
- **SSR-safe:** `registerSW` و پلاگین در نبود `window` هیچ کاری نمی‌کنند؛ `setupSW` در نبود `self` فقط config را ذخیره می‌کند.
- **اعتبارسنجی ورودی با `@zenith/schema`:** همهٔ پیکربندی‌های عمومی از `defineOptions`/اسکیما عبور می‌کنند.

> **توجه:** برخلاف README قدیمی، این پکیج «zero-dependency» نیست؛ وابستگی‌های runtime آن `@zenith/errors`، `@zenith/logger` و `@zenith/schema` هستند.

## نصب و ورودی‌ها

```bash
npm install @zenith/service-worker
```

| ورودی | استفاده | محتوا |
|---|---|---|
| `@zenith/service-worker` | main thread (مرورگر/SSR) | `registerSW`, `unregisterSW`, `updateSW`, `createKillSwitchScript`, `zenithSWPlugin`, `CACHE_STRATEGIES`، همهٔ اسکیماها/پیش‌فرض‌ها/resolverها و typeها |
| `@zenith/service-worker/sw` | داخل اسکریپت Service Worker | `setupSW`, `setupKillSwitchSW`, `getQueueSize`, `getConfig`, `cleanupSWListeners`، گزینه‌های `SWRuntimeConfig` |
| `@zenith/service-worker/strategies` | داخل SW یا هر محیطی با Cache API | شش استراتژی، `applyStrategy`, `cacheStrategyOptionsSchema`, `CacheStrategyOptions`, `CacheStrategyName` |

- در `package.json` پکیج، `zenith.target` برابر `'worker'` است و `./sw` و `./strategies` برای target `worker` علامت‌گذاری شده‌اند.
- فرمت خروجی هر دو ESM و CJS است (`exports` با `import`/`require` و typeهای متناظر).

## شروع سریع

### ۱) اسکریپت Service Worker

این پکیج فایل SW از پیش ساخته‌شده سرو نمی‌کند؛ یک فایل در public root بسازید که `setupSW` را صدا بزند:

```js
// public/sw.js
import { setupSW } from '@zenith/service-worker/sw';

setupSW({
  precache: ['/', '/index.html'],
  routes: [
    { urlPattern: /\/assets\//, strategy: 'cacheFirst', cacheName: 'assets' },
    { urlPattern: '/api/', strategy: 'networkFirst', cacheName: 'api', timeout: 3000 },
  ],
  defaultCacheName: 'zenith-cache',
  cachePrefix: 'zenith-',
  defaultStrategy: 'networkOnly',
  backgroundSyncQueueName: 'zenith-bg-sync',
  cacheVersion: 1,
  skipWaiting: false,
  clientsClaim: false,
});
```

### ۲) ثبت در main thread

```ts test
import {
  registerSW,
  unregisterSW,
  updateSW,
  createKillSwitchScript,
  CACHE_STRATEGIES,
  type SWConfig,
} from '@zenith/service-worker';

const config: SWConfig = {
  swUrl: '/sw.js',
  scope: '/',
  precache: ['/', '/index.html'],
  routes: [{ urlPattern: '/api/', strategy: 'networkFirst', cacheName: 'api', timeout: 3000 }],
  defaultStrategy: 'networkOnly',
  skipWaiting: false,
  clientsClaim: false,
};
void config;

const controller = registerSW('/sw.js', {
  scope: '/',
  onUpdateFound: (reg) => {
    void reg;
  },
  onControllerChange: (sw) => {
    void sw;
  },
  onError: (err) => {
    void err;
  },
});

if (controller && controller.supported) {
  const updated: boolean = await controller.update();
  controller.skipWaiting();
  controller.dispose();
  void updated;
}
void CACHE_STRATEGIES;

async function killSwitch(): Promise<void> {
  const cleared: boolean = await unregisterSW({ clearCaches: true });
  const anyUpdated: boolean = await updateSW();
  const script: string = createKillSwitchScript();
  void cleared;
  void anyUpdated;
  void script;
}
void killSwitch;
```

### ۳) استفاده مستقیم از استراتژی‌ها

```ts test
import {
  cacheFirst,
  networkFirst,
  staleWhileRevalidate,
  cacheThenNetwork,
  applyStrategy,
  type CacheStrategyOptions,
} from '@zenith/service-worker/strategies';

async function handle(request: Request): Promise<Response> {
  const assets = await cacheFirst(request, { cacheName: 'assets' });

  const apiOptions: CacheStrategyOptions = { cacheName: 'api', timeout: 3000 };
  const api = await networkFirst(request, apiOptions);

  const feed = await staleWhileRevalidate(request, { cacheName: 'feed' });
  const live = await cacheThenNetwork(request, {
    cacheName: 'feed',
    onUpdate: (fresh) => {
      void fresh.status;
    },
  });

  const dispatched = await applyStrategy('cacheFirst', request, { cacheName: 'assets' });
  void assets;
  void api;
  void feed;
  void live;
  return dispatched;
}
void handle;
```

## استراتژی‌های کش

همهٔ استراتژی‌ها `(request: Request, options: CacheStrategyOptions) => Promise<Response>` هستند و از Cache API سراسری (`caches`) استفاده می‌کنند. هیچ‌کدام از `window`/`document` استفاده نمی‌کنند.

| استراتژی | رفتار | بهترین کاربرد |
|---|---|---|
| `cacheFirst` | کش → در نبود آن network (و ذخیره در صورت `ok` و `GET`) → در خطا 503 | assets استاتیک hash‌شده |
| `networkFirst` | network با timeout (پیش‌فرض `3000`ms) → در timeout/خطا کش → در نبود کش 503 | APIهای حساس به تازگی |
| `staleWhileRevalidate` | پاسخ کش فوراً + revalidate پس‌زمینه؛ در نبود کش انتظار برای fetch → 503 | داده‌هایی با تازگی کم‌اهمیت |
| `networkOnly` | مستقیم `fetch`؛ در خطا 503 | mutationها، endpointهای حساس |
| `cacheOnly` | فقط کش → در نبود آن 503 (هرگز شبکه) | دارایی‌های پیش‌کش‌شده |
| `cacheThenNetwork` | مثل SWR + فراخوانی `onUpdate(fresh.clone())` پس از fetch موفق | feed، dashboard، اعلان‌ها |

### گزینه‌ها (`CacheStrategyOptions`)

| فیلد | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `cacheName` | `string` (min 1) | — (الزامی) | نام کش؛ در `setupSW` نام نسخه‌دار جایگزین می‌شود |
| `timeout` | `number` (ms، 0 تا 2147483647) | `3000` در `networkFirst` | مهلت fetch؛ با `AbortController` واقعاً لغو می‌شود |
| `onUpdate` | `(fresh: Response) => void` | — | فقط در `cacheThenNetwork`؛ با clone پاسخ تازه صدا زده می‌شود |

- شکل canonical آبجکتی است: `cacheFirst(request, { cacheName })`، `networkFirst(request, { cacheName, timeout })`، `staleWhileRevalidate(request, { cacheName })`، `cacheOnly(request, { cacheName })`، `cacheThenNetwork(request, { cacheName, onUpdate })`، `applyStrategy(name, request, { cacheName, timeout })`.
- شکل‌های positional منسوخ‌اند و با `deprecate` هشدار می‌دهند: `cacheFirst(req, name)` (`ZEN-DEPR-079`)، `networkFirst(req, name, timeout?)` (`ZEN-DEPR-080`)، `cacheThenNetwork(req, name, onUpdate?)` (`ZEN-DEPR-081`)، `applyStrategy(name, req, name, timeout?)` (`ZEN-DEPR-082`)، `staleWhileRevalidate(req, name)` (`ZEN-DEPR-083`)، `cacheOnly(req, name)` (`ZEN-DEPR-084`).
- گزینه‌های canonical با `cacheStrategyOptionsSchema` به‌صورت strict (بدون coercion و بدون فیلد اضافه) اعتبارسنجی می‌شوند؛ مسیرهای positional رفتار قبلی را حفظ می‌کنند.

### جزئیات رفتار

- **POST guard:** در `cacheFirst`، `networkFirst`، `staleWhileRevalidate` و `cacheThenNetwork` هر درخواست غیر `GET`/`HEAD` مستقیم به `fetch` می‌رود و از کش خوانده نمی‌شود. `cacheOnly` بررسی method ندارد و مستقیماً کش را می‌خواند؛ `networkOnly` همیشه fetch می‌کند.
- **بدون Cache API:** `cacheFirst`/`networkFirst`/`staleWhileRevalidate`/`cacheThenNetwork` مستقیم fetch می‌کنند؛ `cacheOnly` پاسخ 503 (`Cache API unavailable (cacheOnly).`) می‌دهد.
- **قاعدهٔ کش‌شدن:** فقط پاسخ‌های `response.ok` با متد `GET` کش می‌شوند؛ پاسخ `HEAD` کش نمی‌شود.
- **`networkFirst`:** فقط در خطا/timeout (از جمله `AbortError`) به کش برمی‌گردد؛ پاسخ‌های غیر `ok` شبکه (مثل 404/500) همان‌طور برگردانده می‌شوند.
- **`staleWhileRevalidate` / `cacheThenNetwork`:** در صورت وجود کش، خطای fetch پس‌زمینه بلعیده می‌شود؛ `cache.put` هم fire-and-forget است.
- **`cacheThenNetwork` و `applyStrategy`:** در مسیر `applyStrategy` مقدار `onUpdate` ست نمی‌شود و فقط کش در پس‌زمینه به‌روز می‌شود؛ برای callback استراتژی را مستقیم صدا بزنید.
- **`offlineResponse`:** پاسخ JSON با status `503` و `statusText: 'Service Unavailable'` به شکل `{ "error": message, "url": request.url }`.
- **`applyStrategy`:** نام ناشناخته در runtime با `developerError` (`INTERNAL_DEVELOPER_ERROR` / `ZEN-907`) رد می‌شود.
- `getCaches` و `offlineResponse` کمک‌تابع‌های داخلی `strategy-types` هستند و از ورودی‌های عمومی صادر نمی‌شوند.

## API main thread (`@zenith/service-worker`)

### `registerSW(swUrl = '/sw.js', options = {})`

ثبت SW با `navigator.serviceWorker.register`. `swUrl` با `s.string({ min: 1 })` اعتبارسنجی می‌شود (رشتهٔ خالی throw می‌کند) و `options` با `registerSWOptions.resolve` مقدار پیش‌فرض می‌گیرد.

| وضعیت محیط | خروجی |
|---|---|
| نبود `window` (SSR/Node) | `undefined` (بدون خطا) |
| نبود `'serviceWorker' in navigator` | هشدار `[Zenith SW] Service Workers not supported.` و `undefined` |
| وجود `navigator.serviceWorker` ولی `register` تابع نباشد | کنترلر با `supported: false` و متدهای no-op (`update`/`unregister` ⇒ `false`، `registration: null`) |
| مرورگر پشتیبان | کنترلر با `supported: true` |

| گزینه | پیش‌فرض | توضیح |
|---|---|---|
| `scope` | `'/'` | scope ثبت SW |
| `onUpdateFound` | — | `(registration) => void` هنگام رویداد `updatefound` |
| `onControllerChange` | — | `(controller) => void` هنگام `controllerchange` |
| `onError` | — | `(error: Error) => void` در خطای ثبت؛ در نبود آن خطا با `logger.error` چاپ می‌شود |

### `SWController`

| عضو | توضیح |
|---|---|
| `registration` | `ServiceWorkerRegistration \| null` (getter؛ تا زمان resolve شدن register، `null`) |
| `supported` | `boolean` |
| `update()` | `registration.update()`؛ در نبود registration یا خطا `false` |
| `unregister()` | لغو ثبت و حذف listenerها؛ در نبود registration یا خطا `false` |
| `skipWaiting()` | ارسال `{ type: 'SKIP_WAITING' }` به `registration.waiting` یا در نبود آن به `controller` |
| `dispose()` | حذف listenerهای `controllerchange`/`updatefound`؛ idempotent |
| `destroy()` | **منسوخ** (`ZEN-DEPR-024`) — alias قدیمی `dispose()` |

### `unregisterSW(options?)` و `updateSW()`

| تابع | رفتار |
|---|---|
| `unregisterSW({ clearCaches = true }?)` | در نبود `navigator.serviceWorker` ⇒ `false`. اگر `clearCaches !== false` باشد، **همهٔ** کلیدهای `CacheStorage` را حذف می‌کند. اگر هیچ ثبت‌شدنی نباشد `false`؛ در غیر این صورت همهٔ registrationها را لغو و `true` برمی‌گرداند (اگر همه موفق باشند). خطا لاگ و `false`. |
| `updateSW()` | در نبود `navigator.serviceWorker` یا نبود registration ⇒ `false`. `update()` را روی همهٔ registrationها صدا می‌زند و اگر حداقل یکی موفق شود `true`. |
| `createKillSwitchScript()` | رشتهٔ اسکریپت JS خودحذف: در `install` `skipWaiting`، در `activate` حذف همهٔ کش‌ها، `unregister`، `clients.claim` و `client.navigate(client.url)` برای پنجره‌های باز. |

فایل آمادهٔ `sw-kill.js` در `packages/service-worker/sw-kill.js` برای سرو شدن در مسیر `/sw.js` قرار دارد (همان محتوایی که `createKillSwitchScript()` تولید می‌کند).

### `zenithSWPlugin`

```ts test
import { zenithSWPlugin, type ZenLikeForSW } from '@zenith/service-worker';

const zen: ZenLikeForSW = {
  action: (name, handler) => {
    void name;
    void handler;
  },
};

zenithSWPlugin.install(zen, {
  swUrl: '/sw.js',
  scope: '/',
  defaultStrategy: 'networkFirst',
});

void zen.sw;
```

- `name: 'zenith-service-worker'` و `install(zen, options?)`.
- `options` با `swConfigOptions.resolve` اعتبارسنجی می‌شود (پیش‌فرض‌ها: `swUrl: '/sw.js'`, `scope: '/'`, `routes: []`, `precache: []`, `defaultStrategy: 'networkOnly'`, `skipWaiting: false`, `clientsClaim: false`).
- در نصب، `registerSW(config.swUrl, { scope: config.scope })` صدا زده می‌شود؛ اگر خروجی `undefined` باشد (SSR)، پلاگین no-op است.
- در مرورگر: `zen.sw = controller`؛ اگر `zen.action` تابع باشد اکشن‌های `swUpdate` و `swUnregister` ثبت می‌شوند (قابل استفاده با `zen-action="swUpdate"` و `zen-action="swUnregister"`).
- **نکته:** از `SWConfig` فقط `swUrl` و `scope` به `registerSW` می‌روند؛ `routes`, `precache`, `defaultStrategy`, `skipWaiting` و `clientsClaim` در main thread مصرف نمی‌شوند و باید در اسکریپت SW به `setupSW` داده شوند.

## پیکربندی و typeها

### `SWRuntimeConfig` (پیکربندی `setupSW`)

پیش‌فرض‌ها از `SW_RUNTIME_CONFIG_DEFAULTS` (همان `swRuntimeConfigOptions.DEFAULTS`):

| فیلد | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `precache` | `string[]` | `[]` | URLهایی که در `install` پیش‌کش می‌شوند |
| `routes` | `RouteMatcher[]` | `[]` | routeها به ترتیب اولویت |
| `defaultCacheName` | `string` (min 1) | `'zenith-cache'` | نام پایهٔ کش پیش‌فرض |
| `cachePrefix` | `string` | `'zenith-'` | پیشوند نام همهٔ کش‌ها |
| `defaultStrategy` | `CacheStrategyName` | `'networkOnly'` | استراتژی درخواست‌های بدون route |
| `backgroundSyncQueueName` | `string` (min 1) | `'zenith-bg-sync'` | tag صف sync |
| `cacheVersion` | `number` (int، ≥1) | `1` (`CACHE_VERSION`) | نسخهٔ کش؛ در نام کش می‌آید |
| `skipWaiting` | `boolean` | `false` | فراخوانی `skipWaiting()` در `install` |
| `clientsClaim` | `boolean` | `false` | فراخوانی `clients.claim()` در `activate` |

### `RouteMatcher` / `RouteConfig`

| فیلد | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `urlPattern` | `RegExp \| string` (min 1) | — (الزامی) | `RegExp.test(url)` یا `url.includes(pattern)` |
| `method` | `string` (min 1) | — | تطبیق case-insensitive با متد درخواست؛ نبود آن یعنی همهٔ متدها |
| `strategy` | `CacheStrategyName` | — (الزامی) | یکی از شش استراتژی |
| `cacheName` | `string` (min 1) | `defaultCacheName` | نام پایهٔ کش این route |
| `timeout` | `number` (duration، ≥0) | — | فقط برای `networkFirst` (`applyStrategy` آن را پاس می‌دهد) |

### `SWConfig` و `RegisterSWOptions`

پیش‌فرض‌های `SWConfig` (`SW_CONFIG_DEFAULTS`): `swUrl: '/sw.js'`, `scope: '/'`, `routes: []`, `precache: []`, `defaultStrategy: 'networkOnly'`, `skipWaiting: false`, `clientsClaim: false`.

پیش‌فرض‌های `RegisterSWOptions` (`REGISTER_SW_OPTIONS_DEFAULTS`): فقط `scope: '/'`؛ سه callback اختیاری‌اند.

### خروجی‌های `sw-options` (از ورودی اصلی)

| اسکیمای `defineOptions` | پیش‌فرض‌ها | schema | resolver | نوع |
|---|---|---|---|---|
| `routeMatcherOptions` | — | `routeMatcherOptions.schema` | `routeMatcherOptions.resolve` | `RouteMatcher` |
| `swRuntimeConfigOptions` | `SW_RUNTIME_CONFIG_DEFAULTS` | `swRuntimeConfigSchema` | `resolveSWRuntimeConfig` | `SWRuntimeConfig` |
| `routeConfigOptions` | `ROUTE_CONFIG_DEFAULTS` | `routeConfigSchema` | `resolveRouteConfig` | `RouteConfig` |
| `swConfigOptions` | `SW_CONFIG_DEFAULTS` | `swConfigSchema` | `resolveSWConfig` | `Required<SWConfig>` |
| `registerSWOptions` | `REGISTER_SW_OPTIONS_DEFAULTS` | `registerSWOptionsSchema` | `resolveRegisterSWOptions` | `RegisterSWOptions` |

> هر `defineOptions` خروجی `{ schema, resolve(input), DEFAULTS }` دارد؛ `DEFAULTS` را می‌توان با `Readonly<...>` تایپ کرد.

### سایر typeهای صادرشده

`CACHE_STRATEGIES` (آرایهٔ ثابت شش نام استراتژی)، `CacheStrategyName`، `RouteConfig`، `SWConfig`، `SWController`، `RegisterSWOptions`، `RouteMatcher`، `SWRuntimeConfig`، `ZenithPluginStructural`، `ZenLikeForSW`، `UnregisterSWOptions` (از `sw-lifecycle`). نوع `QueuedMutation` فقط داخلی است و از ورودی‌های عمومی صادر نمی‌شود.

## API اسکریپت SW (`@zenith/service-worker/sw`)

### `setupSW(config)`

`config` را با `swRuntimeConfigOptions.resolve` اعتبارسنجی و ذخیره می‌کند (پیش از guard محیط). اگر `typeof self === 'undefined'` باشد همین‌جا برمی‌گردد (بی‌خطر برای import در Node/main thread). در غیر این صورت صف را lazy از IndexedDB بارگذاری می‌کند و پنج listener ثبت می‌کند (قابل حذف با `cleanupSWListeners`):

| رویداد | رفتار |
|---|---|
| `install` | اگر `precache` غیرخالی و Cache API موجود باشد، هر URL را با `cache.add` در کش `{prefix}v{version}-precache` می‌افزاید؛ خطای هر asset فقط `logger.warn` است. `skipWaiting()` فقط اگر `cfg.skipWaiting` باشد و `precache` غیرخالی باشد صدا زده می‌شود. |
| `activate` | نام‌های نسخه‌دار `precache`، کش routeهایی که `cacheName` دارند، `defaultCacheName` و `backgroundSyncQueueName` را نگه می‌دارد و **تمام کش‌های دیگر همان origin را حذف می‌کند**. اگر `clientsClaim` باشد `clients.claim()` را صدا می‌زند. |
| `fetch` | ابتدا `matchRoute` (اولین تطبیق: `RegExp.test` یا `includes`، سپس `method` اختیاری). route مچ‌شده ⇒ `applyStrategy(strategy, request, { cacheName: نسخه‌دار(route.cacheName \|\| defaultCacheName), timeout })`؛ خطای استراتژی ⇒ پاسخ `502` JSON `{ error: 'SW strategy failed' }`. بدون route: متد غیر `GET`/`HEAD` ⇒ `handleMutation`؛ وگرنه `applyStrategy(defaultStrategy, request, { cacheName: نسخه‌دار(defaultCacheName) })` (بدون timeout). |
| `sync` | فقط وقتی `event.tag` (یا در نبود آن `backgroundSyncQueueName`) با `backgroundSyncQueueName` برابر است: صف را از IndexedDB می‌خواند، هر mutation را با `retryWithBackoff` (پیش‌فرض `maxRetries: 3` ⇒ حداکثر ۴ تلاش؛ تأخیر 1s، 2s، 4s تا سقف 30s + jitter تا ۲۰٪) دوباره می‌فرستد؛ موفق ⇒ حذف تک‌موردی از IndexedDB (`removeFromQueue(id)`). ناموفق ⇒ `retryCount += 1` و پس از ۳ چرخهٔ ناموفق drop با `logger.warn`. صف به‌صورت بازنویسی کامل ذخیره نمی‌شود تا mutationهای هم‌زمان از دست نروند. |
| `message` | `{ type: 'SKIP_WAITING' }` ⇒ `skipWaiting()`؛ `{ type: 'GET_QUEUE_SIZE' }` ⇒ `source.postMessage({ type: 'QUEUE_SIZE', size })` (اندازهٔ کش حافظه‌ای). |

- **`handleMutation` (داخلی):** `fetch(request)`؛ اگر پاسخ `!ok` و `status >= 500` باشد mutation صف می‌شود و همان پاسخ برمی‌گردد. در خطای شبکه، mutation صف می‌شود و پاسخ `503` JSON `{ error: 'Offline — mutation queued for background sync.', queueTag }` برمی‌گردد.
- **IndexedDB:** نام دیتابیس `zenith-sw-sync`، نسخه `1`، store `mutations` با کلید `autoIncrement` (`id`). اگر IndexedDB در دسترس نباشد graceful به حافظه برمی‌گردد.
- **نام‌گذاری کش:** `versionedCacheName(prefix, { baseName, version? })` نام `{prefix}v{version}-{baseName}` می‌سازد؛ مثال پیش‌فرض `zenith-v1-precache`، `zenith-v1-api`، `zenith-v1-zenith-cache`.
- **صف حافظه‌ای:** `_queue` فقط cache است؛ منبع حقیقت IndexedDB است.

### سایر توابع `./sw`

| تابع | توضیح |
|---|---|
| `setupKillSwitchSW()` | در نبود `self` no-op. listenerهای `install` (`skipWaiting`) و `activate` (حذف همهٔ کش‌ها، `registration.unregister()`، `clients.claim()`، navigate کردن همهٔ پنجره‌ها) ثبت می‌کند. |
| `getQueueSize()` | طول کش حافظه‌ای صف؛ ممکن است لحظه‌ای با IndexedDB متفاوت باشد. |
| `getConfig()` | `SWRuntimeConfig \| null` ذخیره‌شده توسط `setupSW`. |
| `cleanupSWListeners()` | حذف همهٔ listenerهای ثبت‌شده توسط `setupSW`/`setupKillSwitchSW`؛ idempotent. |

خروجی `./sw` شامل `routeMatcherOptions`, `swRuntimeConfigOptions`, `SW_RUNTIME_CONFIG_DEFAULTS`, `swRuntimeConfigSchema`, `resolveSWRuntimeConfig` و typeهای `RouteMatcher`, `SWRuntimeConfig`, `CacheStrategyName` هم هست.

```ts test
import {
  setupSW,
  getConfig,
  getQueueSize,
  cleanupSWListeners,
  SW_RUNTIME_CONFIG_DEFAULTS,
  resolveSWRuntimeConfig,
} from '@zenith/service-worker/sw';

setupSW({
  precache: ['/index.html'],
  routes: [{ urlPattern: '/api/', strategy: 'networkFirst' }],
});

const cfg = getConfig();
const size: number = getQueueSize();
const resolved = resolveSWRuntimeConfig({});
const defaults = SW_RUNTIME_CONFIG_DEFAULTS;
void cfg;
void size;
void resolved;
void defaults;
cleanupSWListeners();
```

> در `ts test` (محیط Node) اجرای `setupSW` امن است چون پس از اعتبارسنجی و ذخیرهٔ config، به‌خاطر نبود `self` برمی‌گردد؛ listenerها فقط در محیط واقعی SW ثبت می‌شوند.

## API استراتژی‌ها (`@zenith/service-worker/strategies`)

- `cacheFirst`, `networkFirst`, `staleWhileRevalidate`, `networkOnly`, `cacheOnly`, `cacheThenNetwork`, `applyStrategy`
- `cacheStrategyOptionsSchema`, `CacheStrategyOptions`, `CacheStrategyName`
- `cacheThenNetwork` تنها استراتژی‌ای است که `onUpdate` را مصرف می‌کند؛ `networkOnly(request)` گزینه نمی‌گیرد.
- `applyStrategy` برای `cacheThenNetwork` مقدار `onUpdate` را ست نمی‌کند.

## Kill switch و ارتقای کش

1. **نسخه‌بندی کش:** مقدار `cacheVersion` را در `setupSW` افزایش دهید؛ در `activate` کش‌های نسخهٔ قدیمی (نام‌های `{prefix}v{version}-*`) حذف می‌شوند.
2. **اعلان آپدیت:**
   ```ts test
   import { registerSW } from '@zenith/service-worker';

   const controller = registerSW('/sw.js', {
     onUpdateFound: () => {
       if (controller && controller.supported) controller.skipWaiting();
     },
     onControllerChange: () => {
       // window.location.reload();
     },
   });
   void controller;
   ```
3. **لغو اضطراری سمت کلاینت:** `await unregisterSW()` (پیش‌فرض `clearCaches: true` همهٔ کش‌های origin را پاک می‌کند).
4. **لغو اضطراری سمت سرور:** فایل `sw-kill.js` یا خروجی `createKillSwitchScript()` را در مسیر `/sw.js` سرو کنید؛ مرورگر هنگام بررسی به‌روزرسانی آن را نصب/فعال می‌کند، کش‌ها را پاک و SW را unregister می‌کند و تب‌های باز را reload می‌کند.

## امنیت و محدودیت‌ها

- کد SW فقط از `self` (با guard) استفاده می‌کند؛ main thread فقط `navigator`/`window` را guard می‌کند و در SSR بی‌اثر است.
- استراتژی‌های cache-aware در برابر خواندن کش GET برای درخواست‌های mutation محافظت دارند (POST guard)؛ `cacheOnly` این guard را ندارد.
- فقط پاسخ‌های `ok` و `GET` کش می‌شوند.
- در `activate`، `setupSW` همهٔ کش‌های CacheStorage خارج از لیست نگه‌داشته‌شده را حذف می‌کند؛ اگر برنامه کش‌های غیر-Zenith روی همان origin دارد، این رفتار را در نظر بگیرید.
- `registerSW`/`unregisterSW`/`updateSW` در نبود مرورگر یا SW مقدار `undefined`/`false` می‌دهند و throw نمی‌کنند؛ خطای ثبت در نبود `onError` فقط لاگ می‌شود.
- صحت‌سنجی نهایی در مرورگر واقعی (نصب SW، Cache API، Background Sync، IndexedDB) در این محیط انجام نشده است؛ توضیحات بالا قرارداد سورس فعلی است.
- نسخهٔ حداقلی Node برای خود پکیج `>=18.19` است؛ `setupSW` برای اجرا به محیط Service Worker مرورگر نیاز دارد.

## مستندات مرتبط

- [`@zenith/vite-plugin`](../vite-plugin/README.md) — یکپارچگی PWA/Vite
- [`@zenith/schema`](../schema/README.md) — `defineOptions`/اسکیماهای پیکربندی
- [`@zenith/errors`](../errors/README.md) — `deprecate`/`developerError`
- [`@zenith/logger`](../logger/README.md) — هشدارها و خطاهای SW
- [`@zenith/templates`](../templates/README.md) — قالب `pwa` و فایل SW تولیدی
- [docs/OPTIONS-REFERENCE.md](../../docs/OPTIONS-REFERENCE.md)
- [README ریشه](../../README.md)

## مجوز

MIT — بخشی از فریم‌ورک Zenith.
