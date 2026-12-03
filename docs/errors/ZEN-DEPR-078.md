# ZEN-DEPR-078

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-078

## علت

API قدیمی `formatList(value, locale, options)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { formatList } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `formatList(value, { locale, intl })` استفاده کنید.

```ts
formatList(value, { locale, intl })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-078) = `errorDocsUrl('ZEN-DEPR-078')`
