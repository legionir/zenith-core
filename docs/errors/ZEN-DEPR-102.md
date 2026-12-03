# ZEN-DEPR-102

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-102

## علت

API قدیمی `addDirective(id, type, selector, expression)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { addDirective } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `addDirective(id, { directiveType, elementSelector, expression })` استفاده کنید.

```ts
addDirective(id, { directiveType, elementSelector, expression })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-102) = `errorDocsUrl('ZEN-DEPR-102')`
