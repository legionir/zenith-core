# @zenith/permission

مجوزدهی (فاز ۴) — RBAC + کنترل سطح‌دانه با directiveهای `zen-permission` و `zen-role`؛ گیت‌های روت با `@zenith/router` هماهنگ است.

## نصب

```bash
npm install @zenith/permission
```

## استفاده

```html
<button zen-permission="user.delete">حذف</button>
<div zen-role="admin">فقط ادمین</div>
```

```typescript
import { createPermissionManager } from '@zenith/permission';

const pm = createPermissionManager();
pm.setUserAccess(['editor'], ['post.publish']);
pm.checkPermission('post.publish'); // true
pm.checkPermission('user.delete'); // false
```

## گزینه‌ها

`createPermissionManager(name?, config?)`:

| گزینه | پیش‌فرض | توضیح |
|---|---|---|
| `name` | `'default'` | نام نمونه در رجیستری |
| `superAdminRole` | `'super-admin'` | نقشی که همهٔ مجوزها را دارد |

`createGuard(permissionOrRole, options?)`:

| گزینه | پیش‌فرض | توضیح |
|---|---|---|
| `type` | `'permission'` | `'permission'` یا `'role'` |
| `failOpen` | `false` (fail-closed) | `true` = رفتار legacy fail-open؛ بدون manager یا در خطا، دسترسی رد می‌شود |

## مستندات مرتبط

- [ARCHITECTURE.md §۴](../../ARCHITECTURE.md)
- [README ریشه](../../README.md)

## مجوز

MIT
