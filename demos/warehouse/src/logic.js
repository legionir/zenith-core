// demos/warehouse/src/logic.js
// Pure, DOM-free inventory logic for the warehouse demo. The filter/sort/
// paginate/CSV/state helpers are re-exported from @zenith/data-table/core
// (DEC-063) so the demo's UI (which uses the real reactive table) and these
// unit-testable helpers share one implementation.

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

/**
 * Shared pure table helpers — the single implementation lives in
 * @zenith/data-table/core (DEC-063) and is re-exported here so the demo and
 * the reactive table engine agree on every rule.
 */
export {
  applyFilters,
  compareValues,
  paginate,
  sanitizeState,
  sortRows,
  toCsv,
} from '@zenith/data-table/core';
