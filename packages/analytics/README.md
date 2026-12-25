# @zenith/analytics

تحلیل‌های کاربری **Consent-first** — تا زمانی که رضایت لازم داده نشده یا Do-Not-Track فعال است، هیچ رویدادی ذخیره، صف یا ارسال نمی‌شود. روی SSR هیچ dispatch، صف یا تخصیص session رخ نمی‌دهد.

## ویژگی‌ها

- **Consent-first**: بدون رضایت (یا هنگام DNT) رویدادها دور ریخته می‌شوند و برای ارسال بعدی نگه داشته نمی‌شوند؛ لغو رضایت بلافاصله صف، session و تایمر batching را پاک می‌کند.
- **بدون ردیابی ضمنی**: session با CSPRNG ساخته می‌شود، ذخیره نمی‌شود و پیش از رضایت ایجاد نمی‌شود.
- **محدود و امن**: سقف صف (`maxQueueSize`) و ارسال‌های معوق (`maxInFlight`)، پاک‌سازی کلیدهای حساس (`token`, `password`, `authorization`, `secret`, `cookie`)، کپی JSON-safe و محدود از عمق/طول/اندازه.
- **Provider-agnostic**: providerهای آمادهٔ `console`، `beacon`، `gtag` و `plausible` + امکان provider سفارشی.
- **خطای provider مهار می‌شود**: خطای provider از مسیر `@zenith/logger` به‌صورت `ZEN-1901` گزارش می‌شود و `track()` را نمی‌شکند.
- **قابل تست قطعی**: `now`، `random` و `sessionIdFactory` تزریق‌پذیرند.

## نصب و ورود

```bash
npm install @zenith/analytics
```

```ts
import {
  createAnalytics,
  doNotTrack,
  DEFAULTS,
  analyticsOptionsSchema,
  validateAnalyticsOptions,
  consoleProvider,
  beaconProvider,
  gtagProvider,
  plausibleProvider,
  bindTrack,
  analyticsPlugin,
  type Analytics,
  type AnalyticsInstance,
  type AnalyticsEvent,
  type AnalyticsProvider,
  type AnalyticsOptions,
  type TrackBindingOptions,
  type AnalyticsAppHost,
  type AnalyticsPluginOptions,
} from '@zenith/analytics';
```

## شروع سریع

```ts test
import {
  createAnalytics,
  doNotTrack,
  DEFAULTS,
  validateAnalyticsOptions,
  consoleProvider,
  beaconProvider,
  gtagProvider,
  plausibleProvider,
  bindTrack,
  analyticsPlugin,
  type Analytics,
  type AnalyticsEvent,
  type AnalyticsPluginOptions,
  type AnalyticsAppHost,
} from '@zenith/analytics';

const events: AnalyticsEvent[] = [];
const analytics: Analytics = createAnalytics({
  providers: [
    consoleProvider((event) => { events.push(event); }),
    beaconProvider({ url: '/analytics', sendBeacon: (_url, _data) => true }),
    gtagProvider({ id: 'G-XXXX' }),
    plausibleProvider({ domain: 'example.com' }),
  ],
  consent: { required: true, default: false },
  respectDNT: true,
  autoPageViews: true,
  sampleRate: 1,
  batch: { size: 10, interval: 5000 },
  redact: ['token', 'password', 'authorization', 'secret', 'cookie'],
  sessionTimeout: 1_800_000,
  maxQueueSize: 100,
  maxInFlight: 100,
});

// فقط بعد از جریان رضایت اپ:
analytics.setConsent(true);
analytics.track('purchase', { total: 25, token: 'secret-value' });
analytics.page('/checkout');
analytics.identify('user-1', { plan: 'pro' });
const consented: boolean = analytics.hasConsent();
await analytics.flush();
const removeProvider = analytics.use(consoleProvider());
removeProvider();
analytics.dispose();

// اتصال دایرکتیو به یک عنصر:
const el = document.createElement('button');
el.setAttribute('zen-track-label', 'signup');
const release = bindTrack(el, {
  analytics,
  expression: 'signup',
  context: {},
  onDispose: (reason) => { void reason; },
});
release();

// پلاگین App (هر install موتور، رضایت و بایندینگ مستقل خودش را دارد):
const pluginOptions: AnalyticsPluginOptions = {
  providers: [beaconProvider({ url: '/analytics' })],
  router: {
    afterEach: (callback) => {
      void callback;
      return () => undefined;
    },
  },
};
const plugin = analyticsPlugin(pluginOptions);
const host: AnalyticsAppHost = {
  provide: () => undefined,
  directive: () => () => undefined,
};
const cleanup = plugin.install(host);
cleanup();

export const summary = {
  events,
  consented,
  dnt: doNotTrack(),
  defaults: DEFAULTS,
  valid: validateAnalyticsOptions({ sampleRate: 0.5 }),
};
```

## گزینه‌ها (`AnalyticsOptions`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `providers` | `readonly AnalyticsProvider[]` | `[]` | providerهای ارسال رویداد (`{ name, send(event) }`) |
| `consent` | `{ required?: boolean; default?: boolean }` | `{ required: true, default: false }` | رضایت اجباری و مقدار اولیه |
| `respectDNT` | `boolean` | `true` | نادیده‌گرفتن رویدادها وقتی Do-Not-Track فعال است |
| `autoPageViews` | `boolean` | `true` | صفحه‌های خودکار با `router.afterEach` (در پلاگین) |
| `sampleRate` | `number` (۰ تا ۱) | `1` | نرخ نمونه‌گیری رویدادها |
| `batch` | `{ size?: number; interval?: number }` | `{ size: 10, interval: 5000 }` | اندازهٔ دسته و فاصلهٔ flush (ms) |
| `redact` | `readonly string[]` | `['token', 'password', 'authorization', 'secret', 'cookie']` | کلیدهایی که مقدارشان (case-insensitive) در props پاک‌سازی می‌شود |
| `sessionTimeout` | `number` (ms) | `1_800_000` | انقضای session (۳۰ دقیقه) |
| `maxQueueSize` | `number` (int > 0) | `100` | سقف رویدادهای صف؛ رویداد اضافه دور ریخته می‌شود |
| `maxInFlight` | `number` (int > 0) | `100` | سقف ارسال‌های حل‌نشدهٔ provider |
| `now` | `() => number` | `Date.now` | ساعت تزریقی (برای تست قطعی) |
| `random` | `() => number` | `Math.random` | منبع تصادفی نمونه‌گیری (نه session ID) |
| `sessionIdFactory` | `() => string` | CSPRNG-backed | سازندهٔ شناسهٔ session (فقط برای تست قطعی) |

`DEFAULTS` همان مقادیر پیش‌فرض بالا به‌صورت فریزشده است. `analyticsOptionsSchema` یک `Schema<AnalyticsOptions>` از `@zenith/schema` و `validateAnalyticsOptions(value)` یک type-guard است؛ ورودی نامعتبر در `createAnalytics` با `ZEN-1001` رد می‌شود.

## API

### `createAnalytics(options?) => Analytics`

| عضو | امضا | توضیح |
|---|---|---|
| `track` | `(name: string, props?: Record<string, unknown>) => void` | ثبت رویداد؛ بدون رضایت/DNT یا پس از dispose دور ریخته می‌شود |
| `page` | `(path?: string, props?: Record<string, unknown>) => void` | ثبت رویداد `page` |
| `identify` | `(id: string, traits?: Record<string, unknown>) => void` | شناسایی کاربر (رویداد `identify`) |
| `setConsent` | `(granted: boolean) => void` | اعطا/لغو رضایت؛ لغو صف، session و تایمر را فوراً پاک می‌کند |
| `hasConsent` | `() => boolean` | وضعیت فعلی رضایت |
| `flush` | `() => Promise<void>` | ارسال فوری رویدادهای صف‌شده |
| `use` | `(provider: AnalyticsProvider) => Cleanup` | افزودن provider؛ Cleanup آن را حذف می‌کند |
| `dispose` | `() => void` | آزادسازی موتور (idempotent) |

`AnalyticsInstance` نام مستعار منسوخ `Analytics` است.

### `AnalyticsEvent`

```ts
interface AnalyticsEvent {
  readonly type: 'track' | 'page' | 'identify';
  readonly name: string;
  readonly props?: Readonly<Record<string, unknown>>;
  readonly timestamp: number;
  readonly sessionId?: string;
}
```

### Providerها

| تابع | امضا | توضیح |
|---|---|---|
| `consoleProvider` | `(sink?: (event: AnalyticsEvent) => void) => AnalyticsProvider` | پیش‌فرض از `logger.info` استفاده می‌کند |
| `beaconProvider` | `({ url, sendBeacon? }) => AnalyticsProvider` | `navigator.sendBeacon`؛ نبود آن `ZEN-1901` می‌دهد |
| `gtagProvider` | `({ id }) => AnalyticsProvider` | فراخوانی `globalThis.gtag`؛ نبود آن `ZEN-1901` |
| `plausibleProvider` | `({ domain }) => AnalyticsProvider` | فراخوانی `globalThis.plausible`؛ نبود آن `ZEN-1901` |

provider سفارشی فقط کافی است `{ name: string; send(event): void | Promise<void> }` داشته باشد.

### دایرکتیو `zen-track`

```ts
bindTrack(el: HTMLElement, options: TrackBindingOptions): Cleanup
```

`TrackBindingOptions`: `analytics` (شیئی با `track`)، `context?`، `expression?` (نام رویداد؛ در نبودش از `zen-track` خوانده می‌شود)، `onDispose?(reason?: 'manual' | 'once' | 'removed')`.

| attribute | توضیح |
|---|---|
| `zen-track` | نام رویداد یا شکل `event:name` (مثلاً `click:signup`) |
| `zen-track-on` | تریگر: `click` (پیش‌فرض)، `submit`، `change`، `visible` |
| `zen-track-props` | expression برای شیء props |
| `zen-track-label` / `data-label` | افزودن `label` به props (روی prop هم‌نام اولویت دارد) |
| `zen-track-once` | فقط یک بار اجرا (مگر مقدار `false`/`0`) |
| `zen-track-debounce` | debounce میلی‌ثانیه‌ای (نامعتبر ⇒ `ZEN-1001`) |

در حالت SSR (`__zenithSSR__`) یا نبود `window`، `bindTrack` بدون کار Cleanup خالی برمی‌گرداند. حذف عنصر از DOM به‌طور خودکار binding را پاک می‌کند.

### پلاگین `analyticsPlugin(options?)`

گزینه‌ها همان `AnalyticsOptions` به‌علاوهٔ `router?: { afterEach(cb: (route: string | { path: string }) => void): Cleanup }`. هنگام `install(app)`:

- موتور analytics ساخته و با کلید `'zenith:analytics'` در `app.provide` ثبت می‌شود.
- دایرکتیو `track` (`zen-track`) ثبت می‌شود.
- اگر `autoPageViews` روشن و `router` داده شده باشد، هر `afterEach` یک `analytics.page(route)` ثبت می‌کند.
- Cleanup برگشتی همهٔ بایندینگ‌ها، موتور و اشتراک router را آزاد می‌کند.

> دایرکتیو `zen-track` فقط پس از نصب `analyticsPlugin` (با `app.use(analyticsPlugin())`) در runtime walker فعال می‌شود.

## امنیت و حریم خصوصی

- بدون رضایت یا وقتی DNT فعال است، `track/page/identify` کاری انجام نمی‌دهند و داده‌ای ذخیره نمی‌شود.
- props به کپی JSON-safe و محدود تبدیل می‌شوند: getterها و `toJSON` سفارشی اجرا نمی‌شوند؛ عمق (۱۲)، طول رشته (۸۱۹۲) و اندازهٔ آرایه/کلید محدود است؛ ارجاع چرخه‌ای `[Circular/depth]` می‌شود.
- کلیدهای `redact` به‌صورت case-insensitive در همهٔ سطوح props پاک‌سازی می‌شوند. مسئولیت داده‌های انتخابی (نام رویداد، شناسهٔ کاربر) با اپلیکیشن است.
- درخواست‌های provider که قبلاً ارسال شده‌اند قابل بازپس‌گیری نیستند؛ پس از لغو رضایت ارسال جدیدی آغاز نمی‌شود.

## خطاها

| کد | معنا |
|---|---|
| `ZEN-1001` | گزینه‌های نامعتبر `AnalyticsOptions`، یا trigger/debounce نامعتبر در `zen-track` |
| `ZEN-1901` | شکست provider (مثلاً نبود `sendBeacon`/`gtag`/`plausible` یا خطای `track`) — logged، نه thrown از `track` |

## مستندات مرتبط

- [`@zenith/logger`](../logger/README.md) — مسیر گزارش `ZEN-1901`
- [`@zenith/schema`](../schema/README.md) — `analyticsOptionsSchema`
- [`@zenith/router`](../router/README.md) — `afterEach` برای page view خودکار
- [`@zenith/expressions`](../expressions/README.md) — ارزیابی `zen-track-props`
- [README ریشه](../../README.md)

## مجوز

MIT
