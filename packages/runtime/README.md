# @zenith/runtime

موتور DOM Runtime زنیت و facade سازگاری (لایهٔ L3): نقطهٔ ورود رسمی `Zen` برای اتصال state واکنشی به DOM با دایرکتیوهای `zen-*`، به‌همراه بازصادرات API لایه‌های پایین‌تر (`state`، `actions`، `events`، `components`، `scheduler`، `router`، `data`، `security`، `devtools`، `error-boundary`، `auth` و `runtime-core`). پیاده‌سازی هستهٔ مدل `createApp` در `@zenith/runtime-core` است و این پکیج برای سازگاری، آن را بازصادرات می‌کند و walker/DOM binding را فراهم می‌آورد.

- **HTML-First**: رابط با attributeهای `zen-*` ساخته می‌شود؛ نیازی به build step نیست.
- **Fine-Grained Reactivity**: فقط متن/attribute/شرط‌های وابسته به Signal دوباره اجرا می‌شوند.
- **پاک‌سازی خودکار**: با `Zen.stop(root)` یا حذف `zen-if`/`zen-for`، effectها dispose می‌شوند.
- **دایرکتیوهای سنگین تنبل (#88)**: `zen-virtual` و `<zen-date-picker>` در چانک جدا هستند و فقط در اولین مصرف لود می‌شوند.
- **Hydration و SSR**: ادغام `#zenith-state`، اعتبارسنجی اختیاری hydration و API جداگانهٔ `createHydrator`.
- **DevTools اختیاری**: با `devtools: false` هزینهٔ ثبت در گراف DevTools صفر می‌شود.

## نصب و ورود

```bash
npm install @zenith/runtime @zenith/state @zenith/expressions @zenith/events
```

```ts
import { Zen, signal } from '@zenith/runtime';
```

پکیج دو ورودی دارد: `.` (همهٔ API عمومی) و `./internal` (کمکی‌های ریز hydration و internal helpers؛ `@zenith/runtime/internal`).

## شروع سریع

```ts test
import { Zen, signal } from '@zenith/runtime';

const root = document.createElement('div');
root.innerHTML = '<button zen-action="increment">+1</button><span zen-text="$count"></span>';
const state = { count: signal(0) };

Zen.action('increment', () => {
  state.count.set(state.count.get() + 1);
});

Zen.start(root, state, { devtools: false });
Zen.stop(root);
```

> در SSR (بدون `document`) بخش‌های DOMی مانند تزریق cloak و event delegation no-op می‌شوند؛ برای شروعِ قابل‌کنترل از `startFromSSR` یا `createApp` بازصادرشده از `@zenith/runtime-core` و `Zen.start(root, state)` پس از لود DOM استفاده کنید.

## API اصلی (`Zen`)

| عضو | نوع | توضیح |
|---|---|---|
| `start(root, state?, options?)` | `(root: HTMLElement, state?: Record<string, unknown>, options?: ZenStartOptions) => void` | راه‌اندازی runtime روی `root`: اعتبارسنجی گزینه‌ها، نصب DevTools، event delegation، لود کامپوننت‌ها، تزریق CSS ضد-FOUC، `processDOM` و ثبت `__ZENITH_RELOAD__`. اگر روی همان root نمونهٔ فعال وجود داشته باشد، ابتدا teardown قبلی اجرا می‌شود. |
| `stop(root)` | `(root: HTMLElement) => void` | خاموش‌کردن کامل اپ روی `root`: اجرای cleanup event delegation، dispose effectها/دایرکتیوها و پاک‌سازی registryها |
| `action(name, fn, metadata?)` | تابع + متدهای `register`/`unregister`/`has`/`clear`/`list`/`getMeta` | ثبت و مدیریت اکشن‌های DOM (همان API `@zenith/actions`) |
| `flushSync()` | `() => void` | اجرای همگام effectهای در انتظار |
| `navigate(to, options?)` / `route` | بازصادرات `@zenith/router` | ناوبری برنامه‌ای و `ReadonlySignal<RouteState>` جاری |
| `use(plugin, options?)` | `(plugin: ZenithPlugin, options?: unknown) => ZenApi` | نصب یک‌بارهٔ پلاگین با `{ name, install }` (تکراری نصب نمی‌شود) |
| `plugins()` | `() => string[]` | فهرست نام پلاگین‌های نصب‌شده |
| `cloakCSS()` | `() => string` | CSS ضد-FOUC برای گذاشتن درون `<style>` سرصفحه |
| `perf` | `ZenPerf` | `mark(name)`، `measure(name)`، `clear()`، `getReport()`؛ برای مثال `zen.start` و `processDOM` اندازه‌گیری می‌شوند |
| `notify` / `toasts` / `alert` / `confirm` | بازصادرات `@zenith/notifications` | اعلان و دیالوگ |
| `onError` / `getErrors` / `reportError` | بازصادرات `@zenith/state`/error-boundary | مدیریت خطا |
| `auth` | بازصادرات `@zenith/auth` (از طریق `auth-api`) | facade تنبل Auth؛ تا اولین مصرف App/session نمی‌سازد |

## گزینه‌های `ZenStartOptions`

گزینه‌ها در مرز ورودی با schema اعتبارسنجی می‌شوند (پیش‌فرض‌های منجمد در `ZEN_START_OPTIONS_DEFAULTS`).

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `devtools` | `boolean` | `true` | نصب `window.__ZENITH__` و گراف DevTools؛ در production/benchmark مقدار `false` بدهید (ثبت `__trackDirective` به no-op تبدیل می‌شود). همچنین `devtools: false` حالت dev را خاموش می‌کند (پیام‌های راهنمای توسعه و لاگ شروع) |
| `delegationRoot` | `Document \| ShadowRoot \| HTMLElement` | `document` | ریشهٔ ثبت listenerهای event delegation؛ برای Shadow DOM یا زیردرخت micro-frontend |
| `ssr.preloadState` | `boolean` | `true` | خواندن JSON از `<script id="zenith-state">` و ادغام آن در `state` (فقط وقتی `document` موجود است) |
| `ssr.validateHydration` | `boolean` | `false` | اگر `true` و state کلاینت با state سرور متفاوت باشد، هشدار لاگ و خطای `ssr` با شدت `warning` emission می‌شود |
| `onError` | `ErrorHandler` | — | ثبت handler خطای سراسری |
| `strictParity` | `boolean` | `false` | فعال‌سازی بررسی strict parity بین runtime و خروجی compiler در حالت توسعه |

```ts test
import { resolveZenStartOptions, ZEN_START_OPTIONS_DEFAULTS, type ZenStartOptions } from '@zenith/runtime';

const options: ZenStartOptions = {
  devtools: false,
  delegationRoot: document.body,
  ssr: { preloadState: true, validateHydration: false },
  strictParity: false,
  onError: (err) => { void err; },
};
export const resolved = resolveZenStartOptions(options);
export const defaults = ZEN_START_OPTIONS_DEFAULTS;
```

تابع‌های کمکی سطح ورودی: `resolveZenStartOptions(opts?)`، `zenStartOptionsSchema` و `zenStartOptions` (از `@zenith/schema`). گزینهٔ خراب با کد `ZEN-1001`، کلید ناشناخته با `ZEN-1002` و نقض محدودیت با `ZEN-1004` (`ZenithError`) رد می‌شود.

## دایرکتیوهای DOM

| attribute / تگ | رفتار | مثال |
|---|---|---|
| `zen-text` | `textContent` واکنشی از expression | `<span zen-text="$user.name"></span>` |
| `zen-html` | `innerHTML` با پاک‌سازی `@zenith/security` | `<div zen-html="$safeHtml"></div>` |
| `zen-html-trusted` | `innerHTML` بدون sanitizer (فقط محتوای مطمئن؛ در dev هشدار) | `<div zen-html-trusted="$staticHtml"></div>` |
| `zen-if` / `zen-else-if` / `zen-else` | mount/unmount شرطی با زنجیرهٔ `else`؛ بلوک خروجی از DOM حذف می‌شود | `<p zen-if="$loading">…</p><p zen-else>آماده</p>` |
| `zen-show` | نمایش/پنهان‌سازی با `display: none` بدون حذف DOM | `<div zen-show="$visible">…</div>` |
| `zen-for` | رندر لیست keyed با الگوی `item in $items` یا `(item, index) in $items` | `<li zen-for="item in $items" zen-key="item.id" zen-text="$item.title"></li>` |
| `zen-key` | کلید پایدار آیتم در `zen-for` | بالا |
| `zen-static` | fast path بدون Signal per-item برای لیست‌های فقط‌خواندنی (full re-render در تغییر لیست) | `<li zen-for="item in $items" zen-static>` |
| `zen-model` | two-way binding برای `input`/`textarea`/`select` | `<input zen-model="$name" />` |
| `zen-bind:<attr>` | اتصال expression به هر attribute (مثل `href`، `class`، `disabled`، `style`) | `<a zen-bind:href="$url">…</a>` |
| `zen-action` | اجرای اکشن ثبت‌شده هنگام رویداد عنصر (مثل `click`؛ با `:submit`/`:click` و modifierها) | `<button zen-action="save">ذخیره</button>` |
| `zen-prevent-default` / `zen-stop-propagation` | افزودن `preventDefault()` / `stopPropagation()` به رویداد اکشن | `<form zen-action:submit="save" zen-prevent-default>…</form>` |
| `zen-persist` | ذخیره/بازیابی مقدار `zen-model` در `@zenith/storage`؛ همراه با attributeهای `zen-persist-driver` (`local`/`session`)، `zen-persist-ttl`، `zen-persist-version`، `zen-persist-debounce` | `<input zen-model="$theme" zen-persist="user-theme" zen-persist-driver="local" />` |
| `zen-portal` | انتقال عنصر به container مقصد (CSS selector) | `<div zen-portal="#modal-root">…</div>` |
| `zen-intersection` | اجرای callback هنگام ورود/خروج viewport (IntersectionObserver) | `<img zen-intersection="$onVisible" />` |
| `zen-ref` | ثبت عنصر DOM در Signal/state به نام داده‌شده | `<canvas zen-ref="canvasEl"></canvas>` |
| `zen-cloak` | حذف attribute پس از bind (ضد FOUC؛ همراه `cloakCSS()`) | `<div zen-cloak zen-text="$title"></div>` |
| `zen-memo` | کش processing زیردرخت بر اساس مقدار expression | `<section zen-memo="$filter">…</section>` |
| `zen-island` | تعویق hydration فرزندان با حالت `visible` / `idle` / `load` (پیش‌فرض `load`) | `<div zen-island="visible">…</div>` |
| `zen-virtual` | لیست مجازی برای ردیف‌های زیاد (دایرکتیو تنبل)؛ با `zen-for` و attributeهای `zen-item-height`، `zen-buffer`، `zen-dynamic-heights` | `<div zen-virtual="$items" zen-for="item in $items" zen-item-height="40">…</div>` |
| `zen-optimistic` | به‌روزرسانی خوش‌بینانه با rollback در صورت خطا | `<button zen-action="add" zen-optimistic="$pending">…</button>` |
| `zen-track` | رخداد تحلیلی (click/visible) از طریق `@zenith/analytics`/`createAnalytics` (منسوخ؛ به `bindTrack`/`analyticsPlugin` مهاجرت کنید) | `<button zen-track="cta-click">خرید</button>` |
| `zen-error` | مرز خطا با `processErrorBoundary` | `<div zen-error>…</div>` |
| `zen-button` | دکمهٔ حالت‌دار (`idle`/`loading`/`success`/`error`) با نام اکشن؛ متن لودینگ از `data-loading-text` | `<button zen-button="save" data-loading-text="در حال ذخیره…">ذخیره</button>` |
| `zen-resource` / `zen-fetch` | اتصال resource یا fetch به DOM (با `zen-state` برای نام state، پیش‌فرض `data` در `zen-fetch`) | `<div zen-fetch="/api/users" zen-state="users">…</div>` |
| `zen-animate` | انیمیشن با Web Animations API | `<div zen-animate="fade-in">…</div>` |
| `<zen-date-picker>` | انتخاب‌گر تاریخ (دایرکتیو تنبل؛ پیاده‌سازی در `@zenith/ui`) | `<zen-date-picker></zen-date-picker>` |
| `<zen-router>` | outlet مسیریابی با فرزندان `<zen-route>` و prefetch لینک‌های `zen-link` | `<zen-router><zen-route path="/" …></zen-route></zen-router>` |
| `<zen-suspense>` | مدیریت حالت انتظار زیردرخت (بازصادرات `@zenith/suspense`) | `<zen-suspense>…</zen-suspense>` |

> typeهای TypeScript همهٔ attributeها در `ZenithAttributes` / `ZenBindAttribute` / `AllZenithAttributes` صادر شده‌اند تا در پروژه‌های TS به‌راحتی قابل استفاده باشند.

## دایرکتیوهای تنبل (#88)

`zen-virtual` و تگ `<zen-date-picker>` در ورودی eager نیستند و فقط با اولین مشاهده لود می‌شوند (single-flight). وضعیت روی عنصر:

- هنگام لود: `data-zen-lazy="loading"`
- پس از bind موفق: `data-zen-lazy-bound="<name>"` (محافظ hydration/double-bind)
- خطای لود/پردازش: `data-zen-lazy="error"` (walk متوقف نمی‌شود و throw نمی‌کند)
- حذف یا dispose پیش از اتمام لود: `data-zen-lazy="cancelled"`

```ts test
import { registerLazyDirective, preloadLazyDirectives, lazyDirectiveManifest } from '@zenith/runtime';
import { processFlag } from '@zenith/feature-flags';

const unregister = registerLazyDirective({
  name: 'zen-flag',
  match: { attribute: 'zen-flag' },
  load: () => import('@zenith/feature-flags'),
  processExport: 'processFlag',
  chunk: 'zen-flag',
});

export const manifest = lazyDirectiveManifest();
export const preload = preloadLazyDirectives();
export const processor = processFlag;
unregister();
```

| نماد | امضا | توضیح |
|---|---|---|
| `registerLazyDirective(spec)` | `(spec: LazyDirectiveSpec) => Cleanup` | ثبت دایرکتیو تنبل؛ `spec` شامل `name`، `match` (`{ attribute?, tag? }`)، `load` (`() => Promise<Record<string, unknown>>`)، `chunk?` و `processExport?` است. Cleanup فقط ثبت خودش را حذف می‌کند |
| `unregisterLazyDirective(name)` / `listLazyDirectives()` | `(name: string) => boolean` / `() => LazyDirectiveSpec[]` | حذف/فهرست رجیستری |
| `ensureLazyProcessor(name)` / `getLoadedProcessor(name)` | async load / ماژول کش‌شده یا `undefined` | لود صریح یا خواندن ماژول لودشده |
| `preloadLazyDirectives()` / `lazyDirectiveManifest()` | `() => Promise<void>` / `() => LazyDirectiveManifestEntry[]` | پیش‌لود برای SSR تا walker همگام bind کند؛ manifest شامل `{ name, attribute?, tag?, chunk? }` |
| `processLazyDirective` / `isLazyBound(el, name)` | پردازش/بررسی bind بودن | موردنیاز کاربران پیشرفته |

## Hydration

| نماد | توضیح |
|---|---|
| `createHydrator(root, state)` | ساخت `Hydrator` شامل `root`، `state`، `context()`، `hydrateAll()` (برگرداندن `DisposeFn` که effectهای ساخته‌شده را dispose می‌کند) و `dispose()` |
| `hasHydrationMarkers(root)` / `countHydrationMarkers(root)` | بررسی وجود/شمارش نشانگرهای hydration |
| `hydrateText` / `hydrateHtml` / `hydrateIf` / `hydrateModel` / `hydrateBind` و … | پیاده‌سازی‌های ریز hydration در `@zenith/runtime/internal` |

```ts test
import { createHydrator, hasHydrationMarkers } from '@zenith/runtime';

const root = document.createElement('div');
export const hydrator = createHydrator(root, {});
export const hasMarkers = hasHydrationMarkers(root);
export const dispose = hydrator.hydrateAll();
dispose();
hydrator.dispose();
```

## دایرکتیوهای سفارشی (تگ‌های `<zen-*>`)

```ts test
import { registerCustomDirective } from '@zenith/runtime';

export const unregister = registerCustomDirective('zen-resource-view', {
  attributeName: 'config',
  handler: (el, configAttr) => {
    el.setAttribute('data-config', configAttr ?? '');
    return () => el.removeAttribute('data-config');
  },
});
unregister();
```

| نماد | توضیح |
|---|---|
| `registerCustomDirective(tagName, options)` | ثبت handler برای تگ سفارشی با `{ handler, attributeName? }` (`attributeName` پیش‌فرض `'config'`). امضای قدیمی `registerCustomDirective(tagName, handler, attributeName?)` منسوخ است (`ZEN-DEPR-086`). `handler` چهار آرگومان می‌گیرد: `(el, configAttr, context, state)` و باید `() => void` برگرداند |
| `unregisterCustomDirective(tagName)` / `clearCustomDirectives()` | حذف یک/همه |
| `getCustomDirective(tagName)` / `hasCustomDirective(tagName)` / `listCustomDirectives()` | خواندن فهرست |
| `listCustomDirectives()` | نام تگ‌های ثبت‌شده |

اگر handler مالک زیردرخت باشد، walker فرزندان آن را walk نمی‌کند و خودش مسئول پردازش فرزندان است.

## Walker و Parity

- `walkAndBind(root, state)` نسخهٔ سبک‌وزن بایندینگ (بدون event delegation و reset registry) که تابع teardown برمی‌گرداند؛ برای `zen-for` کامپایل‌شده در vite-plugin.
- `reportParityDivergence` / `assertParity` / `setStrictParity` / `isStrictParityEnabled` / `clearParityWarnings` برای هشدار تفاوت رفتار runtime با خروجی compiler (گزینهٔ `strictParity`).
- `createApp`، `defaultApp`، `resetDefaultAppForTesting`، `defineDirective`، `definePlugin`، `onMount`، `onUnmount`، `onUpdate`، `provide`، `inject`، `createInjectionKey`، `useApp`، `assertCompatible`، `hydrate`، `startFromSSR`، `useId` از `@zenith/runtime-core` بازصادرات شده‌اند (همراه `appOptions`/`APP_OPTIONS_DEFAULTS`/`appOptionsSchema`/`resolveAppOptions`).
- `getPlugin` / `hasPlugin` / `listPlugins` برای خواندن رجیستری پلاگین‌ها.

## Analytics در Runtime

`createAnalytics`، `consoleProvider`، `beaconProvider`، `gtagProvider`، `plausibleProvider` (و typeهای `AnalyticsEvent`، `AnalyticsProvider`، `AnalyticsOptions`، `AnalyticsInstance`) از `./directives/track` بازصادرات می‌شوند؛ `configureAnalytics` و `setAnalyticsConsent` نیز برای پشتیبانی legacy موجودند. **خطای provider** (throw همگام یا Promise رد‌شده) ایزوله است: سایر providerها رویداد را دریافت می‌کنند و `@zenith/logger` خطای `ZEN-1901` را گزارش می‌دهد؛ props رویداد، نام provider، شناسه‌ها و exception خام عمداً در گزارش حذف می‌شوند. رد شدن دیرهنگام پس از `dispose()` هم مدیریت می‌شود (کار شروع‌شده داخل provider ثالث قابل لغو نیست). رفتار consent/DNT تغییر نکرده است. پکیج مستقل `@zenith/analytics` نیز برای مصرف مستقیم وجود دارد؛ API بالا مسیر سازگاری runtime است.

## خطاها و اعتبارسنجی

| کد | معنی |
|---|---|
| `ZEN-104` | `Zen.start` بدون root فراخوانی شده (`ErrorCode.RUNTIME_ZEN_IF_NO_PARENT`) |
| `ZEN-1001` | نوع/مقدار نامعتبر در گزینه‌های `Zen.start` (مثلاً `devtools` غیر بولی یا `delegationRoot` بدون `nodeType` معتبر) |
| `ZEN-1002` | کلید ناشناخته در `ZenStartOptions` |
| `ZEN-1004` | نقض محدودیت مقدار در schema |
| `ZEN-1003` | JSON خراب در attributeهای config (مثل `parseConfigAttr`) |
| `ZEN-1901` | خطای provider تحلیلی (ایزوله‌شده؛ در `@zenith/logger` گزارش می‌شود) |
| `ZEN-DEPR-086` | امضای قدیمی `registerCustomDirective(tagName, handler, attributeName?)` |

## امنیت

- `zen-html` محتوا را با `sanitizeHTML` پاک‌سازی می‌کند؛ `sanitizeHTMLWithOptions` و `sanitizeHTMLTrusted` برای کنترل بیشتر صادر شده‌اند.
- `zen-html-trusted` sanitizer ندارد و فقط برای محتوای مطمئن/ایستا است (در حالت dev هشدار می‌دهد).
- `zen-action`/event delegation فقط اکشن‌های ثبت‌شده در رجیستری را اجرا می‌کند؛ آن‌ها را با `Zen.action` یا `registerAction` ثبت کنید.
- `devtools: false` در production توصیه می‌شود تا `window.__ZENITH__` نصب نشود.

## محدودیت‌ها و نکات

- `start` همگام است و روی root قبلی بدون `stop` ابتدا teardown قبلی اجرا می‌شود؛ برای HMR، تابع جهانی `__ZENITH_RELOAD__` از سوی vite-plugin فراخوانی می‌شود و `Zen.stop` + `Zen.start` را انجام می‌دهد.
- `zen-persist` بدون `zen-model` روی همان عنصر یا با attribute نامعتبر no-op است و هشدار می‌دهد.
- `zen-date-picker` در runtime تداخل `i18n` ندارد و از `@zenith/jalali` (L0) استفاده می‌کند؛ گزینه‌های کامل آن در `@zenith/ui` مستند شده است.
- `processTrack`/`zen-track` legacy و منسوخ‌اند؛ برای کد جدید `@zenith/analytics` را ترجیح دهید.
- تست‌های پکیج در `packages/runtime/test/*.test.ts` (jsdom) و root vitest اجرا می‌شوند؛ در Node بدون DOM، `Zen.start` نباید فراخوانی شود.

## مستندات مرتبط

- [README ریشه](../../README.md)
- [ARCHITECTURE-LAYERS](../../docs/ARCHITECTURE-LAYERS.md)
- [`@zenith/runtime-core`](../runtime-core/README.md)
- [`@zenith/state`](../state/README.md) · [`@zenith/events`](../events/README.md) · [`@zenith/actions`](../actions/README.md)
- [`@zenith/ui`](../ui/README.md) (date-picker و کنترلرها) · [`@zenith/analytics`](../analytics/README.md)
- [`docs/COOKBOOK.md`](../../docs/COOKBOOK.md)

## مجوز

MIT
