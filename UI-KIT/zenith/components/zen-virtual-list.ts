import { ZenBaseElement } from './base-element';
export class ZenVirtualList extends ZenBaseElement {
  static get observedAttributes() {
    return ['item-height', 'height'];
  }

  private _items: unknown[] = [];
  private _renderItem: (item: unknown, index: number) => string = () => '';
  
  private container!: HTMLElement;
  private content!: HTMLElement;
  
  private startIndex = 0;
  private endIndex = 0;
  
  private itemHeight = 64;
  private listHeight = 400;

  get items() {
    return this._items;
  }

  set items(value: unknown[]) {
    this._items = value;
    this.updateHeight();
    this.renderVisible();
  }

  get renderItem() {
    return this._renderItem;
  }

  set renderItem(value: (item: unknown, index: number) => string) {
    this._renderItem = value;
    this.renderVisible();
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (name === 'item-height') {
      this.itemHeight = parseInt(newValue, 10) || 64;
      this.updateHeight();
      this.renderVisible();
    } else if (name === 'height') {
       if (this.container) {
          this.container.style.height = newValue;
          this.listHeight = this.container.clientHeight || parseInt(newValue, 10) || 400;
          this.renderVisible();
       }
    }
  }

  private render() {
    this.style.display = 'block';
    this.style.width = '100%';
    
    this.itemHeight = parseInt(this.getAttribute('item-height') || '64', 10);
    const heightAttr = this.getAttribute('height') || '400px';

    this.container = document.createElement('div');
    this.container.className = 'zen-virtual-list-container relative overflow-y-auto overflow-x-hidden w-full';
    this.container.style.height = heightAttr;
    this.container.dir = 'rtl';

    this.content = document.createElement('div');
    this.content.className = 'zen-virtual-list-content w-full absolute top-0 left-0 right-0';
    
    this.container.appendChild(this.content);
    
    this.container.addEventListener('scroll', this.handleScroll.bind(this));
    
    this.innerHTML = '';
    this.appendChild(this.container);

    setTimeout(() => {
      this.listHeight = this.container.clientHeight || parseInt(heightAttr, 10) || 400;
      this.updateHeight();
      this.renderVisible();
    }, 0);
  }

  private updateHeight() {
    if (this.container && this.content && this._items) {
      const totalHeight = this._items.length * this.itemHeight;
      let phantom = this.container.querySelector('.zen-virtual-list-phantom') as HTMLElement;
      if (!phantom) {
        phantom = document.createElement('div');
        phantom.className = 'zen-virtual-list-phantom absolute top-0 left-0 w-full pointer-events-none opacity-0';
        this.container.appendChild(phantom);
      }
      phantom.style.height = `${totalHeight}px`;
    }
  }

  private handleScroll() {
    this.renderVisible();
  }

  private renderVisible() {
    if (!this.container || !this.content || !this._items) return;
    
    const scrollTop = this.container.scrollTop;
    
    const visibleCount = Math.ceil(this.listHeight / this.itemHeight);
    
    let newStartIndex = Math.floor(scrollTop / this.itemHeight) - 2;
    newStartIndex = Math.max(0, newStartIndex);
    
    let newEndIndex = newStartIndex + visibleCount + 4;
    newEndIndex = Math.min(this._items.length - 1, newEndIndex);

    if (newStartIndex === this.startIndex && newEndIndex === this.endIndex && this.content.children.length > 0) {
       return;
    }

    this.startIndex = newStartIndex;
    this.endIndex = newEndIndex;

    const visibleItems = this._items.slice(this.startIndex, this.endIndex + 1);
    
    const offsetY = this.startIndex * this.itemHeight;
    this.content.style.transform = `translateY(${offsetY}px)`;
    
    let html = '';
    visibleItems.forEach((item, i) => {
      html += this._renderItem(item, this.startIndex + i);
    });
    
    this.content.innerHTML = html;
  }
}
