# ZEN-DEPR-082

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-082

## علت

API قدیمی `applyStrategy(name, request, cacheName, timeout)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { applyStrategy } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `applyStrategy(name, request, { cacheName, timeout })` استفاده کنید.

```ts
applyStrategy(name, request, { cacheName, timeout })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-082) = `errorDocsUrl('ZEN-DEPR-082')`
