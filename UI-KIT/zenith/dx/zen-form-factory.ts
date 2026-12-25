import { ZenHaptics } from '../services/zen-haptics';
import { ZenBaseElement } from '../components/base-element';

export interface ZenFormFieldConfig {
  type: 'input' | 'textarea' | 'checkbox' | 'select';
  name: string;
  label: string;
  inputType?: string;
  placeholder?: string;
  rules?: string;
  prefix?: string;
  autofocus?: boolean;
  showStrengthMeter?: boolean;
  persist?: { key: string; storage: 'local' | 'session' };
  options?: { label: string; value: string }[];
  defaultValue?: string | boolean;
}

export interface ZenFormActionConfig {
  type: 'submit' | 'button' | 'link';
  label: string;
  href?: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  align?: 'start' | 'center' | 'end';
  fullWidth?: boolean;
  haptic?: 'light' | 'medium' | 'heavy' | 'success' | 'error';
  loadingText?: string;
}

export interface ZenFormFactoryConfig {
  id: string;
  layout?: 'stack' | 'grid';
  gap?: number;
  fields: ZenFormFieldConfig[];
  actions?: ZenFormActionConfig[];
  onSubmit: (data: Record<string, string | boolean>) => Promise<void> | void;
  onError?: (errors: Record<string, string>) => void;
}

export function validateZenField(value: string | boolean, rules?: string): string | null {
  if (!rules) return null;
  const str = typeof value === 'boolean' ? (value ? 'true' : '') : value.trim();
  const list = rules.split('|');

  for (const rule of list) {
    if (rule === 'required' && !str) {
      return 'این فیلد الزامی است';
    }
    if (rule.startsWith('minLength:')) {
      const min = parseInt(rule.split(':')[1] || '0', 10);
      if (str.length < min) {
        return `حداقل ${min} کاراکتر وارد کنید`;
      }
    }
    if (rule.startsWith('maxLength:')) {
      const max = parseInt(rule.split(':')[1] || '0', 10);
      if (str.length > max) {
        return `حداکثر ${max} کاراکتر مجاز است`;
      }
    }
    if (rule.startsWith('pattern:')) {
      const pattern = rule.slice('pattern:'.length);
      if (str && !new RegExp(pattern).test(str)) {
        return 'قالب مقدار وارد شده صحیح نیست';
      }
    }
  }
  return null;
}

export function scorePasswordStrength(value: string): { score: 0 | 1 | 2 | 3 | 4; label: string } {
  if (!value) return { score: 0, label: 'خالی' };
  let score = 0;
  if (value.length >= 6) score += 1;
  if (value.length >= 10) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value) || /[^A-Za-z0-9]/.test(value)) score += 1;
  const clamped = Math.min(4, score) as 0 | 1 | 2 | 3 | 4;
  const labels = ['بسیار ضعیف', 'ضعیف', 'متوسط', 'خوب', 'قوی'];
  return { score: clamped, label: labels[clamped] };
}

function readStorage(type: 'local' | 'session', key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return (type === 'local' ? window.localStorage : window.sessionStorage).getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(type: 'local' | 'session', key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    (type === 'local' ? window.localStorage : window.sessionStorage).setItem(key, value);
  } catch {
    // Storage blocked
  }
}

function triggerHaptic(kind?: ZenFormActionConfig['haptic']): void {
  if (!kind) return;
  try {
    ZenHaptics.vibrate(kind);
  } catch {
    // Haptics unsupported
  }
}

/**
 * ZenFormFactory - Schema-driven accessible form builder with validation,
 * persistence, password strength meter, haptics, and loading submit states.
 */
export class ZenFormFactory {
  static create(config: ZenFormFactoryConfig) {
    const validate = (data: Record<string, string | boolean>): Record<string, string> => {
      const errors: Record<string, string> = {};
      for (const field of config.fields) {
        const err = validateZenField(data[field.name] ?? '', field.rules);
        if (err) errors[field.name] = err;
      }
      return errors;
    };

    const mount = (container: HTMLElement): (() => void) => {
      const form = document.createElement('form');
      form.id = config.id;
      form.noValidate = true;
      const gapPx = (config.gap ?? 3.5) * 4;
      form.style.cssText =
        config.layout === 'grid'
          ? `display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:${gapPx}px;width:100%;`
          : `display:flex;flex-direction:column;gap:${gapPx}px;width:100%;`;

      const inputs = new Map<string, HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>();
      const errorEls = new Map<string, HTMLElement>();
      const submitBtns: { el: HTMLButtonElement; act: ZenFormActionConfig }[] = [];

      for (const field of config.fields) {
        const wrapper = document.createElement('div');
        wrapper.style.cssText = 'display:flex;flex-direction:column;gap:6px;';

        const label = document.createElement('label');
        label.htmlFor = `${config.id}-${field.name}`;
        label.textContent = field.label;
        label.style.cssText = 'font-size:13px;font-weight:500;color:var(--zen-text);';

        const persisted = field.persist ? readStorage(field.persist.storage, field.persist.key) : null;

        let control: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
        if (field.type === 'textarea') {
          control = document.createElement('textarea');
          control.rows = 3;
        } else if (field.type === 'select') {
          control = document.createElement('select');
          (field.options || []).forEach((opt) => {
            const o = document.createElement('option');
            o.value = opt.value;
            o.textContent = opt.label;
            control.appendChild(o);
          });
        } else {
          const inp = document.createElement('input');
          inp.type = field.type === 'checkbox' ? 'checkbox' : (field.inputType || 'text');
          if (field.type === 'checkbox') {
            inp.checked = persisted !== null ? persisted === 'true' : field.defaultValue === true;
          }
          if (field.placeholder) inp.placeholder = field.placeholder;
          if (field.autofocus) inp.autofocus = true;
          control = inp;
        }

        control.id = `${config.id}-${field.name}`;
        control.name = field.name;

        if (field.type !== 'checkbox') {
          control.style.cssText =
            'width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--zen-border);background:var(--zen-surface);color:var(--zen-text);font-size:14px;outline:none;box-sizing:border-box;';
          if (persisted !== null) {
            control.value = persisted;
          } else if (typeof field.defaultValue === 'string') {
            control.value = field.defaultValue;
          }
          wrapper.appendChild(label);
          if (field.prefix) {
            const box = document.createElement('div');
            box.style.cssText = 'display:flex;align-items:center;gap:6px;';
            const pre = document.createElement('span');
            pre.textContent = field.prefix;
            pre.dir = 'ltr';
            pre.style.cssText =
              'padding:10px 12px;border-radius:10px;border:1px solid var(--zen-border);font-size:13px;font-family:monospace;color:var(--zen-text-muted);';
            box.append(control, pre);
            wrapper.appendChild(box);
          } else {
            wrapper.appendChild(control);
          }
        } else {
          const row = document.createElement('div');
          row.style.cssText = 'display:flex;align-items:center;gap:8px;';
          row.append(control, label);
          wrapper.appendChild(row);
        }

        if (field.persist) {
          const persistCfg = field.persist;
          control.addEventListener('input', () => {
            const val =
              control instanceof HTMLInputElement && control.type === 'checkbox'
                ? String(control.checked)
                : control.value;
            writeStorage(persistCfg.storage, persistCfg.key, val);
          });
        }

        if (field.showStrengthMeter && field.inputType === 'password') {
          const meterWrap = document.createElement('div');
          meterWrap.style.cssText = 'display:flex;align-items:center;gap:8px;';
          const barBg = document.createElement('div');
          barBg.style.cssText = 'flex:1;height:4px;border-radius:999px;background:var(--zen-border);overflow:hidden;';
          const barFill = document.createElement('div');
          barFill.style.cssText = 'height:100%;width:0%;transition:width 180ms ease,background 180ms ease;';
          barBg.appendChild(barFill);
          const text = document.createElement('span');
          text.style.cssText = 'font-size:11px;color:var(--zen-text-muted);min-width:64px;';
          const colors = ['#ef4444', '#f97316', '#f59e0b', '#22c55e', '#10b981'];
          const updateMeter = () => {
            const res = scorePasswordStrength(control.value);
            barFill.style.width = `${(res.score / 4) * 100}%`;
            barFill.style.background = colors[res.score];
            text.textContent = res.label;
          };
          control.addEventListener('input', updateMeter);
          updateMeter();
          meterWrap.append(barBg, text);
          wrapper.appendChild(meterWrap);
        }

        const errEl = document.createElement('span');
        errEl.setAttribute('role', 'alert');
        errEl.style.cssText = 'font-size:12px;color:var(--zen-danger,#ef4444);display:none;';
        wrapper.appendChild(errEl);

        inputs.set(field.name, control);
        errorEls.set(field.name, errEl);
        form.appendChild(wrapper);
      }

      const actions = config.actions || [{ type: 'submit', label: 'ثبت', fullWidth: true }];
      for (const act of actions) {
        if (act.type === 'link') {
          const a = document.createElement('a');
          a.href = act.href || '#';
          a.textContent = act.label;
          a.style.cssText = `text-align:${act.align || 'center'};font-size:13px;color:var(--zen-primary-500,#6366f1);text-decoration:none;`;
          form.appendChild(a);
        } else {
          const btn = document.createElement('button');
          btn.type = act.type === 'submit' ? 'submit' : 'button';
          btn.textContent = act.label;
          const bg =
            act.variant === 'danger'
              ? '#ef4444'
              : act.variant === 'secondary'
                ? 'var(--zen-surface-2,#18181b)'
                : act.variant === 'ghost'
                  ? 'transparent'
                  : 'var(--zen-primary-500,#6366f1)';
          const fg = act.variant === 'ghost' ? 'var(--zen-text)' : '#fff';
          btn.style.cssText = `padding:10px 16px;border-radius:10px;border:none;cursor:pointer;font-weight:600;background:${bg};color:${fg};${act.fullWidth ? 'width:100%;' : ''}`;
          form.appendChild(btn);
          if (act.type === 'submit') submitBtns.push({ el: btn, act });
        }
      }

      const onSubmit = async (e: SubmitEvent) => {
        e.preventDefault();
        const data: Record<string, string | boolean> = {};
        inputs.forEach((ctrl, name) => {
          data[name] = ctrl instanceof HTMLInputElement && ctrl.type === 'checkbox' ? ctrl.checked : ctrl.value;
        });

        const errors = validate(data);
        errorEls.forEach((el, name) => {
          if (errors[name]) {
            el.textContent = errors[name];
            el.style.display = 'block';
          } else {
            el.textContent = '';
            el.style.display = 'none';
          }
        });

        if (Object.keys(errors).length > 0) {
          triggerHaptic('error');
          config.onError?.(errors);
          return;
        }

        submitBtns.forEach(({ el, act }) => {
          el.disabled = true;
          if (act.loadingText) el.textContent = act.loadingText;
          triggerHaptic(act.haptic);
        });

        try {
          await config.onSubmit(data);
        } finally {
          submitBtns.forEach(({ el, act }) => {
            el.disabled = false;
            el.textContent = act.label;
          });
        }
      };

      form.addEventListener('submit', onSubmit);
      container.replaceChildren(form);

      return () => {
        form.removeEventListener('submit', onSubmit);
        form.remove();
      };
    };

    return { validate, mount };
  }
}

export class ZenFormFactoryElement extends ZenBaseElement {
  private dispose: (() => void) | null = null;
  private _config: ZenFormFactoryConfig | null = null;

  get config(): ZenFormFactoryConfig | null {
    return this._config;
  }

  set config(cfg: ZenFormFactoryConfig | null) {
    this._config = cfg;
    this.remount();
  }

  connectedCallback(): void {
    this.remount();
  }

  disconnectedCallback(): void {
    this.dispose?.();
    this.dispose = null;
  }

  private remount(): void {
    if (typeof document === 'undefined') return;
    this.dispose?.();
    this.dispose = null;
    if (this._config) {
      this.dispose = ZenFormFactory.create(this._config).mount(this);
    }
  }
}
