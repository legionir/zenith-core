export type ZenNotificationType = 'info' | 'success' | 'warning' | 'danger' | 'primary';

export interface ZenNotificationTypeConfig {
  icon?: string;
  color?: ZenNotificationType;
  duration?: number;
  persistent?: boolean;
  sound?: string;
  haptic?: 'light' | 'medium' | 'heavy' | 'success' | 'error';
  action?: { text: string; onAction?: () => void };
}

export interface ZenNotificationOptions {
  id?: string;
  type?: string;
  title?: string;
  message: string;
  duration?: number;
  persistent?: boolean;
  sound?: string;
  haptic?: 'light' | 'medium' | 'heavy' | 'success' | 'error';
  action?: { text: string; onAction?: () => void };
}

export interface ZenNotificationConfig {
  position?: 'top' | 'bottom' | 'top-left' | 'top-right';
  maxVisible?: number;
  defaultDuration?: number;
  types?: Record<string, ZenNotificationTypeConfig>;
}

interface ActiveNotification {
  id: string;
  el: HTMLElement;
  timer: ReturnType<typeof setTimeout> | null;
}

/**
 * ZenNotificationManager - XSS-safe, theme-aware unified toast/notification system.
 * Replaces blocking browser alert() calls everywhere in the app and DevTools.
 */
export class ZenNotificationManager {
  private static config: ZenNotificationConfig = {
    position: 'top',
    maxVisible: 3,
    defaultDuration: 4000,
    types: {},
  };

  private static container: HTMLElement | null = null;
  private static active: ActiveNotification[] = [];

  static configure(config: Partial<ZenNotificationConfig>): void {
    this.config = {
      ...this.config,
      ...config,
      types: { ...(this.config.types || {}), ...(config.types || {}) },
    };
  }

  static show(options: ZenNotificationOptions): string;
  static show(type: string, override?: Partial<ZenNotificationOptions>): string;
  static show(message: string, type: ZenNotificationType | 'error', duration?: number): string;
  static show(
    typeOrOptionsOrMessage: string | ZenNotificationOptions,
    overrideOrType?: Partial<ZenNotificationOptions> | ZenNotificationType | 'error',
    durationOverride?: number
  ): string {
    const opts: ZenNotificationOptions =
      typeof typeOrOptionsOrMessage === 'string'
        ? typeof overrideOrType === 'string'
          ? {
              message: typeOrOptionsOrMessage,
              type: overrideOrType,
              duration: durationOverride,
            }
          : {
              type: typeOrOptionsOrMessage,
              message: overrideOrType?.message || '',
              ...overrideOrType,
            }
        : typeOrOptionsOrMessage;

    const id = opts.id || `zen-notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    if (typeof document === 'undefined') return id;

    const normalizedType = opts.type === 'error' ? 'danger' : opts.type;
    const typeDef = (normalizedType && this.config.types?.[normalizedType]) || {};
    const color: ZenNotificationType =
      typeDef.color ||
      (normalizedType === 'success' ||
      normalizedType === 'warning' ||
      normalizedType === 'danger' ||
      normalizedType === 'info' ||
      normalizedType === 'primary'
        ? normalizedType
        : 'info');

    const persistent = opts.persistent ?? typeDef.persistent ?? false;
    const duration = persistent ? Infinity : (opts.duration ?? typeDef.duration ?? this.config.defaultDuration ?? 4000);
    const action = opts.action ?? typeDef.action;
    const soundUrl = opts.sound ?? typeDef.sound;
    const haptic = opts.haptic ?? typeDef.haptic;

    if (soundUrl && typeof Audio !== 'undefined') {
      try {
        const audio = new Audio(soundUrl);
        void audio.play().catch(() => {
          // Autoplay may be blocked by browser policy
        });
      } catch {
        // Ignore audio initialization errors
      }
    }

    if (haptic && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      const patterns: Record<string, number | number[]> = {
        light: 12,
        medium: 25,
        heavy: 45,
        success: [15, 40, 15],
        error: [30, 40, 30, 40, 30],
      };
      try {
        navigator.vibrate(patterns[haptic] ?? 12);
      } catch {
        // Vibration blocked
      }
    }

    // Replace existing notification with same ID
    this.dismiss(id);

    const container = this.ensureContainer();
    const maxVisible = this.config.maxVisible ?? 3;
    while (this.active.length >= maxVisible) {
      const oldest = this.active[0];
      if (oldest) this.dismiss(oldest.id);
    }

    const accentMap: Record<ZenNotificationType, string> = {
      success: 'var(--zen-success, #22c55e)',
      warning: 'var(--zen-warning, #f59e0b)',
      danger: 'var(--zen-danger, #ef4444)',
      info: 'var(--zen-info, #3b82f6)',
      primary: 'var(--zen-primary-500, #6366f1)',
    };

    const card = document.createElement('div');
    card.setAttribute('role', color === 'danger' ? 'alert' : 'status');
    card.dir = document.documentElement.dir || 'rtl';
    card.style.cssText = `
      pointer-events: auto;
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 12px 14px;
      border-radius: var(--zen-radius-lg, 12px);
      background: var(--zen-surface-2, #121214);
      color: var(--zen-text, #f4f4f5);
      border: 1px solid var(--zen-border, #27272a);
      border-inline-start: 4px solid ${accentMap[color]};
      box-shadow: var(--zen-shadow-lg, 0 10px 15px -3px rgb(0 0 0 / 0.25));
      font-family: var(--zen-font-sans, inherit);
      font-size: 13px;
      max-width: min(420px, calc(100vw - 24px));
      width: 100%;
    `;

    const body = document.createElement('div');
    body.style.cssText = 'flex: 1; min-width: 0;';

    if (opts.title) {
      const titleEl = document.createElement('div');
      titleEl.style.cssText = 'font-weight: 600; margin-bottom: 2px;';
      titleEl.textContent = opts.title;
      body.appendChild(titleEl);
    }

    const msgEl = document.createElement('div');
    msgEl.style.cssText = 'color: var(--zen-text-muted, #94a3b8); line-height: 1.5; word-break: break-word;';
    msgEl.textContent = opts.message;
    body.appendChild(msgEl);

    if (action) {
      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.textContent = action.text;
      actionBtn.style.cssText = `margin-top: 6px; background: none; border: none; padding: 0; color: ${accentMap[color]}; font-weight: 600; font-size: 12px; cursor: pointer;`;
      actionBtn.addEventListener('click', () => {
        action.onAction?.();
        this.dismiss(id);
      });
      body.appendChild(actionBtn);
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close notification');
    closeBtn.textContent = '×';
    closeBtn.style.cssText =
      'background: none; border: none; color: var(--zen-text-subtle, #64748b); font-size: 18px; line-height: 1; cursor: pointer; padding: 0 2px;';
    closeBtn.addEventListener('click', () => this.dismiss(id));

    card.appendChild(body);
    card.appendChild(closeBtn);
    container.appendChild(card);

    const timer =
      Number.isFinite(duration) && duration > 0
        ? setTimeout(() => this.dismiss(id), duration)
        : null;

    this.active.push({ id, el: card, timer });
    return id;
  }

  static dismiss(id: string): void {
    const idx = this.active.findIndex((item) => item.id === id);
    if (idx === -1) return;
    const [entry] = this.active.splice(idx, 1);
    if (entry.timer) clearTimeout(entry.timer);
    entry.el.remove();
  }

  static clear(): void {
    while (this.active.length > 0) {
      const item = this.active[0];
      if (item) this.dismiss(item.id);
    }
  }

  private static ensureContainer(): HTMLElement {
    if (this.container && document.body.contains(this.container)) {
      return this.container;
    }

    const el = document.createElement('div');
    el.id = 'zen-notification-container';
    const pos = this.config.position || 'top';
    el.style.cssText = `
      position: fixed;
      z-index: 99999;
      display: flex;
      flex-direction: column;
      gap: 8px;
      pointer-events: none;
      padding: 12px;
      box-sizing: border-box;
      width: min(444px, 100vw);
      ${pos.includes('bottom') ? 'bottom: calc(var(--zen-safe-bottom, 0px) + var(--zen-keyboard-height, 0px));' : 'top: var(--zen-safe-top, 0px);'}
      ${pos === 'top-left' ? 'left: 0; align-items: flex-start;' : pos === 'top-right' ? 'right: 0; align-items: flex-end;' : 'left: 50%; transform: translateX(-50%); align-items: center;'}
    `;
    document.body.appendChild(el);
    this.container = el;
    return el;
  }
}
