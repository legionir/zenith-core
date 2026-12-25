import { ZenBaseElement } from './base-element';
export class ZenChip extends ZenBaseElement {
  static get observedAttributes() {
    return ['label', 'variant', 'icon', 'avatar', 'removable', 'disabled', 'selected'];
  }

  private _prefixEl: HTMLElement | null = null;
  private _removeBtn: HTMLButtonElement | null = null;
  private _initialized = false;

  connectedCallback() {
    this._initialized = true;
    this.dir = 'rtl';
    this.render();
    this.setupListeners();
  }

  attributeChangedCallback() {
    if (this._initialized) {
      this.render();
    }
  }

  private setupListeners() {
    if (!this.dataset['hasListener']) {
      this.addEventListener('click', (e) => {
        if (this.hasAttribute('disabled')) {
          e.stopImmediatePropagation();
          e.preventDefault();
          return;
        }

        const target = e.target as HTMLElement;
        if (target.closest('.zen-chip-remove')) {
          e.stopPropagation();
          this.dispatchEvent(new CustomEvent('remove', { bubbles: true }));
        }
      });
      this.dataset['hasListener'] = 'true';
    }
  }

  private render() {
    const variant = this.getAttribute('variant') || 'default';
    const icon = this.getAttribute('icon') || '';
    const avatar = this.getAttribute('avatar') || '';
    const isRemovable = this.hasAttribute('removable');
    const isDisabled = this.hasAttribute('disabled');
    const isSelected = this.hasAttribute('selected');

    const baseClass = 'inline-flex items-center gap-1.5 px-3 py-1 text-xs font-sans font-medium transition-all duration-200 border rounded-full select-none max-w-full cursor-pointer align-middle';
    
    const colorMap: Record<string, string> = {
      default: 'bg-[#18181B] hover:bg-[#202024] text-slate-300 border-[#27272A] active:scale-[0.98]',
      primary: 'bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-450 border-indigo-500/20 active:scale-[0.98]',
      success: 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/20 active:scale-[0.98]',
      warning: 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border-amber-500/20 active:scale-[0.98]',
      destructive: 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border-rose-500/20 active:scale-[0.98]',
      info: 'bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border-sky-500/20 active:scale-[0.98]'
    };

    const selectedColorMap: Record<string, string> = {
      default: 'bg-slate-300 text-zinc-950 border-slate-350 hover:bg-white',
      primary: 'bg-indigo-600 text-white border-indigo-500 hover:bg-indigo-500',
      success: 'bg-emerald-600 text-white border-emerald-500 hover:bg-emerald-500',
      warning: 'bg-amber-600 text-white border-amber-500 hover:bg-amber-500',
      destructive: 'bg-rose-600 text-white border-rose-500 hover:bg-rose-500',
      info: 'bg-sky-650 text-white border-sky-500 hover:bg-sky-500'
    };

    const stateClass = isSelected 
      ? (selectedColorMap[variant] || selectedColorMap['default'])
      : (colorMap[variant] || colorMap['default']);

    const disabledClass = isDisabled ? 'opacity-40 cursor-not-allowed pointer-events-none active:scale-100' : '';

    this.className = `${baseClass} ${stateClass} ${disabledClass}`;

    if (this._prefixEl) {
      this._prefixEl.remove();
      this._prefixEl = null;
    }

    if (avatar) {
      this._prefixEl = document.createElement('img');
      (this._prefixEl as HTMLImageElement).src = avatar;
      this._prefixEl.className = 'w-4 h-4 rounded-full object-cover shrink-0 ms-[-4px] pointer-events-none';
      this._prefixEl.setAttribute('referrerpolicy', 'no-referrer');
      this.insertBefore(this._prefixEl, this.firstChild);
    } else if (isSelected && !icon) {
      this._prefixEl = document.createElement('span');
      this._prefixEl.className = 'material-icons text-[14px] shrink-0 pointer-events-none';
      this._prefixEl.textContent = 'check';
      this.insertBefore(this._prefixEl, this.firstChild);
    } else if (icon) {
      this._prefixEl = document.createElement('span');
      this._prefixEl.className = 'material-icons text-[14px] shrink-0 pointer-events-none';
      this._prefixEl.textContent = icon;
      this.insertBefore(this._prefixEl, this.firstChild);
    }

    if (this._removeBtn) {
      this._removeBtn.remove();
      this._removeBtn = null;
    }

    if (isRemovable) {
      this._removeBtn = document.createElement('button');
      this._removeBtn.className = 'zen-chip-remove flex items-center justify-center rounded-full hover:bg-black/15 transition-colors duration-150 p-[2px] me-[-4px] shrink-0';
      this._removeBtn.setAttribute('aria-label', 'Remove');
      this._removeBtn.innerHTML = '<span class="material-icons text-[14px] pointer-events-none">close</span>';
      this.appendChild(this._removeBtn);
    }
  }
}
