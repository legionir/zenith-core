# ZEN-DEPR-108

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-108

## علت

API قدیمی `hydrate(root, initFn) (@zenith/ssr)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { hydrate } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `hydrate(root, init?) (@zenith/runtime-core)` استفاده کنید.

```ts
hydrate(root, init?) (@zenith/runtime-core)
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-108) = `errorDocsUrl('ZEN-DEPR-108')`
