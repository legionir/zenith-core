# ZEN-DEPR-080

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-080

## علت

API قدیمی `networkFirst(request, cacheName, timeout)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { networkFirst } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `networkFirst(request, { cacheName, timeout })` استفاده کنید.

```ts
networkFirst(request, { cacheName, timeout })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-080) = `errorDocsUrl('ZEN-DEPR-080')`
