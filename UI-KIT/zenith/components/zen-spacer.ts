import { ZenBaseElement } from './base-element';
export class ZenSpacer extends ZenBaseElement {
  connectedCallback() {
    this.style.display = 'block';
    this.style.flexGrow = '1';
  }
}

