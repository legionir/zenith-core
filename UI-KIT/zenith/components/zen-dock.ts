import { ZenBaseElement } from './base-element';

export interface ZenDockItem {
  readonly id: string;
  readonly label: string;
  readonly icon: string;
  readonly active?: boolean;
}

/**
 * <zen-dock> - Dockable toolbar with magnification hover effect,
 * orientation position (bottom|top|left|right), and keyboard activation.
 */
export class ZenDock extends ZenBaseElement {
  static observedAttributes = ['position'];

  private _items: ZenDockItem[] = [];

  get items(): ZenDockItem[] {
    return this._items;
  }

  set items(value: ZenDockItem[]) {
    this._items = Array.isArray(value) ? value : [];
    this.render();
  }

  connectedCallback(): void {
    if (typeof document === 'undefined') return;
    this.render();
  }

  attributeChangedCallback(): void {
    this.render();
  }

  private render(): void {
    if (typeof document === 'undefined') return;
    this.style.display = 'inline-block';

    const pos = this.getAttribute('position') || 'bottom';
    const isVertical = pos === 'left' || pos === 'right';

    const bar = document.createElement('div');
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', 'نوار ابزار داک');
    bar.style.cssText = [
      'display:inline-flex',
      `flex-direction:${isVertical ? 'column' : 'row'}`,
      'align-items:center',
      'gap:8px',
      'padding:8px 10px',
      'border-radius:16px',
      'border:1px solid var(--zen-border, #cbd5e1)',
      'background:var(--zen-surface, #ffffff)',
      'color:var(--zen-text, #0f172a)',
      'box-shadow:0 8px 24px rgba(15,23,42,0.1)',
    ].join(';');

    const buttons: HTMLButtonElement[] = [];

    const applyMagnify = (activeIdx: number | null) => {
      buttons.forEach((btn, idx) => {
        if (activeIdx === null) {
          btn.style.transform = 'scale(1)';
          return;
        }
        const dist = Math.abs(idx - activeIdx);
        const scale = dist === 0 ? 1.24 : dist === 1 ? 1.1 : 1;
        btn.style.transform = `scale(${scale})`;
      });
    };

    this._items.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = item.label;
      btn.setAttribute('aria-label', item.label);
      btn.setAttribute('aria-pressed', String(Boolean(item.active)));
      btn.style.cssText = [
        'width:44px',
        'height:44px',
        'border-radius:12px',
        'border:1px solid transparent',
        'display:inline-flex',
        'flex-direction:column',
        'align-items:center',
        'justify-content:center',
        'position:relative',
        'cursor:pointer',
        'transition:transform 140ms ease, background 140ms ease',
        `background:${item.active ? 'rgba(99,102,241,0.16)' : 'rgba(148,163,184,0.12)'}`,
        `color:${item.active ? 'var(--zen-primary-500, #4f46e5)' : 'inherit'}`,
      ].join(';');

      const iconEl = document.createElement('span');
      iconEl.className = 'material-icons';
      iconEl.textContent = item.icon;
      iconEl.style.fontSize = '20px';
      btn.appendChild(iconEl);

      if (item.active) {
        const dot = document.createElement('span');
        dot.style.cssText =
          'position:absolute;bottom:3px;width:4px;height:4px;border-radius:999px;background:var(--zen-primary-500,#4f46e5);';
        btn.appendChild(dot);
      }

      btn.addEventListener('mouseenter', () => applyMagnify(idx));
      btn.addEventListener('focus', () => applyMagnify(idx));
      btn.addEventListener('blur', () => applyMagnify(null));
      btn.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('zen-dock-select', { detail: { item }, bubbles: true }));
      });

      buttons.push(btn);
      bar.appendChild(btn);
    });

    bar.addEventListener('mouseleave', () => applyMagnify(null));
    this.replaceChildren(bar);
  }
}
