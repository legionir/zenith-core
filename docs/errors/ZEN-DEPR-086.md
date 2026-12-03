# ZEN-DEPR-086

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-086

## علت

API قدیمی `registerCustomDirective(tag, handler, attribute)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { registerCustomDirective } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `registerCustomDirective(tag, { handler, attributeName })` استفاده کنید.

```ts
registerCustomDirective(tag, { handler, attributeName })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-086) = `errorDocsUrl('ZEN-DEPR-086')`
