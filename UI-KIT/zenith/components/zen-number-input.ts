import { ZenBaseElement } from './base-element';
import { ZenNumberFormat } from '../i18n';

/**
 * <zen-number-input> - Stepper numeric input with min/max/step clamping,
 * optional Persian digits formatting, and thousand separators.
 */
export class ZenNumberInput extends ZenBaseElement {
  static observedAttributes = ['value', 'min', 'max', 'step', 'disabled', 'locale', 'separator', 'aria-label'];

  private inputEl: HTMLInputElement | null = null;
  private decBtn: HTMLButtonElement | null = null;
  private incBtn: HTMLButtonElement | null = null;
  private _value = 0;

  get value(): number {
    return this._value;
  }

  set value(v: number) {
    this.setNumericValue(v, false);
  }

  connectedCallback(): void {
    if (typeof document === 'undefined') return;
    const attrVal = this.getAttribute('value');
    if (attrVal !== null) {
      const parsed = Number(ZenNumberFormat.toLatinDigits(attrVal).replace(/,/g, ''));
      if (!Number.isNaN(parsed)) this._value = this.clamp(parsed);
    }
    if (!this.inputEl) this.render();
    this.syncUI();
  }

  attributeChangedCallback(): void {
    if (!this.inputEl) return;
    const attrVal = this.getAttribute('value');
    if (attrVal !== null) {
      const parsed = Number(ZenNumberFormat.toLatinDigits(attrVal).replace(/,/g, ''));
      if (!Number.isNaN(parsed)) this._value = this.clamp(parsed);
    }
    this.syncUI();
  }

  private getMin(): number {
    const raw = this.getAttribute('min');
    return raw !== null && raw !== '' && !Number.isNaN(Number(raw)) ? Number(raw) : -Infinity;
  }

  private getMax(): number {
    const raw = this.getAttribute('max');
    return raw !== null && raw !== '' && !Number.isNaN(Number(raw)) ? Number(raw) : Infinity;
  }

  private getStep(): number {
    const raw = Number(this.getAttribute('step'));
    return !Number.isNaN(raw) && raw > 0 ? raw : 1;
  }

  private isDisabled(): boolean {
    return this.hasAttribute('disabled') && this.getAttribute('disabled') !== 'false';
  }

  private clamp(n: number): number {
    const clamped = Math.min(this.getMax(), Math.max(this.getMin(), n));
    const step = this.getStep();
    const decimals = (String(step).split('.')[1] || '').length;
    return Number(clamped.toFixed(decimals));
  }

  private formatDisplay(n: number): string {
    const useSep = this.getAttribute('separator') !== 'false';
    const raw = useSep ? n.toLocaleString('en-US', { maximumFractionDigits: 6 }) : String(n);
    return this.getAttribute('locale') === 'fa' ? ZenNumberFormat.toFarsiDigits(raw) : raw;
  }

  private setNumericValue(next: number, emit = true): void {
    const clamped = this.clamp(next);
    const changed = clamped !== this._value;
    this._value = clamped;
    this.syncUI();
    if (emit && changed) {
      this.dispatchEvent(new CustomEvent('zen-change', { detail: { value: this._value }, bubbles: true }));
    }
  }

  private render(): void {
    this.style.display = 'inline-block';

    const wrap = document.createElement('div');
    wrap.style.cssText = [
      'display:inline-flex',
      'align-items:stretch',
      'border:1px solid var(--zen-border, #cbd5e1)',
      'border-radius:10px',
      'overflow:hidden',
      'background:var(--zen-surface, #ffffff)',
      'color:var(--zen-text, #0f172a)',
      'min-height:44px',
    ].join(';');

    const btnStyle = [
      'width:40px',
      'border:none',
      'background:transparent',
      'color:inherit',
      'font-size:18px',
      'cursor:pointer',
      'display:inline-flex',
      'align-items:center',
      'justify-content:center',
      'user-select:none',
    ].join(';');

    const dec = document.createElement('button');
    dec.type = 'button';
    dec.textContent = '−';
    dec.setAttribute('aria-label', 'کاهش مقدار');
    dec.style.cssText = btnStyle + ';border-inline-end:1px solid var(--zen-border, #cbd5e1);';
    dec.addEventListener('click', () => {
      if (!this.isDisabled()) this.setNumericValue(this._value - this.getStep());
    });

    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'decimal';
    input.dir = 'ltr';
    input.setAttribute('role', 'spinbutton');
    input.setAttribute('aria-label', this.getAttribute('aria-label') || 'ورودی عددی');
    input.style.cssText = [
      'width:110px',
      'border:none',
      'background:transparent',
      'color:inherit',
      'text-align:center',
      'font-size:14px',
      'font-variant-numeric:tabular-nums',
      'outline:none',
      'padding:0 10px',
    ].join(';');

    input.addEventListener('keydown', (e) => {
      if (this.isDisabled()) return;
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.setNumericValue(this._value + this.getStep());
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.setNumericValue(this._value - this.getStep());
      }
    });

    input.addEventListener('change', () => {
      const normalized = ZenNumberFormat.toLatinDigits(input.value).replace(/[,\s٬]/g, '');
      const parsed = Number(normalized);
      if (!Number.isNaN(parsed)) {
        this.setNumericValue(parsed);
      } else {
        this.syncUI();
      }
    });

    const inc = document.createElement('button');
    inc.type = 'button';
    inc.textContent = '+';
    inc.setAttribute('aria-label', 'افزایش مقدار');
    inc.style.cssText = btnStyle + ';border-inline-start:1px solid var(--zen-border, #cbd5e1);';
    inc.addEventListener('click', () => {
      if (!this.isDisabled()) this.setNumericValue(this._value + this.getStep());
    });

    wrap.append(dec, input, inc);
    this.replaceChildren(wrap);
    this.decBtn = dec;
    this.inputEl = input;
    this.incBtn = inc;
  }

  private syncUI(): void {
    if (!this.inputEl || !this.decBtn || !this.incBtn) return;
    const disabled = this.isDisabled();
    const min = this.getMin();
    const max = this.getMax();
    this.inputEl.value = this.formatDisplay(this._value);
    this.inputEl.disabled = disabled;
    this.inputEl.setAttribute('aria-valuenow', String(this._value));
    if (Number.isFinite(min)) this.inputEl.setAttribute('aria-valuemin', String(min));
    if (Number.isFinite(max)) this.inputEl.setAttribute('aria-valuemax', String(max));
    this.decBtn.disabled = disabled || this._value <= min;
    this.incBtn.disabled = disabled || this._value >= max;
    this.decBtn.style.opacity = this.decBtn.disabled ? '0.4' : '1';
    this.incBtn.style.opacity = this.incBtn.disabled ? '0.4' : '1';
  }
}
