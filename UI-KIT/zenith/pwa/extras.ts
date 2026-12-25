export class ZenAppShell {
  static setReady(ready = true): void {
    if (typeof document === 'undefined') return;
    document.documentElement.toggleAttribute('data-zen-shell-ready', ready);
  }

  static isReady(): boolean {
    if (typeof document === 'undefined') return false;
    return document.documentElement.hasAttribute('data-zen-shell-ready');
  }
}

export class ZenInstallPrompt {
  private static deferred: (Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }) | null = null;
  private static listeners = new Set<(available: boolean) => void>();
  private static initialized = false;

  static init(): void {
    if (typeof window === 'undefined' || this.initialized) return;
    this.initialized = true;
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.deferred = event as typeof this.deferred;
      this.notify(true);
    });
    window.addEventListener('appinstalled', () => {
      this.deferred = null;
      this.notify(false);
    });
  }

  static get available(): boolean {
    return this.deferred !== null;
  }

  static subscribe(cb: (available: boolean) => void): () => void {
    this.listeners.add(cb);
    cb(this.available);
    return () => this.listeners.delete(cb);
  }

  static async prompt(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
    if (!this.deferred) return 'unavailable';
    await this.deferred.prompt();
    const result = await this.deferred.userChoice;
    this.deferred = null;
    this.notify(false);
    return result.outcome;
  }

  private static notify(available: boolean): void {
    this.listeners.forEach((cb) => cb(available));
  }
}

export class ZenUpdateFlow {
  static watch(registration: ServiceWorkerRegistration, onUpdateAvailable: () => void): () => void {
    const handleUpdateFound = () => {
      const installing = registration.installing;
      if (!installing) return;
      installing.addEventListener('statechange', () => {
        if (installing.state === 'installed' && typeof navigator !== 'undefined' && navigator.serviceWorker.controller) {
          onUpdateAvailable();
        }
      });
    };
    registration.addEventListener('updatefound', handleUpdateFound);
    return () => registration.removeEventListener('updatefound', handleUpdateFound);
  }

  static apply(registration: ServiceWorkerRegistration): void {
    registration.waiting?.postMessage({ type: 'SKIP_WAITING' });
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  }
}

export class ZenBadgeManager {
  static isSupported(): boolean {
    return typeof navigator !== 'undefined' && 'setAppBadge' in navigator;
  }

  static async set(count?: number): Promise<boolean> {
    if (!this.isSupported()) return false;
    const nav = navigator as Navigator & { setAppBadge: (contents?: number) => Promise<void> };
    await nav.setAppBadge(count);
    return true;
  }

  static async clear(): Promise<boolean> {
    if (typeof navigator === 'undefined' || !('clearAppBadge' in navigator)) return false;
    const nav = navigator as Navigator & { clearAppBadge: () => Promise<void> };
    await nav.clearAppBadge();
    return true;
  }
}

export class ZenShareTarget {
  static isSupported(): boolean {
    return typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  }

  static async share(data: ShareData): Promise<boolean> {
    if (!this.isSupported()) return false;
    await navigator.share(data);
    return true;
  }

  static parseLaunchParams(search?: string): { title: string | null; text: string | null; url: string | null } {
    const raw = search ?? (typeof window !== 'undefined' ? window.location.search : '');
    const params = new URLSearchParams(raw);
    return {
      title: params.get('title'),
      text: params.get('text'),
      url: params.get('url'),
    };
  }
}

export class ZenProtocolHandler {
  static isSupported(): boolean {
    return typeof navigator !== 'undefined' && typeof navigator.registerProtocolHandler === 'function';
  }

  static register(scheme: string, urlTemplate: string): boolean {
    if (!this.isSupported()) return false;
    try {
      navigator.registerProtocolHandler(scheme, urlTemplate);
      return true;
    } catch {
      return false;
    }
  }
}

export interface PeriodicSyncManagerLike {
  register(tag: string, options?: { minInterval?: number }): Promise<void>;
  getTags(): Promise<string[]>;
  unregister(tag: string): Promise<void>;
}

export class ZenPeriodicSync {
  static isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      'ServiceWorkerRegistration' in window &&
      'periodicSync' in ServiceWorkerRegistration.prototype
    );
  }

  private static async getManager(): Promise<PeriodicSyncManagerLike | null> {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
    try {
      const reg = (await navigator.serviceWorker.ready) as ServiceWorkerRegistration & {
        periodicSync?: PeriodicSyncManagerLike;
      };
      return reg.periodicSync ?? null;
    } catch {
      return null;
    }
  }

  static async register(tag: string, minIntervalMs = 12 * 60 * 60 * 1000): Promise<boolean> {
    if (!this.isSupported()) return false;
    const manager = await this.getManager();
    if (!manager) return false;
    try {
      await manager.register(tag, { minInterval: minIntervalMs });
      return true;
    } catch {
      return false;
    }
  }

  static async getTags(): Promise<string[]> {
    if (!this.isSupported()) return [];
    const manager = await this.getManager();
    if (!manager) return [];
    try {
      return await manager.getTags();
    } catch {
      return [];
    }
  }

  static async unregister(tag: string): Promise<boolean> {
    if (!this.isSupported()) return false;
    const manager = await this.getManager();
    if (!manager) return false;
    try {
      await manager.unregister(tag);
      return true;
    } catch {
      return false;
    }
  }
}
