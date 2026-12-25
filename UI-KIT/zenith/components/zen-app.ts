import { zenCore } from '../core/zen-core';
import { ZenBaseElement } from './base-element';

export class ZenApp extends ZenBaseElement {
  static get observedAttributes(): string[] {
    return ['theme', 'rtl'];
  }

  connectedCallback(): void {
    this.setupApp();
  }

  attributeChangedCallback(): void {
    this.setupApp();
  }

  setupApp(): void {
    const themeAttr = this.getAttribute('theme');
    const isRtl = this.getAttribute('rtl') === 'true';

    if (themeAttr === 'dark' || themeAttr === 'light' || themeAttr === 'auto' || themeAttr === 'system') {
      zenCore.setConfig({ theme: themeAttr, rtl: isRtl });
    }

    this.className =
      'block min-h-[var(--zen-viewport-height,100dvh)] font-sans transition-colors duration-300 w-full max-w-full overflow-x-hidden bg-[var(--zen-surface)] text-[var(--zen-text)]';

    if (isRtl) {
      this.setAttribute('dir', 'rtl');
    } else {
      this.removeAttribute('dir');
    }
  }
}
