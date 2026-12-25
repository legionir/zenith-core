import { ZenBaseElement } from './base-element';

export interface ZenGanttTask {
  readonly id: string;
  readonly label: string;
  readonly startDay: number;
  readonly duration: number;
  readonly progress?: number;
  readonly color?: string;
  readonly milestone?: boolean;
}

/**
 * <zen-gantt> - Interactive timeline chart with tasks, progress bars,
 * milestones, zoom scale, and click selection events.
 */
export class ZenGantt extends ZenBaseElement {
  static observedAttributes = ['scale'];

  private _tasks: ZenGanttTask[] = [];
  private _scale = 28; // px per day
  private selectedId: string | null = null;

  get tasks(): ZenGanttTask[] {
    return this._tasks;
  }

  set tasks(value: ZenGanttTask[]) {
    this._tasks = Array.isArray(value) ? value : [];
    this.render();
  }

  connectedCallback(): void {
    if (typeof document === 'undefined') return;
    const attrScale = Number(this.getAttribute('scale'));
    if (!Number.isNaN(attrScale) && attrScale >= 12) this._scale = attrScale;
    this.render();
  }

  attributeChangedCallback(name: string, _old: string | null, next: string | null): void {
    if (name === 'scale' && next) {
      const parsed = Number(next);
      if (!Number.isNaN(parsed) && parsed >= 12) {
        this._scale = parsed;
        this.render();
      }
    }
  }

  private render(): void {
    if (typeof document === 'undefined') return;
    this.style.display = 'block';

    const container = document.createElement('div');
    container.style.cssText = [
      'border:1px solid var(--zen-border, #cbd5e1)',
      'border-radius:12px',
      'overflow:hidden',
      'background:var(--zen-surface, #ffffff)',
      'color:var(--zen-text, #0f172a)',
    ].join(';');

    const totalDays = Math.max(
      14,
      ...this._tasks.map((t) => Math.ceil(t.startDay + Math.max(1, t.duration)))
    );

    const toolbar = document.createElement('div');
    toolbar.style.cssText =
      'display:flex;align-items:center;justify-content:space-between;padding:8px 12px;border-bottom:1px solid var(--zen-border, #cbd5e1);font-size:12px;';
    const title = document.createElement('span');
    title.textContent = `برنامه زمان‌بندی (${totalDays} روز)`;
    title.style.fontWeight = '600';
    const zoomWrap = document.createElement('div');
    zoomWrap.style.cssText = 'display:flex;gap:4px;';
    const zoomOut = document.createElement('button');
    zoomOut.type = 'button';
    zoomOut.textContent = '−';
    zoomOut.setAttribute('aria-label', 'کوچک‌نمایی');
    zoomOut.style.cssText =
      'width:28px;height:28px;border:1px solid var(--zen-border, #cbd5e1);border-radius:6px;background:transparent;color:inherit;cursor:pointer;';
    zoomOut.addEventListener('click', () => {
      this._scale = Math.max(14, this._scale - 8);
      this.render();
    });
    const zoomIn = document.createElement('button');
    zoomIn.type = 'button';
    zoomIn.textContent = '+';
    zoomIn.setAttribute('aria-label', 'بزرگ‌نمایی');
    zoomIn.style.cssText = zoomOut.style.cssText;
    zoomIn.addEventListener('click', () => {
      this._scale = Math.min(56, this._scale + 8);
      this.render();
    });
    zoomWrap.append(zoomOut, zoomIn);
    toolbar.append(title, zoomWrap);

    const scroller = document.createElement('div');
    scroller.style.cssText = 'overflow-x:auto;width:100%;';

    const timelineWidth = totalDays * this._scale;
    const grid = document.createElement('div');
    grid.style.cssText = `min-width:${timelineWidth + 180}px;`;

    // Header row
    const header = document.createElement('div');
    header.style.cssText =
      'display:grid;grid-template-columns:180px 1fr;border-bottom:1px solid var(--zen-border, #cbd5e1);font-size:11px;opacity:0.75;';
    const hLabel = document.createElement('div');
    hLabel.textContent = 'فعالیت';
    hLabel.style.cssText = 'padding:8px 12px;font-weight:600;border-inline-end:1px solid var(--zen-border, #cbd5e1);';
    const hDays = document.createElement('div');
    hDays.style.cssText = `display:grid;grid-template-columns:repeat(${totalDays}, ${this._scale}px);`;
    for (let d = 1; d <= totalDays; d++) {
      const cell = document.createElement('div');
      cell.textContent = String(d);
      cell.style.cssText =
        'text-align:center;padding:8px 0;font-variant-numeric:tabular-nums;border-inline-end:1px solid rgba(148,163,184,0.2);';
      hDays.appendChild(cell);
    }
    header.append(hLabel, hDays);
    grid.appendChild(header);

    if (this._tasks.length === 0) {
      const empty = document.createElement('div');
      empty.textContent = 'هیچ فعالیتی ثبت نشده است.';
      empty.style.cssText = 'padding:24px;text-align:center;font-size:13px;opacity:0.65;';
      grid.appendChild(empty);
    }

    for (const task of this._tasks) {
      const row = document.createElement('div');
      const isSelected = task.id === this.selectedId;
      row.style.cssText = [
        'display:grid',
        'grid-template-columns:180px 1fr',
        'align-items:center',
        'border-bottom:1px solid rgba(148,163,184,0.2)',
        `background:${isSelected ? 'rgba(99,102,241,0.08)' : 'transparent'}`,
      ].join(';');

      const nameCell = document.createElement('button');
      nameCell.type = 'button';
      nameCell.textContent = task.label;
      nameCell.style.cssText =
        'text-align:start;padding:10px 12px;border:none;border-inline-end:1px solid var(--zen-border, #cbd5e1);background:transparent;color:inherit;font-size:13px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
      nameCell.addEventListener('click', () => this.selectTask(task));

      const track = document.createElement('div');
      track.style.cssText = `position:relative;height:36px;width:${timelineWidth}px;`;

      const leftPx = Math.max(0, task.startDay) * this._scale;
      const barColor = task.color || '#6366f1';

      if (task.milestone) {
        const diamond = document.createElement('button');
        diamond.type = 'button';
        diamond.title = `${task.label} (نقطه عطف)`;
        diamond.setAttribute('aria-label', `${task.label} نقطه عطف`);
        diamond.style.cssText = [
          'position:absolute',
          `inset-inline-start:${leftPx + this._scale / 2 - 8}px`,
          'top:10px',
          'width:16px',
          'height:16px',
          'border:none',
          'transform:rotate(45deg)',
          `background:${barColor}`,
          'cursor:pointer',
        ].join(';');
        diamond.addEventListener('click', () => this.selectTask(task));
        track.appendChild(diamond);
      } else {
        const widthPx = Math.max(this._scale * 0.6, task.duration * this._scale);
        const pct = Math.min(100, Math.max(0, task.progress ?? 0));
        const bar = document.createElement('button');
        bar.type = 'button';
        bar.setAttribute('aria-label', `${task.label}، پیشرفت ${pct} درصد`);
        bar.style.cssText = [
          'position:absolute',
          `inset-inline-start:${leftPx}px`,
          'top:7px',
          `width:${widthPx}px`,
          'height:22px',
          'border:none',
          'border-radius:6px',
          'padding:0',
          'overflow:hidden',
          'cursor:pointer',
          `background:${barColor}33`,
        ].join(';');

        const fill = document.createElement('div');
        fill.style.cssText = `height:100%;width:${pct}%;background:${barColor};transition:width 200ms ease;`;
        bar.appendChild(fill);
        bar.addEventListener('click', () => this.selectTask(task));
        track.appendChild(bar);
      }

      row.append(nameCell, track);
      grid.appendChild(row);
    }

    scroller.appendChild(grid);
    container.append(toolbar, scroller);
    this.replaceChildren(container);
  }

  private selectTask(task: ZenGanttTask): void {
    this.selectedId = task.id;
    this.render();
    this.dispatchEvent(new CustomEvent('zen-task-select', { detail: { task }, bubbles: true }));
  }
}
