// demos/inventory-board/src/main.js — warehouse & stock control demo.
//
// Products CRUD, low-stock alerts, a stock-movement ("kardex") history with a
// QR warehouse label, and an in-browser mock REST API (`@zenith/mock`) that
// enforces SKU uniqueness and never allows negative stock.
import {
  registerComponents,
  zenSignal,
  zenEffect,
  zenBatch,
  zenUntrack,
  ToastManager,
  UIManager,
  JalaliDate,
  ZenNumberFormat,
} from '../../shared/zenith-client';
import { api, esc, faNumber } from '../../shared/dom.js';
import { createInventoryBackend } from './mock-api.js';

const backend = createInventoryBackend({ latency: 150 });
backend.server.listen();

registerComponents();

const STOCK_META = {
  ok: { label: 'موجود', variant: 'success' },
  low: { label: 'کم‌موجودی', variant: 'warning' },
  out: { label: 'ناموجود', variant: 'destructive' },
};

const REASON_LABEL = {
  purchase: 'خرید از تأمین‌کننده',
  return: 'مرجوعی مشتری',
  sale: 'فروش',
  damage: 'ضایعات / خرابی',
  adjust: 'اصلاح شمارش',
};

const REASON_SETS = {
  in: [
    { value: 'purchase', label: 'خرید از تأمین‌کننده' },
    { value: 'return', label: 'مرجوعی مشتری' },
    { value: 'adjust', label: 'اصلاح شمارش' },
  ],
  out: [
    { value: 'sale', label: 'فروش' },
    { value: 'damage', label: 'ضایعات / خرابی' },
    { value: 'adjust', label: 'اصلاح شمارش' },
  ],
};

/** Parse a possibly Persian-digit integer input into a JS number. */
function toInt(value) {
  const latin = ZenNumberFormat.toLatinDigits(String(value ?? ''))
    .replace(/,/g, '')
    .trim();
  if (!/^-?\d+$/.test(latin)) return NaN;
  return Number(latin);
}

function faDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return '—';
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0);
  return JalaliDate.fromGregorian(date).format('jYYYY/jMM/jDD');
}

function faDateTimeParts(isoDateTime) {
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) return { date: '', clock: '' };
  return {
    date: ZenNumberFormat.toFarsiDigits(JalaliDate.fromGregorian(date).format('jYYYY/jMM/jDD')),
    clock: ZenNumberFormat.toFarsiDigits(
      `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
    ),
  };
}

// DOM references.
const statsEl = document.getElementById('stats');
const statusFilters = document.getElementById('status-filters');
const categoryFilter = document.getElementById('category-filter');
const countEl = document.getElementById('result-count');
const loadErrorEl = document.getElementById('load-error');
const table = document.getElementById('products-table');

const newProductBtn = document.getElementById('new-product');
const productDialog = document.getElementById('product-dialog');
const cancelProductBtn = document.getElementById('cancel-product');
const submitProductBtn = document.getElementById('submit-product');
const productFormError = document.getElementById('product-form-error');
const pName = document.getElementById('p-name');
const pSku = document.getElementById('p-sku');
const pCategory = document.getElementById('p-category');
const pUnit = document.getElementById('p-unit');
const pPrice = document.getElementById('p-price');
const pStock = document.getElementById('p-stock');
const pStockHint = document.getElementById('p-stock-hint');
const pMin = document.getElementById('p-min');
const pLocation = document.getElementById('p-location');
const productFields = [pName, pSku, pCategory, pUnit, pPrice, pStock, pMin, pLocation];

const productCardDialog = document.getElementById('product-card-dialog');
const cardSummary = document.getElementById('card-summary');
const cardMovements = document.getElementById('card-movements');
const mDirection = document.getElementById('m-direction');
const mQuantity = document.getElementById('m-quantity');
const mReason = document.getElementById('m-reason');
const mNote = document.getElementById('m-note');
const movementError = document.getElementById('movement-error');
const submitMovementBtn = document.getElementById('submit-movement');
const movementFields = [mDirection, mQuantity, mReason, mNote];

// Reactive state.
const state = {
  meta: zenSignal(null),
  products: zenSignal([]),
  stats: zenSignal(null),
  stockStatus: zenSignal('all'),
  category: zenSignal(''),
  loading: zenSignal(true),
  loadError: zenSignal(''),
};

const categoryLabelOf = (meta, id) =>
  meta?.categories?.find((c) => c.id === id)?.label ?? id ?? '';

// Table columns.
const columns = [
  {
    key: 'name',
    label: 'کالا',
    sortable: true,
    render: (_val, row) =>
      `<div class="demo-cell-title">${esc(row.name)}</div>` +
      `<div class="demo-cell-sub demo-mono">${esc(row.sku)}</div>`,
  },
  {
    key: 'categoryLabel',
    label: 'دسته',
    sortable: true,
    render: (_val, row) => `<span class="text-xs">${esc(row.categoryLabel)}</span>`,
  },
  {
    key: 'price',
    label: 'قیمت واحد (تومان)',
    sortable: true,
    render: (_val, row) => `<span class="demo-num">${faNumber(row.price)}</span>`,
  },
  {
    key: 'stock',
    label: 'موجودی',
    sortable: true,
    render: (_val, row) =>
      `<div class="demo-num font-semibold">${faNumber(row.stock)} <span class="demo-muted text-[11px] font-normal">${esc(row.unit)}</span></div>` +
      `<div class="demo-cell-sub">حد سفارش: ${faNumber(row.minStock)}</div>`,
  },
  {
    key: 'stockStatus',
    label: 'وضعیت',
    render: (_val, row) => {
      const meta = STOCK_META[row.stockStatus] || { label: row.stockStatus, variant: 'default' };
      return `<zen-badge variant="${meta.variant}" size="sm">${esc(meta.label)}</zen-badge>`;
    },
  },
  {
    key: 'id',
    label: 'عملیات',
    render: (_val, row) =>
      `<div class="demo-actions">` +
      `<button type="button" class="demo-btn-xs demo-btn-xs--primary" data-action="card" data-id="${row.id}">کاردکس</button>` +
      `<button type="button" class="demo-btn-xs" data-action="edit" data-id="${row.id}">ویرایش</button>` +
      `<button type="button" class="demo-btn-xs demo-btn-xs--danger" data-action="delete" data-id="${row.id}">حذف</button>` +
      `</div>`,
  },
];

table.columns = columns;

const toRow = (product, meta) => ({
  id: product.id,
  name: product.name,
  sku: product.sku,
  category: product.category,
  categoryLabel: categoryLabelOf(meta, product.category),
  unit: product.unit,
  price: product.price,
  stock: product.stock,
  minStock: product.minStock,
  location: product.location,
  stockStatus: product.stockStatus,
});

// Effects.
zenEffect(() => {
  const items = state.products();
  const meta = state.meta();
  const loading = state.loading();
  table.data = items.map((p) => toRow(p, meta));
  countEl.textContent = loading ? 'در حال بارگذاری…' : `${faNumber(items.length)} کالا`;
});

zenEffect(() => {
  const error = state.loadError();
  loadErrorEl.hidden = !error;
  loadErrorEl.textContent = error;
});

zenEffect(() => {
  const stats = state.stats();
  if (!stats) {
    statsEl.innerHTML = '';
    return;
  }
  const cards = [
    { label: 'تعداد کالاها', value: faNumber(stats.totalProducts), trend: `${faNumber(stats.totalUnits)} واحد در انبار` },
    { label: 'ارزش موجودی', value: faNumber(stats.inventoryValue), trend: 'تومان، بر اساس قیمت واحد' },
    { label: 'کم‌موجودی', value: faNumber(stats.lowStock), trend: 'موجودی کمتر یا مساوی حد سفارش' },
    { label: 'ناموجود', value: faNumber(stats.outOfStock), trend: 'نیازمند سفارش فوری' },
  ];
  statsEl.innerHTML = cards
    .map(
      (card) =>
        `<zen-stat-card label="${esc(card.label)}" value="${esc(card.value)}" trend-label="${esc(card.trend)}"></zen-stat-card>`,
    )
    .join('');
});

zenEffect(() => {
  const active = state.stockStatus();
  statusFilters.querySelectorAll('[data-stock-status]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.getAttribute('data-stock-status') === active));
  });
});

// Data access.
const requestSeq = { products: 0, stats: 0 };

async function loadProducts() {
  const seq = ++requestSeq.products;
  state.loading.set(true);
  const params = new URLSearchParams();
  if (state.stockStatus() !== 'all') params.set('status', state.stockStatus());
  if (state.category()) params.set('category', state.category());
  const query = params.toString();
  try {
    const data = await api(`/api/products${query ? `?${query}` : ''}`);
    if (seq !== requestSeq.products) return;
    zenBatch(() => {
      state.products.set(data.items);
      state.loadError.set('');
      state.loading.set(false);
    });
  } catch (err) {
    if (seq !== requestSeq.products) return;
    zenBatch(() => {
      state.loading.set(false);
      state.loadError.set(err.message);
    });
    ToastManager.error(err.message);
  }
}

async function loadStats() {
  const seq = ++requestSeq.stats;
  try {
    const data = await api('/api/stats');
    if (seq !== requestSeq.stats) return;
    state.stats.set(data);
  } catch (err) {
    ToastManager.error(err.message);
  }
}

async function refreshAll() {
  await Promise.all([loadProducts(), loadStats()]);
}

// Toolbar filters.
statusFilters.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-stock-status]');
  if (!btn) return;
  const next = btn.getAttribute('data-stock-status');
  if (state.stockStatus() === next) return;
  state.stockStatus.set(next);
  loadProducts();
});

categoryFilter.addEventListener('change', () => {
  state.category.set(categoryFilter.value);
  loadProducts();
});

// ---------------------------------------------------------------------------
// Product card dialog (Kardex: summary + QR label + movement form + history)
// ---------------------------------------------------------------------------
let activeCardId = null;
let activeCardProduct = null;
let movementSeq = 0;

function showMovementError(message) {
  movementError.textContent = message || '';
  movementError.hidden = !message;
}

function resetMovementForm({ keepDirection = false } = {}) {
  if (!keepDirection) {
    mDirection.value = '';
    mReason.options = [];
  }
  mReason.value = '';
  mQuantity.value = '';
  mNote.value = '';
  for (const field of movementFields) field.removeAttribute('error');
  showMovementError('');
}

function renderCardSummary(product) {
  const meta = zenUntrack(() => state.meta());
  const statusMeta = STOCK_META[product.stockStatus] || { label: product.stockStatus, variant: 'default' };
  const value = product.price * product.stock;
  cardSummary.innerHTML = `
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div class="space-y-1.5 min-w-0">
        <div class="text-sm font-bold text-slate-100">${esc(product.name)}</div>
        <div class="demo-mono">${esc(product.sku)}</div>
        <div class="text-xs text-slate-400 leading-6">
          ${esc(categoryLabelOf(meta, product.category))} · واحد: ${esc(product.unit)}
          ${product.location ? ` · ${esc(product.location)}` : ''}
        </div>
        <div class="flex flex-wrap items-center gap-2 pt-1">
          <zen-badge variant="${statusMeta.variant}" size="sm">${esc(statusMeta.label)}</zen-badge>
          <span class="text-xs text-slate-200">موجودی: <span class="demo-num font-semibold">${faNumber(product.stock)}</span> ${esc(product.unit)}</span>
        </div>
        <div class="text-xs text-slate-400">قیمت واحد: <span class="demo-num">${faNumber(product.price)}</span> تومان · حد سفارش: <span class="demo-num">${faNumber(product.minStock)}</span></div>
        <div class="text-xs text-slate-400">ارزش موجودی این کالا: <span class="demo-num">${faNumber(value)}</span> تومان</div>
      </div>
      <div class="shrink-0 text-center">
        <zen-qr-code value="ZEN-INV:${esc(product.sku)}" size="112"></zen-qr-code>
        <div class="demo-muted text-[10px] mt-1">برچسب انبار</div>
      </div>
    </div>
  `;
}

function renderCardMovements(product, movements) {
  if (!movements.length) {
    cardMovements.innerHTML = '<div class="demo-empty">هنوز گردشی برای این کالا ثبت نشده است.</div>';
    return;
  }
  const items = movements
    .map((m) => {
      const isIn = m.direction === 'in';
      const stamp = faDateTimeParts(m.createdAt);
      const title = `${isIn ? 'ورود' : 'خروج'} ${faNumber(m.quantity)} ${product.unit}`;
      const parts = [
        `ساعت ${stamp.clock}`,
        REASON_LABEL[m.reason] ?? m.reason,
        `موجودی پس از گردش: ${faNumber(m.balanceAfter)} ${product.unit}`,
      ];
      if (m.note) parts.push(m.note);
      const description = parts.join(' • ');
      return (
        `<zen-timeline-item title="${esc(title)}" description="${esc(description)}" ` +
        `time="${esc(stamp.date)}" status="${isIn ? 'completed' : 'pending'}"></zen-timeline-item>`
      );
    })
    .join('');
  cardMovements.innerHTML = `<zen-timeline layout="right">${items}</zen-timeline>`;
}

async function loadCardMovements(productId) {
  const seq = ++movementSeq;
  try {
    const data = await api(`/api/products/${productId}/movements`);
    if (seq !== movementSeq || activeCardId !== productId || !activeCardProduct) return;
    renderCardMovements(activeCardProduct, data.items);
  } catch (err) {
    if (seq !== movementSeq || activeCardId !== productId) return;
    cardMovements.innerHTML = `<div class="demo-error">${esc(err.message)}</div>`;
  }
}

function openProductCard(id) {
  const product = zenUntrack(() => state.products()).find((p) => p.id === id);
  if (!product) return;
  activeCardId = id;
  activeCardProduct = product;
  resetMovementForm();
  renderCardSummary(product);
  cardMovements.innerHTML = '<div class="demo-empty">در حال بارگذاری کاردکس…</div>';
  productCardDialog.show();
  loadCardMovements(id);
}

productCardDialog.addEventListener('zen-dialog-close', () => {
  activeCardId = null;
  activeCardProduct = null;
});

mDirection.options = [
  { value: 'in', label: 'ورود به انبار', description: 'افزایش موجودی' },
  { value: 'out', label: 'خروج از انبار', description: 'کاهش موجودی' },
];

mDirection.addEventListener('change', () => {
  mReason.value = '';
  mReason.removeAttribute('error');
  mReason.options = REASON_SETS[mDirection.value] || [];
  mDirection.removeAttribute('error');
});

for (const field of movementFields) {
  field.addEventListener('input', () => field.removeAttribute('error'));
  field.addEventListener('change', () => field.removeAttribute('error'));
}

let submittingMovement = false;

async function submitMovement() {
  if (submittingMovement || !activeCardProduct) return;
  showMovementError('');
  for (const field of movementFields) field.removeAttribute('error');

  const product = activeCardProduct;
  const direction = mDirection.value;
  const quantity = toInt(mQuantity.value);
  const reason = mReason.value;
  const note = mNote.value.trim();

  let valid = true;
  const fail = (field, message) => {
    field.setAttribute('error', message);
    valid = false;
  };
  if (direction !== 'in' && direction !== 'out') fail(mDirection, 'نوع گردش را انتخاب کنید.');
  if (!Number.isInteger(quantity) || quantity < 1) {
    fail(mQuantity, 'تعداد باید عدد صحیح بزرگ‌تر از صفر باشد.');
  }
  if (!reason) fail(mReason, 'دلیل گردش را انتخاب کنید.');
  if (!valid) {
    showMovementError('لطفاً خطاهای فرم گردش را برطرف کنید.');
    return;
  }

  submittingMovement = true;
  try {
    const data = await api(`/api/products/${product.id}/movements`, {
      method: 'POST',
      body: { direction, quantity, reason, note },
    });
    activeCardProduct = data.product;
    renderCardSummary(data.product);
    resetMovementForm({ keepDirection: true });
    mReason.options = REASON_SETS[mDirection.value] || [];
    ToastManager.success('گردش موجودی ثبت شد و موجودی به‌روزرسانی شد.');
    await Promise.all([refreshAll(), loadCardMovements(product.id)]);
  } catch (err) {
    showMovementError(err.message);
    if (err.status === 409) mQuantity.setAttribute('error', 'موجودی کافی نیست.');
    ToastManager.error(err.message);
  } finally {
    submittingMovement = false;
  }
}

submitMovementBtn.addEventListener('click', submitMovement);

// ---------------------------------------------------------------------------
// Product create/edit dialog
// ---------------------------------------------------------------------------
let editingProductId = null;
let submittingProduct = false;

function showProductError(message) {
  productFormError.textContent = message || '';
  productFormError.hidden = !message;
}

function clearProductErrors() {
  for (const field of productFields) field.removeAttribute('error');
  showProductError('');
}

function openProductDialog(product = null) {
  editingProductId = product ? product.id : null;
  const heading = productDialog.querySelector('h3');
  if (heading) heading.textContent = product ? 'ویرایش کالا' : 'کالای جدید';
  clearProductErrors();

  if (product) {
    pName.value = product.name;
    pSku.value = product.sku;
    pSku.setAttribute('disabled', '');
    pCategory.value = product.category;
    pUnit.value = product.unit;
    pPrice.value = String(product.price);
    pStock.value = String(product.stock);
    pStock.setAttribute('disabled', '');
    pMin.value = String(product.minStock);
    pLocation.value = product.location || '';
    pStockHint.hidden = false;
  } else {
    pName.value = '';
    pSku.removeAttribute('disabled');
    pSku.value = '';
    pCategory.value = '';
    pUnit.value = '';
    pPrice.value = '';
    pStock.removeAttribute('disabled');
    pStock.value = '';
    pMin.value = '';
    pLocation.value = '';
    pStockHint.hidden = true;
  }

  productDialog.show();
  requestAnimationFrame(() => pName.querySelector('input')?.focus());
}

newProductBtn.addEventListener('click', () => openProductDialog());
cancelProductBtn.addEventListener('click', () => productDialog.close());

for (const field of productFields) {
  field.addEventListener('input', () => field.removeAttribute('error'));
  field.addEventListener('change', () => field.removeAttribute('error'));
}

async function submitProduct() {
  if (submittingProduct) return;
  clearProductErrors();
  const editing = editingProductId !== null;
  const payload = {
    name: pName.value.trim(),
    sku: pSku.value.trim().toUpperCase(),
    category: pCategory.value,
    unit: pUnit.value,
    price: toInt(pPrice.value),
    stock: editing ? undefined : toInt(pStock.value),
    minStock: toInt(pMin.value),
    location: pLocation.value.trim(),
  };

  let valid = true;
  const fail = (field, message) => {
    field.setAttribute('error', message);
    valid = false;
  };
  if (payload.name.length < 3) fail(pName, 'نام کالا باید حداقل ۳ کاراکتر باشد.');
  if (!editing && !/^[A-Z0-9-]{4,16}$/.test(payload.sku)) {
    fail(pSku, 'کد کالا باید ۴ تا ۱۶ نویسهٔ انگلیسی، رقم یا خط تیره باشد.');
  }
  if (!payload.category) fail(pCategory, 'دسته‌بندی را انتخاب کنید.');
  if (!payload.unit) fail(pUnit, 'واحد شمارش را انتخاب کنید.');
  if (!Number.isInteger(payload.price) || payload.price < 0) {
    fail(pPrice, 'قیمت واحد را به تومان و بدون اعشار وارد کنید.');
  }
  if (!editing && (!Number.isInteger(payload.stock) || payload.stock < 0)) {
    fail(pStock, 'موجودی اولیه را به عدد صحیح وارد کنید.');
  }
  if (!Number.isInteger(payload.minStock) || payload.minStock < 0) {
    fail(pMin, 'حد سفارش را به عدد صحیح وارد کنید.');
  }
  if (!valid) {
    showProductError('لطفاً خطاهای مشخص‌شده را برطرف کنید.');
    return;
  }

  submittingProduct = true;
  try {
    const data = editing
      ? await api(`/api/products/${editingProductId}`, { method: 'PATCH', body: payload })
      : await api('/api/products', { method: 'POST', body: payload });
    if (activeCardProduct && activeCardProduct.id === data.product.id) {
      activeCardProduct = data.product;
      renderCardSummary(data.product);
    }
    productDialog.close();
    ToastManager.success(editing ? 'تغییرات کالا ذخیره شد.' : 'کالای جدید با موفقیت ثبت شد.');
    await refreshAll();
  } catch (err) {
    showProductError(err.message);
    if (err.status === 409) pSku.setAttribute('error', 'این کد کالا قبلاً استفاده شده است.');
    ToastManager.error(err.message);
  } finally {
    submittingProduct = false;
  }
}

submitProductBtn.addEventListener('click', submitProduct);
document.getElementById('product-form').addEventListener('submit', (e) => {
  e.preventDefault();
  submitProduct();
});

// ---------------------------------------------------------------------------
// Row actions
// ---------------------------------------------------------------------------
table.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.getAttribute('data-action');
  const id = Number(btn.getAttribute('data-id'));
  const product = zenUntrack(() => state.products()).find((p) => p.id === id);
  if (!product) return;

  if (action === 'card') {
    openProductCard(id);
    return;
  }

  if (action === 'edit') {
    openProductDialog(product);
    return;
  }

  if (action === 'delete') {
    const ok = await UIManager.confirm({
      title: 'حذف کالا',
      message: `کالای «${product.name}» با کد ${product.sku} و تمام کاردکس آن حذف شود؟ این عملیات برگشت‌پذیر نیست.`,
      confirmText: 'حذف کالا',
      cancelText: 'انصراف',
      type: 'danger',
    });
    if (!ok) return;
    try {
      await api(`/api/products/${id}`, { method: 'DELETE' });
      if (activeCardId === id) productCardDialog.close();
      ToastManager.success('کالا حذف شد.');
      await refreshAll();
    } catch (err) {
      ToastManager.error(err.message);
    }
  }
});

// ---------------------------------------------------------------------------
// Initial load
// ---------------------------------------------------------------------------
async function init() {
  try {
    const meta = await api('/api/meta');
    state.meta.set(meta);

    pCategory.options = meta.categories.map((c) => ({ value: c.id, label: c.label }));
    pUnit.options = meta.units.map((u) => ({ value: u, label: u }));
    categoryFilter.innerHTML =
      '<option value="">همهٔ دسته‌ها</option>' +
      meta.categories.map((c) => `<option value="${esc(c.id)}">${esc(c.label)}</option>`).join('');
  } catch (err) {
    state.loadError.set(err.message);
    ToastManager.error(err.message);
  }
  await refreshAll();
}

init();
