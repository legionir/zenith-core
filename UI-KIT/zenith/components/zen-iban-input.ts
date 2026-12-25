import { ZenBaseElement, escapeHtml } from './base-element';
export class ZenIbanInput extends ZenBaseElement {
  private inputEl: HTMLInputElement | null = null;
  private errorEl: HTMLDivElement | null = null;
  private rawValue = '';

  static get observedAttributes() {
    return ['value', 'disabled', 'error', 'placeholder', 'label'];
  }

  connectedCallback() {
    this.render();
  }

  get value(): string {
    return this.rawValue;
  }

  set value(val: string) {
    const cleanNum = (val || '').replace(/[^0-9]/g, '').slice(0, 24);
    this.rawValue = cleanNum;
    this.setAttribute('value', cleanNum);
    if (this.inputEl) {
      this.inputEl.value = this.formatIban(cleanNum);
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
      const cleanNum = (newValue || '').replace(/[^0-9]/g, '').slice(0, 24);
      if (cleanNum !== this.rawValue) {
        this.rawValue = cleanNum;
        this.inputEl.value = this.formatIban(cleanNum);
      }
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

  private formatIban(val: string): string {
    if (!val) return '';
    // Format into groups of 4: e.g. "1234 5678 ..."
    const matches = val.match(/.{1,4}/g);
    if (matches) {
      return matches.join(' ');
    }
    return val;
  }

  private render() {
    const label = this.getAttribute('label') || 'شماره شبا (IBAN)';
    const placeholder = this.getAttribute('placeholder') || '---- ---- ---- ---- ---- ----';
    const defaultValue = this.getAttribute('value') || '';
    const nameAttr = this.getAttribute('name') || '';
    const required = this.hasAttribute('required');
    const disabled = this.hasAttribute('disabled');
    const errorMsg = this.getAttribute('error') || '';

    this.rawValue = defaultValue.replace(/[^0-9]/g, '').slice(0, 24);
    const formattedValue = this.formatIban(this.rawValue);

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
            type="text" 
            inputmode="numeric"
            placeholder="${escapeHtml(placeholder)}" 
            value="${escapeHtml(formattedValue)}"
            ${nameAttr ? `name="${escapeHtml(nameAttr)}"` : ''}
            ${required ? 'required' : ''}
            ${disabled ? 'disabled' : ''}
            class="w-full border border-[#27272A] bg-[#09090B] rounded-lg pl-4 pr-12 py-2.5 outline-none text-slate-200 placeholder:text-slate-600 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all font-mono text-sm tracking-[0.1em] text-left direction-ltr ${disabled ? 'opacity-40' : ''}"
            maxlength="29"
          />
          <div class="absolute right-3 text-xs font-semibold text-slate-400 border-l border-[#27272A] pl-2.5 font-mono select-none pointer-events-none" dir="ltr">
            IR
          </div>
        </div>
        
        <div class="zen-iban-error-msg text-[10px] text-rose-500 font-medium min-h-[0px] transition-all overflow-hidden opacity-0 pointer-events-none mt-0.5">
          ${escapeHtml(errorMsg)}
        </div>
      </div>
    `;

    this.inputEl = this.querySelector('input');
    this.errorEl = this.querySelector('.zen-iban-error-msg');

    this.inputEl?.addEventListener('input', (e) => {
      const target = e.target as HTMLInputElement;
      const originalValue = target.value;
      const cleanNum = originalValue.replace(/[^0-9]/g, '').slice(0, 24);
      
      this.rawValue = cleanNum;
      this.setAttribute('value', cleanNum);
      
      // Update formatted value in place
      target.value = this.formatIban(cleanNum);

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
    if (required && !this.rawValue.trim()) {
      this.setAttribute('error', 'وارد کردن شماره شبا الزامی است.');
      return false;
    }

    if (this.rawValue.trim() && this.rawValue.length !== 24) {
      this.setAttribute('error', 'شماره شبا باید دقیقا ۲۴ رقم باشد.');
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
