import { ZenBackHandler } from '../mobile/zen-back-handler';
import { ZenBaseElement, moveChildNodes } from './base-element';

export class ZenPopup extends ZenBaseElement {
  private _overlayEl!: HTMLElement;
  private _popupEl!: HTMLElement;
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

      const width = this.getAttribute('width') || 'auto';
      const closeOnBackdrop =
        this.hasAttribute('close-on-backdrop') || this.getAttribute('close-on-backdrop') === 'true';

      this._overlayEl = document.createElement('div');
      this._overlayEl.className =
        'fixed inset-0 bg-[#09090b]/80 backdrop-blur-sm z-50 opacity-0 pointer-events-none transition-all duration-300 flex items-center justify-center p-4';

      this._popupEl = document.createElement('div');
      this._popupEl.setAttribute('role', 'dialog');
      this._popupEl.setAttribute('aria-modal', 'true');
      this._popupEl.className =
        'bg-white dark:bg-[#09090B] border border-slate-200 dark:border-[#27272A]/80 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto transform scale-95 opacity-0 transition-all duration-300';

      if (width && width !== 'auto') {
        this._popupEl.style.width = '100%';
        this._popupEl.style.maxWidth = width;
      }

      moveChildNodes(this, this._popupEl);
      this._overlayEl.appendChild(this._popupEl);
      this.appendChild(this._overlayEl);

      this._overlayEl.addEventListener('click', (e) => {
        if (e.target === this._overlayEl && closeOnBackdrop) {
          this.close();
        }
      });

      this._popupEl.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        const btn = target.closest('[zen-action]') as HTMLElement | null;
        if (!btn) return;
        const action = btn.getAttribute('zen-action');
        if (action === 'modal-close') {
          this.close();
        } else if (action === 'copy') {
          const text = btn.getAttribute('data-text');
          if (text && typeof navigator !== 'undefined' && navigator.clipboard) {
            void navigator.clipboard.writeText(text).then(() => {
              this.dispatchEvent(
                new CustomEvent('zen-copied', { bubbles: true, composed: true, detail: { text } })
              );
              const originalNodes = Array.from(btn.childNodes).map((n) => n.cloneNode(true));
              const feedback = document.createElement('span');
              feedback.className = 'flex items-center justify-center gap-1';
              const icon = document.createElement('span');
              icon.className = 'material-symbols-outlined text-sm';
              icon.textContent = 'done';
              feedback.append(icon, document.createTextNode('کپی شد!'));
              btn.replaceChildren(feedback);
              setTimeout(() => btn.replaceChildren(...originalNodes), 900);
            });
          }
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

    this._popupEl.classList.remove('scale-95', 'opacity-0');
    this._popupEl.classList.add('scale-100', 'opacity-100');

    this._unregisterBack = ZenBackHandler.register(() => {
      if (this._isOpen) {
        this.close();
        return true;
      }
      return false;
    });

    this.dispatchEvent(new CustomEvent('zen-popup-open', { bubbles: true, composed: true }));
  }

  close(): void {
    if (!this._initialized || !this._isOpen) return;
    this._isOpen = false;

    this._unregisterBack?.();
    this._unregisterBack = null;

    this._overlayEl.classList.remove('opacity-100', 'pointer-events-auto');
    this._overlayEl.classList.add('opacity-0', 'pointer-events-none');

    this._popupEl.classList.remove('scale-100', 'opacity-100');
    this._popupEl.classList.add('scale-95', 'opacity-0');

    this.dispatchEvent(new CustomEvent('zen-popup-close', { bubbles: true, composed: true }));
  }
}
