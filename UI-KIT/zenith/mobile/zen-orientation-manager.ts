import { zenEventBus } from '../core/zen-event-bus';

export type ZenOrientationMode = 'portrait' | 'landscape';

type ScreenOrientationWithLock = Omit<ScreenOrientation, 'lock' | 'unlock'> & {
  lock?: (orientation: 'portrait-primary' | 'landscape-primary' | 'any') => Promise<void>;
  unlock?: () => void;
};

/**
 * ZenOrientationManager - Safe screen orientation lock/unlock helper
 * integrated with fullscreen media components and unsupported-browser fallbacks.
 */
export class ZenOrientationManager {
  private static listening = false;
  private static currentLock: ZenOrientationMode | null = null;

  static get current(): ZenOrientationMode {
    if (typeof window === 'undefined') return 'portrait';
    return window.innerHeight >= window.innerWidth ? 'portrait' : 'landscape';
  }

  static get lockedTo(): ZenOrientationMode | null {
    return this.currentLock;
  }

  static init(): () => void {
    if (typeof window === 'undefined') return () => undefined;
    if (!this.listening) {
      this.listening = true;
      window.addEventListener('orientationchange', this.onChange);
    }
    return () => this.destroy();
  }

  static destroy(): void {
    if (!this.listening || typeof window === 'undefined') return;
    this.listening = false;
    window.removeEventListener('orientationchange', this.onChange);
  }

  static async lock(orientation: ZenOrientationMode): Promise<boolean> {
    if (typeof window === 'undefined' || typeof screen === 'undefined') return false;
    const api = screen.orientation as ScreenOrientationWithLock | undefined;
    if (!api || typeof api.lock !== 'function') {
      return false;
    }
    try {
      await api.lock(orientation === 'portrait' ? 'portrait-primary' : 'landscape-primary');
      this.currentLock = orientation;
      zenEventBus.emit('zen:orientation', { orientation, locked: true });
      return true;
    } catch {
      return false;
    }
  }

  static unlock(): void {
    if (typeof window === 'undefined' || typeof screen === 'undefined') return;
    const api = screen.orientation as ScreenOrientationWithLock | undefined;
    if (api && typeof api.unlock === 'function') {
      try {
        api.unlock();
      } catch {
        // Ignore unlock errors on unsupported browsers
      }
    }
    if (this.currentLock !== null) {
      this.currentLock = null;
      zenEventBus.emit('zen:orientation', { orientation: this.current, locked: false });
    }
  }

  private static readonly onChange = (): void => {
    zenEventBus.emit('zen:orientation', {
      orientation: this.current,
      locked: this.currentLock !== null,
    });
  };
}
