# ZEN-DEPR-079

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-079

## علت

API قدیمی `cacheFirst(request, cacheName)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { cacheFirst } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `cacheFirst(request, { cacheName })` استفاده کنید.

```ts
cacheFirst(request, { cacheName })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-079) = `errorDocsUrl('ZEN-DEPR-079')`
