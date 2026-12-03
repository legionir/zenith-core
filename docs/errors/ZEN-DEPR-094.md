# ZEN-DEPR-094

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-094

## علت

API قدیمی `testDirective(directive, html, state)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { testDirective } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `testDirective(directive, { html, state })` استفاده کنید.

```ts
testDirective(directive, { html, state })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-094) = `errorDocsUrl('ZEN-DEPR-094')`
