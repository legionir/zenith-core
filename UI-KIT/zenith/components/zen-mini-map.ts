import { ZenBaseElement } from './base-element';

export interface ZenMiniMapSection {
  readonly id: string;
  readonly label: string;
  readonly ratio?: number;
}

/**
 * <zen-mini-map> - Scaled structural overview rail synchronized with a scroll
 * container via click/drag or programmatic section updates.
 */
export class ZenMiniMap extends ZenBaseElement {
  static observedAttributes = ['target'];

  private _sections: ZenMiniMapSection[] = [];
  private viewport: HTMLDivElement | null = null;
  private rail: HTMLDivElement | null = null;
  private scrollTarget: HTMLElement | null = null;
  private boundScroll = () => this.syncViewport();
  private dragging = false;

  get sections(): ZenMiniMapSection[] {
    return this._sections;
  }

  set sections(list: ZenMiniMapSection[]) {
    this._sections = Array.isArray(list) ? list : [];
    this.render();
  }

  connectedCallback(): void {
    if (typeof document === 'undefined') return;
    this.bindTarget();
    this.render();
  }

  disconnectedCallback(): void {
    this.unbindTarget();
  }

  attributeChangedCallback(name: string): void {
    if (name === 'target' && typeof document !== 'undefined') {
      this.unbindTarget();
      this.bindTarget();
      this.syncViewport();
    }
  }

  private bindTarget(): void {
    const sel = this.getAttribute('target');
    if (!sel) return;
    const el = document.querySelector<HTMLElement>(sel);
    if (el) {
      this.scrollTarget = el;
      el.addEventListener('scroll', this.boundScroll, { passive: true });
    }
  }

  private unbindTarget(): void {
    this.scrollTarget?.removeEventListener('scroll', this.boundScroll);
    this.scrollTarget = null;
  }

  private render(): void {
    if (typeof document === 'undefined') return;
    this.style.display = 'block';

    const rail = document.createElement('div');
    rail.setAttribute('role', 'navigation');
    rail.setAttribute('aria-label', 'نقشه کوچک صفحه');
    rail.style.cssText = [
      'position:relative',
      'width:100%',
      'min-height:140px',
      'padding:8px',
      'border-radius:10px',
      'border:1px solid var(--zen-border, #cbd5e1)',
      'background:var(--zen-surface, #ffffff)',
      'color:var(--zen-text, #0f172a)',
      'display:flex',
      'flex-direction:column',
      'gap:5px',
      'cursor:pointer',
      'user-select:none',
      'overflow:hidden',
      'box-sizing:border-box',
    ].join(';');

    const items = this._sections.length > 0
      ? this._sections
      : [
          { id: '1', label: 'بخش ۱', ratio: 1 },
          { id: '2', label: 'بخش ۲', ratio: 1.4 },
          { id: '3', label: 'بخش ۳', ratio: 1 },
        ];

    for (const sec of items) {
      const block = document.createElement('div');
      block.style.cssText = [
        `flex:${sec.ratio ?? 1}`,
        'min-height:22px',
        'border-radius:5px',
        'padding:4px 6px',
        'font-size:10px',
        'background:rgba(148,163,184,0.18)',
        'display:flex',
        'align-items:center',
        'overflow:hidden',
        'white-space:nowrap',
        'text-overflow:ellipsis',
      ].join(';');
      block.textContent = sec.label;
      rail.appendChild(block);
    }

    const vp = document.createElement('div');
    vp.style.cssText = [
      'position:absolute',
      'inset-inline:4px',
      'top:4px',
      'height:36%',
      'border-radius:6px',
      'border:2px solid var(--zen-primary-500, #6366f1)',
      'background:rgba(99,102,241,0.12)',
      'pointer-events:none',
      'box-sizing:border-box',
    ].join(';');
    rail.appendChild(vp);

    const scrub = (clientY: number) => {
      const rect = rail.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientY - rect.top) / Math.max(1, rect.height)));
      if (this.scrollTarget) {
        const maxScroll = Math.max(0, this.scrollTarget.scrollHeight - this.scrollTarget.clientHeight);
        this.scrollTarget.scrollTop = ratio * maxScroll;
      } else {
        vp.style.top = `${Math.round(ratio * 64)}%`;
      }
      this.dispatchEvent(new CustomEvent('zen-minimap-seek', { detail: { ratio }, bubbles: true }));
    };

    rail.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      rail.setPointerCapture(e.pointerId);
      scrub(e.clientY);
    });
    rail.addEventListener('pointermove', (e) => {
      if (this.dragging) scrub(e.clientY);
    });
    const end = () => {
      this.dragging = false;
    };
    rail.addEventListener('pointerup', end);
    rail.addEventListener('pointercancel', end);

    this.rail = rail;
    this.viewport = vp;
    this.replaceChildren(rail);
    this.syncViewport();
  }

  private syncViewport(): void {
    if (!this.viewport || !this.scrollTarget || !this.rail) return;
    const { scrollTop, scrollHeight, clientHeight } = this.scrollTarget;
    if (scrollHeight <= 0) return;
    const hPct = Math.min(100, Math.max(12, (clientHeight / scrollHeight) * 100));
    const tPct = Math.min(100 - hPct, Math.max(0, (scrollTop / scrollHeight) * 100));
    this.viewport.style.height = `${hPct}%`;
    this.viewport.style.top = `${tPct}%`;
  }
}
