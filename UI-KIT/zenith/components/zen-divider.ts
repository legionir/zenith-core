import { ZenBaseElement } from './base-element';
export class ZenDivider extends ZenBaseElement {
  static get observedAttributes() {
    return ['vertical', 'spacing'];
  }

  connectedCallback() {
    this.setupDivider();
  }

  attributeChangedCallback() {
    this.setupDivider();
  }

  setupDivider() {
    const vertical = this.hasAttribute('vertical');
    this.style.display = 'block';
    this.style.backgroundColor = 'var(--zen-border-color, #27272A)';
    const spacing = this.getAttribute('spacing') || '1rem';
    
    if (vertical) {
      this.style.width = '1px';
      this.style.height = '100%';
      this.style.margin = "0 " + spacing;
    } else {
      this.style.height = '1px';
      this.style.width = '100%';
      this.style.margin = spacing + " 0";
    }
  }
}

