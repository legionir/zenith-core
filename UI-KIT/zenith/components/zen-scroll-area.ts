import { ZenBaseElement } from './base-element';
export class ZenScrollArea extends ZenBaseElement {
  static get observedAttributes() {
    return ['height', 'width', 'hide-scrollbar'];
  }

  connectedCallback() {
    this.setupScrollArea();
  }

  attributeChangedCallback() {
    this.setupScrollArea();
  }

  setupScrollArea() {
    this.style.display = 'block';
    this.style.overflow = 'auto';
    this.style.height = this.getAttribute('height') || '100%';
    this.style.width = this.getAttribute('width') || '100%';
    
    if (this.hasAttribute('hide-scrollbar')) {
      this.style.scrollbarWidth = 'none';
      if (!document.getElementById('zen-scroll-area-style')) {
        const style = document.createElement('style');
        style.id = 'zen-scroll-area-style';
        style.textContent = "zen-scroll-area[hide-scrollbar]::-webkit-scrollbar { display: none; }";
        document.head.appendChild(style);
      }
    } else {
      this.style.scrollbarWidth = 'auto';
    }
  }
}

