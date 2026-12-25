# @zenith/permission

مجوزدهی سمت کلاینت (Phase 4) — RBAC + کنترل سطح‌دانه با `PermissionManager`، دایرکتیوهای `zen-permission` / `zen-role`، گاردهای مسیر (`requirePermission` / `requireRole` / `createGuard`) و سیگنال‌های واکنشی.

> ⚠️ **مرز اعتماد:** بررسی‌های این پکیج فقط برای UI هستند (نمایش/پنهان‌سازی). مجوزدهی واقعی باید همیشه سمت سرور اعمال شود؛ `createPermissionManager()` این هشدار را با `logger.info` ثبت می‌کند.

## نصب و ورود

```bash
npm install @zenith/permission
```

```ts
import {
  PermissionManager,
  createPermissionManager,
  registerPermissionManager,
  getPermissionManager,
  hasPermissionManager,
  listPermissionManagers,
  unregisterPermissionManager,
  clearPermissionManagers, // منسوخ: ZEN-DEPR-057 → resetForTesting()
  can,
  createGuard,
  requirePermission,
  requireRole,
  deepFreeze,
  processPermission,
  processRole,
  type PermissionState,
} from '@zenith/permission';
```

## شروع سریع

```ts test
import {
  createPermissionManager,
  getPermissionManager,
  listPermissionManagers,
  unregisterPermissionManager,
  can,
  createGuard,
  requirePermission,
  requireRole,
} from '@zenith/permission';

const pm = createPermissionManager(); // نام 'default'
pm.setUserAccess(['editor'], ['post.publish', 'post.edit']);

const canPublish = can('post.publish'); // ReadonlySignal<boolean>
const guard = createGuard('any(post.publish, post.delete)');
const roleGuard = createGuard('admin', { type: 'role' });
const navGuard = requirePermission('all(post.publish, post.edit)', '/login');
const navRoleGuard = requireRole('admin');

export const checks = {
  publish: pm.can('post.publish'), // true
  remove: pm.can('post.delete'), // false
  any: pm.checkPermission('any(post.publish, post.delete)'), // true
  all: pm.checkPermission('all(post.publish, post.delete)'), // false
  role: pm.checkRole('any(admin, editor)'), // true
  reactive: canPublish.get(), // true
  guard: guard(), // true
  roleGuard: roleGuard(), // false
  nav: navGuard('/', '/'), // true
  navDenied: navRoleGuard('/', '/'), // '/unauthorized'
  managers: listPermissionManagers(), // ['default']
};

unregisterPermissionManager('default');
export const afterUnregister = getPermissionManager(); // undefined
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `PermissionManager` | `new PermissionManager(config?: { superAdminRole?: string })` | کلاس مدیریت نقش‌ها/مجوزها با signal واکنشی داخلی |
| `createPermissionManager` | `(name?: string, config?: { superAdminRole?: string }) => PermissionManager` | ساخت و ثبت manager در رجیستری (نام پیش‌فرض `'default'`)؛ هشدار مرز اعتماد را log می‌کند |
| `registerPermissionManager` | `(name: string, manager: PermissionManager) => () => void` | ثبت manager موجود؛ `Cleanup` idempotent برمی‌گرداند |
| `getPermissionManager` | `(name?: string) => PermissionManager \| undefined` | دریافت manager از رجیستری |
| `hasPermissionManager` | `(name?: string) => boolean` | آیا manager با این نام ثبت شده است |
| `listPermissionManagers` | `() => string[]` | نام همهٔ managerهای ثبت‌شده |
| `unregisterPermissionManager` | `(name: string) => boolean` | حذف manager؛ `true` اگر وجود داشت |
| `clearPermissionManagers` | `() => void` | **منسوخ** (`ZEN-DEPR-057`): پاک‌سازی رجیستری برای تست‌ها — به‌جای آن `resetForTesting()` از `@zenith/testing` |
| `can` | `(permission: string, managerName?: string) => ReadonlySignal<boolean>` | سیگنال واکنشی بررسی مجوز روی manager پیش‌فرض (یا نام‌دار)؛ نبودن manager ⇒ `false` |
| `createGuard` | `(permissionOrRole, options?: { type?: 'permission' \| 'role'; failOpen?: boolean }) => () => boolean` | ساخت تابع guard؛ پیش‌فرض `type: 'permission'` و **fail-closed** (`failOpen: false`) |
| `requirePermission` | `(permission: string, redirectTo?: string) => (to, from) => true \| string` | گارد مسیر سازگار با `beforeEach` روتر؛ رد دسترسی ⇒ `redirectTo` (پیش‌فرض `'/unauthorized'`) |
| `requireRole` | `(role: string, redirectTo?: string) => (to, from) => true \| string` | مانند بالا برای نقش |
| `deepFreeze` | `<T>(obj: T) => T` | فریز بازگشتی شیء و زیرشیءها |
| `processPermission` | `(el: HTMLElement, expr: string) => () => void` | پردازشگر دایرکتیو `zen-permission` |
| `processRole` | `(el: HTMLElement, expr: string) => () => void` | پردازشگر دایرکتیو `zen-role` |
| `PermissionState` | `interface` | `{ roles: string[]; permissions: string[]; isSuperAdmin: boolean }` |

> امضای positional قدیمی `createGuard(permissionOrRole, type, { failOpen })` منسوخ است (`#55`)؛ از فرم گزینه‌ای استفاده کنید.

### گزینه‌های `PermissionManager` (`config`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `superAdminRole` | `string` | `'super-admin'` | نقشی که کاربر را super-admin می‌کند؛ در این حالت همهٔ بررسی‌ها `true` می‌شوند |

### اعضای `PermissionManager`

| عضو | امضا | توضیح |
|---|---|---|
| `freeze` | `() => this` | فریز دائمی state (تغییرات بعدی نادیده گرفته می‌شوند) |
| `setUserAccess` | `(roles: string[], permissions?: string[]) => void` | تنظیم نقش‌ها و مجوزهای کاربر فعلی |
| `clear` | `() => void` | پاک‌کردن نقش‌ها و مجوزها |
| `hasRole` | `(role: string) => boolean` | آیا کاربر نقش `role` را دارد |
| `hasAnyRole` | `(roles: string[]) => boolean` | حداقل یکی از نقش‌ها |
| `hasAllRoles` | `(roles: string[]) => boolean` | همهٔ نقش‌ها |
| `can` | `(permission: string) => boolean` | بررسی دقیق (بدون expression) |
| `canAny` | `(permissions: string[]) => boolean` | حداقل یکی از مجوزها |
| `canAll` | `(permissions: string[]) => boolean` | همهٔ مجوزها |
| `canSignal` | `(permission: string) => ReadonlySignal<boolean>` | سیگنال computed برای یک مجوز |
| `hasRoleSignal` | `(role: string) => ReadonlySignal<boolean>` | سیگنال computed برای یک نقش |
| `checkPermission` | `(expr: string) => boolean` | ارزیابی expression مجوز (جدول زیر) |
| `checkRole` | `(expr: string) => boolean` | ارزیابی expression نقش |

## سینتکس expression

| فرم | معنی | وضعیت |
|---|---|---|
| `users:delete` | `can('users:delete')` / `hasRole('users:delete')` | ترجیحی |
| `any(a, b)` | `canAny(['a','b'])` / `hasAnyRole(['a','b'])` | **ترجیحی** (`#SEC-A6`) |
| `all(a, b)` | `canAll(['a','b'])` / `hasAllRoles(['a','b'])` | **ترجیحی** |
| `any:a,b` | مانند `any(a,b)` | منسوخ — هشدار `logger.warn` |
| `all:a,b` | مانند `all(a,b)` | منسوخ — هشدار `logger.warn` |

- فرم قدیمی `any:`/`all:` فقط وقتی combinator حساب می‌شود که بعد از پیشوند ویرگول باشد یا توکن تک بدون `:` باشد (تا نام مجوزی مثل `any:thing` خراب نشود).
- در حالت super-admin همهٔ بررسی‌ها (نقش و مجوز) `true` برمی‌گردانند.

## دایرکتیوها (`zen-permission` / `zen-role`)

```html test
<button zen-permission="users:delete">حذف</button>

<div zen-role="admin">
  <p>پنل مدیریت</p>
  <template zen-fallback>
    <p>دسترسی ندارید</p>
  </template>
</div>

<div zen-permission="any(post.publish, post.edit)">
  <button>ویرایش</button>
</div>
```

> **اتصال به walker:** runtime به‌صورت پیش‌فرض `zen-permission`/`zen-role` را dispatch نمی‌کند؛ آن‌ها را با `registerLazyDirective` (یا صدا زدن مستقیم `processPermission`/`processRole`) وصل کنید:

```ts test
import { registerLazyDirective } from '@zenith/runtime';

registerLazyDirective({
  name: 'zen-permission',
  match: { attribute: 'zen-permission' },
  load: () => import('@zenith/permission'),
  processExport: 'processPermission',
});

registerLazyDirective({
  name: 'zen-role',
  match: { attribute: 'zen-role' },
  load: () => import('@zenith/permission'),
  processExport: 'processRole',
});
```

## رفتار دایرکتیو

| ویژگی | توضیح |
|---|---|
| منبع تصمیم | `getPermissionManager()` (manager پیش‌فرض) |
| نبود manager | **fail-closed**: دسترسی رد و `logger.error` ثبت می‌شود |
| رد دسترسی | فرزندان در `DocumentFragment` نگه داشته و **از DOM حذف** می‌شوند (نه `display:none`) |
| fallback | `<template zen-fallback>` مستقیم فرزند عنصر؛ محتوای آن با `sanitizeHTML` پاک‌سازی و در یک `div` مخفی تزریق می‌شود |
| واکنش‌پذیری | `effect` روی سیگنال داخلی manager؛ تغییر `setUserAccess` فوراً UI را به‌روز می‌کند |
| Cleanup | تابع dispose برگشتی effect را متوقف می‌کند |
| SSR | در نبود `document` قابل استفاده نیست (دایرکتیو فقط مسیر DOM) |

## گاردهای مسیر

```ts test
import { createGuard, requirePermission, requireRole } from '@zenith/permission';

const guard = createGuard('users:edit', { type: 'permission', failOpen: false });
const loadGuard = requirePermission('all(users:edit, users:create)', '/login');
const adminOnly = requireRole('any(admin, super-admin)');

export function checkRoute(path: string): true | string {
  if (!guard()) return '/unauthorized';
  return loadGuard(path, '/') === true ? adminOnly(path, '/') : '/login';
}
```

- `requirePermission`/`requireRole` در نبود manager خطای `logger.error` می‌دهند و `redirectTo` برمی‌گردانند (fail-closed)؛ در خطای غیرمنتظره هم `redirectTo`.
- `createGuard` در نبود manager پیش‌فرض `false` است؛ برای رفتار legacy `{ failOpen: true }` بدهید. در خطای غیرمنتظره همیشه `false` (حتی با `failOpen: true`، مقدار `false` برگردانده می‌شود).

## امنیت

- fallback دایرکتیوها از `sanitizeHTML` می‌گذرد تا تزریق `<template zen-fallback>` توسط مهاجم به XSS تبدیل نشود.
- state داخلی manager با signal نگهداری می‌شود و با `freeze()` قابل قفل دائمی است (`deepFreeze` به‌عنوان لایهٔ دوم).
- بررسی‌های کلاینتی هرگز جایگزین authorization سمت سرور نیستند.

## مستندات مرتبط

- [ARCHITECTURE.md §۴](../../ARCHITECTURE.md)
- [README ریشه](../../README.md)
- [پکیج `@zenith/auth`](../auth/README.md)
- [پکیج `@zenith/router`](../router/README.md)

## مجوز

MIT
