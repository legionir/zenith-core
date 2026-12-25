// demos/inventory-board/src/mock-api.js
// In-browser mock REST API for the warehouse / stock control demo (@zenith/mock).
// All business rules live here (the "server" side):
//   - unique SKU per product
//   - stock can never go negative
//   - every stock change is recorded as an immutable movement with balanceAfter
import { createMockServer, rest, respond } from '@zenith/mock';

export const CATEGORIES = Object.freeze([
  Object.freeze({ id: 'electronics', label: 'لوازم برقی و شبکه' }),
  Object.freeze({ id: 'office', label: 'لوازم اداری' }),
  Object.freeze({ id: 'cleaning', label: 'مواد شوینده و بهداشتی' }),
  Object.freeze({ id: 'safety', label: 'تجهیزات ایمنی' }),
  Object.freeze({ id: 'packaging', label: 'بسته‌بندی' }),
]);

export const UNITS = Object.freeze(['عدد', 'بسته', 'کارتن', 'جفت', 'حلقه', 'گالن']);

export const STOCK_STATUSES = Object.freeze(['ok', 'low', 'out']);

/** Reasons accepted by the movement endpoint; `scope` limits the direction. */
export const MOVEMENT_REASONS = Object.freeze([
  Object.freeze({ id: 'purchase', label: 'خرید از تأمین‌کننده', scope: 'in' }),
  Object.freeze({ id: 'return', label: 'مرجوعی مشتری', scope: 'in' }),
  Object.freeze({ id: 'sale', label: 'فروش', scope: 'out' }),
  Object.freeze({ id: 'damage', label: 'ضایعات / خرابی', scope: 'out' }),
  Object.freeze({ id: 'adjust', label: 'اصلاح شمارش', scope: 'both' }),
]);

const SKU_RE = /^[A-Z0-9-]{4,16}$/;

function seedProducts() {
  return [
    { id: 1, name: 'کاغذ A4 (بستهٔ ۵۰۰ برگی)', sku: 'OFF-A4-500', category: 'office', unit: 'بسته', price: 1850000, stock: 42, minStock: 15, location: 'قفسه A-1' },
    { id: 2, name: 'تونر پرینتر لیزری HP 85A', sku: 'ELC-TNR-85A', category: 'electronics', unit: 'عدد', price: 4200000, stock: 6, minStock: 8, location: 'قفسه B-2' },
    { id: 3, name: 'ماوس بی‌سیم لاجیتک M185', sku: 'ELC-MSE-M185', category: 'electronics', unit: 'عدد', price: 2950000, stock: 0, minStock: 5, location: 'قفسه B-1' },
    { id: 4, name: 'دستمال کاغذی صنعتی (کارتن)', sku: 'CLN-TIS-20', category: 'cleaning', unit: 'کارتن', price: 2400000, stock: 18, minStock: 6, location: 'قفسه C-3' },
    { id: 5, name: 'مایع شویندهٔ چندمنظوره ۵ لیتری', sku: 'CLN-DET-5L', category: 'cleaning', unit: 'گالن', price: 980000, stock: 24, minStock: 10, location: 'قفسه C-1' },
    { id: 6, name: 'کلاه ایمنی سفید', sku: 'SAF-HLM-W', category: 'safety', unit: 'عدد', price: 1150000, stock: 35, minStock: 20, location: 'قفسه D-2' },
    { id: 7, name: 'دستکش ایمنی ضدبرش (جفت)', sku: 'SAF-GLV-CUT', category: 'safety', unit: 'جفت', price: 320000, stock: 9, minStock: 12, location: 'قفسه D-1' },
    { id: 8, name: 'نوار چسب بسته‌بندی پهن', sku: 'PKG-TAP-50', category: 'packaging', unit: 'حلقه', price: 145000, stock: 120, minStock: 30, location: 'قفسه E-1' },
    { id: 9, name: 'جعبهٔ مقوایی سایز ۳', sku: 'PKG-BOX-3', category: 'packaging', unit: 'عدد', price: 38000, stock: 0, minStock: 50, location: 'قفسه E-4' },
    { id: 10, name: 'کابل شبکه Cat6 (حلقهٔ ۳۰۵ متری)', sku: 'ELC-CAT6-305', category: 'electronics', unit: 'حلقه', price: 18500000, stock: 4, minStock: 3, location: 'قفسه B-4' },
    { id: 11, name: 'کاغذ رول فیش پرینتر ۸۰ میلی‌متری', sku: 'OFF-ROL-80', category: 'office', unit: 'بسته', price: 640000, stock: 12, minStock: 12, location: 'قفسه A-2' },
    { id: 12, name: 'مایع دستشویی بهداشتی ۴ لیتری', sku: 'CLN-SOP-4L', category: 'cleaning', unit: 'گالن', price: 520000, stock: 30, minStock: 15, location: 'قفسه C-2' },
  ];
}

function seedMovements(now) {
  const at = (daysAgo) => new Date(now.getTime() - daysAgo * 86400000).toISOString();
  return [
    { id: 1, productId: 1, direction: 'in', quantity: 60, reason: 'purchase', note: 'سفارش ماهانه', createdAt: at(12), balanceAfter: 60 },
    { id: 2, productId: 1, direction: 'out', quantity: 18, reason: 'sale', note: 'درخواست واحد اداری', createdAt: at(4), balanceAfter: 42 },
    { id: 3, productId: 2, direction: 'in', quantity: 10, reason: 'purchase', note: '', createdAt: at(15), balanceAfter: 10 },
    { id: 4, productId: 2, direction: 'out', quantity: 4, reason: 'sale', note: '', createdAt: at(2), balanceAfter: 6 },
    { id: 5, productId: 3, direction: 'in', quantity: 5, reason: 'purchase', note: '', createdAt: at(20), balanceAfter: 5 },
    { id: 6, productId: 3, direction: 'out', quantity: 5, reason: 'sale', note: 'آخرین موجودی فروخته شد', createdAt: at(1), balanceAfter: 0 },
    { id: 7, productId: 7, direction: 'in', quantity: 20, reason: 'purchase', note: '', createdAt: at(9), balanceAfter: 20 },
    { id: 8, productId: 7, direction: 'out', quantity: 11, reason: 'sale', note: 'پروژهٔ خط تولید', createdAt: at(3), balanceAfter: 9 },
    { id: 9, productId: 9, direction: 'in', quantity: 100, reason: 'purchase', note: '', createdAt: at(25), balanceAfter: 100 },
    { id: 10, productId: 9, direction: 'out', quantity: 100, reason: 'sale', note: '', createdAt: at(6), balanceAfter: 0 },
    { id: 11, productId: 11, direction: 'out', quantity: 3, reason: 'damage', note: 'رطوبت انبار', createdAt: at(5), balanceAfter: 12 },
    { id: 12, productId: 10, direction: 'in', quantity: 4, reason: 'purchase', note: '', createdAt: at(18), balanceAfter: 4 },
  ];
}

function stockStatusOf(product) {
  if (product.stock === 0) return 'out';
  if (product.stock <= product.minStock) return 'low';
  return 'ok';
}

function withStatus(product) {
  return { ...product, stockStatus: stockStatusOf(product) };
}

function normalizeInt(value) {
  if (typeof value === 'number') return Number.isFinite(value) && Number.isInteger(value) ? value : NaN;
  const latin = String(value ?? '')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/,/g, '')
    .trim();
  if (!/^-?\d+$/.test(latin)) return NaN;
  return Number(latin);
}

/** Validates product create/edit payloads. Returns a Persian error message or null. */
export function validateProductInput(body, { categoryIds, units, requireSku = true } = {}) {
  if (!body || typeof body !== 'object') return 'بدنهٔ درخواست نامعتبر است.';
  const name = String(body.name ?? '').trim();
  const sku = String(body.sku ?? '').trim().toUpperCase();
  const category = String(body.category ?? '').trim();
  const unit = String(body.unit ?? '').trim();
  const price = normalizeInt(body.price);
  const stock = normalizeInt(body.stock);
  const minStock = normalizeInt(body.minStock);

  if (name.length < 3) return 'نام کالا باید حداقل ۳ کاراکتر باشد.';
  if (requireSku) {
    if (!SKU_RE.test(sku)) return 'کد کالا باید ۴ تا ۱۶ نویسهٔ انگلیسی، رقم یا خط تیره باشد.';
  }
  if (categoryIds && !categoryIds.has(category)) return 'دسته‌بندی انتخاب‌شده معتبر نیست.';
  if (units && !units.includes(unit)) return 'واحد شمارش انتخاب‌شده معتبر نیست.';
  if (Number.isNaN(price) || price < 0) return 'قیمت واحد باید عدد صحیح نامنفی باشد.';
  if (requireSku && (Number.isNaN(stock) || stock < 0)) return 'موجودی اولیه باید عدد صحیح نامنفی باشد.';
  if (Number.isNaN(minStock) || minStock < 0) return 'حد سفارش باید عدد صحیح نامنفی باشد.';
  if (String(body.location ?? '').length > 60) return 'موقعیت انبار نباید بیشتر از ۶۰ کاراکتر باشد.';
  return null;
}

/** Validates a stock movement payload (before checking available stock). */
export function validateMovementInput(body) {
  if (!body || typeof body !== 'object') return 'بدنهٔ درخواست نامعتبر است.';
  const direction = body.direction;
  const quantity = normalizeInt(body.quantity);
  const reason = String(body.reason ?? '');
  const note = String(body.note ?? '');
  if (direction !== 'in' && direction !== 'out') return 'نوع گردش باید ورود یا خروج باشد.';
  if (Number.isNaN(quantity) || quantity < 1 || quantity > 100000) {
    return 'تعداد باید عدد صحیح بین ۱ تا ۱۰۰٬۰۰۰ باشد.';
  }
  const reasonDef = MOVEMENT_REASONS.find((r) => r.id === reason);
  if (!reasonDef) return 'دلیل گردش انتخاب نشده است.';
  if (reasonDef.scope !== 'both' && reasonDef.scope !== direction) {
    return 'دلیل انتخاب‌شده با نوع گردش هم‌خوانی ندارد.';
  }
  if (note.length > 160) return 'توضیح نباید بیشتر از ۱۶۰ کاراکتر باشد.';
  return null;
}

export function createInventoryBackend({ latency = 150, now = () => new Date() } = {}) {
  const categoryIds = new Set(CATEGORIES.map((c) => c.id));
  let products = seedProducts();
  let movements = seedMovements(now());
  let nextProductId = 13;
  let nextMovementId = 13;

  const computeStats = () => {
    const totalProducts = products.length;
    const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);
    const inventoryValue = products.reduce((sum, p) => sum + p.stock * p.price, 0);
    const lowStock = products.filter((p) => stockStatusOf(p) === 'low').length;
    const outOfStock = products.filter((p) => stockStatusOf(p) === 'out').length;
    return { totalProducts, totalUnits, inventoryValue, lowStock, outOfStock };
  };

  const routes = [
    rest.get('/api/meta', () =>
      respond({
        json: {
          categories: CATEGORIES,
          units: UNITS,
          reasons: MOVEMENT_REASONS,
        },
      }),
    ),

    rest.get('/api/products', ({ url }) => {
      const status = url.searchParams.get('status') ?? '';
      const category = url.searchParams.get('category') ?? '';
      const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
      let items = products.map(withStatus);
      if (STOCK_STATUSES.includes(status)) items = items.filter((p) => p.stockStatus === status);
      if (categoryIds.has(category)) items = items.filter((p) => p.category === category);
      if (q) {
        items = items.filter(
          (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q),
        );
      }
      items.sort((a, b) => a.id - b.id);
      return respond({ json: { items, total: items.length } });
    }),

    rest.post('/api/products', async ({ request }) => {
      const body = await request.json().catch(() => null);
      const error = validateProductInput(body, { categoryIds, units: UNITS, requireSku: true });
      if (error) return respond({ status: 422, json: { error } });
      const sku = String(body.sku).trim().toUpperCase();
      if (products.some((p) => p.sku === sku)) {
        return respond({ status: 409, json: { error: 'کالایی با این کد (SKU) از قبل ثبت شده است.' } });
      }
      const product = {
        id: nextProductId++,
        name: String(body.name).trim(),
        sku,
        category: String(body.category),
        unit: String(body.unit),
        price: normalizeInt(body.price),
        stock: normalizeInt(body.stock),
        minStock: normalizeInt(body.minStock),
        location: String(body.location ?? '').trim(),
      };
      products = [...products, product];
      if (product.stock > 0) {
        movements = [
          ...movements,
          {
            id: nextMovementId++,
            productId: product.id,
            direction: 'in',
            quantity: product.stock,
            reason: 'adjust',
            note: 'موجودی اولیه هنگام ثبت کالا',
            createdAt: now().toISOString(),
            balanceAfter: product.stock,
          },
        ];
      }
      return respond({ status: 201, json: { product: withStatus(product) } });
    }),

    rest.patch('/api/products/:id', async ({ params, request }) => {
      const id = Number(params.id);
      const existing = products.find((p) => p.id === id);
      if (!existing) return respond({ status: 404, json: { error: 'کالای موردنظر پیدا نشد.' } });
      const body = await request.json().catch(() => null);
      const error = validateProductInput(body, { categoryIds, units: UNITS, requireSku: false });
      if (error) return respond({ status: 422, json: { error } });
      const updated = {
        ...existing,
        name: String(body.name).trim(),
        category: String(body.category),
        unit: String(body.unit),
        price: normalizeInt(body.price),
        minStock: normalizeInt(body.minStock),
        location: String(body.location ?? '').trim(),
      };
      products = products.map((p) => (p.id === id ? updated : p));
      return respond({ json: { product: withStatus(updated) } });
    }),

    rest.delete('/api/products/:id', ({ params }) => {
      const id = Number(params.id);
      const existing = products.find((p) => p.id === id);
      if (!existing) return respond({ status: 404, json: { error: 'کالای موردنظر پیدا نشد.' } });
      products = products.filter((p) => p.id !== id);
      movements = movements.filter((m) => m.productId !== id);
      return respond({ json: { ok: true, deleted: id } });
    }),

    rest.get('/api/products/:id/movements', ({ params }) => {
      const id = Number(params.id);
      if (!products.some((p) => p.id === id)) {
        return respond({ status: 404, json: { error: 'کالای موردنظر پیدا نشد.' } });
      }
      const items = movements
        .filter((m) => m.productId === id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);
      return respond({ json: { items } });
    }),

    rest.post('/api/products/:id/movements', async ({ params, request }) => {
      const id = Number(params.id);
      const existing = products.find((p) => p.id === id);
      if (!existing) return respond({ status: 404, json: { error: 'کالای موردنظر پیدا نشد.' } });
      const body = await request.json().catch(() => null);
      const error = validateMovementInput(body);
      if (error) return respond({ status: 422, json: { error } });
      const quantity = normalizeInt(body.quantity);
      if (body.direction === 'out' && quantity > existing.stock) {
        return respond({
          status: 409,
          json: {
            error: `موجودی کافی نیست؛ فقط ${existing.stock} ${existing.unit} از «${existing.name}» در انبار موجود است.`,
          },
        });
      }
      const balanceAfter = body.direction === 'in' ? existing.stock + quantity : existing.stock - quantity;
      const updated = { ...existing, stock: balanceAfter };
      const movement = {
        id: nextMovementId++,
        productId: id,
        direction: body.direction,
        quantity,
        reason: String(body.reason),
        note: String(body.note ?? '').trim(),
        createdAt: now().toISOString(),
        balanceAfter,
      };
      products = products.map((p) => (p.id === id ? updated : p));
      movements = [...movements, movement];
      return respond({ status: 201, json: { product: withStatus(updated), movement } });
    }),

    rest.get('/api/stats', () => respond({ json: computeStats() })),
  ];

  const server = createMockServer(routes, {
    baseURL: globalThis.location?.origin ?? 'http://localhost',
    latency,
    onUnhandledRequest: 'bypass',
    record: true,
  });

  return {
    server,
    reset() {
      products = seedProducts();
      movements = seedMovements(now());
      nextProductId = 13;
      nextMovementId = 13;
      server.reset();
    },
    stats: computeStats,
  };
}
