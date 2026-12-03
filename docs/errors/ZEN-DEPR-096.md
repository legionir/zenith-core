# ZEN-DEPR-096

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-096

## علت

API قدیمی `validateFieldAsync(value, rules, allValues, signal)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { validateFieldAsync } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `validateFieldAsync(value, { rules, allValues, signal })` استفاده کنید.

```ts
validateFieldAsync(value, { rules, allValues, signal })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-096) = `errorDocsUrl('ZEN-DEPR-096')`
