# ZEN-DEPR-097

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-097

## علت

API قدیمی `validateFormAsync(values, rules, signal)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { validateFormAsync } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `validateFormAsync({ values, rules, signal })` استفاده کنید.

```ts
validateFormAsync({ values, rules, signal })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-097) = `errorDocsUrl('ZEN-DEPR-097')`
