import { ZenBaseElement } from './base-element';
export class ZenPopover extends ZenBaseElement {
  private _isOpen = false;
  private _initialized = false;
  private _targetId = '';
  private _position = 'bottom-end';
  private _width = '180px';
  private _targetEl: HTMLElement | null = null;
  private _popoverCard!: HTMLElement;
  private _listenersAttached = false;
  private readonly _boundTargetClick = (e: Event) => {
    e.stopPropagation();
    this.toggle();
  };
  private readonly _boundDocClick = (e: Event) => {
    const target = e.target as HTMLElement;
    if (this._isOpen && !this._popoverCard.contains(target) && target !== this._targetEl) {
      this.close();
    }
  };
  private readonly _boundReposition = () => {
    if (this._isOpen) this.updatePosition();
  };

  connectedCallback() {
    if (this._initialized) {
      this.attachGlobalListeners();
      return;
    }
    this.dir = 'rtl';
    
    // Style ourselves as a hidden container, while popoverCard will be the floated sheet
    this.style.display = 'contents';

    this._targetId = this.getAttribute('target') || '';
    this._position = this.getAttribute('position') || 'bottom-end';
    this._width = this.getAttribute('width') || '180px';

    // Move our children into the new popover Card container
    const contentHtml = this.innerHTML;
    this.innerHTML = '';

    this._popoverCard = document.createElement('div');
    this._popoverCard.className = 'fixed z-[99999] bg-white dark:bg-[#09090b] border border-slate-200 dark:border-[#27272A]/80 rounded-xl shadow-xl overflow-hidden opacity-0 scale-95 pointer-events-none transition-all duration-200 origin-top';
    this._popoverCard.style.width = this._width;
    this._popoverCard.innerHTML = contentHtml;

    this.appendChild(this._popoverCard);

    this.setupListeners();
    this._initialized = true;
  }

  disconnectedCallback(): void {
    this.detachGlobalListeners();
    this._targetEl?.removeEventListener('click', this._boundTargetClick);
  }

  private attachGlobalListeners(): void {
    if (this._listenersAttached || typeof document === 'undefined' || typeof window === 'undefined') return;
    document.addEventListener('click', this._boundDocClick);
    window.addEventListener('resize', this._boundReposition);
    window.addEventListener('scroll', this._boundReposition, { passive: true });
    this._listenersAttached = true;
  }

  private detachGlobalListeners(): void {
    if (!this._listenersAttached || typeof document === 'undefined' || typeof window === 'undefined') return;
    document.removeEventListener('click', this._boundDocClick);
    window.removeEventListener('resize', this._boundReposition);
    window.removeEventListener('scroll', this._boundReposition);
    this._listenersAttached = false;
  }

  private bindTarget(): void {
    this._targetEl?.removeEventListener('click', this._boundTargetClick);
    this._targetEl = this._targetId ? document.getElementById(this._targetId) : null;
    this._targetEl?.addEventListener('click', this._boundTargetClick);
  }

  private setupListeners() {
    this.bindTarget();
    this.attachGlobalListeners();

    this._popoverCard.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      const btn = target.closest('zen-button, button, a, [role="button"]');
      if (btn && !btn.hasAttribute('data-keep-open')) {
        this.close();
      }
    });
  }

  static get observedAttributes() {
    return ['target', 'position', 'width'];
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (!this._initialized) return;
    if (name === 'target') {
      this._targetId = newValue || '';
      this.setupListeners();
    } else if (name === 'position') {
      this._position = newValue || 'bottom-end';
      if (this._isOpen) this.updatePosition();
    } else if (name === 'width') {
      this._width = newValue || '180px';
      this._popoverCard.style.width = this._width;
    }
  }

  toggle() {
    if (this._isOpen) {
      this.close();
    } else {
      this.show();
    }
  }

  show() {
    if (this._isOpen) return;
    
    // Resolve dynamic target if it wasn't available at connect
    if (!this._targetEl && this._targetId) {
      this.bindTarget();
    }

    if (!this._targetEl) return;

    this._isOpen = true;
    this.updatePosition();

    this._popoverCard.classList.remove('opacity-0', 'scale-95', 'pointer-events-none');
    this._popoverCard.classList.add('opacity-100', 'scale-100');

    this.dispatchEvent(new CustomEvent('zen-popover-open', { bubbles: true, composed: true }));
  }

  close() {
    if (!this._isOpen) return;
    this._isOpen = false;

    this._popoverCard.classList.remove('opacity-100', 'scale-100');
    this._popoverCard.classList.add('opacity-0', 'scale-95', 'pointer-events-none');

    this.dispatchEvent(new CustomEvent('zen-popover-close', { bubbles: true, composed: true }));
  }

  private updatePosition() {
    if (!this._targetEl || !this._popoverCard) return;

    const targetRect = this._targetEl.getBoundingClientRect();
    const popoverRect = this._popoverCard.getBoundingClientRect();
    
    let top = 0;
    let left = 0;
    const spacing = 6;

    // Default origins for scale transitions
    let originClass = 'origin-top';

    // Base positioning relative to window viewport
    if (this._position === 'bottom' || this._position === 'bottom-end' || this._position === 'bottom-start') {
      top = targetRect.bottom + spacing;
      originClass = 'origin-top';
      
      if (this._position === 'bottom') {
        left = targetRect.left + (targetRect.width / 2) - (popoverRect.width / 2);
      } else if (this._position === 'bottom-end') {
        // RTL matches: aligned right-edge of target, which visually is right-side
        // Usually, in RTL, start is right, end is left. But to be safest:
        left = targetRect.right - popoverRect.width;
      } else { // bottom-start
        left = targetRect.left;
      }
    } else if (this._position === 'top' || this._position === 'top-end' || this._position === 'top-start') {
      top = targetRect.top - popoverRect.height - spacing;
      originClass = 'origin-bottom';

      if (this._position === 'top') {
        left = targetRect.left + (targetRect.width / 2) - (popoverRect.width / 2);
      } else if (this._position === 'top-end') {
        left = targetRect.right - popoverRect.width;
      } else { // top-start
        left = targetRect.left;
      }
    } else if (this._position === 'left' || this._position === 'left-start' || this._position === 'left-end') {
      left = targetRect.left - popoverRect.width - spacing;
      originClass = 'origin-right';

      if (this._position === 'left') {
        top = targetRect.top + (targetRect.height / 2) - (popoverRect.height / 2);
      } else if (this._position === 'left-start') {
        top = targetRect.top;
      } else { // left-end
        top = targetRect.bottom - popoverRect.height;
      }
    } else if (this._position === 'right' || this._position === 'right-start' || this._position === 'right-end') {
      left = targetRect.right + spacing;
      originClass = 'origin-left';

      if (this._position === 'right') {
        top = targetRect.top + (targetRect.height / 2) - (popoverRect.height / 2);
      } else if (this._position === 'right-start') {
        top = targetRect.top;
      } else { // right-end
        top = targetRect.bottom - popoverRect.height;
      }
    }

    // Safety checks against screen boundaries
    if (left < 10) left = 10;
    if (left + popoverRect.width > window.innerWidth - 10) {
      left = window.innerWidth - popoverRect.width - 10;
    }
    if (top < 10) top = 10;
    if (top + popoverRect.height > window.innerHeight - 10) {
      top = window.innerHeight - popoverRect.height - 10;
    }

    // Set positioning attributes
    this._popoverCard.style.top = `${top}px`;
    this._popoverCard.style.left = `${left}px`;
    
    // Clear and add origin alignment
    this._popoverCard.classList.remove('origin-top', 'origin-bottom', 'origin-left', 'origin-right', 'origin-top-left', 'origin-top-right', 'origin-bottom-left', 'origin-bottom-right');
    this._popoverCard.classList.add(originClass);
  }
}
