import { ZenBaseElement, escapeHtml } from './base-element';
export class ZenTab extends ZenBaseElement {
  private isRendered = false;

  connectedCallback() {
    if (this.isRendered) return;
    
    // Store label, icon, and badge
    const iconName = this.getAttribute('icon');
    const badgeText = this.getAttribute('badge');
    const labelText = this.textContent?.trim() || '';

    this.classList.add(
      'flex', 'items-center', 'justify-center', 'gap-2', 'px-4', 'py-2.5', 'text-sm',
      'transition-all', 'duration-200', 'select-none', 'relative', 'cursor-pointer', 'rounded-lg'
    );

    this.setAttribute('role', 'tab');
    this.innerHTML = `
      ${iconName ? `<span class="material-icons text-[18px]" aria-hidden="true">${escapeHtml(iconName)}</span>` : ''}
      <span class="tab-label">${escapeHtml(labelText)}</span>
      ${badgeText ? `<span class="bg-[#27272A] text-slate-300 px-1.5 py-0.5 rounded-full text-[10px] font-semibold">${escapeHtml(badgeText)}</span>` : ''}
    `;

    this.isRendered = true;
    this.updateStyle();
  }

  static get observedAttributes() {
    return ['active'];
  }

  attributeChangedCallback(name: string) {
    if (name === 'active') {
      this.updateStyle();
    }
  }

  updateStyle() {
    const isActive = this.hasAttribute('active');
    const isPill = this.closest('zen-tabs')?.getAttribute('variant') === 'pill';

    this.classList.remove(
      'bg-[#27272A]/50', 'text-white', 'text-indigo-400', 'border-b-2', 'border-indigo-500',
      'text-slate-400', 'hover:text-slate-200', 'hover:bg-[#27272A]/30', 'rounded-b-none', 'font-semibold', 'font-medium'
    );

    this.setAttribute('aria-selected', String(isActive));
    if (isActive) {
      if (isPill) {
        this.classList.add('bg-[#27272A]/80', 'text-white', 'font-medium');
      } else {
        this.classList.add('text-indigo-400', 'border-b-2', 'border-indigo-500', 'font-semibold', 'rounded-b-none');
      }
    } else {
      this.classList.add('text-slate-400', 'hover:text-slate-200', 'hover:bg-[#27272A]/30');
    }
  }
}

export class ZenTabPanel extends ZenBaseElement {
  connectedCallback() {
    this.classList.add('block', 'w-full');
    this.style.display = 'none'; // Hidden by default, ZenTabs will manage visibility
  }
}

export class ZenTabs extends ZenBaseElement {
  connectedCallback() {
    const variant = this.getAttribute('variant') || 'bordered';
    const isVertical = this.hasAttribute('vertical');
    const isFullwidth = this.hasAttribute('fullwidth');
    const initialActive = this.getAttribute('active') || '';

    // Main layout
    this.classList.add('block', 'w-full');
    if (isVertical) {
      this.classList.add('flex', 'flex-row', 'gap-6');
    } else {
      this.classList.add('flex', 'flex-col', 'gap-4');
    }

    // Apply styles to the tab bar container slot
    const tabsContainer = this.querySelector('[slot="tabs"]');
    if (tabsContainer) {
      tabsContainer.classList.add('flex', 'gap-1', 'select-none', 'overflow-x-auto');
      
      if (isVertical) {
        tabsContainer.classList.add('flex-col', 'border-l', 'border-[#27272A]', 'pl-4');
      } else {
        tabsContainer.classList.add('flex-row', 'items-center');
        if (variant === 'bordered') {
          tabsContainer.classList.add('border-b', 'border-[#27272A]', 'pb-px');
        }
      }

      if (isFullwidth && !isVertical) {
        tabsContainer.classList.add('w-full', '[&>*]:flex-1');
      }
    }

    // Bind click delegator
    this.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      const tabEl = target.closest('zen-tab');
      if (tabEl && this.contains(tabEl)) {
        const tabName = tabEl.getAttribute('tab');
        if (tabName) {
          this.setActiveTab(tabName);
        }
      }
    });

    // Wait 1 tick for DOM tree compilation
    setTimeout(() => {
      if (initialActive) {
        this.setActiveTab(initialActive);
      } else {
        const firstTab = this.querySelector('zen-tab');
        if (firstTab) {
          const tabName = firstTab.getAttribute('tab');
          if (tabName) {
            this.setActiveTab(tabName);
          }
        }
      }
    }, 0);
  }

  setActiveTab(tabName: string) {
    this.setAttribute('active', tabName);

    // Update tab selection attributes
    const tabs = this.querySelectorAll('zen-tab');
    tabs.forEach(tab => {
      if (tab.getAttribute('tab') === tabName) {
        tab.setAttribute('active', '');
      } else {
        tab.removeAttribute('active');
      }
    });

    // Update panel active states (show/hide)
    const panels = this.querySelectorAll('zen-tab-panel');
    panels.forEach(panel => {
      const panelTabName = panel.getAttribute('tab');
      if (panelTabName === tabName) {
        (panel as HTMLElement).style.display = 'block';
      } else {
        (panel as HTMLElement).style.display = 'none';
      }
    });

    // Dispatch the custom tab event
    this.dispatchEvent(new CustomEvent('zen-tab-change', {
      detail: { tab: tabName },
      bubbles: true,
      composed: true
    }));
  }
}
