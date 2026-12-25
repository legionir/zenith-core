import { ZenBaseElement, escapeHtml, sanitizeUrl } from './base-element';
export interface NotificationOptions {
  title: string;
  message: string;
  icon?: string;
  avatar?: string;
  duration?: number;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';
  actionText?: string;
  onClick?: () => void;
  onAction?: () => void;
}

export class NotificationManager {
  static show(options: NotificationOptions) {
    const title = options.title;
    const message = options.message;
    const icon = options.icon || 'notifications';
    const avatar = options.avatar || '';
    const duration = options.duration !== undefined ? options.duration : 6000;
    const position = options.position || 'top-right';
    const actionText = options.actionText || '';

    // Create or find container for this position
    const containerId = `zen-notification-container-${position}`;
    let container = document.getElementById(containerId);
    if (!container) {
      container = document.createElement('div');
      container.id = containerId;
      
      let positionClasses = 'fixed z-[9999] flex flex-col gap-3 pointer-events-none max-w-sm w-full px-4';
      if (position.includes('top-right') || position.includes('top-start')) {
        positionClasses += ' top-4 right-4 items-end';
      } else if (position.includes('top-left') || position.includes('top-end')) {
        positionClasses += ' top-4 left-4 items-start';
      } else if (position.includes('bottom-right') || position.includes('bottom-start')) {
        positionClasses += ' bottom-4 right-4 items-end flex-col-reverse';
      } else if (position.includes('bottom-left') || position.includes('bottom-end')) {
        positionClasses += ' bottom-4 left-4 items-start flex-col-reverse';
      } else {
        positionClasses += ' top-4 right-4 items-end';
      }

      container.className = positionClasses;
      document.body.appendChild(container);
    }

    // Create zen-notification element
    const notif = document.createElement('zen-notification');
    notif.setAttribute('title', title);
    notif.setAttribute('message', message);
    notif.setAttribute('duration', duration.toString());
    notif.setAttribute('position', position);
    
    if (icon) notif.setAttribute('icon', icon);
    if (avatar) notif.setAttribute('avatar', avatar);
    if (actionText) notif.setAttribute('action-text', actionText);

    container.appendChild(notif);

    // Call show on it
    const customNotif = notif as ZenNotification;
    
    // Add handler listeners
    if (options.onAction) {
      notif.addEventListener('zen-notification-action', () => {
        options.onAction?.();
      });
    }

    if (options.onClick) {
      notif.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        if (!target.closest('.notif-close-btn') && !target.closest('.notif-action-btn')) {
          options.onClick?.();
        }
      });
    }

    setTimeout(() => {
      customNotif.show();
    }, 10);

    return notif;
  }
}

if (typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>)['NotificationManager'] = NotificationManager;
}

export class ZenNotification extends ZenBaseElement {
  private _cardEl!: HTMLElement;
  private _isOpen = false;
  private _initialized = false;
  private _timerId: ReturnType<typeof setTimeout> | null = null;
  private _duration = 6000;
  private _position = 'top-right';

  disconnectedCallback(): void {
    if (this._timerId) {
      clearTimeout(this._timerId);
      this._timerId = null;
    }
  }

  connectedCallback() {
    if (this._initialized) return;
    this.dir = 'rtl';
    this.className = 'w-full max-w-sm pointer-events-auto';

    const title = this.getAttribute('title') || '';
    const message = this.getAttribute('message') || '';
    const icon = this.getAttribute('icon') || 'notifications';
    const avatar = this.getAttribute('avatar') || '';
    const actionText = this.getAttribute('action-text') || '';
    this._position = this.getAttribute('position') || 'top-right';

    const durationAttr = this.getAttribute('duration');
    if (durationAttr) {
      this._duration = parseInt(durationAttr, 10) || 6000;
    }

    // Determine entry direction slide
    let translateStart = 'translate-x-12';
    if (this._position.includes('left') || this._position.includes('end')) {
      translateStart = '-translate-x-12';
    }

    this._cardEl = document.createElement('div');
    this._cardEl.className = `flex gap-3 p-4 bg-white/95 dark:bg-[#09090b]/95 backdrop-blur-md border border-slate-200 dark:border-[#27272A]/80 rounded-2xl shadow-xl transition-all duration-300 transform ${translateStart} opacity-0 select-none relative overflow-hidden`;

    // Render Avatar vs Icon
    const safeTitle = escapeHtml(title);
    const safeMessage = escapeHtml(message);
    const safeIcon = escapeHtml(icon);
    const safeAvatar = sanitizeUrl(avatar, '');
    const safeActionText = escapeHtml(actionText);
    let avatarOrIconHtml = '';
    if (safeAvatar) {
      avatarOrIconHtml = `
        <div class="shrink-0 relative">
          <img src="${escapeHtml(safeAvatar)}" alt="${safeTitle}" referrerpolicy="no-referrer" class="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-[#27272A]" />
          ${safeIcon ? `
            <div class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-indigo-600 border-2 border-white dark:border-[#09090b] flex items-center justify-center">
              <span class="material-icons text-[10px] text-white" aria-hidden="true">${safeIcon}</span>
            </div>
          ` : ''}
        </div>
      `;
    } else {
      avatarOrIconHtml = `
        <div class="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center shrink-0 border border-indigo-100/50 dark:border-indigo-500/15">
          <span class="material-icons text-xl text-indigo-600 dark:text-indigo-400" aria-hidden="true">${safeIcon}</span>
        </div>
      `;
    }

    this._cardEl.innerHTML = `
      ${avatarOrIconHtml}

      <div class="flex-1 min-w-0 pr-1 text-right">
        <h4 class="text-sm font-semibold text-slate-850 dark:text-slate-100 truncate">${safeTitle}</h4>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">${safeMessage}</p>
        
        ${safeActionText ? `
          <div class="mt-3 flex gap-2">
            <button type="button" class="notif-action-btn px-3.5 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors focus:outline-none">
              ${safeActionText}
            </button>
            <button type="button" class="notif-close-btn px-3 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded-lg transition-colors focus:outline-none">
              بستن
            </button>
          </div>
        ` : ''}
      </div>

      <!-- Corner Close Key -->
      ${!safeActionText ? `
        <button type="button" aria-label="بستن اعلان" class="notif-close-btn p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors focus:outline-none self-start leading-none -mt-1 -mr-1">
          <span class="material-icons text-base" aria-hidden="true">close</span>
        </button>
      ` : ''}
    `;

    this.appendChild(this._cardEl);

    // Click handler for buttons
    const actBtn = this._cardEl.querySelector('.notif-action-btn');
    actBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.dispatchEvent(new CustomEvent('zen-notification-action', { bubbles: true, composed: true }));
      this.close();
    });

    const closeBtns = this._cardEl.querySelectorAll('.notif-close-btn');
    closeBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.close();
      });
    });

    this._initialized = true;
  }

  show() {
    if (this._isOpen) return;
    
    // If it's loaded declaratively, check if it needs to be moved to a portal container to align correctly
    if (!(this.parentNode as HTMLElement)?.id?.startsWith('zen-notification-container-')) {
      const containerId = `zen-notification-container-${this._position}`;
      let container = document.getElementById(containerId);
      if (!container) {
        container = document.createElement('div');
        container.id = containerId;
        let positionClasses = 'fixed z-[9999] flex flex-col gap-3 pointer-events-none max-w-sm w-full px-4';
        if (this._position.includes('top-right') || this._position.includes('top-start')) {
          positionClasses += ' top-4 right-4 items-end';
        } else if (this._position.includes('top-left') || this._position.includes('top-end')) {
          positionClasses += ' top-4 left-4 items-start';
        } else if (this._position.includes('bottom-right') || this._position.includes('bottom-start')) {
          positionClasses += ' bottom-4 right-4 items-end flex-col-reverse';
        } else if (this._position.includes('bottom-left') || this._position.includes('bottom-end')) {
          positionClasses += ' bottom-4 left-4 items-start flex-col-reverse';
        }
        container.className = positionClasses;
        document.body.appendChild(container);
      }
      container.appendChild(this);
    }

    this._isOpen = true;

    // Remove entry offsets
    this._cardEl.classList.remove('translate-x-12', '-translate-x-12', 'opacity-0');
    this._cardEl.classList.add('translate-x-0', 'opacity-100');

    if (this._duration > 0) {
      this._timerId = setTimeout(() => {
        this.close();
      }, this._duration);
    }

    this.dispatchEvent(new CustomEvent('zen-notification-open', { bubbles: true, composed: true }));
  }

  close() {
    if (!this._isOpen) return;
    this._isOpen = false;

    if (this._timerId) {
      clearTimeout(this._timerId);
      this._timerId = null;
    }

    let translateEnd = 'translate-x-12';
    if (this._position.includes('left') || this._position.includes('end')) {
      translateEnd = '-translate-x-12';
    }

    this._cardEl.classList.remove('translate-x-0', 'opacity-100');
    this._cardEl.classList.add(translateEnd, 'opacity-0');

    this.dispatchEvent(new CustomEvent('zen-notification-close', { bubbles: true, composed: true }));

    // Cleanup after transition
    setTimeout(() => {
      if (this.parentNode) {
        this.parentNode.removeChild(this);
      }
    }, 320);
  }
}
