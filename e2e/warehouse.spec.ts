// Warehouse demo (demos/warehouse) in a real browser: reactive data-table with
// global search + column filters, multi-column sorting, pagination, column
// visibility, bulk selection, CSV/JSON export, persisted state save/restore/
// reset, feature flags, consent-gated analytics and locale switching.
import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { attachDiags, waitReady, type PageDiags } from './helpers';

const READY = '__ZENITH_WAREHOUSE_READY__';

async function openApp(page: Page): Promise<PageDiags> {
  return openWithDiags(page, attachDiags(page));
}

async function openWithDiags(page: Page, diags: PageDiags): Promise<PageDiags> {
  await page.goto('/demos/warehouse/index.html');
  await waitReady(page, READY, diags);
  return diags;
}

function parseLocalizedNumber(text: string): number {
  const latin = text.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  const digitsOnly = latin.replace(/[^\d.-]/g, '');
  return Number(digitsOnly);
}

const bodyRows = (page: Page) => page.locator('#table-body tr[data-row-id]');

test('loads 240 deterministic rows with grouped headers, stats and pagination', async ({
  page,
}) => {
  const diags = await openApp(page);

  await expect(page.locator('#stat-total')).toHaveText('۲۴۰');
  await expect(page.locator('#page-info')).toContainText('۱ از ۲۴');
  await expect(page.locator('#page-info')).toContainText('۲۴۰');
  await expect(bodyRows(page)).toHaveCount(10);
  await expect(bodyRows(page).first()).toHaveAttribute('data-row-id', 'W-1000');
  await expect(page.locator('#stat-units')).not.toBeEmpty();
  await expect(page.locator('#stat-value')).not.toBeEmpty();
  expect(parseLocalizedNumber(await page.locator('#stat-value').innerText())).toBeGreaterThan(0);

  // Column groups + column headers.
  await expect(page.locator('#table-head .group-cell')).toHaveCount(4);
  await expect(page.locator('#table-head th[data-col-key]')).toHaveCount(10);
  await expect(page.locator('#inventory-table caption')).toHaveText(
    'جدول موجودی انبار با مرتب‌سازی و فیلتر',
  );

  // Pagination.
  await expect(page.locator('#page-prev')).toBeDisabled();
  await page.click('#page-next');
  await expect(bodyRows(page).first()).toHaveAttribute('data-row-id', 'W-1010');
  await expect(page.locator('#page-prev')).toBeEnabled();
  await expect(page.locator('#page-next')).toBeEnabled();
  await page.click('#page-prev');
  await expect(bodyRows(page).first()).toHaveAttribute('data-row-id', 'W-1000');

  // Page size changes the number of rows and total pages.
  await page.selectOption('#page-size', '25');
  await expect(bodyRows(page)).toHaveCount(25);
  await expect(page.locator('#page-info')).toContainText('۱۰');
  await page.selectOption('#page-size', '10');
  await expect(bodyRows(page)).toHaveCount(10);

  expect(diags.pageErrors).toEqual([]);
});

test('global search and column filters narrow the table', async ({ page }) => {
  const diags = await openApp(page);

  // Status filter (equals).
  await page.selectOption('#filter-status', 'out-of-stock');
  await expect(page.locator('#filters-summary')).toContainText('۲۴۰');
  await expect(page.locator('#stat-total')).not.toHaveText('۲۴۰');
  const outCount = parseLocalizedNumber(await page.locator('#stat-total').innerText());
  expect(outCount).toBeGreaterThan(0);
  const statuses = await bodyRows(page).evaluateAll((rows) =>
    rows.map((row) => row.getAttribute('data-status')),
  );
  expect(statuses.length).toBe(Math.min(10, outCount));
  expect(statuses.every((status) => status === 'out-of-stock')).toBe(true);

  // Combined with a category filter.
  await page.selectOption('#filter-category', 'خوراک');
  const categoryCells = await page.locator('#table-body td[data-col="category"]').allInnerTexts();
  for (const cell of categoryCells) expect(cell).toBe('خوراک');
  for (const status of await bodyRows(page).evaluateAll((rows) =>
    rows.map((row) => row.getAttribute('data-status')),
  )) {
    expect(status).toBe('out-of-stock');
  }

  // Clear all filters.
  await page.click('#clear-filters');
  await expect(page.locator('#filter-status')).toHaveValue('');
  await expect(page.locator('#filter-category')).toHaveValue('');
  await expect(page.locator('#stat-total')).toHaveText('۲۴۰');
  await expect(bodyRows(page)).toHaveCount(10);

  // Numeric filter: unit price less than 500000.
  await page.selectOption('#filter-price-op', 'lessThan');
  await page.fill('#filter-price-value', '500000');
  await expect(page.locator('#stat-total')).not.toHaveText('۲۴۰');
  const cheapCount = parseLocalizedNumber(await page.locator('#stat-total').innerText());
  expect(cheapCount).toBeGreaterThan(0);
  const priceTexts = await page.locator('#table-body td[data-col="unitPrice"]').allInnerTexts();
  expect(priceTexts.length).toBe(Math.min(10, cheapCount));
  for (const text of priceTexts) expect(parseLocalizedNumber(text)).toBeLessThan(500000);
  await page.click('#clear-filters');

  // Numeric filter: quantity greater than 100.
  await page.fill('#filter-qty-value', '100');
  const qtyTexts = await page.locator('#table-body td[data-col="quantity"]').allInnerTexts();
  expect(qtyTexts.length).toBeGreaterThan(0);
  for (const text of qtyTexts) expect(parseLocalizedNumber(text)).toBeGreaterThan(100);
  await page.click('#clear-filters');

  // Global search (debounced) matches across columns (id here).
  await page.fill('#wh-search', 'W-1005');
  await expect(bodyRows(page)).toHaveCount(1);
  await expect(bodyRows(page).first()).toHaveAttribute('data-row-id', 'W-1005');
  await page.fill('#wh-search', '');
  await expect(bodyRows(page)).toHaveCount(10);
  await expect(page.locator('#stat-total')).toHaveText('۲۴۰');

  expect(diags.pageErrors).toEqual([]);
});

test('multi-column sorting orders rows across pages and clears cleanly', async ({ page }) => {
  const diags = await openApp(page);

  const quantityHeader = page.locator('#table-head th[data-col-key="quantity"]');
  const categoryHeader = page.locator('#table-head th[data-col-key="category"]');

  // Single column: asc → desc → asc.
  await page.click('.sort-btn[data-sort-key="quantity"]');
  await expect(quantityHeader).toHaveAttribute('aria-sort', 'ascending');
  await expect(page.locator('#sort-summary')).toContainText('موجودی');
  let quantities = (await page.locator('#table-body td[data-col="quantity"]').allInnerTexts()).map(
    parseLocalizedNumber,
  );
  for (let i = 1; i < quantities.length; i += 1) {
    expect(quantities[i - 1]).toBeLessThanOrEqual(quantities[i]);
  }

  await page.click('.sort-btn[data-sort-key="quantity"]');
  await expect(quantityHeader).toHaveAttribute('aria-sort', 'descending');
  quantities = (await page.locator('#table-body td[data-col="quantity"]').allInnerTexts()).map(
    parseLocalizedNumber,
  );
  for (let i = 1; i < quantities.length; i += 1) {
    expect(quantities[i - 1]).toBeGreaterThanOrEqual(quantities[i]);
  }

  // Multi-column: category asc + shift-click quantity asc.
  await page.click('#clear-sort');
  await expect(quantityHeader).toHaveAttribute('aria-sort', 'none');
  await expect(page.locator('#sort-summary')).toHaveText('بدون مرتب‌سازی');

  await page.click('.sort-btn[data-sort-key="category"]');
  await expect(categoryHeader).toHaveAttribute('aria-sort', 'ascending');
  await page.locator('.sort-btn[data-sort-key="quantity"]').click({ modifiers: ['Shift'] });
  await expect(quantityHeader).toHaveAttribute('aria-sort', 'ascending');
  await expect(page.locator('#sort-summary')).toContainText('دسته (صعودی)');
  await expect(page.locator('#sort-summary')).toContainText('موجودی (صعودی)');
  const sortIndicators = await page.locator('#table-head .sort-ind').allInnerTexts();
  expect(sortIndicators.length).toBe(2);

  const pageSnapshot = await bodyRows(page).evaluateAll((rows) =>
    rows.map((row) => ({
      category: row.querySelector('td[data-col="category"]')?.textContent ?? '',
      quantity: Number(
        (
          (row.querySelector('td[data-col="quantity"]')?.textContent ?? '0').replace(
            /[۰-۹]/g,
            (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)),
          ) || '0'
        ).replace(/[^\d]/g, ''),
      ),
    })),
  );
  for (let i = 1; i < pageSnapshot.length; i += 1) {
    const prev = pageSnapshot[i - 1];
    const curr = pageSnapshot[i];
    if (prev.category === curr.category) {
      expect(prev.quantity).toBeLessThanOrEqual(curr.quantity);
    }
  }

  // Sorting persists when paging.
  const firstOnPage1 = await bodyRows(page).first().getAttribute('data-row-id');
  await page.click('#page-next');
  await expect(bodyRows(page).first()).not.toHaveAttribute('data-row-id', firstOnPage1 ?? '');
  await expect(quantityHeader).toHaveAttribute('aria-sort', 'ascending');

  await page.click('#clear-sort');
  await expect(quantityHeader).toHaveAttribute('aria-sort', 'none');
  await expect(categoryHeader).toHaveAttribute('aria-sort', 'none');

  expect(diags.pageErrors).toEqual([]);
});

test('bulk selection, CSV/JSON export and persisted state save/restore/reset', async ({ page }) => {
  const diags = await openApp(page);

  // Selection → bulk bar.
  await expect(page.locator('#bulk-bar')).toBeHidden();
  const rowCheckboxes = page.locator('input[data-select-row]');
  await rowCheckboxes.nth(0).check();
  await rowCheckboxes.nth(1).check();
  await expect(page.locator('#bulk-bar')).toBeVisible();
  await expect(page.locator('#bulk-count')).toContainText('۲');
  await expect(page.locator('tr.is-selected')).toHaveCount(2);
  expect(
    await page.evaluate(
      () => (document.getElementById('select-page') as HTMLInputElement).indeterminate,
    ),
  ).toBe(true);

  // Select the whole current page (header checkbox → inventory.selectPage action).
  await page.check('#select-page');
  await expect(page.locator('tr.is-selected')).toHaveCount(10);
  await expect(page.locator('#bulk-count')).toContainText('۱۰');
  await expect(
    page.locator(
      '#action-log li[data-action-name="inventory.selectPage"][data-action-status="done"]',
    ),
  ).not.toHaveCount(0);
  await page.click('#bulk-clear');
  await expect(page.locator('#bulk-bar')).toBeHidden();
  await expect(page.locator('tr.is-selected')).toHaveCount(0);

  // Export selected rows (CSV with BOM).
  await rowCheckboxes.nth(0).check();
  await rowCheckboxes.nth(1).check();
  const [selectedDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#bulk-export'),
  ]);
  const selectedCsv = readFileSync(await selectedDownload.path(), 'utf8');
  expect(selectedCsv.startsWith('\uFEFF')).toBe(true);
  expect(selectedCsv).toContain(
    'کد,SKU,نام کالا,دسته,انبار,موجودی,نقطه سفارش,وضعیت,قیمت واحد,آخرین به‌روزرسانی',
  );
  const selectedLines = selectedCsv.slice(1).split('\n');
  expect(selectedLines).toHaveLength(3);
  expect(selectedLines[1].startsWith('W-1000,')).toBe(true);
  expect(selectedLines[2].startsWith('W-1001,')).toBe(true);

  // Export all filtered rows as CSV and JSON.
  const [csvDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#export-csv'),
  ]);
  const csv = readFileSync(await csvDownload.path(), 'utf8');
  expect(csv.startsWith('\uFEFF')).toBe(true);
  expect(csv.slice(1).split('\n')).toHaveLength(241);

  const [jsonDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#export-json'),
  ]);
  const json = JSON.parse(readFileSync(await jsonDownload.path(), 'utf8')) as unknown[];
  expect(json).toHaveLength(240);
  await expect(
    page.locator('#action-log li[data-action-name="inventory.export"][data-action-status="done"]'),
  ).not.toHaveCount(0);

  // Build a distinctive state: search (W-10 → 100 rows), page size 25, page 2, hide SKU column.
  // A term that changes the result set makes the debounced search observable
  // before the next deterministic step (no race with the 120ms debounce).
  await page.fill('#wh-search', 'W-10');
  await expect(page.locator('#stat-total')).toHaveText('۱۰۰');
  await page.selectOption('#page-size', '25');
  await expect(bodyRows(page)).toHaveCount(25);
  await page.click('#page-next');
  await expect(page.locator('#page-info')).toContainText('۲ از ۴');
  await page.uncheck('input[data-column-toggle="sku"]');
  await expect(page.locator('#table-head th[data-col-key="sku"]')).toHaveCount(0);

  await page.click('#save-state');
  await expect(page.locator('#state-status')).toContainText('ذخیره شد');
  await expect(page.locator('#toasts')).toContainText('وضعیت جدول ذخیره شد.');

  // Reload: the table starts clean, and restoring reads the persisted state.
  await openWithDiags(page, diags);
  await expect(bodyRows(page)).toHaveCount(10);
  await expect(page.locator('#wh-search')).toHaveValue('');
  await expect(page.locator('#table-head th[data-col-key="sku"]')).toHaveCount(1);

  await page.click('#restore-state');
  await expect(page.locator('#state-status')).toContainText('بازیابی شد');
  await expect(page.locator('#wh-search')).toHaveValue('W-10');
  await expect(page.locator('#page-size')).toHaveValue('25');
  await expect(page.locator('#page-info')).toContainText('۲ از ۴');
  await expect(bodyRows(page)).toHaveCount(25);
  await expect(page.locator('#table-head th[data-col-key="sku"]')).toHaveCount(0);
  await expect(page.locator('#table-body td[data-col="sku"]')).toHaveCount(0);

  // Reset goes back to the initial state; the saved state survives in storage.
  await page.click('#reset-state');
  await expect(page.locator('#state-status')).toContainText('بازنشانی شد');
  await expect(page.locator('#wh-search')).toHaveValue('');
  await expect(page.locator('#page-size')).toHaveValue('10');
  await expect(bodyRows(page)).toHaveCount(10);
  await expect(page.locator('#table-head th[data-col-key="sku"]')).toHaveCount(1);

  await page.click('#restore-state');
  await expect(page.locator('#wh-search')).toHaveValue('W-10');
  await expect(bodyRows(page)).toHaveCount(25);

  expect(diags.pageErrors).toEqual([]);
});

test('column visibility, feature flags, analytics consent and locale', async ({ page }) => {
  const diags = await openApp(page);

  // Column visibility.
  await expect(page.locator('#table-head th[data-col-key="sku"]')).toHaveCount(1);
  await page.uncheck('input[data-column-toggle="sku"]');
  await expect(page.locator('#table-head th[data-col-key="sku"]')).toHaveCount(0);
  await expect(page.locator('#table-body td[data-col="sku"]')).toHaveCount(0);
  await page.check('input[data-column-toggle="sku"]');
  await expect(page.locator('#table-head th[data-col-key="sku"]')).toHaveCount(1);
  await expect(page.locator('#table-body td[data-col="sku"]')).toHaveCount(10);

  // Low-stock alert flag: filter to low-stock rows; alert highlight/banner follow the flag.
  await expect(page.locator('#lowstock-banner')).toBeVisible();
  await page.selectOption('#filter-status', 'low-stock');
  const lowRows = bodyRows(page);
  const lowCount = await lowRows.count();
  expect(lowCount).toBeGreaterThan(0);
  await expect(page.locator('#table-body tr.is-alert')).toHaveCount(lowCount);
  await page.uncheck('#flag-lowstock');
  await expect(page.locator('#lowstock-banner')).toBeHidden();
  await expect(page.locator('#table-body tr.is-alert')).toHaveCount(0);
  await expect(lowRows).toHaveCount(lowCount);
  await page.click('#clear-filters');
  await page.check('#flag-lowstock');
  await expect(page.locator('#lowstock-banner')).toBeVisible();

  // Bulk actions flag: selection disabled, bulk bar hidden, selection cleared.
  await page.locator('input[data-select-row]').first().check();
  await expect(page.locator('#bulk-bar')).toBeVisible();
  await page.uncheck('#flag-bulk');
  await expect(page.locator('#bulk-bar')).toBeHidden();
  await expect(page.locator('tr.is-selected')).toHaveCount(0);
  await expect(page.locator('input[data-select-row]').first()).toBeDisabled();
  await expect(page.locator('#select-page')).toBeDisabled();
  await page.check('#flag-bulk');
  await expect(page.locator('input[data-select-row]').first()).toBeEnabled();
  await expect(page.locator('#select-page')).toBeEnabled();
  await expect(page.locator('#bulk-bar')).toBeHidden();

  // Dense rows flag toggles the table wrapper class.
  await expect(page.locator('#table-wrap')).not.toHaveClass(/dense/);
  await page.check('#flag-dense');
  await expect(page.locator('#table-wrap')).toHaveClass(/dense/);
  await page.uncheck('#flag-dense');
  await expect(page.locator('#table-wrap')).not.toHaveClass(/dense/);

  // Analytics consent gates event recording.
  await expect(page.locator('#analytics-consent')).not.toBeChecked();
  await expect(page.locator('#analytics-status')).toContainText('بدون رضایت');
  await expect(page.locator('#analytics-events')).toContainText('هنوز رویدادی ثبت نشده است.');
  await page.check('#analytics-consent');
  await expect(page.locator('#analytics-status')).toContainText('رضایت ثبت شده');
  await expect(page.locator('#analytics-events')).toContainText('consent.granted');
  await page.selectOption('#filter-category', 'الکترونیک');
  await expect(page.locator('#analytics-events')).toContainText('filter.changed');
  await page.uncheck('#analytics-consent');
  await expect(page.locator('#analytics-status')).toContainText('بدون رضایت');
  const before = await page.locator('#analytics-events').innerText();
  await page.click('#clear-filters');
  const after = await page.locator('#analytics-events').innerText();
  expect(after).toBe(before);

  // Locale switch updates direction, headings and column titles.
  await page.click('#lang-toggle');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('#app-heading')).toHaveText('Zenith Warehouse & Logistics Panel');
  await expect(page.locator('#table-title')).toHaveText('Inventory table');
  await expect(page.locator('.sort-btn[data-sort-key="name"]')).toContainText('Product');
  await expect(page.locator('#filter-status option[value="low-stock"]')).toHaveText('Low stock');
  await page.click('#lang-toggle');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
  await expect(page.locator('#app-heading')).toHaveText('پنل انبار و لجستیک Zenith');
  await expect(page.locator('.sort-btn[data-sort-key="name"]')).toContainText('نام کالا');

  expect(diags.pageErrors).toEqual([]);
});
