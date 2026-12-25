# @zenith/crud

اکشن‌های آمادهٔ CRUD (`crudList`, `crudCreate`, `crudUpdate`, `crudDelete`, `crudRefresh`, `crudBulkDelete`, `crudSmartDelete`) و موتور جدول CRUD واکنشی (`CrudEngine` / `zen-crud`) روی `@zenith/resource`.

- CREATE/UPDATE/DELETE روی `@zenith/resource` با refresh اجباری پس از موفقیت.
- موتور `CrudEngine`: جستجو، فیلتر، مرتب‌سازی، صفحه‌بندی و row/table action با بررسی مجوز (`@zenith/permission`).
- حذف خوش‌بینانه با rollback ادغامی (`crudDelete`) و حذف سازگار با صفحه‌بندی (`crudSmartDelete`).

## نصب و ورود

```bash
npm install @zenith/crud
```

```ts
import {
  registerCrudActions, getResource, CrudEngine, processCrud,
  type Resource, type CrudEngineConfig, type CrudLabels,
} from '@zenith/crud';
```

> اکشن‌های `crud*` هنگام import ماژول ثبت می‌شوند؛ `registerCrudActions()` فقط برای کامل‌بودن API است و no-op می‌باشد.

## شروع سریع — اکشن‌های CRUD در HTML

```html test
<!-- لیست و حذف -->
<button zen-action="crudList" zen-bind:data-resource="users">به‌روزرسانی</button>
<button zen-action="crudDelete" zen-bind:data-resource="users" zen-bind:data-id="$user.id">حذف</button>
<button zen-action="crudSmartDelete" zen-bind:data-resource="users" zen-bind:data-id="$user.id">حذف هوشمند</button>
<button zen-action="crudBulkDelete" zen-bind:data-resource="users" data-ids='["1","2"]'>حذف انتخاب‌شده‌ها</button>

<!-- ایجاد از فرم -->
<form zen-action:submit.prevent="crudCreate" zen-bind:data-resource="users" data-auto-refresh="true">
  <input name="name" placeholder="نام">
  <input name="email" placeholder="ایمیل">
  <button type="submit">افزودن</button>
</form>

<!-- به‌روزرسانی -->
<button zen-action="crudUpdate"
        zen-bind:data-resource="users"
        zen-bind:data-id="$user.id"
        zen-bind:data-body="$user">ذخیره</button>
```

## شروع سریع — موتور جدول (`CrudEngine`)

```ts test
import { CrudEngine, getResource, registerCrudActions, type CrudEngineConfig, type CrudLabels } from '@zenith/crud';

registerCrudActions(); // no-op سازگاری

const labels: Partial<CrudLabels> = {
  searchPlaceholder: 'Search...',
  allOption: 'All',
};

const config: CrudEngineConfig = {
  resource: 'users',
  labels, // کلیدهای جامانده به پیش‌فرض‌های فارسی برمی‌گردند
  columns: [
    { field: 'name', label: 'نام', sortable: true },
    { field: 'email', label: 'ایمیل' },
  ],
  searchFields: ['name', 'email'],
  filters: [{ field: 'role', label: 'نقش', options: [{ value: 'admin', label: 'مدیر' }] }],
  pageSize: 10,
  autoFetch: true,
  maxRetries: 3,
  rowActions: [
    { name: 'edit', label: 'ویرایش', action: 'openEdit', permission: 'users:edit' },
    { name: 'delete', label: 'حذف', action: 'crudDelete', permission: 'users:delete', confirm: true, danger: true },
  ],
  tableActions: [{ name: 'add', label: 'افزودن', action: 'crudCreate', permission: 'users:create' }],
};

export function mountUsersTable(host: HTMLElement): () => void {
  const engine = new CrudEngine(config, host); // نیازمند Resource ثبت‌شدهٔ 'users'
  engine.render();
  const count: number = engine.getRetryCount();
  void count;
  return () => engine.dispose();
}

export function fetchOnce(engine: CrudEngine) {
  return engine.fetchWithRetry(true); // Promise<boolean>
}

export const users = getResource('users');
```

### اتصال `zen-crud` به walker

`processCrud(el, configAttr, context)` پردازشگر عنصر دارای attribute `zen-crud` است؛ مقدار آن یا JSON از `CrudEngineConfig` است یا `$varName` (ارجاع به config در context). این پردازشگر به‌صورت خودکار در walker ثبت نمی‌شود؛ آن را به‌صورت lazy directive ثبت کنید (یا در کد خود مستقیماً صدا بزنید):

```ts test
import { registerLazyDirective } from '@zenith/runtime';

registerLazyDirective({
  name: 'zen-crud',
  match: { attribute: 'zen-crud' },
  load: () => import('@zenith/crud'),
  processExport: 'processCrud',
});
```

```html test
<div zen-crud="$usersCrudConfig"></div>
<div zen-crud='{"resource":"users","columns":[{"field":"name","label":"نام","sortable":true}]}'></div>
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `registerCrudActions` | `() => void` | اکشن‌ها از قبل در import ماژول ثبت شده‌اند؛ این تابع no-op سازگاری است |
| `getResource` | `(name: string) => Resource \| undefined` | بازصادرشده از `@zenith/resource` |
| `CrudEngine` | `new CrudEngine(config: CrudEngineConfig, host: HTMLElement)` | موتور جدول؛ اگر Resource ثبت نشده باشد خطای توسعه (`RESOURCE_SIGNAL_NOT_FOUND`) می‌دهد |
| `CrudEngineConfig` | `{ resource; columns; labels?; searchFields?; filters?; pageSize?; searchable?; rowActions?; tableActions?; permission?; autoFetch?; maxRetries? }` | نوع پیکربندی موتور جدول (جدول گزینه‌ها پایین‌تر) |
| `CrudLabels` | `{ searchPlaceholder; searchLabel; allOption; actionsColumn; empty; previous; next; pageLabel; countLabel }` | نوع رشته‌های قابل‌بومی‌سازی chrome جدول (DEC-060)؛ در `labels` به‌صورت `Partial<CrudLabels>` پاس می‌شود |
| `processCrud` | `(el: HTMLElement, configAttr: string, context: Record<string, unknown>) => () => void` | پردازشگر `zen-crud`؛ JSON نامعتبر یا `$var` ناموجود ⇒ `logger.error` و no-op |

### گزینه‌های `CrudEngineConfig`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `resource` | `string` | — (اجباری) | نام Resource ثبت‌شده با `createResource` |
| `labels` | `Partial<CrudLabels>` | `{}` (هر کلید جامانده ⇒ پیش‌فرض فارسی) | بومی‌سازی رشته‌های ثابت chrome جدول (DEC-060)؛ جدول کلیدها پایین‌تر |
| `columns` | `Array<{ field; label?; sortable? }>` | — (اجباری) | ستون‌های جدول؛ `sortable: true` ⇒ اکشن مرتب‌سازی خودکار |
| `searchFields` | `string[]` | همهٔ فیلدهای `columns` | فیلدهای قابل‌جستجو |
| `filters` | `Array<{ field; label?; options: Array<{ value; label }> }>` | — | فیلترهای قابل‌اعمال (select با گزینهٔ خالی از `labels.allOption`؛ پیش‌فرض «همه») |
| `pageSize` | `number` | `10` | اندازهٔ صفحه |
| `searchable` | `boolean` | `true` | نمایش input جستجو (`.zen-crud-search`) |
| `rowActions` | `Array<{ name; label; action; permission?; confirm?; danger? }>` | — | اکشن‌های هر ردیف؛ `action` نام اکشن ثبت‌شده در `@zenith/actions`؛ `confirm` ⇒ `confirm()` پیش از اجرا؛ `danger` ⇒ کلاس `zen-crud-btn-danger` |
| `tableActions` | `Array<{ name; label; action; permission? }>` | — | اکشن‌های سطح جدول |
| `permission` | `string` | — | مجوز لازم برای دیدن کل جدول (wrapper با `zen-permission`) |
| `autoFetch` | `boolean` | `false` | واکشی خودکار داده در رندر اولیه (`#15`) |
| `maxRetries` | `number` | `3` (سقف مؤثر `10`، کف `0`) | سقف تلاش مجدد در خطای شبکه؛ تعداد کل تلاش‌ها = `maxRetries + 1` |

#### بومی‌سازی برچسب‌ها (`CrudLabels`)

`labels?: Partial<CrudLabels>` در `CrudEngineConfig` (و در JSON یا `$var` ارسالی به `zen-crud`) هر رشتهٔ ثابت جدول را قابل‌بومی‌سازی می‌کند. هر کلید جاافتاده به پیش‌فرض فارسی زیر برمی‌گردد؛ همهٔ مقادیر با `escapeHtml`/`escapeAttr` درج می‌شوند.

| کلید | پیش‌فرض | محل مصرف |
|---|---|---|
| `searchPlaceholder` | `'جستجو...'` | `placeholder` ورودی جستجو |
| `searchLabel` | `'جستجو'` | `aria-label` ورودی جستجو |
| `allOption` | `'همه'` | گزینهٔ خالی فیلترها (`value=""`) |
| `actionsColumn` | `'عملیات'` | سرستون عملیات (فقط وقتی `rowActions` دارید) |
| `empty` | `'موردی یافت نشد'` | متن حالت خالی جدول |
| `previous` | `'قبلی'` | دکمهٔ صفحهٔ قبل |
| `next` | `'بعدی'` | دکمهٔ صفحهٔ بعد |
| `pageLabel` | `'صفحه‌ی {page} از {totalPages}'` | الگوی صفحه‌بندی؛ `{page}`/`{totalPages}` به `<span zen-text="$currentPage">`/`<span zen-text="$totalPages">` واکنشی تبدیل می‌شوند |
| `countLabel` | `'نمایش {start}-{end} از {total}'` | الگوی شمارش؛ `{start}`/`{end}`/`{total}` به `<span zen-text="$startIdx">`/`<span zen-text="$endIdx">`/`<span zen-text="$totalItems">` تبدیل می‌شوند |

> در `pageLabel`/`countLabel` ابتدا کل الگو با `escapeHtml` escape و سپس جای‌نگهدارهای شناخته‌شده با spanهای واکنشی جایگزین می‌شوند؛ جای‌نگهدار ناشناخته به‌صورت متن ساده (escape‌شده) باقی می‌ماند.

### اعضای `CrudEngine`

| عضو | نوع | توضیح |
|---|---|---|
| `render()` | `() => void` | رندر جدول در `host`؛ اکشن‌های دینامیک را ثبت، HTML را جایگزین و `Zen.start`/permissionها را وصل می‌کند. بدون `document` (SSR) با هشدار no-op است |
| `dispose()` | `() => void` | پاک‌سازی effectها، computedها، permissionها و اکشن‌های ثبت‌شده؛ idempotent (پیاده‌ساز `Disposable`) |
| `destroy()` | `() => void` | **منسوخ** (`ZEN-DEPR-021`، حذف در ۲.۰): alias برای `dispose()` |
| `fetchWithRetry(force?)` | `(force = true) => Promise<boolean>` | واکشی `resource.list(force)` با تلاش مجدد؛ گارد هم‌زمانی دارد (در حال اجرا/بعد از dispose ⇒ `false`) |
| `getRetryCount()` | `() => number` | شمارهٔ آخرین تلاش انجام‌شده (از `1`) |

- state واکنشی داخلی: `searchQuery`، `currentPage`، `pageSize`، `activeFilters`، `sortBy`، `sortDir`؛ تغییر جستجو/فیلتر صفحه را خودکار به ۱ برمی‌گرداند و `currentViewPage` صفحهٔ خالی را تصحیح می‌کند.
- اکشن‌های دینامیک با پیشوند `__crud_<resource>_` ثبت می‌شوند: `sort_<field>` برای ستون‌های sortable، `prevPage`، `nextPage`، `gotoPage`، `row_<name>` و `table_<name>`.
- بررسی مجوز دو مرحله‌ای است: `zen-permission` دکمه را پنهان می‌کند و `guardAction` پیش از اجرای اکشن دوباره `checkPermission` را بررسی می‌کند (رویداد با پرچم `__crudHandled` از اجرای دوباره محافظت می‌شود).
- کلاس‌های اصلی HTML تولیدی: `.zen-crud`، `.zen-crud-toolbar`، `.zen-crud-search`، `.zen-crud-filter`، `.zen-crud-table-actions`، `.zen-crud-table`، `.zen-crud-row-actions`، `.zen-crud-empty`، `.zen-crud-pagination`، `.zen-crud-page-info`، `.zen-crud-btn` و `.zen-crud-btn-primary` / `.zen-crud-btn-danger`.

### اکشن‌های داخلی

| اکشن | داده‌های موردنیاز روی عنصر | توضیح |
|---|---|---|
| `crudList` | `data-resource` | `resource.list(true)` |
| `crudRefresh` | `data-resource` | alias برای `crudList` |
| `crudCreate` | `data-resource` روی فرم یا عنصر (`closest('form')`) | خواندن فیلدها با `FormData` (پشتیبانی از کلیدهای تودرتو مثل `user.name` و `tags[0]`) ⇒ `resource.create(body)`؛ موفقیت ⇒ `form.reset()` و در صورت نبود `data-auto-refresh="false"` روی عنصر یا فرم ⇒ `resource.list(true)` |
| `crudUpdate` | `data-resource`، `data-id`، `data-body` | `data-body` با `parseJsonAttr` خوانده می‌شود (JSON خراب ⇒ استفاده از رشتهٔ خام با هشدار `ZEN-1003`) ⇒ `resource.update(id, body)` و refresh پس از موفقیت |
| `crudDelete` | `data-resource`، `data-id` | حذف خوش‌بینانه از `resource.data` با snapshot؛ در صورت شکست rollback ادغامی (حفظ آیتم‌های جدید)؛ موفقیت ⇒ `resource.list(true)` |
| `crudSmartDelete` | `data-resource`، `data-id` | `resource.delete(id)` بدون حذف خوش‌بینانه؛ موفقیت ⇒ `resource.list(true)` تا `CrudEngine` صفحهٔ خالی را تصحیح کند |
| `crudBulkDelete` | `data-resource`، `data-ids` (JSON array غیرخالی از شناسه‌ها) | حذف هم‌زمان با `Promise.all` و refresh |

## مستندات مرتبط

- [ARCHITECTURE.md §۴](../../ARCHITECTURE.md)
- [README ریشه](../../README.md)

## مجوز

MIT
