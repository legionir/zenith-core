import { ZenBaseElement } from './base-element';
import { JalaliDate, ZenNumberFormat } from '../i18n';

export interface ZenCalendarEvent {
  readonly id: string;
  readonly date: string; // YYYY-MM-DD (Gregorian)
  readonly title: string;
  readonly color?: string;
}

const JALALI_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
];
const GREGORIAN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAYS_FA = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
const WEEKDAYS_EN = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * <zen-calendar> - Month/week/day calendar with Jalali/Gregorian toggle
 * powered by JalaliDate, event markers, and date selection events.
 */
export class ZenCalendar extends ZenBaseElement {
  static observedAttributes = ['mode', 'view'];

  private _events: ZenCalendarEvent[] = [];
  private _mode: 'jalali' | 'gregorian' = 'jalali';
  private _view: 'month' | 'week' | 'day' = 'month';
  private cursor: Date = new Date();
  private selectedIso: string = toIsoDate(new Date());

  get events(): ZenCalendarEvent[] {
    return this._events;
  }

  set events(value: ZenCalendarEvent[]) {
    this._events = Array.isArray(value) ? value : [];
    this.render();
  }

  connectedCallback(): void {
    if (typeof document === 'undefined') return;
    const m = this.getAttribute('mode');
    if (m === 'gregorian' || m === 'jalali') this._mode = m;
    const v = this.getAttribute('view');
    if (v === 'month' || v === 'week' || v === 'day') this._view = v;
    this.render();
  }

  attributeChangedCallback(name: string, _old: string | null, next: string | null): void {
    if (name === 'mode' && (next === 'jalali' || next === 'gregorian')) {
      this._mode = next;
      this.render();
    }
    if (name === 'view' && (next === 'month' || next === 'week' || next === 'day')) {
      this._view = next;
      this.render();
    }
  }

  private shift(delta: number): void {
    const next = new Date(this.cursor.getTime());
    if (this._view === 'day') {
      next.setDate(next.getDate() + delta);
    } else if (this._view === 'week') {
      next.setDate(next.getDate() + delta * 7);
    } else if (this._mode === 'jalali') {
      const j = JalaliDate.fromGregorian(next).add(delta, 'month');
      this.cursor = j.toGregorian();
      this.render();
      return;
    } else {
      next.setMonth(next.getMonth() + delta);
    }
    this.cursor = next;
    this.render();
  }

  private render(): void {
    if (typeof document === 'undefined') return;
    this.style.display = 'block';

    const shell = document.createElement('div');
    shell.style.cssText = [
      'border:1px solid var(--zen-border, #cbd5e1)',
      'border-radius:12px',
      'overflow:hidden',
      'background:var(--zen-surface, #ffffff)',
      'color:var(--zen-text, #0f172a)',
    ].join(';');

    // Header controls
    const head = document.createElement('div');
    head.style.cssText =
      'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-bottom:1px solid var(--zen-border, #cbd5e1);';

    const nav = document.createElement('div');
    nav.style.cssText = 'display:flex;align-items:center;gap:6px;';
    const mkBtn = (text: string, label: string, onClick: () => void) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      b.setAttribute('aria-label', label);
      b.style.cssText =
        'min-width:32px;height:32px;padding:0 8px;border:1px solid var(--zen-border, #cbd5e1);border-radius:8px;background:transparent;color:inherit;font-size:12px;cursor:pointer;';
      b.addEventListener('click', onClick);
      return b;
    };

    const heading = document.createElement('span');
    heading.style.cssText = 'font-size:14px;font-weight:600;min-width:120px;text-align:center;';
    if (this._mode === 'jalali') {
      const j = JalaliDate.fromGregorian(this.cursor);
      heading.textContent = `${JALALI_MONTHS[j.month - 1]} ${ZenNumberFormat.toFarsiDigits(String(j.year))}`;
    } else {
      heading.textContent = `${GREGORIAN_MONTHS[this.cursor.getMonth()]} ${this.cursor.getFullYear()}`;
    }

    nav.append(
      mkBtn('‹', 'دوره قبل', () => this.shift(-1)),
      heading,
      mkBtn('›', 'دوره بعد', () => this.shift(1))
    );

    const toggles = document.createElement('div');
    toggles.style.cssText = 'display:flex;align-items:center;gap:4px;';
    toggles.append(
      mkBtn(this._mode === 'jalali' ? 'شمسی' : 'میلادی', 'تغییر نوع تقویم', () => {
        this._mode = this._mode === 'jalali' ? 'gregorian' : 'jalali';
        this.render();
      })
    );
    const viewLabels: { id: 'month' | 'week' | 'day'; label: string }[] = [
      { id: 'month', label: 'ماه' },
      { id: 'week', label: 'هفته' },
      { id: 'day', label: 'روز' },
    ];
    for (const vl of viewLabels) {
      const b = mkBtn(vl.label, `نمای ${vl.label}`, () => {
        this._view = vl.id;
        this.render();
      });
      if (this._view === vl.id) {
        b.style.background = 'rgba(99,102,241,0.16)';
        b.style.fontWeight = '600';
      }
      toggles.appendChild(b);
    }

    head.append(nav, toggles);
    shell.appendChild(head);

    if (this._view === 'day') {
      const dayBox = document.createElement('div');
      dayBox.style.cssText = 'padding:14px;display:flex;flex-direction:column;gap:8px;';
      const iso = toIsoDate(this.cursor);
      const dayTitle = document.createElement('div');
      dayTitle.style.cssText = 'font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;';
      dayTitle.textContent =
        this._mode === 'jalali' ? JalaliDate.fromGregorian(this.cursor).format('jYYYY/jMM/jDD') : iso;
      dayBox.appendChild(dayTitle);
      const list = this._events.filter((ev) => ev.date === iso);
      if (list.length === 0) {
        const empty = document.createElement('div');
        empty.textContent = 'رویدادی برای این روز ثبت نشده است.';
        empty.style.cssText = 'font-size:13px;opacity:0.65;';
        dayBox.appendChild(empty);
      } else {
        for (const ev of list) {
          const item = document.createElement('div');
          item.textContent = ev.title;
          item.style.cssText = `padding:8px 10px;border-radius:8px;font-size:13px;border-inline-start:3px solid ${ev.color || '#6366f1'};background:rgba(99,102,241,0.08);`;
          dayBox.appendChild(item);
        }
      }
      shell.appendChild(dayBox);
      this.replaceChildren(shell);
      return;
    }

    const body = document.createElement('div');
    body.style.cssText = 'display:grid;grid-template-columns:repeat(7, 1fr);';
    const weekdays = this._mode === 'jalali' ? WEEKDAYS_FA : WEEKDAYS_EN;
    for (const wd of weekdays) {
      const cell = document.createElement('div');
      cell.textContent = wd;
      cell.style.cssText =
        'text-align:center;padding:8px 0;font-size:11px;font-weight:600;opacity:0.65;border-bottom:1px solid rgba(148,163,184,0.2);';
      body.appendChild(cell);
    }

    const days = this._view === 'week' ? this.buildWeekDays() : this.buildMonthDays();
    const todayIso = toIsoDate(new Date());

    for (const item of days) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const iso = toIsoDate(item.date);
      const isSelected = iso === this.selectedIso;
      const isToday = iso === todayIso;
      btn.style.cssText = [
        'min-height:48px',
        'padding:6px 4px',
        'border:none',
        'border-bottom:1px solid rgba(148,163,184,0.16)',
        'border-inline-end:1px solid rgba(148,163,184,0.16)',
        'display:flex',
        'flex-direction:column',
        'align-items:center',
        'gap:4px',
        'cursor:pointer',
        `opacity:${item.inMonth ? '1' : '0.4'}`,
        `background:${isSelected ? 'rgba(99,102,241,0.14)' : 'transparent'}`,
        'color:inherit',
        'font-variant-numeric:tabular-nums',
      ].join(';');

      const num = document.createElement('span');
      num.textContent =
        this._mode === 'jalali'
          ? ZenNumberFormat.toFarsiDigits(String(JalaliDate.fromGregorian(item.date).day))
          : String(item.date.getDate());
      num.style.cssText = `font-size:13px;font-weight:${isToday || isSelected ? '700' : '400'};`;
      btn.appendChild(num);

      const evs = this._events.filter((e) => e.date === iso);
      if (evs.length > 0) {
        const dots = document.createElement('div');
        dots.style.cssText = 'display:flex;gap:3px;';
        evs.slice(0, 3).forEach((ev) => {
          const dot = document.createElement('span');
          dot.style.cssText = `width:5px;height:5px;border-radius:999px;background:${ev.color || '#6366f1'};`;
          dots.appendChild(dot);
        });
        btn.appendChild(dots);
      }

      btn.addEventListener('click', () => {
        this.selectedIso = iso;
        this.cursor = item.date;
        this.render();
        this.dispatchEvent(
          new CustomEvent('zen-date-select', {
            detail: { date: iso, events: evs },
            bubbles: true,
          })
        );
      });

      body.appendChild(btn);
    }

    shell.appendChild(body);
    this.replaceChildren(shell);
  }

  private buildWeekDays(): { date: Date; inMonth: boolean }[] {
    const start = new Date(this.cursor.getTime());
    const offset = this._mode === 'jalali' ? (start.getDay() + 1) % 7 : start.getDay();
    start.setDate(start.getDate() - offset);
    const out: { date: Date; inMonth: boolean }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start.getTime());
      d.setDate(start.getDate() + i);
      out.push({ date: d, inMonth: true });
    }
    return out;
  }

  private buildMonthDays(): { date: Date; inMonth: boolean }[] {
    const out: { date: Date; inMonth: boolean }[] = [];
    if (this._mode === 'jalali') {
      const cur = JalaliDate.fromGregorian(this.cursor);
      const first = new JalaliDate(cur.year, cur.month, 1).toGregorian();
      const startOffset = (first.getDay() + 1) % 7;
      for (let i = -startOffset; i < 42 - startOffset; i++) {
        const d = new Date(first.getTime());
        d.setDate(first.getDate() + i);
        const jd = JalaliDate.fromGregorian(d);
        out.push({ date: d, inMonth: jd.month === cur.month && jd.year === cur.year });
      }
      return out;
    }

    const first = new Date(this.cursor.getFullYear(), this.cursor.getMonth(), 1);
    const startOffset = first.getDay();
    for (let i = -startOffset; i < 42 - startOffset; i++) {
      const d = new Date(first.getTime());
      d.setDate(first.getDate() + i);
      out.push({ date: d, inMonth: d.getMonth() === this.cursor.getMonth() });
    }
    return out;
  }
}
