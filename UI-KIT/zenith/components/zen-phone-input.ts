import { ZenBaseElement, escapeHtml } from './base-element';
export class ZenPhoneInput extends ZenBaseElement {
  private inputEl: HTMLInputElement | null = null;
  private errorEl: HTMLDivElement | null = null;

  static get observedAttributes() {
    return ['value', 'disabled', 'error', 'placeholder', 'label', 'country-code'];
  }

  connectedCallback() {
    this.render();
  }

  get value(): string {
    if (this.inputEl) {
      return this.inputEl.value.trim();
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
    const placeholder = this.getAttribute('placeholder') || '۰۹xxxxxxxxx';
    const defaultValue = this.getAttribute('value') || '';
    const nameAttr = this.getAttribute('name') || '';
    const code = this.getAttribute('country-code') || '+98';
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
        
        <div class="relative flex items-center justify-end">
          <input 
            type="tel" 
            inputmode="tel"
            placeholder="${escapeHtml(placeholder)}" 
            value="${escapeHtml(defaultValue)}"
            ${nameAttr ? `name="${escapeHtml(nameAttr)}"` : ''}
            ${required ? 'required' : ''}
            ${disabled ? 'disabled' : ''}
            class="w-full border border-[#27272A] bg-[#09090B] rounded-lg pl-14 pr-4 py-2.5 outline-none text-slate-200 placeholder:text-slate-600 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all font-mono text-sm tracking-widest text-left direction-ltr ${disabled ? 'opacity-40' : ''}"
          />
          <div class="absolute left-3 text-xs font-semibold text-slate-500 border-r border-[#27272A] pr-2.5 font-mono select-none pointer-events-none" dir="ltr">
            ${escapeHtml(code)}
          </div>
        </div>
        
        <div class="zen-phone-error-msg text-[10px] text-rose-500 font-medium min-h-[0px] transition-all overflow-hidden opacity-0 pointer-events-none mt-0.5">
          ${escapeHtml(errorMsg)}
        </div>
      </div>
    `;

    this.inputEl = this.querySelector('input');
    this.errorEl = this.querySelector('.zen-phone-error-msg');

    this.inputEl?.addEventListener('input', (e) => {
      const target = e.target as HTMLInputElement;
      // Clean up input value (keep only digits)
      const cleaned = target.value.replace(/[^0-9]/g, '');
      target.value = cleaned;
      
      this.setAttribute('value', cleaned);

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
    
    const val = this.value;
    const required = this.hasAttribute('required');
    if (required && !val.trim()) {
      this.setAttribute('error', 'وارد کردن شماره همراه الزامی است.');
      return false;
    }

    if (val.trim()) {
      // Basic Iranian mobile validator: 09********* (11 digits starting with 09)
      const irPhonePattern = /^09[0-9]{9}$/;
      if (!irPhonePattern.test(val.trim())) {
        this.setAttribute('error', 'شماره همراه وارد شده نامعتبر است (مانند: 09123456789)');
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
