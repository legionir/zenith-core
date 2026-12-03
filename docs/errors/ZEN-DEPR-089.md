# ZEN-DEPR-089

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-089

## علت

API قدیمی `setColumnFilter(key, value, operator)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { setColumnFilter } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `setColumnFilter(key, { value, operator })` استفاده کنید.

```ts
setColumnFilter(key, { value, operator })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-089) = `errorDocsUrl('ZEN-DEPR-089')`
