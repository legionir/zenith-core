import { ZenBaseElement, escapeHtml } from './base-element';
export type ZenDataTableRow = Record<string, unknown>;
export interface ZenDataTableColumn<T extends ZenDataTableRow = ZenDataTableRow> {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
  align?: 'right' | 'left' | 'center';
  render?: (val: unknown, row: T) => string;
}

export class ZenDataTable extends ZenBaseElement {
  static get observedAttributes() {
    return [
      'searchable',
      'sortable',
      'selectable',
      'pagination',
      'page-size',
      'striped',
      'sticky-header'
    ];
  }

  private _columns: ZenDataTableColumn[] = [];
  private _data: ZenDataTableRow[] = [];
  private _selectedRows = new Set<ZenDataTableRow>();
  
  private _searchTerm = '';
  private _sortKey = '';
  private _sortDirection: 'asc' | 'desc' | null = null;
  private _currentPage = 1;
  private _pageSize = 10;

  private _initialized = false;

  get columns(): ZenDataTableColumn[] {
    return this._columns;
  }

  set columns(value: ZenDataTableColumn[]) {
    this._columns = value;
    if (this._initialized) {
      this.render();
    }
  }

  get data(): ZenDataTableRow[] {
    return this._data;
  }

  set data(value: ZenDataTableRow[]) {
    this._data = value || [];
    this._selectedRows.clear();
    this._currentPage = 1;
    if (this._initialized) {
      this.render();
    }
  }

  get selected(): ZenDataTableRow[] {
    return Array.from(this._selectedRows);
  }

  connectedCallback() {
    this._initialized = true;
    this.dir = 'rtl';
    this._pageSize = parseInt(this.getAttribute('page-size') || '10', 10);
    this.render();
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (name === 'page-size') {
      this._pageSize = parseInt(newValue, 10) || 10;
    }
    if (this._initialized) {
      this.render();
    }
  }

  private getFilteredData(): ZenDataTableRow[] {
    let result = [...this._data];

    // 1. Search filter
    if (this.hasAttribute('searchable') && this._searchTerm) {
      const query = this._searchTerm.toLowerCase();
      result = result.filter((row) => {
        return Object.values(row).some((val) => 
          String(val).toLowerCase().includes(query)
        );
      });
    }

    // 2. Sorting
    if (this._sortKey && this._sortDirection) {
      const key = this._sortKey;
      const dir = this._sortDirection === 'asc' ? 1 : -1;
      result.sort((a, b) => {
        const valA = a[key];
        const valB = b[key];
        if (valA == null) return 1;
        if (valB == null) return -1;
        if (typeof valA === 'number' && typeof valB === 'number') {
          return (valA - valB) * dir;
        }
        return String(valA).localeCompare(String(valB), 'fa') * dir;
      });
    }

    return result;
  }

  private handleSort(key: string) {
    if (this._sortKey === key) {
      if (this._sortDirection === 'asc') {
        this._sortDirection = 'desc';
      } else if (this._sortDirection === 'desc') {
        this._sortDirection = null;
        this._sortKey = '';
      }
    } else {
      this._sortKey = key;
      this._sortDirection = 'asc';
    }
    this.render();
  }

  private handleSelectAll(checked: boolean, pageItems: ZenDataTableRow[]) {
    if (checked) {
      pageItems.forEach((item) => this._selectedRows.add(item));
    } else {
      pageItems.forEach((item) => this._selectedRows.delete(item));
    }
    this.dispatchEvent(new CustomEvent('zen-row-select', {
      detail: { selected: this.selected },
      bubbles: true,
      composed: true
    }));
    this.render();
  }

  private handleSelectRow(checked: boolean, row: ZenDataTableRow) {
    if (checked) {
      this._selectedRows.add(row);
    } else {
      this._selectedRows.delete(row);
    }
    this.dispatchEvent(new CustomEvent('zen-row-select', {
      detail: { selected: this.selected },
      bubbles: true,
      composed: true
    }));
    this.render();
  }

  private render() {
    this.className = 'block w-full bg-white dark:bg-[#09090B] border border-slate-200 dark:border-[#27272A] rounded-xl overflow-hidden';
    
    const filtered = this.getFilteredData();
    const totalItems = filtered.length;
    const isPagination = this.hasAttribute('pagination');
    
    // Pagination slicing
    let pageItems = filtered;
    const totalPages = Math.ceil(totalItems / this._pageSize) || 1;
    if (isPagination) {
      if (this._currentPage > totalPages) {
        this._currentPage = totalPages;
      }
      const start = (this._currentPage - 1) * this._pageSize;
      pageItems = filtered.slice(start, start + this._pageSize);
    }

    const hasSearch = this.hasAttribute('searchable');
    const isStriped = this.hasAttribute('striped');
    const isSelectable = this.hasAttribute('selectable');

    let searchHtml = '';
    if (hasSearch) {
      searchHtml = `
        <div class="p-4 border-b border-slate-200 dark:border-[#27272A] flex items-center gap-2">
          <div class="relative flex-1 max-w-sm">
            <span class="material-icons absolute right-3 top-2.5 text-slate-400 dark:text-slate-500 text-sm">search</span>
            <input type="text" aria-label="جستجو در جدول" placeholder="جستجو در جدول..." value="${escapeHtml(this._searchTerm)}" 
              class="search-input w-full pr-9 pl-3 py-1.5 text-sm bg-slate-50 dark:bg-[#18181B] border border-slate-200 dark:border-[#27272A] rounded-lg text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors" />
          </div>
        </div>
      `;
    }

    // Checking if all pageItems are selected
    const allPageSelected = pageItems.length > 0 && pageItems.every((item) => this._selectedRows.has(item));

    let tableHtml = `
      <div class="overflow-x-auto w-full ${this.hasAttribute('sticky-header') ? 'max-h-[500px]' : ''}">
        <table class="w-full text-right border-collapse text-sm text-slate-900 dark:text-slate-100">
          <thead class="bg-slate-50 dark:bg-[#18181B] border-b border-slate-200 dark:border-[#27272A] ${this.hasAttribute('sticky-header') ? 'sticky top-0' : ''}">
            <tr>
    `;

    if (isSelectable) {
      tableHtml += `
        <th class="p-4 w-12 text-center">
          <input type="checkbox" ${allPageSelected ? 'checked' : ''} class="select-all-checkbox rounded border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500 dark:bg-slate-800" />
        </th>
      `;
    }

    this._columns.forEach((col) => {
      const isSortable = this.hasAttribute('sortable') && col.sortable;
      const alignClass = col.align === 'left' ? 'text-left' : col.align === 'center' ? 'text-center' : 'text-right';
      const widthStyle = col.width ? `style="width: ${col.width}"` : '';
      
      let headerContent = escapeHtml(col.label);
      if (isSortable) {
        let sortIcon = 'unfold_more';
        if (this._sortKey === col.key) {
          sortIcon = this._sortDirection === 'asc' ? 'expand_less' : 'expand_more';
        }
        headerContent = `
          <button type="button" data-key="${escapeHtml(col.key)}" class="sort-trigger hover:text-slate-950 dark:hover:text-white inline-flex items-center gap-1 focus:outline-none transition-colors">
            ${escapeHtml(col.label)}
            <span class="material-icons text-xs pointer-events-none" aria-hidden="true">${sortIcon}</span>
          </button>
        `;
      }

      tableHtml += `
        <th class="p-4 font-medium text-slate-500 dark:text-slate-400 ${alignClass}" ${widthStyle}>
          ${headerContent}
        </th>
      `;
    });

    tableHtml += `
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-[#27272A]/50">
    `;

    if (pageItems.length === 0) {
      const colSpan = this._columns.length + (isSelectable ? 1 : 0);
      tableHtml += `
        <tr>
          <td colspan="${colSpan}" class="p-8 text-center text-slate-500 dark:text-slate-400">
            داده‌ای برای نمایش وجود ندارد
          </td>
        </tr>
      `;
    } else {
      pageItems.forEach((row, rowIndex) => {
        const isRowSelected = this._selectedRows.has(row);
        const stripeBg = isStriped && rowIndex % 2 === 1 ? 'bg-slate-50/50 dark:bg-[#18181B]/30' : '';
        const selectBg = isRowSelected ? 'bg-indigo-500/5 dark:bg-indigo-500/5' : '';

        tableHtml += `
          <tr class="hover:bg-slate-50/80 dark:hover:bg-[#18181B]/50 transition-colors ${stripeBg} ${selectBg}">
        `;

        if (isSelectable) {
          tableHtml += `
            <td class="p-4 text-center">
              <input type="checkbox" aria-label="انتخاب ردیف" ${isRowSelected ? 'checked' : ''} data-index="${rowIndex}" class="row-checkbox rounded border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500 dark:bg-slate-800" />
            </td>
          `;
        }

        this._columns.forEach((col) => {
          const alignClass = col.align === 'left' ? 'text-left' : col.align === 'center' ? 'text-center' : 'text-right';
          const cellValue = row[col.key];
          const displayContent = col.render
            ? col.render(cellValue, row)
            : escapeHtml(cellValue != null ? String(cellValue) : '');

          tableHtml += `
            <td class="p-4 ${alignClass}">
              ${displayContent}
            </td>
          `;
        });

        tableHtml += `
          </tr>
        `;
      });
    }

    tableHtml += `
          </tbody>
        </table>
      </div>
    `;

    // Pagination HTML
    let paginationHtml = '';
    if (isPagination && totalItems > 0) {
      paginationHtml = `
        <div class="px-4 py-3 bg-slate-50 dark:bg-[#18181B]/55 border-t border-slate-200 dark:border-[#27272A] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <div>
            نمایش ${(this._currentPage - 1) * this._pageSize + 1} تا ${Math.min(this._currentPage * this._pageSize, totalItems)} از ${totalItems} رکورد
          </div>
          <div class="flex items-center gap-1">
            <button class="prev-page p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent transition-colors focus:outline-none" ${this._currentPage === 1 ? 'disabled' : ''}>
              <span class="material-icons text-sm pointer-events-none">chevron_right</span>
            </button>
            <span class="px-2 font-medium text-slate-700 dark:text-slate-300">صفحه ${this._currentPage} از ${totalPages}</span>
            <button class="next-page p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent transition-colors focus:outline-none" ${this._currentPage === totalPages ? 'disabled' : ''}>
              <span class="material-icons text-sm pointer-events-none">chevron_left</span>
            </button>
          </div>
        </div>
      `;
    }

    this.innerHTML = `${searchHtml}${tableHtml}${paginationHtml}`;

    // Add Events / Listeners
    if (hasSearch) {
      const input = this.querySelector('.search-input') as HTMLInputElement;
      if (input) {
        input.addEventListener('input', (e) => {
          this._searchTerm = (e.target as HTMLInputElement).value;
          this._currentPage = 1;
          this.render();
          const newInput = this.querySelector('.search-input') as HTMLInputElement;
          if (newInput) {
            newInput.focus();
            newInput.setSelectionRange(this._searchTerm.length, this._searchTerm.length);
          }
        });
      }
    }

    this.querySelectorAll('.sort-trigger').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const key = (e.currentTarget as HTMLElement).getAttribute('data-key') || '';
        this.handleSort(key);
      });
    });

    if (isSelectable) {
      const selectAllCheck = this.querySelector('.select-all-checkbox') as HTMLInputElement;
      if (selectAllCheck) {
        selectAllCheck.addEventListener('change', (e) => {
          this.handleSelectAll((e.target as HTMLInputElement).checked, pageItems);
        });
      }

      this.querySelectorAll('.row-checkbox').forEach((check) => {
        check.addEventListener('change', (e) => {
          const index = parseInt((e.target as HTMLElement).getAttribute('data-index') || '0', 10);
          this.handleSelectRow((e.target as HTMLInputElement).checked, pageItems[index]);
        });
      });
    }

    if (isPagination) {
      const prevBtn = this.querySelector('.prev-page');
      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          if (this._currentPage > 1) {
            this._currentPage--;
            this.render();
          }
        });
      }

      const nextBtn = this.querySelector('.next-page');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          if (this._currentPage < totalPages) {
            this._currentPage++;
            this.render();
          }
        });
      }
    }
  }
}
