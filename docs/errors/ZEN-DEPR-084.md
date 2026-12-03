# ZEN-DEPR-084

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-084

## علت

API قدیمی `cacheOnly(request, cacheName)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { cacheOnly } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `cacheOnly(request, { cacheName })` استفاده کنید.

```ts
cacheOnly(request, { cacheName })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-084) = `errorDocsUrl('ZEN-DEPR-084')`
