# @zenith/notifications

سیستم اعلان استاندارد زنیت — toastهای واکنشی (با صف/persistent/ادغام تکراری و تایمر قابل‌توقف)، دیالوگ‌های دسترس‌پذیر `showAlert` / `showConfirm` / `openDialog` و رندر DOM با ARIA و focus trap (`#98`, `#132`).

- تایمر بستن خودکار روی hover/focus متوقف و سپس ادامه می‌یابد (`pauseAutoDismiss`/`resumeAutoDismiss`).
- `maxVisible` + صف: اعلان‌های اضافه صف می‌شوند و با بسته‌شدن قبلی‌ها بیرون می‌آیند.
- `deduplicate`: اعلان هم‌متن و هم‌نوع ادغام و `count` آن زیاد می‌شود.
- ARIA: `role="alert|status"`، `aria-live="assertive|polite"`، `aria-atomic`؛ دیالوگ‌ها `role="alertdialog"`، `aria-modal` و focus trap.
- `prefers-reduced-motion` رعایت می‌شود (`data-zen-reduced-motion="true"`).

## نصب و ورود

```bash
npm install @zenith/notifications
```

```ts
import {
  DEFAULTS,
  notify, toasts, dismissNotification, clearAllNotifications,
  showAlert, showConfirm, openDialog,
  pauseAutoDismiss, resumeAutoDismiss, isAutoDismissPaused, autoDismissRemaining,
  getVisibleNotifications, getQueuedNotifications, getNotificationsByPosition,
  setNotificationDefaults, getNotificationDefaults,
  notificationsAPI, handleNotifyDirective,
  renderAccessibleToast, renderAccessibleDialog, createDialogFocusTrap,
  type Notification, type NotificationType, type NotificationPosition,
  type NotifyOptions, type AlertOptions, type ConfirmOptions,
  type DialogHandle, type DialogFocusTrap, type DialogFocusTrapOptions,
} from '@zenith/notifications';
```

## شروع سریع

```ts test
import {
  notify,
  toasts,
  dismissNotification,
  pauseAutoDismiss,
  resumeAutoDismiss,
  autoDismissRemaining,
  showConfirm,
  setNotificationDefaults,
  DEFAULTS,
} from '@zenith/notifications';

setNotificationDefaults({ position: 'top-right', duration: 4000 });

const id: string = notify('سفارش ثبت شد', {
  type: 'success',
  title: 'موفق',
  dismissLabel: 'بستن', // نام دسترس‌پذیر دکمهٔ بستن (پیش‌فرض: «بستن اعلان»)
  actions: [{ label: 'پیشخوان', onClick: () => {} }],
});
toasts.error('اتصال به سرور قطع شد');

const paused: boolean = pauseAutoDismiss(id);
const remaining: number | null = autoDismissRemaining(id);
if (paused) resumeAutoDismiss(id);
dismissNotification(id);

export async function confirmDelete(): Promise<boolean> {
  return showConfirm({
    title: 'حذف مورد',
    message: 'آیا مطمئن هستید؟',
    confirmText: 'حذف',
    cancelText: 'انصراف',
    type: 'warning',
  });
}

export const defaultDuration = DEFAULTS.duration; // 3000 (ms)
```

```html test
<button zen-notify:success="ذخیره شد">ذخیره</button>
<button zen-notify:error="خطا در ارسال">ارسال</button>
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `notify` | `(message: string, options?: NotifyOptions) => string` | افزودن toast و برگرداندن `id`؛ در صورت پر بودن `maxVisible` در صف قرار می‌گیرد |
| `toasts.success` / `toasts.error` / `toasts.warning` / `toasts.info` | `(message, options?) => string` | میان‌بُر `notify` با `type` ثابت |
| `dismissNotification` | `(id: string) => void` | بستن اعلان، آزادکردن جایگاه صف و روشن‌کردن تایمر بعدی |
| `clearAllNotifications` | `() => void` | پاک‌کردن همهٔ تایمرها، صف و اعلان‌های نمایان |
| `showAlert` | `(options: AlertOptions \| string) => Promise<void>` | دیالوگ هشدار **canonical**؛ پس از تأیید کاربر resolve می‌شود (بدون DOM هم امن است و فقط state را صف می‌کند) |
| `showConfirm` | `(options: ConfirmOptions \| string) => Promise<boolean>` | دیالوگ تأیید **canonical**؛ نتیجهٔ کاربر `true`/`false` |
| `alert` | `(options) => Promise<void>` | **منسوخ** (`ZEN-DEPR-052`) → `showAlert` |
| `confirm` | `(options) => Promise<boolean>` | **منسوخ** (`ZEN-DEPR-053`) → `showConfirm` |
| `openDialog` | `(options, opts?) => DialogHandle` | ساخت دیالوگ DOM با دکمه‌های داخلی، focus trap و بستن با Escape؛ بدون `document` ⇒ خطای توسعه `ZEN-907` |
| `pauseAutoDismiss` | `(id: string) => boolean` | توقف تایمر و ذخیرهٔ زمان باقی‌مانده |
| `resumeAutoDismiss` | `(id: string) => boolean` | ادامهٔ تایمر از همان نقطه (اگر باقی‌مانده صفر باشد، dismiss می‌شود) |
| `isAutoDismissPaused` | `(id: string) => boolean` | آیا تایمر معلق است |
| `autoDismissRemaining` | `(id: string) => number \| null` | میلی‌ثانیهٔ باقی‌مانده؛ `null` اگر تایمری نیست |
| `getVisibleNotifications` | `() => Notification[]` | اعلان‌های در حال نمایش |
| `getQueuedNotifications` | `() => Notification[]` | اعلان‌های در صف |
| `getNotificationsByPosition` | `() => ReadonlySignal<Record<NotificationPosition, Notification[]>>` | computed گروه‌بندی‌شده بر اساس موقعیت |
| `setNotificationDefaults` | `(options: Partial<NotifyOptions>) => void` | ادغام پیش‌فرض‌های سراسری |
| `getNotificationDefaults` | `() => NotifyOptions` | خواندن پیش‌فرض‌های فعلی |
| `notificationsAPI` | `object` | API یکجا برای یکپارچگی (`notify`, `dismiss`, `clearAll`, `toasts`, `showAlert`, `showConfirm`, `alert`, `confirm`, `getNotifications`, `getQueued`, `getAlerts`, `getConfirms`, `setDefaults`) |
| `handleNotifyDirective` | `(element, type, message, options?) => void` | اتصال کلیک به `notify` برای دایرکتیو `zen-notify` |
| `renderAccessibleToast` | `(notification: Notification, doc?: Document) => HTMLElement` | ساخت عنصر toast دسترس‌پذیر (با `dispose` برای آزادسازی listenerها) |
| `renderAccessibleDialog` | `(options, idPrefix?: string, doc?: Document) => HTMLElement` | ساخت عنصر `alertdialog` با `aria-labelledby`/`aria-describedby` |
| `createDialogFocusTrap` | `(container: HTMLElement, options?: DialogFocusTrapOptions) => DialogFocusTrap` | trap فوکوس دیالوگ (بر پایهٔ `@zenith/a11y`) |
| `DEFAULTS` | `Readonly<object>` | پیش‌فرض‌های منجمد (جدول زیر) |

### پیش‌فرض‌ها (`DEFAULTS`)

| کلید | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `type` | `NotificationType` | `'info'` | نوع پیش‌فرض toast |
| `duration` | `number` (ms) | `3000` | مدت نمایش خودکار (برای `persistent` یا `<= 0` تایمر ساخته نمی‌شود) |
| `position` | `NotificationPosition` | `'top-left'` | موقعیت پیش‌فرض |
| `dismissible` | `boolean` | `true` | نمایش دکمهٔ بستن |
| `maxVisible` | `number` | `5` | حداکثر اعلان هم‌زمان؛ `0` = بی‌نهایت |
| `deduplicate` | `boolean` | `false` | ادغام اعلان‌های هم‌متن/هم‌نوع |

### گزینه‌های `NotifyOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `type` | `'success' \| 'error' \| 'warning' \| 'info'` | `DEFAULTS.type` | نوع اعلان |
| `title` | `string` | — | عنوان (bold در نمایش) |
| `duration` | `number` (ms) | `DEFAULTS.duration` | مدت نمایش |
| `position` | `NotificationPosition` | `DEFAULTS.position` | یکی از `top-left`, `top-right`, `top-center`, `bottom-left`, `bottom-right`, `bottom-center` |
| `persistent` | `boolean` | `false` | بدون auto-dismiss |
| `dismissible` | `boolean` | `DEFAULTS.dismissible` | دکمهٔ بستن |
| `dismissLabel` | `string` | `'بستن اعلان'` (در `renderAccessibleToast`) | نام دسترس‌پذیر (`aria-label`) دکمهٔ بستن برای بومی‌سازی (DEC-060)؛ از `defaultOptions` هم به ارث می‌رسد |
| `actions` | `Array<{ label: string; onClick: () => void }>` | — | دکمه‌های اکشن سفارشی |
| `maxVisible` | `number` | `DEFAULTS.maxVisible` | سقف نمایان (روی مقدار فعلی اعمال می‌شود) |
| `deduplicate` | `boolean` | `DEFAULTS.deduplicate` | ادغام با اعلان موجود |

`Notification` (آیتم خروجی state): `{ id, type, message, title?, duration, position, createdAt, persistent?, dismissLabel?, actions?, role, ariaLive, ariaAtomic, dismissible, count, reducedMotion }`.
`role` برای `error`/`warning` برابر `'alert'` و برای بقیه `'status'` است؛ `ariaLive` فقط برای `error` برابر `'assertive'` و بقیه `'polite'`.

### گزینه‌های `AlertOptions` / `ConfirmOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `title` | `string` | — | عنوان دیالوگ |
| `message` | `string` | — (اجباری) | متن پیام (در `showAlert`/`showConfirm` می‌توانید به‌جای شیء، رشته بدهید) |
| `type` | `NotificationType` | `'info'` در alert؛ `'warning'` در confirm | نوع |
| `closeText` | `string` | `'بستن'` | برچسب دکمهٔ alert |
| `confirmText` | `string` | `'تایید'` | برچسب دکمهٔ تأیید (`ConfirmOptions`) |
| `cancelText` | `string` | `'انصراف'` | برچسب دکمهٔ انصراف (`ConfirmOptions`) |
| `focusTrap` | `boolean` | `true` در مسیر DOM | فعال‌سازی focus trap |

### `openDialog(options, opts?)`

| پارامتر | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `options.kind` | `'alert' \| 'confirm'` | — | نوع دیالوگ (دکمهٔ confirm یا cancel اضافه می‌شود) |
| `opts.doc` | `Document` | `document` | سند هدف |
| `opts.idPrefix` | `string` | `zen_dialog_<id>` | پیشوند idهای `aria-*` |
| `opts.container` | `HTMLElement` | `doc.body` | محل درج |
| `opts.focusTrap` | `boolean` | `options.focusTrap ?? true` | فعال‌سازی trap |

`DialogHandle`: `{ id, element, trap, close(), dispose() }`؛ `close()` trap را غیرفعال و دیالوگ را حذف می‌کند (فوکوس به عنصر قبلی برمی‌گردد)؛ `dispose()` idempotent است. کلیک روی دکمه‌های `[data-zen-dialog-confirm]`/`[data-zen-dialog-cancel]` و کلید `Escape` دیالوگ را می‌بندند.

```ts test
import { openDialog, type DialogHandle } from '@zenith/notifications';

export function openDeleteDialog(): DialogHandle {
  const dialog = openDialog(
    { kind: 'confirm', title: 'حذف', message: 'آیا مطمئن هستید؟', confirmText: 'حذف', cancelText: 'انصراف' },
    { container: document.body, focusTrap: true },
  );
  dialog.element
    .querySelector('[data-zen-dialog-confirm]')
    ?.addEventListener('click', () => dialog.close());
  return dialog;
}
```

### دایرکتیو `zen-notify`

```html test
<button zen-notify:success="عملیات موفق بود">ذخیره</button>
<button zen-notify:warning="این عملیات برگشت‌پذیر نیست">ادامه</button>
```

> runtime به‌صورت خودکار `zen-notify` را dispatch نمی‌کند؛ با `registerLazyDirective` (یا صدا زدن مستقیم `handleNotifyDirective`) وصل کنید:

```ts test
import { registerLazyDirective } from '@zenith/runtime';

registerLazyDirective({
  name: 'zen-notify',
  match: { attribute: 'zen-notify' },
  load: () => import('@zenith/notifications'),
  processExport: 'handleNotifyDirective',
});
```

## دسترس‌پذیری

- `renderAccessibleToast`: `role`/`aria-live`/`aria-atomic`، دکمهٔ بستن با `aria-label` برابر `notification.dismissLabel ?? 'بستن اعلان'` (برای بومی‌سازی از `dismissLabel` استفاده کنید؛ DEC-060)، رویدادهای `mouseenter`/`mouseleave`/`focusin`/`focusout` برای توقف/ادامهٔ تایمر، و نمایش تعداد ادغام به‌صورت `(×N)`.
- `renderAccessibleDialog`: `role="alertdialog"`، `aria-modal="true"`، `aria-labelledby` (در صورت وجود عنوان) یا `aria-label` و `aria-describedby`.
- `createDialogFocusTrap` روی `a11y` سوار است و `escapeDeactivates` را `false` می‌کند چون Escape را خود دیالوگ مدیریت می‌کند.

## مستندات مرتبط

- [ARCHITECTURE.md §۳](../../ARCHITECTURE.md)
- [README ریشه](../../README.md)
- [`@zenith/a11y`](../a11y/README.md)

## مجوز

MIT
