# ZEN-DEPR-098

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-098

## علت

API قدیمی `validateWithLifecycle(values, rules, lifecycle, async)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { validateWithLifecycle } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `validateWithLifecycle(values, { rules, lifecycle, async })` استفاده کنید.

```ts
validateWithLifecycle(values, { rules, lifecycle, async })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-098) = `errorDocsUrl('ZEN-DEPR-098')`
