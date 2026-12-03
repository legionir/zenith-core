# ZEN-DEPR-071

> هشدار deprecation • حذف در نسخهٔ **2.0.0** (DEC-026) • لینک آنلاین: https://zenith.dev/errors/ZEN-DEPR-071

## علت

API قدیمی `applyBehaviorModifiers(event, modifiers, element, listenerIsPassive)` فراخوانی شده است. این نام در نسخهٔ 2.0.0 حذف می‌شود.

## نمونهٔ کد خطادار

```ts
import { applyBehaviorModifiers } from '@zenith/…'; // ❌ منسوخ
```

## رفع

از `applyBehaviorModifiers(event, modifiers, { element, listenerIsPassive })` استفاده کنید.

```ts
applyBehaviorModifiers(event, modifiers, { element, listenerIsPassive })
```

---

[فهرست کدها](./README.md) • [docsUrl](https://zenith.dev/errors/ZEN-DEPR-071) = `errorDocsUrl('ZEN-DEPR-071')`
