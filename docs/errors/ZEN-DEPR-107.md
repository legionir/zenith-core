# ZEN-DEPR-107

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-107

## علت

API قدیمی `renderSSRHead(head, i18n, fallbackLocale)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { renderSSRHead } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `renderSSRHead(head, { i18n, fallbackLocale })` استفاده کنید.

```ts
renderSSRHead(head, { i18n, fallbackLocale })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-107) = `errorDocsUrl('ZEN-DEPR-107')`
