# ZEN-DEPR-077

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-077

## علت

API قدیمی `formatDateTime(value, locale, options)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { formatDateTime } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `formatDateTime(value, { locale, intl })` استفاده کنید.

```ts
formatDateTime(value, { locale, intl })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-077) = `errorDocsUrl('ZEN-DEPR-077')`
