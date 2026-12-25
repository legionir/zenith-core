import { describe, expect, it } from 'vitest';
import {
  applyFilters,
  compareValues,
  paginate,
  sanitizeState,
  sortRows,
  toCsv,
  type TableCsvColumn,
  type TableColumnRef,
} from '../src/core';

interface Row {
  id: string;
  name: string;
  quantity: number;
  meta: { owner: string };
  note?: string | null;
}

const rows: Row[] = [
  { id: '1', name: 'Beta', quantity: 30, meta: { owner: 'Sara' }, note: 'a,b' },
  { id: '2', name: 'alpha', quantity: 10, meta: { owner: 'Reza' }, note: 'line\nbreak' },
  { id: '3', name: 'Gamma', quantity: 20, meta: { owner: 'sara' }, note: null },
];

const columns: TableColumnRef[] = [
  { key: 'id' },
  { key: 'name' },
  { key: 'quantity' },
  { key: 'owner', dataIndex: 'meta.owner' },
];

describe('@zenith/data-table/core — pure table logic (DX item 11)', () => {
  it('filters with global search across nested dataIndex values and per-column operators', () => {
    expect(applyFilters(rows, { globalSearch: '  SARA ', columns }).map((r) => r.id)).toEqual([
      '1',
      '3',
    ]);
    expect(applyFilters(rows, { globalSearch: '', columns })).toEqual(rows);
    expect(
      applyFilters(rows, {
        filters: [{ key: 'quantity', value: '15', operator: 'greaterThan' }],
        columns,
      }).map((r) => r.id),
    ).toEqual(['1', '3']);
    expect(
      applyFilters(rows, {
        filters: [{ key: 'quantity', value: '20', operator: 'lessThan' }],
        columns,
      }).map((r) => r.id),
    ).toEqual(['2']);
    expect(
      applyFilters(rows, {
        filters: [{ key: 'name', value: 'ta', operator: 'endsWith' }],
        columns,
      }).map((r) => r.id),
    ).toEqual(['1']);
    expect(
      applyFilters(rows, {
        filters: [{ key: 'name', value: 'alp', operator: 'startsWith' }],
        columns,
      }).map((r) => r.id),
    ).toEqual(['2']);
    expect(
      applyFilters(rows, {
        filters: [{ key: 'owner', value: 'reza', operator: 'equals' }],
        columns,
      }).map((r) => r.id),
    ).toEqual(['2']);
    // Default operator is contains; unknown columns are ignored; empty value matches all.
    expect(
      applyFilters(rows, {
        filters: [{ key: 'name', value: 'a' }],
        columns,
      }).map((r) => r.id),
    ).toEqual(['1', '2', '3']);
    expect(
      applyFilters(rows, {
        filters: [{ key: 'missing', value: 'x', operator: 'equals' }],
        columns,
      }),
    ).toEqual(rows);
    expect(
      applyFilters(rows, {
        globalSearch: 'a',
        filters: [{ key: 'owner', value: '', operator: 'contains' }],
        columns,
      }),
    ).toHaveLength(3);
  });

  it('sorts by nested dataIndex with multi-column order and copies on empty sorts', () => {
    const asc = sortRows(rows, { sorts: [{ key: 'owner', direction: 'asc' }], columns });
    expect(asc.map((r) => r.meta.owner)).toContain('Reza');
    for (let i = 1; i < asc.length; i += 1) {
      expect(compareValues(asc[i - 1].meta.owner, asc[i].meta.owner)).toBeLessThanOrEqual(0);
    }
    const desc = sortRows(rows, { sorts: [{ key: 'quantity', direction: 'desc' }], columns });
    expect(desc.map((r) => r.quantity)).toEqual([30, 20, 10]);
    const multi = sortRows(rows, {
      sorts: [
        { key: 'name', direction: 'asc' },
        { key: 'quantity', direction: 'desc' },
      ],
      columns,
    });
    expect(multi.map((r) => r.id)).toEqual(['2', '1', '3']);
    // Unknown keys and null directions are skipped.
    expect(
      sortRows(rows, {
        sorts: [
          { key: 'missing', direction: 'asc' },
          { key: 'name', direction: null },
        ],
        columns,
      }),
    ).toEqual(rows);
    const copy = sortRows(rows, { columns });
    expect(copy).toEqual(rows);
    expect(copy).not.toBe(rows);
    expect(compareValues(null, 1)).toBe(-1);
    expect(compareValues(null, null)).toBe(0);
    expect(compareValues(1, null)).toBe(1);
    expect(compareValues(2, 10)).toBe(-8);
  });

  it('paginates with default page/pageSize and clamps out-of-range values', () => {
    const all = Array.from({ length: 25 }, (_, i) => i);
    const first = paginate(all);
    expect(first).toMatchObject({ page: 1, pageSize: 10, totalRows: 25, totalPages: 3 });
    expect(first.pageData).toEqual(all.slice(0, 10));
    expect(paginate(all, { page: 99, pageSize: 10 }).page).toBe(3);
    expect(paginate(all, { page: -4, pageSize: 10 }).page).toBe(1);
    expect(paginate(all, { page: 1, pageSize: 0 })).toMatchObject({ pageSize: 10 });
    expect(paginate([], { page: 5 }).page).toBe(1);
    expect(paginate([]).pageData).toEqual([]);
  });

  it('writes CSV with defaults (BOM, headers, comma) and nested values', () => {
    const cols: TableCsvColumn[] = [
      { key: 'id', title: 'ID' },
      { key: 'name', title: 'Name' },
      { key: 'owner', dataIndex: 'meta.owner', title: 'Owner' },
      { key: 'note', title: 'Note' },
    ];
    const csv = toCsv(rows, { columns: cols });
    expect(csv.startsWith('\uFEFF')).toBe(true);
    const lines = csv.slice(1).split('\n');
    expect(lines[0]).toBe('ID,Name,Owner,Note');
    expect(lines[1]).toBe('1,Beta,Sara,"a,b"');
    expect(csv).toContain('"line\nbreak"');
    expect(csv).toContain('3,Gamma,sara,');
    expect(toCsv(rows, { columns: cols, bom: false, includeHeaders: false }).startsWith('1,')).toBe(
      true,
    );
    expect(toCsv(rows, { columns: cols, bom: false, separator: ';' }).split('\n')[0]).toBe(
      'ID;Name;Owner;Note',
    );
  });

  it('sanitizes untrusted state against known columns, operators and page sizes', () => {
    const clean = sanitizeState(
      {
        sort: [
          { key: 'quantity', direction: 'desc' },
          { key: 'bogus', direction: 'asc' },
          { key: 'name', direction: 'sideways' },
        ],
        filters: [
          { key: 'name', value: 'al', operator: 'startsWith' },
          { key: 'name', value: '  ' },
          { key: 'missing', value: 'x', operator: 'equals' },
          { key: 'name', value: 'x', operator: 'evil' },
          { key: 'id', value: 42 },
        ],
        globalSearch: '  sara ',
        page: 4,
        pageSize: 50,
        selectedRows: ['1', 42, '3'],
        hiddenColumns: ['name', 'name', 'nope'],
      },
      { columns, pageSizes: [10, 50] },
    );
    expect(clean).toEqual({
      sort: [{ key: 'quantity', direction: 'desc' }],
      filters: [{ key: 'name', value: 'al', operator: 'startsWith' }],
      globalSearch: '  sara ',
      page: 4,
      pageSize: 50,
      selectedRows: ['1', '3'],
      hiddenColumns: ['name'],
    });

    expect(sanitizeState(null, { columns })).toEqual({
      sort: [],
      filters: [],
      globalSearch: '',
      page: 1,
      pageSize: 10,
      selectedRows: [],
      hiddenColumns: [],
    });
    expect(
      sanitizeState(
        { page: -2, pageSize: 999, sort: 'nope', filters: {}, globalSearch: 5 },
        { columns },
      ),
    ).toEqual({
      sort: [],
      filters: [],
      globalSearch: '',
      page: 1,
      pageSize: 10,
      selectedRows: [],
      hiddenColumns: [],
    });
    // Missing operator falls back to contains.
    expect(sanitizeState({ filters: [{ key: 'name', value: 'a' }] }, { columns }).filters).toEqual([
      { key: 'name', value: 'a', operator: 'contains' },
    ]);
  });
});
