# @zenith/transition

سیستم انیمیشن enter/leave زنیت — موتور کلاس‌محور CSS (`createTransition`) برای `zen-if`/`zen-for` و مسیر مجزای Web Animations API (`zenAnimate` + دایرکتیو `zen-animate` با یازده preset آماده).

- **موتور مبنا:** `createTransition(name, options)` یک کنترلر قابل‌استفادهٔ مجدد با `enter(el)`/`leave(el)` (برگرداندن `TransitionRun` با `.finished` و `.cancel()`) و `dispose()` می‌سازد.
- کلاس‌های پیش‌فرض: `<name>` + `zen-enter-from`/`zen-enter-active`/`zen-enter-to` و `zen-leave-from`/`zen-leave-active`/`zen-leave-to`؛ در دو `requestAnimationFrame` از `from` به `to` سوییچ می‌شود.
- پایان با رویداد `transitionend`/`animationend` خودِ عنصر (نه فرزندان)، با بررسی `elapsedTime` در برابر طولانی‌ترین مدت محاسبه‌شده از `getComputedStyle`، و تایمر fallback؛ در تب پس‌زمینه هم `finished` معلق نمی‌ماند.
- `prefers-reduced-motion` و محیط SSR: transition حرکتی اجرا نمی‌شود و همهٔ callbackها (`onBefore*`/`onAfter*`/`onComplete`) بلافاصله صدا زده می‌شوند.
- `zenAnimate(el, config)` روی `Element.animate()` سوار است؛ در نبود `el.animate` (SSR/مرورگر قدیمی) بی‌صدا resolve می‌شود؛ `fill: 'forwards'` + `commitStyles()` + `cancel()` پس از پایان.
- `DEFAULTS` منجمد: `{ duration: 300, easing: 'ease', delay: 0 }` (مربوط به مسیر `animate`/`zenAnimate`؛ `createTransition` فقط `duration` را می‌گیرد).

## نصب و ورود

```bash
npm install @zenith/transition
```

```ts
import {
  createTransition,
  enterTransition, leaveTransition, isTransitioning, cancelTransition,
  TRANSITION_NAMES, validateEasing, animateGroup,
  animate, animateEnter, animateLeave, runRouteTransition,
  zenAnimate, prefersReducedMotion, ANIMATE_PRESETS, parseAnimateAttr, processAnimate,
  DEFAULTS,
  type TransitionController, type TransitionRun, type TransitionOptions, type TransitionClasses,
  type ZenAnimateConfig, type AnimateCallOptions, type AnimateDirectionOptions, type AnimateGroupOptions,
} from '@zenith/transition';
```

## شروع سریع

```ts test
import {
  createTransition,
  zenAnimate,
  animate,
  animateEnter,
  animateLeave,
  runRouteTransition,
  isTransitioning,
  cancelTransition,
  parseAnimateAttr,
  processAnimate,
  ANIMATE_PRESETS,
  TRANSITION_NAMES,
  validateEasing,
  DEFAULTS,
  type TransitionController,
  type TransitionRun,
  type AnimateCallOptions,
} from '@zenith/transition';

export async function fadeIn(el: HTMLElement): Promise<void> {
  const fade: TransitionController = createTransition('fade', {
    duration: 300,
    onAfterEnter: (element) => {
      void element;
    },
  });
  try {
    const run: TransitionRun = fade.enter(el);
    await run.finished; // هم پس از پایان طبیعی و هم پس از cancel resolve می‌شود
  } finally {
    fade.dispose();
  }
}

export async function leaveWithCancel(el: HTMLElement): Promise<void> {
  const slide = createTransition('slide', { duration: 250 });
  const run = slide.leave(el);
  setTimeout(() => run.cancel(), 100);
  await run.finished;
  slide.dispose();
}

export async function routes(outEl: HTMLElement | null, inEl: HTMLElement | null): Promise<void> {
  await runRouteTransition({ outEl, inEl }, { name: 'fade', duration: 200, mode: 'out-in' });
}

export async function animations(el: HTMLElement): Promise<void> {
  const opts: AnimateCallOptions = {
    keyframes: ANIMATE_PRESETS.slideUp!,
    duration: 250,
    easing: validateEasing('ease-out'),
    onFinish: () => {},
  };
  await animate(el, opts);
  await zenAnimate(el, { keyframes: ANIMATE_PRESETS.fadeIn!, duration: 250, respectReducedMotion: true });
  await animateEnter(el, { name: 'fade', duration: 200 }).finished;
  await animateLeave(el, { name: 'fade', duration: 200 }).finished;
  const disposeAnimate = processAnimate(el, 'bounce,duration:600,easing:ease-in-out');
  disposeAnimate();
}

export const parsed = parseAnimateAttr('slideUp,duration:500,easing:ease-in');
export const names: string[] = [...TRANSITION_NAMES];
export const moving: boolean = isTransitioning(document.createElement('div'));
cancelTransition(document.createElement('div'));
export const defaults = DEFAULTS; // { duration: 300, easing: 'ease', delay: 0 }
```

```html test
<div zen-if="$visible" zen-transition="fade">...</div>
<div zen-animate="slideUp,duration:500,easing:ease-in-out">...</div>
```

CSS نمونه که باید خودتان تعریف کنید:

```css
.fade.zen-enter-from { opacity: 0; }
.fade.zen-enter-active { transition: opacity 0.3s; }
.fade.zen-enter-to { opacity: 1; }
.fade.zen-leave-from { opacity: 1; }
.fade.zen-leave-active { transition: opacity 0.3s; }
.fade.zen-leave-to { opacity: 0; }
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `createTransition` | `(name: string, options?: TransitionOptions) => TransitionController` | موتور مبنا؛ `enter(el)`/`leave(el)` → `TransitionRun`، `dispose()` همهٔ اجراهای فعال را لغو و کنترلر را غیرقابل‌استفاده می‌کند |
| `isTransitioning` | `(el: HTMLElement) => boolean` | آیا عنصر کلاس `zen-enter-active` یا `zen-leave-active` دارد |
| `cancelTransition` | `(el: HTMLElement) => void` | حذف همهٔ کلاس‌های موقت transition از عنصر |
| `enterTransition` | `(el, options: LegacyDirectionOptions) => () => void` | **منسوخ** (`ZEN-DEPR-002`) → `createTransition(name, { duration }).enter(el)`؛ امضای positional با `ZEN-DEPR-002` |
| `leaveTransition` | `(el, options: LegacyDirectionOptions) => () => void` | **منسوخ** (`ZEN-DEPR-003`) → `createTransition(...).leave(el)` |
| `animateGroup` | `(elements: HTMLElement[], options: AnimateGroupOptions) => Promise<void>` | **منسوخ** (`ZEN-DEPR-004`) — اجرای گروهی با تأخیر پلکانی روی یک کنترلر مشترک؛ امضای positional با `ZEN-DEPR-004` |
| `animate` | `(el: HTMLElement, options: AnimateCallOptions) => Promise<void>` | انیمیشن WAAPI با گزینه‌ها؛ امضای positional `(el, keyframes, duration, easing, delay, fill, onFinish)` با `ZEN-DEPR-039` منسوخ است |
| `animateEnter` / `animateLeave` | `(el: HTMLElement, options?: AnimateDirectionOptions) => TransitionRun` | وارد/خارج کردن با `createTransition` و `onFinish`؛ امضاهای positional با `ZEN-DEPR-040/041` منسوخ‌اند |
| `runRouteTransition` | `({ outEl, inEl }, options?: { name?; duration?; mode?: 'out-in' \\| 'in-out' }) => Promise<void>` | انتقال بین دو صفحه؛ پیش‌فرض `name: 'fade'`, `duration: 200`, `mode: 'out-in'`؛ در `out-in` ابتدا `leave` و حذف `outEl` سپس `enter`؛ در `in-out` هم‌زمان؛ `prefers-reduced-motion` را رعایت می‌کند؛ امضای positional منسوخ است |
| `zenAnimate` | `(el: HTMLElement, config: ZenAnimateConfig) => Promise<void>` | انیمیشن WAAPI با preset/keyframes؛ امضای قدیمی `(el, keyframes, options?)` با `ZEN-DEPR-085` منسوخ است |
| `prefersReducedMotion` | `(doc?: Document) => boolean` | re-export از `@zenith/a11y` (پیاده‌سازی یگانه در `@zenith/shared`) |
| `ANIMATE_PRESETS` | `Record<string, Keyframe[]>` | یازده preset: `fadeIn`, `fadeOut`, `slideUp`, `slideDown`, `slideLeft`, `slideRight`, `scaleIn`, `scaleOut`, `bounce`, `shake`, `rotate` |
| `parseAnimateAttr` | `(value: string) => ParsedAnimateAttr` | تجزیهٔ `zen-animate` به `{ preset, keyframes, options }`؛ preset ناشناخته throw می‌کند |
| `processAnimate` | `(el, attrValue, _context?) => () => void` | پردازشگر دایرکتیو `zen-animate`؛ attribute را حذف و انیمیشن را fire-and-forget اجرا می‌کند (no-op dispose) |
| `TRANSITION_NAMES` | `Set<string>` | نام‌های شناخته‌شده: `fade`, `slide`, `scale`, `slide-fade` |
| `validateEasing` | `(easing: string) => EffectTiming['easing']` | easing معتبر (builtin، `cubic-bezier(...)` یا `steps(n, start\\|end)`) برمی‌گرداند؛ وگرنه `'ease'` |
| `DEFAULTS` | `Readonly<{ duration: 300, easing: 'ease', delay: 0 }>` | پیش‌فرض‌های منجمد (جدول پایین) |

### گزینه‌های `TransitionOptions` (`createTransition(name, options?)`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `duration` | `number` (ms) | `300` | مدت fallback برای پایان transition (اگر رویداد CSS نرسد) |
| `name` | `string` | آرگومان اول `createTransition` | نام transition (به‌عنوان کلاس نیز به عنصر اضافه می‌شود) |
| `classes` | `TransitionClasses` | `zen-enter-from/active/to` و `zen-leave-from/active/to` | جایگزینی کلاس‌ها؛ کلیدها: `enterFrom`, `enterActive`, `enterTo`, `leaveFrom`, `leaveActive`, `leaveTo` |
| `onComplete` | `() => void` | — | callback سازگاری که پس از پایان موفق (یا در reduced-motion بی‌درنگ) صدا زده می‌شود |
| `onBeforeEnter` / `onAfterEnter` | `(el: HTMLElement) => void` | — | هوک‌های پیش/پس از ورود |
| `onBeforeLeave` / `onAfterLeave` | `(el: HTMLElement) => void` | — | هوک‌های پیش/پس از خروج |

`TransitionRun`: `{ readonly finished: Promise<void>; cancel(): void }` — `cancel()` اجرا را لغو و کلاس‌ها را به وضعیت قبل برمی‌گرداند؛ `finished` در هر دو حالت resolve می‌شود. اجرای new روی همان عنصر با همان کنترلر، اجرای قبلی را لغو می‌کند.

### گزینه‌های `AnimateCallOptions` (`animate`) و `ZenAnimateConfig` (`zenAnimate`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `keyframes` | `Keyframe[]` | — (اجباری) | keyframeها (در `zenAnimate`/`animate` اجباری؛ از `ANIMATE_PRESETS` قابل انتخاب) |
| `duration` | `number` (ms) | `300` | مدت انیمیشن |
| `easing` | `string` | `'ease'` | در `animate` با `validateEasing` اعتبارسنجی می‌شود |
| `delay` | `number` (ms) | `0` | تأخیر شروع |
| `fill` | `FillMode` | `'forwards'` | در `animate`؛ در `zenAnimate` همیشه `'forwards'` تحمیل و پس از پایان `commitStyles()` می‌شود |
| `onFinish` | `() => void` | — | فقط `animate`/`animateEnter`/`animateLeave` — پس از پایان موفق |
| `respectReducedMotion` | `boolean` | `true` | فقط `zenAnimate`: با فعال بودن reduced-motion، فریم آخر بلافاصله اعمال و انیمیشن با duration صفر اجرا/commit می‌شود |

`AnimateDirectionOptions` (`animateEnter`/`animateLeave`): `{ name?: string; duration?: number; easing?: string; onFinish?: () => void }` (پیش‌فرض‌ها: `name: 'fade'`, `duration: 300`). `AnimateGroupOptions`: `{ direction: 'enter' | 'leave'; name: string; duration?: number; staggerDelay?: number }` (پیش‌فرض `duration: 300`, `staggerDelay: 50`).

### `DEFAULTS`

| کلید | پیش‌فرض | توضیح |
|---|---|---|
| `duration` | `300` | میلی‌ثانیه (مسیر `animate`/`zenAnimate`) |
| `easing` | `'ease'` | منحنی پیش‌فرض |
| `delay` | `0` | میلی‌ثانیه |

### دایرکتیو `zen-animate`

| فرمت مقدار | مثال | توضیح |
|---|---|---|
| فقط نام preset | `zen-animate="slideUp"` | keyframes از `ANIMATE_PRESETS` (کلیدهای `options` از `{ duration: 300, easing: 'ease', fill: 'forwards' }` شروع می‌شوند) |
| preset + گزینه‌ها | `zen-animate="bounce,duration:600,easing:ease-in-out"` | بخش‌ها با `,` و گزینه‌ها با `key:value` |

گزینه‌های قابل‌تشخیص: `duration`, `delay`, `endDelay`, `playbackRate`, `iterations` (`Infinity` پشتیبانی می‌شود)، `iterationStart`, `easing`, `direction`. کلید ناشناخته یا بخش بدفرم با `logger.warn` نادیده گرفته می‌شود؛ مقدار خالی یا preset ناشناخته در `parseAnimateAttr` خطای `RUNTIME_DIRECTIVE_EXPRESSION_FAILED` می‌دهد (در `processAnimate` هشدار و no-op). `processAnimate` در SSR (نبود `el.animate`) بی‌صدا no-op است.

### دایرکتیو `zen-transition`

```html test
<section zen-if="$open" zen-transition="fade">
  <p zen-text="$message"></p>
</section>
```

انتقال `enter`/`leave` را هنگام افزودن/حذف عنصر توسط `zen-if` و `zen-for` با کلاس‌های `zen-enter-*`/`zen-leave-*` اجرا می‌کند. `prefers-reduced-motion` و transition مسیر روت در `createTransition` و `runRouteTransition` رعایت می‌شوند (`#133`).

## مستندات مرتبط

- [docs/packages/transition.md](../../docs/packages/transition.md)
- [ARCHITECTURE.md §۳](../../ARCHITECTURE.md)
- [`@zenith/a11y`](../a11y/README.md)
- [`@zenith/router`](../router/README.md)
- [README ریشه](../../README.md)

## مجوز

MIT
