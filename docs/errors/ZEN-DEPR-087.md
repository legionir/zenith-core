# ZEN-DEPR-087

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-087

## علت

API قدیمی `reportParityDivergence(directive, description, hint)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { reportParityDivergence } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `reportParityDivergence(directive, { description, hint })` استفاده کنید.

```ts
reportParityDivergence(directive, { description, hint })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-087) = `errorDocsUrl('ZEN-DEPR-087')`
