# @zenith/events

موتور Event Delegation زنیت: فقط **یک listener به‌ازای هر نوع رویداد** روی `document` (یا root دلخواه)، به‌جای یک listener برای هر عنصر. bindingها از روی attributeهای `zen-action` و `zen-action:<event>.<modifier…>` پیدا و با modifierهای رفتاری، کیبورد، زمان‌بندی، `.once`/`.passive`/`.capture` و modifierهای سفارشی اجرا می‌شوند.

## ویژگی‌ها

- **حافظه ثابت:** O(نوع رویداد) به‌جای O(عنصر)؛ عناصری که بعداً (با `zen-if`/`zen-for`) اضافه می‌شوند خودکار کار می‌کنند.
- **root سفارشی:** `document` (پیش‌فرض)، `ShadowRoot` یا یک `HTMLElement` (subtree)؛ walk در مرز root متوقف می‌شود.
- **اکشن‌های پارامتری:** `zen-action:click="save($item, $product.id)"` با تقسیم آرگومان‌های آگاه به nesting/رشته و ارزیابی با Expression Engine.
- **modifierهای built-in غیرقابل‌override:** `prevent`, `stop`, `immediate`, `self`, `once`, `passive`, `capture`, `debounce`, `throttle`، کلیدهای خاص و اصلاح‌کننده‌ها.
- **modifierهای سفارشی:** `registerEventModifier(name, handler)` با Cleanup بازگشتی.
- **زمان‌بندی:** `.debounce.NNN` (trailing) و `.throttle.NNN` (leading + trailing) با cache به‌ازای عنصر و لغو تایمرها هنگام teardown/`.once`.
- **رویدادهای scroll-blocking:** `wheel`/`touchstart`/`touchmove`/`scroll` روی root همیشه `passive: true`؛ `.prevent` روی آن‌ها نادیده گرفته می‌شود (با هشدار یک‌باره).
- **pipeline پس از اجرا:** هر اکشن پس از اجرا `flushSync()` از `@zenith/scheduler` را صدا می‌زند؛ خطاهای sync/async با `logger` و `reportError` (`@zenith/error-boundary`) گزارش می‌شوند و delegation متوقف نمی‌شود.
- **link navigation تزریقی:** `[zen-link]` در فاز bubble (پیش از `zen-action`) مدیریت می‌شود؛ هندلر از بیرون (`@zenith/runtime`/`@zenith/router`) با `setLinkNavigationHandler` تزریق می‌شود تا وابستگی معکوس نداشته باشیم.
- **Binding cache:** `WeakMap<HTMLElement, …>` با invalidation بر اساس signature تمام attributeهای `zen-action*`.

## نصب و ورود

```bash
npm install @zenith/events
```

```ts
import {
  initEventDelegation,
  parseBinding,
  checkKeyboardModifiers,
  applyBehaviorModifiers,
  extractListenerOptions,
  applyTimingModifiers,
  DELEGATED_EVENTS,
  PASSIVE_BY_DEFAULT_EVENTS,
  NON_BUBBLING_EVENTS,
  resetPassiveWarnings,
  clearBindingCache,
  registerEventModifier,
  unregisterEventModifier,
  clearEventModifiers,
  hasEventModifier,
  getEventModifier,
  BUILTIN_MODIFIERS,
  setLinkNavigationHandler,
  getLinkNavigationHandler,
  DEFAULTS,
  type DelegatedEventName,
  type ApplyBehaviorModifiersOptions,
  type ParsedEventBinding,
  type EventModifierHandler,
  type LinkNavigationHandler,
  type DelegationRoot,
  type InitEventDelegationOptions,
  type TimedHandler,
} from '@zenith/events';
```

وابستگی‌ها: `@zenith/actions`، `@zenith/error-boundary`، `@zenith/errors`، `@zenith/expressions`، `@zenith/logger`؛ peer: `@zenith/state ^2.0.0-rc.1`، `@zenith/scheduler ^2.0.0-rc.1`. فقط ورودی `.` صادر می‌شود.

## شروع سریع

```ts test
import {
  initEventDelegation,
  parseBinding,
  checkKeyboardModifiers,
  applyBehaviorModifiers,
  extractListenerOptions,
  applyTimingModifiers,
  DELEGATED_EVENTS,
  PASSIVE_BY_DEFAULT_EVENTS,
  NON_BUBBLING_EVENTS,
  resetPassiveWarnings,
  clearBindingCache,
  registerEventModifier,
  unregisterEventModifier,
  clearEventModifiers,
  hasEventModifier,
  getEventModifier,
  BUILTIN_MODIFIERS,
  setLinkNavigationHandler,
  getLinkNavigationHandler,
  DEFAULTS,
  type ApplyBehaviorModifiersOptions,
  type ParsedEventBinding,
  type EventModifierHandler,
  type LinkNavigationHandler,
  type InitEventDelegationOptions,
  type TimedHandler,
} from '@zenith/events';

const state = { count: 0, user: 'علی' };

// Event Delegation روی یک subtree (پیش‌فرض document است).
const options: InitEventDelegationOptions = { root: document.body };
const teardown = initEventDelegation(state, options);
teardown(); // حذف listenerها + لغو تایمرهای معلق

// تجزیهٔ نام binding.
const parsed: ParsedEventBinding = parseBinding('keydown.shift.enter');
void parsed.eventName;
void parsed.modifiers;

// بررسی شرط کلیدها روی KeyboardEvent.
const keyEvent = new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true });
const allowed: boolean = checkKeyboardModifiers(keyEvent, ['shift', 'enter']);
void allowed;

// اعمال modifierهای رفتاری (شکل canonical آبجکتی).
const clickEvent = new MouseEvent('click', { bubbles: true });
const behaviorOptions: ApplyBehaviorModifiersOptions = {
  element: document.body,
  listenerIsPassive: false,
};
const proceed: boolean = applyBehaviorModifiers(clickEvent, ['prevent', 'stop'], behaviorOptions);
void proceed;

// استخراج گزینه‌های listener.
const listenerOptions: AddEventListenerOptions = extractListenerOptions(['once', 'passive', 'capture']);
void listenerOptions;

// زمان‌بندی: debounce 300ms با متد cancel.
const timed: TimedHandler & { cancel: () => void } = applyTimingModifiers(
  (event) => {
    void event;
  },
  ['debounce', '300'],
);
timed(new Event('input'));
timed.cancel();

// مجموعه‌های ثابت.
const names: readonly string[] = DELEGATED_EVENTS;
void names;
PASSIVE_BY_DEFAULT_EVENTS.has('wheel');
NON_BUBBLING_EVENTS.has('scroll');
void resetPassiveWarnings;
void clearBindingCache;

// modifier سفارشی.
const handler = ((event: Event, ctx: { modifiers: string[]; element: HTMLElement }) => {
  void event;
  void ctx.modifiers;
  void ctx.element;
  return true;
}) as EventModifierHandler;
const release = registerEventModifier('longpress', handler);
hasEventModifier('longpress'); // true
getEventModifier('longpress'); // handler
unregisterEventModifier('longpress'); // true
release(); // Cleanup idempotent (فقط اگر همان handler ثبت باشد حذف می‌کند)
void BUILTIN_MODIFIERS;
// clearEventModifiers(); // منسوخ: ZEN-DEPR-061 → resetForTesting() از @zenith/testing

// هندلر ناوبری لینک.
const navigate: LinkNavigationHandler = async (path) => {
  void path;
};
const restoreNav = setLinkNavigationHandler(navigate);
getLinkNavigationHandler(); // navigate
restoreNav(); // بازگرداندن هندلر قبلی

void DEFAULTS;
```

## استفاده در HTML

```html
<!-- ساده: zen-action فقط برای click و فاز bubble -->
<button zen-action="save">ذخیره</button>

<!-- رویداد صریح -->
<button zen-action:click="save">ذخیره</button>

<!-- modifierهای رفتاری -->
<a href="/x" zen-action:click.prevent="open">باز کردن</a>
<div zen-action:click.self="closeModal">بستن با کلیک خود پس‌زمینه</div>
<button zen-action:click.stop.immediate="submit">ارسال</button>
<button zen-action:click.once="track">پیگیری یک‌بار</button>

<!-- اکشن پارامتری -->
<button zen-action:click="remove($item, $product.id)">حذف</button>

<!-- کیبورد -->
<input zen-action:keydown.enter="submit" />
<input zen-action:keydown.ctrl.enter="submitAll" />
<input zen-action:keydown.shift.tab="focusPrev" />

<!-- زمان‌بندی -->
<input zen-action:input.debounce.300="search" />
<div zen-action:pointerdown.throttle.100="draw"></div>

<!-- فاز capture و passive -->
<div zen-action:click.capture.stop="audit"><button>…</button></div>
<div zen-action:wheel.passive="onWheel"></div>

<!-- ناوبری SPA -->
<a zen-link="/products/1">محصول</a>
```

### شکل‌های binding

| شکل attribute | رویداد | فاز | توضیح |
|---|---|---|---|
| `zen-action="actionName"` | `click` | bubble | فقط برای `click`؛ بدون modifier؛ در capture اجرا نمی‌شود |
| `zen-action:<event>="actionName"` | `<event>` | bubble | رویداد صریح |
| `zen-action:<event>.<m1>.<m2>…="actionName"` | `<event>` | بستگی به `.capture` | modifierها مجموعه‌اند (ترتیب مهم نیست) جز عدد زمان‌بندی |
| `zen-action:<event>…="name(argExpr, …)"` | `<event>` | — | آرگومان‌ها با Expression Engine در Context ساخته‌شده از `state` ارزیابی و در `ctx.args` قرار می‌گیرند |

- بدون پرانتز: `ctx.args === undefined`. با پرانتز خالی `save()`: `ctx.args = []`.
- جداکردن آرگومان‌ها کاماهای داخل رشته/پرانتز/براکت/آکولاد را نادیده می‌گیرد؛ پرانتز بسته‌نشده ⇒ کل رشته نام اکشن فرض می‌شود.
- نام اکشن از `@zenith/actions` (`getAction`) خوانده می‌شود؛ اکشن ثبت‌نشده هشدار لاگ می‌دهد.
- `ActionContext`: `{ event, state, element, args }`. خطای اکشن (sync یا Promise ردشده) لاگ و `reportError(err, 'action', { element })` می‌شود.

## Modifierها

### رفتاری

| modifier | اثر |
|---|---|
| `.prevent` | `event.preventDefault()`؛ روی listener passive (رویدادهای scroll-blocking یا `.passive`) اجرا نمی‌شود و یک‌بار هشدار می‌دهد |
| `.stop` | `event.stopPropagation()` |
| `.immediate` | `event.stopImmediatePropagation()` |
| `.self` | فقط اگر `event.target === element` باشد |
| `.once` | پس از اولین اجرا attribute مربوط حذف، binding cache invalidate و تایمرهای معلق لغو می‌شوند |

ترتیب اعمال: `self` → `prevent` → `stop` → `immediate` → modifierهای سفارشی.

### گزینه‌های listener

| modifier | اثر |
|---|---|
| `.passive` | listener passive (در `extractListenerOptions` و در `applyBehaviorModifiers` باعث نادیده‌گرفتن `prevent` می‌شود) |
| `.capture` | binding فقط در فاز capture اجرا می‌شود (پیش از listenerهای بومی فرزندان) |
| `.once` | در `extractListenerOptions` به‌عنوان `once: true` هم بازتاب می‌یابد |

- `.capture` فقط در listener فاز capture اجرا می‌شود و بقیهٔ bindingها فقط در فاز bubble؛ هر binding دقیقاً یک‌بار در هر رویداد. نزدیک‌ترین binding در هر فاز برنده است.
- رویدادهای غیر-bubble (در حال حاضر فقط `scroll`) با یک listener فاز capture برای هر دو حالت (`phase: 'any'`) دیده می‌شوند.

### زمان‌بندی

| modifier | رفتار |
|---|---|
| `.debounce.NNN` | پس از `NNN` میلی‌ثانیه سکوت، یک فراخوانی (trailing) |
| `.throttle.NNN` | فراخوانی اول فوری؛ در بازهٔ `NNN` رویدادهای میانی حذف و **آخرین** رویداد پس از پایان بازه اجرا می‌شود (leading + trailing) |

- عدد زمان‌بندی اولین توکن عددی بعد از `debounce`/`throttle` است؛ نبود عدد ⇒ `0` (بدون تأخیر).
- handlerهای زمان‌بندی‌شده به‌ازای عنصر و کلید `${eventName}:${actionName}` کش می‌شوند؛ `teardown()` و `.once` متد `cancel()` آن‌ها را صدا می‌زنند.
- `applyTimingModifiers(handler, modifiers)` برگشتی دارد با متد `.cancel()` (در صورت نبود modifier، همان handler با `cancel` بی‌اثر).

### کلیدها (روی `keydown` / `keyup`)

| modifier | مقادیر مجاز `event.key` |
|---|---|
| `.enter` | `Enter` |
| `.escape` | `Escape`, `Esc` |
| `.tab` | `Tab` |
| `.space` | `' '`, `Space`, `Spacebar` |
| `.backspace` | `Backspace` |
| `.del` | `Delete`, `Del` |
| `.up` / `.down` / `.left` / `.right` | `ArrowUp`/`Up`، `ArrowDown`/`Down`، `ArrowLeft`/`Left`، `ArrowRight`/`Right` |

- چند کلید خاص (مثل `.enter.escape`) **OR** هستند؛ کلیدهای اصلاح‌کننده `.shift`, `.ctrl`, `.alt`, `.meta` باید **همه** فعال باشند (AND).
- اگر هیچ modifier کلیدی نباشد `checkKeyboardModifiers` همیشه `true` برمی‌گرداند.
- حروف (مثل `.s`) modifier کلید نیستند؛ `keydown.ctrl.s` روی هر `Ctrl+کلید` اجرا می‌شود. برای حروف از modifier سفارشی استفاده کنید.

### مجموعه‌های built-in و سفارشی

`BUILTIN_MODIFIERS` (غیرقابل‌override): `prevent`, `stop`, `immediate`, `self`, `once`, `passive`, `capture`, `debounce`, `throttle`, `enter`, `escape`, `tab`, `space`, `backspace`, `del`, `up`, `down`, `left`, `right`, `shift`, `ctrl`, `alt`, `meta`.

- `registerEventModifier(name, handler)` → Cleanup idempotent. نام باید با حرف شروع و فقط شامل حروف/ارقام/خط تیره باشد؛ نام خالی، نام built-in یا handler غیرتابعی → `developerError` (`ZEN-907`).
- handler قبل از اجرای اکشن صدا زده می‌شود؛ اگر `false` برگرداند اکشن اجرا نمی‌شود. خطای handler لاگ و fail-open است (اکشن ادامه می‌یابد). modifier ثبت‌نشده بی‌صدا نادیده گرفته می‌شود.
- شکل جدید handler: `(event, { modifiers, element }) => boolean | void`؛ شکل positional `(event, modifiers, element)` منسوخ (`#55`) است.
- `unregisterEventModifier(name)` → `boolean`؛ `hasEventModifier`/`getEventModifier`؛ `clearEventModifiers()` **منسوخ** (`ZEN-DEPR-061` → `resetForTesting()` از `@zenith/testing`).

## رویدادهای delegate‌شده

`DELEGATED_EVENTS`: `click`, `dblclick`, `contextmenu`, `input`, `change`, `submit`, `keydown`, `keyup`, `focusin`, `focusout`, `wheel`, `pointerdown`, `pointerup`, `touchstart`, `touchmove`, `touchend`, `scroll`.

| مجموعه | اعضا | رفتار ریشه |
|---|---|---|
| `PASSIVE_BY_DEFAULT_EVENTS` | `wheel`, `touchstart`, `touchmove`, `scroll` | روی root با `passive: true` ثبت می‌شوند؛ `.prevent` بی‌اثر است |
| `NON_BUBBLING_EVENTS` | `scroll` | فقط با یک listener فاز capture دیده می‌شود |

بقیهٔ رویدادها دو listener دارند: bubble و capture (برای پشتیبانی `.capture`). اجرای handlerها در اولویت `'urgent'` از `@zenith/state` انجام و سپس اولویت قبلی بازگردانده می‌شود.

## لینک‌های `[zen-link]`

در `click` (فاز bubble، پیش از هر `zen-action`) اگر `closest('[zen-link]')` پیدا شود:

1. `event.preventDefault()`.
2. مسیر از `zen-link` (یا `href` اگر خالی باشد) خوانده می‌شود.
3. هندلر ثبت‌شده با `setLinkNavigationHandler` صدا زده می‌شود؛ اگر هندلری نباشد یا مسیر خالی باشد هشدار داده می‌شود.
4. `flushSync()` اجرا می‌شود و `zen-action` اجرا نمی‌شود.

`setLinkNavigationHandler(handler | null)` تابع Cleanup idempotent برمی‌گرداند که فقط در صورت هنوز ثبت‌بودن همان هندلر، مقدار قبلی را بازمی‌گرداند. `getLinkNavigationHandler()` مقدار فعلی را می‌دهد.

## API

| نماد | امضا | توضیح |
|---|---|---|
| `initEventDelegation` | `(state: Record<string, unknown>, options?: InitEventDelegationOptions) => () => void` | ثبت listenerها روی `options.root ?? document` و بازگرداندن teardown (حذف listenerها + لغو تایمرها). `InitEventDelegationOptions = { root?: DelegationRoot }`؛ `DelegationRoot = Document \| ShadowRoot \| HTMLElement`. |
| `parseBinding` | `(rawBinding: string) => ParsedEventBinding` | `ParsedEventBinding = { eventName: string; modifiers: string[] }`؛ نام رویداد اولین بخش قبل از `.` است. |
| `checkKeyboardModifiers` | `(event: KeyboardEvent, modifiers: string[]) => boolean` | بررسی کلیدهای اصلاح‌کننده (AND) و کلیدهای خاص (OR). |
| `applyBehaviorModifiers` | `(event: Event, modifiers: string[], options?: ApplyBehaviorModifiersOptions) => boolean` | `ApplyBehaviorModifiersOptions = { element?: HTMLElement; listenerIsPassive?: boolean }`. شکل قدیمی `(event, modifiers, element?, listenerIsPassive?)` منسوخ است (`ZEN-DEPR-071`). |
| `extractListenerOptions` | `(modifiers: string[]) => AddEventListenerOptions` | `{ once, passive, capture }` را از modifierها می‌سازد. |
| `applyTimingModifiers` | `(handler: TimedHandler, modifiers: string[]) => TimedHandler & { cancel: () => void }` | `TimedHandler = (event: Event) => void`. |
| `registerEventModifier` / `unregisterEventModifier` / `hasEventModifier` / `getEventModifier` | — | مدیریت modifierهای سفارشی. |
| `clearEventModifiers` | `() => void` | **منسوخ** (`ZEN-DEPR-061`). |
| `setLinkNavigationHandler` / `getLinkNavigationHandler` | — | تزریق هندلر ناوبری `[zen-link]`. |
| `DELEGATED_EVENTS` / `PASSIVE_BY_DEFAULT_EVENTS` / `NON_BUBBLING_EVENTS` / `BUILTIN_MODIFIERS` | مجموعه‌های readonly | مقادیر جدول‌های بالا. |
| `resetPassiveWarnings` | `() => void` | فراموش‌کردن هشدارهای `.prevent` روی passive (برای تست/HMR). |
| `clearBindingCache` | `() => void` | جایگزینی WeakMap کش binding. |

### `DEFAULTS`

```ts
DEFAULTS = Object.freeze({ debounceMs: 250, throttleMs: 250 })
```

> **مغایرت شناخته‌شده:** این مقادیر صادر می‌شوند اما در `applyTimingModifiers`/`initEventDelegation` فعلی **مصرف نمی‌شوند**؛ مدت زمان‌بندی از عدد داخل modifier (`.debounce.300`) خوانده می‌شود و در صورت نبود عدد، `0` است. `InitEventDelegationOptions` نیز در حال حاضر فقط `root` دارد.

### Binding cache

- نتیجهٔ تجزیه برای هر عنصر بر اساس signature تمام attributeهای `zen-action` و `zen-action:*` کش می‌شود؛ تغییر attributeها cache همان عنصر را invalidate می‌کند.
- WeakMap است، پس با GC عنصر آزاد می‌شود؛ module-level و مشترک بین همهٔ نمونه‌های `initEventDelegation`.
- `clearBindingCache()` برای HMR/تست‌ها.

## خطاها و کدها

| کد | نماد | توضیح |
|---|---|---|
| `ZEN-907` | `INTERNAL_DEVELOPER_ERROR` | نام modifier خالی/نامعتبر، تلاش برای ثبت modifier built-in، handler غیرتابعی |

خطاهای زمان اجرا (اکشن ثبت‌نشده، پرتاب اکشن sync/async، خطای ارزیابی آرگومان یا modifier سفارشی) به‌جای throw، از `logger` و `reportError` (`@zenith/error-boundary`) گزارش می‌شوند و delegation را متوقف نمی‌کنند. خطای ارزیابی آرگومان مانع اجرای اکشن می‌شود.

## محدودیت‌ها و نکات

- `zen-action="..."` ساده فقط برای `click` و فاز bubble است؛ برای بقیهٔ رویدادها از `zen-action:<event>` استفاده کنید.
- نام modifierهای سفارشی نمی‌تواند شامل نقطه باشد و نمی‌تواند نام built-in را override کند.
- `preventDefault()` روی رویدادهای `PASSIVE_BY_DEFAULT_EVENTS` و bindingهای `.passive` قابل اجرا نیست؛ برای مهار اسکرول از CSS (`overscroll-behavior`/`touch-action`) استفاده کنید.
- `ARIA`/دسترسی‌پذیری یا تشخیص رویدادهای سفارشی بیرون از `DELEGATED_EVENTS` در این پکیج انجام نمی‌شود؛ برای رویداد جدید باید از listener مستقیم یا root سفارشی استفاده کرد.
- در تست‌های مرورگر/کیبورد/axe، پوشش کامل نیازمند اجرای fixtureهای مخزن است؛ این README قرارداد پیاده‌سازی فعلی است.

## مستندات مرتبط

- [`@zenith/actions`](../actions/README.md) — ثبت/بازیابی اکشن‌ها (`getAction`)
- [`@zenith/expressions`](../expressions/README.md) — ارزیابی آرگومان‌های اکشن
- [`@zenith/state`](../state/README.md) — `setCurrentPriority`/`isReadable`
- [`@zenith/scheduler`](../scheduler/README.md) — `flushSync`
- [`@zenith/error-boundary`](../error-boundary/README.md) — `reportError`
- [`@zenith/errors`](../errors/README.md) — `developerError`/`deprecate`
- [`@zenith/runtime`](../runtime/README.md) — استفاده از delegation در start/stop و تزریق هندلر `[zen-link]`
- [docs/OPTIONS-REFERENCE.md](../../docs/OPTIONS-REFERENCE.md)
- [README ریشه](../../README.md)

## مجوز

MIT
