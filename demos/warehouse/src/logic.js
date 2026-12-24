// demos/warehouse/src/logic.js
// Pure, DOM-free inventory logic for the warehouse demo. The filter/sort/
// paginate/CSV helpers intentionally mirror @zenith/data-table's engine so the
// demo's UI (which uses the real reactive table) and these unit-testable
// helpers agree on every rule.

export const ROW_COUNT = 240;

export const CATEGORIES = ['الکترونیک', 'پوشاک', 'خوراک', 'ابزار', 'لوازم خانگی', 'ورزشی'];
export const WAREHOUSES = ['تهران', 'اصفهان', 'شیراز', 'مشهد'];
export const STATUS_KEYS = ['in-stock', 'low-stock', 'out-of-stock'];

/** Deterministic PRNG (mulberry32) so the dataset is identical on every load. */
export function makeRandom(seed = 0x5eed1234) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PRODUCTS = {
  الکترونیک: ['هدفون بی‌سیم', 'کیبورد مکانیکی', 'ماوس گیمینگ', 'پاوربانک', 'مانیتور ۲۴ اینچ', 'وب‌کم HD', 'اسپیکر بلوتوث', 'هاب USB-C'],
  پوشاک: ['تی‌شرت نخی', 'شلوار جین', 'هودی زمستانی', 'کاپشن سبک', 'پیراهن رسمی', 'جوراب ورزشی', 'کلاه بافت', 'دستکش بافت'],
  خوراک: ['چای سیاه', 'قهوهٔ آسیاب‌شده', 'زعفران بسته‌ای', 'عسل طبیعی', 'خرما مضافتی', 'پستهٔ خام', 'روغن زیتون', 'برنج ایرانی'],
  ابزار: ['پیچ‌گوشتی برقی', 'دریل شارژی', 'آچار فرانسه', 'متر لیزری', 'چکش نجاری', 'ارهٔ دستی', 'سوهان تخت', 'سطح‌سنج حبابی'],
  'لوازم خانگی': ['جاروبرقی', 'مخلوط‌کن', 'چای‌ساز', 'سماور برقی', 'اتو بخار', 'آب‌میوه‌گیری', 'پنکهٔ رومیزی', 'بخاری برقی'],
  ورزشی: ['توپ فوتبال', 'طناب کشی', 'مت یوگا', 'دمبل ۵ کیلویی', 'بطری ورزشی', 'کفش دویدن', 'دوچرخهٔ ثابت', 'کیسه بوکس'],
};

const COLORS = ['مشکی', 'سفید', 'نقره‌ای', 'آبی', 'قرمز', 'سبز', 'خاکی'];

function pad(value, length) {
  return String(value).padStart(length, '0');
}

/** Status derived from quantity and reorder point. */
export function stockStatus(row) {
  if (Number(row.quantity) <= 0) return 'out-of-stock';
  if (Number(row.quantity) <= Number(row.reorderPoint)) return 'low-stock';
  return 'in-stock';
}

export function inventoryValue(row) {
  return Number(row.quantity) * Number(row.unitPrice);
}

/** Build the deterministic 240-row dataset. */
export function buildRows(seed = 0x5eed1234, count = ROW_COUNT) {
  const random = makeRandom(seed);
  const rows = [];
  for (let index = 0; index < count; index += 1) {
    const category = CATEGORIES[Math.floor(random() * CATEGORIES.length)];
    const products = PRODUCTS[category];
    const product = products[Math.floor(random() * products.length)];
    const color = COLORS[Math.floor(random() * COLORS.length)];
    const warehouse = WAREHOUSES[Math.floor(random() * WAREHOUSES.length)];
    const quantity = Math.floor(random() * 180);
    const reorderPoint = 10 + Math.floor(random() * 40);
    const unitPrice = Math.round((50_000 + random() * 3_500_000) / 1000) * 1000;
    const dayOffset = Math.floor(random() * 180);
    const date = new Date(Date.UTC(2026, 11, 24) - dayOffset * 86_400_000);
    const updatedAt = `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1, 2)}-${pad(
      date.getUTCDate(),
      2,
    )}`;
    const row = {
      id: `W-${pad(1000 + index, 4)}`,
      sku: `SKU-${pad(10_000 + Math.floor(random() * 89_999), 5)}`,
      name: `${product} ${color}`,
      category,
      warehouse,
      quantity,
      reorderPoint,
      unitPrice,
      updatedAt,
    };
    row.status = stockStatus(row);
    rows.push(row);
  }
  return rows;
}

/** Dataset-level KPIs (over whatever rows are passed in). */
export function datasetStats(rows) {
  const stats = {
    total: rows.length,
    units: 0,
    value: 0,
    lowStock: 0,
    outOfStock: 0,
    categories: new Set(),
  };
  for (const row of rows) {
    stats.units += Number(row.quantity);
    stats.value += inventoryValue(row);
    const status = row.status || stockStatus(row);
    if (status === 'low-stock') stats.lowStock += 1;
    else if (status === 'out-of-stock') stats.outOfStock += 1;
    stats.categories.add(row.category);
  }
  return { ...stats, categories: stats.categories.size };
}

/** Same comparison as @zenith/data-table's compareValues. */
export function compareValues(a, b) {
  if (a == null && b == null) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b));
}

/**
 * Filter rows with global search + per-column filters using the exact rules of
 * @zenith/data-table's views engine. `columns` is an array of `{key, dataIndex?}`.
 */
export function applyFilters(rows, { globalSearch = '', filters = [], columns }) {
  const search = String(globalSearch).toLowerCase().trim();
  let result = [...rows];

  if (search) {
    result = result.filter((row) =>
      columns.some((col) =>
        String(row[col.dataIndex || col.key] ?? '')
          .toLowerCase()
          .includes(search),
      ),
    );
  }

  if (filters.length > 0) {
    result = result.filter((row) =>
      filters.every((filter) => {
        const col = columns.find((c) => c.key === filter.key);
        if (!col) return true;
        const value = String(row[col.dataIndex || col.key] ?? '').toLowerCase();
        const filterValue = String(filter.value).toLowerCase();
        switch (filter.operator || 'contains') {
          case 'equals':
            return value === filterValue;
          case 'startsWith':
            return value.startsWith(filterValue);
          case 'endsWith':
            return value.endsWith(filterValue);
          case 'greaterThan':
            return Number(value) > Number(filterValue);
          case 'lessThan':
            return Number(value) < Number(filterValue);
          default:
            return value.includes(filterValue);
        }
      }),
    );
  }
  return result;
}

/** Stable multi-column sort mirroring the table engine. */
export function sortRows(rows, sorts, columns) {
  if (!sorts || sorts.length === 0) return [...rows];
  return [...rows].sort((a, b) => {
    for (const sort of sorts) {
      const col = columns.find((c) => c.key === sort.key);
      if (!col || !sort.direction) continue;
      const comparison = compareValues(
        a[col.dataIndex || col.key],
        b[col.dataIndex || col.key],
      );
      if (comparison !== 0) return sort.direction === 'asc' ? comparison : -comparison;
    }
    return 0;
  });
}

/** Pagination slice; page is clamped to [1, totalPages]. */
export function paginate(rows, page, pageSize) {
  const totalRows = rows.length;
  const size = Math.max(1, Number(pageSize) || 10);
  const totalPages = Math.max(1, Math.ceil(totalRows / size));
  const currentPage = Math.max(1, Math.min(Number(page) || 1, totalPages));
  const start = (currentPage - 1) * size;
  return {
    pageData: rows.slice(start, start + size),
    totalRows,
    totalPages,
    page: currentPage,
    pageSize: size,
  };
}

/** CSV writer with quoting, escaping, optional BOM and column selection. */
export function toCsv(rows, columns, { bom = true, separator = ',', includeHeaders = true } = {}) {
  const escapeCell = (raw) => {
    const str = String(raw ?? '');
    if (
      str.includes('"') ||
      str.includes(separator) ||
      str.includes('\n') ||
      str.includes('\r')
    ) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const lines = [];
  if (includeHeaders) lines.push(columns.map((c) => escapeCell(c.title)).join(separator));
  for (const row of rows) {
    lines.push(columns.map((col) => escapeCell(row[col.dataIndex || col.key])).join(separator));
  }
  const body = lines.join('\n');
  return bom ? `\uFEFF${body}` : body;
}

/**
 * Normalize an untrusted/persisted table state so storage tampering or older
 * payloads cannot inject unknown columns, operators or out-of-range pages.
 */
export function sanitizeState(state, { columns, pageSizes = [10, 25, 50, 100] }) {
  const keys = new Set(columns.map((c) => c.key));
  const operators = new Set([
    'contains',
    'equals',
    'startsWith',
    'endsWith',
    'greaterThan',
    'lessThan',
  ]);
  const source = state && typeof state === 'object' ? state : {};
  const sort = Array.isArray(source.sort)
    ? source.sort
        .filter((s) => s && keys.has(s.key) && (s.direction === 'asc' || s.direction === 'desc'))
        .map((s) => ({ key: s.key, direction: s.direction }))
    : [];
  const filters = Array.isArray(source.filters)
    ? source.filters
        .filter(
          (f) =>
            f &&
            keys.has(f.key) &&
            typeof f.value === 'string' &&
            f.value.trim() !== '' &&
            (!f.operator || operators.has(f.operator)),
        )
        .map((f) => ({ key: f.key, value: f.value, operator: f.operator || 'contains' }))
    : [];
  const pageSize = pageSizes.includes(Number(source.pageSize)) ? Number(source.pageSize) : 10;
  const page = Number.isInteger(Number(source.page)) && Number(source.page) > 0 ? Number(source.page) : 1;
  const hiddenColumns = Array.isArray(source.hiddenColumns)
    ? [...new Set(source.hiddenColumns.filter((key) => keys.has(key)))]
    : [];
  const selectedRows = Array.isArray(source.selectedRows)
    ? source.selectedRows.filter((key) => typeof key === 'string')
    : [];
  return {
    sort,
    filters,
    globalSearch: typeof source.globalSearch === 'string' ? source.globalSearch : '',
    page,
    pageSize,
    selectedRows,
    hiddenColumns,
  };
}
