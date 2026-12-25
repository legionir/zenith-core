import { ZenBaseElement } from './base-element';

/**
 * <zen-page-state> - Standard loading / loaded / empty / error state container.
 */
export class ZenPageState extends ZenBaseElement {
  static get observedAttributes(): string[] {
    return ['state', 'loading-count', 'empty-title', 'empty-subtitle', 'error-title', 'error-retry-event'];
  }

  connectedCallback(): void {
    this.render();
  }

  attributeChangedCallback(): void {
    this.render();
  }

  private render(): void {
    if (typeof document === 'undefined') return;
    const state = this.getAttribute('state') || 'loaded';

    this.querySelectorAll('[data-zen-state-view]').forEach((el) => el.remove());

    const mainSlots = Array.from(this.children).filter(
      (child) => child.getAttribute('slot') !== 'loading-item'
    ) as HTMLElement[];

    mainSlots.forEach((child) => {
      child.hidden = state !== 'loaded';
    });

    if (state === 'loaded') return;

    const panel = document.createElement('div');
    panel.setAttribute('data-zen-state-view', state);
    panel.style.cssText = 'width:100%;padding:24px 0;';

    if (state === 'loading') {
      const count = Math.max(1, parseInt(this.getAttribute('loading-count') || '3', 10));
      panel.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;width:100%;';
      for (let i = 0; i < count; i++) {
        const skel = document.createElement('div');
        skel.style.cssText =
          'height:120px;border-radius:14px;background:var(--zen-surface-3);border:1px solid var(--zen-border);opacity:0.75;';
        panel.appendChild(skel);
      }
    } else if (state === 'empty') {
      panel.style.cssText =
        'padding:40px 16px;text-align:center;border-radius:16px;border:1px dashed var(--zen-border);background:var(--zen-surface-2);';
      const title = document.createElement('div');
      title.textContent = this.getAttribute('empty-title') || 'موردی یافت نشد';
      title.style.cssText = 'font-weight:600;color:var(--zen-text);margin-bottom:6px;';
      panel.appendChild(title);
      const sub = this.getAttribute('empty-subtitle');
      if (sub) {
        const s = document.createElement('div');
        s.textContent = sub;
        s.style.cssText = 'font-size:13px;color:var(--zen-text-muted);';
        panel.appendChild(s);
      }
    } else if (state === 'error') {
      panel.style.cssText =
        'padding:32px 16px;text-align:center;border-radius:16px;border:1px solid var(--zen-danger,#ef4444);background:var(--zen-surface-2);';
      const title = document.createElement('div');
      title.textContent = this.getAttribute('error-title') || 'خطا در بارگذاری اطلاعات';
      title.style.cssText = 'font-weight:600;color:var(--zen-danger,#ef4444);margin-bottom:12px;';
      panel.appendChild(title);

      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.textContent = 'تلاش مجدد';
      retryBtn.style.cssText =
        'padding:8px 18px;border-radius:10px;border:none;background:var(--zen-primary-500,#6366f1);color:#fff;font-weight:600;cursor:pointer;';
      retryBtn.addEventListener('click', () => {
        const evtName = this.getAttribute('error-retry-event') || 'zen-retry';
        this.dispatchEvent(new CustomEvent(evtName, { bubbles: true, composed: true }));
      });
      panel.appendChild(retryBtn);
    }

    this.appendChild(panel);
  }
}
