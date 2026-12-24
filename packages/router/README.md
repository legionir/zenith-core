# @zenith/router

مسیریاب SPA زنیت — تطبیق الگوهای `:param` و wildcard `**`، Signal مسیر با جداسازی درخواست‌ها در SSR (`AsyncLocalStorage`)، ناوبری با History API (`pushState`/`replaceState`)، guardهای سراسری `beforeEach`/`afterEach`، رفتار اسکرول، `View Transition` اختیاری، پردازشگرهای `<zen-router>`/`<zen-route>`/`zen-link` با کش LRU (@zenith/cache)، prefetch روی hover، اعلان دسترس‌پذیر مسیر با `aria-current="page"` و همگام‌سازی عنوان با `@zenith/head`. خروجی‌ها: `.`، `./node` و `./package.json`. وابستگی‌ها: `@zenith/cache`، `@zenith/errors`، `@zenith/logger`، `@zenith/a11y`، `@zenith/head`.

## ویژگی‌ها

- **تطبیق خالص:** `matchRoute` با نرمال‌سازی `//` و اسلش انتهایی، تعداد بخش‌های برابر، `:param` با `decodeURIComponent` و `**` برای همهٔ مسیرها؛ `findMatchingRoute` اولین تطابق.
- **Signal مسیر context-aware:** `routeSignal` یک facade از Signal واقعی است؛ در مرورگر روی singleton و در SSR داخل `runWithRoute` روی Signal همان درخواست کار می‌کند.
- **ناوبری:** guardها به ترتیب ثبت؛ `false` ⇒ توقف، رشتهٔ متفاوت ⇒ redirect با `replace: true`، `Promise` پشتیبانی می‌شود؛ ناوبری فقط-hash بدون رندر مجدد؛ `replace`؛ `transition` با احترام به reduced-motion.
- **caching/prefetch:** کش مسیرها با `createCache` (`maxSize: 50`، `ttl: 'never'`) و stale time پنج‌دقیقه‌ای؛ نمایش فوری کش و بازخوانی پس‌زمینه؛ prefetch روی `mouseover` لینک‌ها با dedupe.
- **ناوبری ایمن هنگام تغییر سریع:** `AbortController` درخواست قبلی را لغو می‌کند و `loadId` مانع رندر پاسخ قدیمی می‌شود.
- **دسترس‌پذیری:** `installRouteAnnouncer` (live region + `syncActiveRouteLinks` + `head`) و facade سازگاری `announceRouteChange`.
- **پاک‌سازی:** `cleanupRouter()` همهٔ listenerها، guardها، cache و cleanupهای ثبت‌شده را آزاد می‌کند؛ `registerRouterCleanup` قلاب‌های ماژول‌های دیگر را جمع می‌کند.
- **SSR:** `runWithRoute`/`runWithRouteSync` با context اختصاصی برای هر درخواست؛ در نبود ALS خطای `ZEN-303` می‌دهد و هرگز به signal سراسری مرورگر fallback نمی‌کند.

## نصب و ورود

```bash
npm install @zenith/router
```

```ts
import {
  routeSignal, matchRoute, findMatchingRoute,
  navigate, setRouteParams, installPopstateListener,
  cleanupRouter, registerRouterCleanup,
  beforeEach, afterEach, setScrollBehavior,
  installRouteAnnouncer, defineRoutes, useRoute,
  announceRouteChange, syncActiveRouteLinks,
  processRouter, prefetchRoute, clearRouteCache,
  runWithRoute, runWithRouteSync,
  DEFAULTS,
  type RouteState, type NavigationGuard, type NavigationAfterHook,
  type ScrollPosition, type ScrollBehaviorFn,
  type RouterRouteAnnouncerOptions, type RouteAnnouncerOptions,
  type NavigateOptions, type Route, type RouteContext,
} from '@zenith/router';
```

زیرمسیر `@zenith/router/node` نصب صریح native ALS را انجام می‌دهد و فقط `runWithRoute` و `runWithRouteSync` را export می‌کند (برای Nodeهای قدیمی‌تر که `process.getBuiltinModule` ندارند، پیش از نخستین scope همگام import کنید).

## شروع سریع

```ts test
import {
  routeSignal,
  matchRoute,
  findMatchingRoute,
  navigate,
  setRouteParams,
  installPopstateListener,
  cleanupRouter,
  registerRouterCleanup,
  beforeEach,
  afterEach,
  setScrollBehavior,
  installRouteAnnouncer,
  defineRoutes,
  useRoute,
  announceRouteChange,
  syncActiveRouteLinks,
  processRouter,
  prefetchRoute,
  clearRouteCache,
  runWithRoute,
  runWithRouteSync,
  DEFAULTS,
  type RouteState,
  type NavigationGuard,
  type NavigationAfterHook,
  type ScrollPosition,
  type ScrollBehaviorFn,
  type RouterRouteAnnouncerOptions,
  type RouteAnnouncerOptions,
  type NavigateOptions,
  type Route,
  type RouteContext,
} from '@zenith/router';

// ── تطبیق خالص ──
const productParams: Record<string, string> | null = matchRoute('/products/:id', '/products/101');
const wildcard: Record<string, string> | null = matchRoute('**', '/anything/here');
const root: Record<string, string> | null = matchRoute('/', '/');
const noMatch: Record<string, string> | null = matchRoute('/', '/about');
const decoded: Record<string, string> | null = matchRoute('/tag/:name', '/tag/%D8%B3%D9%84%D8%A7%D9%85');
const encoded: string | undefined = productParams?.id;

const routes: Route[] = defineRoutes([
  {
    path: '/',
    component: './pages/home.html',
    meta: { title: 'خانه' },
  },
  {
    path: '/products/:id',
    component: () => Promise.resolve('./pages/product.html'),
    lazy: true,
    prefetch: true,
    guard: (params) => params.id !== '0',
    meta: { title: 'محصول' },
    children: [{ path: '/products/:id/reviews', component: './pages/reviews.html' }],
  },
  { path: '**', component: './pages/404.html' },
]);

const matched = findMatchingRoute(routes, '/products/42');
const matchedPath: string | undefined = matched?.route.path;
const matchedParams: Record<string, string> | undefined = matched?.params;
const noFound = findMatchingRoute(routes, '/missing/deep');

// ── Signal و context ──
const currentState: RouteState = routeSignal.get();
const currentPath: string = currentState.path;
const currentParams: Record<string, string> = currentState.params;
routeSignal.set({ path: '/products/42', params: {} });
setRouteParams({ id: '42' });
const ctx: RouteContext = useRoute();
const ctxQuery: Record<string, string> = ctx.query;
const stopWatch = routeSignal.update((s) => s);
void stopWatch;
const peeked: RouteState = routeSignal.peek();

// ── ناوبری و guardها ──
const authGuard: NavigationGuard = async (to, from) => {
  void from;
  if (to.startsWith('/admin')) return '/login';
  return true;
};
const removeAuthGuard = beforeEach(authGuard);
const removeLogGuard = beforeEach((to, from) => {
  void to;
  void from;
  return true;
});

const afterHook: NavigationAfterHook = async (to, from) => {
  void to;
  void from;
};
const removeAfter = afterEach(afterHook);

const behavior = ((to: string, options: { from: string; savedPosition: ScrollPosition | null }) => {
  void to;
  void options.from;
  if (options.savedPosition) return options.savedPosition;
  return { el: '#main', behavior: 'smooth' as ScrollBehavior };
}) as ScrollBehaviorFn;
const removeScroll = setScrollBehavior(behavior);

const navOptions: NavigateOptions = { replace: true, transition: true };
const navigation: Promise<void> = navigate('/products/42?tab=reviews', navOptions);
const nav2: Promise<void> = navigate('/products/42#details');

// ── پردازشگر DOM (در زمان اجرا el یک HTMLElement واقعی است) ──
const el = document.createElement('div');
const childDisposes: (() => void)[] = [];
const cleanupOutlet = processRouter(
  el,
  (child: HTMLElement, disposes: (() => void)[]) => {
    void child;
    disposes.push(() => {});
  },
  childDisposes,
);
prefetchRoute('/pages/home.html');
clearRouteCache();
cleanupOutlet();
cleanupOutlet(); // idempotent

// ── اعلان مسیر و لینک فعال ──
const announcerOptions: RouterRouteAnnouncerOptions = {
  mainSelector: '#main',
  focusMain: true,
  title: (to) => `صفحهٔ ${to}`,
  message: (title) => `به ${title} رفتید`,
  titleTemplate: '%s | Zenith',
  politeness: 'polite',
  clearAfter: 4000,
};
const legacyOptions: RouteAnnouncerOptions = announcerOptions;
const disposeAnnouncer = installRouteAnnouncer(legacyOptions);
const announced: HTMLElement | null = announceRouteChange('محصول');
syncActiveRouteLinks('/products/42');
disposeAnnouncer();

// ── popstate/cleanup ──
installPopstateListener();
const unregister = registerRouterCleanup(() => {});
unregister();
cleanupRouter();

// ── SSR route scopes ──
const ssrResult: Promise<string> = runWithRoute('/products/42', async () => {
  const p: string = routeSignal.get().path;
  setRouteParams({ id: '42' });
  await navigate('/products/42?ref=ssr');
  return p;
});
const syncResult: string = runWithRouteSync('/about', () => routeSignal.get().path);

// ── DEFAULTS ──
const defaults: Readonly<{ mode: 'hash'; replace: boolean }> = DEFAULTS;

removeAuthGuard();
removeLogGuard();
removeAfter();
removeScroll();

export const summary = {
  productParams,
  wildcard,
  root,
  noMatch,
  decoded,
  encoded,
  matchedPath,
  matchedParams,
  noFound,
  currentPath,
  currentParams,
  ctxQuery,
  peeked,
  navigation,
  nav2,
  childDisposes,
  announced,
  ssrResult,
  syncResult,
  defaults,
};
```

### مثال HTML

```html
<zen-router>
  <zen-route path="/" src="/pages/home.html"></zen-route>
  <zen-route path="/products/:id" src="/pages/product.html"></zen-route>
  <zen-route path="**" src="/pages/404.html"></zen-route>
</zen-router>

<nav>
  <a zen-link="/" href="/">خانه</a>
  <a zen-link="/products/101">محصول ۱۰۱</a>
</nav>

<p zen-text="$route.params.id"></p>
<p zen-text="$route.path"></p>
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `routeSignal` | `Signal<RouteState>` | facade از Signal واقعی؛ در زمان فراخوانی context فعال (ALS یا singleton مرورگر) را resolve می‌کند |
| `matchRoute` | `(pattern: string, path: string) => Record<string, string> \| null` | تطبیق یک الگو؛ `**` ⇒ `{}`؛ عدم تطابق ⇒ `null` |
| `findMatchingRoute` | `<T extends { path: string }>(routes: T[], path: string) => { route: T; params } \| null` | اولین تطابق |
| `navigate` | `(path: string, options?: NavigateOptions) => Promise<void>` | ناوبری (جزئیات پایین) |
| `setRouteParams` | `(params: Record<string, string>) => void` | جایگزینی `params` در signal جاری با حفظ `path` |
| `defineRoutes` | `(routes: Route[]) => Route[]` | تعریف تایپ‌شده (هویت را برمی‌گرداند) |
| `useRoute` | `() => RouteContext` | `{ path, params, query: {} }` از signal جاری |
| `beforeEach` | `(guard: NavigationGuard) => () => void` | ثبت guard؛ Cleanup idempotent |
| `afterEach` | `(hook: NavigationAfterHook) => () => void` | ثبت هوک پس از ناوبری؛ Cleanup idempotent |
| `setScrollBehavior` | `(fn: ScrollBehaviorFn \| null) => () => void` | تنظیم رفتار اسکرول؛ Cleanup فقط اگر همان تابع باشد پاک می‌کند |
| `installPopstateListener` | `() => void` | نصب listenerهای Back/Forward؛ در module load مرورگر خودکار صدا زده می‌شود |
| `registerRouterCleanup` | `(fn: () => void) => () => void` | ثبت cleanup برای `cleanupRouter` |
| `cleanupRouter` | `() => void` | پاک‌سازی کامل وضعیت router (تست/HMR؛ در production استفاده نکنید) |
| `processRouter` | `(el, processChildren, parentDisposes) => () => void` | پردازشگر `<zen-router>`؛ Cleanup idempotent |
| `prefetchRoute` | `(src: string) => void` | fetch و کش یک صفحه با dedupe |
| `clearRouteCache` | `() => void` | پاک‌سازی کش، timestampها، prefetchedها و listener `mouseover` |
| `installRouteAnnouncer` | `(options?: RouterRouteAnnouncerOptions) => () => void` | نصب live region + afterEach + همگام‌سازی لینک‌ها/head؛ در SSR no-op |
| `announceRouteChange` | `(titleOrPath: string, doc?: Document) => HTMLElement \| null` | facade اعلان روی live region مشترک (`#zen-route-announcer`؛ در SSR `null`) |
| `syncActiveRouteLinks` | `(currentPath: string, root?: ParentNode) => void` | `aria-current="page"` روی لینک منطبق (بدون query/hash) و حذف از بقیه |
| `runWithRoute` | `<T>(initialPath: string, fn: () => Promise<T> \| T) => Promise<T>` | scope async SSR؛ Signal اختصاصی و dispose در `finally` |
| `runWithRouteSync` | `<T>(initialPath: string, fn: () => T) => T` | scope همگام؛ نیازمند نصب قبلی ALS (مثلاً import `@zenith/router/node`) |
| `DEFAULTS` | `Readonly<{ mode: 'hash'; replace: false }>` | پیش‌فرض‌های منجمد (پایین را ببینید) |

> **نکتهٔ `DEFAULTS`:** این شیء `mode: 'hash'` را نشان می‌دهد، اما `NavigateOptions` فقط `replace` و `transition` دارد، `mode` در سورس استفاده نمی‌شود و ناوبری واقعی از History API (`pushState`/`replaceState`) استفاده می‌کند، نه hash routing. `DEFAULTS` صرفاً مرجع منجمد/مستندسازی است.

### تایپ‌ها

| تایپ | شکل | توضیح |
|---|---|---|
| `RouteState` | `{ path: string; params: Record<string, string> }` | وضعیت مسیر در Signal |
| `RouteContext` | `{ path; params; query; name? }` | خروجی `useRoute()` (`query` فعلاً همیشه `{}`) |
| `Route` | `{ path; component?; lazy?; prefetch?; guard?(params); meta?; children? }` | تعریف مسیر برای `defineRoutes`/اعلان‌گر |
| `NavigationGuard` | `(to: string, from: string) => boolean \| string \| Promise<boolean \| string>` | `false` توقف، `true` اجازه، رشتهٔ متفاوت redirect |
| `NavigationAfterHook` | `(to: string, from: string) => void \| Promise<void>` | هوک پس از ناوبری |
| `NavigateOptions` | `{ replace?: boolean; transition?: boolean }` | گزینه‌های `navigate` |
| `ScrollPosition` | `{ left: number; top: number }` | موقعیت ذخیره‌شده |
| `ScrollBehaviorFn` | `(to, { from, savedPosition }) => ScrollPosition \| { el: string; behavior?: ScrollBehavior } \| false \| null \| undefined` | قرارداد جدید؛ overload positional `(to, from, savedPosition)` منسوخ (`#55`) است |
| `RouterRouteAnnouncerOptions` | `LiveRegionOptions & { mainSelector?; title?; message?; focusMain?; head?; routes?; titleTemplate?; focusSelector?; formatAnnouncement? }` | گزینه‌های اعلان‌گر |
| `RouteAnnouncerOptions` | همان `RouterRouteAnnouncerOptions` | نام منسوخ (`@deprecated`) |

> `Route` فیلدهای `component`/`lazy`/`prefetch`/`guard`/`meta`/`children` را برای APIهای برنامه‌ای و اعلان‌گر تعریف می‌کند، اما `processRouter` هنگام پردازش `<zen-router>` فقط `path` و `src` را از `<zen-route>` می‌خواند؛ برای lazy-loading واقعی، componentها باید خودشان امکانات مربوط را به کار بگیرند.

### گزینه‌های `RouterRouteAnnouncerOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `doc` | `Document` | `document` | سند هدف؛ در نبود آن یا `__zenithSSR__` no-op |
| `politeness` | `'polite' \| 'assertive' \| 'off'` | `'polite'` (از `@zenith/a11y`) | سیاست live region |
| `clearAfter` | `number` (ms) | `5000` (از `@zenith/a11y`) | پاک‌سازی متن اعلان |
| `mainSelector` | `string` | `options.focusSelector ?? '[data-zen-main], main'` | انتخابگر main برای فوکوس |
| `focusMain` | `boolean` | — | فوکوس روی main پس از ناوبری |
| `title` | `(to: string) => string` | استخراج از `routes[].meta.title` یا `head` یا `document.title` | محاسبهٔ عنوان |
| `message` | `(title: string) => string` | عنوان | متن اعلان |
| `head` | `HeadManager` | — | مالک صریح title واکنشی؛ entry با Cleanup dispose می‌شود |
| `routes` | `readonly Route[]` | — | مسیرها برای استخراج `meta.title` |
| `titleTemplate` | `string` | `'%s'` (`titleFromRoute`) | قالب عنوان |
| `focusSelector` | `string` | — | **منسوخ**؛ به‌جای آن `mainSelector` |
| `formatAnnouncement` | `(to: string) => string` | — | **منسوخ**؛ به‌جای آن `title` یا `message` |

## دایرکتیوها و HTML

- `<zen-router>` — ظرف مسیرها؛ پردازشگر `processRouter` مسیرهای `<zen-route>` داخل آن را می‌خواند، محتوای قبلی را پاک و صفحهٔ منطبق را بارگذاری می‌کند.
- `<zen-route path="..." src="...">` — الگوی مسیر و URL فایل HTML. مسیرهای `path`/`src` خالی نادیده گرفته می‌شوند؛ اگر هیچ مسیری نباشد warn و no-op.
- `zen-link` روی `<a>` — ناوبری SPA؛ مقدار `zen-link` در اولویت است و در غیر این صورت `href`. `mouseover` روی `[zen-link]` (پس از ثبت `routes` برای prefetch) صفحهٔ منطبق را prefetch می‌کند.
- Expressionها: `$route.path` و `$route.params.<name>` (params با `decodeURIComponent` استخراج می‌شوند).
- وضعیت‌های DOM تولیدشده: `.zen-router-loading` هنگام انتظار، `.zen-router-404` وقتی مسیری تطبیق نکند، `.zen-router-error` با `<h1>Error <status></h1>` هنگام شکست fetch.

## رفتار `navigate`

1. **غیر مرورگر/SSR (نبود `window.history`):** فقط `routeSignal` را با clean path (بدون query/hash) ست می‌کند و `afterEach`ها را با `(cleanPath, prevPath)` اجرا می‌کند؛ `beforeEach`ها اجرا نمی‌شوند.
2. **مرورگر:** guardها به ترتیب ثبت با `(path, pathname + search + hash)` اجرا می‌شوند. `false` ⇒ return؛ رشتهٔ متفاوت از `path` ⇒ `navigate(result, { ...options, replace: true })`. اگر URL فعلی دقیقاً برابر `path` باشد، return.
3. **فقط تغییر hash:** اگر `pathname` و `search` یکی باشند، فقط `pushState`/`replaceState` انجام می‌شود؛ Signal دست نمی‌خورد و صفحه دوباره رندر نمی‌شود.
4. **در غیر این صورت:** موقعیت اسکرول فعلی در `_savedScrollPositions` ذخیره، `pushState`/`replaceState` اجرا، سپس `commitRoute`: `routeSignal.set({ path: cleanPath, params: {} })`، `applyScrollBehavior(path, currentFull, null)` و `runAfterHooks(path, currentFull)`.
5. **`transition: true`:** اگر reduced-motion فعال نباشد و `document.startViewTransition` موجود باشد، `commitRoute` داخل آن اجرا می‌شود؛ وگرنه مستقیم.
6. **popstate:** `routeSignal` با clean path به‌روزرسانی، موقعیت ذخیره‌شده (کلید full یا cleanPath) انتخاب و رفتار اسکرول/afterHookها اجرا می‌شوند. listener در module load مرورگر به‌صورت خودکار نصب می‌شود.
7. **خطای afterHook:** هر هوک در `try/catch` اجرا می‌شود و خطایش بلعیده می‌شود (نسخهٔ async نیز await نمی‌شود).

### `ScrollBehaviorFn`

- شکل جدید: `(to, { from, savedPosition })`؛ خروجی می‌تواند `{ left, top }`، `{ el: string, behavior?: ScrollBehavior }`، `false`، `null` یا `undefined` باشد.
- `{ el }` با `querySelector` پیدا و `scrollIntoView({ behavior: behavior ?? 'auto' })` می‌شود؛ اعداد با `window.scrollTo(left ?? 0, top ?? 0)`.
- شکل positional قدیمی `(to, from, savedPosition)` هنوز در تایپ overload شده و منسوخ است.

### `processRouter`

1. مسیرهای `zen-route[path][src]` را می‌خواند؛ اگر خالی باشد `logger.warn` و Cleanup no-op برمی‌گرداند.
2. مسیرها (به‌جز `**`) را در `routeSrcRegistry` برای prefetch ثبت و `installPrefetch()` را نصب می‌کند.
3. با `effect` روی `routeSignal` واکنش نشان می‌دهد: تطبیق نیافت ⇒ پاک‌سازی محتوا و HTML 404؛ تغییر params ⇒ `setRouteParams(params)` و return (اثر دوباره اجرا می‌شود)؛ در غیر این صورت لغو fetch قبلی با `AbortController`، پاک‌سازی محتوای قبلی با disposeها و بارگذاری.
4. **cache hit:** HTML فوراً رندر و `processChildren` روی فرزندان اجرا می‌شود؛ اگر از `DEFAULT_STALE_TIME` (۵ دقیقه) گذشته باشد، fetch پس‌زمینه در صورت موفقیت و تفاوت HTML محتوا را جایگزین می‌کند.
5. **cache miss:** نمایش `.zen-router-loading`، fetch با `signal`، و در پایان (اگر `loadId` هنوز فعلی باشد) رندر HTML یا `.zen-router-error`. خطای `AbortError` بی‌صدا نادیده گرفته می‌شود؛ سایر خطاهای fetch با `logger.error` گزارش و وضعیت `0` برمی‌گردد.
6. Cleanup (idempotent، اضافه‌شده به `parentDisposes`): abort درخواست جاری، اجرای disposeهای محتوا و پاک‌کردن `innerHTML`، dispose کردن effect.

### `cleanupRouter`

- حذف listener `popstate`، اجرای همهٔ `_routerCleanups` (هر کدام در `try/catch`)، خالی‌کردن guardها/afterHookها/موقعیت‌های اسکرول، `_scrollBehavior = null` و بازنشانی signal مرورگر به `{ path: '/', params: {} }`.
- اگر هنگام اجرای `cleanupRouter` تابعی با `registerRouterCleanup` ثبت شود، همان تابع فوراً اجرا و Cleanup no-op برگردانده می‌شود.
- `cleanupRouter` بازگشتی (reentrant) است؛ فراخوانی هم‌زمان دوباره نادیده گرفته می‌شود. **در production استفاده نکنید.**

## SSR و Isolation

- `runWithRoute(initialPath, fn)`: تلاش می‌کند native `AsyncLocalStorage` را از `process.getBuiltinModule('node:async_hooks')` یا در Nodeهای قدیمی‌تر با `import('node:async_hooks')` (specifier متغیر تا وارد bundle مرورگر نشود) فراهم کند؛ Signal تازهٔ `{ path: initialPath, params: {} }` می‌سازد، داخل `storage.run` اجرا می‌کند و در `finally` آن را dispose می‌کند.
- `runWithRouteSync(initialPath, fn)`: فقط از storage موجود استفاده می‌کند؛ روی Nodeهای قدیمی ابتدا `@zenith/router/node` را import کنید (یا یک `runWithRoute` async را کامل کنید). هرگز در نبود ALS به singleton مرورگر fallback نمی‌کند.
- در نبود ALS، هر دو تابع `developerError` با کد `ZEN-303` (`SSR_ASYNC_LOCAL_STORAGE_UNAVAILABLE`) پرتاب می‌کنند.
- state مشترک holder روی `globalThis` با `Symbol.for('zenith.router.context.v1')` است تا dual-package hazard دو context مستقل نسازد.
- در SSR، `navigate` فقط signal درخواست را به‌روزرسانی می‌کند و `installRouteAnnouncer`/`announceRouteChange` no-op هستند.

```ts test
import { runWithRouteSync, runWithRoute } from '@zenith/router/node';
import { routeSignal } from '@zenith/router';

const sync: string = runWithRouteSync('/about', () => routeSignal.get().path);
const asyncResult: Promise<string> = runWithRoute('/products/42', async () => {
  return routeSignal.get().path;
});
export const nodeScopes = { sync, asyncResult };
```

## خطاها و لاگ‌ها

| کد/وضعیت | معنا |
|---|---|
| `ZEN-303` | ALS بومی برای isolation مسیر SSR در دسترس نیست (`runWithRoute`/`runWithRouteSync`) |
| `.zen-router-404` | مسیر فعلی با هیچ `<zen-route>` تطبیق نیافت |
| `.zen-router-error` | fetch صفحه ناموفق بود (status در HTML) |
| `logger.warn` | نبود مسیر در `<zen-router>` یا صفحه پیدا نشد (بدون پرتاب خطا) |
| `logger.error` | شکست fetch (غیر از `AbortError`) یا خطای dispose در محتوای قبلی |

## مستندات مرتبط

- [`@zenith/cache`](../cache/README.md) — کش LRU مسیرها
- [`@zenith/a11y`](../a11y/README.md) — `createLiveRegion` و `installRouteAnnouncer` پایه
- [`@zenith/head`](../head/README.md) — `HeadManager` و `titleFromRoute`
- [`@zenith/errors`](../errors/README.md) — `developerError` و کدهای `ZEN-6xx`
- [`@zenith/ssr`](../ssr/README.md) — رندر سمت سرور با `runWithRoute`
- [README ریشه](../../README.md)

## مجوز

MIT
