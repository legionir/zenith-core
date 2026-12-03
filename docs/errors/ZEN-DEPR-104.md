# ZEN-DEPR-104

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-104

## علت

API قدیمی `addStaticFor(id, expr, itemCount)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { addStaticFor } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `addStaticFor(id, { expr, itemCount })` استفاده کنید.

```ts
addStaticFor(id, { expr, itemCount })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-104) = `errorDocsUrl('ZEN-DEPR-104')`
