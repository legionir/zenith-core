import { ZenBaseElement } from './base-element';

export type ZenPivotAggregator = 'sum' | 'avg' | 'count' | 'min' | 'max';

export interface ZenPivotConfig {
  readonly rowField: string;
  readonly colField: string;
  readonly valueField: string;
  readonly aggregator?: ZenPivotAggregator;
}

/**
 * <zen-pivot-table> - Interactive pivot aggregation table supporting
 * sum, avg, count, min, and max with tabular numerals.
 */
export class ZenPivotTable extends ZenBaseElement {
  private _data: Record<string, unknown>[] = [];
  private _config: ZenPivotConfig = { rowField: '', colField: '', valueField: '', aggregator: 'sum' };
  private _agg: ZenPivotAggregator = 'sum';

  get data(): Record<string, unknown>[] {
    return this._data;
  }

  set data(rows: Record<string, unknown>[]) {
    this._data = Array.isArray(rows) ? rows : [];
    this.render();
  }

  get config(): ZenPivotConfig {
    return this._config;
  }

  set config(cfg: ZenPivotConfig) {
    this._config = cfg;
    this._agg = cfg.aggregator ?? 'sum';
    this.render();
  }

  connectedCallback(): void {
    if (typeof document === 'undefined') return;
    this.render();
  }

  private aggregate(nums: number[]): number {
    if (nums.length === 0) return 0;
    if (this._agg === 'count') return nums.length;
    if (this._agg === 'min') return Math.min(...nums);
    if (this._agg === 'max') return Math.max(...nums);
    const sum = nums.reduce((a, b) => a + b, 0);
    return this._agg === 'avg' ? sum / nums.length : sum;
  }

  private render(): void {
    if (typeof document === 'undefined') return;
    this.style.display = 'block';

    const { rowField, colField, valueField } = this._config;
    const shell = document.createElement('div');
    shell.style.cssText = [
      'border:1px solid var(--zen-border, #cbd5e1)',
      'border-radius:12px',
      'overflow:hidden',
      'background:var(--zen-surface, #ffffff)',
      'color:var(--zen-text, #0f172a)',
    ].join(';');

    const toolbar = document.createElement('div');
    toolbar.style.cssText =
      'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;border-bottom:1px solid var(--zen-border, #cbd5e1);font-size:12px;';
    const label = document.createElement('span');
    label.textContent = `تجمیع بر اساس ${valueField || 'مقدار'}`;
    label.style.fontWeight = '600';

    const aggGroup = document.createElement('div');
    aggGroup.style.cssText = 'display:flex;gap:4px;';
    const aggs: ZenPivotAggregator[] = ['sum', 'avg', 'count', 'min', 'max'];
    for (const a of aggs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = a;
      btn.style.cssText = [
        'padding:4px 8px',
        'border:1px solid var(--zen-border, #cbd5e1)',
        'border-radius:6px',
        'font-family:monospace',
        'font-size:11px',
        'cursor:pointer',
        'color:inherit',
        `background:${this._agg === a ? 'rgba(99,102,241,0.16)' : 'transparent'}`,
      ].join(';');
      btn.addEventListener('click', () => {
        this._agg = a;
        this.render();
      });
      aggGroup.appendChild(btn);
    }
    toolbar.append(label, aggGroup);
    shell.appendChild(toolbar);

    if (!rowField || !colField || !valueField || this._data.length === 0) {
      const empty = document.createElement('div');
      empty.textContent = 'داده‌ای برای جدول محوری تنظیم نشده است.';
      empty.style.cssText = 'padding:20px;text-align:center;font-size:13px;opacity:0.65;';
      shell.appendChild(empty);
      this.replaceChildren(shell);
      return;
    }

    const rows = Array.from(new Set(this._data.map((d) => String(d[rowField] ?? '—'))));
    const cols = Array.from(new Set(this._data.map((d) => String(d[colField] ?? '—'))));

    const bucket = new Map<string, number[]>();
    for (const item of this._data) {
      const r = String(item[rowField] ?? '—');
      const c = String(item[colField] ?? '—');
      const v = Number(item[valueField]);
      if (Number.isNaN(v)) continue;
      const key = `${r}\u0000${c}`;
      const list = bucket.get(key) || [];
      list.push(v);
      bucket.set(key, list);
    }

    const scroller = document.createElement('div');
    scroller.style.cssText = 'overflow-x:auto;';

    const table = document.createElement('table');
    table.style.cssText = 'width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums;';

    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    const corner = document.createElement('th');
    corner.textContent = `${rowField} \\ ${colField}`;
    corner.style.cssText =
      'text-align:start;padding:10px 12px;border-bottom:1px solid var(--zen-border, #cbd5e1);font-weight:600;';
    hr.appendChild(corner);
    for (const c of cols) {
      const th = document.createElement('th');
      th.textContent = c;
      th.style.cssText =
        'text-align:end;padding:10px 12px;border-bottom:1px solid var(--zen-border, #cbd5e1);font-weight:600;';
      hr.appendChild(th);
    }
    const totalTh = document.createElement('th');
    totalTh.textContent = 'جمع کل';
    totalTh.style.cssText =
      'text-align:end;padding:10px 12px;border-bottom:1px solid var(--zen-border, #cbd5e1);font-weight:700;';
    hr.appendChild(totalTh);
    thead.appendChild(hr);

    const tbody = document.createElement('tbody');
    for (const r of rows) {
      const tr = document.createElement('tr');
      const rCell = document.createElement('th');
      rCell.textContent = r;
      rCell.style.cssText =
        'text-align:start;padding:9px 12px;border-bottom:1px solid rgba(148,163,184,0.2);font-weight:500;';
      tr.appendChild(rCell);

      const rowNums: number[] = [];
      for (const c of cols) {
        const nums = bucket.get(`${r}\u0000${c}`) || [];
        rowNums.push(...nums);
        const td = document.createElement('td');
        td.dir = 'ltr';
        td.textContent = nums.length > 0 ? this.aggregate(nums).toLocaleString('en-US', { maximumFractionDigits: 2 }) : '—';
        td.style.cssText = 'text-align:end;padding:9px 12px;border-bottom:1px solid rgba(148,163,184,0.2);';
        tr.appendChild(td);
      }

      const tCell = document.createElement('td');
      tCell.dir = 'ltr';
      tCell.textContent = rowNums.length > 0 ? this.aggregate(rowNums).toLocaleString('en-US', { maximumFractionDigits: 2 }) : '—';
      tCell.style.cssText =
        'text-align:end;padding:9px 12px;border-bottom:1px solid rgba(148,163,184,0.2);font-weight:600;';
      tr.appendChild(tCell);
      tbody.appendChild(tr);
    }

    table.append(thead, tbody);
    scroller.appendChild(table);
    shell.appendChild(scroller);
    this.replaceChildren(shell);
  }
}
