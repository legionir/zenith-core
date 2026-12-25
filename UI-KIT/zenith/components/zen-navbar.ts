import { ZenBaseElement, escapeHtml } from './base-element';

const escapeText = escapeHtml;

export class ZenNavbar extends ZenBaseElement {
  connectedCallback(): void {
    const title = this.getAttribute('title') || '';
    const variant = this.getAttribute('variant') || 'default';
    const sticky = this.hasAttribute('sticky');
    const blur = this.hasAttribute('blur');

    const startSlot = this.querySelector('[slot="start"]');
    const centerSlot = this.querySelector('[slot="center"]');
    const endSlot = this.querySelector('[slot="end"]');

    const startNodes = startSlot ? Array.from(startSlot.childNodes) : [];
    const centerNodes = centerSlot
      ? Array.from(centerSlot.childNodes)
      : title
        ? []
        : Array.from(this.childNodes);
    const endNodes = endSlot ? Array.from(endSlot.childNodes) : [];

    this.innerHTML = '';

    const header = document.createElement('header');
    const stickyClasses = sticky ? 'sticky top-0 z-30' : 'relative';
    const blurClasses = blur ? 'backdrop-blur-md' : '';
    const bgColor =
      variant === 'transparent'
        ? 'bg-transparent'
        : 'bg-white/95 dark:bg-[#18181b]/95 border-b border-slate-200 dark:border-[#27272a]';

    header.className = `w-full h-14 px-4 pt-[env(safe-area-inset-top,0px)] flex items-center justify-between transition-colors ${stickyClasses} ${blurClasses} ${bgColor}`;

    const startDiv = document.createElement('div');
    startDiv.className = 'flex items-center gap-2 shrink-0';
    startNodes.forEach((node) => startDiv.appendChild(node));

    const centerDiv = document.createElement('div');
    centerDiv.className = 'flex-1 min-w-0 flex items-center justify-center font-medium mx-4 text-slate-900 dark:text-slate-100';
    if (centerSlot) {
      centerNodes.forEach((node) => centerDiv.appendChild(node));
    } else if (title) {
      const h1 = document.createElement('h1');
      h1.className = 'text-base font-semibold text-slate-900 dark:text-slate-100 truncate';
      h1.textContent = title;
      centerDiv.appendChild(h1);
    } else {
      centerNodes.forEach((node) => {
        if (node.nodeType === 3 || node.nodeType === 1) {
          centerDiv.appendChild(node);
        }
      });
    }

    const endDiv = document.createElement('div');
    endDiv.className = 'flex items-center gap-2 shrink-0';
    endNodes.forEach((node) => endDiv.appendChild(node));

    header.appendChild(startDiv);
    header.appendChild(centerDiv);
    header.appendChild(endDiv);
    this.appendChild(header);
  }
}

export { escapeText };
