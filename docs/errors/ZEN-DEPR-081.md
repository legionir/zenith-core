# ZEN-DEPR-081

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-081

## علت

API قدیمی `cacheThenNetwork(request, cacheName, onUpdate)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { cacheThenNetwork } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `cacheThenNetwork(request, { cacheName, onUpdate })` استفاده کنید.

```ts
cacheThenNetwork(request, { cacheName, onUpdate })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-081) = `errorDocsUrl('ZEN-DEPR-081')`
