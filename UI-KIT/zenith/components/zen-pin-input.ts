import { ZenBaseElement } from './base-element';
export class ZenPinInput extends ZenBaseElement {
  private inputs: HTMLInputElement[] = [];

  static get observedAttributes() {
    return ['value', 'disabled', 'length', 'mask'];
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

    if (name === 'mask') {
      const isMasked = newValue !== 'false';
      this.inputs.forEach(input => {
        input.type = isMasked ? 'password' : 'text';
      });
    }
  }

  private render() {
    const lengthAttr = this.getAttribute('length');
    const length = lengthAttr ? parseInt(lengthAttr, 10) : 4;
    const disabled = this.hasAttribute('disabled');
    const maskAttr = this.getAttribute('mask');
    const isMasked = maskAttr !== 'false'; // defaults to masked
    const defaultValue = this.getAttribute('value') || '';
    const initialChars = defaultValue.split('');

    this.innerHTML = '';
    
    const container = document.createElement('div');
    container.className = 'flex items-center gap-2.5 justify-center';
    container.setAttribute('dir', 'ltr'); // Security PIN flows LTR numeric standard

    this.inputs = [];

    for (let i = 0; i < length; i++) {
      const input = document.createElement('input');
      input.type = isMasked ? 'password' : 'text';
      input.maxLength = 1;
      input.pattern = '[0-9]';
      input.inputMode = 'numeric';
      input.value = initialChars[i] || '';
      input.placeholder = '•';
      
      input.className = 'w-12 h-12 text-center text-lg font-mono font-bold border border-[#27272A] bg-[#09090B] rounded-xl outline-none text-indigo-500 placeholder:text-slate-700 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all';
      
      if (disabled) {
        input.setAttribute('disabled', 'true');
        input.classList.add('opacity-40');
      }

      // Append index metadata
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
        // Only keep numeric digits and auto progress
        const numericChar = val.replace(/[^0-9]/g, '').charAt(val.length - 1);
        target.value = numericChar;

        if (numericChar && index < total - 1) {
          this.inputs[index + 1]?.focus();
          this.inputs[index + 1]?.select();
        }
      }

      this.triggerChangeEvents();
    });

    input.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Backspace') {
        if (input.value === '') {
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

    input.addEventListener('paste', (e: ClipboardEvent) => {
      e.preventDefault();
      const pasteData = e.clipboardData?.getData('text') || '';
      const cleanData = pasteData.replace(/[^0-9]/g, '').trim().substring(0, total);
      
      if (cleanData) {
        const chars = cleanData.split('');
        this.inputs.forEach((inp, idx) => {
          inp.value = chars[idx] || '';
        });
        
        const focusIdx = Math.min(chars.length, total - 1);
        this.inputs[focusIdx]?.focus();
        this.triggerChangeEvents();
      }
    });
  }

  private triggerChangeEvents() {
    const pinValue = this.value;
    this.setAttribute('value', pinValue);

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
    
    if (pinValue.length === expectedLength) {
      this.dispatchEvent(new CustomEvent('zen-complete', {
        detail: { value: pinValue },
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
