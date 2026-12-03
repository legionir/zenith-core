# ZEN-DEPR-068

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-068

## علت

API قدیمی `raceWithTimeout(promise, timeoutMs)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { raceWithTimeout } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `raceWithTimeout(promise, { timeoutMs })` استفاده کنید.

```ts
raceWithTimeout(promise, { timeoutMs })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-068) = `errorDocsUrl('ZEN-DEPR-068')`
