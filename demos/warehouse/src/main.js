// demos/warehouse/src/main.js
// Warehouse / logistics panel demo for Zenith. Demo-only: the dataset is
// generated deterministically in memory and table state is saved to
// localStorage through @zenith/storage; nothing here is imported by a product
// package. Exercises @zenith/data-table (multi-sort, per-column filters,
// pagination, multi-selection, column groups/visibility, CSV export, state
// save/restore), @zenith/jalali, @zenith/feature-flags, @zenith/actions,
// @zenith/analytics, @zenith/head, @zenith/storage, @zenith/notifications,
// @zenith/a11y, @zenith/theme and @zenith/i18n over ./logic.js.
import { effect, untrack } from '@zenith/state';
import { flushSync } from '@zenith/scheduler';
import { createDataTable } from '@zenith/data-table';
import { createFlags } from '@zenith/feature-flags';
import { ActionRegistry } from '@zenith/actions';
import { createAnalytics } from '@zenith/analytics';
import { createHead } from '@zenith/head';
import { createTheme } from '@zenith/theme';
import { createI18n } from '@zenith/i18n';
import { createLiveRegion } from '@zenith/a11y';
import { createStorage } from '@zenith/storage';
import {
  getNotificationsByPosition,
  notify,
  renderAccessibleToast,
} from '@zenith/notifications';
import { toPersianDigits, formatJalali } from '@zenith/jalali';
import {
  CATEGORIES,
  ROW_COUNT,
  STATUS_KEYS,
  WAREHOUSES,
  buildRows,
  datasetStats,
  sanitizeState,
} from './logic.js';

// ── tiny DOM helpers (textContent only for data) ─────────────────────────────

const $ = (id) => document.getElementById(id);

function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key === 'text') el.textContent = String(value);
    else if (key === 'on') {
      for (const [eventName, handler] of Object.entries(value)) {
        el.addEventListener(eventName, handler);
      }
    } else if (
      key === 'disabled' ||
      key === 'hidden' ||
      key === 'required' ||
      key === 'checked' ||
      key === 'selected'
    ) {
      el[key] = Boolean(value);
    } else if (value === true) el.setAttribute(key, '');
    else el.setAttribute(key, String(value));
  }
  appendChildren(el, children);
  return el;
}

function appendChildren(parent, children) {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) appendChildren(parent, child);
    else if (child instanceof Node) parent.appendChild(child);
    else parent.appendChild(document.createTextNode(String(child)));
  }
}

function setText(id, text) {
  const el = $(id);
  if (el) el.textContent = text;
}

function setAttr(id, name, value) {
  const el = $(id);
  if (el) el.setAttribute(name, value);
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// ── i18n ─────────────────────────────────────────────────────────────────────

const messages = {
  fa: {
    meta: {
      title: 'پنل انبار و لجستیک Zenith',
      description:
        'دموی پنل انبار با جدول دادهٔ واکنشی، فیلتر سنگین، مرتب‌سازی چندستونه، انتخاب گروهی و خروجی CSV',
    },
    app: { title: 'پنل انبار و لجستیک Zenith' },
    nav: { back: 'همهٔ دموها', lang: 'تغییر زبان' },
    theme: { toLight: 'فعال‌سازی تم روشن', toDark: 'فعال‌سازی تم تاریک' },
    stats: {
      heading: 'شاخص‌های موجودی',
      total: 'کالاهای نمایش‌داده‌شده',
      units: 'مجموع موجودی',
      value: 'ارزش انبار (تومان)',
      low: 'کم‌موجود',
      out: 'ناموجود',
    },
    filters: {
      title: 'فیلتر و جست‌وجو',
      search: 'جست‌وجوی سراسری',
      searchPlaceholder: 'نام کالا، SKU، دسته…',
      category: 'دسته',
      warehouse: 'انبار',
      status: 'وضعیت موجودی',
      quantity: 'موجودی',
      price: 'قیمت واحد',
      qtyOp: 'عملگر موجودی',
      priceOp: 'عملگر قیمت',
      gt: 'بیشتر از',
      lt: 'کمتر از',
      all: 'همه',
      clear: 'پاک‌کردن فیلترها',
      clearSort: 'پاک‌کردن مرتب‌سازی',
      summary: '{shown} از {total} کالا',
    },
    status: {
      'in-stock': 'موجود',
      'low-stock': 'کم‌موجود',
      'out-of-stock': 'ناموجود',
    },
    group: {
      identity: 'شناسه و نام کالا',
      stock: 'دسته، انبار و موجودی',
      pricing: 'قیمت',
      meta: 'به‌روزرسانی',
    },
    col: {
      id: 'کد',
      sku: 'SKU',
      name: 'نام کالا',
      category: 'دسته',
      warehouse: 'انبار',
      quantity: 'موجودی',
      reorderPoint: 'نقطه سفارش',
      unitPrice: 'قیمت واحد',
      status: 'وضعیت',
      updatedAt: 'آخرین به‌روزرسانی',
    },
    table: {
      title: 'جدول موجودی انبار',
      caption: 'جدول موجودی انبار با مرتب‌سازی و فیلتر',
      selectRow: 'انتخاب {name} ({id})',
      selectPage: 'انتخاب همهٔ ردیف‌های این صفحه',
      empty: 'هیچ کالایی با این فیلترها پیدا نشد.',
      columnsTitle: 'ستون‌های قابل نمایش',
      prev: 'قبلی',
      next: 'بعدی',
      pageInfo: 'صفحهٔ {page} از {pages} — {rows} ردیف',
      pageSize: 'تعداد در صفحه',
      sortSummary: 'مرتب‌سازی: {list}',
      sortNone: 'بدون مرتب‌سازی',
      sortItem: '{column} ({direction})',
      dirAsc: 'صعودی',
      dirDesc: 'نزولی',
      selectFirst: 'این صفحه ردیفی ندارد.',
      unitToman: 'تومان',
      unitCount: 'عدد',
    },
    buttons: {
      exportCsv: 'خروجی CSV',
      exportJson: 'خروجی JSON',
      saveState: 'ذخیرهٔ وضعیت',
      restoreState: 'بازیابی وضعیت',
      resetState: 'بازنشانی',
    },
    bulk: {
      count: '{count} کالا انتخاب شده است.',
      export: 'خروجی انتخاب‌شده‌ها',
      clear: 'لغو انتخاب',
      noneSelected: 'هیچ ردیفی انتخاب نشده است.',
      cleared: 'انتخاب ردیف‌ها پاک شد.',
    },
    state: {
      saved: 'وضعیت جدول (فیلترها، مرتب‌سازی، صفحه و ستون‌ها) ذخیره شد.',
      restored: 'وضعیت ذخیره‌شده بازیابی شد.',
      none: 'وضعیت ذخیره‌شده‌ای پیدا نشد.',
      reset: 'جدول به وضعیت اولیه بازنشانی شد.',
    },
    toasts: {
      exported: 'فایل {format} با {count} ردیف خروجی گرفته شد.',
      stateSaved: 'وضعیت جدول ذخیره شد.',
      stateRestored: 'وضعیت جدول بازیابی شد.',
      stateReset: 'وضعیت جدول بازنشانی شد.',
      filtersCleared: 'فیلترها پاک شد.',
      sortCleared: 'مرتب‌سازی پاک شد.',
      selectBlocked: 'پرچم عملیات گروهی خاموش است.',
    },
    flags: {
      title: 'پرچم‌های ویژگی',
      subtitle: 'هر پرچم بخشی از رفتار پنل انبار را بدون بارگذاری مجدد تغییر می‌دهد.',
      bulk: 'عملیات گروهی و انتخاب ردیف',
      lowstock: 'هشدار کم‌موجودی و ناموجودی',
      dense: 'نمایش فشردهٔ ردیف‌ها',
      changed: 'پرچم «{name}» {state} شد.',
      on: 'روشن',
      off: 'خاموش',
      blocked: 'پرچم عملیات گروهی خاموش است.',
      lowBanner: '{low} کالای کم‌موجود و {out} کالای ناموجود در نمای فعلی وجود دارد.',
    },
    analytics: {
      title: 'تحلیل رویدادها',
      granted: 'رضایت ثبت شده است؛ رویدادها فقط در حافظهٔ همین صفحه نگه داشته می‌شوند.',
      denied: 'بدون رضایت هیچ رویدادی ارسال نمی‌شود.',
      consent: 'رضایت برای ثبت رویداد تحلیلی',
      empty: 'هنوز رویدادی ثبت نشده است.',
      consentGranted: 'رضایت ثبت شد.',
      consentRevoked: 'رضایت لغو شد.',
    },
    actions: {
      title: 'گزارش اکشن‌ها',
      empty: 'هنوز اکشنی اجرا نشده است.',
      running: 'اجرا: {name} {args}',
      done: 'پایان: {name} {args}',
      blocked: 'متوقف: {name} — {reason}',
      error: 'خطا: {name} — {reason}',
    },
  },
  en: {
    meta: {
      title: 'Zenith Warehouse & Logistics Panel',
      description:
        'Warehouse panel demo with a reactive data table, heavy filtering, multi-column sorting, bulk selection and CSV export',
    },
    app: { title: 'Zenith Warehouse & Logistics Panel' },
    nav: { back: 'All demos', lang: 'Change language' },
    theme: { toLight: 'Switch to light theme', toDark: 'Switch to dark theme' },
    stats: {
      heading: 'Inventory KPIs',
      total: 'Items shown',
      units: 'Total units',
      value: 'Inventory value (Toman)',
      low: 'Low stock',
      out: 'Out of stock',
    },
    filters: {
      title: 'Filter & search',
      search: 'Global search',
      searchPlaceholder: 'Product name, SKU, category…',
      category: 'Category',
      warehouse: 'Warehouse',
      status: 'Stock status',
      quantity: 'Quantity',
      price: 'Unit price',
      qtyOp: 'Quantity operator',
      priceOp: 'Price operator',
      gt: 'Greater than',
      lt: 'Less than',
      all: 'All',
      clear: 'Clear filters',
      clearSort: 'Clear sorting',
      summary: '{shown} of {total} items',
    },
    status: {
      'in-stock': 'In stock',
      'low-stock': 'Low stock',
      'out-of-stock': 'Out of stock',
    },
    group: {
      identity: 'Identity',
      stock: 'Category, warehouse & stock',
      pricing: 'Pricing',
      meta: 'Updated',
    },
    col: {
      id: 'ID',
      sku: 'SKU',
      name: 'Product',
      category: 'Category',
      warehouse: 'Warehouse',
      quantity: 'Quantity',
      reorderPoint: 'Reorder point',
      unitPrice: 'Unit price',
      status: 'Status',
      updatedAt: 'Last updated',
    },
    table: {
      title: 'Inventory table',
      caption: 'Inventory table with sorting and filtering',
      selectRow: 'Select {name} ({id})',
      selectPage: 'Select all rows on this page',
      empty: 'No items match these filters.',
      columnsTitle: 'Visible columns',
      prev: 'Previous',
      next: 'Next',
      pageInfo: 'Page {page} of {pages} — {rows} rows',
      pageSize: 'Rows per page',
      sortSummary: 'Sort: {list}',
      sortNone: 'No sorting',
      sortItem: '{column} ({direction})',
      dirAsc: 'ascending',
      dirDesc: 'descending',
      selectFirst: 'This page has no rows.',
      unitToman: 'Toman',
      unitCount: 'pcs',
    },
    buttons: {
      exportCsv: 'Export CSV',
      exportJson: 'Export JSON',
      saveState: 'Save state',
      restoreState: 'Restore state',
      resetState: 'Reset',
    },
    bulk: {
      count: '{count} item(s) selected.',
      export: 'Export selected',
      clear: 'Clear selection',
      noneSelected: 'No rows are selected.',
      cleared: 'Row selection cleared.',
    },
    state: {
      saved: 'Table state (filters, sorting, page and columns) saved.',
      restored: 'Saved state restored.',
      none: 'No saved state was found.',
      reset: 'Table reset to its initial state.',
    },
    toasts: {
      exported: 'Exported {count} rows to {format}.',
      stateSaved: 'Table state saved.',
      stateRestored: 'Table state restored.',
      stateReset: 'Table state reset.',
      filtersCleared: 'Filters cleared.',
      sortCleared: 'Sorting cleared.',
      selectBlocked: 'The bulk actions flag is off.',
    },
    flags: {
      title: 'Feature flags',
      subtitle: 'Each flag changes part of the warehouse panel without a reload.',
      bulk: 'Bulk actions and row selection',
      lowstock: 'Low-stock and out-of-stock alert',
      dense: 'Dense row layout',
      changed: 'Flag "{name}" turned {state}.',
      on: 'on',
      off: 'off',
      blocked: 'The bulk actions flag is off.',
      lowBanner: '{low} low-stock and {out} out-of-stock items in the current view.',
    },
    analytics: {
      title: 'Event analytics',
      granted: 'Consent granted; events are kept in this page memory only.',
      denied: 'No event is sent without consent.',
      consent: 'Consent to record analytics events',
      empty: 'No events recorded yet.',
      consentGranted: 'Consent granted.',
      consentRevoked: 'Consent revoked.',
    },
    actions: {
      title: 'Action log',
      empty: 'No action has run yet.',
      running: 'Run: {name} {args}',
      done: 'Done: {name} {args}',
      blocked: 'Stopped: {name} — {reason}',
      error: 'Error: {name} — {reason}',
    },
  },
};

const i18n = createI18n({
  locale: 'fa',
  fallbackLocale: 'en',
  messages,
  escapeParams: false,
  syncDocument: false,
  warnOnMissing: false,
  persist: false,
});

function t(key, params) {
  return i18n.t(key, params ? { params } : undefined);
}

const currentLocale = () => i18n.locale.get();

function digits(value) {
  const text = String(value);
  return currentLocale() === 'fa' ? toPersianDigits(text) : text;
}

function formatNumber(value) {
  const locale = currentLocale() === 'fa' ? 'fa-IR' : 'en-US';
  try {
    return new Intl.NumberFormat(locale).format(Number(value));
  } catch {
    return digits(value);
  }
}

function formatUpdated(iso) {
  if (!iso) return '—';
  if (currentLocale() === 'fa') {
    try {
      return formatJalali(`${iso}T12:00:00Z`, 'YYYY/MM/DD', { digits: 'persian' });
    } catch {
      return digits(iso);
    }
  }
  return iso;
}

// ── services ─────────────────────────────────────────────────────────────────

const theme = createTheme({ defaultMode: 'dark', storageKey: 'warehouse.theme' });
const liveRegion = createLiveRegion({ politeness: 'polite' });
const storage = createStorage({ namespace: 'zenith-warehouse' });

const head = createHead({ document, titleTemplate: '%s', dedupe: true });
head.push(() => ({
  title: t('meta.title'),
  meta: [{ name: 'description', content: t('meta.description') }],
  htmlAttrs: {
    lang: i18n.locale.get(),
    dir: i18n.locale.get() === 'fa' ? 'rtl' : 'ltr',
  },
}));

// ── notifications → accessible toasts ────────────────────────────────────────

function announceToast(type, message) {
  notify(message, { type, position: 'top-left', duration: 5000 });
  liveRegion.announce(message);
}

const toastElements = new Map();
effect(() => {
  const byPosition = getNotificationsByPosition().get();
  const list = byPosition['top-left'] ?? [];
  untrack(() => {
    const host = $('toasts');
    if (!host) return;
    const seen = new Set();
    for (const notification of list) {
      seen.add(notification.id);
      if (toastElements.has(notification.id)) continue;
      const el = renderAccessibleToast(notification);
      el.dataset.type = notification.type;
      toastElements.set(notification.id, el);
      host.appendChild(el);
    }
    for (const [id, el] of [...toastElements]) {
      if (seen.has(id)) continue;
      try {
        el.dispose?.();
      } catch {
        /* ignore */
      }
      el.remove();
      toastElements.delete(id);
    }
  });
});

// ── feature flags ────────────────────────────────────────────────────────────

const FLAG_NAMES = {
  bulk: 'warehouse.bulkActions',
  lowstock: 'warehouse.lowStockAlert',
  dense: 'warehouse.denseRows',
};

const flags = createFlags({
  source: {
    'warehouse.bulkActions': true,
    'warehouse.lowStockAlert': true,
    'warehouse.denseRows': false,
  },
  context: { userId: 'warehouse-demo' },
  rollout: 'hash',
  persist: false,
});

const flag = (key) => flags.flag(FLAG_NAMES[key]).get();
const flagOverrides = {};
// Create every flag's computed at module scope. Creating one lazily during the
// first effect run would tie its owner to that effect, and a disposed owner
// makes the computed return its last cached value forever after.
for (const name of Object.values(FLAG_NAMES)) flags.flag(name);

// ── analytics (consent-first, in-memory provider) ────────────────────────────

const analyticsEvents = [];
let storedConsent = false;
try {
  storedConsent = storage.get('analytics-consent', false) === true;
} catch {
  storedConsent = false;
}

const analytics = createAnalytics({
  consent: { required: true, default: storedConsent },
  providers: [
    {
      name: 'memory',
      send(event) {
        analyticsEvents.push(event);
        renderAnalytics();
      },
    },
  ],
  batch: { size: 1, interval: 0 },
  autoPageViews: false,
});

// ── columns + table ──────────────────────────────────────────────────────────

const PAGE_SIZES = [10, 25, 50, 100];

const COLUMN_SPECS = [
  { key: 'id', titleKey: 'col.id' },
  { key: 'sku', titleKey: 'col.sku' },
  { key: 'name', titleKey: 'col.name' },
  { key: 'category', titleKey: 'col.category' },
  { key: 'warehouse', titleKey: 'col.warehouse' },
  { key: 'quantity', titleKey: 'col.quantity' },
  { key: 'reorderPoint', titleKey: 'col.reorderPoint' },
  { key: 'status', titleKey: 'col.status' },
  { key: 'unitPrice', titleKey: 'col.unitPrice' },
  { key: 'updatedAt', titleKey: 'col.updatedAt' },
];

const COLUMN_GROUP_SPECS = [
  { key: 'identity', titleKey: 'group.identity', columns: ['id', 'sku', 'name'] },
  {
    key: 'stock',
    titleKey: 'group.stock',
    columns: ['category', 'warehouse', 'quantity', 'reorderPoint', 'status'],
  },
  { key: 'pricing', titleKey: 'group.pricing', columns: ['unitPrice'] },
  { key: 'meta', titleKey: 'group.meta', columns: ['updatedAt'] },
];

function buildColumns() {
  return COLUMN_SPECS.map((spec) => ({
    key: spec.key,
    title: t(spec.titleKey),
    dataIndex: spec.key,
    sortable: true,
    filterable: true,
  }));
}

function buildColumnGroups() {
  return COLUMN_GROUP_SPECS.map((group) => ({
    title: t(group.titleKey),
    columns: [...group.columns],
  }));
}

const rows = buildRows();

const table = createDataTable({
  columns: buildColumns(),
  data: rows,
  rowKey: 'id',
  pagination: { enabled: true, pageSize: 10, pageSizeOptions: PAGE_SIZES },
  sorting: { enabled: true, multiColumn: true },
  filtering: { enabled: true, globalSearch: true },
  selection: { enabled: true, mode: 'multiple' },
  columnGroups: buildColumnGroups(),
});

const columnTitle = (key) => t(COLUMN_SPECS.find((spec) => spec.key === key)?.titleKey ?? key);

// ── controls ─────────────────────────────────────────────────────────────────

const searchInput = $('wh-search');
const categorySelect = $('filter-category');
const warehouseSelect = $('filter-warehouse');
const statusSelect = $('filter-status');
const qtyOpSelect = $('filter-qty-op');
const qtyValueInput = $('filter-qty-value');
const priceOpSelect = $('filter-price-op');
const priceValueInput = $('filter-price-value');
const pageSizeSelect = $('page-size');
const tableWrap = $('table-wrap');

function fillSelect(select, options, allLabel) {
  if (!select) return;
  const previous = select.value;
  select.replaceChildren(
    h('option', { value: '', text: allLabel }),
    ...options.map((option) => h('option', { value: option.value, text: option.label })),
  );
  select.value = options.some((option) => option.value === previous) ? previous : '';
}

function fillOperatorSelect(select, label) {
  if (!select) return;
  const previous = select.value || 'greaterThan';
  select.replaceChildren(
    h('option', { value: 'greaterThan', text: t('filters.gt') }),
    h('option', { value: 'lessThan', text: t('filters.lt') }),
  );
  select.value = previous === 'lessThan' ? 'lessThan' : 'greaterThan';
  select.setAttribute('aria-label', label);
}

function renderFilterOptions() {
  fillSelect(
    categorySelect,
    CATEGORIES.map((category) => ({ value: category, label: category })),
    t('filters.all'),
  );
  fillSelect(
    warehouseSelect,
    WAREHOUSES.map((warehouse) => ({ value: warehouse, label: warehouse })),
    t('filters.all'),
  );
  fillSelect(
    statusSelect,
    STATUS_KEYS.map((status) => ({ value: status, label: t(`status.${status}`) })),
    t('filters.all'),
  );
  fillOperatorSelect(qtyOpSelect, t('filters.qtyOp'));
  fillOperatorSelect(priceOpSelect, t('filters.priceOp'));
  if (pageSizeSelect) {
    const previous = pageSizeSelect.value || '10';
    pageSizeSelect.replaceChildren(
      ...PAGE_SIZES.map((size) => h('option', { value: String(size), text: digits(size) })),
    );
    pageSizeSelect.value = PAGE_SIZES.map(String).includes(previous) ? previous : '10';
  }
}

function renderColumnToggles() {
  const host = $('column-toggles');
  if (!host) return;
  host.replaceChildren(
    ...COLUMN_SPECS.map((spec) => {
      const checkbox = h('input', {
        type: 'checkbox',
        'data-column-toggle': spec.key,
        on: {
          change: (event) => {
            table.toggleColumn(spec.key, Boolean(event.target.checked));
          },
        },
      });
      return h(
        'label',
        { class: 'check' },
        checkbox,
        h('span', { text: t(spec.titleKey) }),
      );
    }),
  );
}

function syncControls() {
  if (searchInput) searchInput.value = table.globalSearch.get();
  const filters = table.columnFilters.get();
  const byKey = (key) => filters.find((filter) => filter.key === key);
  if (categorySelect) categorySelect.value = byKey('category')?.value ?? '';
  if (warehouseSelect) warehouseSelect.value = byKey('warehouse')?.value ?? '';
  if (statusSelect) statusSelect.value = byKey('status')?.value ?? '';
  const qtyFilter = byKey('quantity');
  if (qtyValueInput) qtyValueInput.value = qtyFilter?.value ?? '';
  if (qtyOpSelect) qtyOpSelect.value = qtyFilter?.operator === 'lessThan' ? 'lessThan' : 'greaterThan';
  const priceFilter = byKey('unitPrice');
  if (priceValueInput) priceValueInput.value = priceFilter?.value ?? '';
  if (priceOpSelect) {
    priceOpSelect.value = priceFilter?.operator === 'lessThan' ? 'lessThan' : 'greaterThan';
  }
  if (pageSizeSelect) pageSizeSelect.value = String(table.pageSize.get());
}

function applyFiltersFromInputs(trackKey) {
  table.globalSearch.set(searchInput?.value ?? '');
  table.setColumnFilter('category', { value: categorySelect?.value ?? '', operator: 'equals' });
  table.setColumnFilter('warehouse', { value: warehouseSelect?.value ?? '', operator: 'equals' });
  table.setColumnFilter('status', { value: statusSelect?.value ?? '', operator: 'equals' });
  table.setColumnFilter('quantity', {
    value: qtyValueInput?.value.trim() ?? '',
    operator: qtyOpSelect?.value === 'lessThan' ? 'lessThan' : 'greaterThan',
  });
  table.setColumnFilter('unitPrice', {
    value: priceValueInput?.value.trim() ?? '',
    operator: priceOpSelect?.value === 'lessThan' ? 'lessThan' : 'greaterThan',
  });
  table.goToPage(1);
  analytics.track('filter.changed', { source: trackKey });
}

let searchTimer = null;
searchInput?.addEventListener('input', () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    searchTimer = null;
    applyFiltersFromInputs('search');
  }, 120);
});

for (const control of [
  categorySelect,
  warehouseSelect,
  statusSelect,
  qtyOpSelect,
  qtyValueInput,
  priceOpSelect,
  priceValueInput,
]) {
  if (!control) continue;
  const eventName = control.tagName === 'SELECT' ? 'change' : 'input';
  control.addEventListener(eventName, () => {
    if (searchTimer) {
      clearTimeout(searchTimer);
      searchTimer = null;
    }
    applyFiltersFromInputs(control.id);
  });
}

$('clear-filters')?.addEventListener('click', () => {
  table.clearFilters();
  syncControls();
  analytics.track('filters.cleared', {});
  announceToast('info', t('toasts.filtersCleared'));
});

$('clear-sort')?.addEventListener('click', () => {
  table.clearSort();
  analytics.track('sort.cleared', {});
  announceToast('info', t('toasts.sortCleared'));
});

$('page-prev')?.addEventListener('click', () => {
  table.previousPage();
  analytics.track('page.changed', { page: table.currentPage.get() });
});

$('page-next')?.addEventListener('click', () => {
  table.nextPage();
  analytics.track('page.changed', { page: table.currentPage.get() });
});

pageSizeSelect?.addEventListener('change', () => {
  const size = Number(pageSizeSelect.value);
  table.setPageSize(PAGE_SIZES.includes(size) ? size : 10);
  analytics.track('page.size', { size: table.pageSize.get() });
});

// ── action registry (middleware uses the positional call form) ───────────────

const actions = new ActionRegistry();
const actionRecords = [];

function summarizeArgs(args) {
  if (!args || typeof args !== 'object') return '';
  return Object.entries(args)
    .filter(([, value]) => value !== '' && value !== undefined && value !== null)
    .map(([key, value]) => `${key}=${String(value)}`)
    .join(' ');
}

function actionLine(record) {
  if (record.status === 'running') {
    return t('actions.running', { name: record.name, args: record.args });
  }
  if (record.status === 'done') {
    return t('actions.done', { name: record.name, args: record.args });
  }
  if (record.status === 'blocked') {
    const reason = record.reasonKey ? t(record.reasonKey) : (record.reason ?? '');
    return t('actions.blocked', { name: record.name, reason });
  }
  return t('actions.error', { name: record.name, reason: record.reason ?? '' });
}

function renderActions() {
  const host = $('action-log');
  if (!host) return;
  if (actionRecords.length === 0) {
    host.replaceChildren(h('li', { text: t('actions.empty') }));
    return;
  }
  host.replaceChildren(
    ...actionRecords.map((record) =>
      h('li', {
        'data-action-name': record.name,
        'data-action-status': record.status,
        text: actionLine(record),
      }),
    ),
  );
}

function recordAction(record) {
  actionRecords.push(record);
  while (actionRecords.length > 8) actionRecords.shift();
  renderActions();
}

actions.use(async (name, ctx, next) => {
  const argsText = summarizeArgs(ctx?.args);
  if (name === 'inventory.selectPage' && !flag('bulk')) {
    recordAction({ name, args: argsText, status: 'blocked', reasonKey: 'flags.blocked' });
    throw new Error(t('flags.blocked'));
  }
  recordAction({ name, args: argsText, status: 'running' });
  try {
    await next();
    recordAction({ name, args: argsText, status: 'done' });
  } catch (error) {
    recordAction({
      name,
      args: argsText,
      status: 'error',
      reason: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
});

actions.register('inventory.selectPage', {
  metadata: { description: 'انتخاب همهٔ ردیف‌های صفحهٔ جاری', category: 'warehouse' },
  fn: async () => {
    table.selectAll();
    analytics.track('rows.selected', { scope: 'page', count: table.selectedRows.get().size });
  },
});

actions.register('inventory.export', {
  metadata: { description: 'خروجی CSV/JSON از نمای فعلی جدول', category: 'warehouse' },
  fn: async (ctx) => {
    const format = ctx.args?.format === 'json' ? 'json' : 'csv';
    const selectedOnly = Boolean(ctx.args?.selectedOnly);
    if (selectedOnly && table.selectedRows.get().size === 0) {
      throw new Error(t('bulk.noneSelected'));
    }
    const exportedRows = selectedOnly ? table.selectedRowData.get() : table.filteredData.get();
    if (format === 'json') {
      downloadFile(
        'inventory.json',
        JSON.stringify(exportedRows, null, 2),
        'application/json;charset=utf-8',
      );
    } else {
      const csv = table.exportCsv({
        filename: 'inventory.csv',
        bom: true,
        selectedOnly,
        download: false,
      });
      downloadFile('inventory.csv', csv, 'text/csv;charset=utf-8');
    }
    analytics.track(`export.${format}`, { rows: exportedRows.length, selectedOnly });
    announceToast(
      'success',
      t('toasts.exported', { format: format.toUpperCase(), count: digits(exportedRows.length) }),
    );
  },
});

function runExport(args) {
  void actions.execute('inventory.export', { args }).catch((error) => {
    announceToast('warning', error instanceof Error ? error.message : String(error));
  });
}

$('export-csv')?.addEventListener('click', () => runExport({ format: 'csv' }));
$('export-json')?.addEventListener('click', () => runExport({ format: 'json' }));
$('bulk-export')?.addEventListener('click', () =>
  runExport({ format: 'csv', selectedOnly: true }),
);

$('bulk-clear')?.addEventListener('click', () => {
  table.clearSelection();
  analytics.track('selection.cleared', {});
  liveRegion.announce(t('bulk.cleared'));
});

$('save-state')?.addEventListener('click', () => {
  const state = table.getState();
  try {
    storage.set('table-state', { value: state });
    setText('state-status', t('state.saved'));
    announceToast('success', t('toasts.stateSaved'));
    analytics.track('state.saved', { filters: state.filters.length, sort: state.sort.length });
  } catch {
    announceToast('error', t('state.none'));
  }
});

$('restore-state')?.addEventListener('click', () => {
  let raw = null;
  try {
    raw = storage.get('table-state', null);
  } catch {
    raw = null;
  }
  if (!raw || typeof raw !== 'object') {
    setText('state-status', t('state.none'));
    announceToast('warning', t('state.none'));
    return;
  }
  const clean = sanitizeState(raw, {
    columns: COLUMN_SPECS,
    pageSizes: PAGE_SIZES,
  });
  table.loadState(clean);
  table.goToPage(table.currentPage.get());
  syncControls();
  setText('state-status', t('state.restored'));
  announceToast('success', t('toasts.stateRestored'));
  analytics.track('state.restored', { filters: clean.filters.length, sort: clean.sort.length });
});

$('reset-state')?.addEventListener('click', () => {
  table.reset();
  if (searchTimer) {
    clearTimeout(searchTimer);
    searchTimer = null;
  }
  syncControls();
  setText('state-status', t('state.reset'));
  announceToast('info', t('toasts.stateReset'));
  analytics.track('state.reset', {});
});

// ── table rendering ──────────────────────────────────────────────────────────

function readState() {
  return {
    filtered: table.filteredData.get(),
    pageData: table.pageData.get(),
    totalRows: table.totalRows.get(),
    totalPages: table.totalPages.get(),
    currentPage: table.currentPage.get(),
    pageSize: table.pageSize.get(),
    sortState: table.sortState.get(),
    visibleColumns: table.visibleColumns.get(),
    selectedRows: table.selectedRows.get(),
    globalSearch: table.globalSearch.get(),
    columnFilters: table.columnFilters.get(),
  };
}

function handleHeaderSort(key, additive) {
  const existing = table.sortState.get().find((sort) => sort.key === key);
  if (additive) {
    table.sort(key);
  } else {
    const nextDirection = existing?.direction === 'asc' ? 'desc' : 'asc';
    table.clearSort();
    table.sort(key, nextDirection);
  }
  const sorts = table.sortState.get();
  analytics.track('sort.changed', {
    key,
    sorts: sorts.map((sort) => `${sort.key}:${sort.direction}`).join(','),
  });
  queueMicrotask(() => {
    const button = document.querySelector(`.sort-btn[data-sort-key="${key}"]`);
    button?.focus?.();
  });
}

function renderHead(state) {
  const head = $('table-head');
  if (!head) return;
  const { visibleColumns, sortState, selectedRows, pageData } = state;
  const visibleKeys = new Set(visibleColumns.map((column) => column.key));

  // Group header row
  const groupCells = [
    h('th', { class: 'col-check', scope: 'col', 'aria-hidden': 'true' }),
  ];
  for (const group of COLUMN_GROUP_SPECS) {
    const span = group.columns.filter((key) => visibleKeys.has(key)).length;
    if (span === 0) continue;
    groupCells.push(
      h('th', {
        class: 'group-cell',
        scope: 'colgroup',
        colspan: String(span),
        text: t(group.titleKey),
      }),
    );
  }
  if (visibleColumns.length === 0) {
    groupCells.push(h('th', { class: 'group-cell', scope: 'colgroup', text: '—' }));
  }
  const groupRow = h('tr', { class: 'group-row' }, groupCells);

  // Column header row
  const pageIds = pageData.map((row) => row.id);
  const selectedOnPage = pageIds.filter((id) => selectedRows.has(id)).length;
  const allSelected = pageIds.length > 0 && selectedOnPage === pageIds.length;
  const someSelected = selectedOnPage > 0 && !allSelected;
  const bulkEnabled = flag('bulk');
  const selectAllCheckbox = h('input', {
    type: 'checkbox',
    id: 'select-page',
    'aria-label': t('table.selectPage'),
    disabled: !bulkEnabled || pageIds.length === 0,
    checked: allSelected,
    on: {
      change: (event) => {
        if (event.target.checked) {
          void actions.execute('inventory.selectPage').catch((error) => {
            announceToast('warning', error instanceof Error ? error.message : String(error));
          });
        } else {
          table.clearSelection();
        }
      },
    },
  });
  selectAllCheckbox.indeterminate = someSelected;
  selectAllCheckbox.disabled = !bulkEnabled || pageIds.length === 0;

  const columnCells = [h('th', { class: 'col-check', scope: 'col' }, selectAllCheckbox)];
  for (const column of visibleColumns) {
    const sort = sortState.find((entry) => entry.key === column.key);
    const sortIndex = sortState.findIndex((entry) => entry.key === column.key);
    const ariaSort =
      sort?.direction === 'asc'
        ? 'ascending'
        : sort?.direction === 'desc'
          ? 'descending'
          : 'none';
    const indicator = sort?.direction === 'asc' ? '▲' : sort?.direction === 'desc' ? '▼' : '';
    const sortBtn = h(
      'button',
      {
        type: 'button',
        class: 'sort-btn',
        'data-sort-key': column.key,
        on: {
          click: (event) => handleHeaderSort(column.key, event.shiftKey || event.ctrlKey || event.metaKey),
        },
      },
      h('span', { text: column.title }),
      indicator
        ? h('span', {
            class: 'sort-ind',
            'aria-hidden': 'true',
            text: sortState.length > 1 ? `${indicator}${digits(sortIndex + 1)}` : indicator,
          })
        : null,
    );
    columnCells.push(
      h('th', { scope: 'col', 'aria-sort': ariaSort, 'data-col-key': column.key }, sortBtn),
    );
  }
  if (visibleColumns.length === 0) {
    columnCells.push(h('th', { scope: 'col', text: '—' }));
  }
  head.replaceChildren(groupRow, h('tr', { class: 'col-row' }, columnCells));
}

function cellFor(columnKey, row) {
  switch (columnKey) {
    case 'id':
      return h('span', { class: 'code', text: row.id });
    case 'sku':
      return h('span', { class: 'code', text: row.sku });
    case 'name':
      return h('span', { class: 'name-cell', text: row.name });
    case 'category':
      return row.category;
    case 'warehouse':
      return row.warehouse;
    case 'quantity':
      return h('span', { class: 'num', text: digits(row.quantity) });
    case 'reorderPoint':
      return h('span', { class: 'num', text: digits(row.reorderPoint) });
    case 'status': {
      const status = row.status;
      return h('span', {
        class: `badge ${status}`,
        text: t(`status.${status}`),
      });
    }
    case 'unitPrice':
      return h('span', {
        class: 'num',
        text: `${formatNumber(row.unitPrice)} ${t('table.unitToman')}`,
      });
    case 'updatedAt':
      return h('span', { class: 'num', text: formatUpdated(row.updatedAt) });
    default:
      return String(row[columnKey] ?? '');
  }
}

function renderBody(state) {
  const body = $('table-body');
  if (!body) return;
  const { visibleColumns, pageData, selectedRows } = state;
  const bulkEnabled = flag('bulk');
  const alertEnabled = flag('lowstock');

  if (pageData.length === 0) {
    body.replaceChildren(
      h(
        'tr',
        { class: 'empty-row' },
        h('td', {
          colspan: String(visibleColumns.length + 1),
          text: t('table.empty'),
        }),
      ),
    );
    return;
  }

  const rowsOut = pageData.map((row) => {
    const selected = selectedRows.has(row.id);
    const alert = alertEnabled && (row.status === 'low-stock' || row.status === 'out-of-stock');
    const checkProps = {
      type: 'checkbox',
      'data-select-row': row.id,
      'aria-label': t('table.selectRow', { name: row.name, id: row.id }),
      disabled: !bulkEnabled,
      on: {
        change: () => {
          table.toggleRowSelection(row.id);
          analytics.track('row.selected', { id: row.id, selected: !selected });
        },
      },
    };
    const checkbox = h('input', checkProps);
    checkbox.checked = selected;
    const cells = [h('td', { class: 'col-check' }, checkbox)];
    for (const column of visibleColumns) {
      cells.push(h('td', { 'data-col': column.key }, cellFor(column.key, row)));
    }
    return h(
      'tr',
      {
        'data-row-id': row.id,
        'data-status': row.status,
        class: `${selected ? 'is-selected' : ''}${alert ? ' is-alert' : ''}`.trim() || null,
      },
      cells,
    );
  });
  body.replaceChildren(...rowsOut);
}

function renderAll(state) {
  const stats = datasetStats(state.filtered);
  setText('stat-total', formatNumber(stats.total));
  setText('stat-units', formatNumber(stats.units));
  setText('stat-value', formatNumber(stats.value));
  setText('stat-low', formatNumber(stats.lowStock));
  setText('stat-out', formatNumber(stats.outOfStock));

  const banner = $('lowstock-banner');
  if (banner) {
    const show = flag('lowstock') && stats.lowStock + stats.outOfStock > 0;
    banner.hidden = !show;
    banner.textContent = show
      ? t('flags.lowBanner', {
          low: digits(stats.lowStock),
          out: digits(stats.outOfStock),
        })
      : '';
  }

  setText(
    'filters-summary',
    t('filters.summary', {
      shown: formatNumber(state.totalRows),
      total: formatNumber(ROW_COUNT),
    }),
  );

  const sortSummary = $('sort-summary');
  if (sortSummary) {
    if (state.sortState.length === 0) {
      sortSummary.textContent = t('table.sortNone');
    } else {
      const parts = state.sortState.map((sort) =>
        t('table.sortItem', {
          column: columnTitle(sort.key),
          direction: t(sort.direction === 'asc' ? 'table.dirAsc' : 'table.dirDesc'),
        }),
      );
      sortSummary.textContent = t('table.sortSummary', { list: parts.join('، ') });
    }
  }

  if (tableWrap) tableWrap.classList.toggle('dense', flag('dense'));

  renderHead(state);
  renderBody(state);

  // column visibility checkboxes
  for (const spec of COLUMN_SPECS) {
    const checkbox = document.querySelector(`input[data-column-toggle="${spec.key}"]`);
    if (checkbox) checkbox.checked = state.visibleColumns.some((column) => column.key === spec.key);
  }

  // bulk bar
  const bulkBar = $('bulk-bar');
  const selectedCount = state.selectedRows.size;
  if (bulkBar) {
    const show = flag('bulk') && selectedCount > 0;
    bulkBar.hidden = !show;
    if (show) {
      setText('bulk-count', t('bulk.count', { count: formatNumber(selectedCount) }));
    }
  }

  // pagination
  setText(
    'page-info',
    t('table.pageInfo', {
      page: digits(state.currentPage),
      pages: digits(state.totalPages),
      rows: formatNumber(state.totalRows),
    }),
  );
  const prev = $('page-prev');
  const next = $('page-next');
  if (prev) prev.disabled = state.currentPage <= 1;
  if (next) next.disabled = state.currentPage >= state.totalPages;
  if (pageSizeSelect && pageSizeSelect.value !== String(state.pageSize)) {
    pageSizeSelect.value = String(state.pageSize);
  }
}

const renderCurrent = () => renderAll(readState());

effect(() => {
  const state = readState();
  // Flags are read inside renderAll (untracked) so the computed flag signals are
  // never captured by this effect; setFlag re-renders explicitly after override.
  untrack(() => renderAll(state));
});

// ── flags UI ─────────────────────────────────────────────────────────────────

const FLAG_CHECKBOXES = {
  bulk: 'flag-bulk',
  lowstock: 'flag-lowstock',
  dense: 'flag-dense',
};

function syncFlagsCheckboxes() {
  for (const [key, id] of Object.entries(FLAG_CHECKBOXES)) {
    const el = $(id);
    if (el) el.checked = flag(key);
  }
}

function setFlag(key, value) {
  const name = FLAG_NAMES[key];
  if (flagOverrides[name]) flagOverrides[name]();
  flagOverrides[name] = flags.override(name, Boolean(value));
  // Flush so any derived table state settles before the explicit re-render.
  flushSync();
  if (key === 'bulk' && !value) table.clearSelection();
  syncFlagsCheckboxes();
  renderCurrent();
  analytics.track('flag.changed', { flag: name, value: Boolean(value) });
  liveRegion.announce(
    t('flags.changed', {
      name: t(`flags.${key}`),
      state: t(value ? 'flags.on' : 'flags.off'),
    }),
  );
}

for (const [key, id] of Object.entries(FLAG_CHECKBOXES)) {
  const el = $(id);
  if (!el) continue;
  el.addEventListener('change', () => setFlag(key, el.checked));
}

// ── analytics panel ──────────────────────────────────────────────────────────

function renderAnalytics() {
  const checkbox = $('analytics-consent');
  const granted = analytics.hasConsent();
  if (checkbox) checkbox.checked = granted;
  setText('analytics-status', t(granted ? 'analytics.granted' : 'analytics.denied'));
  const host = $('analytics-events');
  if (!host) return;
  const recent = analyticsEvents.slice(-6).map((event) => `${event.type}: ${event.name}`);
  if (recent.length === 0) host.replaceChildren(h('li', { text: t('analytics.empty') }));
  else host.replaceChildren(...recent.map((line) => h('li', { text: line })));
}

$('analytics-consent')?.addEventListener('change', (event) => {
  const granted = Boolean(event.target.checked);
  analytics.setConsent(granted);
  try {
    storage.set('analytics-consent', { value: granted });
  } catch {
    /* storage is best-effort in the demo */
  }
  if (granted) analytics.track('consent.granted', { page: 'warehouse' });
  renderAnalytics();
  liveRegion.announce(t(granted ? 'analytics.consentGranted' : 'analytics.consentRevoked'));
});

// ── static labels + full refresh (locale / theme) ────────────────────────────

function applyLabels(resolvedTheme) {
  const locale = currentLocale();
  const rtl = locale === 'fa';
  document.documentElement.lang = locale;
  document.documentElement.dir = rtl ? 'rtl' : 'ltr';

  setText('app-heading', t('app.title'));
  setText('back-link', t('nav.back'));

  const langBtn = $('lang-toggle');
  if (langBtn) {
    langBtn.textContent = rtl ? 'EN' : 'فا';
    // Include the visible text in the accessible name (WCAG 2.5.3 label-in-name).
    langBtn.setAttribute('aria-label', `${t('nav.lang')} — ${langBtn.textContent}`);
  }
  const themeBtn = $('theme-toggle');
  if (themeBtn) {
    const dark = (resolvedTheme ?? theme.resolved.get()) === 'dark';
    themeBtn.textContent = dark ? '☀️' : '🌙';
    themeBtn.setAttribute('aria-label', t(dark ? 'theme.toLight' : 'theme.toDark'));
  }

  setText('stats-title', t('stats.heading'));
  setText('stat-total-label', t('stats.total'));
  setText('stat-units-label', t('stats.units'));
  setText('stat-value-label', t('stats.value'));
  setText('stat-low-label', t('stats.low'));
  setText('stat-out-label', t('stats.out'));

  setText('filters-title', t('filters.title'));
  setText('label-search', t('filters.search'));
  setAttr('wh-search', 'placeholder', t('filters.searchPlaceholder'));
  setText('label-category', t('filters.category'));
  setText('label-warehouse', t('filters.warehouse'));
  setText('label-status', t('filters.status'));
  setText('label-qty', t('filters.quantity'));
  setText('label-price', t('filters.price'));
  setText('clear-filters', t('filters.clear'));
  setText('clear-sort', t('filters.clearSort'));

  setText('table-title', t('table.title'));
  setText('table-caption', t('table.caption'));
  setText('export-csv', t('buttons.exportCsv'));
  setText('export-json', t('buttons.exportJson'));
  setText('save-state', t('buttons.saveState'));
  setText('restore-state', t('buttons.restoreState'));
  setText('reset-state', t('buttons.resetState'));
  setText('bulk-export', t('bulk.export'));
  setText('bulk-clear', t('bulk.clear'));
  setText('page-prev', t('table.prev'));
  setText('page-next', t('table.next'));
  setText('label-page-size', t('table.pageSize'));
  setText('columns-title', t('table.columnsTitle'));

  setText('flags-title', t('flags.title'));
  setText('flags-subtitle', t('flags.subtitle'));
  setText('label-flag-bulk', t('flags.bulk'));
  setText('label-flag-lowstock', t('flags.lowstock'));
  setText('label-flag-dense', t('flags.dense'));

  setText('analytics-title', t('analytics.title'));
  setText('label-analytics-consent', t('analytics.consent'));
  setText('action-log-title', t('actions.title'));

  // Table columns carry localized titles (used for headers, state and CSV).
  table.columns.set(buildColumns());
  renderFilterOptions();
  renderColumnToggles();
  syncControls();
  syncFlagsCheckboxes();
  renderCurrent();
  renderAnalytics();
  renderActions();
}

// ── shell wiring (theme, language) ───────────────────────────────────────────

$('theme-toggle')?.addEventListener('click', () => {
  theme.toggle();
});

$('lang-toggle')?.addEventListener('click', () => {
  const next = currentLocale() === 'fa' ? 'en' : 'fa';
  void i18n.setLocale(next).catch(() => {});
});

effect(() => {
  const locale = i18n.locale.get();
  const resolved = theme.resolved.get();
  void locale;
  untrack(() => applyLabels(resolved));
});

// ── boot ─────────────────────────────────────────────────────────────────────

document.documentElement.lang = i18n.locale.get();
document.documentElement.dir = i18n.locale.get() === 'fa' ? 'rtl' : 'ltr';
applyLabels();
queueMicrotask(() => {
  window.__ZENITH_WAREHOUSE_READY__ = true;
});
