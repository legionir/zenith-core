import { ZenBaseElement, escapeHtml } from './base-element';
export class ZenCommandPalette extends ZenBaseElement {
  private isRendered = false;
  private overlayEl: HTMLElement | null = null;
  private dialogEl: HTMLElement | null = null;
  private inputEl: HTMLInputElement | null = null;
  private itemsContainer: HTMLElement | null = null;
  private isOpened = false;
  private readonly boundKeydown = (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      this.open();
    }
    if (e.key === 'Escape' && this.isOpened) {
      this.close();
    }
  };

  connectedCallback() {
    if (this.isRendered) {
      if (typeof document !== 'undefined') {
        document.addEventListener('keydown', this.boundKeydown);
      }
      return;
    }

    const placeholderText = this.getAttribute('placeholder') || 'جستجو میان دستورات... (Ctrl + K)';
    
    // Store original child structures
    const items = Array.from(this.querySelectorAll('zen-command-item'));
    this.innerHTML = '';
    
    // Backdrop
    this.overlayEl = document.createElement('div');
    this.overlayEl.className = 'fixed inset-0 bg-[#09090b]/80 backdrop-blur-sm z-50 transition-all duration-200 opacity-0 pointer-events-none flex items-start justify-center p-4 pt-[12vh]';
    
    // Dialog
    this.dialogEl = document.createElement('div');
    this.dialogEl.className = 'w-full max-w-lg bg-[#121214]/98 border border-[#27272a] rounded-xl shadow-2xl flex flex-col overflow-hidden max-h-[60vh] transform scale-95 transition-all duration-200';
    
    // Setup dialog layout and slot injection
    this.dialogEl.innerHTML = `
      <div class="flex items-center gap-3 px-4 border-b border-[#27272a] h-12">
        <span class="material-icons text-slate-500">search</span>
        <input type="text" placeholder="${escapeHtml(placeholderText)}" class="flex-grow bg-transparent text-sm text-slate-100 placeholder-slate-500 outline-none border-none py-2" />
        <span class="text-[9px] font-semibold font-mono bg-[#27272a] text-slate-400 px-1.5 py-0.5 rounded border border-[#3f3f46]">ESC</span>
      </div>
      <div class="zen-palette-items flex-grow overflow-y-auto p-2 space-y-0.5 max-h-[40vh]">
      </div>
    `;

    this.overlayEl.appendChild(this.dialogEl);
    this.appendChild(this.overlayEl);

    this.inputEl = this.querySelector('input');
    this.itemsContainer = this.querySelector('.zen-palette-items');

    if (this.itemsContainer) {
      items.forEach(item => this.itemsContainer!.appendChild(item));
    }

    // Keydown for global ESC or system Ctrl+K command triggers
    document.addEventListener('keydown', this.boundKeydown);

    this.inputEl?.addEventListener('input', () => this.filterItems());
    
    this.overlayEl.addEventListener('click', (e) => {
      if (e.target === this.overlayEl) {
        this.close();
      }
    });

    this.isRendered = true;
  }

  disconnectedCallback(): void {
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', this.boundKeydown);
    }
  }

  open() {
    if (this.isOpened) return;
    this.isOpened = true;
    this.overlayEl?.classList.remove('opacity-0', 'pointer-events-none');
    this.overlayEl?.classList.add('opacity-100', 'pointer-events-auto');
    this.dialogEl?.classList.remove('scale-95');
    this.dialogEl?.classList.add('scale-100');
    
    setTimeout(() => this.inputEl?.focus(), 50);

    this.dispatchEvent(new CustomEvent('zen-palette-open', { bubbles: true, composed: true }));
  }

  close() {
    if (!this.isOpened) return;
    this.isOpened = false;
    this.overlayEl?.classList.remove('opacity-100', 'pointer-events-auto');
    this.overlayEl?.classList.add('opacity-0', 'pointer-events-none');
    this.dialogEl?.classList.remove('scale-100');
    this.dialogEl?.classList.add('scale-95');
    
    if (this.inputEl) this.inputEl.value = '';
    this.filterItems();

    this.dispatchEvent(new CustomEvent('zen-palette-close', { bubbles: true, composed: true }));
  }

  filterItems() {
    const query = this.inputEl?.value.toLowerCase().trim() || '';
    const items = Array.from(this.querySelectorAll<HTMLElement>('zen-command-item'));
    items.forEach((item) => {
      const keyword = (item.getAttribute('keywords') || '').toLowerCase();
      const text = item.textContent?.toLowerCase() || '';
      if (!query || text.includes(query) || keyword.includes(query)) {
        item.style.display = 'flex';
      } else {
        item.style.display = 'none';
      }
    });
  }
}

export class ZenCommandItem extends ZenBaseElement {
  connectedCallback() {
    const icon = this.getAttribute('icon') || '';
    const shortcut = this.getAttribute('shortcut') || '';
    const text = this.textContent?.trim() || '';

    this.classList.add(
      'flex', 'items-center', 'justify-between', 'gap-3', 'px-3', 'py-2', 'rounded-lg',
      'text-xs', 'text-slate-400', 'hover:text-slate-100', 'hover:bg-[#27272a]/50',
      'transition-all', 'duration-150', 'cursor-pointer', 'select-none', 'group'
    );

    this.innerHTML = `
      <div class="flex items-center gap-2.5">
        ${icon ? `<span class="material-icons text-[18px] text-slate-500 group-hover:text-slate-300 transition-colors">${escapeHtml(icon)}</span>` : ''}
        <span>${escapeHtml(text)}</span>
      </div>
      ${shortcut ? `
        <span class="text-[9px] font-semibold text-slate-500 font-mono bg-[#1c1c1e] px-1.5 py-0.5 rounded border border-[#27272a]/80">
          ${escapeHtml(shortcut)}
        </span>
      ` : ''}
    `;

    this.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('zen-command-select', {
        detail: { command: this.getAttribute('value') || text },
        bubbles: true,
        composed: true
      }));
      
      const palette = this.closest('zen-command-palette') as ZenCommandPalette | null;
      if (palette && typeof palette.close === 'function') palette.close();
    });
  }
}
