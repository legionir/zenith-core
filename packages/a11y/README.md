# @zenith/a11y

دسترسی‌پذیری مشترک لایهٔ L2 — focus trapها، roving tabindex، قفل اسکرول، inert، اعلان‌های صفحه‌خوان و اعلان تغییر مسیر. DOM و listenerها فقط در زمان فراخوانی ساخته می‌شوند (نه در import)؛ در SSR بدون اثرند. هستهٔ `@zenith/core`، `@zenith/notifications` و `@zenith/ui` از همین پیاده‌سازی مشترک استفاده می‌کنند.

## ویژگی‌ها

- **Focus trap** با استک به‌ازای هر Document، `pause`/`unpause`، Escape، کلیک بیرون، focus اولیه/fallback/بازگشت و پاک‌سازی خودکار هنگام حذف ریشه.
- **Roving tabindex** افقی/عمودی/هر دو، RTL، `Home`/`End`، رد کردن غیرفعال‌ها و بازگردانی دقیق `tabindex`ها در cleanup.
- **قفل اسکرول شمارشی** (`lockScroll`) و **inert شمارشی** (`inert`) با بازگردانی دقیق وضعیت قبلی.
- **ترجیح حرکت کاهش‌یافته** به‌صورت `Readable<boolean>` متعلق به فراخوان (`prefersReducedMotion`).
- **Live region** و `announce` با تایمر/DOM متعلق به خود؛ `installRouteAnnouncer` برای router.
- **`useId`/`createIdScope`** برای شناسه‌های پایدار SSR/hydration.
- **پلاگین `a11yPlugin`** با دایرکتیوهای اعلانی و lifecycle متعلق به App.

## نصب و ورود

```bash
npm install @zenith/a11y
```

```ts
import {
  createFocusTrap, getFocusable, focusFirst, focusLast, restoreFocus,
  createRovingTabindex, ROVING_DEFAULTS,
  lockScroll, inert, prefersReducedMotion, reducedMotionMatches,
  createIdScope, useId,
  announce, createLiveRegion, installRouteAnnouncer, DEFAULTS,
  a11yPlugin, registerEscapeLayer,
  type FocusTrap, type FocusTrapOptions, type FocusableOptions, type RovingOptions,
  type MotionPreference, type IdScope, type LiveRegion, type LiveRegionOptions,
  type RouteAnnouncerOptions, type A11yAppHost, type A11yBindContext,
} from '@zenith/a11y';
```

## شروع سریع

```ts test
import {
  createFocusTrap,
  getFocusable,
  focusFirst,
  focusLast,
  restoreFocus,
  createRovingTabindex,
  ROVING_DEFAULTS,
  lockScroll,
  inert,
  prefersReducedMotion,
  reducedMotionMatches,
  createIdScope,
  useId,
  announce,
  createLiveRegion,
  installRouteAnnouncer,
  DEFAULTS,
  a11yPlugin,
  registerEscapeLayer,
  type A11yAppHost,
  type FocusTrapOptions,
  type RouteAnnouncerOptions,
} from '@zenith/a11y';

const dialog = document.createElement('div');
const button = document.createElement('button');
dialog.append(button);

// Focus trap:
const trapOptions: FocusTrapOptions = {
  initialFocus: button,
  returnFocus: true,
  escapeDeactivates: true,
  clickOutsideDeactivates: false,
  onDeactivate: () => undefined,
  onEscape: () => undefined,
};
const trap = createFocusTrap(dialog, trapOptions);
trap.activate();
trap.pause();
trap.unpause();
const active: boolean = trap.isActive();
trap.deactivate();
trap.dispose();

// پیمایش فوکوس:
const focusables: HTMLElement[] = getFocusable(dialog);
const didFocusFirst: boolean = focusFirst(dialog);
const didFocusLast: boolean = focusLast(dialog);
const restore = restoreFocus(button);
restore();

// Roving tabindex:
const releaseRoving = createRovingTabindex(dialog, {
  orientation: 'horizontal', // پیش‌فرض ROVING_DEFAULTS.orientation
  loop: true,
  selector: ROVING_DEFAULTS.selector,
  home: true,
  end: true,
  filter: (el) => !el.hasAttribute('disabled'),
});
releaseRoving();

// قفل اسکرول و inert (شمارشی و idempotent):
const releaseScroll = lockScroll(document);
releaseScroll();
const releaseInert = inert(dialog);
releaseInert();

// ترجیح حرکت کاهش‌یافته:
const motion = prefersReducedMotion(document);
const reduced: boolean = motion.get();
const reducedPeek: boolean = motion.peek();
motion.dispose();
const reducedNow: boolean = reducedMotionMatches(document);

// شناسه‌های پایدار:
const ids = createIdScope('checkout');
const titleId: string = ids.next();
const hintId: string = useId({ scope: ids, prefix: 'hint' });
const count: number = ids.count;

// Live region و اعلان:
const region = createLiveRegion({ politeness: 'polite', clearAfter: 5000 });
region.announce('ذخیره شد');
const element: HTMLElement | null = region.element;
region.dispose();
const cancelAnnounce = announce('فایل آپلود شد', { clearAfter: 3000 });
cancelAnnounce();

// اعلان تغییر مسیر با router:
const routeOptions: RouteAnnouncerOptions = {
  router: {
    afterEach: (callback) => {
      void callback;
      return () => undefined;
    },
  },
  mainSelector: 'main',
  focusMain: false,
  politeness: 'polite',
  clearAfter: 5000,
};
const releaseRouteAnnouncer = installRouteAnnouncer(routeOptions);
releaseRouteAnnouncer();

// لایهٔ Escape (LIFO، topmost اول):
const releaseEscape = registerEscapeLayer(document, (event) => {
  void event;
  return true; // true ⇒ رویداد را مصرف کن
});
releaseEscape();

// پلاگین:
const plugin = a11yPlugin();
const host: A11yAppHost = { directive: () => () => undefined };
const disposePlugin = plugin.install(host);
disposePlugin();

export const summary = {
  active,
  didFocusFirst,
  didFocusLast,
  reduced,
  reducedPeek,
  reducedNow,
  titleId,
  hintId,
  count,
  element,
  focusables,
  defaults: DEFAULTS,
  rovingDefaults: ROVING_DEFAULTS,
};
```

## API

### فوکوس و Focus Trap

| نماد | امضا | توضیح |
|---|---|---|
| `getFocusable` | `(container, { includeHidden? }?) => HTMLElement[]` | عناصر قابل فوکوس قابل مشاهده (نه disabled/inert/`aria-hidden`) به ترتیب tabindex |
| `focusFirst` | `(container) => boolean` | فوکوس روی اولین عنصر؛ `false` اگر چیزی نبود |
| `focusLast` | `(container) => boolean` | فوکوس روی آخرین عنصر |
| `restoreFocus` | `(target?) => Cleanup` | هدف فعلی/داده‌شده را ذخیره و cleanup idempotent بازگردانی می‌کند |
| `createFocusTrap` | `(container, options?) => FocusTrap` | ساخت focus trap با استک به‌ازای Document |
| `createRovingTabindex` | `(container, options?) => Cleanup` | ناوبری کیبوردی roving؛ Cleanup مقادیر اصلی `tabindex` را برمی‌گرداند |

#### `FocusTrap` (`Disposable`)

| عضو | توضیح |
|---|---|
| `activate()` | فعال‌سازی و انتقال فوکوس اولیه |
| `deactivate()` | غیرفعال‌سازی، آزادسازی لایهٔ Escape و بازگردانی فوکوس (اگر `returnFocus !== false`) |
| `pause()` / `unpause()` | توقف موقت بدون خروج از استک |
| `isActive()` | وضعیت فعال |
| `dispose()` | آزادسازی کامل (idempotent) |

#### `FocusTrapOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `initialFocus` | `string \| HTMLElement \| (() => HTMLElement \| null) \| null` | اولین قابل فوکوس | عنصر شروع (selector داخل container) |
| `containers` | `() => readonly HTMLElement[]` | — | ریشه‌های اضافی (مثلاً پاپ‌اور شناور)؛ همه باید در همان Document باشند |
| `fallbackFocus` | `string \| HTMLElement` | خود container | اگر عنصر قابل فوکوسی نبود |
| `returnFocus` | `boolean` | `true` | بازگردانی فوکوس به عنصر قبلی در `deactivate` |
| `escapeDeactivates` | `boolean` | `true` | کلید Escape trap را غیرفعال می‌کند (لایهٔ Escape ثبت می‌شود) |
| `clickOutsideDeactivates` | `boolean` | `false` | کلیک بیرون trap را غیرفعال می‌کند |
| `allowOutsideClick` | `boolean \| (event: MouseEvent) => boolean` | `false` | اجازهٔ عبور کلیک بیرون (در غیر این صورت prevent می‌شود) |
| `onDeactivate` | `() => void` | — | callback پس از غیرفعال‌سازی |
| `onEscape` | `() => void` | — | callback هنگام Escape |
| `doc` | `Document` | `container.ownerDocument` | باید همان Document عنصر باشد (وگرنه `ZEN-1402`) |

#### `RovingOptions` (`ROVING_DEFAULTS`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `orientation` | `'horizontal' \| 'vertical' \| 'both'` | `'horizontal'` | جهت کلیدهای جهت‌دار |
| `loop` | `boolean` | `true` | چرخش از آخر به اول و برعکس |
| `home` | `boolean` | `true` | پرش به اولین با `Home` |
| `end` | `boolean` | `true` | پرش به آخرین با `End` |
| `selector` | `string` | `'[role="tab"],[role="menuitem"],button'` | انتخابگر آیتم‌ها |
| `filter` | `(el: HTMLElement) => boolean` | — | فیلتر اضافی آیتم‌ها |

### محیط و شناسه‌ها

| نماد | امضا | توضیح |
|---|---|---|
| `lockScroll` | `(doc?) => Cleanup` | قفل شمارشی `overflow: hidden` روی body؛ unrelated documentها روی هم اثر ندارند |
| `inert` | `(el, on = true) => Cleanup` | `inert`/`aria-hidden` شمارشی با fallback برای مرورگرهای بدون پشتیبانی و بازگردانی دقیق |
| `prefersReducedMotion` | `(doc?) => MotionPreference` | `Readable<boolean>` با `get()`/`peek()`/`dispose()` و listener `change` |
| `reducedMotionMatches` | `(doc?) => boolean` | بررسی لحظه‌ای سازگاری قدیمی (`@zenith/shared`) |
| `createIdScope` | `(prefix = 'zen-id', seed = 0) => IdScope` | `scope.next(prefix?) => string` و `scope.count`؛ seed/ترتیب یکسان در SSR و hydration |
| `useId` | `({ prefix?, scope? }?) => string` | از scope داده‌شده یا scope سراسری fallback استفاده می‌کند |

### اعلان‌ها

| نماد | امضا | توضیح |
|---|---|---|
| `createLiveRegion` | `(options?: LiveRegionOptions) => LiveRegion` | ناحیهٔ live متعلق به فراخوان؛ `{ announce(message), element, dispose() }` |
| `announce` | `(message, options?) => Cleanup` | ساخت موقت ناحیه، اعلام متن و آزادسازی بعد از `clearAfter`؛ Cleanup آن را فوراً پاک می‌کند |
| `installRouteAnnouncer` | `(options: RouteAnnouncerOptions) => Cleanup` | اشتراک `router.afterEach` + ناحیهٔ با `id="zen-route-announcer"` + انتقال فوکوس به main |
| `registerEscapeLayer` | `(doc, handle) => Cleanup` | لایهٔ Escape به‌صورت LIFO؛ `handle` با برگرداندن `true` رویداد را مصرف می‌کند |

#### `LiveRegionOptions` (`DEFAULTS`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `doc` | `Document` | `document` | Document هدف (در SSR خالی برمی‌گردد) |
| `politeness` | `'polite' \| 'assertive' \| 'off'` | `'polite'` | میزان فوریت |
| `clearAfter` | `number` (ms) | `5000` | پاک‌کردن خودکار متن (۰ ⇒ پاک نشود) |

`DEFAULTS = { politeness: 'polite', clearAfter: 5000 }`.

#### `RouteAnnouncerOptions`

علاوه بر گزینه‌های `LiveRegionOptions`:

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `router` | `{ afterEach(cb: (route) => void): Cleanup }` | — (اجباری) | router سازگار (`@zenith/router`) |
| `mainSelector` | `string` | `'[data-zen-main], main'` | انتخابگر ناحیهٔ اصلی؛ selector نامعتبر ⇒ `ZEN-1401` |
| `title` | `(route) => string` | `doc.title` یا `meta.title` یا مسیر | عنوان برای پیام |
| `message` | `(title: string) => string` | ``(t) => `رفتید به ${t}` `` | متن اعلام‌شده |
| `focusMain` | `boolean` | `true` | انتقال فوکوس به main (با `tabindex="-1"` موقت؛ `[data-zen-main]` بر `<main>` اولویت دارد) |

### پلاگین `a11yPlugin()`

```ts
a11yPlugin() // { name: 'zenith:a11y', install(app: A11yAppHost): Cleanup }
```

`A11yAppHost` ساختاری است: `{ directive(def: { name, meta?, bind(el, context: A11yBindContext): Cleanup }): Cleanup }`. همهٔ بایندینگ‌ها App-owned و فقط در کلاینت هستند (در SSR Cleanup خالی برمی‌گردد) و دیسپوز پلاگین/عنصر آن‌ها را پاک می‌کند.

#### دایرکتیوهای `zen-*`

| دایرکتیو | مقدار / attributeها | توضیح |
|---|---|---|
| `zen-focus-trap` | expression boolean؛ `zen-focus-trap-initial`، `zen-focus-trap-return` (پیش‌فرض `true`)، `zen-focus-trap-escape` (پیش‌فرض `true`) | trap فعال وقتی expression درست است؛ با false/حذف عنصر آزاد می‌شود |
| `zen-autofocus` | expression boolean | فوکوس وقتی expression درست شود |
| `zen-inert` | expression boolean | اجارهٔ `inert(el)` |
| `zen-scroll-lock` | expression boolean | `lockScroll(el.ownerDocument)` |
| `zen-roving` | `horizontal\|vertical\|both` (پیش‌فرض `horizontal`)؛ `zen-roving-loop`، `zen-roving-selector` | roving tabindex |
| `zen-live` | `polite\|assertive\|off` (پیش‌فرض `polite`) | `role="status"/"alert"`، `aria-live` و `aria-atomic="true"` |
| `zen-announce` | expression متن؛ `zen-announce-politeness`، `zen-announce-clear` (ms، پیش‌فرض ۵۰۰۰) | اعلام متن واکنشی؛ هر تغییر متن اعلان تازه |
| `zen-reduced-motion` | `skip\|fade` (پیش‌فرض `skip`) | `data-reduced-motion` روی عنصر (`skip`/`fade` یا `none`) |

> دایرکتیوهای پلاگین فقط بعد از نصب `a11yPlugin` (با `app.use(a11yPlugin())`) در runtime walker فعال می‌شوند.

## خطاها

| کد | معنا |
|---|---|
| `ZEN-1401` | انتخابگر نامعتبر (`mainSelector`، `initialFocus`/`fallbackFocus`) یا عنصر هدف نامعتبر/خارج از trap |
| `ZEN-1402` | ناسازگاری Document در `createFocusTrap` (`doc` یا `containers` با Document عنصر یکی نیست) |
| `ZEN-1403` | گزینهٔ نامعتبر `LiveRegionOptions` |

## مستندات مرتبط

- [`@zenith/shared`](../shared/README.md) — `Cleanup`، `Disposable`، `prefersReducedMotion`
- [`@zenith/router`](../router/README.md) — `afterEach` و `announceRouteChange`
- [`@zenith/runtime-core`](../runtime-core/README.md) — استفادهٔ مشترک در dialog/menu
- [`@zenith/notifications`](../notifications/README.md) — اعلان‌های toast با live region
- [README ریشه](../../README.md)

## مجوز

MIT
