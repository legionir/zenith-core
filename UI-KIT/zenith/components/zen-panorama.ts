import { ZenBaseElement, sanitizeUrl } from './base-element';

/**
 * <zen-panorama> - Interactive equirectangular 360° image viewer with
 * pointer drag pan, wheel zoom, and keyboard arrow controls.
 */
export class ZenPanorama extends ZenBaseElement {
  static observedAttributes = ['src', 'alt', 'height'];

  private stage: HTMLDivElement | null = null;
  private posX = 50; // %
  private posY = 50; // %
  private zoom = 140; // %
  private dragging = false;
  private lastX = 0;
  private lastY = 0;

  connectedCallback(): void {
    if (typeof document === 'undefined') return;
    if (!this.stage) this.render();
    this.syncBackground();
  }

  attributeChangedCallback(): void {
    if (!this.stage) return;
    this.syncBackground();
  }

  private render(): void {
    this.style.display = 'block';

    const height = this.getAttribute('height') || '260px';
    const stage = document.createElement('div');
    stage.tabIndex = 0;
    stage.setAttribute('role', 'img');
    stage.setAttribute('aria-label', this.getAttribute('alt') || 'نمای پانوراما ۳۶۰ درجه');
    stage.style.cssText = [
      'position:relative',
      'width:100%',
      `height:${height}`,
      'border-radius:12px',
      'border:1px solid var(--zen-border, #cbd5e1)',
      'overflow:hidden',
      'cursor:grab',
      'user-select:none',
      'touch-action:none',
      'display:flex',
      'align-items:center',
      'justify-content:center',
      'background-repeat:repeat-x',
      'background-color:#0f172a',
      'color:#e2e8f0',
    ].join(';');

    const hint = document.createElement('span');
    hint.textContent = 'برای چرخش بکشید · اسکرول برای بزرگ‌نمایی';
    hint.style.cssText =
      'position:absolute;bottom:10px;inset-inline-start:12px;font-size:11px;padding:4px 10px;border-radius:6px;background:rgba(15,23,42,0.68);color:#f8fafc;pointer-events:none;';
    stage.appendChild(hint);

    stage.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      stage.style.cursor = 'grabbing';
      stage.setPointerCapture(e.pointerId);
    });

    stage.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.posX = (this.posX - dx * 0.25 + 100) % 100;
      this.posY = Math.min(100, Math.max(0, this.posY - dy * 0.2));
      this.syncBackground();
    });

    const endDrag = () => {
      this.dragging = false;
      stage.style.cursor = 'grab';
    };
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    stage.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.zoom = Math.min(260, Math.max(100, this.zoom - e.deltaY * 0.1));
        this.syncBackground();
      },
      { passive: false }
    );

    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') this.posX = (this.posX + 5) % 100;
      else if (e.key === 'ArrowLeft') this.posX = (this.posX - 5 + 100) % 100;
      else if (e.key === 'ArrowUp') this.posY = Math.max(0, this.posY - 5);
      else if (e.key === 'ArrowDown') this.posY = Math.min(100, this.posY + 5);
      else return;
      e.preventDefault();
      this.syncBackground();
    });

    this.stage = stage;
    this.replaceChildren(stage);
  }

  private syncBackground(): void {
    if (!this.stage) return;
    const raw = this.getAttribute('src');
    const safe = raw ? sanitizeUrl(raw, '') : '';
    const height = this.getAttribute('height') || '260px';
    this.stage.style.height = height;

    if (safe) {
      this.stage.style.backgroundImage = `url("${safe.replace(/"/g, '%22')}")`;
      this.stage.style.backgroundSize = `auto ${this.zoom}%`;
      this.stage.style.backgroundPosition = `${this.posX}% ${this.posY}%`;
    } else {
      this.stage.style.backgroundImage =
        'linear-gradient(120deg, #1e293b 0%, #334155 25%, #0f172a 50%, #312e81 75%, #1e293b 100%)';
      this.stage.style.backgroundSize = `${this.zoom * 2}% ${this.zoom}%`;
      this.stage.style.backgroundPosition = `${this.posX}% ${this.posY}%`;
    }
  }
}
