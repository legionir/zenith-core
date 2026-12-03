# ZEN-DEPR-074

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-074

## علت

API قدیمی `formatLocaleNumber(value, locale, options)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { formatLocaleNumber } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `formatLocaleNumber(value, { locale, intl })` استفاده کنید.

```ts
formatLocaleNumber(value, { locale, intl })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-074) = `errorDocsUrl('ZEN-DEPR-074')`
