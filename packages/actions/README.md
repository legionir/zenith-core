# @zenith/actions

رنال اکشن (Registry نام‌های اکشن ← توابع جاوااسکریپت) — پل میان HTML اعلانی و منطق کسب‌وکار.

## چرا؟

به‌جای inline handlerها در HTML:

```html
<!-- ❌ Anti-pattern: کد JS داخل HTML -->
<button onclick="alert('saved')">ذخیره</button>
```

فقط یک **نام** می‌نویسیم:

```html
<!-- ✅ Declarative: فقط نام اکشن -->
<button zen-action="save">ذخیره</button>
```

و خود تابع را در JS ثبت می‌کنیم:

```ts
import { registerAction } from '@zenith/actions';

registerAction('save', ({ state, element, event }) => {
  event.preventDefault();
  void state;
  void element;
});
```

## نصب و ورود

```bash
npm install @zenith/actions
```

```ts
import {
  // API پیش‌فرض (registry پیش‌فرض)
  registerAction, unregisterAction, getAction, getActionMeta, hasAction,
  clearActions, listActions, getDefaultRegistry, action,
  // Multi-App / SSR
  ActionRegistry, setActionRegistryStore, DEFAULTS,
  type ActionRegisterOptions, type ActionContext, type ActionFn,
  type ActionMetadata, type ActionMiddleware,
} from '@zenith/actions';
```

## شروع سریع

```ts test
import {
  ActionRegistry,
  DEFAULTS,
  registerAction,
  unregisterAction,
  getAction,
  getActionMeta,
  hasAction,
  listActions,
  action,
  type ActionContext,
  type ActionFn,
  type ActionMetadata,
  type ActionMiddleware,
} from '@zenith/actions';

// ۱) رجیستری پیش‌فرض
const stop = registerAction(
  'cart.save',
  async ({ state, element, event }) => {
    event.preventDefault();
    void state;
    void element;
  },
  { description: 'ذخیرهٔ سبد', category: 'cart', permissions: ['cart:write'] },
);
hasAction('cart.save');
getAction('cart.save');
getActionMeta('cart.save');
action.list();
unregisterAction('cart.save');
stop(); // Cleanup idempotent (identity-guarded)

// ۲) نمونهٔ مستقل برای Multi-App
const registry = new ActionRegistry();
const save: ActionFn = ({ state, args }: ActionContext) => {
  void state;
  void args;
};
const meta: ActionMetadata = { description: 'ذخیره', category: 'cart' };
registry.register('cart.save', { fn: save, metadata: meta });
const middleware = ((name: string, ctx: ActionContext, next: () => void | Promise<void>) => {
  void name;
  void ctx;
  return next();
}) as unknown as ActionMiddleware;
registry.use(middleware);
await registry.execute('cart.save', {
  event: new Event('click'),
  state: {},
  element: document.createElement('button'),
  args: ['item-1'],
});
const names = registry.list();
const count = registry.size;
registry.dispose();

export const summary = {
  names,
  count,
  defaults: DEFAULTS,
  defaultRegistrySize: listActions().length,
};
```

> `registry.use` در مثال بالا با شکل positional نوشته شده (هنوز پشتیبانی می‌شود اما `@deprecated #55`). شکل ترجیحی: `registry.use(async (name, { ctx, next }) => { ...; await next(); })` (جزئیات در بخش Middleware).

## API پیش‌فرض (registry سراسری)

| نماد | امضا | توضیح |
|---|---|---|
| `registerAction` | `(name: string, fn: ActionFn, metadata?: ActionMetadata) => Cleanup` | ثبت یا بازنویسی اکشن؛ Cleanup برگشتی فقط در صورت تغییر نکردن handler آن را حذف می‌کند |
| `unregisterAction` | `(name: string) => boolean` | حذف اکشن؛ آیا وجود داشت؟ |
| `getAction` | `(name: string) => ActionFn \| undefined` | دریافت تابع اکشن |
| `getActionMeta` | `(name: string) => ActionMetadata \| undefined` | دریافت متادیتا |
| `hasAction` | `(name: string) => boolean` | بررسی وجود اکشن |
| `clearActions` | `() => void` | پاک‌سازی کل رجیستری پیش‌فرض (منسوخ `ZEN-DEPR-054`؛ در تست از `resetForTesting()` استفاده کنید) |
| `listActions` | `() => Array<{ name: string; metadata?: ActionMetadata }>` | فهرست اکشن‌ها |
| `getDefaultRegistry` | `() => ActionRegistry` | دسترسی به نمونهٔ پیش‌فرض |
| `action` | `{ register, unregister, has, clear, list, getMeta, use, execute }` | همان توابع در قالب یک شیء (سازگاری با `Zen.action`) |
| `setActionRegistryStore` | `(provider: (() => ActionRegistry \| null) \| null) => void` | تزریق provider برای scoping در SSR (توسط `@zenith/ssr` استفاده می‌شود) |

## کلاس `ActionRegistry` (Multi-App)

| عضو | امضا | توضیح |
|---|---|---|
| `register` | `(name, { fn, metadata? })` یا شکل positional منسوخ `(name, fn, metadata?)` | ثبت/بازنویسی (override با `logger.warn` هشدار می‌دهد)؛ chainable (`this`) |
| `unregister` | `(name: string) => boolean` | حذف |
| `get` | `(name: string) => ActionFn \| undefined` | دریافت تابع |
| `getMeta` | `(name: string) => ActionMetadata \| undefined` | دریافت متادیتا |
| `has` | `(name: string) => boolean` | وجود؟ |
| `list` | `() => Array<{ name, metadata? }>` | فهرست |
| `size` | `readonly number` | تعداد اکشن‌ها |
| `use` | `(mw: ActionMiddleware) => this` | افزودن middleware (chainable) |
| `execute` | `(name: string, ctx: ActionContext) => Promise<void>` | اجرا با عبور از middleware pipeline |
| `clear` | `() => void` | حذف همهٔ اکشن‌ها و middlewareها |
| `dispose` | `() => void` | پاک‌سازی و آزادسازی (idempotent؛ `Disposable`)؛ پس از آن `execute` خطا می‌دهد |
| `destroy` | `() => void` | نام مستعار منسوخ `dispose` (`ZEN-DEPR-019`) |

### قوانین نام

نام اکشن باید با `/^[a-zA-Z_$][a-zA-Z0-9_$.-]*$/` مطابقت داشته باشد؛ نام نباید با `.` شروع/تمام شود یا `..` داشته باشد. نام‌های namespaceدار مثل `cart.save` یا `admin.delete-user` مجازند.

### خطاهای `execute`

- اکشن ناموجود ⇒ `RUNTIME_COMPONENT_NOT_FOUND` (developer error)
- رجیستری disposeشده ⇒ developer error
- middleware بیش از یک بار `next()` صدا بزند ⇒ developer error

## `ActionContext` و `ActionFn`

```ts
interface ActionContext {
  event: Event;                  // رویداد اصلی مرورگر
  state: Record<string, unknown>; // همان state که به Zen.start داده شد (Signalهای خام)
  element: HTMLElement;          // عنصر دارای zen-action
  args?: unknown[];              // آرگومان‌های ارزیابی‌شده (فقط برای اکشن پارامتری)
}

type ActionFn = (ctx: ActionContext) => void | Promise<void>;
```

- اگر اکشن به شکل `zen-action="save($item, $product.id)"` فراخوانی شود، `ctx.args` برابر `[itemValue, productIdValue]` است؛ در شکل بدون پرانتز (`save`)، `args` برابر `undefined` است (سازگار با نسخه‌های قبل).
- اگر اکشن async باشد، فریم‌ورک خطاهای آن را catch می‌کند.

## `ActionMetadata`

| فیلد | نوع | توضیح |
|---|---|---|
| `description` | `string` | توضیح کوتاه برای DevTools/مستندات |
| `category` | `string` | دسته‌بندی (مثل `'cart'`، `'auth'`، `'ui'`) |
| `permissions` | `string[]` | permissionهای موردنیاز (قابل بررسی توسط `@zenith/permission`) |
| `deprecated` | `boolean` | نمایش هشدار در DevTools |
| `[key: string]` | `unknown` | هر فیلد سفارشی دیگر |

## Middleware

`ActionMiddleware` دو فراخوانی دارد:

```ts
// شکل ترجیحی (v1.3.0+)
(name: string, options: { ctx: ActionContext; next: () => void | Promise<void> }) => void | Promise<void>;

// شکل positional (منسوخ #55)
(name: string, ctx: ActionContext, next: () => void | Promise<void>) => void | Promise<void>;
```

- middlewareها به ترتیب ثبت اجرا می‌شوند؛ برای رسیدن به اکشن اصلی باید `next()` صدا زده شود. اگر `next()` صدا زده نشود، اکشن اصلی اجرا نمی‌شود.
- فراخوانی دوبارهٔ `next()` خطای developer می‌دهد؛ زنجیرهٔ middleware در شروع `execute` snapshot می‌شود تا تغییر هم‌زمان در میانهٔ اجرای async مشکل ایجاد نکند.

## نکات طراحی

- **چرا Map به‌جای Plain Object؟** کلیدهایی مثل `"__proto__"` یا `"constructor"` در Plain Object مشکل امنیتی و رفتار پیش‌فرض دارند؛ Map از این نظر ایمن است.
- **چرا اعتبارسنجی در ثبت؟** کشف زودهنگام خطاهای توسعه‌دهنده (مثلاً `undefined` به‌جای تابع).
- **State خام یا Context؟** Signalهای خام پاس داده می‌شوند (نه Context `$`دار) تا اکشن‌ها بتوانند `set` کنند.
- `DEFAULTS` یک شیء منجمد خالی است (هیچ گزینهٔ اسکالری پیش‌فرض ندارد؛ `fn` اجباری و `metadata` اختیاری است).

## Lifecycle (cleanup protocol — #116 / DEC-032)

`ActionRegistry` پیاده‌سازی `Disposable` (`@zenith/shared`) است: `dispose()` همهٔ اکشن‌ها را پاک می‌کند و idempotent است. `destroy()` نام مستعار منسوخ است (با `ZEN-DEPR-019` یک بار هشدار می‌دهد؛ حذف در 2.0 طبق DEC-026). `registerAction(...)` یک `Cleanup` برمی‌گرداند که اکشن را فقط تا وقتی همان handler ثبت‌شده باقی مانده باشد حذف می‌کند (identity-guarded).

## مستندات مرتبط

- [`@zenith/runtime`](../runtime/README.md) — اجرای `zen-action` در walker
- [`@zenith/permission`](../permission/README.md) — بررسی `permissions` متادیتا
- [`@zenith/zenith`](../zenith/README.md) — `createZenith` و تزریق registry
- [README ریشه](../../README.md)

## مجوز

MIT
