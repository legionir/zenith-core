// packages/data-table/src/core.ts
// DX item 11 — pure, signal-free table logic shared by @zenith/data-table's
// reactive engine and callers that only need deterministic filtering, sorting,
// pagination, CSV formatting or state sanitization without pulling in
// @zenith/state. Kept as a subpath so the root entry stays under its 4 KB
// bundle budget (#142, DEC-063).
import type { ColumnFilter, ColumnSort, DataTableState } from './types';
import { compareValues, getNestedValue } from './values';

/** @public */
export { compareValues };
/** @public */
export type { ColumnFilter, ColumnSort, DataTableState };

/** Minimal column reference used by the pure table helpers. @public */
export interface TableColumnRef {
  key: string;
  dataIndex?: string;
}

/** Column definition with a header title for CSV output. @public */
export interface TableCsvColumn extends TableColumnRef {
  title: string;
}

/** Options for `applyFilters`. @public */
export interface TableFilterOptions {
  /** Global search term across every column (empty/whitespace disables it). */
  globalSearch?: string;
  /** Per-column filters ANDed together. */
  filters?: readonly ColumnFilter[];
  /** Columns searched and filtered, in order. */
  columns: readonly TableColumnRef[];
}

/** Options for `sortRows`. @public */
export interface TableSortOptions {
  /** Sorts applied in order (empty ⇒ a copy of the input). */
  sorts?: readonly ColumnSort[];
  /** Columns referenced by key. */
  columns: readonly TableColumnRef[];
}

/** Options for `paginate`. @public */
export interface TablePageOptions {
  /** 1-based page number (default: 1, clamped to [1, totalPages]). */
  page?: number;
  /** Rows per page (default: 10, minimum: 1). */
  pageSize?: number;
}

/** Result of `paginate`. @public */
export interface TablePageResult<T> {
  pageData: T[];
  totalRows: number;
  totalPages: number;
  page: number;
  pageSize: number;
}

/** Options for `toCsv`. @public */
export interface TableCsvOptions {
  /** Columns to write, in order (title for the header, key/dataIndex for cells). */
  columns: readonly TableCsvColumn[];
  /** Prepend a UTF-8 BOM (default: true). */
  bom?: boolean;
  /** Field separator (default: ','). */
  separator?: string;
  /** Emit a header row (default: true). */
  includeHeaders?: boolean;
}

/** Options for `sanitizeState`. @public */
export interface TableStateSanitizeOptions {
  /** Known columns; unknown keys are dropped from sort/filter/hidden lists. */
  columns: readonly TableColumnRef[];
  /** Allowed page sizes (default: [10, 25, 50, 100]). */
  pageSizes?: readonly number[];
}

const FILTER_OPERATORS = new Set([
  'contains',
  'equals',
  'startsWith',
  'endsWith',
  'greaterThan',
  'lessThan',
]);

/**
 * Filter rows with global search + per-column filters using the exact rules of
 * the reactive views engine. Global search spans every column when non-empty;
 * column filters are ANDed and default to `contains`.
 * @public
 */
export function applyFilters<T extends object>(
  rows: readonly T[],
  options: TableFilterOptions,
): T[] {
  const { globalSearch = '', filters = [], columns } = options;
  const search = String(globalSearch).toLowerCase().trim();
  let result: T[] = [...rows];

  if (search) {
    result = result.filter((row) =>
      columns.some((col) => {
        const value = getNestedValue(row, col.dataIndex || col.key);
        return String(value ?? '')
          .toLowerCase()
          .includes(search);
      }),
    );
  }

  if (filters.length > 0) {
    result = result.filter((row) =>
      filters.every((filter) => {
        const col = columns.find((c) => c.key === filter.key);
        if (!col) return true;
        const value = String(getNestedValue(row, col.dataIndex || col.key) ?? '').toLowerCase();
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

/**
 * Stable multi-column sort mirroring the table engine. Nullish values sort
 * first; an empty sort list returns a shallow copy.
 * @public
 */
export function sortRows<T extends object>(rows: readonly T[], options: TableSortOptions): T[] {
  const { sorts = [], columns } = options;
  if (sorts.length === 0) return [...rows];
  return [...rows].sort((a, b) => {
    for (const sort of sorts) {
      const col = columns.find((c) => c.key === sort.key);
      if (!col || !sort.direction) continue;
      const comparison = compareValues(
        getNestedValue(a, col.dataIndex || col.key),
        getNestedValue(b, col.dataIndex || col.key),
      );
      if (comparison !== 0) return sort.direction === 'asc' ? comparison : -comparison;
    }
    return 0;
  });
}

/** Pagination slice; page is clamped to [1, totalPages]. @public */
export function paginate<T>(
  rows: readonly T[],
  options: TablePageOptions = {},
): TablePageResult<T> {
  const { page = 1, pageSize = 10 } = options;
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

/**
 * CSV writer with quoting, escaping, optional BOM and header row. Defaults
 * match the warehouse demo (BOM on, comma separator, headers on).
 * @public
 */
export function toCsv<T extends object>(rows: readonly T[], options: TableCsvOptions): string {
  const { columns, bom = true, separator = ',', includeHeaders = true } = options;
  const escapeCell = (raw: unknown): string => {
    const str = String(raw ?? '');
    if (str.includes('"') || str.includes(separator) || str.includes('\n') || str.includes('\r')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const lines: string[] = [];
  if (includeHeaders) lines.push(columns.map((c) => escapeCell(c.title)).join(separator));
  for (const row of rows) {
    lines.push(
      columns
        .map((col) => escapeCell(getNestedValue(row, col.dataIndex || col.key)))
        .join(separator),
    );
  }
  const body = lines.join('\n');
  return bom ? `\uFEFF${body}` : body;
}

/**
 * Normalize an untrusted/persisted table state so storage tampering or older
 * payloads cannot inject unknown columns, operators or out-of-range pages.
 * @public
 */
export function sanitizeState(state: unknown, options: TableStateSanitizeOptions): DataTableState {
  const { columns, pageSizes = [10, 25, 50, 100] } = options;
  const keys = new Set(columns.map((c) => c.key));
  const source = state && typeof state === 'object' ? (state as Record<string, unknown>) : {};
  const rawSort = source.sort;
  const sort: ColumnSort[] = Array.isArray(rawSort)
    ? rawSort
        .filter(
          (s): s is ColumnSort =>
            !!s &&
            typeof s === 'object' &&
            keys.has((s as ColumnSort).key) &&
            ((s as ColumnSort).direction === 'asc' || (s as ColumnSort).direction === 'desc'),
        )
        .map((s) => ({ key: s.key, direction: s.direction }))
    : [];
  const rawFilters = source.filters;
  const filters: ColumnFilter[] = Array.isArray(rawFilters)
    ? rawFilters
        .filter(
          (f): f is ColumnFilter =>
            !!f &&
            typeof f === 'object' &&
            keys.has((f as ColumnFilter).key) &&
            typeof (f as ColumnFilter).value === 'string' &&
            (f as ColumnFilter).value.trim() !== '' &&
            (!(f as ColumnFilter).operator ||
              FILTER_OPERATORS.has((f as ColumnFilter).operator as string)),
        )
        .map((f) => ({
          key: f.key,
          value: f.value,
          operator: f.operator || 'contains',
        }))
    : [];
  const pageSize = pageSizes.includes(Number(source.pageSize)) ? Number(source.pageSize) : 10;
  const page =
    Number.isInteger(Number(source.page)) && Number(source.page) > 0 ? Number(source.page) : 1;
  const hiddenColumns = Array.isArray(source.hiddenColumns)
    ? [...new Set(source.hiddenColumns.filter((key): key is string => keys.has(key as string)))]
    : [];
  const selectedRows = Array.isArray(source.selectedRows)
    ? source.selectedRows.filter((key): key is string => typeof key === 'string')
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
