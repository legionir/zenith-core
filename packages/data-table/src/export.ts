import type { CsvExportOptions, DataTableApi } from './types';
import { toCsv } from './core';
import { getNestedValue, downloadFile } from './values';
/** Export from live owner views; construction does not read them. @internal */
export function createTableExports<T>(
  input: Pick<DataTableApi<T>, 'visibleColumns' | 'selectedRowData' | 'filteredData'>,
) {
  const { visibleColumns, selectedRowData, filteredData } = input;
  function exportCsv(csvOptions: CsvExportOptions = {}): string {
    const {
      filename = 'data.csv',
      includeHeaders = true,
      separator = ',',
      bom = false,
      columns: selectedColKeys,
      selectedOnly = false,
      download = false,
    } = csvOptions;

    let cols = visibleColumns.get().filter((c) => !c.hidden);
    if (Array.isArray(selectedColKeys) && selectedColKeys.length > 0) {
      const colSet = new Set(selectedColKeys);
      cols = cols.filter((c) => colSet.has(c.key));
    }

    const rows = selectedOnly ? selectedRowData.get() : filteredData.get();
    // createTableExports is generic over unconstrained T (DataTableApi<T>);
    // rows are object records in practice and getNestedValue accepts unknown.
    const output = toCsv(rows as readonly object[], {
      columns: cols,
      bom,
      separator,
      includeHeaders,
    });
    if (download) {
      downloadFile(output, { filename, type: 'text/csv;charset=utf-8;' });
    }
    return output;
  }

  function exportToCSV(
    filename = 'data.csv',
    options: { includeHeaders?: boolean; separator?: string } = {},
  ) {
    const { includeHeaders = true, separator = ',' } = options;
    const cols = visibleColumns.get().filter((c) => !c.hidden);
    const rows = filteredData.get();

    let csv = '';

    if (includeHeaders) {
      csv += cols.map((c) => `"${c.title.replace(/"/g, '""')}"`).join(separator) + '\n';
    }

    for (const row of rows) {
      csv +=
        cols
          .map((col) => {
            const value = getNestedValue(row, col.dataIndex || col.key);
            return `"${String(value ?? '').replace(/"/g, '""')}"`;
          })
          .join(separator) + '\n';
    }

    downloadFile(csv, { filename, type: 'text/csv;charset=utf-8;' });
  }

  function exportToJSON(filename = 'data.json') {
    const json = JSON.stringify(filteredData.get(), null, 2);
    downloadFile(json, { filename, type: 'application/json' });
  }
  return { exportCsv, exportToCSV, exportToJSON };
}
