# ZEN-DEPR-085

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-085

## علت

API قدیمی `zenAnimate(el, keyframes, options)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { zenAnimate } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `zenAnimate(el, { keyframes, ...options })` استفاده کنید.

```ts
zenAnimate(el, { keyframes, ...options })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-085) = `errorDocsUrl('ZEN-DEPR-085')`
