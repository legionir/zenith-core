import { ZenBaseElement, escapeHtml } from './base-element';
export class ZenDatePicker extends ZenBaseElement {
  private inputEl: HTMLInputElement | null = null;
  private dropdownEl: HTMLDivElement | null = null;
  private errorEl: HTMLDivElement | null = null;
  private calendarGridEl: HTMLDivElement | null = null;
  private currentMonthLabelEl: HTMLSpanElement | null = null;

  private currentDate = new Date();
  private selectedDateStr = '';
  private _isOpen = false;

  static get observedAttributes() {
    return ['value', 'disabled', 'error', 'placeholder', 'label'];
  }

  connectedCallback() {
    this.render();
    document.addEventListener('click', this.handleOutsideClick);
  }

  disconnectedCallback() {
    document.removeEventListener('click', this.handleOutsideClick);
  }

  get value(): string {
    return this.selectedDateStr;
  }

  set value(val: string) {
    this.selectedDateStr = val || '';
    this.setAttribute('value', this.selectedDateStr);
    if (this.inputEl) {
      this.inputEl.value = this.getFormattedDisplayDate();
    }
    this.renderCalendar();
  }

  get name(): string {
    return this.getAttribute('name') || '';
  }

  set name(val: string) {
    this.setAttribute('name', val);
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (name === 'value') {
      if (newValue !== this.selectedDateStr) {
        this.selectedDateStr = newValue || '';
        if (this.inputEl) {
          this.inputEl.value = this.getFormattedDisplayDate();
        }
        if (newValue) {
          const parsed = new Date(newValue);
          if (!isNaN(parsed.getTime())) {
            this.currentDate = parsed;
          }
        }
        this.renderCalendar();
      }
    }
    if (name === 'disabled') {
      if (this.inputEl) {
        if (newValue !== null) {
          this.inputEl.setAttribute('disabled', 'true');
          this.inputEl.classList.add('opacity-40', 'cursor-not-allowed');
        } else {
          this.inputEl.removeAttribute('disabled');
          this.inputEl.classList.remove('opacity-40', 'cursor-not-allowed');
        }
      }
    }
    if (name === 'error') {
      this.updateErrorState(newValue);
    }
    if (name === 'placeholder' || name === 'label') {
      this.render();
    }
  }

  private handleOutsideClick = (e: MouseEvent) => {
    if (!this.contains(e.target as Node) && this._isOpen) {
      this.closeCalendar();
    }
  };

  private toggleCalendar() {
    if (this.hasAttribute('disabled')) return;
    if (this._isOpen) {
      this.closeCalendar();
    } else {
      this.openCalendar();
    }
  }

  private openCalendar() {
    if (!this.dropdownEl) return;
    this._isOpen = true;
    this.dropdownEl.classList.remove('hidden', 'opacity-0', 'scale-95');
    this.dropdownEl.classList.add('opacity-100', 'scale-100');
    this.renderCalendar();
  }

  private closeCalendar() {
    if (!this.dropdownEl) return;
    this._isOpen = false;
    this.dropdownEl.classList.add('hidden', 'opacity-0', 'scale-95');
    this.dropdownEl.classList.remove('opacity-100', 'scale-100');
  }

  private getFormattedDisplayDate(): string {
    if (!this.selectedDateStr) return '';
    const date = new Date(this.selectedDateStr);
    if (isNaN(date.getTime())) return this.selectedDateStr;
    
    // Format elegantly (using standard locale for simple presentation, but stylized)
    return date.toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  private renderCalendar() {
    if (!this.calendarGridEl || !this.currentMonthLabelEl) return;

    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();

    // Month name display in Persian as requested by RTL flow
    const monthNames = [
      'ژانویه (Jan)', 'فوریه (Feb)', 'مارس (Mar)', 'آوریل (Apr)', 'مه (May)', 'ژوئن (Jun)',
      'ژوئیه (Jul)', 'اوت (Aug)', 'سپتامبر (Sep)', 'اکتبر (Oct)', 'نوامبر (Nov)', 'دسامبر (Dec)'
    ];

    this.currentMonthLabelEl.textContent = `${monthNames[month]} ${year}`;

    // Clear grid
    this.calendarGridEl.innerHTML = '';

    // First day of physical month
    const firstDayIndex = new Date(year, month, 1).getDay();
    // Days in current month
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // Days in previous month
    const prevDaysInMonth = new Date(year, month, 0).getDate();

    // Weekday headers (Persian order: Sat to Fri or Sun to Sat)
    // We'll use standard Gregorian Sunday to Saturday layout but styled
    const weekdays = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
    let gridHTML = weekdays.map(day => `
      <div class="text-center text-[10px] font-semibold text-slate-500 py-1 select-none">${day}</div>
    `).join('');

    // Previous month filler days
    // Shift Sunday=0 based layout. Note that we display Sunday to Saturday index format
    const fillIndex = firstDayIndex;
    for (let i = fillIndex - 1; i >= 0; i--) {
      const prevDayNum = prevDaysInMonth - i;
      gridHTML += `
        <div class="text-center text-xs text-slate-600/40 py-1.5 select-none pointer-events-none">${prevDayNum}</div>
      `;
    }

    // Active month days
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
      const itemDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isSelected = itemDateStr === this.selectedDateStr;
      const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;

      gridHTML += `
        <button 
          type="button" 
          data-date="${itemDateStr}"
          class="w-8 h-8 flex items-center justify-center text-xs rounded-full transition-all cursor-pointer hover:bg-[#27272A]/80 select-none outline-none
            ${isSelected ? 'bg-indigo-600 text-white font-bold hover:bg-indigo-500 ring-2 ring-indigo-500/20' : ''}
            ${isToday && !isSelected ? 'border border-indigo-500/50 text-indigo-400 font-semibold' : 'text-slate-300'}
          "
        >
          ${day}
        </button>
      `;
    }

    this.calendarGridEl.innerHTML = gridHTML;

    // Attach click events to day items
    this.calendarGridEl.querySelectorAll('[data-date]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const dateStr = btn.getAttribute('data-date') || '';
        this.selectDate(dateStr);
      });
    });
  }

  private selectDate(dateStr: string) {
    this.value = dateStr;
    this.closeCalendar();
    this.dispatchEvent(new CustomEvent('change', {
      bubbles: true,
      composed: true,
      detail: { value: dateStr }
    }));
  }

  private changeMonth(offset: number) {
    this.currentDate.setMonth(this.currentDate.getMonth() + offset);
    this.renderCalendar();
  }

  private render() {
    const label = this.getAttribute('label') || 'انتخاب تاریخ';
    const placeholder = this.getAttribute('placeholder') || 'انتخاب کنید...';
    const required = this.hasAttribute('required');
    const disabled = this.hasAttribute('disabled');
    const errorMsg = this.getAttribute('error') || '';

    this.innerHTML = `
      <div class="flex flex-col gap-1.5 w-full text-right relative" dir="rtl">
        ${label ? `
          <label class="text-xs font-semibold text-slate-400 select-none flex items-center gap-1">
            <span>${escapeHtml(label)}</span>
            ${required ? '<span class="text-rose-500 font-bold">*</span>' : ''}
          </label>
        ` : ''}
        
        <div class="relative">
          <input 
            type="text"
            readonly
            placeholder="${escapeHtml(placeholder)}"
            value="${escapeHtml(this.getFormattedDisplayDate())}"
            ${disabled ? 'disabled' : ''}
            class="zen-date-input w-full border border-[#27272A] bg-[#09090B] rounded-lg pl-10 pr-4 py-2.5 outline-none text-slate-200 placeholder:text-slate-600 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all text-sm leading-none cursor-pointer ${disabled ? 'opacity-40 cursor-not-allowed' : ''}"
          />
          <div class="absolute left-3 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-slate-500 select-none">
            <span class="material-icons text-sm">calendar_month</span>
          </div>

          <!-- Calendar Popover Menu -->
          <div class="zen-date-dropdown hidden absolute z-50 left-0 right-0 mt-1 border border-[#27272A] bg-[#121214] rounded-lg shadow-xl origin-top transition-all duration-150 p-3 scale-95 opacity-0 w-[270px]">
            <!-- Navigation Header -->
            <div class="flex items-center justify-between mb-3 border-b border-[#27272A] pb-2">
              <button type="button" class="zen-calendar-prev flex items-center justify-center w-6 h-6 rounded border border-[#27272A] hover:bg-[#27272A]/50 text-slate-400 hover:text-slate-200 cursor-pointer select-none transition-colors" aria-label="ماه قبل">
                <span class="material-icons text-xs">chevron_right</span>
              </button>
              <span class="zen-calendar-month-label text-[11px] font-bold text-slate-300 font-mono">
                <!-- Set dynamically -->
              </span>
              <button type="button" class="zen-calendar-next flex items-center justify-center w-6 h-6 rounded border border-[#27272A] hover:bg-[#27272A]/50 text-slate-400 hover:text-slate-200 cursor-pointer select-none transition-colors" aria-label="ماه بعد">
                <span class="material-icons text-xs">chevron_left</span>
              </button>
            </div>

            <!-- Calendar Days Area -->
            <div class="zen-calendar-grid grid grid-cols-7 gap-y-1 gap-x-1 justify-items-center">
              <!-- Rendered dynamically -->
            </div>
          </div>
        </div>
        
        <div class="zen-date-error-msg text-[10px] text-rose-500 font-medium min-h-[0px] transition-all overflow-hidden opacity-0 pointer-events-none mt-0.5">
          ${escapeHtml(errorMsg)}
        </div>
      </div>
    `;

    this.inputEl = this.querySelector('.zen-date-input');
    this.dropdownEl = this.querySelector('.zen-date-dropdown');
    this.calendarGridEl = this.querySelector('.zen-calendar-grid');
    this.currentMonthLabelEl = this.querySelector('.zen-calendar-month-label');
    this.errorEl = this.querySelector('.zen-date-error-msg');

    this.inputEl?.addEventListener('click', () => {
      this.toggleCalendar();
    });

    const prevBtn = this.querySelector('.zen-calendar-prev');
    const nextBtn = this.querySelector('.zen-calendar-next');

    prevBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.changeMonth(-1);
    });

    nextBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.changeMonth(1);
    });

    if (errorMsg) {
      this.updateErrorState(errorMsg);
    }
  }

  public validate(): boolean {
    const required = this.hasAttribute('required');
    if (required && !this.selectedDateStr) {
      this.setAttribute('error', 'انتخاب تاریخ الزامی است.');
      return false;
    }

    this.removeAttribute('error');
    return true;
  }

  public reset() {
    this.value = '';
    this.removeAttribute('error');
    if (this.inputEl) {
      this.inputEl.value = '';
    }
  }

  private updateErrorState(errorMessage: string) {
    if (!this.inputEl || !this.errorEl) return;

    if (errorMessage) {
      this.errorEl.textContent = errorMessage;
      this.errorEl.classList.remove('opacity-0', 'pointer-events-none');
      this.errorEl.classList.add('opacity-100');
      this.inputEl.classList.remove('border-[#27272A]', 'focus:border-indigo-500/50');
      this.inputEl.classList.add('border-rose-500/80', 'focus:border-rose-500');
    } else {
      this.errorEl.textContent = '';
      this.errorEl.classList.remove('opacity-100');
      this.errorEl.classList.add('opacity-0', 'pointer-events-none');
      this.inputEl.classList.remove('border-rose-500/80', 'focus:border-rose-500');
      this.inputEl.classList.add('border-[#27272A]', 'focus:border-indigo-500/50');
    }
  }
}
