import { ZenBackHandler } from '../mobile/zen-back-handler';
import { ZenBaseElement, moveChildNodes } from './base-element';

export class ZenSidebar extends ZenBaseElement {
  private isRendered = false;
  private isOpen = false;
  private overlayEl: HTMLElement | null = null;
  private contentEl: HTMLElement | null = null;
  private unregisterBack: (() => void) | null = null;

  private readonly onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && this.isOpen) {
      this.close();
    }
  };

  connectedCallback(): void {
    if (typeof document === 'undefined') return;
    if (!this.isRendered) {
      const position = this.getAttribute('position') || 'right';
      const width = this.getAttribute('width') || '280px';
      const showOverlay = this.getAttribute('overlay') !== 'false';

      const bodyWrap = document.createElement('div');
      bodyWrap.className = 'flex-1 min-h-0';
      moveChildNodes(this, bodyWrap);

      if (showOverlay) {
        this.overlayEl = document.createElement('div');
        this.overlayEl.className =
          'fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 opacity-0 pointer-events-none';
        this.overlayEl.addEventListener('click', () => this.close());
        this.appendChild(this.overlayEl);
      }

      this.contentEl = document.createElement('aside');
      this.contentEl.setAttribute('role', 'dialog');
      this.contentEl.setAttribute('aria-modal', 'true');
      const borderClass = position === 'left' ? 'border-r' : 'border-l';
      const transformOffscreen = position === 'left' ? 'left-0 -translate-x-full' : 'right-0 translate-x-full';

      this.contentEl.className = `fixed top-0 ${transformOffscreen} h-full bg-white dark:bg-[#121214] ${borderClass} border-slate-200 dark:border-[#27272A] z-50 transition-transform duration-300 flex flex-col overflow-y-auto shadow-2xl`;
      this.contentEl.style.width = width;
      this.contentEl.style.maxWidth = '100vw';
      this.contentEl.style.paddingTop = 'var(--zen-safe-top, env(safe-area-inset-top, 0px))';
      this.contentEl.style.paddingBottom = 'var(--zen-safe-bottom, env(safe-area-inset-bottom, 0px))';

      const topBar = document.createElement('div');
      topBar.className = 'p-3 pb-0 flex justify-end';

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.setAttribute('aria-label', 'بستن منو');
      closeBtn.className =
        'zen-close-sidebar-btn p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#27272A]/40 transition-colors cursor-pointer flex items-center justify-center';
      const icon = document.createElement('span');
      icon.className = 'material-symbols-outlined text-[20px]';
      icon.textContent = 'close';
      closeBtn.appendChild(icon);
      closeBtn.addEventListener('click', () => this.close());

      topBar.appendChild(closeBtn);
      this.contentEl.append(topBar, bodyWrap);
      this.appendChild(this.contentEl);

      this.isRendered = true;
    }

    document.addEventListener('keydown', this.onKeyDown);
  }

  disconnectedCallback(): void {
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', this.onKeyDown);
    }
    this.unregisterBack?.();
    this.unregisterBack = null;
  }

  open(): void {
    if (this.isOpen) return;
    this.isOpen = true;
    const position = this.getAttribute('position') || 'right';

    if (this.overlayEl) {
      this.overlayEl.classList.remove('opacity-0', 'pointer-events-none');
      this.overlayEl.classList.add('opacity-100', 'pointer-events-auto');
    }

    if (this.contentEl) {
      const transformOffscreen = position === 'left' ? '-translate-x-full' : 'translate-x-full';
      this.contentEl.classList.remove(transformOffscreen);
      this.contentEl.classList.add('translate-x-0');
    }

    this.unregisterBack = ZenBackHandler.register(() => {
      if (this.isOpen) {
        this.close();
        return true;
      }
      return false;
    });

    this.dispatchEvent(new CustomEvent('zen-sidebar-open', { bubbles: true, composed: true }));
  }

  close(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    const position = this.getAttribute('position') || 'right';

    this.unregisterBack?.();
    this.unregisterBack = null;

    if (this.overlayEl) {
      this.overlayEl.classList.remove('opacity-100', 'pointer-events-auto');
      this.overlayEl.classList.add('opacity-0', 'pointer-events-none');
    }

    if (this.contentEl) {
      const transformOffscreen = position === 'left' ? '-translate-x-full' : 'translate-x-full';
      this.contentEl.classList.remove('translate-x-0');
      this.contentEl.classList.add(transformOffscreen);
    }

    this.dispatchEvent(new CustomEvent('zen-sidebar-close', { bubbles: true, composed: true }));
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => {
    const targetBtn = (e.target as HTMLElement | null)?.closest('[zen-action]');
    if (!targetBtn) return;
    const actionType = targetBtn.getAttribute('zen-action');
    const targetSelector = targetBtn.getAttribute('zen-target');
    if (!targetSelector) return;

    const componentInstance = document.querySelector(targetSelector) as
      | (Element & { open?: () => void; close?: () => void })
      | null;
    if (!componentInstance) return;

    if (actionType === 'modal-open' && typeof componentInstance.open === 'function') {
      componentInstance.open();
    } else if (actionType === 'modal-close' && typeof componentInstance.close === 'function') {
      componentInstance.close();
    }
  });
}
