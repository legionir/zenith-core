import { ZenBaseElement, escapeHtml, sanitizeUrl } from './base-element';
export class ZenBreadcrumbItem extends ZenBaseElement {
  connectedCallback() {
    const href = sanitizeUrl(this.getAttribute('href'), '#');
    const icon = this.getAttribute('icon');
    const active = this.hasAttribute('active');
    const label = this.textContent?.trim() || '';

    this.classList.add('flex', 'items-center', 'gap-1.5', 'transition-colors', 'duration-150');

    if (active) {
      this.setAttribute('aria-current', 'page');
      this.classList.add('text-indigo-400', 'font-medium', 'pointer-events-none');
      this.innerHTML = `
        ${icon ? `<span class="material-icons text-[16px]" aria-hidden="true">${escapeHtml(icon)}</span>` : ''}
        <span class="text-xs">${escapeHtml(label)}</span>
      `;
    } else {
      this.classList.add('text-slate-400', 'hover:text-slate-200');
      this.innerHTML = `
        <a href="${escapeHtml(href)}" class="flex items-center gap-1.5 cursor-pointer text-xs decoration-none">
          ${icon ? `<span class="material-icons text-[16px]" aria-hidden="true">${escapeHtml(icon)}</span>` : ''}
          <span>${escapeHtml(label)}</span>
        </a>
      `;
    }
  }
}

export class ZenBreadcrumbs extends ZenBaseElement {
  private isRendered = false;

  connectedCallback() {
    if (this.isRendered) return;

    this.classList.add('flex', 'items-center', 'flex-wrap', 'gap-2', 'py-2', 'text-slate-400');
    this.setAttribute('dir', 'rtl');

    const separatorIcon = this.getAttribute('separator') || 'chevron_left';
    
    // Process child items and insert separators between them
    const items = Array.from(this.querySelectorAll('zen-breadcrumb-item'));
    this.innerHTML = '';

    items.forEach((item, index) => {
      this.appendChild(item);
      if (index < items.length - 1) {
        const separator = document.createElement('span');
        separator.className = 'material-icons text-[16px] text-slate-600 select-none';
        separator.textContent = separatorIcon;
        this.appendChild(separator);
      }
    });

    this.isRendered = true;
  }
}
