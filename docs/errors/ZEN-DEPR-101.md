# ZEN-DEPR-101

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-101

## علت

API قدیمی `addSignal(id, name, value)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { addSignal } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `addSignal(id, { name, value })` استفاده کنید.

```ts
addSignal(id, { name, value })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-101) = `errorDocsUrl('ZEN-DEPR-101')`
