import { ZenBaseElement } from './base-element';
export class ZenTooltip extends ZenBaseElement {
  private _tooltipContainer!: HTMLElement;
  private _initialized = false;
  private _isOpen = false;
  private _trigger = 'hover';
  private _position = 'top';
  private readonly _boundDocClick = () => {
    if (this._isOpen) this.close();
  };

  connectedCallback() {
    if (this._initialized) {
      if (this._trigger === 'click' && typeof document !== 'undefined') {
        document.addEventListener('click', this._boundDocClick);
      }
      return;
    }
    this.dir = 'rtl';
    
    this.style.position = 'relative';
    this.style.display = 'inline-block';

    this._trigger = this.getAttribute('trigger') || 'hover';
    this._position = this.getAttribute('position') || 'top';

    const contentAttr = this.getAttribute('content') || '';
    const customSlotContent = this.querySelector('[slot="content"]');

    // Create the tooltip container
    this._tooltipContainer = document.createElement('div');
    this._tooltipContainer.className = 'absolute z-[9999] bg-[#09090b] text-xs font-medium text-slate-100 border border-[#27272A] rounded-lg shadow-xl py-2 px-3 pointer-events-none opacity-0 scale-95 transition-all duration-200 text-right';
    this._tooltipContainer.style.whiteSpace = 'nowrap';

    if (customSlotContent) {
      while (customSlotContent.firstChild) {
        this._tooltipContainer.appendChild(customSlotContent.firstChild);
      }
      this._tooltipContainer.style.whiteSpace = 'normal';
      customSlotContent.remove();
    } else {
      this._tooltipContainer.textContent = contentAttr;
    }

    this.appendChild(this._tooltipContainer);

    this.setupPositionClass();

    if (this._trigger === 'click') {
      this.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggle();
      });

      document.addEventListener('click', this._boundDocClick);
    } else {
      this.addEventListener('mouseenter', () => this.show());
      this.addEventListener('mouseleave', () => this.close());
    }

    this._initialized = true;
  }

  disconnectedCallback(): void {
    if (typeof document !== 'undefined') {
      document.removeEventListener('click', this._boundDocClick);
    }
  }

  static get observedAttributes() {
    return ['content', 'position'];
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (!this._initialized) return;
    if (name === 'content') {
      const slotContent = this.querySelector('[slot="content"]');
      if (!slotContent && this._tooltipContainer) {
        this._tooltipContainer.textContent = newValue || '';
      }
    } else if (name === 'position') {
      this._position = newValue || 'top';
      this.setupPositionClass();
    }
  }

  private setupPositionClass() {
    // Clear previous position styling
    this._tooltipContainer.classList.remove(
      'bottom-full', 'left-1/2', '-translate-x-1/2', '-translate-y-2', 'mb-2',
      'top-full', 'mt-2', 'translate-y-2',
      'right-full', 'top-1/2', '-translate-y-1/2', '-translate-x-2', 'ml-3', 'left-auto',
      'left-full', 'mr-3', 'translate-x-2'
    );

    let posClasses: string[] = [];

    if (this._position === 'top') {
      posClasses = ['bottom-full', 'left-1/2', '-translate-x-1/2', 'mb-2', '-translate-y-1'];
    } else if (this._position === 'bottom') {
      posClasses = ['top-full', 'left-1/2', '-translate-x-1/2', 'mt-2', 'translate-y-1'];
    } else if (this._position === 'left') {
      // For RTL, visually 'left' is is left, so left-full or translation
      posClasses = ['right-full', 'top-1/2', '-translate-y-1/2', 'mr-2', '-translate-x-1'];
    } else if (this._position === 'right') {
      posClasses = ['left-full', 'top-1/2', '-translate-y-1/2', 'ml-2', 'translate-x-1'];
    }

    this._tooltipContainer.classList.add(...posClasses);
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
    this._isOpen = true;

    this._tooltipContainer.classList.remove('opacity-0', 'scale-95');
    this._tooltipContainer.classList.add('opacity-100', 'scale-100');
    // For hover, keep slightly away from translate boundary for smoother animations
    if (this._position === 'top') {
      this._tooltipContainer.style.transform = 'translateX(-50%) translateY(0px)';
    } else if (this._position === 'bottom') {
      this._tooltipContainer.style.transform = 'translateX(-50%) translateY(0px)';
    } else if (this._position === 'left') {
      this._tooltipContainer.style.transform = 'translateY(-50%) translateX(0px)';
    } else if (this._position === 'right') {
      this._tooltipContainer.style.transform = 'translateY(-50%) translateX(0px)';
    }

    this.dispatchEvent(new CustomEvent('zen-tooltip-open', { bubbles: true, composed: true }));
  }

  close() {
    if (!this._isOpen) return;
    this._isOpen = false;

    this._tooltipContainer.classList.remove('opacity-100', 'scale-100');
    this._tooltipContainer.classList.add('opacity-0', 'scale-95');

    // Restore translate offset for transition
    if (this._position === 'top') {
      this._tooltipContainer.style.transform = 'translateX(-50%) translateY(-4px)';
    } else if (this._position === 'bottom') {
      this._tooltipContainer.style.transform = 'translateX(-50%) translateY(4px)';
    } else if (this._position === 'left') {
      this._tooltipContainer.style.transform = 'translateY(-50%) translateX(-4px)';
    } else if (this._position === 'right') {
      this._tooltipContainer.style.transform = 'translateY(-50%) translateX(4px)';
    }

    this.dispatchEvent(new CustomEvent('zen-tooltip-close', { bubbles: true, composed: true }));
  }
}
