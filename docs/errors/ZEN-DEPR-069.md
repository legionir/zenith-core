# ZEN-DEPR-069

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-069

## علت

API قدیمی `te(key, locale) / tm(key, locale)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { te } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `te(key, { locale }) / tm(key, { locale })` استفاده کنید.

```ts
te(key, { locale }) / tm(key, { locale })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-069) = `errorDocsUrl('ZEN-DEPR-069')`
