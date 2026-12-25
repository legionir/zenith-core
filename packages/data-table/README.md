# @zenith/data-table

موتور حالت واکنشی برای جدول داده: مرتب‌سازی (تک‌ستونی/چندستونی)، فیلتر ستونی و جست‌وجوی سراسری، صفحه‌بندی، انتخاب ردیف، ویرایش درون‌خطی با `onSave`، خروجی CSV/JSON، پنجرهٔ مجازی‌سازی ردیف‌ها و رندرگر ARIA Grid برای ناوبری کیبوردی. وابستگی‌ها: `@zenith/errors`، `@zenith/schema`؛ peer: `@zenith/state ^2.0.0-rc.1`.

> این پکیج **موتور وضعیت و منطق جدول** است، نه یک کامپوننت UI کامل. `renderAriaGrid` یک رندرگر حداقلی ARIA Grid (متن سلول‌ها + ناوبری کیبورد) رسم می‌کند؛ فیلدهای `render`، `editor`/`editorOptions`، `group`/`columnGroups`، `width`/`align`/`className`، `sortable`/`filterable` و `editing.mode` در سورس فعلی فقط **متادیتا** هستند و توسط `renderAriaGrid` اعمال نمی‌شوند. برای رندر کامل (سلکتور ویرایشگر، تابع `render`، گروه ستون‌ها) باید لایهٔ UI خود را روی همین API بسازید.

## ویژگی‌ها

- **Signals واقعی:** `data`، `columns`، `sortState`، `columnFilters`، `globalSearch`، `currentPage`، `pageSize`، `selectedRows`، `editingCell` نوشتنی‌اند و مشتقات (`filteredData`، `pageData`، `visibleColumns`، `totalRows`، `totalPages`، `selectedRowData`، `virtualWindow`) `computed` هستند.
- **دسترسی به مسیر تودرتو:** `dataIndex` (یا خود `key`) با نقطه (`profile.active`) هم در فیلتر/مرتب‌سازی/خروجی و هم به‌صورت بازگشتی در `saveEditing` کار می‌کند.
- **مرتب‌سازی:** چرخهٔ `asc → desc → null` با `sort(key)` یا تنظیم مستقیم جهت با `sort(key, direction)`؛ حالت `multiColumn` چند کلید را نگه می‌دارد.
- **فیلتر:** ۶ عملگر (`contains` پیش‌فرض، `equals`، `startsWith`، `endsWith`، `greaterThan`، `lessThan`) با مقایسهٔ رشته‌ای (case-insensitive)؛ عملگرهای عددی با `Number()` مقایسه می‌کنند.
- **صفحه‌بندی:** `goToPage` مقدار را در بازهٔ `1..totalPages` محدود می‌کند؛ `setPageSize`/`setData`/`setColumnFilter`/`clearFilters` صفحه را به ۱ برمی‌گردانند.
- **انتخاب ردیف:** حالت `single` یا `multiple` (پیش‌فرض)؛ `selectAll` فقط ردیف‌های صفحهٔ جاری را در حالت `multiple` انتخاب می‌کند.
- **ویرایش درون‌خطی:** `startEditing(rowKey, columnKey)` → `saveEditing(value)` که مسیر `dataIndex || key` را به‌صورت تودرتو در ردیف می‌نویسد، `onSave(row, changes)` را صدا می‌زند و سپس `editingCell` را پاک می‌کند.
- **خروجی:** `exportCsv(options)` رشتهٔ CSV امن (escape کامل، BOM اختیاری، انتخاب ستون/ردیف) برمی‌گرداند و با `download: true` دانلود می‌کند؛ `exportToCSV` و `exportToJSON` مستقیماً دانلود می‌کنند.
- **مجازی‌سازی:** `virtual` با `rowHeight`/`overscan`/`viewportHeight` و `setScrollTop`؛ در حالت فعال روی `filteredData` کار می‌کند (صفحه‌بندی را نادیده می‌گیرد).
- **ARIA Grid:** `renderAriaGrid(container)` با `role="grid"`، `aria-rowcount/colcount`، `aria-sort`، قلاب `aria-selected` و ناوبری جهت‌دار (RTL-aware) با کلیدهای جهت‌نما؛ خروجی `Cleanup` دارد.

## نصب و ورود

```bash
npm install @zenith/data-table
npm install @zenith/state   # peer
```

```ts
import {
  createDataTable,
  DEFAULTS,
  type ColumnDef,
  type DataTableOptions,
  type DataTableApi,
  type DataTableState,
  type DataTableVirtualWindow,
  type CsvExportOptions,
  type ColumnFilter,
  type ColumnFilterOptions,
  type ColumnSort,
  type SortDirection,
} from '@zenith/data-table';
```

### زیرمسیر `@zenith/data-table/core` (منطق خالص، بدون `@zenith/state`)

اگر فقط به فیلتر/مرتب‌سازی/صفحه‌بندی/CSV/پاک‌سازی وضعیت نیاز دارید و موتور واکنشی نمی‌خواهید، از زیرمسیر `@zenith/data-table/core` استفاده کنید (DEC-063). این هستهٔ بدون سیگنال است، `@zenith/state` را import نمی‌کند و سطح API و بودجهٔ 4 KB ریشهٔ پکیج را تغییر نمی‌دهد:

```ts test
import {
  applyFilters,
  sortRows,
  paginate,
  toCsv,
  sanitizeState,
  compareValues,
  type TableCsvColumn,
  type TableColumnRef,
} from '@zenith/data-table/core';

interface Product {
  id: string;
  name: string;
  quantity: number;
}

const rows: Product[] = [
  { id: 'p1', name: 'کابل', quantity: 12 },
  { id: 'p2', name: 'سوئیچ', quantity: 3 },
];

const columns: TableColumnRef[] = [
  { key: 'id' },
  { key: 'name' },
  { key: 'quantity' },
];

const filtered: Product[] = applyFilters(rows, {
  globalSearch: 'کابل',
  filters: [{ key: 'quantity', value: '5', operator: 'greaterThan' }],
  columns,
});
const sorted: Product[] = sortRows(filtered, {
  sorts: [{ key: 'quantity', direction: 'desc' }],
  columns,
});
const page = paginate(sorted, { page: 1, pageSize: 25 });

const csvColumns: TableCsvColumn[] = [
  { key: 'id', title: 'کد' },
  { key: 'name', title: 'نام' },
  { key: 'quantity', title: 'تعداد' },
];
const csv: string = toCsv(page.pageData, { columns: csvColumns, bom: true });

const state = sanitizeState(
  { page: 1, pageSize: 25, sort: [{ key: 'quantity', direction: 'desc' }] },
  { columns, pageSizes: [10, 25, 50, 100] },
);
const ordered: number = compareValues(1, 2); // < 0

export const coreExample = { filtered, sorted, page, csv, state, ordered };
```

| تابع | امضا (options-object) | نکته |
|---|---|---|
| `applyFilters` | `(rows, { globalSearch?, filters?, columns })` | جست‌وجوی سراسری فقط با عبارت غیرخالی؛ فیلترهای ستونی AND با ۶ عملگر (پیش‌فرض `contains`) |
| `sortRows` | `(rows, { sorts?, columns })` | چندستونه و پایدار؛ `compareValues` (null اول، عدد با اختلاف، بقیه `localeCompare`) |
| `paginate` | `(rows, { page?, pageSize? })` | پیش‌فرض `page: 1`, `pageSize: 10`؛ `page` به `[1, totalPages]` clamp می‌شود |
| `toCsv` | `(rows, { columns, bom?, separator?, includeHeaders? })` | پیش‌فرض `bom: true`, `separator: ','`, `includeHeaders: true`؛ escape کامل |
| `sanitizeState` | `(state, { columns, pageSizes? })` | فیلدهای ناشناخته/نامعتبر/اپراتور غیرمجاز حذف می‌شوند؛ خروجی `DataTableState` |
| `compareValues` | `(a, b) => number` | مقایسهٔ قطعی مقادیر (همان موتور `sortRows`) |

## شروع سریع

```ts test
import {
  createDataTable,
  DEFAULTS,
  type ColumnDef,
  type DataTableOptions,
  type DataTableApi,
  type DataTableState,
  type DataTableVirtualWindow,
  type CsvExportOptions,
  type ColumnSort,
  type ColumnFilter,
  type SortDirection,
} from '@zenith/data-table';

interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user';
  profile: { active: boolean };
  createdAt: string;
}

const columns: ColumnDef<User>[] = [
  { key: 'id', title: 'ID', sortable: true, width: 80, align: 'center' },
  { key: 'name', title: 'Name', sortable: true, filterable: true, editable: true, editor: 'text' },
  { key: 'email', title: 'Email', sortable: true, filterable: true },
  { key: 'role', title: 'Role', filterable: true, editable: true, editor: 'select' },
  { key: 'profile.active', title: 'Active', dataIndex: 'profile.active' },
  {
    key: 'status',
    title: 'Status',
    render: (value) => (value ? 'فعال' : 'غیرفعال'),
  },
];

const seed: User[] = [
  { id: 1, name: 'علی', email: 'ali@example.com', role: 'admin', profile: { active: true }, createdAt: '2024-01-01' },
  { id: 2, name: 'سارا', email: 'sara@example.com', role: 'user', profile: { active: false }, createdAt: '2024-02-01' },
];

const options: DataTableOptions<User> = {
  columns,
  data: seed,
  rowKey: 'id',
  pagination: { enabled: true, pageSize: 25, pageSizeOptions: [10, 25, 50, 100] },
  sorting: { enabled: true, multiColumn: true, initial: [{ key: 'name', direction: 'asc' }] },
  filtering: { enabled: true, globalSearch: true },
  selection: { enabled: true, mode: 'multiple' },
  editing: {
    enabled: true,
    mode: 'cell',
    onSave: async (row, changes) => {
      void row;
      void changes;
    },
  },
  virtual: { rowHeight: 40, overscan: 5, viewportHeight: 400 },
};

const table: DataTableApi<User> = createDataTable<User>(options);

// ── داده ──
const allUsers: User[] = table.data.get();
const filtered: User[] = table.filteredData.get();
const page: User[] = table.pageData.get();
table.setData(seed);
table.updateRow(1, { name: 'علی رضایی' });
table.appendRows([seed[0]!]);
table.removeRows([2]);

// ── ستون‌ها ──
const visibleColumns: ColumnDef<User>[] = table.visibleColumns.get();
table.toggleColumn('email');
table.toggleColumn('email', true);
table.toggleColumn('role', false);

// ── مرتب‌سازی ──
const sorts: ColumnSort[] = table.sortState.get();
table.sort('name'); // چرخه: asc → desc → null
table.sort('createdAt', 'desc');
table.sort('createdAt', null); // حذف مرتب‌سازی این ستون
table.clearSort();
const dir: SortDirection = 'asc';

// ── فیلتر و جست‌وجو ──
const filters: ColumnFilter[] = table.columnFilters.get();
table.globalSearch.set('ali');
table.setColumnFilter('role', { value: 'admin', operator: 'equals' });
table.setColumnFilter('email', { value: 'example.com' }); // operator پیش‌فرض: contains
table.clearFilters();

// ── صفحه‌بندی ──
const totalRows: number = table.totalRows.get();
const totalPages: number = table.totalPages.get();
table.goToPage(2);
table.nextPage();
table.previousPage();
table.setPageSize(50);

// ── انتخاب ──
table.toggleRowSelection(1);
const selected: Set<unknown> = table.selectedRows.get();
const selectedData: User[] = table.selectedRowData.get();
const isSelected: boolean = table.isRowSelected(1);
table.selectAll();
table.clearSelection();

// ── ویرایش ──
table.startEditing(1, 'name');
const editing: { rowKey: unknown; columnKey: string } | null = table.editingCell.get();
const saving: Promise<void> = table.saveEditing('علی');
table.cancelEditing();

// ── خروجی ──
const csvOptions: CsvExportOptions = {
  filename: 'users.csv',
  includeHeaders: true,
  separator: ',',
  bom: true,
  columns: ['id', 'name'],
  selectedOnly: true,
  download: false,
};
const csv: string = table.exportCsv(csvOptions);
table.exportToCSV('users.csv', { includeHeaders: true, separator: ';' });
table.exportToJSON('users.json');

// ── مجازی‌سازی ──
const win: DataTableVirtualWindow<User> = table.virtualWindow.get();
const startIndex: number = win.startIndex;
const visibleRows: User[] = win.visibleRows;
table.setScrollTop(120);

// ── ARIA Grid ──
if (typeof document !== 'undefined') {
  const disposeGrid: () => void = table.renderAriaGrid(document.body);
  disposeGrid();
}

// ── وضعیت ──
const state: DataTableState = table.getState();
table.loadState(state);
table.reset();

export const quickStart = {
  allUsers,
  filtered,
  page,
  visibleColumns,
  sorts,
  dir,
  filters,
  totalRows,
  totalPages,
  selected,
  selectedData,
  isSelected,
  editing,
  saving,
  csv,
  startIndex,
  visibleRows,
  state,
  defaults: DEFAULTS,
};
```

## API

### داده و ستون‌ها

| عضو | نوع | توضیح |
|---|---|---|
| `data` | `Signal<T[]>` | دادهٔ خام؛ `setData` آن را جایگزین و صفحه را ۱ می‌کند |
| `filteredData` | `ReadonlySignal<T[]>` | نتیجهٔ فیلترها + مرتب‌سازی |
| `pageData` | `ReadonlySignal<T[]>` | برش صفحهٔ جاری (در حالت `pagination.enabled: false` همان `filteredData`) |
| `setData(data)` | `void` | جایگزینی داده و بازگشت به صفحهٔ ۱ |
| `updateRow(key, changes)` | `void` | ادغام سطحی `changes` در ردیفی که `rowKey` آن برابر `key` است |
| `appendRows(rows)` | `void` | افزودن ردیف به انتها |
| `removeRows(keys)` | `void` | حذف ردیف‌ها و پاک‌کردن آن‌ها از انتخاب |
| `columns` | `Signal<ColumnDef<T>[]>` | تعریف ستون‌ها |
| `visibleColumns` | `ReadonlySignal<ColumnDef<T>[]>` | ستون‌های غیرمخفی (بر اساس `hiddenColumns` داخلی؛ `toggleColumn` آن را تغییر می‌دهد) |
| `toggleColumn(key, visible?)` | `void` | بدون آرگومان: مخفی/نمایان؛ با `visible`: نمایش یا مخفی‌سازی صریح |

> `rowKey` به‌صورت مستقیم با `Reflect.get(row, rowKey)` خوانده می‌شود (نه مسیر تودرتو). اگر کلید ردیف شما در فیلد تودرتو است، آن را در سطح ردیف کپی کنید.

### مرتب‌سازی

| عضو | نوع | توضیح |
|---|---|---|
| `sortState` | `Signal<ColumnSort[]>` | آرایهٔ `{ key, direction }` |
| `sort(key, direction?)` | `void` | بدون `direction`: چرخهٔ `asc → desc → null`؛ با `direction`: تنظیم/حذف (`null`). در `multiColumn: false` فقط همین ستون می‌ماند؛ در `multiColumn: true` بقیه حفظ می‌شوند |
| `clearSort()` | `void` | پاک‌کردن همهٔ مرتب‌سازی‌ها |
| `sorting.initial` | `ColumnSort[]` | مرتب‌سازی آغازین |

- اگر `sorting.enabled` برابر `false` باشد، `sort` کاری نمی‌کند و مرتب‌سازی در `filteredData` اعمال نمی‌شود.
- مقایسهٔ مقادیر: `null/undefined` اول، اعداد با اختلاف عددی، بقیه با `String(a).localeCompare(String(b))`.

### فیلتر و جست‌وجو

| عضو | نوع | توضیح |
|---|---|---|
| `globalSearch` | `Signal<string>` | جست‌وجوی case-insensitive در همهٔ ستون‌ها (فقط وقتی `filtering.globalSearch` روشن باشد) |
| `columnFilters` | `Signal<ColumnFilter[]>` | فیلترهای فعال ستون‌ها |
| `setColumnFilter(key, { value, operator? })` | `void` | شکل canonical؛ `operator` پیش‌فرض `'contains'`؛ مقدار خالی/فاصله فیلتر آن ستون را حذف می‌کند |
| `setColumnFilter(key, value, operator?)` | `void` | **منسوخ** (`ZEN-DEPR-089`)؛ به شکل آبجکتی مهاجرت کنید |
| `clearFilters()` | `void` | پاک‌کردن فیلترهای ستونی و `globalSearch` و بازگشت به صفحهٔ ۱ |

عملگرها: `contains` (پیش‌فرض)، `equals`، `startsWith`، `endsWith`، `greaterThan`، `lessThan`.

- همهٔ مقایسه‌ها روی `String(value ?? '')` و lowercase انجام می‌شوند؛ `greaterThan`/`lessThan` هر دو طرف را با `Number()` تبدیل می‌کنند.
- `filtering.enabled: false` باعث می‌شود `setColumnFilter` عملاً فیلتری اضافه نکند (و `globalSearch` هم در صورت `globalSearch: false` بی‌اثر است).
- فیلترهای ستونی با `every` ترکیب می‌شوند (AND).
- `ColumnDef.filterable` و `sortable` در موتور فعلی بررسی نمی‌شوند؛ محدودیت را در لایهٔ UI اعمال کنید.

### صفحه‌بندی

| عضو | نوع | توضیح |
|---|---|---|
| `currentPage` | `Signal<number>` | صفحهٔ جاری (از ۱) |
| `pageSize` | `Signal<number>` | اندازهٔ صفحه؛ تغییر با `setPageSize` صفحه را به ۱ برمی‌گرداند |
| `totalRows` | `ReadonlySignal<number>` | تعداد ردیف‌های فیلترشده |
| `totalPages` | `ReadonlySignal<number>` | حداقل ۱؛ در `pagination.enabled: false` همیشه ۱ |
| `goToPage(page)` | `void` | محدودسازی به بازهٔ `1..totalPages` |
| `nextPage()` / `previousPage()` | `void` | یک صفحه جلو/عقب با همان محدودسازی |
| `setPageSize(size)` | `void` | اندازهٔ صفحه و بازگشت به صفحهٔ ۱ |

### انتخاب

| عضو | نوع | توضیح |
|---|---|---|
| `selectedRows` | `Signal<Set<unknown>>` | مجموعهٔ کلید ردیف‌ها |
| `selectedRowData` | `ReadonlySignal<T[]>` | ردیف‌های انتخاب‌شده از دادهٔ خام (به ترتیب `data`) |
| `isRowSelected(key)` | `boolean` | بررسی انتخاب |
| `toggleRowSelection(key)` | `void` | در `single` فقط همین کلید (پاک‌سایرین)؛ در `multiple` تغییر وضعیت؛ اگر `selection.enabled` خاموش باشد no-op |
| `selectAll()` | `void` | فقط در `multiple`: انتخاب ردیف‌های `pageData` جاری |
| `clearSelection()` | `void` | پاک‌کردن انتخاب |

### ویرایش درون‌خطی

| عضو | نوع | توضیح |
|---|---|---|
| `editingCell` | `Signal<{ rowKey: unknown; columnKey: string } \| null>` | سلول در حال ویرایش |
| `startEditing(rowKey, columnKey)` | `void` | فقط اگر `editing.enabled` روشن باشد |
| `cancelEditing()` | `void` | بستن بدون ذخیره |
| `saveEditing(value)` | `Promise<void>` | نوشتن مقدار در مسیر `dataIndex \|\| key` (با ساخت آبجکت برای مسیرهای تودرتوی ناموجود)، `updateRow`، فراخوانی `editing.onSave(row, changes)` و بستن `editingCell` |

- اگر `editing.onSave` خطا پرتاب کند، `editingCell` بسته نمی‌شود و خطا به فراخواننده می‌رسد.
- مقدار ویرایش‌شده `unknown` است؛ پیش از استفاده در UI آن را narrow کنید.

### خروجی

| عضو | امضا | پیش‌فرض‌ها | توضیح |
|---|---|---|---|
| `exportCsv` | `(options?: CsvExportOptions) => string` | `filename: 'data.csv'`, `includeHeaders: true`, `separator: ','`, `bom: false`, `selectedOnly: false`, `download: false` | ستون‌ها از `visibleColumns` (و در صورت `columns` فیلترشده)؛ ردیف‌ها از `filteredData` یا `selectedRowData`؛ escape کامل `"`/جداکننده/خط جدید |
| `exportToCSV` | `(filename?: string, options?: { includeHeaders?: boolean; separator?: string }) => void` | `filename: 'data.csv'`, `includeHeaders: true`, `separator: ','` | خطی و مستقیم در مرورگر دانلود می‌کند (خروج `document` = no-op)؛ بدون BOM |
| `exportToJSON` | `(filename?: string) => void` | `filename: 'data.json'` | `JSON.stringify(filteredData, null, 2)` و دانلود در مرورگر |

> برای نمایش صحیح فارسی در Excel از `exportCsv({ bom: true, download: true })` استفاده کنید.

### مجازی‌سازی و ARIA Grid

| عضو | نوع | توضیح |
|---|---|---|
| `virtual` (گزینه) | `boolean \| { rowHeight?: number; overscan?: number; viewportHeight?: number }` | پیش‌فرض‌های داخلی: `rowHeight: 40`, `overscan: 5`, `viewportHeight: 400` |
| `virtualWindow` | `ReadonlySignal<DataTableVirtualWindow<T>>` | `{ startIndex, endIndex, offsetTop, totalHeight, visibleRows }` |
| `setScrollTop(scrollTop)` | `void` | مقدار را حداقل صفر می‌کند |
| `renderAriaGrid(container)` | `(container: HTMLElement) => () => void` | رندر یک‌بار مصرف ARIA Grid روی کانتینر و بازگرداندن `Cleanup` برای حذف listener کیبورد |

- با `virtual: false` (پیش‌فرض): `virtualWindow` همان `pageData` است با `startIndex: 0`, `endIndex: pageData.length`, `totalHeight: pageData.length * 40`.
- با `virtual` فعال: پنجره روی **`filteredData`** محاسبه می‌شود (صفحه‌بندی در این حالت نادیده گرفته می‌شود): `startIndex = max(0, floor(scrollTop/rowHeight) - overscan)`، `endIndex = min(total, floor(scrollTop/rowHeight) + ceil(viewportHeight/rowHeight) + overscan)`.
- `renderAriaGrid` یک snapshot از وضعیت فعلی می‌سازد (به سیگنال‌ها subscribe نمی‌کند)؛ برای به‌روزرسانی مجدداً صدا بزنید. ویژگی‌ها: `role="grid"`، `aria-rowcount` (تعداد کل ردیف‌ها)، `aria-colcount`، `aria-sort` روی هدرهای `sortable`، `aria-selected` روی ردیف، `aria-rowindex`/`aria-colindex` و tabindex چرخشی روی سلول‌ها با کلیدهای جهت‌نما (چپ/راست با تشخیص `dir` از صفت/inherited/computed style).
- در `renderAriaGrid` محتوای سلول‌ها با `getNestedValue` خوانده و `String(value ?? '')` نوشته می‌شود؛ `render` سفارشی و ویرایشگرها رندر نمی‌شوند.

### وضعیت

| عضو | امضا | توضیح |
|---|---|---|
| `getState()` | `() => DataTableState` | `{ sort, filters, globalSearch, page, pageSize, selectedRows, hiddenColumns }` (سریال‌پذیر) |
| `loadState(state)` | `(state: DataTableState) => void` | بازگردانی فیلدها؛ برای `page`/`pageSize` فقط مقدار truthy اعمال می‌شود |
| `reset()` | `void` | پاک‌کردن sort/filters/globalSearch/selectedRows/hiddenColumns/editingCell و بازگشت `page` به ۱ و `pageSize` به مقدار `pagination.pageSize` |

> `reset()` داده (`data`) و تعریف ستون‌ها (`columns`) را تغییر نمی‌دهد.

## گزینه‌های `DataTableOptions<T>`

| گزینه | نوع | پیش‌فرض واقعی | توضیح |
|---|---|---|---|
| `columns` | `ColumnDef<T>[]` | — (الزامی) | تعریف ستون‌ها |
| `data` | `T[]` | `[]` | دادهٔ اولیه (کپی سطحی) |
| `rowKey` | `string` | `'id'` | نام فیلد یکتای ردیف |
| `pagination` | `{ enabled: boolean; pageSize: number; pageSizeOptions?: number[] }` | `{ enabled: true, pageSize: 10, pageSizeOptions: [10, 25, 50, 100] }` | اگر خود آبجکت `pagination` ندهید همین پیش‌فرض کامل اعمال می‌شود |
| `sorting` | `{ enabled: boolean; multiColumn?: boolean; initial?: ColumnSort[] }` | `{ enabled: true, multiColumn: false }` | مرتب‌سازی پیش‌فرض روشن است |
| `filtering` | `{ enabled: boolean; globalSearch?: boolean }` | `{ enabled: true, globalSearch: true }` | فیلتر و جست‌وجوی سراسری روشن |
| `selection` | `{ enabled: boolean; mode?: 'single' \| 'multiple' }` | `{ enabled: false, mode: 'multiple' }` | انتخاب ردیف |
| `editing` | `{ enabled: boolean; mode?: 'cell' \| 'row'; onSave?: (row: T, changes: Partial<T>) => Promise<void> \| void }` | `{ enabled: false, mode: 'cell' }` | `mode` فعلاً فقط متادیتا است؛ ذخیره همیشه یک سلول را مینویسد |
| `virtual` | `boolean \| { rowHeight?: number; overscan?: number; viewportHeight?: number }` | خاموش | پیش‌فرض‌های داخلی `40`/`5`/`400` |
| `columnGroups` | `Array<{ title: string; columns: string[] }>` | — | در نوع پذیرفته شده اما موتور/رندرگر فعلی آن را مصرف نمی‌کند |

### `ColumnDef<T>`

| فیلد | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `key` | `string` | — | کلید یکتا (الزامی) |
| `title` | `string` | — | عنوان هدر (الزامی) |
| `dataIndex` | `string` | همان `key` | مسیر مقدار با نقطه (`a.b`) |
| `render` | `(value: unknown, row: T, index: number) => string \| HTMLElement` | — | تابع رندر سفارشی (فقط برای لایهٔ UI؛ در `renderAriaGrid` استفاده نمی‌شود) |
| `sortable` | `boolean` | — | راهنمای UI؛ در موتور اعمال نمی‌شود (برای `aria-sort` در `renderAriaGrid` بررسی می‌شود) |
| `filterable` | `boolean` | — | راهنمای UI؛ موتور همهٔ ستون‌ها را در صورت وجود فیلتر بررسی می‌کند |
| `width` | `string \| number` | — | راهنمای UI |
| `align` | `'left' \| 'center' \| 'right'` | — | راهنمای UI |
| `editable` | `boolean` | — | راهنمای UI |
| `editor` | `'text' \| 'number' \| 'select' \| 'checkbox' \| 'date'` | — | راهنمای UI برای انتخاب ویرایشگر |
| `editorOptions` | `Array<{ label: string; value: unknown }>` | — | راهنمای UI برای `editor: 'select'` |
| `hidden` | `boolean` | — | در `visibleColumns` بررسی نمی‌شود؛ برای مخفی‌سازی از `toggleColumn` استفاده کنید |
| `group` | `string` | — | راهنمای گروه‌بندی ستون |
| `className` | `string` | — | راهنمای UI |

### `ColumnFilterOptions` / `ColumnFilter`

```ts
interface ColumnFilterOptions {
  value: string;
  operator?: 'contains' | 'equals' | 'startsWith' | 'endsWith' | 'greaterThan' | 'lessThan';
}
interface ColumnFilter extends ColumnFilterOptions {
  key: string;
}
```

ورودی canonical `setColumnFilter` با schema اعتبارسنجی می‌شود؛ `value` باید رشته باشد و `operator` فقط یکی از ۶ مقدار بالا.

### `CsvExportOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `filename` | `string` | `'data.csv'` | نام فایل (فقط با `download: true`) |
| `includeHeaders` | `boolean` | `true` | ردیف عنوان ستون‌ها |
| `separator` | `string` | `','` | جداکننده |
| `bom` | `boolean` | `false` | افزودن `\uFEFF` برای فارسی در Excel |
| `columns` | `string[]` | همهٔ ستون‌های قابل‌مشاهده | انتخاب کلید ستون‌ها |
| `selectedOnly` | `boolean` | `false` | فقط ردیف‌های انتخاب‌شده |
| `download` | `boolean` | `false` | دانلود فایل در مرورگر |

### `DEFAULTS` (نکتهٔ صداقت)

`DEFAULTS` صادرشده از ریشهٔ پکیج یک آبجکت منجمد نمادین قدیمی است:

```ts
{ pageSize: 10, initialPage: 1, selectable: false, multiSort: false }
```

این آبجکت با قرارداد واقعی `createDataTable` **یکی نیست**: `initialPage` در `DataTableOptions` وجود ندارد، `selectable`/`multiSort` نام واقعی گزینه‌ها نیستند (`selection.enabled`/`sorting.multiColumn`)، و پیش‌فرض واقعی `sorting.enabled`/`filtering.enabled` روشن است. برای مقادیر معتبر به جدول `DataTableOptions` بالا و پیش‌فرض‌های داخل `createDataTable` تکیه کنید.

## نمونهٔ رندر ARIA Grid

```ts
const table = createDataTable<User>({ columns, data: users, rowKey: 'id' });
const container = document.getElementById('users-grid')!;
const dispose = table.renderAriaGrid(container);
// در پایان عمر ویو:
dispose();
```

```html
<div id="users-grid" dir="rtl" tabindex="0"></div>
```

## خطاها و مهاجرت

| مورد | توضیح |
|---|---|
| `ZEN-DEPR-089` | فراخوانی شکل قدیمی `setColumnFilter(key, value, operator?)`؛ به `setColumnFilter(key, { value, operator })` مهاجرت کنید |
| ValueError اسکیما | `setColumnFilter(key, options)` ورودی نامعتبر (مثلاً `value` غیررشته یا `operator` خارج از enum) را رد می‌کند |
| `TypeError` در `saveEditing` | نوشتن روی مسیر تودرتوی غیرقابل‌نوشتن (مقدار اولیه/پریمیتیو) خطای `Cannot assign ...` می‌دهد |

## مستندات مرتبط

- [`@zenith/state`](../state/README.md) — `signal`/`computed`/`Signal`
- [`@zenith/schema`](../schema/README.md) — `defineOptions` و `s.object`
- [`@zenith/errors`](../errors/README.md) — `deprecate` و `ZEN-DEPR-089`
- [`@zenith/a11y`](../a11y/README.md) — الگوهای ARIA و ناوبری کیبورد
- [`@zenith/virtual-list`](../virtual-list/README.md) — مجازی‌سازی فهرست‌ها
- [docs/OPTIONS-REFERENCE.md](../../docs/OPTIONS-REFERENCE.md) — مرجع تولیدشدهٔ گزینه‌ها
- [README ریشه](../../README.md)

## مجوز

MIT
