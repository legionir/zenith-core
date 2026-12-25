import { ZenBaseElement, escapeHtml } from './base-element';
export interface ToastOptions {
  type?: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
  position?: 'top' | 'bottom' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';
  showProgress?: boolean;
  action?: {
    text: string;
    handler: () => void;
  };
  closable?: boolean;
}

export class ToastManager {
  static show(options: ToastOptions | string) {
    let opts: ToastOptions;
    if (typeof options === 'string') {
      opts = { message: options };
    } else {
      opts = options;
    }

    const type = opts.type || 'info';
    const message = opts.message;
    const duration = opts.duration !== undefined ? opts.duration : 4000;
    const position = opts.position || 'bottom';
    const showProgress = opts.showProgress !== undefined ? opts.showProgress : true;
    const closable = opts.closable !== undefined ? opts.closable : true;

    // Create or find container for this position
    const containerId = `zen-toast-container-${position}`;
    let container = document.getElementById(containerId);
    if (!container) {
      container = document.createElement('div');
      container.id = containerId;
      
      let positionClasses = 'fixed z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full px-4';
      if (position === 'top') {
        positionClasses += ' top-4 left-1/2 -translate-x-1/2 items-center';
      } else if (position === 'bottom') {
        positionClasses += ' bottom-4 left-1/2 -translate-x-1/2 items-center flex-col-reverse';
      } else if (position === 'top-start') {
        positionClasses += ' top-4 right-4 items-end';
      } else if (position === 'top-end') {
        positionClasses += ' top-4 left-4 items-start';
      } else if (position === 'bottom-start') {
        positionClasses += ' bottom-4 right-4 items-end flex-col-reverse';
      } else if (position === 'bottom-end') {
        positionClasses += ' bottom-4 left-4 items-start flex-col-reverse';
      }

      container.className = positionClasses;
      document.body.appendChild(container);
    }

    // Create zen-toast element
    const toast = document.createElement('zen-toast');
    toast.setAttribute('type', type);
    toast.setAttribute('message', message);
    toast.setAttribute('duration', duration.toString());
    toast.setAttribute('position', position);
    
    if (showProgress) {
      toast.setAttribute('show-progress', '');
    }
    if (closable) {
      toast.setAttribute('closable', '');
    }
    if (opts.action) {
      toast.setAttribute('action-text', opts.action.text);
    }

    container.appendChild(toast);

    // Call show on it
    const customToast = toast as ZenToast;
    
    // Add action handler if provided
    if (opts.action && opts.action.handler) {
      toast.addEventListener('zen-toast-action', () => {
        opts.action?.handler();
      });
    }

    setTimeout(() => {
      customToast.show();
    }, 10);

    return toast;
  }

  static success(message: string, duration?: number) {
    return this.show({ type: 'success', message, duration });
  }

  static error(message: string, duration?: number) {
    return this.show({ type: 'error', message, duration });
  }

  static warning(message: string, duration?: number) {
    return this.show({ type: 'warning', message, duration });
  }

  static info(message: string, duration?: number) {
    return this.show({ type: 'info', message, duration });
  }
}

if (typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>)['ToastManager'] = ToastManager;
}

export class ZenToast extends ZenBaseElement {
  private _toastEl!: HTMLElement;
  private _progressEl!: HTMLElement;
  private _isOpen = false;
  private _initialized = false;
  private _timerId: ReturnType<typeof setTimeout> | null = null;
  private _intervalId: ReturnType<typeof setInterval> | null = null;
  private _startTime = 0;
  private _remainingTime = 0;
  private _duration = 4050;

  disconnectedCallback(): void {
    if (this._timerId) {
      clearTimeout(this._timerId);
      this._timerId = null;
    }
    if (this._intervalId) {
      clearInterval(this._intervalId);
      this._intervalId = null;
    }
  }

  connectedCallback() {
    if (this._initialized) return;
    this.dir = 'rtl';
    this.className = 'w-full max-w-sm pointer-events-auto';

    const type = this.getAttribute('type') || 'info';
    const message = this.getAttribute('message') || '';
    const durationAttr = this.getAttribute('duration');
    if (durationAttr) {
      this._duration = parseInt(durationAttr, 10) || 4000;
    }
    this._remainingTime = this._duration;

    const showProgress = this.hasAttribute('show-progress');
    const closable = this.hasAttribute('closable');
    const actionText = this.getAttribute('action-text') || '';

    // Color definitions
    const colorThemes: Record<string, { bg: string, border: string, icon: string, text: string, progress: string }> = {
      success: {
        bg: 'bg-white dark:bg-[#09090B]',
        border: 'border-emerald-500/30 dark:border-emerald-500/20',
        icon: 'check_circle',
        text: 'text-emerald-650 dark:text-emerald-400',
        progress: 'bg-emerald-500'
      },
      error: {
        bg: 'bg-white dark:bg-[#09090B]',
        border: 'border-rose-500/30 dark:border-rose-500/20',
        icon: 'error',
        text: 'text-rose-600 dark:text-rose-400',
        progress: 'bg-rose-500'
      },
      warning: {
        bg: 'bg-white dark:bg-[#09090B]',
        border: 'border-amber-500/30 dark:border-amber-500/20',
        icon: 'warning',
        text: 'text-amber-600 dark:text-amber-400',
        progress: 'bg-amber-500'
      },
      info: {
        bg: 'bg-white dark:bg-[#09090B]',
        border: 'border-blue-500/30 dark:border-blue-500/20',
        icon: 'info',
        text: 'text-blue-600 dark:text-blue-400',
        progress: 'bg-blue-500'
      }
    };

    const theme = colorThemes[type] || colorThemes['info'];

    this._toastEl = document.createElement('div');
    this._toastEl.className = `flex flex-col relative overflow-hidden rounded-xl border ${theme.bg} ${theme.border} shadow-lg transition-all duration-300 transform translate-y-2 opacity-0 select-none`;
    
    // Progress Bar Element
    let progressBarHtml = '';
    if (showProgress) {
      progressBarHtml = `
        <div class="absolute bottom-0 left-0 right-0 h-[3px] bg-slate-100 dark:bg-slate-800">
          <div class="toast-progress-bar h-full ${theme.progress} transition-all duration-100 ease-linear" style="width: 100%;"></div>
        </div>
      `;
    }

    this._toastEl.innerHTML = `
      <div class="flex items-center gap-3 px-4 py-3.5">
        <!-- Type Icon -->
        <span class="material-icons text-xl shrink-0 ${theme.text}" aria-hidden="true">${theme.icon}</span>
        
        <!-- Message -->
        <div class="flex-1 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 text-right">
          ${escapeHtml(message)}
        </div>

        <!-- Action / Clear handlers -->
        ${actionText ? `
          <button type="button" class="toast-action-btn px-2.5 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 rounded-lg transition-colors focus:outline-none shrink-0 border border-transparent">
            ${escapeHtml(actionText)}
          </button>
        ` : ''}

        ${closable ? `
          <button type="button" aria-label="بستن" class="toast-close-btn p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/65 rounded-lg transition-colors focus:outline-none shrink-0 leading-none">
            <span class="material-icons text-base" aria-hidden="true">close</span>
          </button>
        ` : ''}
      </div>
      ${progressBarHtml}
    `;

    this.appendChild(this._toastEl);

    this._progressEl = this._toastEl.querySelector('.toast-progress-bar') as HTMLElement;

    // Click handler for action button
    const actionBtn = this._toastEl.querySelector('.toast-action-btn');
    actionBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.dispatchEvent(new CustomEvent('zen-toast-action', { bubbles: true, composed: true }));
      this.close();
    });

    // Click handler for close button
    const closeBtn = this._toastEl.querySelector('.toast-close-btn');
    closeBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });

    // Pause on Mouse Enter, Resume on Mouse Leave
    this._toastEl.addEventListener('mouseenter', () => this.pauseTimer());
    this._toastEl.addEventListener('mouseleave', () => this.resumeTimer());

    this._initialized = true;

    // Auto boot declarative options placed without Manager
    if (!(this.parentNode as HTMLElement)?.id?.startsWith('zen-toast-container-')) {
      // It is placed declaratively, we wait for close-open methods, but let's hide until .show() is called
    }
  }

  show() {
    if (this._isOpen) return;
    this._isOpen = true;

    this._toastEl.classList.remove('translate-y-2', 'opacity-0');
    this._toastEl.classList.add('translate-y-0', 'opacity-100');

    this._startTime = Date.now();
    this.startTimer(this._remainingTime);

    this.dispatchEvent(new CustomEvent('zen-toast-open', { bubbles: true, composed: true }));
  }

  private startTimer(duration: number) {
    if (duration <= 0) return;
    
    this._timerId = setTimeout(() => {
      this.close();
    }, duration);

    // Dynamic progress bar updates if progressEl is rendered
    if (this._progressEl) {
      const updateInterval = 100;
      let elapsed = this._duration - duration;
      
      if (this._intervalId) {
        clearInterval(this._intervalId);
      }
      this._intervalId = setInterval(() => {
        if (!this._isOpen || !this._timerId) {
          if (this._intervalId) {
            clearInterval(this._intervalId);
            this._intervalId = null;
          }
          return;
        }
        
        elapsed += updateInterval;
        const percentage = Math.max(0, 100 - (elapsed / this._duration) * 100);
        this._progressEl.style.width = `${percentage}%`;

        if (percentage <= 0 && this._intervalId) {
          clearInterval(this._intervalId);
          this._intervalId = null;
        }
      }, updateInterval);
    }
  }

  private pauseTimer() {
    if (!this._timerId) return;
    clearTimeout(this._timerId);
    this._timerId = null;
    
    this._remainingTime -= Date.now() - this._startTime;
  }

  private resumeTimer() {
    if (this._timerId || this._remainingTime <= 0) return;
    this._startTime = Date.now();
    this.startTimer(this._remainingTime);
  }

  close() {
    if (!this._isOpen) return;
    this._isOpen = false;

    if (this._timerId) {
      clearTimeout(this._timerId);
      this._timerId = null;
    }

    this._toastEl.classList.remove('translate-y-0', 'opacity-100');
    this._toastEl.classList.add('translate-y-2', 'opacity-0');

    this.dispatchEvent(new CustomEvent('zen-toast-close', { bubbles: true, composed: true }));

    // Cleanup after animation completes
    setTimeout(() => {
      if (this.parentNode) {
        this.parentNode.removeChild(this);
      }
    }, 320);
  }
}
