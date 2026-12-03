# ZEN-DEPR-095

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-095

## علت

API قدیمی `validateField(value, rules, allValues)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { validateField } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `validateField(value, { rules, allValues })` استفاده کنید.

```ts
validateField(value, { rules, allValues })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-095) = `errorDocsUrl('ZEN-DEPR-095')`
