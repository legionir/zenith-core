# ZEN-DEPR-091

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-091

## علت

API قدیمی `runAllParityTests(runtimeRunner, compilerRunner)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { runAllParityTests } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `runAllParityTests({ runtimeRunner, compilerRunner })` استفاده کنید.

```ts
runAllParityTests({ runtimeRunner, compilerRunner })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-091) = `errorDocsUrl('ZEN-DEPR-091')`
