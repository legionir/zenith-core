import { ZenBaseElement } from './base-element';
export class ZenOtpInput extends ZenBaseElement {
  private inputs: HTMLInputElement[] = [];

  static get observedAttributes() {
    return ['value', 'disabled', 'length'];
  }

  connectedCallback() {
    this.render();
  }

  get value(): string {
    return this.inputs.map(input => input.value).join('');
  }

  set value(val: string) {
    this.setAttribute('value', val);
    const chars = (val || '').split('');
    this.inputs.forEach((input, index) => {
      input.value = chars[index] || '';
    });
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (this.inputs.length === 0) return;

    if (name === 'value') {
      const chars = (newValue || '').split('');
      this.inputs.forEach((input, index) => {
        input.value = chars[index] || '';
      });
    }

    if (name === 'disabled') {
      const isDisabled = newValue !== null;
      this.inputs.forEach(input => {
        if (isDisabled) {
          input.setAttribute('disabled', 'true');
          input.classList.add('opacity-40');
        } else {
          input.removeAttribute('disabled');
          input.classList.remove('opacity-40');
        }
      });
    }
  }

  private render() {
    const lengthAttr = this.getAttribute('length');
    const length = lengthAttr ? parseInt(lengthAttr, 10) : 4;
    const disabled = this.hasAttribute('disabled');
    const defaultValue = this.getAttribute('value') || '';
    const initialChars = defaultValue.split('');

    this.innerHTML = '';
    
    const container = document.createElement('div');
    container.className = 'flex items-center gap-2.5 justify-center';
    container.setAttribute('dir', 'ltr'); // OTP inputs flow LTR even in Persian/RTL layout for correct numeric order

    this.inputs = [];

    for (let i = 0; i < length; i++) {
      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 1;
      input.pattern = '[0-9a-zA-Z]';
      input.inputMode = 'numeric';
      input.value = initialChars[i] || '';
      
      input.className = 'w-12 h-12 text-center text-lg font-bold border border-[#27272A] bg-[#09090B] rounded-xl outline-none text-slate-100 placeholder:text-slate-800 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all font-mono';
      
      if (disabled) {
        input.setAttribute('disabled', 'true');
        input.classList.add('opacity-40');
      }

      // Append index metadata to track
      input.dataset['index'] = i.toString();

      this.setupInputListeners(input, i, length);
      container.appendChild(input);
      this.inputs.push(input);
    }

    this.appendChild(container);
  }

  private setupInputListeners(input: HTMLInputElement, index: number, total: number) {
    input.addEventListener('input', (e: Event) => {
      const target = e.target as HTMLInputElement;
      const val = target.value;
      if (val.length > 0) {
        // Keeps only the last typed character
        target.value = val.charAt(val.length - 1);
        
        // Auto focus on next field if available
        if (index < total - 1) {
          this.inputs[index + 1]?.focus();
          this.inputs[index + 1]?.select();
        }
      }

      this.triggerChangeEvents();
    });

    input.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Backspace') {
        if (input.value === '') {
          // Go to previous when hitting Backspace on empty input
          if (index > 0) {
            this.inputs[index - 1]?.focus();
            this.inputs[index - 1]!.value = '';
            this.triggerChangeEvents();
          }
        } else {
          input.value = '';
          this.triggerChangeEvents();
        }
        e.preventDefault();
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (index > 0) {
          this.inputs[index - 1]?.focus();
          this.inputs[index - 1]?.select();
        }
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (index < total - 1) {
          this.inputs[index + 1]?.focus();
          this.inputs[index + 1]?.select();
        }
      }
    });

    input.addEventListener('focus', () => {
      input.select();
    });

    // Handle Paste events elegantly
    input.addEventListener('paste', (e: ClipboardEvent) => {
      e.preventDefault();
      const pasteData = e.clipboardData?.getData('text') || '';
      const cleanData = pasteData.trim().substring(0, total);
      
      if (cleanData) {
        const chars = cleanData.split('');
        this.inputs.forEach((inp, idx) => {
          inp.value = chars[idx] || '';
        });
        
        // Focus the last filled input or the absolute first empty one
        const focusIdx = Math.min(chars.length, total - 1);
        this.inputs[focusIdx]?.focus();
        this.triggerChangeEvents();
      }
    });
  }

  private triggerChangeEvents() {
    const codeValue = this.value;
    this.setAttribute('value', codeValue);

    this.dispatchEvent(new CustomEvent('input', {
      bubbles: true,
      composed: true
    }));

    this.dispatchEvent(new CustomEvent('change', {
      bubbles: true,
      composed: true
    }));

    const lengthAttr = this.getAttribute('length');
    const expectedLength = lengthAttr ? parseInt(lengthAttr, 10) : 4;
    
    if (codeValue.length === expectedLength) {
      this.dispatchEvent(new CustomEvent('zen-complete', {
        detail: { value: codeValue },
        bubbles: true,
        composed: true
      }));
    }
  }

  public reset() {
    this.inputs.forEach(input => {
      input.value = '';
    });
    this.removeAttribute('value');
  }
}
