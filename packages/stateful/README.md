# @zenith/stateful

کامپوننت‌های خودمدیر (Stateful Components) — سه تگ سفارشی که وضعیت‌های `loading` / `error` / `empty` / `success`، `loading` دکمه‌های اکشن و `authenticated` / `guest` را خودکار مدیریت می‌کنند.

| کامپوننت | نقش |
|---|---|
| `<zen-resource-view config="$usersResource">` | نمایش کامل state machine یک Resource با keyed diffing و دکمهٔ retry |
| `<zen-action-button action="save" loading-text="...">` | دکمه‌ای که هنگام اجرای اکشن async خودکار `loading` می‌شود |
| `<zen-auth-view config="$auth">` | نمایش محتوای متمایز برای کاربر واردشده / مهمان |

## نصب و ورود

```bash
npm install @zenith/stateful
```

```ts
import {
  ZenithStatefulPlugin,
  processResourceView,
  processActionButton,
  processAuthView,
  installStatefulComponents, // منسوخ: ZEN-DEPR-026
} from '@zenith/stateful';
```

## شروع سریع

```ts test
import { Zen } from '@zenith/runtime';
import { ZenithStatefulPlugin } from '@zenith/stateful';

// مسیر canonical (#117) — یک بار در ابتدای اپ:
Zen.use(ZenithStatefulPlugin);
export const pluginName = ZenithStatefulPlugin.name; // 'zenith-stateful'
```

```html test
<zen-resource-view config="$usersResource" loading-text="صبر کنید..." empty-text="کاربری نیست" retry-text="تلاش دوباره">
  <template>
    <div zen-text="$item.name"></div>
  </template>
</zen-resource-view>

<zen-action-button action="save" loading-text="در حال ذخیره...">ذخیره</zen-action-button>

<zen-auth-view config="$auth">
  <template slot="authenticated">
    <p>خوش آمدید <span zen-text="$auth.user.name"></span></p>
  </template>
  <template slot="guest">
    <p>لطفاً وارد شوید</p>
  </template>
</zen-auth-view>
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `ZenithStatefulPlugin` | `ZenithPlugin` (`name: 'zenith-stateful'`) | پلاگین رسمی برای `Zen.use(...)`؛ سه تگ را در custom directive registry ثبت می‌کند |
| `processResourceView` | `(el, configAttr, context, state) => () => void` | پردازشگر `<zen-resource-view>` |
| `processActionButton` | `(el, configAttr, context, state?) => () => void` | پردازشگر `<zen-action-button>` |
| `processAuthView` | `(el, configAttr, context, state) => () => void` | پردازشگر `<zen-auth-view>` |
| `installStatefulComponents` | `() => () => void` | **منسوخ** (`ZEN-DEPR-026`، حذف در ۲.۰): همین ثبت را انجام می‌دهد و `Cleanup` idempotent برمی‌گرداند |

ثبت تکراری تگ‌هایی که از قبل در registry هستند با هشدار `logger.warn` نادیده گرفته می‌شود. هر سه پردازشگر SSR-safe هستند (بدون `document` ⇒ no-op).

## `<zen-resource-view>`

| attribute | پیش‌فرض | توضیح |
|---|---|---|
| `config` | — (اجباری) | ارجاع به Resource در context؛ با یا بدون `$` (`"$usersResource"` یا `"usersResource"`). مقدار باید نمونهٔ Resource (با `signal.get()` و `list(force?)`) باشد، نه خود signal آن |
| `loading-text` | `'در حال بارگذاری...'` | متن حالت loading |
| `empty-text` | `'موردی یافت نشد'` | متن حالت خالی |
| `retry-text` | `'تلاش مجدد'` | برچسب دکمهٔ retry |

- نیازمند یک `<template>` فرزند مستقیم است که در حالت `success` برای هر آیتم clone و با `$item` و `$index` بایند می‌شود؛ کلید هر آیتم `item.id` (در نبود آن ایندکس) است.
- اولویت انتخاب slot: `loading` فقط وقتی `data` هنوز `null`/`undefined` است (در refresh پس‌زمینه، دادهٔ قبلی نمایش داده می‌شود تا flicker نباشد) ← `error` ← `empty` (data خالی یا `[]`) ← `success` (آرایه یا شیء تکی).
- دکمهٔ retry درون `.zen-resource-retry` صدا می‌زند `resource.list(true)` (refresh اجباری).
- عناصر تولیدشده: `.zen-resource-loading` (`role="status"`, `aria-live="polite"`)، `.zen-resource-error` (`role="alert"`) + `.zen-resource-error-message` + دکمهٔ retry، `.zen-resource-empty`، `.zen-resource-item-wrapper` (فقط وقتی template چند فرزند top-level دارد).
- در حالت error، متن پیام از `resource.signal` (`state.error`) خوانده می‌شود.

## `<zen-action-button>`

| attribute | پیش‌فرض | توضیح |
|---|---|---|
| `action` | — (اجباری) | نام اکشن ثبت‌شده در `@zenith/actions` (`Zen.action(...)`) |
| `loading-text` | `'...'` | متن دکمه در حین اجرا |

- اکشن با `ActionContext` استاندارد `{ event, state, element }` صدا زده می‌شود.
- اگر اکشن Promise برگرداند، دکمه تا resolve/reject شدن `disabled` (یا `aria-disabled="true"` روی تگ غیر `button`) می‌شود، کلاس `zen-action-loading` می‌گیرد و متنش به `loading-text` تغییر می‌کند؛ کلیک‌های بعدی در حین loading نادیده گرفته می‌شوند.
- روی تگ غیر `<button>`، `role="button"` و `tabindex="0"` (در صورت نبود) تنظیم و کلیدهای Enter/Space هم پشتیبانی می‌شوند؛ برای `<button>` در صورت نبود `type` مقدار `type="button"` قرار می‌گیرد.
- کلیک با `preventDefault`/`stopPropagation` مدیریت می‌شود تا با `zen-action` سراسری دوبار اجرا نشود.
- اکشن ثبت‌نشده یا خطای اکشن با `logger.warn`/`logger.error` گزارش می‌شود و در هر دو حالت دکمه به حالت اولیه برمی‌گردد. `Cleanup` برگشتی listenerها را حذف و loading را ریست می‌کند.

## `<zen-auth-view>`

| attribute / فرزند | توضیح |
|---|---|
| `config` | ارجاع به `Auth` (با `signal.get()`) یا مستقیماً `Signal<AuthState>` (دارای `get`/`set`)؛ با یا بدون `$` |
| `<template slot="authenticated">` | محتوای کاربر واردشده (`state.isAuthenticated === true`) |
| `<template slot="guest">` | محتوای مهمان |

- slot فعال درون `div.zen-auth-slot` با `data-slot="authenticated|guest"` و با `walkAndBind` روی state والد رندر می‌شود؛ `$auth` در دسترس است.
- تغییر وضعیت، محتوای قبلی را dispose و محتوای جدید را رندر می‌کند؛ در نبود template برای slot فعلی، محتوا خالی می‌ماند (خطا نیست). هر دو template یا دست‌کم یکی باید وجود داشته باشد وگرنه با هشدار no-op می‌شود.

## مستندات مرتبط

- [ARCHITECTURE.md §۲](../../ARCHITECTURE.md)
- [README ریشه](../../README.md)

## مجوز

MIT
