import { ZenBaseElement } from './base-element';
export class ZenInfiniteScroll extends ZenBaseElement {
  static get observedAttributes() {
    return ['threshold', 'disabled'];
  }

  private observer!: IntersectionObserver;
  private loadingSlot!: HTMLDivElement;
  private isComplete = false;
  private triggerElement!: HTMLDivElement;

  connectedCallback() {
    this.render();
  }

  disconnectedCallback() {
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  attributeChangedCallback() {
    if (this.observer) {
      this.observer.disconnect();
      this.setupObserver();
    }
  }

  public complete() {
    this.isComplete = true;
    if (this.loadingSlot) {
      this.loadingSlot.style.display = 'none';
    }
  }

  public reset() {
    this.isComplete = false;
    if (this.loadingSlot) {
      this.loadingSlot.style.display = 'block';
    }
  }

  private render() {
    this.style.display = 'block';
    this.dir = 'rtl';
    
    const loadingEl = this.querySelector('[slot="loading"]');
    
    this.loadingSlot = document.createElement('div');
    this.loadingSlot.className = 'zen-infinite-scroll-loading w-full pt-4 pb-2';
    
    if (loadingEl) {
      this.loadingSlot.appendChild(loadingEl);
    } else {
      this.loadingSlot.innerHTML = `
        <div class="flex justify-center items-center gap-2">
          <div class="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
          <div class="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
          <div class="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
        </div>
      `;
    }

    this.triggerElement = document.createElement('div');
    this.triggerElement.className = 'zen-infinite-scroll-trigger h-[1px] w-full opacity-0 pointer-events-none mt-2';

    this.appendChild(this.triggerElement);
    this.appendChild(this.loadingSlot);

    this.setupObserver();
  }

  private setupObserver() {
    const thresholdAttr = this.getAttribute('threshold') || '10%';
    let rootMargin = '0px';
    
    if (thresholdAttr.endsWith('%') || thresholdAttr.endsWith('px')) {
      rootMargin = `0px 0px ${thresholdAttr} 0px`;
    } else {
      rootMargin = `0px 0px ${thresholdAttr}px 0px`;
    }

    this.observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry.isIntersecting && !this.isComplete && !this.hasAttribute('disabled')) {
        this.dispatchEvent(new CustomEvent('zen-infinite', { bubbles: true, composed: true }));
      }
    }, {
      root: null,
      rootMargin,
      threshold: 0
    });

    if (this.triggerElement) {
        this.observer.observe(this.triggerElement);
    }
  }
}
