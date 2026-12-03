# ZEN-DEPR-106

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-106

## علت

API قدیمی `driverByName(name, cookieOpts, idbOpts)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { driverByName } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `driverByName(name, { cookie, indexedDB })` استفاده کنید.

```ts
driverByName(name, { cookie, indexedDB })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-106) = `errorDocsUrl('ZEN-DEPR-106')`
