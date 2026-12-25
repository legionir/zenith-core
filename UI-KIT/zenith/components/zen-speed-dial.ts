import { ZenBaseElement } from './base-element';
import { ZenBackHandler } from '../mobile/zen-back-handler';

export interface ZenSpeedDialAction {
  readonly id: string;
  readonly label: string;
  readonly icon: string;
}

/**
 * <zen-speed-dial> - Expandable floating action button supporting linear
 * and radial layouts, Escape and Android back-button dismissal.
 */
export class ZenSpeedDial extends ZenBaseElement {
  static observedAttributes = ['icon', 'layout'];

  private _actions: ZenSpeedDialAction[] = [];
  private open = false;
  private unregisterBack: (() => void) | null = null;
  private boundKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && this.open) {
      this.setOpen(false);
    }
  };

  get actions(): ZenSpeedDialAction[] {
    return this._actions;
  }

  set actions(value: ZenSpeedDialAction[]) {
    this._actions = Array.isArray(value) ? value : [];
    this.render();
  }

  connectedCallback(): void {
    if (typeof document === 'undefined') return;
    document.addEventListener('keydown', this.boundKey);
    this.render();
  }

  disconnectedCallback(): void {
    if (typeof document === 'undefined') return;
    document.removeEventListener('keydown', this.boundKey);
    this.unregisterBack?.();
    this.unregisterBack = null;
  }

  attributeChangedCallback(): void {
    this.render();
  }

  private setOpen(next: boolean): void {
    if (this.open === next) return;
    this.open = next;
    if (next) {
      this.unregisterBack = ZenBackHandler.register(() => {
        this.setOpen(false);
        return true;
      });
    } else {
      this.unregisterBack?.();
      this.unregisterBack = null;
    }
    this.render();
  }

  private render(): void {
    if (typeof document === 'undefined') return;
    this.style.display = 'inline-block';
    this.style.position = 'relative';

    const layout = this.getAttribute('layout') === 'radial' ? 'radial' : 'linear';
    const root = document.createElement('div');
    root.style.cssText = 'position:relative;display:inline-flex;align-items:center;justify-content:center;';

    if (this.open) {
      this._actions.forEach((act, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.title = act.label;
        btn.setAttribute('aria-label', act.label);
        let transform = '';
        if (layout === 'radial') {
          const count = Math.max(1, this._actions.length);
          const angle = ((idx / Math.max(1, count - 1)) * 90) * (Math.PI / 180);
          const r = 68;
          const x = Math.round(Math.cos(angle) * r);
          const y = Math.round(Math.sin(angle) * r);
          transform = `translate(${-x}px, ${-y}px)`;
        } else {
          transform = `translateY(${-(idx + 1) * 52}px)`;
        }

        btn.style.cssText = [
          'position:absolute',
          'width:44px',
          'height:44px',
          'border-radius:999px',
          'border:1px solid var(--zen-border, #cbd5e1)',
          'background:var(--zen-surface, #ffffff)',
          'color:var(--zen-text, #0f172a)',
          'display:inline-flex',
          'align-items:center',
          'justify-content:center',
          'cursor:pointer',
          'box-shadow:0 6px 16px rgba(15,23,42,0.16)',
          `transform:${transform}`,
          'transition:transform 160ms ease',
          'z-index:20',
        ].join(';');

        const ic = document.createElement('span');
        ic.className = 'material-icons';
        ic.textContent = act.icon;
        ic.style.fontSize = '20px';
        btn.appendChild(ic);

        btn.addEventListener('click', () => {
          this.dispatchEvent(new CustomEvent('zen-action', { detail: { action: act }, bubbles: true }));
          this.setOpen(false);
        });
        root.appendChild(btn);
      });
    }

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.setAttribute('aria-expanded', String(this.open));
    trigger.setAttribute('aria-label', this.open ? 'بستن اقدامات سریع' : 'باز کردن اقدامات سریع');
    trigger.style.cssText = [
      'width:52px',
      'height:52px',
      'border-radius:999px',
      'border:none',
      'background:var(--zen-primary-500, #4f46e5)',
      'color:#ffffff',
      'display:inline-flex',
      'align-items:center',
      'justify-content:center',
      'cursor:pointer',
      'box-shadow:0 10px 24px rgba(79,70,229,0.35)',
      'position:relative',
      'z-index:21',
    ].join(';');

    const icon = document.createElement('span');
    icon.className = 'material-icons';
    icon.textContent = this.open ? 'close' : (this.getAttribute('icon') || 'add');
    icon.style.fontSize = '24px';
    trigger.appendChild(icon);
    trigger.addEventListener('click', () => this.setOpen(!this.open));

    root.appendChild(trigger);
    this.replaceChildren(root);
  }
}
