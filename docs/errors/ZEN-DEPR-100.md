# ZEN-DEPR-100

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-100

## علت

API قدیمی `addField(name, initial, rules)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { addField } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `addField({ name, initial, rules })` استفاده کنید.

```ts
addField({ name, initial, rules })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-100) = `errorDocsUrl('ZEN-DEPR-100')`
