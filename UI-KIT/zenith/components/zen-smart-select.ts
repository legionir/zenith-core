import { ZenBaseElement, escapeHtml } from './base-element';
export interface ZenSelectOption {
  value: string;
  label: string;
  description?: string;
  icon?: string;
}

export class ZenSmartSelect extends ZenBaseElement {
  private triggerEl: HTMLButtonElement | null = null;
  private dropdownEl: HTMLDivElement | null = null;
  private searchEl: HTMLInputElement | null = null;
  private optionsListEl: HTMLDivElement | null = null;
  private errorEl: HTMLDivElement | null = null;

  private _options: ZenSelectOption[] = [];
  private _selectedValue = '';
  private _isOpen = false;
  private _searchTerm = '';

  static get observedAttributes() {
    return ['value', 'disabled', 'error', 'placeholder', 'label', 'searchable'];
  }

  connectedCallback() {
    this.render();
    document.addEventListener('click', this.handleOutsideClick);
  }

  disconnectedCallback() {
    document.removeEventListener('click', this.handleOutsideClick);
  }

  get options(): ZenSelectOption[] {
    return this._options;
  }

  set options(opts: ZenSelectOption[]) {
    this._options = opts || [];
    this.updateOptionsList();
    this.updateTriggerText();
  }

  get value(): string {
    return this._selectedValue;
  }

  set value(val: string) {
    this._selectedValue = val || '';
    this.setAttribute('value', this._selectedValue);
    this.updateTriggerText();
    this.highlightActiveOption();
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
        this.updateTriggerText();
        this.highlightActiveOption();
      }
    }
    if (name === 'disabled') {
      if (this.triggerEl) {
        if (newValue !== null) {
          this.triggerEl.setAttribute('disabled', 'true');
          this.triggerEl.classList.add('opacity-40', 'cursor-not-allowed');
        } else {
          this.triggerEl.removeAttribute('disabled');
          this.triggerEl.classList.remove('opacity-40', 'cursor-not-allowed');
        }
      }
    }
    if (name === 'error') {
      this.updateErrorState(newValue);
    }
    if (name === 'placeholder' || name === 'label' || name === 'searchable') {
      this.render();
    }
  }

  private handleOutsideClick = (e: MouseEvent) => {
    if (!this.contains(e.target as Node) && this._isOpen) {
      this.closeDropdown();
    }
  };

  private toggleDropdown() {
    if (this.hasAttribute('disabled')) return;
    if (this._isOpen) {
      this.closeDropdown();
    } else {
      this.openDropdown();
    }
  }

  private openDropdown() {
    if (!this.dropdownEl) return;
    this._isOpen = true;
    this.dropdownEl.classList.remove('hidden', 'opacity-0', 'scale-95');
    this.dropdownEl.classList.add('opacity-100', 'scale-100');
    
    const chevron = this.querySelector('.zen-select-chevron');
    if (chevron) {
      chevron.classList.add('rotate-180');
    }

    if (this.searchEl) {
      this._searchTerm = '';
      this.searchEl.value = '';
      this.updateOptionsList();
      setTimeout(() => this.searchEl?.focus(), 50);
    }
  }

  private closeDropdown() {
    if (!this.dropdownEl) return;
    this._isOpen = false;
    this.dropdownEl.classList.add('hidden', 'opacity-0', 'scale-95');
    this.dropdownEl.classList.remove('opacity-100', 'scale-100');
    
    const chevron = this.querySelector('.zen-select-chevron');
    if (chevron) {
      chevron.classList.remove('rotate-180');
    }
  }

  private selectOption(value: string) {
    this.value = value;
    this.closeDropdown();
    this.dispatchEvent(new CustomEvent('change', {
      bubbles: true,
      composed: true,
      detail: { value }
    }));
  }

  private updateTriggerText() {
    const textEl = this.querySelector('.zen-select-trigger-text');
    const placeholder = this.getAttribute('placeholder') || 'انتخاب کنید...';
    
    if (!textEl) return;

    const selectedOpt = this._options.find(opt => opt.value === this._selectedValue);
    if (selectedOpt) {
      textEl.innerHTML = `
        <div class="flex items-center gap-2">
          ${selectedOpt.icon ? `<span class="material-icons text-xs text-indigo-400 select-none">${escapeHtml(selectedOpt.icon)}</span>` : ''}
          <span class="text-slate-200 text-sm font-medium">${escapeHtml(selectedOpt.label)}</span>
        </div>
      `;
    } else {
      textEl.innerHTML = `<span class="text-slate-600 text-sm">${escapeHtml(placeholder)}</span>`;
    }
  }

  private updateOptionsList() {
    if (!this.optionsListEl) return;

    const filtered = this._options.filter(opt => 
      !this._searchTerm || 
      opt.label.toLowerCase().includes(this._searchTerm.toLowerCase()) ||
      (opt.description && opt.description.toLowerCase().includes(this._searchTerm.toLowerCase()))
    );

    if (filtered.length === 0) {
      this.optionsListEl.innerHTML = `
        <div class="p-4 text-center text-xs text-slate-500">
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
          class="w-full flex items-center justify-between px-3 py-2 text-right rounded hover:bg-[#27272A]/50 transition-colors cursor-pointer select-none outline-none ${isSelected ? 'bg-indigo-600/10 text-indigo-400' : 'text-slate-300'}"
        >
          <div class="flex items-center gap-2.5">
            ${opt.icon ? `<span class="material-icons text-sm ${isSelected ? 'text-indigo-400' : 'text-slate-500'}">${escapeHtml(opt.icon)}</span>` : ''}
            <div class="flex flex-col">
              <span class="text-[13px] font-semibold leading-tight">${escapeHtml(opt.label)}</span>
              ${opt.description ? `<span class="text-[10px] text-slate-500 leading-none mt-1">${escapeHtml(opt.description)}</span>` : ''}
            </div>
          </div>
          ${isSelected ? `
            <span class="material-icons text-sm text-indigo-400">check</span>
          ` : ''}
        </button>
      `;
    }).join('');

    // Attach click listeners to options
    this.optionsListEl.querySelectorAll('[data-value]').forEach(btn => {
      btn.addEventListener('click', () => {
        const value = btn.getAttribute('data-value') || '';
        this.selectOption(value);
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
        // Add check icon structure if missing, or just refresh list
      } else {
        btn.classList.remove('bg-indigo-600/10', 'text-indigo-400');
      }
    });
  }

  private render() {
    const label = this.getAttribute('label') || '';
    const searchable = this.hasAttribute('searchable');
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
          <button 
            type="button"
            ${disabled ? 'disabled' : ''}
            class="zen-select-trigger w-full flex items-center justify-between border border-[#27272A] bg-[#09090B] rounded-lg px-4 py-2.5 outline-none text-slate-200 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all text-sm leading-none cursor-pointer ${disabled ? 'opacity-40 cursor-not-allowed' : ''}"
          >
            <div class="zen-select-trigger-text flex items-center gap-2">
              <!-- Dynamically Populated -->
            </div>
            
            <span class="material-icons text-slate-500 text-sm select-none transition-transform duration-200 zen-select-chevron">
              expand_more
            </span>
          </button>

          <!-- Dropdown Area -->
          <div class="zen-select-dropdown hidden absolute z-50 left-0 right-0 mt-1 border border-[#27272A] bg-[#121214] rounded-lg shadow-xl origin-top transition-all duration-150 py-1.5 scale-95 opacity-0">
            ${searchable ? `
              <div class="px-3 pb-2 pt-1 border-b border-[#27272A]/80 mb-1.5">
                <div class="relative flex items-center">
                  <span class="material-icons absolute right-2.5 text-slate-600 text-sm">search</span>
                  <input 
                    type="text" 
                    placeholder="جستجو کنید..." 
                    class="zen-select-search w-full border border-[#27272A] bg-[#09090B] rounded pl-3 pr-8 py-1.5 outline-none text-slate-300 placeholder:text-slate-600 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 text-xs transition-all font-sans"
                  />
                </div>
              </div>
            ` : ''}

            <!-- Options Scroller -->
            <div class="zen-select-options max-h-[190px] overflow-y-auto px-1.5 space-y-0.5">
              <!-- Dynamically Populated -->
            </div>
          </div>
        </div>
        
        <div class="zen-select-error-msg text-[10px] text-rose-500 font-medium min-h-[0px] transition-all overflow-hidden opacity-0 pointer-events-none mt-0.5">
          ${escapeHtml(errorMsg)}
        </div>
      </div>
    `;

    this.triggerEl = this.querySelector('.zen-select-trigger');
    this.dropdownEl = this.querySelector('.zen-select-dropdown');
    this.searchEl = this.querySelector('.zen-select-search');
    this.optionsListEl = this.querySelector('.zen-select-options');
    this.errorEl = this.querySelector('.zen-select-error-msg');

    this.triggerEl?.addEventListener('click', () => this.toggleDropdown());

    this.searchEl?.addEventListener('input', (e) => {
      this._searchTerm = (e.target as HTMLInputElement).value;
      this.updateOptionsList();
    });

    this.updateTriggerText();
    this.updateOptionsList();

    if (errorMsg) {
      this.updateErrorState(errorMsg);
    }
  }

  public validate(): boolean {
    const required = this.hasAttribute('required');
    if (required && !this._selectedValue) {
      this.setAttribute('error', 'انتخاب یکی از موارد الزامی است.');
      return false;
    }

    this.removeAttribute('error');
    return true;
  }

  public reset() {
    this.value = '';
    this.removeAttribute('error');
    this.updateTriggerText();
  }

  private updateErrorState(errorMessage: string) {
    if (!this.triggerEl || !this.errorEl) return;

    if (errorMessage) {
      this.errorEl.textContent = errorMessage;
      this.errorEl.classList.remove('opacity-0', 'pointer-events-none');
      this.errorEl.classList.add('opacity-100');
      this.triggerEl.classList.remove('border-[#27272A]', 'focus:border-indigo-500/50');
      this.triggerEl.classList.add('border-rose-500/80', 'focus:border-rose-500');
    } else {
      this.errorEl.textContent = '';
      this.errorEl.classList.remove('opacity-100');
      this.errorEl.classList.add('opacity-0', 'pointer-events-none');
      this.triggerEl.classList.remove('border-rose-500/80', 'focus:border-rose-500');
      this.triggerEl.classList.add('border-[#27272A]', 'focus:border-indigo-500/50');
    }
  }
}
