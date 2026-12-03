# ZEN-DEPR-075

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-075

## علت

API قدیمی `formatCurrency(value, locale, currency, options)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { formatCurrency } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `formatCurrency(value, { locale, currency, intl })` استفاده کنید.

```ts
formatCurrency(value, { locale, currency, intl })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-075) = `errorDocsUrl('ZEN-DEPR-075')`
