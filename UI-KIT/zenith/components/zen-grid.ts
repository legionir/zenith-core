import { ZenBaseElement } from './base-element';
export class ZenGrid extends ZenBaseElement {
  static get observedAttributes() {
    return ['container'];
  }

  connectedCallback() {
    this.setupGrid();
  }

  attributeChangedCallback() {
    this.setupGrid();
  }

  setupGrid() {
    this.style.display = 'block';
    this.style.width = '100%';
    if (this.hasAttribute('container')) {
      this.style.maxWidth = '1200px';
      this.style.margin = '0 auto';
    } else {
      this.style.maxWidth = 'none';
      this.style.margin = '0';
    }
  }
}

export class ZenRow extends ZenBaseElement {
  static get observedAttributes() {
    return ['gap', 'align', 'justify'];
  }

  connectedCallback() {
    this.setupRow();
  }

  attributeChangedCallback() {
    this.setupRow();
  }

  setupRow() {
    this.style.display = 'flex';
    this.style.flexWrap = 'wrap';
    
    const gap = this.getAttribute('gap');
    if (gap) this.style.gap = gap;
    else this.style.gap = '0';

    const align = this.getAttribute('align');
    if (align) this.style.alignItems = align;

    const justify = this.getAttribute('justify');
    if (justify) this.style.justifyContent = justify;
  }
}

export class ZenCol extends ZenBaseElement {
  static get observedAttributes() {
    return ['span'];
  }

  connectedCallback() {
    this.setupCol();
  }

  attributeChangedCallback() {
    this.setupCol();
  }

  setupCol() {
    this.style.display = 'block';
    const span = this.getAttribute('span');
    if (span) {
      if (span === 'auto') {
        this.style.flex = '0 0 auto';
        this.style.width = 'auto';
        this.style.maxWidth = 'none';
      } else {
        const percentage = (parseInt(span, 10) / 12) * 100;
        this.style.flex = "0 0 " + percentage + "%";
        this.style.maxWidth = percentage + "%";
      }
    } else {
      this.style.flex = '1 1 0%';
      this.style.maxWidth = 'none';
    }
  }
}
