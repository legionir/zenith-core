// Warehouse demo (demos/warehouse) pure inventory logic: deterministic dataset,
// stock status/value KPIs, filter/sort/paginate parity with @zenith/data-table,
// CSV escaping/BOM and table-state sanitization.
import { describe, expect, it } from 'vitest';
import * as core from '@zenith/data-table/core';
import {
  CATEGORIES,
  ROW_COUNT,
  STATUS_KEYS,
  WAREHOUSES,
  applyFilters,
  buildRows,
  compareValues,
  datasetStats,
  inventoryValue,
  makeRandom,
  paginate,
  sanitizeState,
  sortRows,
  stockStatus,
  toCsv,
} from '../../demos/warehouse/src/logic.js';

const COLUMNS = [
  { key: 'id', title: 'کد' },
  { key: 'sku', title: 'SKU' },
  { key: 'name', title: 'نام کالا' },
  { key: 'category', title: 'دسته' },
  { key: 'warehouse', title: 'انبار' },
  { key: 'quantity', title: 'موجودی' },
  { key: 'reorderPoint', title: 'نقطه سفارش' },
  { key: 'unitPrice', title: 'قیمت واحد' },
  { key: 'status', title: 'وضعیت' },
  { key: 'updatedAt', title: 'آخرین به‌روزرسانی' },
];

describe('warehouse demo — pure logic', () => {
  it('re-exports the shared pure helpers from @zenith/data-table/core (one implementation)', () => {
    expect(applyFilters).toBe(core.applyFilters);
    expect(compareValues).toBe(core.compareValues);
    expect(paginate).toBe(core.paginate);
    expect(sanitizeState).toBe(core.sanitizeState);
    expect(sortRows).toBe(core.sortRows);
    expect(toCsv).toBe(core.toCsv);
  });

  it('builds a deterministic dataset of 240 well-formed rows', () => {
    const rows = buildRows();
    expect(rows).toHaveLength(ROW_COUNT);
    expect(rows).toHaveLength(240);
    expect(buildRows()).toEqual(rows);
    expect(new Set(rows.map((row) => row.id)).size).toBe(240);

    const ids = rows.map((row) => row.id);
    expect(ids[0]).toBe('W-1000');
    expect(ids[239]).toBe('W-1239');
    for (const row of rows) {
      expect(CATEGORIES).toContain(row.category);
      expect(WAREHOUSES).toContain(row.warehouse);
      expect(STATUS_KEYS).toContain(row.status);
      expect(row.quantity).toBeGreaterThanOrEqual(0);
      expect(row.reorderPoint).toBeGreaterThanOrEqual(10);
      expect(row.unitPrice).toBeGreaterThan(0);
      expect(row.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(row.sku).toMatch(/^SKU-\d{5}$/);
    }
  });

  it('derives stock status from quantity and reorder point', () => {
    expect(stockStatus({ quantity: 0, reorderPoint: 10 })).toBe('out-of-stock');
    expect(stockStatus({ quantity: 10, reorderPoint: 10 })).toBe('low-stock');
    expect(stockStatus({ quantity: 11, reorderPoint: 10 })).toBe('in-stock');
    for (const row of buildRows()) {
      expect(row.status).toBe(stockStatus(row));
    }
  });

  it('computes inventory value and dataset KPIs', () => {
    expect(inventoryValue({ quantity: 4, unitPrice: 2500 })).toBe(10000);
    const rows = buildRows();
    const stats = datasetStats(rows);
    expect(stats.total).toBe(240);
    expect(stats.categories).toBe(6);
    expect(stats.units).toBe(rows.reduce((sum, row) => sum + row.quantity, 0));
    expect(stats.value).toBe(rows.reduce((sum, row) => sum + inventoryValue(row), 0));
    expect(stats.lowStock + stats.outOfStock).toBeLessThan(stats.total);
    expect(datasetStats([])).toMatchObject({
      total: 0,
      units: 0,
      value: 0,
      lowStock: 0,
      outOfStock: 0,
      categories: 0,
    });
  });

  it('searches globally across columns, case-insensitively and trimmed', () => {
    const rows = buildRows();
    const sample = rows[0];
    const target = sample.sku.toLowerCase();
    const hits = applyFilters(rows, {
      globalSearch: `  ${target}  `,
      filters: [],
      columns: COLUMNS,
    });
    expect(hits.length).toBeGreaterThanOrEqual(1);
    expect(hits.every((row) => row.sku.toLowerCase() === target)).toBe(true);
    expect(applyFilters(rows, { globalSearch: '', filters: [], columns: COLUMNS })).toHaveLength(
      240,
    );
  });

  it('applies per-column filter operators like the table engine', () => {
    const rows = buildRows();
    const byCategory = applyFilters(rows, {
      filters: [{ key: 'category', value: 'الکترونیک', operator: 'equals' }],
      columns: COLUMNS,
    });
    expect(byCategory.length).toBeGreaterThan(0);
    expect(byCategory.every((row) => row.category === 'الکترونیک')).toBe(true);

    const low = applyFilters(rows, {
      filters: [{ key: 'status', value: 'low-stock', operator: 'equals' }],
      columns: COLUMNS,
    });
    expect(low.length).toBe(datasetStats(rows).lowStock);

    const zero = applyFilters(rows, {
      filters: [{ key: 'quantity', value: '0', operator: 'equals' }],
      columns: COLUMNS,
    });
    expect(zero.length).toBe(datasetStats(rows).outOfStock);

    const cheap = applyFilters(rows, {
      filters: [{ key: 'unitPrice', value: '500000', operator: 'lessThan' }],
      columns: COLUMNS,
    });
    expect(cheap.length).toBeGreaterThan(0);
    expect(cheap.every((row) => row.unitPrice < 500000)).toBe(true);

    const expensive = applyFilters(rows, {
      filters: [{ key: 'unitPrice', value: '2000000', operator: 'greaterThan' }],
      columns: COLUMNS,
    });
    expect(expensive.every((row) => row.unitPrice > 2000000)).toBe(true);

    const emptyValueIgnored = applyFilters(rows, {
      filters: [{ key: 'name', value: '', operator: 'contains' }],
      columns: COLUMNS,
    });
    // Empty filter value "contains ''" matches every row (engine behaviour).
    expect(emptyValueIgnored).toHaveLength(240);

    const combined = applyFilters(rows, {
      globalSearch: 'تهران',
      filters: [{ key: 'status', value: 'in-stock', operator: 'equals' }],
      columns: COLUMNS,
    });
    expect(
      combined.every(
        (row) =>
          row.warehouse === 'تهران' &&
          JSON.stringify(row).toLowerCase().includes('تهران') &&
          row.status === 'in-stock',
      ),
    ).toBe(true);
  });

  it('sorts single and multiple columns with nulls first', () => {
    const rows = buildRows();
    const asc = sortRows(rows, {
      sorts: [{ key: 'quantity', direction: 'asc' }],
      columns: COLUMNS,
    });
    expect(asc).toHaveLength(240);
    for (let i = 1; i < asc.length; i += 1) {
      expect(asc[i - 1].quantity).toBeLessThanOrEqual(asc[i].quantity);
    }
    const desc = sortRows(rows, {
      sorts: [{ key: 'unitPrice', direction: 'desc' }],
      columns: COLUMNS,
    });
    for (let i = 1; i < desc.length; i += 1) {
      expect(desc[i - 1].unitPrice).toBeGreaterThanOrEqual(desc[i].unitPrice);
    }
    const multi = sortRows(rows, {
      sorts: [
        { key: 'category', direction: 'asc' },
        { key: 'quantity', direction: 'desc' },
      ],
      columns: COLUMNS,
    });
    for (let i = 1; i < multi.length; i += 1) {
      const prev = multi[i - 1];
      const curr = multi[i];
      const cmp = compareValues(prev.category, curr.category);
      expect(cmp).toBeLessThanOrEqual(0);
      if (cmp === 0) expect(prev.quantity).toBeGreaterThanOrEqual(curr.quantity);
    }
    expect(sortRows(rows, { sorts: [], columns: COLUMNS })).toEqual(rows);
    expect(compareValues(null, 1)).toBe(-1);
    expect(compareValues(null, null)).toBe(0);
    expect(compareValues(1, null)).toBe(1);
  });

  it('paginates and clamps out-of-range pages', () => {
    const rows = buildRows();
    const first = paginate(rows, { page: 1, pageSize: 25 });
    expect(first.pageData).toHaveLength(25);
    expect(first.totalRows).toBe(240);
    expect(first.totalPages).toBe(10);
    expect(first.pageData[0]).toBe(rows[0]);

    const last = paginate(rows, { page: 10, pageSize: 25 });
    expect(last.pageData).toHaveLength(15);
    expect(last.pageData[last.pageData.length - 1]).toBe(rows[239]);

    expect(paginate(rows, { page: 99, pageSize: 25 }).page).toBe(10);
    expect(paginate(rows, { page: -3, pageSize: 25 }).page).toBe(1);
    expect(paginate(rows, { page: 2, pageSize: 100 })).toMatchObject({
      totalPages: 3,
      pageSize: 100,
    });
    expect(paginate([], { page: 5, pageSize: 10 })).toMatchObject({
      totalPages: 1,
      page: 1,
      pageData: [],
    });
  });

  it('exports CSV with BOM, quoting and escaping', () => {
    const rows = [{ id: 'W-1', name: 'کالای "ویژه", تست', quantity: 3, note: 'خط\nدوم' }];
    const cols = [
      { key: 'id', title: 'کد' },
      { key: 'name', title: 'نام' },
      { key: 'quantity', title: 'تعداد' },
      { key: 'note', title: 'یادداشت' },
    ];
    const csv = toCsv(rows, { columns: cols });
    expect(csv.startsWith('\uFEFF')).toBe(true);
    const lines = csv.slice(1).split('\n');
    // header + 2 physical lines because the note contains a newline inside quotes
    expect(lines[0]).toBe('کد,نام,تعداد,یادداشت');
    expect(csv).toContain('"کالای ""ویژه"", تست"');
    expect(csv).toContain('"خط\nدوم"');
    expect(toCsv(rows, { columns: cols, bom: false }).startsWith('\uFEFF')).toBe(false);
    expect(
      toCsv(rows, { columns: cols, includeHeaders: false, bom: false }).split('\n')[0],
    ).toContain('W-1');
    expect(toCsv(rows, { columns: cols, separator: ';', bom: false }).split('\n')[0]).toBe(
      'کد;نام;تعداد;یادداشت',
    );
  });

  it('sanitizes persisted table state against unknown columns and bad values', () => {
    const clean = sanitizeState(
      {
        sort: [
          { key: 'quantity', direction: 'desc' },
          { key: 'bogus', direction: 'asc' },
          { key: 'name', direction: 'sideways' },
        ],
        filters: [
          { key: 'category', value: 'خوراک', operator: 'equals' },
          { key: 'category', value: '  ', operator: 'equals' },
          { key: 'bogus', value: 'x', operator: 'contains' },
          { key: 'name', value: 'چای', operator: 'evil' },
        ],
        globalSearch: '  تهران ',
        page: 4,
        pageSize: 50,
        selectedRows: ['W-1000', 42, 'W-1001'],
        hiddenColumns: ['sku', 'sku', 'nope'],
      },
      { columns: COLUMNS },
    );
    expect(clean.sort).toEqual([{ key: 'quantity', direction: 'desc' }]);
    expect(clean.filters).toEqual([{ key: 'category', value: 'خوراک', operator: 'equals' }]);
    expect(clean.globalSearch).toBe('  تهران ');
    expect(clean.page).toBe(4);
    expect(clean.pageSize).toBe(50);
    expect(clean.selectedRows).toEqual(['W-1000', 'W-1001']);
    expect(clean.hiddenColumns).toEqual(['sku']);

    const fallback = sanitizeState(null, { columns: COLUMNS });
    expect(fallback).toEqual({
      sort: [],
      filters: [],
      globalSearch: '',
      page: 1,
      pageSize: 10,
      selectedRows: [],
      hiddenColumns: [],
    });

    const badNumbers = sanitizeState(
      { page: -2, pageSize: 999, sort: 'nope', filters: {} },
      { columns: COLUMNS },
    );
    expect(badNumbers.page).toBe(1);
    expect(badNumbers.pageSize).toBe(10);
    expect(badNumbers.sort).toEqual([]);
    expect(badNumbers.filters).toEqual([]);
  });

  it('makeRandom is deterministic and stays in [0, 1)', () => {
    const a = makeRandom(7);
    const b = makeRandom(7);
    for (let i = 0; i < 20; i += 1) {
      const value = a();
      expect(value).toBe(b());
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
    expect(makeRandom(7)()).not.toBe(makeRandom(8)());
  });
});
