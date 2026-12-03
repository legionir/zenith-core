# ZEN-DEPR-090

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-090

## علت

API قدیمی `runParityTest(suite, runtimeRunner, compilerRunner)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { runParityTest } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `runParityTest(suite, { runtimeRunner, compilerRunner })` استفاده کنید.

```ts
runParityTest(suite, { runtimeRunner, compilerRunner })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-090) = `errorDocsUrl('ZEN-DEPR-090')`
