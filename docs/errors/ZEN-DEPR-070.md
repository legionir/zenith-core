# ZEN-DEPR-070

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-070

## علت

API قدیمی `readFetchCache(url, ttl)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { readFetchCache } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `readFetchCache(url, { ttl })` استفاده کنید.

```ts
readFetchCache(url, { ttl })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-070) = `errorDocsUrl('ZEN-DEPR-070')`
