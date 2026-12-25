import { ZenBaseElement, sanitizeUrl } from './base-element';
export class ZenList extends ZenBaseElement {
  connectedCallback() {
    this.render();
  }

  private render() {
    this.className = 'flex flex-col w-full bg-white dark:bg-[#09090B] border border-slate-200 dark:border-[#27272A] rounded-xl overflow-hidden divide-y divide-slate-100 dark:divide-[#27272A]/50';
    this.dir = 'rtl';
  }
}

export class ZenListItem extends ZenBaseElement {
  static get observedAttributes() {
    return ['title', 'description', 'icon', 'avatar'];
  }

  private _initialized = false;
  private _prefixEl: HTMLElement | null = null;
  private _contentEl: HTMLElement | null = null;

  connectedCallback() {
    this._initialized = true;
    this.render();
  }

  attributeChangedCallback() {
    if (this._initialized) {
      this.render();
    }
  }

  private render() {
    const title = this.getAttribute('title') || '';
    const description = this.getAttribute('description') || '';
    const icon = this.getAttribute('icon') || '';
    const avatar = this.getAttribute('avatar') || '';

    this.className = 'flex items-center gap-3 p-4 hover:bg-slate-50 dark:hover:bg-[#18181B] transition-colors cursor-pointer w-full text-right';

    if (this._prefixEl) {
      this._prefixEl.remove();
      this._prefixEl = null;
    }

    if (avatar) {
      this._prefixEl = document.createElement('img');
      (this._prefixEl as HTMLImageElement).src = sanitizeUrl(avatar, '');
      (this._prefixEl as HTMLImageElement).alt = title;
      this._prefixEl.className = 'w-10 h-10 rounded-full object-cover shrink-0 pointer-events-none';
      this._prefixEl.setAttribute('referrerpolicy', 'no-referrer');
      this.insertBefore(this._prefixEl, this.firstChild);
    } else if (icon) {
      this._prefixEl = document.createElement('div');
      this._prefixEl.className = 'w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center shrink-0 pointer-events-none';
      const iconSpan = document.createElement('span');
      iconSpan.className = 'material-icons';
      iconSpan.setAttribute('aria-hidden', 'true');
      iconSpan.textContent = icon;
      this._prefixEl.appendChild(iconSpan);
      this.insertBefore(this._prefixEl, this.firstChild);
    }

    if (!this._contentEl) {
      this._contentEl = document.createElement('div');
      this._contentEl.className = 'flex flex-col flex-1 min-w-0';
      this.appendChild(this._contentEl);

      const titleEl = document.createElement('div');
      titleEl.className = 'zen-list-item-title text-sm font-medium text-slate-900 dark:text-slate-100 truncate';
      
      const descEl = document.createElement('div');
      descEl.className = 'zen-list-item-desc text-xs text-slate-500 dark:text-slate-400 truncate whitespace-normal line-clamp-2 mt-0.5';

      this._contentEl.appendChild(titleEl);
      this._contentEl.appendChild(descEl);
      
      // Move any light dom to the content container
      // Wait, light DOM is usually placed in an actions container. Let's create an actions container using light DOM.
    }

    const titleEl = this._contentEl.querySelector('.zen-list-item-title') as HTMLElement;
    const descEl = this._contentEl.querySelector('.zen-list-item-desc') as HTMLElement;

    if (title) {
      titleEl.textContent = title;
      titleEl.style.display = 'block';
    } else {
      titleEl.style.display = 'none';
    }

    if (description) {
      descEl.textContent = description;
      descEl.style.display = 'block';
    } else {
      descEl.style.display = 'none';
    }
  }
}
