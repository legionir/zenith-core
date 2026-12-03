# ZEN-DEPR-092

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-092

## علت

API قدیمی `setSafeInnerHTML(el, html, trusted)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { setSafeInnerHTML } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `setSafeInnerHTML(el, { html, trusted })` استفاده کنید.

```ts
setSafeInnerHTML(el, { html, trusted })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-092) = `errorDocsUrl('ZEN-DEPR-092')`
