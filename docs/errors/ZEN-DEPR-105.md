# ZEN-DEPR-105

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-105

## علت

API قدیمی `recordResourceDestroy(name, url, stack)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { recordResourceDestroy } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `recordResourceDestroy(name, { url, stack })` استفاده کنید.

```ts
recordResourceDestroy(name, { url, stack })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-105) = `errorDocsUrl('ZEN-DEPR-105')`
