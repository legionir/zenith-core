# DEC-059: مالکیت صریح computed در `@zenith/state` و الگوی رسمی override پرچم‌ها

- **وضعیت:** پذیرفته‌شده
- **تاریخ:** ۲۰۲۶-۱۲-۲۵
- **مرتبط:** #5، #6، #168، DEC-057، DEC-058

## زمینه

در دموهای کلینیک و انبار (DEC-057) دو تلهٔ API دیده شد:

1. در `@zenith/state` هر `computed()` به‌طور پیش‌فرض به Owner فعلی گره می‌خورد.
   اگر computed پرچمی اولین بار داخل اجرای یک effect ساخته شود، با اجرای مجدد
   آن effect (تغییر زبان/تم) dispose می‌شود و بعد از آن `override` بی‌اثر
   می‌شود، بدون خطا یا هشدار؛ خواندن computed فقط snapshot کهنه برمی‌گرداند.
2. در `@zenith/feature-flags` هیچ الگوی رسمی‌ای برای ترکیب `untrack` (تا رندر
   effect به پرچم وابسته نشود) و `flushSync` (تا state مشتق‌شده پس از
   `override` جا نیفتد) وجود نداشت؛ جا انداختن هرکدام ظاهراً کار می‌کرد و در
   تست بعدی می‌شکست.

## گزینه‌ها

1. **فقط مستندسازی و کار دور زدن در دموها** — رد شد: تله در خود API باقی
   می‌ماند و هر مصرف‌کننده باید دوباره کشفش کند.
2. **اصلاح مالکیت در feature-flags + گزینهٔ owner صریح در state + هشدار dev +
   الگوی مستند** — انتخاب شد: ریشهٔ مشکل از API برداشته می‌شود، مسیر فرار برای
   computedهای بلندعمر صریح است و اشتباه باقی‌مانده در dev دیده می‌شود.

## تصمیم و دلیل

1. **گزینهٔ `owner` در `computed()`**: امضای تابع به
   `computed(fn, { owner?: Owner | null })` گسترش یافت. `owner: null` computed
   را از Owner فعلی (از جمله effect در حال اجرا) جدا می‌کند؛ Owner صریح هم
   پشتیبانی می‌شود. پیش‌فرض بدون تغییر است تا رفتار موجود نشکند.
2. **هشدار dev برای خواندن کهنه**: `Computed` پرچم `_createdInEffect` را فقط
   وقتی ثبت می‌کند که Owner ارث‌بری شده و `getActiveEffect()` غیر-null بوده
   باشد. خواندن چنین computed پس از dispose، در حالت dev
   (`globalThis.__ZENITH_DEV__ !== false`) یک‌بار از طریق
   `logger.warnOnce('computed-disposed-in-effect', …)` هشدار می‌دهد و اشاره
   می‌کند از `computed(fn, { owner: null })` یا ساخت بیرون effect استفاده شود.
   رفتار snapshot خواندن حفظ شد تا تغییر breaking نباشد.
3. **مالکیت computedهای پرچم**: `createFlags` یک `createOwner(null)` اختصاصی
   می‌سازد و همهٔ `computed`های `flag()`/`variant()` را با `{ owner: computedOwner }`
   می‌سازد و در `dispose()` با `disposeOwner` آزاد می‌کند. بنابراین اولین خواندن
   داخل effect، پرچم را به آن effect گره نمی‌زند و override بعد از رندر مجدد کار
   می‌کند.
4. **الگوی رسمی `untrack` + `flushSync`** در README پکیج feature-flags مستند شد
   و تست `flags.test.ts` آن را پوشش می‌دهد: خواندن پرچم داخل effect با
   `untrack` و پس از `flags.override(...)` فراخوانی `flushSync()` تا computed
   مشتق‌شده همگام شود.

تست‌های واحد: `lifecycle-ownership.test.ts` (زنده‌ماندن computed با owner صریح
در اجرای مجدد effect + هشدار یک‌باره) و `flags.test.ts` (ساخت lazy داخل effect
و override پس از رندر + الگوی untrack/flushSync). هیچ تستی skip/ضعیف نشد.

## پیامدها

- مصرف‌کننده‌ها می‌توانند computed بلندعمر را صریحاً با `{ owner: null }` یا
  Owner دلخواه بسازند؛ رفتار پیش‌فرض سازگار مانده است.
- `@zenith/feature-flags` دیگر با رندر مجدد effect پرچم‌هایش را از دست نمی‌دهد و
  computedهای cacheشده با `dispose()` مدیر آزاد می‌شوند.
- هشدار dev در صورت خواندن snapshot کهنه از computed ساخته‌شده در effect ظاهر
  می‌شود؛ در production (`__ZENITH_DEV__ === false`) حذف می‌شود.
- هیچ publish واقعی npm انجام نشد (#66/#180 منتظر مالک).
