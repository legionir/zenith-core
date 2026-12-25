import { ZenBackHandler } from '../mobile/zen-back-handler';
import { ZenBaseElement, moveChildNodes } from './base-element';

export class UIManager {
  static confirm(options: {
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: 'danger' | 'warning' | 'info' | 'success';
  }): Promise<boolean> {
    if (typeof document === 'undefined') {
      return Promise.resolve(false);
    }

    return new Promise((resolve) => {
      const dialog = document.createElement('zen-dialog') as ZenDialog;
      dialog.setAttribute('title', options.title);

      const type = options.type || 'info';
      const confirmText = options.confirmText || 'تایید';
      const cancelText = options.cancelText || 'انصراف';
      const confirmBtnVariant = type === 'danger' ? 'destructive' : 'primary';

      const msgEl = document.createElement('p');
      msgEl.className = 'text-slate-600 dark:text-slate-300 leading-relaxed';
      msgEl.textContent = options.message;

      const footer = document.createElement('div');
      footer.setAttribute('slot', 'footer');

      const cancelBtn = document.createElement('zen-button');
      cancelBtn.setAttribute('variant', 'ghost');
      cancelBtn.className = 'js-cancel-btn';
      cancelBtn.textContent = cancelText;

      const confirmBtn = document.createElement('zen-button');
      confirmBtn.setAttribute('variant', confirmBtnVariant);
      confirmBtn.className = 'js-confirm-btn';
      confirmBtn.textContent = confirmText;

      footer.append(cancelBtn, confirmBtn);
      dialog.append(msgEl, footer);
      document.body.appendChild(dialog);

      let settled = false;
      const finish = (value: boolean) => {
        if (settled) return;
        settled = true;
        resolve(value);
        setTimeout(() => dialog.remove(), 300);
      };

      setTimeout(() => {
        dialog.show();
        cancelBtn.addEventListener('click', () => {
          dialog.close();
          finish(false);
        });
        confirmBtn.addEventListener('click', () => {
          // Resolve before close(): close() dispatches `zen-dialog-close`
          // synchronously, whose handler would otherwise settle with false.
          finish(true);
          dialog.close();
        });
        dialog.addEventListener('zen-dialog-close', () => finish(false), { once: true });
      }, 20);
    });
  }
}

if (typeof window !== 'undefined') {
  (window as unknown as { UIManager?: typeof UIManager }).UIManager = UIManager;
}

export class ZenDialog extends ZenBaseElement {
  private _overlayEl!: HTMLElement;
  private _dialogEl!: HTMLElement;
  private _isOpen = false;
  private _initialized = false;
  private _unregisterBack: (() => void) | null = null;

  private readonly _onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && this._isOpen) {
      this.close();
    }
  };

  connectedCallback(): void {
    if (typeof document === 'undefined') return;
    if (!this._initialized) {
      this.dir = 'rtl';
      const footerSlot = this.querySelector('[slot="footer"]') as HTMLElement | null;

      this._overlayEl = document.createElement('div');
      this._overlayEl.className =
        'fixed inset-0 bg-[#09090b]/80 backdrop-blur-sm z-50 opacity-0 pointer-events-none transition-all duration-300 flex items-center justify-center p-4';

      this._dialogEl = document.createElement('div');
      this._dialogEl.setAttribute('role', 'dialog');
      this._dialogEl.setAttribute('aria-modal', 'true');
      this._dialogEl.className =
        'w-full max-w-md bg-white dark:bg-[#09090B] border border-slate-200 dark:border-[#27272A] rounded-xl shadow-2xl flex flex-col overflow-hidden max-h-[85vh] transform scale-95 opacity-0 transition-all duration-300';

      const title = this.getAttribute('title') || '';
      const header = document.createElement('div');
      header.className =
        'flex items-center justify-between border-b border-slate-100 dark:border-[#27272A] px-5 py-4 shrink-0';

      const heading = document.createElement('h3');
      heading.className = 'font-bold text-slate-800 dark:text-slate-100 text-base flex-1 text-right';
      heading.textContent = title;

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.setAttribute('aria-label', 'بستن');
      closeBtn.className =
        'close-btn text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors focus:outline-none pointer-events-auto shrink-0 mr-3';
      const closeIcon = document.createElement('span');
      closeIcon.className = 'material-symbols-outlined text-lg leading-none';
      closeIcon.textContent = 'close';
      closeBtn.appendChild(closeIcon);
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.close();
      });

      header.append(heading, closeBtn);

      const body = document.createElement('div');
      body.className =
        'p-5 overflow-y-auto text-sm text-slate-600 dark:text-slate-300 leading-relaxed text-right space-y-3';
      moveChildNodes(this, body, footerSlot);

      this._dialogEl.append(header, body);

      if (footerSlot) {
        const footer = document.createElement('div');
        footer.className =
          'border-t border-slate-100 dark:border-[#27272A] px-5 py-4 bg-slate-50 dark:bg-[#18181B]/50 flex items-center justify-end gap-2 flex-row shrink-0';
        moveChildNodes(footerSlot, footer);
        footerSlot.remove();
        this._dialogEl.appendChild(footer);
      }

      this._overlayEl.appendChild(this._dialogEl);
      this.appendChild(this._overlayEl);

      this._overlayEl.addEventListener('click', (e) => {
        if (e.target === this._overlayEl) {
          this.close();
        }
      });

      this._dialogEl.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        const btn = target.closest('[zen-action]');
        if (!btn) return;
        const action = btn.getAttribute('zen-action');
        if (action === 'modal-close') {
          this.close();
        } else if (action === 'emit') {
          const eventName = btn.getAttribute('zen-event');
          if (eventName) {
            this.dispatchEvent(
              new CustomEvent(eventName, {
                bubbles: true,
                composed: true,
                detail: { id: btn.getAttribute('data-id') },
              })
            );
          }
          this.close();
        }
      });

      this._initialized = true;
    }

    document.addEventListener('keydown', this._onKeyDown);
  }

  disconnectedCallback(): void {
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', this._onKeyDown);
    }
    this._unregisterBack?.();
    this._unregisterBack = null;
  }

  show(): void {
    if (!this._initialized || this._isOpen) return;
    this._isOpen = true;

    this._overlayEl.classList.remove('opacity-0', 'pointer-events-none');
    this._overlayEl.classList.add('opacity-100', 'pointer-events-auto');

    this._dialogEl.classList.remove('scale-95', 'opacity-0');
    this._dialogEl.classList.add('scale-100', 'opacity-100');

    this._unregisterBack = ZenBackHandler.register(() => {
      if (this._isOpen) {
        this.close();
        return true;
      }
      return false;
    });

    this.dispatchEvent(new CustomEvent('zen-dialog-open', { bubbles: true, composed: true }));
  }

  close(): void {
    if (!this._initialized || !this._isOpen) return;
    this._isOpen = false;

    this._unregisterBack?.();
    this._unregisterBack = null;

    this._overlayEl.classList.remove('opacity-100', 'pointer-events-auto');
    this._overlayEl.classList.add('opacity-0', 'pointer-events-none');

    this._dialogEl.classList.remove('scale-100', 'opacity-100');
    this._dialogEl.classList.add('scale-95', 'opacity-0');

    this.dispatchEvent(new CustomEvent('zen-dialog-close', { bubbles: true, composed: true }));
  }
}
