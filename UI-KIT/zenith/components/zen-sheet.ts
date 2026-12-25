import { ZenBackHandler } from '../mobile/zen-back-handler';
import { ZenBaseElement } from './base-element';

export class ZenSheet extends ZenBaseElement {
  private _overlayEl!: HTMLElement;
  private _sheetEl!: HTMLElement;
  private _isOpen = false;
  private _initialized = false;

  private _snapPoints: string[] = ['50%'];
  private _currentSnapIndex = 0;

  private _isDragging = false;
  private _startY = 0;
  private _startHeight = 0;

  private _unregisterBack: (() => void) | null = null;
  private _boundTouchMove = (e: Event) => {
    if (this._isDragging) {
      const touchEvent = e as TouchEvent;
      if (touchEvent.touches[0]) {
        this.onDrag(touchEvent.touches[0].clientY);
      }
    }
  };
  private _boundTouchEnd = () => {
    if (this._isDragging) {
      this.endDrag();
    }
  };
  private _boundMouseMove = (e: Event) => {
    if (this._isDragging) {
      const mouseEvent = e as MouseEvent;
      this.onDrag(mouseEvent.clientY);
    }
  };
  private _boundMouseUp = () => {
    if (this._isDragging) {
      this.endDrag();
    }
  };
  private _listenersAttached = false;

  connectedCallback(): void {
    if (this._initialized) {
      this.attachGlobalListeners();
      return;
    }
    this.dir = 'rtl';

    const snapsAttr = this.getAttribute('snap-points');
    if (snapsAttr) {
      try {
        const parsed = JSON.parse(snapsAttr);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this._snapPoints = parsed;
        }
      } catch (err) {
        console.error('Failed to parse snap-points attribute:', err);
      }
    }

    const contentNodes = Array.from(this.childNodes);
    this.innerHTML = '';

    this._overlayEl = document.createElement('div');
    this._overlayEl.className =
      'fixed inset-0 bg-[#09090b]/80 backdrop-blur-xs z-50 opacity-0 pointer-events-none transition-all duration-300';

    this._sheetEl = document.createElement('div');
    this._sheetEl.setAttribute('role', 'dialog');
    this._sheetEl.setAttribute('aria-modal', 'true');
    this._sheetEl.className =
      'fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-[#09090B] border-t border-slate-200 dark:border-[#27272A] rounded-t-2xl shadow-2xl transition-all duration-300 transform translate-y-full flex flex-col overflow-hidden max-h-[calc(var(--zen-viewport-height,100dvh)-var(--zen-safe-top,0px))] pb-[var(--zen-safe-bottom,env(safe-area-inset-bottom,0px))]';
    this._sheetEl.style.height = this._snapPoints[this._currentSnapIndex];

    const handleContainer = document.createElement('div');
    if (this.hasAttribute('handle')) {
      handleContainer.className =
        'sheet-handle-container py-3 cursor-row-resize select-none shrink-0 border-b border-transparent hover:border-slate-100 dark:hover:border-slate-800 transition-all flex justify-center';
      const bar = document.createElement('div');
      bar.className =
        'w-12 h-1.5 bg-slate-200 dark:bg-[#27272A] hover:bg-slate-300 dark:hover:bg-slate-700/80 rounded-full transition-all';
      handleContainer.appendChild(bar);
    } else {
      handleContainer.className = 'py-2 shrink-0';
    }

    const bodyEl = document.createElement('div');
    bodyEl.className = 'flex-1 overflow-y-auto overscroll-contain p-1 text-right';
    contentNodes.forEach((node) => bodyEl.appendChild(node));

    this._sheetEl.appendChild(handleContainer);
    this._sheetEl.appendChild(bodyEl);

    this.appendChild(this._overlayEl);
    this.appendChild(this._sheetEl);

    this._overlayEl.addEventListener('click', (e) => {
      if (e.target === this._overlayEl) {
        this.close();
      }
    });

    this._sheetEl.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      const btn = target.closest('[zen-action]');
      if (btn) {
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
      }
    });

    if (this.hasAttribute('handle')) {
      handleContainer.addEventListener('dblclick', () => {
        this._currentSnapIndex = (this._currentSnapIndex + 1) % this._snapPoints.length;
        this.animateToHeight(this._snapPoints[this._currentSnapIndex]);
      });

      handleContainer.addEventListener(
        'touchstart',
        (e: Event) => {
          const touchEvent = e as TouchEvent;
          if (touchEvent.touches[0]) {
            this.startDrag(touchEvent.touches[0].clientY);
          }
        },
        { passive: true }
      );

      handleContainer.addEventListener('mousedown', (e: Event) => {
        const mouseEvent = e as MouseEvent;
        this.startDrag(mouseEvent.clientY);
      });

      this.attachGlobalListeners();
    }

    this._initialized = true;
  }

  disconnectedCallback(): void {
    this.detachGlobalListeners();
    this._unregisterBack?.();
    this._unregisterBack = null;
  }

  private attachGlobalListeners(): void {
    if (this._listenersAttached || typeof document === 'undefined' || !this.hasAttribute('handle')) return;
    document.addEventListener('touchmove', this._boundTouchMove, { passive: false });
    document.addEventListener('touchend', this._boundTouchEnd);
    document.addEventListener('mousemove', this._boundMouseMove);
    document.addEventListener('mouseup', this._boundMouseUp);
    this._listenersAttached = true;
  }

  private detachGlobalListeners(): void {
    if (!this._listenersAttached || typeof document === 'undefined') return;
    document.removeEventListener('touchmove', this._boundTouchMove);
    document.removeEventListener('touchend', this._boundTouchEnd);
    document.removeEventListener('mousemove', this._boundMouseMove);
    document.removeEventListener('mouseup', this._boundMouseUp);
    this._listenersAttached = false;
  }

  private startDrag(clientY: number): void {
    this._isDragging = true;
    this._startY = clientY;
    this._startHeight = this._sheetEl.offsetHeight;
    this._sheetEl.classList.remove('transition-all', 'duration-300');
  }

  private onDrag(clientY: number): void {
    const deltaY = this._startY - clientY;
    const newHeight = this._startHeight + deltaY;
    const windowHeight = typeof window !== 'undefined' ? window.innerHeight : 800;

    if (newHeight > 200 && newHeight < windowHeight * 0.96) {
      this._sheetEl.style.height = `${newHeight}px`;
    }
  }

  private endDrag(): void {
    this._isDragging = false;
    this._sheetEl.classList.add('transition-all', 'duration-300');

    const currentHeight = this._sheetEl.offsetHeight;
    const windowHeight = typeof window !== 'undefined' ? window.innerHeight : 800;

    let nearestIndex = 0;
    let minDifference = Infinity;

    this._snapPoints.forEach((snap, idx) => {
      const snapPx = snap.endsWith('%') ? (parseFloat(snap) / 100) * windowHeight : parseFloat(snap);
      const diff = Math.abs(currentHeight - snapPx);
      if (diff < minDifference) {
        minDifference = diff;
        nearestIndex = idx;
      }
    });

    const lowestSnap = this._snapPoints[0];
    const lowestSnapPx = lowestSnap.endsWith('%')
      ? (parseFloat(lowestSnap) / 100) * windowHeight
      : parseFloat(lowestSnap);

    if (currentHeight < lowestSnapPx * 0.7) {
      this.close();
    } else {
      this._currentSnapIndex = nearestIndex;
      this.animateToHeight(this._snapPoints[this._currentSnapIndex]);
    }
  }

  private animateToHeight(heightVal: string): void {
    this._sheetEl.classList.add('transition-all', 'duration-300');
    this._sheetEl.style.height = heightVal;
  }

  show(): void {
    if (this._isOpen) return;
    this._isOpen = true;

    this._overlayEl.classList.remove('opacity-0', 'pointer-events-none');
    this._overlayEl.classList.add('opacity-100', 'pointer-events-auto');

    this._sheetEl.classList.remove('translate-y-full');
    this.animateToHeight(this._snapPoints[this._currentSnapIndex]);

    this._unregisterBack = ZenBackHandler.register(() => {
      if (this._isOpen) {
        this.close();
        return true;
      }
      return false;
    });

    this.dispatchEvent(new CustomEvent('zen-sheet-open', { bubbles: true, composed: true }));
  }

  close(): void {
    if (!this._isOpen) return;
    this._isOpen = false;

    this._unregisterBack?.();
    this._unregisterBack = null;

    this._overlayEl.classList.remove('opacity-100', 'pointer-events-auto');
    this._overlayEl.classList.add('opacity-0', 'pointer-events-none');
    this._sheetEl.classList.add('translate-y-full');

    this.dispatchEvent(new CustomEvent('zen-sheet-close', { bubbles: true, composed: true }));
  }
}
