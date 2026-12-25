# @zenith/runtime-core

هستهٔ DOM فریم‌ورک Zenith — مدل نمونهٔ مستقل `createApp`، walker دایرکتیوها با اولویت قطعی، چرخهٔ عمر، تزریق وابستگی درختی، رجیستری‌های متعلق به App و hydration از SSR. لایهٔ L3 (SPEC §۲.۸)، ESM.

## ویژگی‌ها

- **بدون حالت سراسری:** هر `createApp(options)` یک نمونهٔ مستقل است؛ چند App هم‌زمان روی یک صفحه و در SSR قابل ساخت‌اند. `defaultApp()` فقط برای سازگاری مسیرهای قدیمی است.
- **اولویت اجرای قطعی دایرکتیوها:** `zen-for` (1000) → `zen-if`/`zen-else-if`/`zen-else` (900) → `zen-memo` (800) → `zen-ref` (700) → دایرکتیوهای عادی (500) → `zen-action` (100). تداخل ساختاری روی یک المان `ZEN-2302` و نبود `zen-key` در `zen-for` خطای `ZEN-2303` است.
- **رجیستری‌های App-owned:** `app.registries` شامل `actions`, `components`, `auth`, `permissions`, `resources`, `stores`, `serverComponents`, `directives`, `plugins`, `devtools` — هرکدام `Registry<T>` با `register` ⇒ `Cleanup`، `subscribe` و بسته‌شدن هنگام dispose اپ.
- **چرخهٔ عمر درخواستی (Scope):** `onMount`، `onUnmount`، `onUpdate` فقط داخل دامنهٔ فعال؛ خارج از آن `ZEN-2301`.
- **تزریق وابستگی:** `provide`/`inject` درختی با کلید رشته‌ای/سمبول، `createInjectionKey` و `useApp`.
- **Hydration:** `hydrate` / `startFromSSR` با خواندن `#zenith-state`، نشانگرهای `data-zen-h` و گزارش ناسازگاری `ZEN-2310`.
- **گزینه‌های schema-محور:** `appOptions` / `appOptionsSchema` / `APP_OPTIONS_DEFAULTS` / `resolveAppOptions` با اعتبارسنجی `@zenith/schema`.
- **کنترل خطا:** `errorHandler`/`warnHandler`/`logger` در `AppOptions` و گزارش خطا از hub خطا.

## نصب و ورود

```bash
npm install @zenith/runtime-core
```

```ts
import {
  createApp,
  appOptions,
  appOptionsSchema,
  APP_OPTIONS_DEFAULTS,
  resolveAppOptions,
  defaultApp,
  resetDefaultAppForTesting,
  hydrate,
  startFromSSR,
  onMount,
  onUnmount,
  onUpdate,
  provide,
  inject,
  useApp,
  createInjectionKey,
  defineDirective,
  definePlugin,
  assertCompatible,
  ZENITH_RUNTIME_CORE_VERSION,
  createRegistry,
  useId,
  createIdScope,
  type App,
  type AppOptions,
  type AppSsrOptions,
  type BindContext,
  type DirectiveDefinition,
  type HydrationMismatch,
  type HydrationResult,
  type InjectionKey,
  type Plugin,
  type PluginEntry,
  type Registry,
  type AppRegistries,
  type ResolvedAppOptions,
  type SsrContext,
} from '@zenith/runtime-core';
```

## شروع سریع

```ts test
import {
  createApp,
  appOptions,
  appOptionsSchema,
  APP_OPTIONS_DEFAULTS,
  resolveAppOptions,
  defaultApp,
  resetDefaultAppForTesting,
  hydrate,
  startFromSSR,
  onMount,
  onUnmount,
  onUpdate,
  provide,
  inject,
  useApp,
  createInjectionKey,
  defineDirective,
  definePlugin,
  assertCompatible,
  ZENITH_RUNTIME_CORE_VERSION,
  createRegistry,
  useId,
  createIdScope,
  type App,
  type AppOptions,
  type BindContext,
  type DirectiveDefinition,
  type HydrationResult,
  type InjectionKey,
  type Plugin,
  type Registry,
  type AppRegistries,
} from '@zenith/runtime-core';

const themeKey: InjectionKey<string> = createInjectionKey<string>('theme');

const demoDirective: DirectiveDefinition = defineDirective({
  name: 'zen-demo',
  priority: 500,
  bind(el, ctx: BindContext) {
    el.setAttribute('data-demo', ctx.expr);
    onMount(() => () => undefined);
    return () => { el.removeAttribute('data-demo'); };
  },
  hydrate(el, ctx) {
    void el;
    void ctx;
  },
  ssr(el, ctx) {
    el.setAttribute('data-ssr', ctx.app.id);
  },
});

const demoPlugin: Plugin<{ label: string }> = definePlugin<{ label: string }>({
  name: 'demo-plugin',
  version: '1.0.0',
  install(app, options) {
    app.provide(themeKey, options?.label ?? 'light');
    app.directive(demoDirective);
    return () => undefined;
  },
});

const options: AppOptions = {
  state: { count: 0 },
  plugins: [[demoPlugin, { label: 'dark' }]],
  devtools: true,
  strictParity: false,
  idPrefix: 'zen',
  ssr: { preloadState: true, validateHydration: false },
};
const resolved: AppOptions = resolveAppOptions(options);
const app: App = createApp(options);
const registries: Readonly<AppRegistries> = app.registries;

const releaseStore = registries.stores.register('counter', { value: 0 });
releaseStore();
app.addState({ t: (key: string) => key }, { overwrite: true });
app.action('inc', ({ state }) => { state.count = Number(state.count ?? 0) + 1; });

const title: string = useId('title');
const scope = createIdScope('item', 0);
const scopedId: string = scope.next();

const root = document.createElement('div');
const stop = app.mount(root, { count: 1 });
app.run(() => {
  provide(themeKey, 'dark');
  const theme: string | undefined = inject(themeKey, 'light');
  const current: App = useApp();
  void theme;
  void current;
});
stop();
app.unmount();
app.dispose();

const registry: Registry<number> = createRegistry<number>();
const release = registry.register('a', 1);
const names: string[] = registry.list();
const entries: Array<[string, number]> = registry.entries();
release();
registry.dispose();

assertCompatible({ '@zenith/runtime-core': ZENITH_RUNTIME_CORE_VERSION });

const hydrated: Promise<HydrationResult> = hydrate(root, options);
const ssrHydrated: Promise<HydrationResult> = startFromSSR(root, { state: { count: 0 } });
void hydrated;
void ssrHydrated;

const fallbackApp = defaultApp();
resetDefaultAppForTesting();

export const summary = {
  resolved,
  app,
  title,
  scopedId,
  names,
  entries,
  fallbackApp,
  defaults: APP_OPTIONS_DEFAULTS,
  schema: appOptionsSchema,
  ap: appOptions.DEFAULTS,
  hooks: { onMount, onUnmount, onUpdate },
};
```

## گزینه‌های App (`AppOptions`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `state` | `Record<string, unknown>` | `{}` | state اولیهٔ App؛ می‌تواند signal یا مقدار خام باشد |
| `plugins` | `PluginEntry[]` | `[]` | پلاگین‌ها یا جفت `[plugin, options]` |
| `devtools` | `boolean` | `true` | فعال‌سازی اتصال به devtools |
| `delegationRoot` | `Document \| ShadowRoot \| HTMLElement` | — | ریشهٔ رویدادها (بر اساس `nodeType` ۱/۹/۱۱) |
| `strictParity` | `boolean` | `false` | سخت‌گیری parity بین SSR و کلاینت |
| `logger` | `{ warn, error }` | logger پیش‌فرض | لاگر تزریقی |
| `errorHandler` | `(err: ZenithError) => void` | — | مدیریت خطاهای App |
| `warnHandler` | `(msg: string, ctx?) => void` | — | مدیریت هشدارها |
| `idPrefix` | `string` (حداقل ۱ کاراکتر) | `'zen'` | پیشوند `useId`/`app.nextId` |
| `ssr.preloadState` | `boolean` | `true` | خواندن `#zenith-state` در hydration |
| `ssr.validateHydration` | `boolean` | `false` | مقایسهٔ state کلاینت/سرور و نشانگرها |

`APP_OPTIONS_DEFAULTS` فریز است؛ `resolveAppOptions(opts?)` ورودی را اعتبارسنجی و پیش‌فرض‌ها را اعمال می‌کند.

## `App` (`Disposable`)

| عضو | امضا | توضیح |
|---|---|---|
| `id` | `readonly string` | شناسهٔ یکتا |
| `config` | `readonly ResolvedAppOptions` | گزینه‌های حل‌شده |
| `registries` | `Readonly<AppRegistries>` | رجیستری‌های مستقل App |
| `run` | `<T>(callback: () => T) => T` | اجرا در مرز مالکیت همگام App (پس از `await` باید صریح تکرار شود) |
| `mount` | `(root: HTMLElement, state?) => Cleanup` | نصب walker و بایندینگ‌ها؛ Cleanup پایان mount |
| `unmount` | `() => void` | حذف نصب |
| `use` | `(plugin, options?) => App` | نصب پلاگین (قابل زنجیره‌سازی) |
| `directive` | `(nameOrDef, def?) => Cleanup` | ثبت دایرکتیو با نام یا تعریف |
| `provide` | `<T>(key, value) => App` | تزریق درخت |
| `inject` | `<T>(key, defaultValue?) => T \| undefined` | خواندن تزریق |
| `addState` | `(values, { overwrite? }?) => App` | افزودن به state اپ؛ без overwrite روی کلید موجود بازنویسی نمی‌کند |
| `action` | `(name, fn) => Cleanup` | ثبت action با `{ state, event?, el?, app, args? }` |
| `nextId` | `() => string` | شناسهٔ یکتای جدید با `idPrefix` |
| `dispose` | `() => void` | آزادسازی رجیستری‌ها، پلاگین‌ها و بایندینگ‌ها (idempotent) |

`app.directive('zen-x', def)` همان `app.directive(def)` را ثبت می‌کند؛ Cleanup برگشتی ثبت را حذف می‌کند.

## دایرکتیوها و walker

### `DirectiveDefinition`

| فیلد | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `name` | `string` | — | نام دایرکتیو (مثل `'zen-text'` یا `'zen-demo'`) |
| `tag` | `string` | — | `localName` دقیق عنصر (مثلاً `zen-date-picker`)؛ attribute صریح فقط یک بار بایند می‌شود |
| `meta` | `DirectiveMeta` | — | متادیتای ابزارها (`@zenith/schema`) |
| `priority` | `number` | `500` | بالاتر زودتر اجرا می‌شود |
| `structural` | `boolean` | `false` | دایرکتیو ساختاری (فقط یکی روی هر المان) |
| `stateOutput` | `boolean` | `false` | `zen-state` را نام خروجی تفسیر می‌کند نه JSON محلی |
| `prefixMatch` | `boolean` | `false` | تطبیق پیشوندی (`zen-bind:title`, `zen-action:click.prevent`) |
| `bind(el, ctx)` | `(el, ctx: BindContext) => Cleanup \| void` | — | بایندینگ اصلی |
| `hydrate(el, ctx)` | `(el, ctx: BindContext) => Cleanup \| void` | — | مسیر hydration |
| `ssr(el, ctx)` | `(el: Element, ctx: SsrContext) => void` | — | خروجی SSR |

### `BindContext`

| عضو | توضیح |
|---|---|
| `expr` | عبارت خام attribute |
| `attrName` | نام کامل attribute (مثل `zen-bind:title`) |
| `arg?` | آرگومان بعد از `:` (مثل `title` یا `click`) |
| `modifiers` | modifierهای بعد از `.` (مثل `['prevent', 'stop']`) |
| `context` | context واکنشی شامل state و متغیرهای محلی (`$item`/`$index`) |
| `app` | نمونهٔ App مالک |
| `processChildren(node, extraCtx?)` | پیمایش فرزندان با context دلخواه (Cleanup متعلق به همان دامنه) |
| `skipChildren?()` | توقف پیمایش خودکار فرزندان برای محتوای owned (روی دایرکتیوهای دیگر همان المان اثر ندارد) |
| `disposes` | ظرف Cleanup چرخهٔ عمر المان |
| `state` | آبجکت خام state برنامه |
| `option(name)` | خواندن attribute کمکی `zen-<directive>-<option>` |
| `config(schema)` | خواندن و اعتبارسنجی JSON از `zen-<directive>-options` |
| `notifyUpdate()` | اعلان پس از به‌روزرسانی واکنشی دایرکتیو |

### دایرکتیوهای داخلی

| دایرکتیو | اولویت | رفتار |
|---|---|---|
| `zen-for` | 1000 | حلقه؛ نیازمند `zen-key` (وگرنه `ZEN-2303`) |
| `zen-if` / `zen-else-if` / `zen-else` | 900 | شرطی ساختاری |
| `zen-memo` | 800 | ذخیرهٔ وابستگی‌ها و جلوگیری از به‌روزرسانی وقتی خروجی تغییر نکرده |
| `zen-ref` | 700 | ثبت المان در signal یا `state.refs[نام]` |
| `zen-text` | 500 | `textContent` واکنشی |
| `zen-html` | 500 | `innerHTML` پاک‌سازی‌شده با `@zenith/security` |
| `zen-show` | 500 | تاگل `display` (ذخیرهٔ مقدار اصلی) |
| `zen-cloak` | 500 | حذف attribute `zen-cloak` |
| `zen-bind` | 500 | بایند attribute با `:` یا شیء attributeها |
| `zen-model` | 500 | two-way با `input`/`change`، checkbox، `zen-model-lazy`/`-trim`/`-number` |
| `zen-action` | 100 | رویداد `click` (پیش‌فرض) یا `:<event>` با `.prevent`/`.stop`/`.self`/`.once`؛ مقدار: نام action یا expression با `$event` |

## Scope، تزریق و identity

| نماد | امضا | توضیح |
|---|---|---|
| `onMount` | `(fn: () => void \| Cleanup) => void` | ثبت پس از mount (خارج از دامنه ⇒ `ZEN-2301`) |
| `onUnmount` | `(fn: () => void) => void` | ثبت هنگام unmount |
| `onUpdate` | `(fn: () => void) => void` | ثبت پس از هر به‌روزرسانی |
| `createInjectionKey` | `<T>(description?) => InjectionKey<T>` | سمبول تایپ‌شده |
| `provide` | `<T>(key: string \| symbol, value: T) => void` | تزریق در scope فعلی |
| `inject` | `<T>(key, defaultValue?) => T \| undefined` | خواندن از نزدیک‌ترین scope |
| `useApp` | `() => App` | App جاری scope |
| `defineDirective` | `(def: DirectiveDefinition) => DirectiveDefinition` | هویت‌بخشی/اعتبارسنجی تعریف |
| `definePlugin` | `<O>(plugin: Plugin<O>) => Plugin<O>` | هویت‌بخشی پلاگین |
| `assertCompatible` | `(versions?: Record<string, string>) => void` | بررسی lockstep نسخه‌ها (در نبود آرگومان همهٔ پکیج‌های lockstep)؛ ناسازگاری ⇒ `ZEN-2320` |
| `ZENITH_RUNTIME_CORE_VERSION` | `string` | نسخهٔ هسته |
| `createIdScope` | `(prefix = 'zen-id', seed = 0) => AppIdScope` | `next(prefix?)` و `count` پایدار در SSR/hydration |
| `useId` | `(prefix = 'zen-id') => string` | شناسه از scope فعلی یا scope سراسری fallback |

### `Registry<T>`

```ts
interface Registry<T> extends Disposable {
  register(name: string, value: T): Cleanup;
  get(name: string): T | undefined;
  has(name: string): boolean;
  list(): string[];
  entries(): Array<[string, T]>;
  unregister(name: string): boolean;
  subscribe(listener: (name: string | null) => void): Cleanup;
}
```

- Cleanup به همان ثبت مشخص گره خورده است حتی اگر همان آبجکت دوباره ثبت شده باشد.
- `list()` و `entries()` کپی برمی‌گردانند.
- `subscribe` فقط نام‌های تغییرکرده یا `null` (dispose نهایی) را می‌بیند، نه payload مقدار را.
- رجیستری‌ها مقدارها را به‌صورت خودکار destroy نمی‌کنند؛ مالکیت پاک‌سازی با factory/پلاگین سازنده است.
- هنگام dispose اپ همهٔ رجیستری‌ها بسته می‌شوند.

## Hydration

```ts
hydrate(root: HTMLElement, init: Record<string, unknown> | AppOptions = {}): Promise<HydrationResult>
startFromSSR // نام مستعار hydrate
```

| عضو `HydrationResult` | نوع | توضیح |
|---|---|---|
| `app` | `App` | نمونهٔ ساخته‌شده |
| `cleanup` | `Cleanup` | Dispose کامل App (و signalهای ساخته‌شده در hydration) |
| `hydrated` | `boolean` | آیا hydration موفق بود |
| `mismatches` | `HydrationMismatch[]` | `{ path, expected, actual }` |

- با `ssr.preloadState`، محتوای `#zenith-state` خوانده می‌شود (کلیدهای `__proto__`/`constructor`/`prototype` حذف می‌شوند) و در signalهای موجود یا تازه `set` می‌شود.
- با `ssr.validateHydration`، اختلاف state و متن المان‌های دارای `data-zen-h` + `zen-text` در `mismatches` جمع می‌شود.
- وجود mismatch ⇒ `ZEN-2310`: به `warnHandler`/logger (در dev) و در صورت وجود به `errorHandler` گزارش می‌شود؛ mount انجام می‌شود.
- اگر `init` شبیه گزینه‌های App نباشد، به‌عنوان `state` خام با `preloadState: true` و `validateHydration: true` تفسیر می‌شود.

## خطاها

| کد | معنا |
|---|---|
| `ZEN-2301` | فراخوانی `onMount`/`onUnmount`/`onUpdate`/`provide`/`inject`/`useApp` خارج از دامنهٔ فعال |
| `ZEN-2302` | تداخل دایرکتیوهای ساختاری روی یک المان |
| `ZEN-2303` | نبود `zen-key` در `zen-for` یا عبارت نامعتبر آن |
| `ZEN-2310` | ناسازگاری hydration (فقط گزارش، نه توقف mount) |
| `ZEN-2320` | ناسازگاری نسخه‌های lockstep (`assertCompatible`) |
| `ZEN-1001` | JSON نامعتبر `#zenith-state` در hydration |

## مستندات مرتبط

- [`@zenith/runtime`](../runtime/README.md) — barrel راحتی با presetها
- [`@zenith/state`](../state/README.md) — signal/effect/scope
- [`@zenith/expressions`](../expressions/README.md) — ارزیابی `zen-text` و `zen-bind`
- [`@zenith/security`](../security/README.md) — `sanitizeHTMLInDocument` در `zen-html`
- [`@zenith/ssr`](../ssr/README.md) — نشانگرهای `data-zen-h` و `#zenith-state`
- [`@zenith/schema`](../schema/README.md) — `appOptionsSchema`
- [README ریشه](../../README.md)

## مجوز

MIT
