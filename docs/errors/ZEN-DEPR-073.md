# ZEN-DEPR-073

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-073

## علت

API قدیمی `setCachedData(url, data, tags)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { setCachedData } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `setCachedData(url, data, { tags })` استفاده کنید.

```ts
setCachedData(url, data, { tags })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-073) = `errorDocsUrl('ZEN-DEPR-073')`
