# ZEN-DEPR-076

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-076

## علت

API قدیمی `formatRelativeTime(value, unit, locale, options)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { formatRelativeTime } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `formatRelativeTime(value, unit, { locale, intl })` استفاده کنید.

```ts
formatRelativeTime(value, unit, { locale, intl })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-076) = `errorDocsUrl('ZEN-DEPR-076')`
