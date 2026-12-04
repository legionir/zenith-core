import { signal, type ReadonlySignal } from '@zenith/state';
import { createFocusTrap, type FocusTrap, type FocusTrapOptions } from '@zenith/a11y';
import { secureId } from '@zenith/shared';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';
export type NotificationPosition =
  | 'top-right'
  | 'top-left'
  | 'top-center'
  | 'bottom-right'
  | 'bottom-left'
  | 'bottom-center';

export type DialogFocusTrap = FocusTrap;
export type DialogFocusTrapOptions = FocusTrapOptions;

export interface NotificationAction {
  label: string;
  onClick: () => void;
}

export interface Notification {
  id: string;
  title?: string;
  message: string;
  type: NotificationType;
  position: NotificationPosition;
  duration: number;
  dismissible: boolean;
  persistent?: boolean;
  createdAt: number;
  count: number;
  role: 'alert' | 'status';
  ariaLive: 'assertive' | 'polite';
  ariaAtomic: boolean;
  reducedMotion: boolean;
  actions?: NotificationAction[];
}

export interface NotifyOptions {
  type?: NotificationType;
  title?: string;
  duration?: number;
  position?: NotificationPosition;
  dismissible?: boolean;
  persistent?: boolean;
  maxVisible?: number;
  deduplicate?: boolean;
  actions?: NotificationAction[];
}

export interface AlertOptions {
  title?: string;
  message: string;
  type?: NotificationType;
  closeText?: string;
  focusTrap?: boolean;
}

export interface ConfirmOptions {
  title?: string;
  message: string;
  type?: NotificationType;
  confirmText?: string;
  cancelText?: string;
  focusTrap?: boolean;
}

export interface DialogHandle {
  id: string;
  element: HTMLElement;
  trap: DialogFocusTrap;
  close(): void;
  dispose(): void;
}

export const DEFAULTS: Readonly<{
  type: 'info';
  duration: 3000;
  position: 'top-left';
  dismissible: true;
  maxVisible: 5;
  deduplicate: false;
}> = Object.freeze({
  type: 'info' as const,
  duration: 3000,
  position: 'top-left' as const,
  dismissible: true,
  maxVisible: 5,
  deduplicate: false,
});

let customDefaults: NotifyOptions = { ...DEFAULTS };
const notifications = signal<Notification[]>([]);
const timers = new Map<string, ReturnType<typeof setTimeout>>();

export function setNotificationDefaults(options: Partial<NotifyOptions>): void {
  customDefaults = { ...customDefaults, ...options };
}

export function getNotificationDefaults(): NotifyOptions {
  return { ...customDefaults };
}

export function dismissNotification(id: string): void {
  const t = timers.get(id);
  if (t) {
    clearTimeout(t);
    timers.delete(id);
  }
  notifications.set(notifications.peek().filter((n) => n.id !== id));
}

export function clearAllNotifications(): void {
  for (const t of timers.values()) clearTimeout(t);
  timers.clear();
  notifications.set([]);
}

export function notify(message: string, options: NotifyOptions = {}): string {
  const id = secureId('notif');
  const type = options.type ?? customDefaults.type ?? 'info';
  const duration = options.persistent ? 0 : (options.duration ?? customDefaults.duration ?? 3000);
  const position = options.position ?? customDefaults.position ?? 'top-left';
  const item: Notification = {
    id,
    title: options.title,
    message,
    type,
    position,
    duration,
    dismissible: options.dismissible ?? customDefaults.dismissible ?? true,
    persistent: options.persistent,
    createdAt: Date.now(),
    count: 1,
    role: type === 'error' ? 'alert' : 'status',
    ariaLive: type === 'error' ? 'assertive' : 'polite',
    ariaAtomic: true,
    reducedMotion: false,
    actions: options.actions,
  };
  notifications.set([...notifications.peek(), item]);
  if (duration > 0) {
    timers.set(
      id,
      setTimeout(() => dismissNotification(id), duration),
    );
  }
  return id;
}

export function getVisibleNotifications(): Notification[] {
  return notifications.get();
}

export function getQueuedNotifications(): Notification[] {
  return [];
}

export function getNotificationsByPosition(): ReadonlySignal<Record<NotificationPosition, Notification[]>> {
  const grouped: Record<NotificationPosition, Notification[]> = {
    'top-right': [],
    'top-left': [],
    'top-center': [],
    'bottom-right': [],
    'bottom-left': [],
    'bottom-center': [],
  };
  for (const n of notifications.get()) {
    grouped[n.position].push(n);
  }
  return {
    get: () => grouped,
    peek: () => grouped,
    subscribe: (fn: (v: Record<NotificationPosition, Notification[]>) => void) =>
      notifications.subscribe(() => fn(grouped)),
  } as ReadonlySignal<Record<NotificationPosition, Notification[]>>;
}

export const toasts = {
  success: (message: string, options?: Omit<NotifyOptions, 'type'>) => notify(message, { ...options, type: 'success' }),
  error: (message: string, options?: Omit<NotifyOptions, 'type'>) => notify(message, { ...options, type: 'error' }),
  warning: (message: string, options?: Omit<NotifyOptions, 'type'>) => notify(message, { ...options, type: 'warning' }),
  info: (message: string, options?: Omit<NotifyOptions, 'type'>) => notify(message, { ...options, type: 'info' }),
};

export function createDialogFocusTrap(
  container: HTMLElement,
  options?: DialogFocusTrapOptions,
): DialogFocusTrap {
  return createFocusTrap(container, options);
}

export function renderAccessibleDialog(
  options: AlertOptions | ConfirmOptions,
  idPrefix = 'zen-dialog',
  doc: Document = document,
): HTMLElement {
  const dialog = doc.createElement('div');
  dialog.setAttribute('role', 'alertdialog');
  dialog.setAttribute('aria-modal', 'true');
  const titleId = `${idPrefix}-title`;
  const descId = `${idPrefix}-desc`;

  if (options.title) {
    const h2 = doc.createElement('h2');
    h2.id = titleId;
    h2.textContent = options.title;
    dialog.appendChild(h2);
    dialog.setAttribute('aria-labelledby', titleId);
  }

  const p = doc.createElement('p');
  p.id = descId;
  p.textContent = options.message;
  dialog.appendChild(p);
  dialog.setAttribute('aria-describedby', descId);

  const actions = doc.createElement('div');
  if ('confirmText' in options || 'cancelText' in options) {
    const confirmBtn = doc.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.dataset.zenAction = 'confirm';
    confirmBtn.textContent = (options as ConfirmOptions).confirmText ?? 'OK';
    const cancelBtn = doc.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.dataset.zenAction = 'cancel';
    cancelBtn.textContent = (options as ConfirmOptions).cancelText ?? 'Cancel';
    actions.append(confirmBtn, cancelBtn);
  } else {
    const closeBtn = doc.createElement('button');
    closeBtn.type = 'button';
    closeBtn.dataset.zenAction = 'close';
    closeBtn.textContent = (options as AlertOptions).closeText ?? 'OK';
    actions.appendChild(closeBtn);
  }
  dialog.appendChild(actions);
  return dialog;
}

export function renderAccessibleToast(notification: Notification, doc: Document = document): HTMLElement {
  const el = doc.createElement('div');
  el.setAttribute('role', notification.role);
  el.setAttribute('aria-live', notification.ariaLive);
  el.setAttribute('aria-atomic', String(notification.ariaAtomic));
  el.textContent = notification.message;
  return el;
}

export function openDialog(
  options: (AlertOptions | ConfirmOptions) & { kind?: 'alert' | 'confirm' },
  opts: { doc?: Document; idPrefix?: string; container?: HTMLElement; focusTrap?: boolean } = {},
): DialogHandle {
  const doc = opts.doc ?? document;
  const id = opts.idPrefix ?? secureId('zen-dialog');
  const dialogOpts =
    options.kind === 'confirm' && !('confirmText' in options) && !('cancelText' in options)
      ? { ...options, confirmText: 'OK', cancelText: 'Cancel' }
      : options;
  const element = renderAccessibleDialog(dialogOpts, id, doc);
  const host = opts.container ?? doc.body;
  host.appendChild(element);

  const trap = createDialogFocusTrap(element, { returnFocus: true, escapeDeactivates: true });
  if (opts.focusTrap !== false && options.focusTrap !== false) {
    trap.activate();
  }

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    trap.dispose();
    element.remove();
  };

  element.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', close);
  });

  return {
    id,
    element,
    trap,
    close,
    dispose: close,
  };
}

export function showAlert(options: AlertOptions | string): Promise<void> {
  const opts = typeof options === 'string' ? { message: options } : options;
  return new Promise((resolve) => {
    const handle = openDialog({ ...opts, kind: 'alert' });
    handle.element.querySelector('button')?.addEventListener('click', () => {
      handle.close();
      resolve();
    });
  });
}

export function showConfirm(options: ConfirmOptions | string): Promise<boolean> {
  const opts = typeof options === 'string' ? { message: options } : options;
  return new Promise((resolve) => {
    const handle = openDialog({ ...opts, kind: 'confirm' });
    handle.element.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const confirmed = btn.dataset.zenAction === 'confirm';
        handle.close();
        resolve(confirmed);
      });
    });
  });
}

export const alert = showAlert;
export const confirm = showConfirm;
export function handleNotifyDirective(_el: HTMLElement, type: NotificationType, message: string, options?: NotifyOptions): void {
  notify(message, { ...options, type });
}
export function pauseAutoDismiss(_id: string): boolean { return false; }
export function resumeAutoDismiss(_id: string): boolean { return false; }
export function isAutoDismissPaused(_id: string): boolean { return false; }
export function autoDismissRemaining(_id: string): number | null { return null; }

export const notificationsAPI = {
  notify,
  dismiss: dismissNotification,
  clearAll: clearAllNotifications,
  toasts,
  showAlert,
  showConfirm,
  alert,
  confirm,
  getNotifications: getVisibleNotifications,
  getQueued: getQueuedNotifications,
  getAlerts: () => [],
  getConfirms: () => [],
  setDefaults: setNotificationDefaults,
};

export default notificationsAPI;
