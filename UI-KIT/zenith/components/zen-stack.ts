import { ZenBaseElement } from './base-element';
export class ZenStack extends ZenBaseElement {
  static get observedAttributes() {
    return ['direction', 'gap', 'align', 'justify'];
  }

  connectedCallback() {
    this.setupStack();
  }

  attributeChangedCallback() {
    this.setupStack();
  }

  setupStack() {
    this.style.display = 'flex';
    this.style.flexDirection = this.getAttribute('direction') || 'column';
    this.style.gap = this.getAttribute('gap') || '1rem';
    this.style.alignItems = this.getAttribute('align') || 'stretch';
    this.style.justifyContent = this.getAttribute('justify') || 'flex-start';
  }
}
