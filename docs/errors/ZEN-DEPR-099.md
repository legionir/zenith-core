# ZEN-DEPR-099

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-099

## علت

API قدیمی `moveItem(fieldName, from, to)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { moveItem } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `moveItem(fieldName, { from, to })` استفاده کنید.

```ts
moveItem(fieldName, { from, to })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-099) = `errorDocsUrl('ZEN-DEPR-099')`
