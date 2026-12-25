import { ZenBaseElement, sanitizeUrl } from './base-element';

export class ZenBottomNav extends ZenBaseElement {
  connectedCallback(): void {
    this.classList.add(
      'fixed',
      'bottom-0',
      'left-0',
      'right-0',
      'z-30',
      'bg-white/95',
      'dark:bg-[#121214]/95',
      'border-t',
      'border-slate-200',
      'dark:border-[#27272a]',
      'backdrop-blur-md',
      'pb-[var(--zen-safe-bottom,env(safe-area-inset-bottom,0px))]',
      'flex',
      'items-center',
      'justify-around',
      'h-16',
      'px-4',
      'transition-colors'
    );
  }
}

export class ZenBottomNavItem extends ZenBaseElement {
  connectedCallback(): void {
    const icon = this.getAttribute('icon') || '';
    const label = this.getAttribute('label') || '';
    const rawHref = this.getAttribute('href') || '#';
    const safeHref = sanitizeUrl(rawHref, '#');
    const badge = this.getAttribute('badge');
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
    const active = this.hasAttribute('active') || (safeHref !== '#' && currentPath === safeHref);

    const activeClass = active
      ? 'text-indigo-600 dark:text-indigo-400 font-medium'
      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200';

    this.innerHTML = '';

    const anchor = document.createElement('a');
    anchor.href = safeHref;
    anchor.className = `flex flex-col items-center justify-center w-full h-full relative cursor-pointer select-none py-1 group ${activeClass}`;
    if (active) {
      anchor.setAttribute('aria-current', 'page');
    }

    if (icon) {
      const iconEl = document.createElement('span');
      iconEl.className = 'material-icons text-[24px] mb-0.5 group-hover:scale-105 transition-transform';
      iconEl.setAttribute('aria-hidden', 'true');
      iconEl.textContent = icon;
      anchor.appendChild(iconEl);
    }

    if (label) {
      const labelEl = document.createElement('span');
      labelEl.className = 'text-[11px] leading-tight tracking-tight';
      labelEl.textContent = label;
      anchor.appendChild(labelEl);
    }

    if (badge) {
      const badgeEl = document.createElement('span');
      badgeEl.className =
        'absolute top-[2px] right-[25%] bg-red-500 text-white font-semibold text-[9px] min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center scale-95 origin-center border border-white dark:border-[#121214]';
      badgeEl.textContent = badge;
      anchor.appendChild(badgeEl);
    }

    this.appendChild(anchor);
  }
}
