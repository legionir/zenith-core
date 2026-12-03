# ZEN-DEPR-088

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-088

## علت

API قدیمی `assertParity(directive, runtime, expected, description)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { assertParity } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `assertParity(directive, { runtimeValue, expectedCompilerValue, description })` استفاده کنید.

```ts
assertParity(directive, { runtimeValue, expectedCompilerValue, description })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-088) = `errorDocsUrl('ZEN-DEPR-088')`
