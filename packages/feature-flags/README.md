# @zenith/feature-flags

پرچم‌های ویژگی واکنشی (ایشوی `#168` — لایهٔ L2).

## API

| نماد | توضیح |
|---|---|
| `createFlags(options)` | ساخت مدیر flag با `flag(name, def)`، `variant(name)` (هر دو ReadonlySignal)، `setContext`، `override(name, value) → Cleanup`، `refresh()`، `dispose()` |
| `stableHashRollout(name, userId)` | rollout پایدار FNV-1a (۰..۹۹)؛ برای یک userId ثابت همیشه نتیجهٔ یکسان |
| `flagsPlugin(options)` | پلاگین رسمی `app.use(...)` (provide با کلید `zenith:flags`) |

## دایرکتیوها

| attribute | رفتار |
|---|---|
| `zen-flag="name"` | نمایش/پنهان بر اساس flag | 
| `zen-flag-else` | template fallback وقتی flag خاموش است |
| `zen-flag-variant="name:val"` | نمایش وقتی variant مساوی val است |
| `zen-flag-default="true|false"` | مقدار پیش‌فرض برای flag تعریف‌نشده |

## SSR bootstrap

`bootstrap` در options دادهٔ first-paint را نگه می‌دارد تا بدون flicker رندر شود. `persist:true` روی localStorage کش می‌کند و refresh رویدادی flagها را به‌روز می‌کند.

## پرچم‌ها در effect و override

سیگنال‌های `flag()`/`variant()` متعلق به خود مدیر پرچم‌ها هستند و اگر اولین بار
داخل یک effect خوانده شوند (مثلاً در تابع render) با اجرای مجدد effect از بین
نمی‌روند؛ **override** بعد از رندر همچنان اثر می‌گذارد.

الگوی رسمی وقتی می‌خواهید تغییر پرچم، effect رندر را خودکار دوباره اجرا نکند:

```ts
import { effect, untrack } from '@zenith/state';
import { flushSync } from '@zenith/scheduler';

effect(() => {
  const rows = table.rows.get(); // وابستگی‌های واقعی رندر
  // لازم است: خواندن پرچم داخل effect، آن را وابستهٔ effect می‌کند؛ برای رندر
  // دستی (پس از override) خواندن را untrack کنید.
  untrack(() => render(rows, flags.flag('bulk').get()));
});

function setFlag(name: string, value: boolean) {
  undo = flags.override(name, value);
  // لازم است: پس از override اثر نباشد که state مشتق‌شده (computed/effect) قبل
  // از خواندن یا رندر دستی جا بیفتد؛ flushSync آن را همگام می‌کند.
  flushSync();
  renderCurrent();
}
```

اگر effect رندر را با `untrack` نمی‌بندید، خواندن `flag()` خودش باعث اجرای مجدد
effect پس از override می‌شود و `flushSync` همچنان برای همگام‌شدن state مشتق‌شده
لازم است.

## خطاها

- `ZEN-2201` پرچم تعریف‌نشده (dev)  
- `ZEN-2202` بارگذاری source شکست
