import { ZenBaseElement, moveChildNodes } from './base-element';

interface ZenFormControlElement extends HTMLElement {
  value?: string;
  validate?: () => boolean;
  reset?: () => void;
}

export class ZenForm extends ZenBaseElement {
  private formEl: HTMLFormElement | null = null;

  static get observedAttributes() {
    return ['loading', 'disabled'];
  }

  connectedCallback() {
    this.formEl = document.createElement('form');
    this.formEl.className = 'space-y-4 w-full';
    moveChildNodes(this, this.formEl);
    this.appendChild(this.formEl);

    this.formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.hasAttribute('loading') || this.hasAttribute('disabled')) {
        return;
      }

      const isValid = this.validateForm();
      if (!isValid) {
        this.dispatchEvent(new CustomEvent('zen-error', {
          detail: { message: 'برخی از فیلدها معتبر نمی‌باشند.' },
          bubbles: true,
          composed: true
        }));
        return;
      }

      const data = this.getFormData();
      this.dispatchEvent(new CustomEvent('zen-submit', {
        detail: { data },
        bubbles: true,
        composed: true
      }));
    });
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (!this.formEl) return;
    if (name === 'loading') {
      const isCurrentlyLoading = newValue !== null;
      const submitButtons = this.formEl.querySelectorAll('button[type="submit"], zen-button[type="submit"]');
      submitButtons.forEach((btn: Element) => {
        if (isCurrentlyLoading) {
          btn.setAttribute('disabled', 'true');
          if (btn.tagName.toLowerCase() === 'zen-button') {
            btn.setAttribute('loading', 'true');
          }
        } else {
          btn.removeAttribute('disabled');
          if (btn.tagName.toLowerCase() === 'zen-button') {
            btn.removeAttribute('loading');
          }
        }
      });
    }

    if (name === 'disabled') {
      const isDisabled = newValue !== null;
      const inputs = this.formEl.querySelectorAll('input, select, textarea, zen-input');
      inputs.forEach((input: Element) => {
        if (isDisabled) {
          input.setAttribute('disabled', 'true');
        } else {
          input.removeAttribute('disabled');
        }
      });
    }
  }

  public getFormData(): Record<string, FormDataEntryValue | string> {
    const data: Record<string, FormDataEntryValue | string> = {};
    if (!this.formEl) return data;

    const standardFormData = new FormData(this.formEl);
    standardFormData.forEach((value, key) => {
      data[key] = value;
    });

    const customInputs = this.formEl.querySelectorAll<ZenFormControlElement>('zen-input');
    customInputs.forEach((el) => {
      const name = el.getAttribute('name');
      if (name) {
        data[name] = el.value !== undefined ? el.value : '';
      }
    });

    return data;
  }

  public validateForm(): boolean {
    if (!this.formEl) return true;
    let isValid = true;

    const standardInputs = Array.from(
      this.formEl.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea')
    );
    standardInputs.forEach((input) => {
      if (!input.checkValidity()) {
        isValid = false;
        input.reportValidity();
      }
    });

    const customInputs = Array.from(this.formEl.querySelectorAll<ZenFormControlElement>('zen-input'));
    customInputs.forEach((el) => {
      if (typeof el.validate === 'function') {
        if (!el.validate()) {
          isValid = false;
        }
      }
    });

    return isValid;
  }

  public reset() {
    if (this.formEl) {
      this.formEl.reset();
      const customInputs = this.formEl.querySelectorAll<ZenFormControlElement>('zen-input');
      customInputs.forEach((el) => {
        if (typeof el.reset === 'function') {
          el.reset();
        } else {
          el.value = '';
        }
      });
    }
  }
}
