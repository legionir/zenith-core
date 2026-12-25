import { ZenBaseElement, escapeHtml } from './base-element';
export class ZenInput extends ZenBaseElement {
  private inputEl: HTMLInputElement | null = null;
  private errorEl: HTMLDivElement | null = null;

  static get observedAttributes() {
    return ['value', 'disabled', 'error', 'placeholder', 'label'];
  }

  connectedCallback() {
    this.render();
  }

  get value(): string {
    if (this.inputEl) {
      return this.inputEl.value;
    }
    return this.getAttribute('value') || '';
  }

  set value(val: string) {
    this.setAttribute('value', val);
    if (this.inputEl) {
      this.inputEl.value = val;
    }
  }

  get name(): string {
    return this.getAttribute('name') || '';
  }

  set name(val: string) {
    this.setAttribute('name', val);
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (!this.inputEl) return;

    if (name === 'value') {
      this.inputEl.value = newValue || '';
    }
    if (name === 'disabled') {
      if (newValue !== null) {
        this.inputEl.setAttribute('disabled', 'true');
        this.inputEl.classList.add('opacity-40');
      } else {
        this.inputEl.removeAttribute('disabled');
        this.inputEl.classList.remove('opacity-40');
      }
    }
    if (name === 'placeholder') {
      this.inputEl.placeholder = newValue || '';
    }
    if (name === 'error') {
      this.updateErrorState(newValue);
    }
  }

  private render() {
    const label = this.getAttribute('label') || '';
    const placeholder = this.getAttribute('placeholder') || '';
    const type = this.getAttribute('type') || 'text';
    const defaultValue = this.getAttribute('value') || '';
    const nameAttr = this.getAttribute('name') || '';
    const required = this.hasAttribute('required');
    const disabled = this.hasAttribute('disabled');
    const errorMsg = this.getAttribute('error') || '';

    this.innerHTML = `
      <div class="flex flex-col gap-1.5 w-full text-right" dir="rtl">
        ${label ? `
          <label class="text-xs font-semibold text-slate-400 select-none flex items-center gap-1">
            <span>${escapeHtml(label)}</span>
            ${required ? '<span class="text-rose-500 font-bold">*</span>' : ''}
          </label>
        ` : ''}
        
        <div class="relative flex items-center">
          <input 
            type="${escapeHtml(type)}" 
            placeholder="${escapeHtml(placeholder)}" 
            value="${escapeHtml(defaultValue)}"
            ${nameAttr ? `name="${escapeHtml(nameAttr)}"` : ''}
            ${required ? 'required' : ''}
            ${disabled ? 'disabled' : ''}
            class="w-full border border-[#27272A] bg-[#09090B] rounded-lg px-4 py-2.5 outline-none text-slate-200 placeholder:text-slate-600 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all font-sans text-sm ${disabled ? 'opacity-40' : ''}"
          />
        </div>
        
        <div class="zen-input-error-msg text-[10px] text-rose-500 font-medium min-h-[0px] transition-all overflow-hidden opacity-0 pointer-events-none mt-0.5">
          ${escapeHtml(errorMsg)}
        </div>
      </div>
    `;

    this.inputEl = this.querySelector('input');
    this.errorEl = this.querySelector('.zen-input-error-msg');

    // Proxy change events
    this.inputEl?.addEventListener('input', () => {
      this.setAttribute('value', this.inputEl?.value || '');
      this.dispatchEvent(new CustomEvent('input', {
        bubbles: true,
        composed: true
      }));
    });

    this.inputEl?.addEventListener('change', () => {
      this.dispatchEvent(new CustomEvent('change', {
        bubbles: true,
        composed: true
      }));
    });

    if (errorMsg) {
      this.updateErrorState(errorMsg);
    }
  }

  public validate(): boolean {
    if (!this.inputEl) return true;
    
    const required = this.hasAttribute('required');
    if (required && !this.inputEl.value.trim()) {
      this.setAttribute('error', 'وارد کردن این فیلد الزامی است.');
      return false;
    }

    const type = this.getAttribute('type') || '';
    if (type === 'email' && this.inputEl.value.trim()) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(this.inputEl.value.trim())) {
        this.setAttribute('error', 'فرمت آدرس ایمیل وارد شده معتبر نیست.');
        return false;
      }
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
