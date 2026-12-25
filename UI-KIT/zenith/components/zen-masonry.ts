import { ZenBaseElement } from './base-element';
export class ZenMasonry extends ZenBaseElement {
  observer: MutationObserver | null = null;

  static get observedAttributes() {
    return ['columns', 'gap'];
  }

  connectedCallback() {
    this.setupMasonry();
    
    // Ensure direct children break inside avoid
    if (!this.observer) {
      this.observer = new MutationObserver(() => this.updateChildren());
      this.observer.observe(this, { childList: true });
    }
  }

  disconnectedCallback() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }

  attributeChangedCallback() {
    this.setupMasonry();
  }

  setupMasonry() {
    this.style.display = 'block';
    this.style.columnCount = this.getAttribute('columns') || '3';
    this.style.columnGap = this.getAttribute('gap') || '1rem';
    this.updateChildren();
  }
  
  updateChildren() {
    Array.from(this.children).forEach(child => {
      const el = child as HTMLElement;
      el.style.breakInside = 'avoid';
      el.style.marginBottom = this.getAttribute('gap') || '1rem';
    });
  }
}
