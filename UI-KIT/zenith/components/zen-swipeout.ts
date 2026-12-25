import { ZenBaseElement } from './base-element';
export class ZenSwipeout extends ZenBaseElement {
  static get observedAttributes() {
    return ['right-actions', 'left-actions'];
  }

  private startX = 0;
  private currentX = 0;
  private isSwiping = false;
  private container!: HTMLElement;
  private leftActionsWidth = 0;
  private rightActionsWidth = 0;

  connectedCallback() {
    this.render();
    this.setupListeners();
  }

  attributeChangedCallback(): void {
    if (this.container) {
      this.render();
    }
  }

  disconnectedCallback() {
    this.removeListeners();
  }

  private render() {
    this.className = 'block relative overflow-hidden w-full';
    this.style.touchAction = 'pan-y';

    // We will wrap the existing children in a sliding container
    let container = this.querySelector(':scope > .zen-swipeout-content') as HTMLElement;
    if (!container) {
      container = document.createElement('div');
      container.className = 'zen-swipeout-content relative z-10 w-full transition-transform duration-200 ease-out flex';
      
      while (this.firstChild) {
        container.appendChild(this.firstChild);
      }
      this.appendChild(container);
    }
    this.container = container;

    // We expect the user to provide `.zen-swipeout-left` and `.zen-swipeout-right` elements inside or we handle slots.
    // Let's use attributes or just expect internal structure.
    // The preferred way in web components without shadow DOM is just finding elements.
    const leftActions = this.querySelector('.zen-swipeout-left') as HTMLElement;
    const rightActions = this.querySelector('.zen-swipeout-right') as HTMLElement;

    if (leftActions) {
      leftActions.classList.add('absolute', 'top-0', 'left-0', 'h-full', 'z-0', 'flex');
      // Append it to this element directly to sit behind
      this.insertBefore(leftActions, container);
    }
    
    if (rightActions) {
      rightActions.classList.add('absolute', 'top-0', 'right-0', 'h-full', 'z-0', 'flex');
      // Append it to this element directly to sit behind
      this.insertBefore(rightActions, container);
    }
  }

  private handleTouchStart = (e: TouchEvent | MouseEvent) => {
    this.isSwiping = true;
    this.startX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    this.container.style.transition = 'none';

    const leftActions = this.querySelector('.zen-swipeout-left') as HTMLElement;
    const rightActions = this.querySelector('.zen-swipeout-right') as HTMLElement;

    this.leftActionsWidth = leftActions ? leftActions.offsetWidth : 0;
    this.rightActionsWidth = rightActions ? rightActions.offsetWidth : 0;
  };

  private handleTouchMove = (e: TouchEvent | MouseEvent) => {
    if (!this.isSwiping) return;

    const x = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const deltaX = x - this.startX;

    // Resistance function
    const resistance = (value: number) => value * 0.5;

    let translateX = this.currentX + deltaX;

    if (translateX > 0 && this.leftActionsWidth === 0) {
      translateX = resistance(translateX);
    } else if (translateX < 0 && this.rightActionsWidth === 0) {
      translateX = resistance(translateX);
    } else if (translateX > this.leftActionsWidth) {
      translateX = this.leftActionsWidth + resistance(translateX - this.leftActionsWidth);
    } else if (translateX < -this.rightActionsWidth) {
      translateX = -this.rightActionsWidth + resistance(translateX + this.rightActionsWidth);
    }

    this.container.style.transform = `translateX(${translateX}px)`;
  };

  private handleTouchEnd = (e: TouchEvent | MouseEvent) => {
    if (!this.isSwiping) return;
    this.isSwiping = false;
    this.container.style.transition = 'transform 0.2s ease-out';

    const x = 'changedTouches' in e ? e.changedTouches[0].clientX : e.clientX;
    const deltaX = x - this.startX;
    let finalX = this.currentX + deltaX;

    const threshold = 40;

    if (finalX > threshold && this.leftActionsWidth > 0) {
      finalX = this.leftActionsWidth;
    } else if (finalX < -threshold && this.rightActionsWidth > 0) {
      finalX = -this.rightActionsWidth;
    } else {
      finalX = 0;
    }

    this.currentX = finalX;
    this.container.style.transform = `translateX(${finalX}px)`;
  };

  private setupListeners() {
    this.addEventListener('touchstart', this.handleTouchStart, { passive: true });
    this.addEventListener('touchmove', this.handleTouchMove, { passive: true });
    this.addEventListener('touchend', this.handleTouchEnd);
    
    // Mouse support
    this.addEventListener('mousedown', this.handleTouchStart);
    if (typeof window !== 'undefined') {
      window.addEventListener('mousemove', this.handleTouchMove);
      window.addEventListener('mouseup', this.handleTouchEnd);
    }
  }

  private removeListeners() {
    this.removeEventListener('touchstart', this.handleTouchStart);
    this.removeEventListener('touchmove', this.handleTouchMove);
    this.removeEventListener('touchend', this.handleTouchEnd);
    
    this.removeEventListener('mousedown', this.handleTouchStart);
    if (typeof window !== 'undefined') {
      window.removeEventListener('mousemove', this.handleTouchMove);
      window.removeEventListener('mouseup', this.handleTouchEnd);
    }
  }

  public close() {
    if (this.container) {
       this.currentX = 0;
       this.container.style.transition = 'transform 0.2s ease-out';
       this.container.style.transform = `translateX(0px)`;
    }
  }
}
