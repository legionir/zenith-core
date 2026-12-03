# ZEN-DEPR-093

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-093

## علت

API قدیمی `render(template, state, options)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { render } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `render({ template, state, attachToBody })` استفاده کنید.

```ts
render({ template, state, attachToBody })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-093) = `errorDocsUrl('ZEN-DEPR-093')`
