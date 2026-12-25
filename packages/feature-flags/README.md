# @zenith/feature-flags

پرچم‌های ویژگی واکنشی با rollout پایدار و پشتیبانی SSR (لایهٔ L2، `#168`).

- `flag(name, def)` و `variant(name)` هر دو `ReadonlySignal` هستند و در قالب مستقیماً مصرف می‌شوند.
- rollout پایدار با هش FNV-1a روی `name:userId` (نتیجه برای یک کاربر ثابت است) یا حالت `random`.
- `override(name, value)` برای تست/پیش‌نمایش با `Cleanup` بازگردانی مقدار قبلی.
- `bootstrap` برای اولین رنگ بدون flicker در SSR و `persist` برای کش در `@zenith/storage`.

## نصب و ورود

```bash
npm install @zenith/feature-flags
```

```ts
import {
  createFlags, flagsPlugin, stableHashRollout, DEFAULTS,
  processFlag, processFlagVariant, setActiveFlags, getActiveFlags,
  type Flags, type FlagsOptions, type FlagValue, type FlagSource, type FlagContext,
} from '@zenith/feature-flags';
```

## شروع سریع

```ts test
import { createFlags, stableHashRollout, flagsPlugin } from '@zenith/feature-flags';

const flags = createFlags({
  source: {
    newCheckout: { enabled: true, rollout: 30, variant: 'A' },
    betaBanner: true,
  },
  context: { userId: 'user-42', roles: ['staff'] },
});

export const checkoutOn = flags.flag('newCheckout').get(); // boolean (rollout 30٪ پایدار)
export const checkoutVariant = flags.variant('newCheckout').get(); // 'A' | null
export const bucket = stableHashRollout('newCheckout', 'user-42'); // 0..99 ثابت

// در App: ارائهٔ مدیر با کلید zenith:flags
export const plugin = flagsPlugin({ source: { newCheckout: true } });
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `createFlags` | `(options: FlagsOptions) => Flags` | ساخت مدیر پرچم‌ها |
| `flagsPlugin` | `(options: FlagsOptions) => Plugin` | پلاگین رسمی `app.use(...)`؛ مدیر را با کلید `zenith:flags` provide می‌کند و در dispose آن را می‌بندد |
| `stableHashRollout` | `(name: string, userId: string) => number` | عدد پایدار `0..99` از `name:userId` (FNV-1a) |
| `DEFAULTS` | `Readonly<{ rollout, persist, storageKey, refreshInterval }>` | پیش‌فرض‌های منجمد |
| `processFlag` | `(el, expr) => Cleanup` | پردازشگر `zen-flag` |
| `processFlagVariant` | `(el, expr) => Cleanup` | پردازشگر `zen-flag-variant` |
| `setActiveFlags` / `getActiveFlags` | `(flags: Flags \| null)` / `() => Flags \| null` | ثبت مدیر فعال برای دایرکتیوها |

### گزینه‌های `FlagsOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `source` | `Record<string, FlagValue> \| ((ctx: FlagContext) => Promise<Record<string, FlagValue>>)` | — (اجباری) | منبع تعریف پرچم‌ها؛ تابع async با `refresh()` دوباره صدا زده می‌شود |
| `context` | `FlagContext` | `{}` | `{ userId?, roles?, ... }` برای rollout و ارسال به `source` |
| `rollout` | `'hash' \| 'random'` | `'hash'` | روش انتخاب کاربر در rollout درصدی |
| `persist` | `boolean` | `false` | کش داده‌ها در storage با `storageKey` |
| `storageKey` | `string` | `'zen.flags'` | کلید ذخیره‌سازی |
| `refreshInterval` | `number` (ms) | `0` | `> 0` ⇒ refresh دوره‌ای (فقط اگر `source` تابع باشد) |
| `bootstrap` | `Record<string, FlagValue>` | — | دادهٔ اولیهٔ SSR؛ اولویت بر `source`/کش دارد |
| `storage` | `ZenithStorage` | `createStorage({ namespace: '' })` | لایهٔ ذخیره‌سازی سفارشی |

### `FlagValue`

```ts
type FlagValue = boolean | { enabled: boolean; rollout?: number; variant?: string };
```

- `rollout` درصد `0..100` است؛ `>= 100` همیشه روشن، `<= 0` همیشه خاموش.
- در حالت `hash`، `userId` نبودن ⇒ `'anonymous'`.
- `variant` فقط در شکل شیئی قابل تعریف است (`variant()` برای مقدار boolean همیشه `null` است).

### متدهای `Flags`

| عضو | نوع | توضیح |
|---|---|---|
| `flag(name, def?)` | `ReadonlySignal<boolean>` | مقدار پرچم با پیش‌فرض `false`؛ در dev (`__ZENITH_DEV__ !== false`) پرچم تعریف‌نشدهٔ بدون `def` خطای `ZEN-2201` می‌دهد |
| `variant(name)` | `ReadonlySignal<string \| null>` | مقدار variant فعلی |
| `setContext(next)` | `(next: FlagContext) => void` | ادغام با context فعلی (کلیدهای جدید روی قبلی می‌آیند) |
| `override(name, value)` | `(name, value: FlagValue) => Cleanup` | override موقت؛ `Cleanup` مقدار قبلی را برمی‌گرداند |
| `refresh()` | `() => Promise<void>` | اجرای `source` تابع و به‌روزرسانی داده‌ها (و کش) |
| `dispose()` | `() => void` | پاک‌سازی cache، overrideها و تایمر (همچنین `Symbol.dispose`) |

## دایرکتیوها

برای فعال‌بودن پردازشگرها، مدیر را ثبت کنید: `setActiveFlags(flags)` (و در پایان `setActiveFlags(null)`).

```html test
<div zen-flag="newCheckout" zen-flag-default="false">
  <template zen-flag-else>
    <p>به‌زودی!</p>
  </template>
</div>
<section zen-flag-variant="newCheckout:A">نسخهٔ آزمایشی A</section>
```

| attribute | رفتار |
|---|---|
| `zen-flag="name"` | نمایش/پنهان‌سازی (`style.display`) بر اساس `flag(name, default)` |
| `<template zen-flag-else>` | فرزند `template` درون همان عنصر؛ محتوایش در div جایگزین کپی و در حالت خاموش نمایش داده می‌شود (پس از اعمال حذف می‌شود) |
| `zen-flag-variant="name:expected"` | نمایش فقط وقتی `variant(name)` برابر `expected` باشد؛ قالب بدون `:` نادیده گرفته می‌شود |
| `zen-flag-default="true\|1\|''"` | مقدار پیش‌فرض flag؛ هر مقدار دیگر `false` |

`Cleanup` هر پردازشگر effect را متوقف و عنصر جایگزین را حذف می‌کند.

## خطاها

| کد | معنی |
|---|---|
| `ZEN-2201` | پرچم تعریف‌نشده در حالت توسعه (وقتی `def` داده نشده) |
| `ZEN-2202` | شکست بارگذاری `source` (در `refresh()` یا خطای دسترسی به storage وقتی `persist: true`) |
