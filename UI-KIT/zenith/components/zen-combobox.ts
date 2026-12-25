import { ZenBaseElement, escapeHtml } from './base-element';
export interface ZenComboboxOption {
  value: string;
  label: string;
  description?: string;
}

export class ZenCombobox extends ZenBaseElement {
  private inputEl: HTMLInputElement | null = null;
  private dropdownEl: HTMLDivElement | null = null;
  private optionsListEl: HTMLDivElement | null = null;
  private errorEl: HTMLDivElement | null = null;

  private _options: ZenComboboxOption[] = [];
  private _selectedValue = '';
  private _isOpen = false;
  private _searchTerm = '';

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

  get options(): ZenComboboxOption[] {
    return this._options;
  }

  set options(opts: ZenComboboxOption[]) {
    this._options = opts || [];
    this.updateOptionsList();
    this.updateInputValueAndSelection();
  }

  get value(): string {
    return this._selectedValue;
  }

  set value(val: string) {
    this._selectedValue = val || '';
    this.setAttribute('value', this._selectedValue);
    this.updateInputValueAndSelection();
  }

  get name(): string {
    return this.getAttribute('name') || '';
  }

  set name(val: string) {
    this.setAttribute('name', val);
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (name === 'value') {
      if (newValue !== this._selectedValue) {
        this._selectedValue = newValue || '';
        this.updateInputValueAndSelection();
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
      this.closeDropdown();
    }
  };

  private openDropdown() {
    if (this.hasAttribute('disabled')) return;
    if (!this.dropdownEl) return;
    this._isOpen = true;
    this.dropdownEl.classList.remove('hidden', 'opacity-0', 'scale-95');
    this.dropdownEl.classList.add('opacity-100', 'scale-100');
    this.updateOptionsList();
  }

  private closeDropdown() {
    if (!this.dropdownEl) return;
    this._isOpen = false;
    this.dropdownEl.classList.add('hidden', 'opacity-0', 'scale-95');
    this.dropdownEl.classList.remove('opacity-100', 'scale-100');
  }

  private selectOption(value: string) {
    this._selectedValue = value;
    this.setAttribute('value', value);
    this.updateInputValueAndSelection();
    this.closeDropdown();
    
    this.dispatchEvent(new CustomEvent('change', {
      bubbles: true,
      composed: true,
      detail: { value }
    }));
  }

  private updateInputValueAndSelection() {
    if (!this.inputEl) return;
    const selectedOpt = this._options.find(opt => opt.value === this._selectedValue);
    if (selectedOpt) {
      this.inputEl.value = selectedOpt.label;
    } else {
      // Keep search term or empty if no matching option
      this.inputEl.value = this._searchTerm || '';
    }
    this.highlightActiveOption();
  }

  private updateOptionsList() {
    if (!this.optionsListEl) return;

    // Filter by the search term
    const filtered = this._options.filter(opt =>
      !this._searchTerm.trim() ||
      opt.label.toLowerCase().includes(this._searchTerm.toLowerCase()) ||
      (opt.description && opt.description.toLowerCase().includes(this._searchTerm.toLowerCase()))
    );

    if (filtered.length === 0) {
      this.optionsListEl.innerHTML = `
        <div class="p-3 text-center text-xs text-slate-500">
          موردی یافت نشد.
        </div>
      `;
      return;
    }

    this.optionsListEl.innerHTML = filtered.map(opt => {
      const isSelected = opt.value === this._selectedValue;
      return `
        <button 
          type="button"
          data-value="${escapeHtml(opt.value)}"
          class="w-full flex flex-col px-3 py-2 text-right rounded hover:bg-[#27272A]/50 transition-colors cursor-pointer select-none outline-none ${isSelected ? 'bg-indigo-600/10 text-indigo-400' : 'text-slate-300'}"
        >
          <span class="text-[13px] font-semibold leading-tight">${escapeHtml(opt.label)}</span>
          ${opt.description ? `<span class="text-[10px] text-slate-500 leading-none mt-1">${escapeHtml(opt.description)}</span>` : ''}
        </button>
      `;
    }).join('');

    // Click event handler
    this.optionsListEl.querySelectorAll('[data-value]').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-value') || '';
        this.selectOption(val);
      });
    });
  }

  private highlightActiveOption() {
    if (!this.optionsListEl) return;
    this.optionsListEl.querySelectorAll('[data-value]').forEach(btn => {
      const parentVal = btn.getAttribute('data-value');
      const isSelected = parentVal === this._selectedValue;
      if (isSelected) {
        btn.classList.add('bg-indigo-600/10', 'text-indigo-400');
      } else {
        btn.classList.remove('bg-indigo-600/10', 'text-indigo-400');
      }
    });
  }

  private render() {
    const label = this.getAttribute('label') || '';
    const placeholder = this.getAttribute('placeholder') || 'جستجو یا انتخاب...';
    const defaultValue = this.getAttribute('value') || '';
    const nameAttr = this.getAttribute('name') || '';
    const required = this.hasAttribute('required');
    const disabled = this.hasAttribute('disabled');
    const errorMsg = this.getAttribute('error') || '';

    this._selectedValue = defaultValue;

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
            placeholder="${escapeHtml(placeholder)}"
            ${disabled ? 'disabled' : ''}
            ${nameAttr ? `name="${escapeHtml(nameAttr)}"` : ''}
            class="zen-combobox-input w-full border border-[#27272A] bg-[#09090B] rounded-lg pl-10 pr-4 py-2.5 outline-none text-slate-200 placeholder:text-slate-600 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all text-sm leading-none ${disabled ? 'opacity-40 cursor-not-allowed' : ''}"
            autocomplete="off"
          />
          <div class="absolute left-3 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-slate-500 select-none">
            <span class="material-icons text-sm">unfold_more</span>
          </div>

          <!-- Dropdown container -->
          <div class="zen-combobox-dropdown hidden absolute z-50 left-0 right-0 mt-1 border border-[#27272A] bg-[#121214] rounded-lg shadow-xl origin-top transition-all duration-150 py-1.5 scale-95 opacity-0 max-h-[220px] overflow-y-auto">
            <div class="zen-combobox-options px-1.5 space-y-0.5">
              <!-- Options are render dynamically -->
            </div>
          </div>
        </div>
        
        <div class="zen-combobox-error-msg text-[10px] text-rose-500 font-medium min-h-[0px] transition-all overflow-hidden opacity-0 pointer-events-none mt-0.5">
          ${escapeHtml(errorMsg)}
        </div>
      </div>
    `;

    this.inputEl = this.querySelector('.zen-combobox-input');
    this.dropdownEl = this.querySelector('.zen-combobox-dropdown');
    this.optionsListEl = this.querySelector('.zen-combobox-options');
    this.errorEl = this.querySelector('.zen-combobox-error-msg');

    this.inputEl?.addEventListener('focus', () => {
      this.openDropdown();
    });

    this.inputEl?.addEventListener('input', (e) => {
      const target = e.target as HTMLInputElement;
      this._searchTerm = target.value;
      
      // Look if typed value exactly matches an option's label
      const matched = this._options.find(opt => opt.label.trim().toLowerCase() === this._searchTerm.trim().toLowerCase());
      if (matched) {
        this._selectedValue = matched.value;
        this.setAttribute('value', matched.value);
      } else {
        this._selectedValue = '';
        this.removeAttribute('value');
      }

      this.updateOptionsList();
      if (!this._isOpen) {
        this.openDropdown();
      }

      this.dispatchEvent(new CustomEvent('input', {
        bubbles: true,
        composed: true,
        detail: { value: target.value }
      }));
    });

    this.updateInputValueAndSelection();

    if (errorMsg) {
      this.updateErrorState(errorMsg);
    }
  }

  public validate(): boolean {
    const required = this.hasAttribute('required');
    if (required && !this._selectedValue && (!this.inputEl || !this.inputEl.value.trim())) {
      this.setAttribute('error', 'انتخاب یا وارد کردن یکی از موارد الزامی است.');
      return false;
    }

    this.removeAttribute('error');
    return true;
  }

  public reset() {
    this._selectedValue = '';
    this._searchTerm = '';
    this.removeAttribute('value');
    if (this.inputEl) {
      this.inputEl.value = '';
    }
    this.removeAttribute('error');
    this.updateInputValueAndSelection();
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
