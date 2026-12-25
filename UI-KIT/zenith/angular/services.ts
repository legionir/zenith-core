import { Injectable, OnDestroy, computed, signal } from '@angular/core';
import { zenCore } from '../core/zen-core';
import { Zen } from '../core/zen';
import { ZenNotificationManager, ZenNotificationType } from '../core/zen-notification-manager';
import { ZenKeyboard, ZenKeyboardState } from '../mobile/zen-keyboard';
import { ZenModalSystem } from '../dx/zen-modal-system';

export type ResolvedZenTheme = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class ZenThemeService implements OnDestroy {
  private readonly themeSignal = signal<ResolvedZenTheme>(zenCore.resolveTheme());
  readonly theme = this.themeSignal.asReadonly();
  readonly isDark = computed(() => this.themeSignal() === 'dark');

  private readonly unsubscribe = zenCore.onThemeChange((next) => {
    // Theme notifications may fire during template evaluation (NG0600-safe).
    queueMicrotask(() => this.themeSignal.set(next));
  });

  setTheme(theme: ResolvedZenTheme): void {
    Zen.setTheme(theme);
  }

  toggleTheme(): ResolvedZenTheme {
    const next: ResolvedZenTheme = this.themeSignal() === 'dark' ? 'light' : 'dark';
    Zen.setTheme(next);
    return next;
  }

  ngOnDestroy(): void {
    this.unsubscribe();
  }
}

@Injectable({ providedIn: 'root' })
export class ZenKeyboardService implements OnDestroy {
  private readonly stateSignal = signal<ZenKeyboardState>(ZenKeyboard.getState());

  readonly isOpen = computed(() => this.stateSignal().open);
  readonly height = computed(() => this.stateSignal().height);
  readonly viewportHeight = computed(() => this.stateSignal().viewportHeight);

  private readonly listener = (event: Event) => {
    const custom = event as CustomEvent<ZenKeyboardState>;
    if (custom.detail) {
      this.stateSignal.set(custom.detail);
    }
  };

  constructor() {
    if (typeof window !== 'undefined') {
      ZenKeyboard.init();
      window.addEventListener('zen:keyboard', this.listener);
    }
  }

  ngOnDestroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('zen:keyboard', this.listener);
    }
  }
}

@Injectable({ providedIn: 'root' })
export class ZenModalService {
  readonly openIds = signal<string[]>([]);

  openSheet<T = unknown>(
    name: string,
    options: { props?: Record<string, unknown> } = {}
  ): Promise<T | undefined> {
    const token = `sheet:${name}:${Date.now()}`;
    this.openIds.update((ids) => [...ids, token]);
    return ZenModalSystem.openSheet<T>(name, options).finally(() => {
      this.openIds.update((ids) => ids.filter((id) => id !== token));
    });
  }

  openDialog<T = boolean>(
    name: string,
    options: { props?: Record<string, unknown> } = {}
  ): Promise<T | undefined> {
    const token = `dialog:${name}:${Date.now()}`;
    this.openIds.update((ids) => [...ids, token]);
    return ZenModalSystem.openDialog<T>(name, options).finally(() => {
      this.openIds.update((ids) => ids.filter((id) => id !== token));
    });
  }
}

@Injectable({ providedIn: 'root' })
export class ZenNotificationService {
  show(message: string, type: ZenNotificationType | 'error' = 'info', duration = 3500): void {
    ZenNotificationManager.show(message, type, duration);
  }

  success(message: string, duration = 3500): void {
    ZenNotificationManager.show(message, 'success', duration);
  }

  error(message: string, duration = 4500): void {
    ZenNotificationManager.show(message, 'danger', duration);
  }

  warning(message: string, duration = 4000): void {
    ZenNotificationManager.show(message, 'warning', duration);
  }

  info(message: string, duration = 3500): void {
    ZenNotificationManager.show(message, 'info', duration);
  }
}
