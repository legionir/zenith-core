import { ZenBaseElement } from './base-element';
import { ZenNumberFormat } from '../i18n';

export interface ZenFormulaResult {
  readonly ok: boolean;
  readonly value: number | null;
  readonly error: string | null;
}

/**
 * Pure recursive-descent arithmetic evaluator (NO eval / new Function).
 * Supports +, -, *, /, %, ^, parentheses, unary +/-, and decimal numbers.
 */
export function evaluateFormula(expression: string): ZenFormulaResult {
  const normalized = ZenNumberFormat.toLatinDigits(expression).replace(/\s+/g, '');
  if (!normalized) {
    return { ok: true, value: null, error: null };
  }

  let pos = 0;
  const peek = () => normalized[pos];

  const parseNumber = (): number => {
    const start = pos;
    let seenDot = false;
    while (pos < normalized.length) {
      const ch = normalized[pos];
      if (ch >= '0' && ch <= '9') {
        pos++;
      } else if (ch === '.' && !seenDot) {
        seenDot = true;
        pos++;
      } else {
        break;
      }
    }
    if (start === pos || normalized.slice(start, pos) === '.') {
      throw new Error(`کاراکتر نامعتبر در موقعیت ${pos + 1}`);
    }
    return Number(normalized.slice(start, pos));
  };

  const parsePrimary = (): number => {
    const ch = peek();
    if (ch === '+') {
      pos++;
      return parsePrimary();
    }
    if (ch === '-') {
      pos++;
      return -parsePrimary();
    }
    if (ch === '(') {
      pos++;
      const inner = parseAddSub();
      if (peek() !== ')') {
        throw new Error('پرانتز بسته نشده است');
      }
      pos++;
      return inner;
    }
    return parseNumber();
  };

  const parsePower = (): number => {
    const base = parsePrimary();
    if (peek() === '^') {
      pos++;
      const exp = parsePower();
      return Math.pow(base, exp);
    }
    return base;
  };

  const parseMulDiv = (): number => {
    let left = parsePower();
    while (pos < normalized.length) {
      const op = peek();
      if (op === '*' || op === '/' || op === '%') {
        pos++;
        const right = parsePower();
        if ((op === '/' || op === '%') && right === 0) {
          throw new Error('تقسیم بر صفر مجاز نیست');
        }
        left = op === '*' ? left * right : op === '/' ? left / right : left % right;
      } else {
        break;
      }
    }
    return left;
  };

  const parseAddSub = (): number => {
    let left = parseMulDiv();
    while (pos < normalized.length) {
      const op = peek();
      if (op === '+' || op === '-') {
        pos++;
        const right = parseMulDiv();
        left = op === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  };

  try {
    const result = parseAddSub();
    if (pos < normalized.length) {
      throw new Error(`عملگر یا کاراکتر غیرمنتظره: ${normalized[pos]}`);
    }
    if (!Number.isFinite(result)) {
      throw new Error('نتیجه خارج از بازه عددی است');
    }
    return { ok: true, value: Number(result.toPrecision(12)), error: null };
  } catch (err) {
    return {
      ok: false,
      value: null,
      error: err instanceof Error ? err.message : 'فرمول نامعتبر است',
    };
  }
}

/**
 * <zen-formula-input> - Safe math expression input displaying live evaluated result.
 */
export class ZenFormulaInput extends ZenBaseElement {
  static observedAttributes = ['value', 'placeholder'];

  private inputEl: HTMLInputElement | null = null;
  private resultEl: HTMLSpanElement | null = null;
  private errorEl: HTMLDivElement | null = null;

  get value(): string {
    return this.inputEl?.value ?? this.getAttribute('value') ?? '';
  }

  set value(val: string) {
    this.setAttribute('value', val);
    if (this.inputEl) {
      this.inputEl.value = val;
      this.recompute(false);
    }
  }

  connectedCallback(): void {
    if (typeof document === 'undefined') return;
    if (!this.inputEl) this.render();
    this.recompute(false);
  }

  attributeChangedCallback(name: string, _old: string | null, next: string | null): void {
    if (!this.inputEl) return;
    if (name === 'value' && next !== null && this.inputEl.value !== next) {
      this.inputEl.value = next;
      this.recompute(false);
    }
    if (name === 'placeholder') {
      this.inputEl.placeholder = next ?? '';
    }
  }

  private render(): void {
    this.style.display = 'block';

    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;';

    const box = document.createElement('div');
    box.style.cssText = [
      'display:flex',
      'align-items:center',
      'gap:8px',
      'padding:0 12px',
      'min-height:44px',
      'border:1px solid var(--zen-border, #cbd5e1)',
      'border-radius:10px',
      'background:var(--zen-surface, #ffffff)',
      'color:var(--zen-text, #0f172a)',
    ].join(';');

    const input = document.createElement('input');
    input.type = 'text';
    input.dir = 'ltr';
    input.placeholder = this.getAttribute('placeholder') || '(1200 + 350) * 1.09';
    input.value = this.getAttribute('value') || '';
    input.setAttribute('aria-label', 'ورودی فرمول ریاضی');
    input.style.cssText = [
      'flex:1',
      'min-width:0',
      'border:none',
      'background:transparent',
      'color:inherit',
      'font-family:monospace',
      'font-size:14px',
      'outline:none',
    ].join(';');

    const result = document.createElement('span');
    result.dir = 'ltr';
    result.style.cssText = [
      'font-family:monospace',
      'font-size:13px',
      'font-weight:600',
      'font-variant-numeric:tabular-nums',
      'color:var(--zen-primary-500, #4f46e5)',
      'white-space:nowrap',
    ].join(';');

    const err = document.createElement('div');
    err.setAttribute('role', 'alert');
    err.style.cssText = 'font-size:12px;color:#dc2626;display:none;';

    input.addEventListener('input', () => this.recompute(true));

    box.append(input, result);
    wrap.append(box, err);
    this.replaceChildren(wrap);

    this.inputEl = input;
    this.resultEl = result;
    this.errorEl = err;
  }

  private recompute(emit: boolean): void {
    if (!this.inputEl || !this.resultEl || !this.errorEl) return;
    const res = evaluateFormula(this.inputEl.value);
    if (res.ok) {
      this.errorEl.style.display = 'none';
      this.errorEl.textContent = '';
      this.resultEl.textContent = res.value !== null ? `= ${res.value.toLocaleString('en-US')}` : '';
    } else {
      this.errorEl.style.display = 'block';
      this.errorEl.textContent = res.error ?? 'خطا در فرمول';
      this.resultEl.textContent = '';
    }
    if (emit) {
      this.dispatchEvent(
        new CustomEvent('zen-formula-change', {
          detail: { expression: this.inputEl.value, ...res },
          bubbles: true,
        })
      );
    }
  }
}
