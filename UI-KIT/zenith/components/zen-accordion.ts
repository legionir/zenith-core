import { ZenBaseElement, escapeHtml } from './base-element';
export class ZenAccordion extends ZenBaseElement {
  connectedCallback() {
    this.style.display = 'block';
    this.classList.add('bg-[#121214]', 'border', 'border-[#27272A]', 'rounded-xl', 'overflow-hidden');
    
    this.addEventListener('zen-accordion-toggle', (e: Event) => {
      const customEvent = e as CustomEvent;
      const allowMultiple = this.hasAttribute('allow-multiple');
      const targetId = customEvent.detail.id;
      const isOpening = customEvent.detail.open;

      if (isOpening && !allowMultiple) {
        // Close all other items inside this accordion
        const items = this.querySelectorAll('zen-accordion-item');
        items.forEach((item: Element) => {
          if (item.getAttribute('id') !== targetId && item.hasAttribute('open')) {
            item.removeAttribute('open');
          }
        });
      }
    });
  }
}

export class ZenAccordionItem extends ZenBaseElement {
  private _originalContent = '';
  private _isInitialized = false;

  static get observedAttributes() {
    return ['title', 'open'];
  }

  connectedCallback() {
    if (!this._isInitialized) {
      this._originalContent = this.innerHTML;
      this._isInitialized = true;
    }
    this.render();
    this.setupListeners();
  }

  attributeChangedCallback() {
    if (this._isInitialized) {
      this.render();
      this.setupListeners();
    }
  }

  private setupListeners() {
    const headerBtn = this.querySelector('.zen-accordion-header');
    if (headerBtn) {
      headerBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.toggle();
      });
    }
  }

  toggle() {
    const isOpen = this.hasAttribute('open');
    if (isOpen) {
      this.removeAttribute('open');
    } else {
      this.setAttribute('open', '');
    }

    // Dispatch custom toggle event that bubbles up to <zen-accordion>
    this.dispatchEvent(new CustomEvent('zen-accordion-toggle', {
      bubbles: true,
      detail: {
        id: this.getAttribute('id'),
        open: !isOpen
      }
    }));
  }

  private render() {
    const title = this.getAttribute('title') || '';
    const isOpen = this.hasAttribute('open');

    this.style.display = 'block';
    this.className = 'border-b border-[#27272A] last:border-b-0';

    this.innerHTML = `
      <div class="text-right" dir="rtl">
        <button type="button" aria-expanded="${isOpen}" class="zen-accordion-header w-full flex items-center justify-between py-4 px-5 text-right font-sans font-medium text-slate-200 hover:text-slate-100 hover:bg-[#18181B]/50 transition-all outline-none cursor-pointer">
          <span class="text-xs font-semibold leading-normal">${escapeHtml(title)}</span>
          <span class="material-icons transition-transform duration-300 text-slate-450 select-none shrink-0 ml-1 ${isOpen ? 'rotate-180 text-indigo-400' : ''}" aria-hidden="true">expand_more</span>
        </button>
        
        <div class="grid transition-all duration-300 ease-in-out" style="grid-template-rows: ${isOpen ? '1fr' : '0fr'}; opacity: ${isOpen ? '1' : '0'};">
          <div class="overflow-hidden">
            <div class="p-5 pt-3 pb-5 text-slate-400 text-xs leading-relaxed font-sans border-t border-[#27272A]/30 bg-[#09090B]/40">
              ${this._originalContent}
            </div>
          </div>
        </div>
      </div>
    `;
  }
}
