import { ZenBaseElement, escapeHtml } from './base-element';
export class ZenFab extends ZenBaseElement {
  private isOpenState = false;
  private initialized = false;
  private itemsContainer: HTMLElement | null = null;
  private iconEl: Element | null = null;
  private iconName = 'add';
  private readonly boundDocClick = () => {
    if (this.isOpenState && this.itemsContainer) {
      this.isOpenState = false;
      this.itemsContainer.classList.remove('opacity-100', 'pointer-events-auto', 'translate-y-0');
      this.itemsContainer.classList.add('opacity-0', 'pointer-events-none', 'translate-y-2');
      if (this.iconEl) {
        this.iconEl.textContent = this.iconName;
        this.iconEl.classList.remove('rotate-90');
      }
    }
  };

  connectedCallback() {
    if (this.initialized) {
      if (typeof document !== 'undefined') {
        document.addEventListener('click', this.boundDocClick);
      }
      return;
    }

    this.iconName = this.getAttribute('icon') || 'add';
    const activeIcon = this.getAttribute('active-icon') || 'close';
    const position = this.getAttribute('position') || 'bottom-left'; // 'bottom-left' or 'bottom-right'
    const items = Array.from(this.querySelectorAll('zen-fab-item'));
    const hasChildren = items.length > 0;

    this.classList.add('fixed', 'z-40', 'flex', 'flex-col', 'items-center', 'gap-2.5');
    
    if (position === 'bottom-left') {
      this.classList.add('bottom-6', 'left-6');
    } else {
      this.classList.add('bottom-6', 'right-6');
    }

    this.innerHTML = '';

    // Action items container
    const itemsContainer = document.createElement('div');
    itemsContainer.className = 'flex flex-col gap-2 transition-all duration-300 opacity-0 pointer-events-none translate-y-2 select-none shrink-0';
    this.itemsContainer = itemsContainer;
    
    items.forEach(item => itemsContainer.appendChild(item));
    this.appendChild(itemsContainer);

    // Trigger floating action button
    const triggerBtn = document.createElement('button');
    triggerBtn.type = 'button';
    triggerBtn.setAttribute('aria-label', this.getAttribute('aria-label') || 'عملیات سریع');
    triggerBtn.className = 'w-14 h-14 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-lg hover:shadow-indigo-600/30 active:scale-95 transition-all duration-200 cursor-pointer flex items-center justify-center relative select-none shrink-0';
    
    const mainIcon = document.createElement('span');
    mainIcon.className = 'material-icons fab-main-icon text-[24px] transition-transform duration-300';
    mainIcon.setAttribute('aria-hidden', 'true');
    mainIcon.textContent = this.iconName;
    triggerBtn.appendChild(mainIcon);
    this.appendChild(triggerBtn);

    this.iconEl = mainIcon;

    triggerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!hasChildren) {
        this.dispatchEvent(new CustomEvent('zen-fab-click', { bubbles: true, composed: true }));
        return;
      }

      this.isOpenState = !this.isOpenState;
      triggerBtn.setAttribute('aria-expanded', String(this.isOpenState));
      if (this.isOpenState) {
        itemsContainer.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-2');
        itemsContainer.classList.add('opacity-100', 'pointer-events-auto', 'translate-y-0');
        mainIcon.textContent = activeIcon;
        mainIcon.classList.add('rotate-90');
      } else {
        itemsContainer.classList.remove('opacity-100', 'pointer-events-auto', 'translate-y-0');
        itemsContainer.classList.add('opacity-0', 'pointer-events-none', 'translate-y-2');
        mainIcon.textContent = this.iconName;
        mainIcon.classList.remove('rotate-90');
      }
    });

    if (typeof document !== 'undefined') {
      document.addEventListener('click', this.boundDocClick);
    }
    this.initialized = true;
  }

  disconnectedCallback(): void {
    if (typeof document !== 'undefined') {
      document.removeEventListener('click', this.boundDocClick);
    }
  }
}

export class ZenFabItem extends ZenBaseElement {
  connectedCallback() {
    const icon = this.getAttribute('icon') || '';
    const label = this.getAttribute('label') || '';

    this.classList.add('flex', 'items-center', 'gap-2.5', 'group', 'cursor-pointer', 'select-none', 'flex-row-reverse');

    this.innerHTML = `
      <div class="w-10 h-10 bg-[#18181b]/95 border border-[#27272a] hover:bg-[#27272a] text-slate-300 hover:text-white rounded-full flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all duration-150">
        ${icon ? `<span class="material-icons text-[18px]" aria-hidden="true">${escapeHtml(icon)}</span>` : ''}
      </div>
      ${label ? `
        <span class="bg-[#18181b]/95 border border-[#27272a] text-slate-200 text-[10px] font-semibold px-2 py-1 rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap leading-none">
          ${escapeHtml(label)}
        </span>
      ` : ''}
    `;
  }
}

