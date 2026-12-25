import { computed, type Signal } from '@zenith/state';
import type { DataTableApi, DataTableOptions } from './types';
import { applyFilters, sortRows } from './core';
/** Internal derived-state operands; these are the real owner signals. @internal */
export type TableViewInput<T extends object> = Pick<
  DataTableApi<T>,
  | 'data'
  | 'columns'
  | 'globalSearch'
  | 'columnFilters'
  | 'sortState'
  | 'currentPage'
  | 'pageSize'
  | 'selectedRows'
> & {
  hiddenColumns: Signal<Set<string>>;
  rowKey: string;
  filtering: NonNullable<DataTableOptions<T>['filtering']>;
  sorting: NonNullable<DataTableOptions<T>['sorting']>;
  pagination: NonNullable<DataTableOptions<T>['pagination']>;
};
/** Construct once in the caller's active reactive owner. @internal */
export function createTableViews<T extends object>(input: TableViewInput<T>) {
  const {
    data,
    columns,
    hiddenColumns,
    globalSearch,
    columnFilters,
    sortState,
    currentPage,
    pageSize,
    selectedRows,
    rowKey,
    filtering,
    sorting,
    pagination,
  } = input;
  const visibleColumns = computed(() =>
    columns.get().filter((col) => !hiddenColumns.get().has(col.key)),
  );

  // ============================================================
  // Computed: Filtered Data
  // ============================================================
  const filteredData = computed(() => {
    const cols = columns.get();
    const filtered = applyFilters(data.get(), {
      // Filtering.globalSearch=false disables global search even if a term is set.
      globalSearch: filtering.globalSearch ? globalSearch.get() : '',
      filters: columnFilters.get(),
      columns: cols,
    });
    return sortRows(filtered, {
      sorts: sorting.enabled ? sortState.get() : [],
      columns: cols,
    });
  });

  // ============================================================
  // Computed: Pagination
  // ============================================================
  const totalRows = computed(() => filteredData.get().length);

  const totalPages = computed(() => {
    if (!pagination.enabled) return 1;
    return Math.max(1, Math.ceil(totalRows.get() / pageSize.get()));
  });

  const pageData = computed(() => {
    if (!pagination.enabled) return filteredData.get();
    const start = (currentPage.get() - 1) * pageSize.get();
    return filteredData.get().slice(start, start + pageSize.get());
  });

  // ============================================================
  // Computed: Selection
  // ============================================================
  const selectedRowData = computed(() => {
    const selected = selectedRows.get();
    return data.get().filter((row) => selected.has(Reflect.get(row, rowKey)));
  });

  return { visibleColumns, filteredData, totalRows, totalPages, pageData, selectedRowData };
}
