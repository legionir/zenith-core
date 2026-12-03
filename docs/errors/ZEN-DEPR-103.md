# ZEN-DEPR-103

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-103

## علت

API قدیمی `recordPanelStateChange(id, old, next, name)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { recordPanelStateChange } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `recordPanelStateChange(id, { oldValue, newValue, signalName })` استفاده کنید.

```ts
recordPanelStateChange(id, { oldValue, newValue, signalName })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-103) = `errorDocsUrl('ZEN-DEPR-103')`
