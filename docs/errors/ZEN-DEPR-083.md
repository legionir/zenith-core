# ZEN-DEPR-083

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-083

## علت

API قدیمی `staleWhileRevalidate(request, cacheName)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { staleWhileRevalidate } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `staleWhileRevalidate(request, { cacheName })` استفاده کنید.

```ts
staleWhileRevalidate(request, { cacheName })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-083) = `errorDocsUrl('ZEN-DEPR-083')`
