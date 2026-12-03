# ZEN-DEPR-072

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-072

## علت

API قدیمی `getCachedData(url, ttl)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { getCachedData } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `getCachedData(url, { ttl })` استفاده کنید.

```ts
getCachedData(url, { ttl })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-072) = `errorDocsUrl('ZEN-DEPR-072')`
